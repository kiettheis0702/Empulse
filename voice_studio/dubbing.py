"""Cue-Locked Video Dubbing, Bilingual Pre-Flight Linter & Auto-Ducked SFX Mixer (`voice_studio dub`).

Guarantees frame-accurate synchronization, native Vietnamese tone preservation (`bilingual_splice`),
pitch-preserving TikTok tempo (`1.15x` WSOLA), `-14 LUFS` stereo pan-law mastering, and smooth
envelope SFX ducking for any pre-rendered video (Remotion, CapCut, screen-recording, or silent MP4).
"""
from __future__ import annotations

import hashlib
import json
import math
import re
import shutil
import subprocess
import time
from dataclasses import asdict, dataclass, field, replace
from pathlib import Path
from typing import Callable
from uuid import uuid4

import numpy as np
import soundfile as sf

from media_common.video_library import after_render

from .align import AlignedWord, ChunkForcedAligner, export_srt
from .chunker import ProsodicChunker, SpeechChunk
from .config import OUTPUTS_DIR, TEMP_DIR, VOICES_DIR, check_hardware, release_gpu_memory
from . import lexicon
from .dub_journal import DubJournal
from .engines.base import CandidateTake, ChunkSynthResult
from .duration_planner import Calibration, calibrate, count_units, forecast
from .runtime.errors import JobCancelled, JobInputError, PlanChanged, check_cancelled, checkpoint
from .voice_config import ResolvedVoice, build_synthesis_config, resolve_voice
from .enroll import VoiceProfile, find_ffmpeg
from .mastering import (
    ChunkSpanTiming,
    _apply_pitch_preserving_tempo,
    _make_room_pause,
    _room_template,
    export_mp3_192k,
    master_wav_broadcast,
)
from .normalizer import RE_EN_TAG, VietnameseTextNormalizer
from .qa import (
    PronunciationReranker, listen_only, qa_details, rank_key, restore_qa_details, take_needs_retry, take_needs_review,
)
from .rights import license_warning
from .speaker import get_speaker_encoder

SR = 48000

# chunk_cache layout version: bump when synthesis inputs that are not part of the key change meaning.
DUB_CACHE_VERSION = "2"


def _mtime_ns(path: str | Path | None) -> int:
    if not path:
        return 0
    try:
        return Path(path).stat().st_mtime_ns
    except OSError:
        return 0


def _voice_fingerprint(profile) -> str:
    """Changes whenever the cloned voice's conditioning audio/text or LoRA changes.

    Deliberately ignores profile.json itself, so metadata edits such as `rights_confirmed` do not
    force a whole video to be re-voiced.
    """
    parts = [
        profile.voice_id,
        str(_mtime_ns(profile.prompt_wav)),
        str(_mtime_ns(profile.reference_wav)),
        (profile.prompt_text or "").strip(),
        str(profile.lora_path or ""),
    ]
    bank = (getattr(profile, "extra", None) or {}).get("prompt_bank") or {}
    for slot in sorted(bank):
        entry = bank.get(slot) or {}
        parts.append(f"{slot}:{_mtime_ns(entry.get('wav'))}:{entry.get('text', '')}")
    if profile.lora_path:
        lp = Path(profile.lora_path)
        parts.append(str(_mtime_ns(lp / "lora_weights.safetensors" if lp.is_dir() else lp)))
    return hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:12]


def _qa_version() -> str:
    """Fingerprint of the scoring code: cached takes are re-scored when it changes."""
    from . import audio_flags, qa

    try:
        code = b"".join(Path(module.__file__).read_bytes() for module in (qa, audio_flags))
        return hashlib.sha1(code).hexdigest()[:10]
    except OSError:
        return "unknown"


def _load_cached_take(c_wav: Path, c_meta: Path) -> tuple[CandidateTake, dict]:
    meta = json.loads(c_meta.read_text(encoding="utf-8"))
    samples, sr = sf.read(str(c_wav), dtype="float32")
    if samples.ndim > 1:
        samples = samples.mean(axis=1)
    take = CandidateTake(
        seed=int(meta.get("seed", 42)),
        cfg_value=float(meta.get("cfg_value", 1.9)),
        samples=samples.astype(np.float32),
        sample_rate=int(sr),
        duration_sec=round(len(samples) / sr, 3),
        generation_sec=0.0,
        mode_used=str(meta.get("mode_used", "cached")),
        asr_text=str(meta.get("asr_text", "")),
        cer_score=float(meta.get("cer_score", 0.0)),
        syllable_errors=float(meta.get("syllable_errors", 0.0)),
        timbre_similarity=meta.get("timbre_similarity"),
        total_score=float(meta.get("total_score", 100.0)),
        qa_notes=list(meta.get("qa_notes") or []),
    )
    restore_qa_details(take, meta)
    return take, meta


@dataclass
class CueEntry:
    id: str
    start: float
    end: float
    text: str


@dataclass
class CueAuditReport:
    ok: bool
    cues_count: int
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)
    cue_forecasts: list[dict] = field(default_factory=list)
    plan: list[dict] = field(default_factory=list)
    plan_summary: dict[str, int] = field(default_factory=dict)


@dataclass
class _DubCache:
    chunks: dict[str, list[SpeechChunk]]
    signatures: dict[int, str] = field(default_factory=dict)
    natural_sec: dict[int, float] = field(default_factory=dict)
    cached_takes: dict[int, CandidateTake] = field(default_factory=dict)
    pinned_ids: dict[int, str] = field(default_factory=dict)
    prev_takes: dict[int, CandidateTake] = field(default_factory=dict)
    stale_qa: list[SpeechChunk] = field(default_factory=list)
    resynth_seed_bump: dict[int, int] = field(default_factory=dict)
    to_synth: list[SpeechChunk] = field(default_factory=list)
    adopted_legacy: int = 0

    def calibration(self) -> Calibration:
        # A repeated cue can reference the same WAV. Count distinct recordings only.
        samples = {
            self.pinned_ids.get(ch.index) or self.signatures[ch.index]:
                (ch.normalized.vieneu_text, self.natural_sec[ch.index])
            for chunks in self.chunks.values() for ch in chunks if ch.index in self.natural_sec
        }
        return calibrate(list(samples.values()))


def _remix_cues(job_dir: Path, cues: list[CueEntry], tempo: float, mix_fp: str) -> set[str]:
    """Old manifests only recorded tempo and windows. Compare what is available."""
    try:
        previous = json.loads((job_dir / "manifest.json").read_text(encoding="utf-8"))
        old_fp = previous.get("cache", {}).get("mix_fingerprint", mix_fp)
        windows = {item["cue_id"]: item["window"] for item in previous.get("cue_timings", [])}
    except (OSError, ValueError, KeyError, TypeError, AttributeError):
        return set()
    if previous.get("base_tempo", tempo) != tempo or old_fp != mix_fp:
        return {cue.id for cue in cues}
    return {
        cue.id for cue in cues if cue.id in windows
        and windows[cue.id] != [round(cue.start, 2), round(cue.end, 2)]
    }


def _read_dub_profile(voice_id: str) -> VoiceProfile | None:
    """Never provision defaults, enroll audio, or load a model during inspection."""
    from .pipeline import _auto_discover_lora

    try:
        profile = VoiceProfile.load(voice_id)
    except FileNotFoundError:
        return None
    profile.lora_path = _auto_discover_lora(profile.voice_id, profile.lora_path)
    return profile


def _cue_chunker(voice_id: str, project: str | None) -> ProsodicChunker:
    chunker = ProsodicChunker(max_words_per_chunk=28, min_words_per_chunk=5)
    chunker.normalizer.set_voice_lexicon(VOICES_DIR / voice_id / "lexicon.json")
    chunker.normalizer.project = project
    return chunker


def _speech_chunks(chunker: ProsodicChunker, cue: CueEntry) -> list[SpeechChunk]:
    sc_chunks = chunker.chunk_text(cue.text, scene_id=cue.id, auto_en=True, paragraph_pause=0.20)
    if not sc_chunks or not all(count_units(ch.normalized.vieneu_text)[0] for ch in sc_chunks):
        raise JobInputError(f"[{cue.id}] Không có nội dung đọc sau chuẩn hóa.")
    return sc_chunks


def validate_cue_texts(cues: list[CueEntry], *, voice: str, project: str | None = None) -> None:
    """The build's readable-content check, for job submission. Text rules only, no model."""
    try:
        voice_id = resolve_voice(voice, voices_dir=VOICES_DIR).voice_id
    except (OSError, ValueError, KeyError):
        voice_id = voice  # the worker reports an unknown voice itself
    try:
        lexicon.load()  # cached; the normalizer would otherwise fail on it mid-check (VV2-044)
        chunker = _cue_chunker(voice_id, project)
    except (OSError, ValueError) as exc:
        raise JobInputError("Không đọc được từ điển phát âm. Hãy sửa hoặc khôi phục tệp lexicon.json "
                            "rồi thử lại.") from exc
    for cue in cues:
        try:
            _speech_chunks(chunker, cue)
        except JobInputError:
            raise
        except (OSError, ValueError) as exc:  # same fallback wording as the audit route
            raise JobInputError("Kiểm tra định dạng JSON hoặc SRT, thời gian và lời từng câu.") from exc


def _prepare_dub_cache(
    cues: list[CueEntry], cache_dir: Path, profile: VoiceProfile | None, *,
    voice_id: str, voice_fp: str, qa_ver: str, engine_name: str, style_preset: str,
    resolved: ResolvedVoice, raw: dict, force_cues: set[str], read_only: bool, journal: DubJournal | None = None,
) -> _DubCache:
    chunker = _cue_chunker(voice_id, raw.get("project"))
    cue_chunks_map: dict[str, list[SpeechChunk]] = {}
    all_chunks: list[SpeechChunk] = []
    for cue in cues:
        sc_chunks = _speech_chunks(chunker, cue)
        for ch in sc_chunks:
            ch.prompt_style = resolved.prompt_style
            ch.index = len(all_chunks)
            all_chunks.append(ch)
        cue_chunks_map[cue.id] = sc_chunks

    cache = _DubCache(cue_chunks_map)
    if profile is None:
        cache.to_synth = all_chunks
        return cache

    def _sig_legacy(txt: str) -> str:
        """Pre-v2 key (raw text only): read once for migration, never written again."""
        key = f"{profile.voice_id}|{engine_name}|{style_preset}|{profile.lora_path or ''}|{txt.strip()}"
        return hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]

    def _sig(ch: SpeechChunk) -> str:
        """Everything that changes the synthesized audio: voice audio/LoRA, spoken (lexicon-normalized) text,
        director tags (raw text), engine and preset."""
        spoken = ch.normalized.vieneu_text if engine_name == "vieneu" else ch.normalized.voxcpm_text
        key = "|".join([
            f"v{DUB_CACHE_VERSION}", profile.voice_id, engine_name, style_preset, str(profile.lora_path or ""),
            voice_fp, spoken.strip(), ch.raw_text.strip(),
        ])
        params = (resolved.inference_timesteps, resolved.cfg_scale, resolved.temperature,
                  resolved.top_k, resolved.prompt_style, raw.get("base_seed") or 108)
        if params != (24, None, 0.78, 25, None, 108):
            key += repr(params)
        return hashlib.sha1(key.encode("utf-8")).hexdigest()[:12]

    for ch in all_chunks:
        sig = cache.signatures[ch.index] = _sig(ch)
        if journal and journal.resuming:
            # A resumed audit only needs signatures and pins to verify the input.
            if read_only:
                continue
            idx = ch.index
            cached_entry = journal.load(idx, "cached")
            if cached_entry:
                take, scored = cached_entry
                cache.cached_takes[idx] = take
                cache.natural_sec[idx] = take.duration_sec
                if not scored:
                    cache.stale_qa.append(ch)
            else:
                cache.to_synth.append(ch)
                if ch.scene_id in force_cues:
                    prev = journal.load(idx, "prev")
                    if prev:
                        cache.prev_takes[idx] = prev[0]
                    seed = prev[0].seed + 613 if prev else int(time.time()) % 10000 + 500
                    cache.resynth_seed_bump[idx] = journal.seeds.get(idx, seed)
            continue
        c_wav = cache_dir / f"{sig}.wav"
        c_meta = cache_dir / f"{sig}.json"
        if not (c_wav.is_file() and c_meta.is_file()):
            # One-time migration: adopt a pre-v2 entry (an already approved take) under the new key and
            # remove the legacy files, so later voice/lexicon changes can no longer resurrect it.
            leg = _sig_legacy(ch.raw_text)
            l_wav, l_meta = cache_dir / f"{leg}.wav", cache_dir / f"{leg}.json"
            if not ch.normalized.applied and l_wav.is_file() and l_meta.is_file():
                if read_only:
                    c_wav, c_meta = l_wav, l_meta
                else:
                    l_wav.replace(c_wav)
                    l_meta.replace(c_meta)
                    cache.adopted_legacy += 1

        cached: tuple[CandidateTake, dict] | None = None
        if c_wav.is_file() and c_meta.is_file():
            try:
                cached = _load_cached_take(c_wav, c_meta)
                if not len(cached[0].samples):
                    cached = None
            except Exception:
                cached = None

        if cached is not None:
            take = cached[0]
            cache.natural_sec[ch.index] = len(take.samples) / take.sample_rate

        if cached is None or ch.scene_id in force_cues:
            cache.to_synth.append(ch)
            if ch.scene_id in force_cues and not read_only:
                if cached is not None:
                    cache.prev_takes[ch.index] = cached[0]
                    cache.resynth_seed_bump[ch.index] = int(cached[1].get("seed", 108)) + 613
                else:
                    cache.resynth_seed_bump[ch.index] = int(time.time()) % 10000 + 500
            continue

        if not read_only:
            cache.cached_takes[ch.index] = cached[0]
        if cached[1].get("qa_version") != qa_ver:
            cache.stale_qa.append(ch)
    return cache


def _probe_media_duration(path: Path) -> float:
    ffmpeg = find_ffmpeg()
    ffprobe = str(Path(ffmpeg).with_name("ffprobe.exe" if ffmpeg.lower().endswith(".exe") else "ffprobe"))
    if not Path(ffprobe).exists():
        ffprobe = "ffprobe"
    proc = subprocess.run(
        [ffprobe, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    if proc.returncode != 0 or not proc.stdout.strip():
        raise RuntimeError(f"Không đọc được thời lượng video '{path}': {proc.stderr[:200]}")
    return float(proc.stdout.strip())


def integrated_lufs(path: Path) -> float:
    ffmpeg = find_ffmpeg()
    r = subprocess.run(
        [ffmpeg, "-hide_banner", "-i", str(path), "-af", "ebur128", "-f", "null", "-"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    summary = r.stderr[r.stderr.rindex("Summary"):]
    return float(summary.split("I:")[1].split("LUFS")[0])


def parse_dub_spec(spec_path: str | Path) -> tuple[dict, list[CueEntry]]:
    p = Path(spec_path).resolve()
    raw = json.loads(p.read_text(encoding="utf-8"))
    cues_raw = raw.get("cues") or []
    if not cues_raw:
        raise ValueError(f"File cấu hình '{p}' không có danh sách 'cues'.")
    cues: list[CueEntry] = []
    for idx, item in enumerate(cues_raw):
        if isinstance(item, (list, tuple)) and len(item) >= 4:
            cid, s, e, txt = str(item[0]), float(item[1]), float(item[2]), item[3]
        elif isinstance(item, dict):
            cid = str(item.get("id") or f"cue_{idx + 1:02d}")
            s = float(item["start"])
            e = float(item["end"])
            txt = item["text"]
        else:
            raise ValueError(f"Cue #{idx + 1} không hợp lệ: {item}")
        if not isinstance(txt, str):
            raise ValueError(f"[{cid}] Không có nội dung đọc.")
        cues.append(CueEntry(id=cid.strip(), start=s, end=e, text=txt.strip()))
    return raw, cues


def _recording_window(cues, index, duration):
    """Target within the cue and absolute sample boundary before the next cue / film tail."""
    cue = cues[index]
    next_t0 = (cues[index + 1].start if index + 1 < len(cues)
               else duration - 0.20 if duration is not None else cue.end)
    limit = round((next_t0 - 0.03) * SR)
    target = min(limit, round((cue.end - 0.03) * SR))
    return (target - round(cue.start * SR)) / SR, next_t0, limit


def _cue_plan(
    cue: CueEntry, text: str, cache: _DubCache, calibration: Calibration, *,
    available_sec: float, base_tempo: float, pause_scale: float, listen_tempo_threshold: float,
    stale: bool, forced: bool, remix: bool,
) -> dict:
    chunks = cache.chunks.get(cue.id, [])
    missing = [ch for ch in chunks if ch.index not in cache.natural_sec]
    measured = bool(chunks) and not missing
    natural = sum(cache.natural_sec.get(ch.index, 0.0) for ch in chunks)
    if not measured:
        # In a partially reusable cue, only predict the missing words.
        unknown = " ".join(ch.normalized.vieneu_text for ch in missing) if chunks else text
        natural += forecast(unknown, calibration, 1.0)["forecast_sec"]

    window = cue.end - cue.start
    # As in the first fitting pass, allow short intra-cue pauses and a 30 ms tail.
    pauses = 0.10 * pause_scale * max(0, len(chunks) - 1)
    budget = available_sec - pauses
    needed = natural / budget if budget > 0 else None
    pins = [cache.pinned_ids.get(ch.index) for ch in chunks]
    if pins and all(pins):
        action, reason = "reuse", "Dùng bản đọc đã ghim."
    elif forced:
        action, reason = "resynth", "Đã yêu cầu đọc lại bằng --resynth."
    elif not measured:
        action, reason = "resynth", "Thiếu WAV hợp lệ cho lời, giọng và cấu hình hiện tại."
    elif stale:
        action, reason = "rescore", "WAV khớp nhưng phiên bản chấm QA đã thay đổi."
    elif remix:
        action, reason = "remix", "WAV và QA khớp, mốc hình hoặc cấu hình trộn đã đổi."
    else:
        action, reason = "reuse", "WAV và phiên bản QA đều khớp."

    row = {
        "cue_id": cue.id, "action": action, "reason": reason, "window_sec": round(window, 6),
        "available_sec": round(available_sec, 6), "measured": measured,
        "measured_sec" if measured else "forecast_sec": round(natural, 6),
        "fits_at_tempo": needed is not None and needed <= base_tempo,
        "needed_tempo": round(needed, 6) if needed is not None else None,
        "calibrated": calibration.calibrated, "calibration_samples": calibration.sample_count,
        "method": "wav" if measured else "syllables", "rate_source": calibration.rate_source,
        "est_sec_at_base_tempo": round(natural / base_tempo + pauses, 2),
    }
    if any(pins):
        row["pinned_take_ids"] = pins
        if len(pins) == 1:
            row["pinned_take_id"] = pins[0]
    if needed is None or needed > listen_tempo_threshold:
        row.update(action="shorten", cache_action=action,
                   reason=f"Không vừa mốc ở {listen_tempo_threshold:.2f}×, đề nghị rút lời. {reason}")
    return row


def _window_errors(cues: list[CueEntry], video_duration_sec: float | None) -> list[str]:
    errors: list[str] = []
    if video_duration_sec is not None and (not math.isfinite(video_duration_sec) or video_duration_sec <= 0):
        errors.append("Thời lượng phim không hợp lệ.")
    prev_end = 0.0
    seen_ids: set[str] = set()
    for idx, cue in enumerate(cues):
        if not cue.id:
            errors.append(f"Mốc {idx + 1} thiếu mã.")
        if not cue.text.strip():
            errors.append(f"[{cue.id}] Không có nội dung đọc.")
        if not (math.isfinite(cue.start) and math.isfinite(cue.end) and 0 <= cue.start < cue.end):
            errors.append(f"[{cue.id}] Mốc phải hữu hạn, bắt đầu không âm và kết thúc sau khi bắt đầu.")
            continue
        if cue.id in seen_ids:
            errors.append(f"[{cue.id}] Trùng mã cue_id '{cue.id}'.")
        seen_ids.add(cue.id)

        if cue.end <= cue.start + 0.20:
            errors.append(f"[{cue.id}] Cửa sổ thời gian quá hẹp hoặc âm ({cue.start:.2f}..{cue.end:.2f}s).")
        if idx > 0 and cue.start < prev_end + 0.04:
            errors.append(
                f"[{cue.id}] Chồng lấp mốc trước ({cue.start:.2f}s < {prev_end:.2f}s + 0.04s nghỉ tối thiểu)."
            )
        if video_duration_sec is not None and cue.end > video_duration_sec:
            errors.append(f"[{cue.id}] Mốc kết thúc {cue.end:.2f}s vượt quá thời lượng video {video_duration_sec:.2f}s.")
        if idx == len(cues) - 1 and video_duration_sec is not None and cue.start >= video_duration_sec - 0.23:
            errors.append(f"[{cue.id}] Không còn thời gian đọc sau khi dành khoảng nghỉ cuối phim.")
        prev_end = cue.end
    return errors


def validate_cue_windows(cues: list[CueEntry], video_duration_sec: float | None) -> None:
    errors = _window_errors(cues, video_duration_sec)
    if errors:
        raise JobInputError("Lỗi cấu hình mốc thời gian:\n  - " + "\n  - ".join(errors))


def audit_cues(
    cues: list[CueEntry],
    *,
    base_tempo: float = 1.0,
    pause_scale: float = 1.0,
    video_duration_sec: float | None = None,
    voice_id: str | None = None,
    cache: _DubCache | None = None,
    force_cues: set[str] | None = None,
    remix_cues: set[str] | None = None,
    listen_tempo_threshold: float = 1.12,
    project: str | None = None,
) -> CueAuditReport:
    """Pre-flight timing & bilingual phonetic linter (catches drift, truncation & 'Tây nói lơ lớ' traps before GPU)."""
    if not all(math.isfinite(t) and t > 0 for t in (base_tempo, listen_tempo_threshold)):
        raise ValueError("Tốc độ đọc và ngưỡng nghe phải là số dương hữu hạn.")
    if type(pause_scale) not in (int, float) or not math.isfinite(pause_scale) or pause_scale < 0:
        raise ValueError("Hệ số nghỉ phải là số hữu hạn không âm.")
    norm = VietnameseTextNormalizer(project=project)
    if voice_id:
        norm.set_voice_lexicon(VOICES_DIR / voice_id / "lexicon.json")
    errors = _window_errors(cues, video_duration_sec)
    warnings: list[str] = []
    forecasts: list[dict] = []

    if not cues:
        errors.append("Không có mốc cần đọc.")
    cache = cache or _DubCache({})
    calibration = cache.calibration()
    stale_ids = {ch.scene_id for ch in cache.stale_qa}
    plan = []
    counts = dict.fromkeys(("reuse", "rescore", "remix", "resynth", "shorten"), 0)

    listen_tempo_threshold = min(1.12, listen_tempo_threshold)
    for index, cue in enumerate(cues):
        if not all(map(math.isfinite, (cue.start, cue.end))):
            continue
        # Strip <en> blocks temporarily to check untagged Vietnamese text for raw grammar notation / homographs
        outside_en = RE_EN_TAG.sub(" __EN__ ", cue.text)
        if re.search(r"\bS\s*\+\s*V\b", outside_en):
            warnings.append(
                f"[{cue.id}] Có ký hiệu 'S + V' chưa viết thành lời ('chủ ngữ, động từ') -> TTS dễ đánh vần sai."
            )
        if re.search(r"\bto\s+(?:V|verb)\b", outside_en, flags=re.IGNORECASE):
            warnings.append(
                f"[{cue.id}] Cụm 'to V / to verb' chưa bọc <en>to verb</en> -> chữ 'to' sẽ bị đọc thành tiếng Việt 'to lớn'."
            )

        res = norm.normalize(cue.text, auto_en=True)
        # Detect English-opening sandwich (<en>...</en> + 1-3 Vi words + >=3-word <en>...</en>) that pulls Vietnamese tones
        if len(res.spans) >= 3 and res.spans[0].lang == "en" and res.spans[1].lang == "vi" and res.spans[2].lang == "en":
            mid_words = [w for w in res.spans[1].text.split() if re.search(r"[\wÀ-ỹ]", w)]
            en2_words = [w for w in res.spans[2].text.split() if re.search(r"[A-Za-z]", w)]
            if 1 <= len(mid_words) <= 3 and len(en2_words) >= 3:
                warnings.append(
                    f"[{cue.id}] Mở câu bằng Tiếng Anh rồi kẹp cụm Việt ngắn '{res.spans[1].text.strip()}' trước câu Tiếng Anh dài dễ bị kéo giọng lơ lớ. "
                    f"Khuyên đổi sang cấu trúc 2 vế '[Cụm Việt >= 3 từ] <en>[Cụm Anh]</en>' để kích hoạt bilingual_splice."
                )

        syl, _ = count_units(res.vieneu_text)
        if not syl and cue.text.strip():
            errors.append(f"[{cue.id}] Không có nội dung đọc sau chuẩn hóa.")
        available = _recording_window(cues, index, video_duration_sec)[0] if not errors else 0
        row = _cue_plan(
            cue, res.vieneu_text, cache, calibration, available_sec=available, base_tempo=base_tempo,
            pause_scale=pause_scale,
            listen_tempo_threshold=listen_tempo_threshold, stale=cue.id in stale_ids,
            forced=cue.id in (force_cues or ()), remix=cue.id in (remix_cues or ()),
        )
        plan.append(row)
        counts[row["action"]] += 1
        win_sec = row["window_sec"]
        est_sec = row["est_sec_at_base_tempo"]
        ratio = round(est_sec / max(win_sec, 0.1), 2)
        if row["action"] == "shorten":
            warnings.append(f"[{cue.id}] {row['reason']}")
        forecasts.append(
            {
                **row,
                "id": cue.id,
                "window": [cue.start, cue.end],
                "window_sec": win_sec,
                "syllables": syl,
                "est_sec_at_base_tempo": est_sec,
                "fill_ratio": ratio,
                "spans_langs": [s.lang for s in res.spans],
                "normalized": res.voxcpm_text,
            }
        )

    return CueAuditReport(
        ok=len(errors) == 0,
        cues_count=len(cues),
        errors=errors,
        warnings=warnings,
        cue_forecasts=forecasts,
        plan=plan,
        plan_summary=counts,
    )


def mix_voice_and_sfx(
    voice_wav: Path,
    sfx_wav: Path | None,
    out_mix_wav: Path,
    *,
    total_duration_sec: float,
    sfx_gain_db: float = 2.5,
    duck_amount: float = 0.45,
) -> dict:
    """Mix mastered 48kHz mono voice (-3 dB equal-power pan -> -14.2 LUFS stereo) with optional ducked stereo SFX."""
    v_mono, v_sr = sf.read(str(voice_wav), dtype="float32")
    if v_sr != SR:
        import librosa

        v_mono = librosa.resample(v_mono, orig_sr=v_sr, target_sr=SR, res_type="soxr_vhq")
    if v_mono.ndim > 1:
        v_mono = v_mono.mean(axis=1)

    total_n = int(round(total_duration_sec * SR))
    if len(v_mono) < total_n:
        v_mono = np.pad(v_mono, (0, total_n - len(v_mono)))
    else:
        v_mono = v_mono[:total_n]

    # -3.0 dB equal-power center pan law so mono -14 LUFS voice maps cleanly to -14 LUFS stereo
    voice_stereo = np.repeat((v_mono * 0.708)[:, None], 2, axis=1)

    if sfx_wav and sfx_wav.is_file():
        sfx, s_sr = sf.read(str(sfx_wav), dtype="float32")
        if s_sr != SR:
            import librosa

            sfx = librosa.resample(sfx.T, orig_sr=s_sr, target_sr=SR, res_type="soxr_vhq").T
        if sfx.ndim == 1:
            sfx = np.repeat(sfx[:, None], 2, axis=1)
        if len(sfx) < total_n:
            sfx = np.pad(sfx, ((0, total_n - len(sfx)), (0, 0)))
        else:
            sfx = sfx[:total_n]

        hop = int(0.010 * SR)
        n_frames = (total_n + hop - 1) // hop
        env = np.zeros(n_frames, dtype=np.float32)
        for i in range(n_frames):
            seg = v_mono[i * hop : min(total_n, (i + 1) * hop)]
            env[i] = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0

        smooth = np.zeros_like(env)
        cur = 0.0
        for i, val in enumerate(env):
            active = 1.0 if val > 0.016 else 0.0
            cur = cur + (0.35 if active > cur else 0.06) * (active - cur)
            smooth[i] = cur

        duck_curve = np.interp(
            np.arange(total_n, dtype=np.float32),
            np.arange(n_frames, dtype=np.float32) * hop,
            1.0 - float(np.clip(duck_amount, 0.0, 0.85)) * smooth,
        ).astype(np.float32)

        sfx_gain = float(10.0 ** (float(sfx_gain_db) / 20.0))
        mix = voice_stereo + sfx * (sfx_gain * duck_curve[:, None])
    else:
        mix = voice_stereo

    peak = float(np.max(np.abs(mix)))
    if peak > 0.89:
        over = np.abs(mix) > 0.84
        mix[over] = np.sign(mix[over]) * (0.84 + 0.07 * np.tanh((np.abs(mix[over]) - 0.84) / 0.07))
        peak2 = float(np.max(np.abs(mix)))
        if peak2 > 0.92:
            mix *= 0.92 / peak2

    out_mix_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_mix_wav), mix, SR, subtype="PCM_16")
    lufs = integrated_lufs(out_mix_wav)
    return {
        "mix_wav": str(out_mix_wav),
        "integrated_lufs": round(lufs, 2),
        "peak_linear": round(float(np.max(np.abs(mix))), 4),
    }


def _save_cached_take(cache_dir, sig, ch, selected, qa_ver, voice_fp, job_id):
    """Publish completed files only. Metadata is the commit marker for the pair."""
    meta = {
        "cache_version": DUB_CACHE_VERSION,
        "qa_version": qa_ver,
        "voice_fingerprint": voice_fp,
        "raw_text": ch.raw_text,
        "normalized_text": ch.normalized.voxcpm_text,
        "mode_used": selected.mode_used,
        "seed": selected.seed,
        "cfg_value": selected.cfg_value,
        "asr_text": selected.asr_text,
        **qa_details(selected),
        "cer_score": selected.cer_score,
        "syllable_errors": selected.syllable_errors,
        "timbre_similarity": selected.timbre_similarity,
        "total_score": selected.total_score,
        "qa_notes": selected.qa_notes,
    }
    if job_id:
        meta["job_id"] = job_id
    tmp = cache_dir / uuid4().hex
    wav, info = tmp.with_suffix(".wav.tmp"), tmp.with_suffix(".json.tmp")
    dest = cache_dir / f"{sig}.json"
    try:
        sf.write(wav, selected.samples, selected.sample_rate, format="WAV", subtype="PCM_24")
        info.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        dest.unlink(missing_ok=True)
        wav.replace(cache_dir / f"{sig}.wav")
        info.replace(dest)
    finally:
        wav.unlink(missing_ok=True)
        info.unlink(missing_ok=True)


def _rank_for_window(cues, index, chunks, takes, duration, tempo):
    """When the top take would overrun, use clean alternatives before speeding up."""
    ranked = {ch.index: sorted(takes[ch.index], key=rank_key, reverse=True) for ch in chunks}
    groups = list(ranked.values())
    available = _recording_window(cues, index, duration)[0] - 0.10 * (len(groups) - 1)
    excess = sum(g[0].duration_sec for g in groups) - available * tempo
    for group in groups:
        if excess <= 0:
            break
        best = group[0]
        shorter = [i for i, t in enumerate(group[1:], 1) if t.duration_sec < best.duration_sec
                   and not take_needs_review(t) and not t.syllable_errors]
        if shorter:
            # Preserve QA rank among fitting options. Otherwise recover as much time as possible.
            choice = min(shorter, key=lambda i: max(0, excess - best.duration_sec + group[i].duration_sec))
            group.insert(0, group.pop(choice))
            excess -= best.duration_sec - group[0].duration_sec
    return ranked


def _cue_progress(chunks):
    positions = {cid: i for i, cid in enumerate(dict.fromkeys(ch.scene_id for ch in chunks))}
    for chunk in chunks:
        yield positions[chunk.scene_id], len(positions), chunk


def dub_video_from_spec(
    spec_path: str | Path,
    *,
    voice_override: str | None = None,
    engine_override: str | None = None,
    tempo_override: float | None = None,
    resynth_cues: set[str] | None = None,
    max_takes: int = 6,
    audit_only: bool = False,
    audio_only: bool = False,
    verify_mix: bool = False,
    progress_cb: Callable[[str], None] | None = None,
    cancel_check: Callable[[], bool] | None = None,
    progress_event: Callable[[dict], None] | None = None,
    expected_input_id: str | None = None,
    job_id: str | None = None,
) -> dict:
    """End-to-end cue-locked video dubbing + incremental cache + auto-ducked SFX muxing."""
    log = progress_cb or (lambda m: None)
    check_cancelled(cancel_check)
    spec_file = Path(spec_path).resolve()
    spec_dir = spec_file.parent
    raw, cues = parse_dub_spec(spec_file)
    if spec_dir.parent.name == "projects":
        raw.setdefault("project", spec_dir.name)

    def _resolve_p(val: str | None) -> Path | None:
        if not val:
            return None
        p = Path(val)
        return p.resolve() if p.is_absolute() else (spec_dir / p).resolve()

    video_path = _resolve_p(raw.get("video"))
    video_dur = _probe_media_duration(video_path) if (video_path and video_path.is_file()) else raw.get("duration_sec")
    voice_id = str(voice_override or raw.get("voice") or "ngoc-huyen-2-0")
    resolved = resolve_voice(voice_id, voices_dir=VOICES_DIR, overrides={
        "engine": engine_override or raw.get("engine") or None,
        "pause_scale": raw.get("pause_scale"),
        "base_tempo_dub": tempo_override or raw.get("base_tempo") or None,
        "style_preset": raw.get("style_preset") or None,
        "inference_timesteps": raw.get("steps") or None,
    })
    voice_id, engine_name = resolved.voice_id, resolved.engine
    base_tempo = float(resolved.base_tempo_dub)
    max_tempo = float(raw.get("max_tempo") or 1.35)
    style_preset = resolved.dub_preset

    job_slug = str(raw.get("job_name") or f"dub-{(video_path or spec_file).stem}-{voice_id}")
    job_dir = _resolve_p(raw.get("job_dir")) or (OUTPUTS_DIR / job_slug)
    cache_dir = job_dir / "chunk_cache"
    force_cues = set(resynth_cues or ())
    qa_ver = _qa_version()
    sfx_source = _resolve_p(raw.get("sfx_wav")) or (video_path if raw.get("use_video_audio_as_sfx") else None)
    mix_inputs = (max_tempo, str(sfx_source), _mtime_ns(sfx_source), float(raw.get("sfx_gain_db", 2.5)),
                  float(raw.get("sfx_duck_amount", 0.45)))
    if resolved.pause_scale != 1.0:
        mix_inputs += (resolved.pause_scale,)
    mix_fp = hashlib.sha1(repr(mix_inputs).encode("utf-8")).hexdigest()[:12]

    # Reject invalid windows before any enrollment or cache migration.
    duration = float(video_dur) if video_dur is not None else None
    validate_cue_windows(cues, duration)

    t_begin = time.perf_counter()
    if audit_only:
        profile = _read_dub_profile(voice_id)
    else:
        if not audio_only and (not video_path or not video_path.is_file()):
            raise FileNotFoundError(f"Không tìm thấy video nguồn: {video_path}")
        from .pipeline import resolve_or_enroll_voice

        profile = resolve_or_enroll_voice(voice_id)

    voice_fp = _voice_fingerprint(profile) if profile else ""
    profile_id = profile.voice_id if profile else voice_id
    journal = DubJournal(job_id, qa_ver) if job_id else None
    cache = _prepare_dub_cache(
        cues, cache_dir, profile, voice_id=profile_id, voice_fp=voice_fp, qa_ver=qa_ver,
        engine_name=engine_name, style_preset=style_preset, resolved=resolved, raw=raw,
        force_cues=force_cues, read_only=audit_only, journal=journal,
    )
    from .selections import runs

    cue_chunks_map = cache.chunks
    all_chunks = [ch for chunks in cue_chunks_map.values() for ch in chunks]
    scopes = runs.scopes(raw.get("project_id") or job_slug, all_chunks)
    pinned = runs.pinned(scopes, all_chunks, skip_stale=True)
    if pinned:
        cache.cached_takes.update(pinned)
        cache.pinned_ids = {idx: take.pinned_id for idx, take in pinned.items()}
        cache.natural_sec.update({idx: take.duration_sec for idx, take in pinned.items()})
        cache.to_synth = [ch for ch in cache.to_synth if ch.index not in pinned]
        cache.stale_qa = [ch for ch in cache.stale_qa if ch.index not in pinned]
        for idx in pinned:
            cache.prev_takes.pop(idx, None)

    # Signatures describe normalized synthesis inputs even when the cache is empty.
    # Check the same snapshot of pins we will actually render, including multi-chunk cues.
    inputs = [raw, sorted(force_cues), resolved.to_dict(), voice_fp, cache.signatures, cache.pinned_ids]
    input_id = hashlib.sha256(json.dumps(inputs, sort_keys=True).encode()).hexdigest()
    if expected_input_id is not None and input_id != expected_input_id:
        raise PlanChanged()
    audit = audit_cues(
        cues, voice_id=profile_id, base_tempo=base_tempo, video_duration_sec=duration,
        project=raw.get("project"),
        pause_scale=resolved.pause_scale,
        listen_tempo_threshold=float(raw.get("listen_tempo_threshold", 1.12)),
        cache=cache, remix_cues=_remix_cues(job_dir, cues, base_tempo, mix_fp), force_cues=force_cues,
    )
    for w in audit.warnings:
        log(f"  ⚠ [Audit] {w}")
    if audit_only:
        return dict(asdict(audit), input_id=input_id)

    if not audit.ok:
        raise ValueError("\n".join(audit.errors))
    assert (video_path or audio_only) and video_dur is not None and profile
    total_video_sec = float(video_dur)
    from .pipeline import _make_engine, _synth_take, _write_review_html

    cache_dir.mkdir(parents=True, exist_ok=True)
    if journal:
        journal.begin(cache, cache_dir)
    folder = job_dir
    job_dir = folder / "runs" / uuid4().hex
    job_dir.mkdir(parents=True)

    rights_note = license_warning(profile)
    if rights_note:
        log(f"  ⚠ [Quyền dùng giọng] {rights_note}")

    cached_takes, prev_takes = cache.cached_takes, cache.prev_takes
    stale_qa, to_synth = cache.stale_qa, cache.to_synth
    resynth_seed_bump = cache.resynth_seed_bump
    adopted_legacy = cache.adopted_legacy

    if adopted_legacy:
        log(f"  Nhận lại {adopted_legacy} câu từ cache phiên bản cũ (không đọc lại các câu đã duyệt).")
    log(f"1/5 Tổng cộng {len(cues)} mốc -> {len(all_chunks)} câu ({len(cached_takes)} cache, {len(to_synth)} sinh mới).")
    cfg = build_synthesis_config(
        resolved, tempo=base_tempo,
        inference_timesteps=int(resolved.inference_timesteps),
        base_seed=int(raw.get("base_seed") or 108),
    )

    reranker = PronunciationReranker()
    aligner = ChunkForcedAligner()
    speaker_enc = get_speaker_encoder()
    ref_emb = None
    if speaker_enc is not None and Path(profile.reference_wav).exists():
        r_wav, r_sr = sf.read(str(profile.reference_wav), dtype="float32")
        ref_emb = speaker_enc.embed(r_wav, int(r_sr))

    takes_by_chunk: dict[int, list[CandidateTake]] = {idx: [tk] for idx, tk in cached_takes.items()}

    cue_indices = {cue.id: i for i, cue in enumerate(cues)}
    ranked_takes = takes_by_chunk.copy()

    def save(ch, selected):
        sig = cache.signatures[ch.index]
        if journal is None or journal.can_publish(cache_dir, sig):
            _save_cached_take(cache_dir, sig, ch, selected, qa_ver, voice_fp, job_id)

    engine = None

    def candidate(ch, ch_cfg, k, done, total):
        nonlocal engine
        entry = journal.load(ch.index, k) if journal else None
        if entry:
            tk, scored = entry
            if scored:
                return tk
        else:
            checkpoint(cancel_check, progress_event, "generating", done, total)
            if engine is None:
                hw = check_hardware(min_free_ram_gib=3.5)
                log(f"2/5 Tổng hợp Closed-Loop trên {hw.gpu_name} (VRAM trống {hw.free_vram_gib:.1f} GiB)...")
                engine = _make_engine(cfg, profile)
                engine.load()
            tk = _synth_take(engine, ch_cfg, ch, profile, k, len(all_chunks), log)
            if journal:
                journal.save(ch.index, k, tk, scored=False)
        checkpoint(cancel_check, progress_event, "checking", done, total)
        reranker.score_candidates(ch, [tk], use_asr=True, ref_embedding=ref_emb, speaker_encoder=speaker_enc)
        if journal:
            journal.save(ch.index, k, tk, scored=True)
        return tk

    try:
        check_cancelled(cancel_check)
        reranker.load()
        aligner._asr = reranker._asr
        if stale_qa:
            log(f"  Chấm lại QA {len(stale_qa)} câu lấy từ cache vì bộ chấm đã thay đổi...")
            for done, total, ch in _cue_progress(stale_qa):
                checkpoint(cancel_check, progress_event, "checking", done, total)
                reranker.score_candidates(
                    ch, [cached_takes[ch.index]], use_asr=True, ref_embedding=ref_emb, speaker_encoder=speaker_enc
                )
                if journal:
                    journal.save(ch.index, "cached", cached_takes[ch.index], scored=True)
                save(ch, cached_takes[ch.index])
        if to_synth:
            check_cancelled(cancel_check)
            try:
                for done, total, ch in _cue_progress(to_synth):
                    ch_cfg = replace(cfg, base_seed=resynth_seed_bump[ch.index]) if ch.index in resynth_seed_bump else cfg
                    cands: list[CandidateTake] = []
                    for k in range(max(1, int(max_takes))):
                        if k >= 1:
                            best = max(cands, key=rank_key)
                            if listen_only(best):
                                break
                            if (
                                not take_needs_retry(best)
                                and best.syllable_errors == 0.0
                                and best.total_score >= 98.0
                                and (best.timbre_similarity is None or best.timbre_similarity >= 0.58)
                            ):
                                break
                            log(
                                f"  ↻ [Tự sửa {ch.scene_id}] điểm={best.total_score:.1f}, "
                                f"lỗi={best.syllable_errors:g}, timbre={best.timbre_similarity} -> seed #{k + 1}"
                            )
                        try:
                            cands.append(candidate(ch, ch_cfg, k, done, total))
                        except JobCancelled:
                            # The journal goes away on cancel. Preserve the best scored
                            # candidate even when stopped partway through another try.
                            if journal and cands:
                                save(ch, max(cands, key=rank_key))
                            raise
                    takes_by_chunk[ch.index] = cands
                    # Save even a partial cue. As soon as the last chunk is ready, apply
                    # the original window-aware ranking before the next checkpoint.
                    group = cue_chunks_map[ch.scene_id]
                    if all(part.index in takes_by_chunk for part in group):
                        ranked = _rank_for_window(cues, cue_indices[ch.scene_id], group, takes_by_chunk,
                                                  total_video_sec, base_tempo)
                        for part in group:
                            if part.index not in ranked_takes or ranked[part.index][0] is not ranked_takes[part.index][0]:
                                save(part, ranked[part.index][0])
                        ranked_takes.update(ranked)
                    else:
                        ranked_takes[ch.index] = sorted(cands, key=rank_key, reverse=True)
                        save(ch, ranked_takes[ch.index][0])
            finally:
                if engine is not None:
                    engine.unload()

        chunk_results: list[ChunkSynthResult] = []
        take_files: dict[tuple[int, int], str] = {}
        cr_by_index: dict[int, ChunkSynthResult] = {}

        for ch in all_chunks:
            ranked = ranked_takes[ch.index]
            selected = ranked[0]
            alts = ranked[1:]
            prev = prev_takes.get(ch.index)
            if prev is not None:
                # --resynth asks for a NEW take (often because a listener disliked the old one), so the new
                # best is used; the previous take stays reachable as an alternative in review.html.
                alts = alts + [prev]
                if rank_key(prev) > rank_key(selected):
                    log(
                        f"  ⚠ [{ch.scene_id}] bản sinh lại điểm {selected.total_score:.1f} thấp hơn bản cũ "
                        f"{prev.total_score:.1f}; bản cũ vẫn nằm trong review.html (alt)."
                    )
            cr = ChunkSynthResult(
                chunk_index=ch.index,
                scene_id=ch.scene_id,
                raw_text=ch.raw_text,
                normalized_text=ch.normalized.voxcpm_text,
                intent=ch.intent,
                pause_after=ch.pause_after,
                selected=selected,
                alternatives=alts,
            )
            chunk_results.append(cr)
            cr_by_index[ch.index] = cr

        checkpoint(cancel_check, progress_event, "assembling", 0, len(cues))
        log(f"3/5 Khóa cứng {len(cues)} mốc hình trên timeline {total_video_sec:.2f}s (tempo {base_tempo:.2f}x)...")
        total_samples = int(round(total_video_sec * SR))
        rng = np.random.default_rng(20261118)
        room_tpl = _room_template(profile, SR)
        timeline = _make_room_pause(room_tpl, total_samples, rng)
        chunk_spans: list[ChunkSpanTiming] = []
        cue_timing_report: list[dict] = []
        intra_pause_samples = int(round(0.16 * cfg.pause_scale * SR))
        listen_threshold = min(1.12, float(raw.get("listen_tempo_threshold", 1.12)))
        listen_required_cues: list[str] = []
        review_reasons: list[dict] = []
        clipped_details: list[dict] = []
        kept_approved_output = False

        for cue_idx, cue in enumerate(cues):
            checkpoint(cancel_check, progress_event, "assembling", cue_idx, len(cues))
            crs = [cr_by_index[ch.index] for ch in cue_chunks_map[cue.id]]
            avail_sec, next_t0, hard_limit_sample = _recording_window(cues, cue_idx, total_video_sec)
            raw_segs = [cr.selected.samples.astype(np.float32) for cr in crs]
            base_segs = [_apply_pitch_preserving_tempo(seg, SR, base_tempo) for seg in raw_segs]
            eff_tempo = base_tempo
            eff_intra = intra_pause_samples
            total_cue_sec = (sum(len(s) for s in base_segs) + eff_intra * max(0, len(base_segs) - 1)) / SR

            if total_cue_sec > avail_sec:
                eff_intra = int(round(0.10 * cfg.pause_scale * SR))
                target_sp = max(0.35, avail_sec - (eff_intra * max(0, len(base_segs) - 1)) / SR)
                eff_tempo = float(min(max_tempo, max(base_tempo, (sum(len(s) for s in raw_segs) / SR) / target_sp)))
                base_segs = [_apply_pitch_preserving_tempo(seg, SR, eff_tempo) for seg in raw_segs]

            max_span_sec = (hard_limit_sample - round(cue.start * SR)) / SR
            cur_cue_sec = (sum(len(s) for s in base_segs) + eff_intra * max(0, len(base_segs) - 1)) / SR
            if cur_cue_sec > max_span_sec:
                import librosa

                trimmed_raw = [librosa.effects.trim(s, top_db=40)[0] for s in raw_segs]
                eff_intra = int(round(0.07 * SR))
                target_sp = max(0.30, max_span_sec - (eff_intra * max(0, len(trimmed_raw) - 1)) / SR)
                eff_tempo = float(min(max_tempo, max(eff_tempo, (sum(len(s) for s in trimmed_raw) / SR) / target_sp)))
                base_segs = [_apply_pitch_preserving_tempo(s, SR, eff_tempo) for s in trimmed_raw]

            cursor = int(round(cue.start * SR))
            cue_start_s = cursor / SR
            clipped_samples_total = 0
            for j, (cr, seg) in enumerate(zip(crs, base_segs)):
                end_pos = min(total_samples, hard_limit_sample, cursor + len(seg))
                avail_len = max(0, end_pos - cursor)
                if len(seg) > avail_len:
                    clipped_samples_total += len(seg) - avail_len
                seg_clipped = seg[:avail_len]
                if len(seg_clipped) > 128:
                    f_n = min(192, len(seg_clipped) // 4)
                    seg_clipped = seg_clipped.copy()
                    seg_clipped[:f_n] *= np.linspace(0.0, 1.0, f_n, dtype=np.float32)
                    seg_clipped[-f_n:] *= np.linspace(1.0, 0.0, f_n, dtype=np.float32)
                    timeline[cursor:end_pos] = seg_clipped

                s_sec = round(cursor / SR, 3)
                e_sec = round(end_pos / SR, 3)
                is_last = j == len(crs) - 1
                chunk_spans.append(
                    ChunkSpanTiming(
                        chunk_index=cr.chunk_index,
                        scene_id=cue.id,
                        raw_text=cr.raw_text,
                        normalized_text=cr.normalized_text,
                        start_sec=s_sec,
                        end_sec=e_sec,
                        pause_after_sec=round(max(0.05, next_t0 - e_sec) if is_last else (eff_intra / SR), 3),
                    )
                )
                cursor = end_pos
                if not is_last:
                    cursor = min(hard_limit_sample, cursor + eff_intra)

            cue_end_s = cursor / SR
            overrun_samples = max(0, cursor - round(cue.end * SR))
            tempo_used = round(eff_tempo, 3)
            clipped_ms = 0.0
            if clipped_samples_total:
                # Never let rounding hide a cut of just one or two samples.
                clipped_ms = max(0.1, round(clipped_samples_total / SR * 1000.0, 1))
                if not clipped_details:
                    draft = _draft_for_approved_output(folder)
                    if draft is not None:
                        job_dir = draft
                        kept_approved_output = True
                        log(f"  Giữ nguyên bản đã duyệt. Lưu bản nháp tại {job_dir}")

                filename = _cue_filename(job_dir / "natural", cue.id, clipped_details)
                natural_wav = _save_full_cue(job_dir / "natural" / filename, raw_segs, eff_intra)
                fitted_wav = _save_full_cue(job_dir / "fitted" / filename, base_segs, eff_intra)
                clipped_details.append({
                    "cue_id": cue.id, "clipped_ms": clipped_ms,
                    "tempo_used": tempo_used, "natural_wav": str(natural_wav), "fitted_wav": str(fitted_wav),
                })
                detail = f"Thiếu {clipped_ms:.1f} ms ở tốc độ {tempo_used:g}×. Nên rút gọn 2–4 từ."
                log(f"  ⚠ [Tràn mốc {cue.id}] {detail}")
                review_reasons.append({"cue_id": cue.id, "code": "clipped", "detail": detail})
            if eff_tempo > listen_threshold:
                listen_required_cues.append(cue.id)
                review_reasons.append({
                    "cue_id": cue.id, "code": "tempo_over_listen_threshold",
                    "detail": f"Tốc độ {eff_tempo:g}× vượt ngưỡng nghe lại {listen_threshold:g}×.",
                })
            cue_timing_report.append(
                {
                    "cue_id": cue.id,
                    "window": [round(cue.start, 2), round(cue.end, 2)],
                    "actual": [round(cue_start_s, 3), round(cue_end_s, 3)],
                    "overrun_ms": max(0.1, round(overrun_samples * 1000 / SR, 1)) if overrun_samples else 0,
                    "tempo_used": tempo_used,
                    "clipped_ms": clipped_ms,
                    "spoken": " ".join(cr.normalized_text for cr in crs),
                    "natural_sec": round((sum(map(len, raw_segs)) + eff_intra * (len(raw_segs) - 1)) / SR, 6),
                    "fitted_sec": round((sum(map(len, base_segs)) + eff_intra * (len(base_segs) - 1)) / SR, 6),
                    "script": cue.text,
                }
            )

        # Only now is the destination known. The approved review page also depends on takes/.
        takes_dir = job_dir / "takes"
        takes_dir.mkdir(parents=True, exist_ok=True)

        for ch, cr in zip(all_chunks, chunk_results):
            selected, alts = cr.selected, cr.alternatives
            sel_path = takes_dir / f"chunk_{ch.index:03d}_best_seed{selected.seed}.wav"
            sf.write(str(sel_path), selected.samples, selected.sample_rate, subtype="PCM_24")
            take_files[(ch.index, 0)] = f"takes/{sel_path.name}"
            for a_idx, alt in enumerate(alts, 1):
                alt_path = takes_dir / f"chunk_{ch.index:03d}_alt{a_idx}_seed{alt.seed}.wav"
                sf.write(str(alt_path), alt.samples, alt.sample_rate, subtype="PCM_24")
                take_files[(ch.index, a_idx)] = f"takes/{alt_path.name}"

        peak_raw = float(np.max(np.abs(timeline)))
        if peak_raw > 1e-6:
            timeline = timeline * min(0.92 / peak_raw, 2.2)

        raw_tl_wav = TEMP_DIR / f"dub_raw_{uuid4().hex}.wav"
        voice_master_wav = job_dir / "voice_48k.wav"
        sf.write(str(raw_tl_wav), timeline, SR, subtype="PCM_24")
        try:
            master_wav_broadcast(
                raw_tl_wav,
                voice_master_wav,
                sample_rate=SR,
                expected_samples=total_samples,
                style_preset=style_preset,
            )
        finally:
            raw_tl_wav.unlink(missing_ok=True)
        voice_master_mp3 = job_dir / "voice_48k.mp3"
        export_mp3_192k(voice_master_wav, voice_master_mp3)

        log("4/5 Căn mốc từng từ (Forced Alignment) & xuất phụ đề .srt + review.html...")
        words: list[AlignedWord] = aligner.align_assembled(voice_master_wav, chunk_spans, use_whisper_words=True)
    finally:
        aligner._asr = None
        reranker.unload()
        release_gpu_memory()

    out_mp4 = (_resolve_p(raw.get("out_mp4")) or video_path.with_name(f"{video_path.stem}-{voice_id}.mp4")
               if video_path else folder / "voice.mp4")
    srt_out = _resolve_p(raw.get("out_srt")) or out_mp4.with_suffix(".srt")
    target_mp4, target_srt = out_mp4, srt_out
    out_mp4 = job_dir / "video.mp4"
    srt_out = job_dir / "subtitles.srt"
    export_srt(words, job_dir / "subtitles.srt")
    # word-level timings of the final voice track, for callers that burn their own captions later
    words_payload = json.dumps(
        [{"text": w.text, "t0": round(float(w.t0), 3), "t1": round(float(w.t1), 3), "cue": w.scene_id} for w in words],
        ensure_ascii=False,
    )
    (job_dir / "words.json").write_text(words_payload, encoding="utf-8")
    srt_out.with_suffix(".words.json").write_text(words_payload, encoding="utf-8")

    needs_review = []
    for cr in chunk_results:
        if take_needs_review(cr.selected):
            needs_review.append(cr.chunk_index + 1)
            review_reasons.append({"cue_id": cr.scene_id, "code": "needs_review_chunk",
                                   "detail": _chunk_review_detail(cr)})
    clipped_cues = [d["cue_id"] for d in clipped_details]
    export_ok = not clipped_cues
    review_required = bool(review_reasons)
    review_html = job_dir / "review.html"
    title = f"ViVoice Dub · {video_path.name if video_path else 'Giọng riêng'} · {profile.display_name} ({base_tempo:.2f}x)"
    if not export_ok:
        title += f" · Bản nháp bị cắt lời ở mốc {', '.join(clipped_cues)}"
    elif review_required:
        title += " · Cần nghe lại"
    _write_review_html(
        review_html,
        title=title,
        engine=engine_name,
        profile=profile,
        wav_rel=voice_master_wav.name,
        mp3_rel=voice_master_mp3.name,
        duration_sec=total_video_sec,
        chunk_results=chunk_results,
        take_files=take_files,
        license_note=rights_note,
    )

    check_cancelled(cancel_check)
    sfx_wav = _resolve_p(raw.get("sfx_wav"))
    extracted_sfx: Path | None = None
    if not sfx_wav and raw.get("use_video_audio_as_sfx"):
        extracted_sfx = TEMP_DIR / f"dub_vid_sfx_{job_slug}.wav"
        proc_ex = subprocess.run(
            [find_ffmpeg(), "-v", "error", "-y", "-i", str(video_path), "-vn", "-ar", str(SR), "-ac", "2", str(extracted_sfx)],
            capture_output=True,
        )
        if proc_ex.returncode == 0 and extracted_sfx.is_file():
            sfx_wav = extracted_sfx

    log("5/5 Trộn âm chuẩn -14 LUFS Stereo (tự động ducking SFX) & đóng gói MP4...")
    mix_wav = job_dir / "master_mix_48k.wav"
    try:
        mix_info = mix_voice_and_sfx(
            voice_master_wav,
            sfx_wav,
            mix_wav,
            total_duration_sec=total_video_sec,
            sfx_gain_db=float(raw.get("sfx_gain_db", 2.5)),
            duck_amount=float(raw.get("sfx_duck_amount", 0.45)),
        )
    finally:
        if extracted_sfx:
            extracted_sfx.unlink(missing_ok=True)

    if video_path:
        _mux(video_path, mix_wav, out_mp4)
    if verify_mix:
        _verify_mix(out_mp4 if video_path else mix_wav, cue_timing_report, review_reasons,
                    cancel_check, progress_event)
        review_required = bool(review_reasons)

    mean_score = round(sum(cr.selected.total_score for cr in chunk_results) / max(1, len(chunk_results)), 2)
    mean_cer = round(sum(cr.selected.cer_score for cr in chunk_results) / max(1, len(chunk_results)), 4)
    timbres = [cr.selected.timbre_similarity for cr in chunk_results if cr.selected.timbre_similarity is not None]

    chunks_manifest = [
        {
            "index_1based": cr.chunk_index + 1,
            "cue_id": cr.scene_id,
            "raw_text": cr.raw_text,
            "normalized_text": cr.normalized_text,
            "mode_used": cr.selected.mode_used,
            "seed": cr.selected.seed,
            "asr_text": cr.selected.asr_text,
            **qa_details(cr.selected),
            "cer_score": cr.selected.cer_score,
            "syllable_errors": cr.selected.syllable_errors,
            "timbre_similarity": cr.selected.timbre_similarity,
            "total_score": cr.selected.total_score,
            "qa_notes": cr.selected.qa_notes,
            "file": take_files.get((cr.chunk_index, 0), ""),
        }
        for cr in chunk_results
    ]
    summary = {
        "project_slug": raw.get("project") or raw.get("project_id"),
        "status": "clipped" if not export_ok else "needs_review" if review_required else "ok",
        "run_status": "completed",
        "export_ok": export_ok,
        "ok": export_ok,
        "review_required": review_required,
        "review_reasons": review_reasons,
        "clipped_details": clipped_details,
        "listen_required_cues": listen_required_cues,
        "listen_tempo_threshold": listen_threshold,
        "kept_approved_output": kept_approved_output,
        "run_id": job_dir.name,
        "voice_id": profile_id,
        "engine": engine_name,
        # Without a source video (B7 voice-only dub) there is no MP4 to report or publish.
        "mp4": str(out_mp4) if video_path else None,
        "srt": str(srt_out),
        "out_mp4": str(out_mp4 if kept_approved_output else target_mp4) if video_path else None,
        "out_srt": str(srt_out if kept_approved_output else target_srt),
        "review_html": str(review_html),
        "voice_mp3": str(voice_master_mp3),
        "voice_wav": str(voice_master_wav),
        "mix_info": mix_info,
        "cues": len(cues),
        "chunks": len(chunk_results),
        "base_tempo": base_tempo,
        "mean_score": mean_score,
        "mean_cer": mean_cer,
        "min_timbre_similarity": min(timbres) if timbres else None,
        "mean_timbre_similarity": round(sum(timbres) / len(timbres), 4) if timbres else None,
        "needs_review_chunks_1based": needs_review,
        "clipped_cues": clipped_cues,
        "overrun_cues": [row["cue_id"] for row in cue_timing_report if row["overrun_ms"]],
        "license_warning": rights_note,
        "cache": {
            "version": DUB_CACHE_VERSION,
            "mix_fingerprint": mix_fp,
            "voice_fingerprint": voice_fp,
            "qa_version": qa_ver,
            "reused": len(cached_takes),
            "synthesized": len(to_synth),
            "adopted_legacy": adopted_legacy,
            "rescored": len(stale_qa),
        },
        "elapsed_sec": round(time.perf_counter() - t_begin, 1),
    }
    doc = {**summary, "cue_timings": cue_timing_report, "chunk_details": chunks_manifest}
    runs.require_files([voice_master_wav, voice_master_mp3, review_html, mix_wav, *([out_mp4] if video_path else []),
                        srt_out, job_dir / "words.json", *(job_dir / f for f in take_files.values())])
    check_cancelled(cancel_check)
    exports = {}
    if not kept_approved_output:
        exports = {target_srt: srt_out, target_srt.with_suffix(".words.json"): job_dir / "words.json"}
        if video_path:
            exports[target_mp4] = out_mp4
        # Old CLI tools also browse the flat takes directory. Never overwrite an old take.
        exports.update({folder / ref: job_dir / ref for ref in take_files.values()
                        if not (folder / ref).exists()})
    runs.finish(folder, job_dir, doc, chunk_results, take_files, scopes, {i - 1 for i in needs_review},
                exports, cancel_check=cancel_check)
    if video_path and not kept_approved_output:
        after_render(target_mp4, log)
    return summary


def _mux(video_path, mix_wav, out_mp4):
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    mux_target = out_mp4 if out_mp4.resolve() != video_path.resolve() else TEMP_DIR / f"mux_{out_mp4.name}"
    subprocess.run(
        [
            find_ffmpeg(), "-v", "error", "-y",
            "-i", str(video_path),
            "-i", str(mix_wav),
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "256k",
            "-ar", str(SR),
            "-shortest",
            str(mux_target),
        ],
        check=True,
    )
    if mux_target != out_mp4:
        shutil.move(str(mux_target), str(out_mp4))


def _draft_for_approved_output(job_dir: Path) -> Path | None:
    manifest = job_dir / "manifest.json"
    if not manifest.is_file():
        return None
    previous = json.loads(manifest.read_text(encoding="utf-8-sig"))
    if previous.get("human_listening_approved") is not True and previous.get("approved") is not True:
        return None
    draft = job_dir / time.strftime("draft-%Y%m%d-%H%M%S")
    try:
        draft.mkdir()
    except FileExistsError:
        draft = draft.with_name(f"{draft.name}-{uuid4().hex[:8]}")
        draft.mkdir()
    return draft


def _cue_filename(directory: Path, cue_id: str, previous: list[dict]) -> str:
    """Leave room for the separator and .wav under Windows MAX_PATH (UTF-16 units)."""
    budget = min(56, 259 - len(str(directory.absolute()).encode("utf-16-le")) // 2 - 5)
    if (len(cue_id.encode("utf-16-le")) // 2 <= budget
            and not re.search(r'[<>:"/\\|?*\x00-\x1f]', cue_id) and not Path(cue_id + ".wav").is_reserved()
            and not any(d["cue_id"].casefold() == cue_id.casefold() for d in previous)):
        return cue_id + ".wav"
    # '~' cannot occur in a pinnable ID, so a shortened name cannot shadow a short ID.
    # Keep at least 40 bits even when the root itself requires long-path support.
    digest = hashlib.sha256(cue_id.encode()).hexdigest()[:max(10, min(16, budget - 1))]
    prefix = re.sub(r"[^a-zA-Z0-9_-]", "_", cue_id[:max(0, budget - len(digest) - 1)])
    return f"{prefix}~{digest}.wav"


def _save_full_cue(wav: Path, segments: list[np.ndarray], pause_samples: int) -> Path:
    """Keep speech and intra-cue gaps before timeline cuts and fades."""
    wav.parent.mkdir(exist_ok=True)
    pause = np.zeros(pause_samples, dtype=np.float32)
    with wav.open("w+b") as stream, sf.SoundFile(
        stream, "w", format="WAV", samplerate=SR, channels=1, subtype="PCM_24"
    ) as out:
        for i, seg in enumerate(segments):
            if i:
                out.write(pause)
            out.write(seg)
    return wav


def _chunk_review_detail(cr: ChunkSynthResult) -> str:
    """Say why a chunk needs listening, so the reviewer starts with the critical tokens."""
    take = cr.selected
    parts = [f"Cần nghe lại đoạn #{cr.chunk_index + 1}"]
    critical = [m for m in (getattr(take, "mismatches", None) or []) if m.get("severity") == "critical"]
    if critical:
        pairs = ", ".join(f"“{m.get('expected')}” → “{m.get('heard')}”" for m in critical[:3])
        parts.append(f"lệch từ quan trọng {pairs}")
    if getattr(take, "asr_unreliable", False):
        parts.append("bản chép máy không tin cậy, nghe đối chiếu thay vì sinh lại")
    flags = sorted({f.get("code") for f in (getattr(take, "audio_flags", None) or []) if f.get("code")})
    if flags:
        parts.append("cờ âm thanh " + ", ".join(flags))
    return ": ".join(parts[:1]) + (" — " + "; ".join(parts[1:]) if len(parts) > 1 else "") + "."


def _verify_mix(media, timings, reasons, cancelled, progress):
    """Decode the exported audio once. Store ASR by actual sample window, never on report GET."""
    from .qa import syllable_errors

    wav = TEMP_DIR / f"check_{uuid4().hex}.wav"
    scorer = PronunciationReranker()
    try:
        check_cancelled(cancelled)
        subprocess.run([find_ffmpeg(), "-v", "error", "-i", str(media), "-vn", "-ac", "1",
                        "-ar", "16000", str(wav)], check=True)
        scorer.load()
        with sf.SoundFile(wav) as audio:
            for i, row in enumerate(timings):
                checkpoint(cancelled, progress, "checking", i, len(timings))
                start, end = [round(t * audio.samplerate) for t in row["actual"]]
                note = None
                if end > len(audio) or start >= end:
                    note = "Bản ghép thiếu âm thanh ở mốc đã xuất."
                elif scorer._asr is None:
                    note = "Chưa chép được lời bản ghép."
                else:
                    audio.seek(start)
                    samples = audio.read(end - start, dtype="float32")
                    text = scorer._asr({"array": samples, "sampling_rate": audio.samplerate},
                                       batch_size=1, num_workers=0,
                                       generate_kwargs={"task": "transcribe"})["text"]
                    row["mix_asr"] = text
                    errors, notes = syllable_errors(row["spoken"], text)
                    if errors or not text.strip():
                        note = "Bản ghép khác lời đọc. " + " · ".join(notes)
                if note:
                    reasons.append(dict(cue_id=row["cue_id"], code="mix_check", detail=note))
    finally:
        wav.unlink(missing_ok=True)
        scorer.unload()
