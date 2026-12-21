"""Multi-Source Single-Speaker Corpus Harvester & Purity Filter for VoxCPM2 Speaker LoRA.

Solves the "10–20 minutes of clean target speech" bottleneck without requiring an unbroken
20-minute monologue:
1. Aggregates utterances across many short clips (TikTok/Shorts/Reels), sliced long lectures
   (Empire LMS / Google Drive 60-min MP4s), or open multi-hour corpora (`v2-pool` / HuggingFace).
2. Enforces single-speaker purity via ECAPA-TDNN (`voice_studio.speaker`, default cosine >= 0.65,
   fail-closed unless `allow_unfiltered=True`): rejects secondary speakers, student questions,
   intro jingles, or mismatched TTS voices on the same channel.
3. Filters Whisper hallucinations (YouTube subscribe/outro loops, subtitle watermarks, high zlib
   compression repetition, and low-energy/broadband noise segments) with `language="vietnamese"`.
4. Splits `train` and `val` with zero `audio` or `ref_audio` leakage (disjoint Vietnamese clips
   and disjoint English replay speakers).
5. Follows the official VoxCPM fine-tuning guide (voxcpm.readthedocs.io/en/latest/finetuning):
   every clip has edge silence trimmed (tail < 0.5 s is the main fix for "generation never stops")
   and loudness matched; 30–50% of training rows carry `ref_audio`; LoRA lr 1e-4 / dropout 0.0 /
   r 32; a short epoch sweep with one checkpoint per epoch, so the best checkpoint is picked by
   real inference instead of training 12–18 epochs to a single end point.
"""
from __future__ import annotations

import collections
import json
import re
import shutil
import subprocess
import time
import zipfile
import zlib
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Callable, Literal

import librosa
import numpy as np
import soundfile as sf

from .config import LORAS_DIR, TEMP_DIR, VOICES_DIR
from .enroll import (
    VIDEO_EXTS,
    VoiceProfile,
    _apply_micro_fade,
    _extract_audio_44k_stereo,
    _highpass_and_normalize,
    _segment_utterances,
    find_ffmpeg,
    slugify_voice_id,
)
from .lora_gate import is_lora_dir_approved
from .speaker import SpeakerEncoder, get_speaker_encoder

SUPPORTED_MEDIA_EXTS = {".wav", ".mp3", ".m4a", ".flac", ".ogg", ".opus", ".aac", *VIDEO_EXTS}
DEFAULT_POOL_DIR = LORAS_DIR / "_colab-research-staging" / "v2-pool"

# Training-clip conditioning (official guide: trailing silence < 0.5 s, normalize inconsistent levels).
LORA_LEAD_SILENCE_MAX_SEC = 0.20
LORA_TAIL_SILENCE_MAX_SEC = 0.30
LORA_TARGET_ACTIVE_RMS_DBFS = -22.0
LORA_PEAK_CEILING = 10 ** (-1.0 / 20.0)  # -1 dBFS
_EDGE_TRIM_TOP_DB = 40.0

# Official LoRA hyper-parameters (conf/voxcpm_v2/voxcpm_finetune_lora.yaml + fine-tuning guide/FAQ).
LORA_LEARNING_RATE = 1e-4
LORA_WEIGHT_DECAY = 0.01
LORA_DROPOUT = 0.0
LORA_RANK = 32
LORA_TRAIN_REF_RATIO = 0.5  # "30–50% of your training samples include ref_audio"
LORA_EFFECTIVE_BATCH = 8
LORA_SWEEP_EPOCHS = 10  # "1–3 epochs are usually sufficient": sweep past that, keep every epoch, pick by inference
LORA_SWEEP_EPOCHS_WARM_START = 6
LORA_MAX_CHECKPOINTS = 12
LORA_MIN_STEPS = 30
LORA_MAX_STEPS = 600


def lora_training_schedule(n_train: int, *, warm_start: bool, effective_batch: int = LORA_EFFECTIVE_BATCH) -> dict[str, int]:
    """Epoch sweep with one checkpoint per epoch (capped), cosine warmup at the official 10% ratio."""
    steps_per_epoch = max(1, -(-max(int(n_train), 1) // int(effective_batch)))
    max_epochs = LORA_SWEEP_EPOCHS_WARM_START if warm_start else LORA_SWEEP_EPOCHS
    max_steps = int(min(LORA_MAX_STEPS, max(LORA_MIN_STEPS, steps_per_epoch * max_epochs)))
    max_epochs = max(1, round(max_steps / steps_per_epoch))
    save_interval = max(steps_per_epoch, -(-max_steps // LORA_MAX_CHECKPOINTS))
    return {
        "effective_batch": int(effective_batch),
        "steps_per_epoch": steps_per_epoch,
        "max_epochs": int(max_epochs),
        "max_steps": max_steps,
        "save_interval": int(save_interval),
        "warmup_steps": max(3, int(round(0.1 * max_steps))),
    }


def condition_training_clip(samples: np.ndarray, sr: int) -> np.ndarray:
    """Trim edge silence to <= 0.2 s lead / 0.3 s tail, match active-speech loudness, cap peaks at -1 dBFS."""
    y = np.asarray(samples, dtype=np.float32)
    if y.ndim > 1:
        y = y.mean(axis=1)
    if len(y) < int(0.1 * sr) or float(np.max(np.abs(y))) < 1e-6:
        return y
    _, (ts, te) = librosa.effects.trim(y, top_db=_EDGE_TRIM_TOP_DB, frame_length=1024, hop_length=256)
    ts, te = int(ts), int(te)
    a = max(0, ts - int(LORA_LEAD_SILENCE_MAX_SEC * sr))
    b = min(len(y), te + int(LORA_TAIL_SILENCE_MAX_SEC * sr))
    y = y[a:b].copy()

    frame = 1024
    n = len(y) // frame
    if n >= 1:
        fr = np.sqrt(np.mean(y[: n * frame].reshape(n, frame) ** 2, axis=1))
        active = fr[fr > float(fr.max()) * 10 ** (-_EDGE_TRIM_TOP_DB / 20.0)]
        rms = float(np.sqrt(np.mean(active**2))) if len(active) else float(np.sqrt(np.mean(y**2)))
        if rms > 1e-7:
            y *= 10 ** (LORA_TARGET_ACTIVE_RMS_DBFS / 20.0) / rms
    peak = float(np.max(np.abs(y)))
    if peak > LORA_PEAK_CEILING:
        y *= LORA_PEAK_CEILING / peak
    return _apply_micro_fade(y, sr, ms=8.0).astype(np.float32)


def english_tokens_in_transcript(text: str) -> list[str]:
    """English words / answer letters in a (Whisper, forced-Vietnamese) transcript.

    Flags ASCII words that are not plausible Vietnamese syllables (collect, comment, Facebook, Zalo, ok),
    single capital letters (answer options "thằng C") and words the normalizer tags as English. Whisper also
    respells some English words as Vietnamese-looking syllables ("old" -> "Âu"); those cannot be caught from
    text and remain a residual risk of lecture transcripts.
    """
    from .normalizer import is_plausible_vietnamese_ascii_syllable

    found: list[str] = []
    for tok in re.findall(r"[^\W\d_]+", str(text or ""), flags=re.UNICODE):
        if not tok.isascii():
            continue
        if (len(tok) == 1 and tok.isupper()) or not is_plausible_vietnamese_ascii_syllable(tok):
            found.append(tok)
    return found


_VI_DIGITS = ("không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười")
_SMALL_INT_RE = re.compile(r"(?<![\w/])(?<!\d[.,:])(\d{1,2})(?![\w%/]|[.,:]\d)", flags=re.UNICODE)


def _vi_small_int(n: int, *, ordinal: bool) -> str | None:
    if ordinal and n in (1, 4):
        return "nhất" if n == 1 else "tư"
    if n <= 10:
        return _VI_DIGITS[n]
    if n < 20:
        return "mười " + ("lăm" if n == 15 else _VI_DIGITS[n - 10])
    return "hai mươi" if n == 20 else None


def verbalize_small_numbers(text: str) -> str | None:
    """Spell out standalone integers 0–20 the Northern way ("câu số 11" -> "câu số mười một", "thứ 4" -> "thứ tư").

    Whisper writes the numbers a teacher says as digits. Bigger numbers (21 "mốt", 24 "tư/bốn", 105 "linh/lẻ"),
    times, decimals, fractions, percentages and codes like "B1" have more than one reading, so the caller still
    rejects them: returns None whenever a digit is left.
    """
    def _sub(m: re.Match[str]) -> str:
        ordinal = bool(re.search(r"(?:^|\s)thứ\s+$", m.string[: m.start()], flags=re.IGNORECASE))
        return _vi_small_int(int(m.group(1)), ordinal=ordinal) or m.group(0)

    out = _SMALL_INT_RE.sub(_sub, str(text or ""))
    return None if re.search(r"\d", out) else out


LORA_BURST_RATIO = 4.2          # loudest 50 ms frame vs the median active frame
LORA_BURST_HARD_RATIO = 12.0    # beyond this even a voiced peak is a shout/bump, not training speech
LORA_BURST_MIN_FLATNESS = 0.1   # Cô Mai's stressed vowels: <= 0.043; claps/knocks are broadband
LORA_BURST_MAX_VOICED = 0.2


def is_noise_burst(seg: np.ndarray, sr: int) -> bool:
    """True when a clip has a sudden non-speech burst (clap, knock, bump) that should not be trained on.

    A large loudest-frame / median-frame ratio alone is not enough: an expressive teacher stresses words 4–7x
    above the median (measured on Cô Mai, 212 clips). Below the hard ratio the peak must also look like noise:
    broadband (high spectral flatness) or unvoiced.
    """
    y = np.asarray(seg, dtype=np.float32)
    rms = float(np.sqrt(np.mean(y**2))) if len(y) else 0.0
    win = max(256, int(0.05 * sr))
    n_fr = len(y) // win
    if n_fr < 6 or rms <= 0.0:
        return False
    fr = np.sqrt(np.mean(y[: n_fr * win].reshape(n_fr, win) ** 2, axis=1))
    act = fr[fr > rms * 0.25]
    if len(act) < 4:
        return False
    ratio = float(np.max(act)) / (float(np.median(act)) + 1e-8)
    if ratio <= LORA_BURST_RATIO:
        return False
    if ratio > LORA_BURST_HARD_RATIO:
        return True
    pk = int(np.argmax(fr))
    peak = librosa.resample(y[pk * win : (pk + 1) * win], orig_sr=sr, target_sr=16000)
    flat = float(np.mean(librosa.feature.spectral_flatness(y=peak, n_fft=512, hop_length=128)))
    around = librosa.resample(y[max(0, pk * win - win) : (pk + 2) * win], orig_sr=sr, target_sr=16000)
    _, vflag, _ = librosa.pyin(around, fmin=70, fmax=600, sr=16000, frame_length=1024, hop_length=128)
    voiced = float(np.mean(vflag)) if len(vflag) else 0.0
    return flat >= LORA_BURST_MIN_FLATNESS or voiced < LORA_BURST_MAX_VOICED


_SCRIPT_LINE_RE = re.compile(r"^\s*\d{1,4}[.)]\s+(.+?)\s*$")
SCRIPT_MATCH_MAX_CER = 0.15


def load_recording_script(path: str | Path) -> list[str]:
    """Read a recording script: numbered lines ("001. text") or, without numbering, every non-heading line."""
    lines = Path(path).read_text(encoding="utf-8-sig").splitlines()
    numbered = [m.group(1) for ln in lines if (m := _SCRIPT_LINE_RE.match(ln))]
    if numbered:
        return numbered
    return [ln.strip() for ln in lines if ln.strip() and not ln.lstrip().startswith("#")]


def match_script_line(
    asr_text: str,
    script_lines: list[str],
    *,
    max_cer: float = SCRIPT_MATCH_MAX_CER,
) -> tuple[str | None, float]:
    """Find the script sentence (or 2–3 consecutive sentences read without a pause) that a clip contains.

    Whisper only verifies; the returned text is the script itself, so training text matches what was read.
    """
    from rapidfuzz.distance import Levenshtein

    from .qa import normalize_for_compare

    heard = normalize_for_compare(asr_text, expand_asr=True)
    if not heard or not script_lines:
        return None, 1.0
    normed = [normalize_for_compare(t) for t in script_lines]
    best_text: str | None = None
    best_d = 1.0
    for span in (1, 2, 3):
        for i in range(len(script_lines) - span + 1):
            cand = " ".join(normed[i : i + span])
            if abs(len(cand) - len(heard)) > max(len(cand), len(heard)) * max_cer + 2:
                continue
            d = float(Levenshtein.normalized_distance(heard, cand))
            if d < best_d:
                best_text, best_d = " ".join(script_lines[i : i + span]), d
    return (best_text, best_d) if best_d <= max_cer else (None, best_d)


def _condition_wav_file(path: Path) -> float:
    """Condition a dataset WAV in place and return its new duration in seconds."""
    y, sr = sf.read(str(path), dtype="float32")
    out = condition_training_clip(y, sr)
    sf.write(str(path), out, sr, subtype="PCM_24")
    return round(len(out) / sr, 3)

_KNOWN_DATASET_ITEMS = {
    "dataset_info.json",
    "train.jsonl",
    "val.jsonl",
    "voxcpm2_lora.yaml",
    "wavs",
    "warm_start",
}

_WHISPER_HALLUCINATION_PATTERNS = (
    "subscribe",
    "đăng ký kênh",
    "nhấn chuông",
    "bấm chuông",
    "bấm like",
    "nhấn like",
    "like và share",
    "cảm ơn các bạn đã xem",
    "cảm ơn các bạn đã theo dõi",
    "hẹn gặp lại các bạn",
    "chúc các bạn xem video",
    "đừng quên đăng ký",
    "amara.org",
    "phụ đề bởi",
    "subtitles by",
    "ghiền mì gõ",
    "la la school",
)


@dataclass
class SpeakerPoolEntry:
    speaker_id: str
    gender: str
    language: str
    clip_count: int
    total_minutes: float
    sample_wav: str
    sample_duration_sec: float
    sample_text: str
    source_repo: str
    license_note: str


@dataclass
class SpeakerFilterReport:
    mode: str  # "anchor" | "auto_medoid" | "disabled"
    anchor_source: str | None
    min_similarity: float
    input_clips: int
    kept_clips: int
    rejected_clips: int
    mean_similarity: float | None
    min_kept_similarity: float | None


@dataclass
class HarvestSourceStat:
    source: str
    raw_segments: int
    speaker_kept_segments: int
    accepted_minutes: float
    note: str = ""
    burst_rejected: int = 0


@dataclass
class HarvestSummary:
    speaker_id: str
    dataset_dir: Path
    zip_path: Path
    target_clips: int
    english_replay_clips: int
    train_clips: int
    val_clips: int
    target_minutes: float
    total_minutes: float
    recommended_steps: int
    speaker_filter: SpeakerFilterReport
    sources: list[HarvestSourceStat] = field(default_factory=list)
    rights_notice: str = ""


def _prepare_safe_dataset_dir(ds_dir: Path) -> None:
    """Safely prepare a LoRA dataset directory without ever wiping arbitrary user folders."""
    if not ds_dir.exists():
        (ds_dir / "wavs").mkdir(parents=True, exist_ok=True)
        return
    if not ds_dir.is_dir():
        raise ValueError(f"Đường dẫn --out-dir '{ds_dir}' là file, cần truyền đường dẫn thư mục.")

    children = list(ds_dir.iterdir())
    if not children:
        (ds_dir / "wavs").mkdir(parents=True, exist_ok=True)
        return

    child_names = {c.name for c in children}
    unknown = sorted(child_names - _KNOWN_DATASET_ITEMS)
    if "dataset_info.json" not in child_names or unknown:
        raise ValueError(
            f"Từ chối ghi đè/xóa thư mục '{ds_dir}' vì chứa dữ liệu không phải gói LoRA "
            f"(lạ: {unknown or sorted(child_names)}). Hãy truyền --out-dir vào thư mục mới hoặc trống."
        )

    wavs_sub = ds_dir / "wavs"
    if wavs_sub.is_dir():
        non_wavs = [p.name for p in wavs_sub.iterdir() if p.suffix.lower() != ".wav"]
        if non_wavs:
            raise ValueError(f"Thư mục '{wavs_sub}' chứa file lạ ({non_wavs[:3]}), từ chối xóa tự động.")
        for w in wavs_sub.glob("*.wav"):
            w.unlink(missing_ok=True)

    ws_sub = ds_dir / "warm_start"
    if ws_sub.is_dir():
        unknown_ws = [p.name for p in ws_sub.iterdir() if p.name not in ("lora_weights.safetensors", "training_state.json")]
        if unknown_ws:
            raise ValueError(f"Thư mục '{ws_sub}' chứa file lạ ({unknown_ws[:3]}), từ chối xóa tự động.")
        for wf in ("lora_weights.safetensors", "training_state.json"):
            (ws_sub / wf).unlink(missing_ok=True)
        if not any(ws_sub.iterdir()):
            ws_sub.rmdir()

    for fn in ("dataset_info.json", "train.jsonl", "val.jsonl", "voxcpm2_lora.yaml"):
        (ds_dir / fn).unlink(missing_ok=True)

    (ds_dir / "wavs").mkdir(parents=True, exist_ok=True)


def is_whisper_hallucination(
    raw_text: str,
    norm_text: str,
    samples: np.ndarray,
    sr: int,
) -> tuple[bool, str]:
    """Detect Whisper ASR hallucinations on YouTube outros, subtitle credits, loops, or noise."""
    low_raw = (raw_text or "").strip().lower()
    low_norm = (norm_text or "").strip().lower()
    if not low_norm:
        return True, "empty_text"

    for pat in _WHISPER_HALLUCINATION_PATTERNS:
        if pat in low_raw or pat in low_norm:
            return True, f"blacklist_phrase:{pat}"

    utf8_b = low_norm.encode("utf-8")
    if len(utf8_b) >= 48:
        comp_ratio = len(utf8_b) / max(len(zlib.compress(utf8_b)), 1)
        if comp_ratio > 2.30:
            return True, f"high_compression_ratio:{comp_ratio:.2f}"

    words = low_norm.split()
    for i in range(len(words) - 3):
        if words[i] == words[i + 1] == words[i + 2] == words[i + 3]:
            return True, "stutter_word_loop"
    if len(words) >= 6:
        trigrams = collections.Counter((words[i], words[i + 1], words[i + 2]) for i in range(len(words) - 2))
        if trigrams.most_common(1)[0][1] >= 3:
            return True, "repeated_3gram_loop"

    y = np.asarray(samples, dtype=np.float32)
    if y.ndim > 1:
        y = y.mean(axis=1)
    win = max(256, int(0.03 * max(sr, 1)))
    n_fr = len(y) // win
    if n_fr >= 8:
        fr_rms = np.sqrt(np.mean(y[: n_fr * win].reshape(n_fr, win) ** 2, axis=1))
        peak_r = float(np.max(fr_rms))
        active_ratio = float(np.mean(fr_rms > max(0.005, peak_r * 0.10)))
        if active_ratio < 0.30:
            return True, f"low_active_speech:{active_ratio:.2f}"
        try:
            flat = librosa.feature.spectral_flatness(y=y, n_fft=2048, hop_length=512)[0]
            if len(flat) >= 4 and float(np.median(flat)) > 0.35:
                return True, f"broadband_noise_flatness:{float(np.median(flat)):.2f}"
        except Exception:
            pass

    return False, ""


def _load_anchor_embedding(
    anchor_voice: str | Path,
    encoder: SpeakerEncoder,
) -> tuple[np.ndarray, str]:
    """Compute L2-normalized ECAPA embedding from an enrolled `voice_id` or a media file."""
    cand = Path(anchor_voice)
    if not cand.exists():
        prof_json = VOICES_DIR / slugify_voice_id(str(anchor_voice)) / "profile.json"
        if prof_json.is_file():
            prof = VoiceProfile.load(prof_json)
            ref_p = Path(prof.reference_wav)
            if ref_p.is_file():
                y, sr = sf.read(str(ref_p), dtype="float32")
                return encoder.embed(y, sr), f"voice:{prof.voice_id}"
        raise FileNotFoundError(f"Không tìm thấy giọng mẫu neo (anchor): {anchor_voice}")

    if cand.is_dir() and (cand / "profile.json").is_file():
        prof = VoiceProfile.load(cand / "profile.json")
        y, sr = sf.read(prof.reference_wav, dtype="float32")
        return encoder.embed(y, sr), f"voice:{prof.voice_id}"

    if cand.suffix.lower() in {".wav", ".flac", ".ogg"}:
        y, sr = sf.read(str(cand), dtype="float32")
        return encoder.embed(y, sr), str(cand)

    tmp_wav = TEMP_DIR / f"anchor_{int(time.time() * 1000)}.wav"
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    try:
        subprocess.run(
            [find_ffmpeg(), "-hide_banner", "-loglevel", "error", "-y", "-i", str(cand), "-vn", "-ac", "1", "-ar", "16000", "-t", "25", str(tmp_wav)],
            check=True,
        )
        y, sr = sf.read(str(tmp_wav), dtype="float32")
        return encoder.embed(y, sr), str(cand)
    finally:
        tmp_wav.unlink(missing_ok=True)


@dataclass(frozen=True)
class HarvestProgress:
    """Optional job hooks. Boundaries can raise JobCancelled before the next file or clip."""
    boundary: Callable[[str, int, int], None] = lambda stage, done, total: None
    discard: Callable[[str, float], None] = lambda reason, seconds: None
    fetch_with_progress: Callable[[str, Path], None] | None = None
    source_label: Callable[[str], str] = lambda source: source


def filter_clips_by_speaker(
    clip_entries: list[dict[str, Any]],
    ds_dir: Path,
    *,
    anchor_voice: str | Path | None = None,
    auto_cluster: bool = True,
    min_similarity: float = 0.65,
    allow_unfiltered: bool = False,
    encoder: SpeakerEncoder | None = None,
    progress: HarvestProgress = HarvestProgress(),
) -> tuple[list[dict[str, Any]], SpeakerFilterReport]:
    """Keep only clips matching the target speaker (`anchor_voice`) or dominant speaker medoid.

    Fails closed by default if the ECAPA encoder is unavailable or if 0 clips pass `min_similarity`.
    """
    if not clip_entries:
        return [], SpeakerFilterReport("disabled", None, min_similarity, 0, 0, 0, None, None)

    spk_enc = encoder if encoder is not None else get_speaker_encoder()
    if spk_enc is None:
        if not allow_unfiltered:
            raise RuntimeError(
                "Không nạp được bộ mã hóa giọng ECAPA-TDNN để kiểm chứng đồng nhất 1 người nói. "
                "Truyền --allow-unfiltered nếu bạn chắc chắn 100% file nguồn chỉ có duy nhất 1 người nói."
            )
        return list(clip_entries), SpeakerFilterReport(
            "disabled", None, min_similarity, len(clip_entries), len(clip_entries), 0, None, None
        )

    embs: list[np.ndarray] = []
    durations: list[float] = []
    for i, item in enumerate(clip_entries):
        progress.boundary("speaker", i, len(clip_entries))
        wav_p = ds_dir / item["audio"]
        y, sr = sf.read(str(wav_p), dtype="float32")
        embs.append(spk_enc.embed(y, sr))
        durations.append(float(item.get("duration", len(y) / max(sr, 1))))
    mat = np.stack(embs, axis=0)  # [N, D], L2-normalized
    dur_arr = np.asarray(durations, dtype=np.float32)

    if anchor_voice is not None:
        anchor_emb, anchor_src = _load_anchor_embedding(anchor_voice, spk_enc)
        mode = "anchor"
    elif auto_cluster and len(clip_entries) >= 3:
        sim_matrix = mat @ mat.T  # [N, N]
        inlier_mass = (sim_matrix >= min_similarity).astype(np.float32) @ dur_arr
        medoid_idx = int(np.argmax(inlier_mass))
        inliers = sim_matrix[medoid_idx] >= min_similarity
        weights = dur_arr[inliers][:, None]
        centroid = (mat[inliers] * weights).sum(axis=0)
        norm = float(np.linalg.norm(centroid))
        anchor_emb = centroid / max(norm, 1e-8)
        anchor_src = clip_entries[medoid_idx]["audio"]
        mode = "auto_medoid"
    else:
        if not allow_unfiltered:
            raise ValueError(
                "Cần tối thiểu 3 đoạn âm thanh hoặc truyền --anchor-voice để kiểm chứng đồng nhất người nói."
            )
        return list(clip_entries), SpeakerFilterReport(
            "disabled", None, min_similarity, len(clip_entries), len(clip_entries), 0, None, None
        )

    sims = (mat @ anchor_emb).astype(np.float32)
    kept: list[dict[str, Any]] = []
    kept_sims: list[float] = []
    rejected = 0
    for item, sim_val in zip(clip_entries, sims):
        s_float = float(sim_val)
        if s_float >= min_similarity:
            enriched = dict(item)
            enriched["spk_similarity"] = round(s_float, 4)
            kept.append(enriched)
            kept_sims.append(s_float)
        else:
            rejected += 1
            progress.discard("Khác người nói", float(item.get("duration", 0)))
            (ds_dir / item["audio"]).unlink(missing_ok=True)

    if not kept:
        raise ValueError(
            f"Không có đoạn âm thanh nào đạt ngưỡng ECAPA >= {min_similarity:.2f} so với '{anchor_src}'. "
            "Kiểm tra lại --anchor-voice hoặc độ sạch của nguồn thu âm."
        )

    report = SpeakerFilterReport(
        mode=mode,
        anchor_source=anchor_src,
        min_similarity=min_similarity,
        input_clips=len(clip_entries),
        kept_clips=len(kept),
        rejected_clips=rejected,
        mean_similarity=round(float(np.mean(kept_sims)), 4) if kept_sims else None,
        min_kept_similarity=round(float(np.min(kept_sims)), 4) if kept_sims else None,
    )
    return kept, report


def list_local_pool_speakers(
    pool_dir: Path = DEFAULT_POOL_DIR,
    *,
    language: str = "vi",
    min_minutes: float = 5.0,
) -> list[SpeakerPoolEntry]:
    """List ready-to-package single speakers in the local staging pool (`v2-pool`)."""
    cand_file = Path(pool_dir) / "candidates.json"
    if not cand_file.is_file():
        return []
    rows = json.loads(cand_file.read_text(encoding="utf-8"))
    by_spk: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    for r in rows:
        lang = r.get("language") or r.get("lang") or ""
        if language and lang != language:
            continue
        spk = r.get("speaker_id") or r.get("speaker")
        if spk:
            by_spk[str(spk)].append(r)

    entries: list[SpeakerPoolEntry] = []
    for spk, items in by_spk.items():
        tot_min = sum(float(x.get("duration", 0.0)) for x in items) / 60.0
        if tot_min < min_minutes:
            continue
        rep = sorted(items, key=lambda x: abs(float(x.get("duration", 0.0)) - 8.0))[0]
        rel_audio = rep.get("audio") or rep.get("wav_path") or ""
        sample_p = Path(pool_dir) / rel_audio
        repo = str(rep.get("source_repo") or "pnnbao-ump/VieNeu-TTS-140h")
        lic = (
            "CC-BY-NC-4.0 metadata / Apache-2.0 card conflict (chỉ dùng nghiên cứu nội bộ; lưu ý một số ID chương sách có thể cùng 1 người đọc)"
            if "VieNeu" in repo
            else "CC-BY-4.0 (LibriTTS-R)"
        )
        entries.append(
            SpeakerPoolEntry(
                speaker_id=spk,
                gender=str(rep.get("gender") or "unknown"),
                language=str(rep.get("language") or language),
                clip_count=len(items),
                total_minutes=round(tot_min, 2),
                sample_wav=str(sample_p),
                sample_duration_sec=round(float(rep.get("duration", 0.0)), 2),
                sample_text=str(rep.get("text") or ""),
                source_repo=repo,
                license_note=lic,
            )
        )
    entries.sort(key=lambda e: -e.total_minutes)
    return entries


def build_english_replay_records(
    ds_dir: Path,
    *,
    target_vi_count: int,
    english_replay_ratio: float,
    pool_dir: Path = DEFAULT_POOL_DIR,
    target_sr: int = 48000,
    progress: HarvestProgress = HarvestProgress(),
) -> list[dict[str, Any]]:
    """Copy & pair clean multi-speaker English utterances so monolingual VN LoRAs keep English phonetics.

    Crucial invariant (Trap 1 & Trap 2): Every English replay utterance is paired strictly with a
    *distinct* `ref_audio` of that *same* English speaker (`ref_audio != audio`), so English acoustic
    tokens stay bound to their English reference speaker and never bleed timbre onto the Vietnamese
    target speaker.
    """
    if english_replay_ratio <= 0.0 or target_vi_count < 8:
        return []
    cand_file = Path(pool_dir) / "candidates.json"
    if not cand_file.is_file():
        return []

    desired = max(2, int(round(target_vi_count * english_replay_ratio / max(1.0 - english_replay_ratio, 0.25))))
    rows = json.loads(cand_file.read_text(encoding="utf-8"))
    en_by_spk: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    for r in rows:
        if (r.get("language") or r.get("lang")) != "en":
            continue
        dur = float(r.get("duration", 0.0))
        tx = str(r.get("text") or "").strip()
        if not (2.8 <= dur <= 11.5) or len(tx.split()) < 5 or re.search(r"[\d\[\]{}<>_*#]", tx):
            continue
        src_wav = Path(pool_dir) / str(r.get("audio") or "")
        if src_wav.is_file():
            en_by_spk[str(r.get("speaker_id") or r.get("speaker"))].append(r)

    valid_spks = [s for s, items in sorted(en_by_spk.items()) if len(items) >= 2]
    if not valid_spks:
        return []

    wavs_dir = ds_dir / "wavs"
    wavs_dir.mkdir(parents=True, exist_ok=True)
    replay_records: list[dict[str, Any]] = []
    copied_cache: dict[str, tuple[str, float]] = {}

    def _materialize(row: dict[str, Any], idx_tag: str) -> tuple[str, float]:
        progress.boundary("replay", len(replay_records), desired)
        orig_rel = str(row["audio"])
        if orig_rel in copied_cache:
            return copied_cache[orig_rel]
        src_p = Path(pool_dir) / orig_rel
        y, sr0 = sf.read(str(src_p), dtype="float32")
        if y.ndim > 1:
            y = y.mean(axis=1)
        if sr0 != target_sr:
            y = librosa.resample(y, orig_sr=sr0, target_sr=target_sr, res_type="soxr_hq")
        y = condition_training_clip(y, target_sr)
        rel_out = f"wavs/en_replay_{idx_tag}.wav"
        sf.write(str(ds_dir / rel_out), y, target_sr, subtype="PCM_24")
        dur_s = round(len(y) / target_sr, 3)
        copied_cache[orig_rel] = (rel_out, dur_s)
        return rel_out, dur_s

    round_idx = 0
    while len(replay_records) < desired:
        progressed = False
        for spk in valid_spks:
            items = en_by_spk[spk]
            if round_idx + 1 >= len(items):
                continue
            progressed = True
            tgt_row = items[round_idx]
            ref_candidates = [x for x in items if x["audio"] != tgt_row["audio"] and 4.5 <= float(x["duration"]) <= 10.5]
            ref_row = ref_candidates[0] if ref_candidates else next(x for x in items if x["audio"] != tgt_row["audio"])
            spk_slug = re.sub(r"[^a-zA-Z0-9]+", "", spk)[-8:]
            tgt_rel, tgt_dur = _materialize(tgt_row, f"{spk_slug}_t{round_idx:03d}")
            ref_rel, ref_dur = _materialize(ref_row, f"{spk_slug}_r{round_idx:03d}")
            replay_records.append(
                {
                    "audio": tgt_rel,
                    "text": str(tgt_row["text"]).strip(),
                    "ref_audio": ref_rel,
                    "duration": tgt_dur,
                    "ref_duration": ref_dur,
                }
            )
            if len(replay_records) >= desired:
                break
        if not progressed:
            break
        round_idx += 1

    return replay_records


def _split_en_records_by_speaker(
    en_records: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Split English replay records by speaker tag so `val.jsonl` never shares speakers/refs with `train.jsonl`."""
    if len(en_records) < 4:
        return list(en_records), []
    by_spk: dict[str, list[dict[str, Any]]] = collections.defaultdict(list)
    for rec in en_records:
        parts = str(rec.get("audio", "")).split("_")
        spk_tag = parts[2] if len(parts) >= 4 else "default"
        by_spk[spk_tag].append(rec)
    if len(by_spk) < 2:
        return list(en_records), []

    ordered_spks = sorted(by_spk.keys(), key=lambda s: len(by_spk[s]))
    val_cap = max(1, min(4, len(en_records) // 5))
    val_en: list[dict[str, Any]] = []
    val_spks: set[str] = set()
    for spk in ordered_spks:
        if len(val_en) + len(by_spk[spk]) <= val_cap or not val_en:
            if len(by_spk[spk]) < len(en_records):
                val_en.extend(by_spk[spk])
                val_spks.add(spk)
        if len(val_en) >= max(1, len(en_records) // 8):
            break
    train_en = [rec for spk, rows in by_spk.items() if spk not in val_spks for rec in rows]
    if not train_en:
        return list(en_records), []
    return train_en, val_en


def _pair_same_speaker_subset(
    subset_items: list[dict[str, Any]],
    *,
    ref_ratio: float = 1.0,
) -> list[dict[str, Any]]:
    """Pair items strictly within `subset_items` so zero `ref_audio` leaks across train/val boundaries.

    `ref_ratio` is the share of rows that get a same-speaker `ref_audio` (spread evenly); the rest are
    plain text→audio rows, which also train prompt continuation and LoRA-only synthesis.
    """
    if not subset_items:
        return []
    ref_pool = [c for c in subset_items if 5.0 <= float(c["duration"]) <= 10.5]
    if len(ref_pool) < 2:
        ref_pool = sorted(subset_items, key=lambda x: abs(float(x["duration"]) - 7.5))[: max(2, len(subset_items))]

    ratio = min(1.0, max(0.0, float(ref_ratio)))
    paired: list[dict[str, Any]] = []
    for i, item in enumerate(subset_items):
        gets_ref = int((i + 1) * ratio) > int(i * ratio)
        if not gets_ref and len(subset_items) >= 4:
            paired.append(
                {
                    "audio": item["audio"],
                    "text": item["text"],
                    "ref_audio": None,
                    "duration": item["duration"],
                    "ref_duration": 0.0,
                }
            )
            continue

        ref_cand = ref_pool[(i + 1) % len(ref_pool)]
        if ref_cand["audio"] == item["audio"]:
            others = [c for c in subset_items if c["audio"] != item["audio"]]
            ref_cand = others[i % len(others)] if others else None
        paired.append(
            {
                "audio": item["audio"],
                "text": item["text"],
                "ref_audio": ref_cand["audio"] if ref_cand else None,
                "duration": item["duration"],
                "ref_duration": ref_cand["duration"] if ref_cand else 0.0,
            }
        )
    return paired


def _resolve_approved_warm_start(warm_start_lora: str | Path | None) -> Path | None:
    """Resolve an explicit or auto-discovered warm-start LoRA weight file, blocking QA-failed weights."""
    if warm_start_lora is not None:
        cand_ws = Path(warm_start_lora)
        cand_dir = cand_ws if cand_ws.is_dir() else cand_ws.parent
        if (cand_dir / "README-QA-FAILED.txt").exists():
            raise RuntimeError(f"Từ chối Warm-Start từ LoRA đã trượt QA Gate: {cand_dir}")
        ws_file = (cand_ws / "lora_weights.safetensors") if cand_ws.is_dir() else cand_ws
        if not ws_file.is_file():
            raise FileNotFoundError(f"Không tìm thấy trọng số Warm-Start LoRA tại: {ws_file}")
        return ws_file

    default_base = LORAS_DIR / "vn-bilingual-base"
    ok_base, _ = is_lora_dir_approved(default_base)
    if ok_base:
        ws_file = default_base / "lora_weights.safetensors"
        if ws_file.is_file():
            return ws_file
    return None


def _write_lora_bundle(
    ds_dir: Path,
    *,
    spk_id: str,
    speaker_name: str,
    target_items: list[dict[str, Any]],
    english_replay_ratio: float,
    pool_dir: Path,
    warm_start_lora: str | Path | None,
    speaker_filter: SpeakerFilterReport,
    sources: list[HarvestSourceStat],
    rights_notice: str,
    log: Callable[[str], None],
    transcripts_info: dict[str, Any] | None = None,
    progress: HarvestProgress = HarvestProgress(),
) -> HarvestSummary:
    """Condition clips, split train/val, pair disjoint same-speaker refs, attach English replay, write ZIP."""
    # Trim edge silence + match loudness on every target clip; manifest durations follow the files.
    conditioned: list[dict[str, Any]] = []
    for i, it in enumerate(target_items):
        progress.boundary("conditioning", i, len(target_items))
        new_dur = _condition_wav_file(ds_dir / it["audio"])
        if new_dur < 2.0:  # official: clips < 1 s are unstable; keep a margin
            progress.discard("Quá ngắn sau khi cắt", float(it["duration"]))
            (ds_dir / it["audio"]).unlink(missing_ok=True)
            continue
        if it["duration"] > new_dur:
            progress.discard("Khoảng lặng ở hai đầu", it["duration"] - new_dur)
        conditioned.append({**it, "duration": new_dur})
    target_items = conditioned

    # Split Vietnamese utterances uniformly across all sources BEFORE building ref_pool (0% leakage!)
    if len(target_items) >= 10:
        val_vi_n = max(2, min(14, len(target_items) // 10))
        stride_v = len(target_items) / float(val_vi_n)
        val_indices = {min(len(target_items) - 1, int(round((k + 0.5) * stride_v))) for k in range(val_vi_n)}
        # Guarantee >= 2 val items so every val utterance has a distinct same-speaker ref_audio inside val
        if len(val_indices) < 2:
            val_indices = {0, len(target_items) - 1}
        train_vi_items = [it for idx, it in enumerate(target_items) if idx not in val_indices]
        val_vi_items = [it for idx, it in enumerate(target_items) if idx in val_indices]
    else:
        train_vi_items = list(target_items)
        val_vi_items = []

    train_vi = _pair_same_speaker_subset(train_vi_items, ref_ratio=LORA_TRAIN_REF_RATIO)
    val_vi = _pair_same_speaker_subset(val_vi_items, ref_ratio=1.0)
    vi_records = train_vi + val_vi

    en_records = build_english_replay_records(
        ds_dir,
        progress=progress,
        target_vi_count=len(vi_records),
        english_replay_ratio=english_replay_ratio,
        pool_dir=pool_dir,
    )
    if en_records:
        log(f"  Đã gắn kèm {len(en_records)} câu Tiếng Anh sạch (Replay Regularization) chống quên phát âm song ngữ.")

    train_en, val_en = _split_en_records_by_speaker(en_records)

    # Interleave English replay evenly across training manifest so batches stay balanced
    train_recs: list[dict[str, Any]] = []
    if train_en:
        stride = max(1, len(train_vi) // len(train_en))
        en_idx = 0
        for idx, rec in enumerate(train_vi):
            train_recs.append(rec)
            if (idx + 1) % stride == 0 and en_idx < len(train_en):
                train_recs.append(train_en[en_idx])
                en_idx += 1
        train_recs.extend(train_en[en_idx:])
    else:
        train_recs = list(train_vi)

    val_recs = val_vi + val_en

    (ds_dir / "train.jsonl").write_text(
        "\n".join(json.dumps(r, ensure_ascii=False) for r in train_recs) + "\n",
        encoding="utf-8",
    )
    if val_recs:
        (ds_dir / "val.jsonl").write_text(
            "\n".join(json.dumps(r, ensure_ascii=False) for r in val_recs) + "\n",
            encoding="utf-8",
        )

    ws_src = _resolve_approved_warm_start(warm_start_lora)
    if ws_src is not None:
        ws_dir = ds_dir / "warm_start"
        ws_dir.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ws_src, ws_dir / "lora_weights.safetensors")
        (ws_dir / "training_state.json").write_text(json.dumps({"step": 0}), encoding="utf-8")
        log(f"  Đã đính kèm trọng số Warm-Start đã duyệt QA từ '{ws_src}'.")

    target_sec = sum(float(r["duration"]) for r in vi_records)
    total_sec = sum(float(r["duration"]) for r in (train_recs + val_recs))
    target_min = round(target_sec / 60.0, 2)
    total_min = round(total_sec / 60.0, 2)

    # Epoch sweep (official: 1–3 epochs usually enough, overfitting appears early): keep one checkpoint
    # per epoch and let the evaluation pick the best one by real inference.
    sched = lora_training_schedule(len(train_recs), warm_start=ws_src is not None)
    effective_batch = sched["effective_batch"]
    rec_steps = sched["max_steps"]

    yaml_text = f"""# Auto-generated VoxCPM2 Single-Speaker LoRA Config ({spk_id})
# Recipe: official VoxCPM fine-tuning guide (lr 1e-4, weight_decay 0.01, dropout 0.0, r 32, enable_dit).
# Sweep: {sched['max_epochs']} epochs x {sched['steps_per_epoch']} steps, one checkpoint every {sched['save_interval']} steps.
# training_cfg_rate stays at the model default 0.1 (never 0). Pick the checkpoint by inference, not val loss.
pretrained_path: openbmb/VoxCPM2
hf_model_id: "openbmb/VoxCPM2"
distribute: true

train_manifest: train.jsonl
val_manifest: {"val.jsonl" if val_recs else "null"}

sample_rate: 16000
out_sample_rate: 48000
batch_size: 2
grad_accum_steps: 4
num_workers: 2
preprocessing_num_workers: 2

num_iters: {rec_steps}
max_steps: {rec_steps}
warmup_steps: {sched['warmup_steps']}
log_interval: 5
valid_interval: {sched['save_interval']}
save_interval: {sched['save_interval']}

learning_rate: {LORA_LEARNING_RATE}
weight_decay: {LORA_WEIGHT_DECAY}
max_batch_tokens: 8192
max_grad_norm: 1.0

save_path: checkpoints/{spk_id}_lora
tensorboard: logs/{spk_id}_lora

lambdas:
  loss/diff: 1.0
  loss/stop: 1.0

lora:
  enable_lm: true
  enable_dit: true
  enable_proj: false
  r: {LORA_RANK}
  alpha: {LORA_RANK}
  dropout: {LORA_DROPOUT}
"""
    (ds_dir / "voxcpm2_lora.yaml").write_text(yaml_text, encoding="utf-8")

    meta = {
        "speaker_id": spk_id,
        "speaker_name": speaker_name,
        "created_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
        "target_clips": len(vi_records),
        "english_replay_clips": len(en_records),
        "train_clips": len(train_recs),
        "val_clips": len(val_recs),
        "target_minutes": target_min,
        "total_minutes": total_min,
        "effective_batch_size": effective_batch,
        "target_epochs": sched["max_epochs"],
        "recommended_steps": rec_steps,
        "schedule": sched,
        "train_ref_audio_share": round(
            sum(1 for r in train_vi if r.get("ref_audio")) / max(len(train_vi), 1), 3
        ),
        "audio_conditioning": {
            "lead_silence_max_sec": LORA_LEAD_SILENCE_MAX_SEC,
            "tail_silence_max_sec": LORA_TAIL_SILENCE_MAX_SEC,
            "target_active_rms_dbfs": LORA_TARGET_ACTIVE_RMS_DBFS,
            "peak_ceiling_dbfs": -1.0,
        },
        "recipe_source": "https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html",
        "transcripts": transcripts_info or {"source": "unknown"},
        "speaker_filter": asdict(speaker_filter),
        "sources": [asdict(s) for s in sources],
        "rights_notice": rights_notice,
    }
    (ds_dir / "dataset_info.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

    zip_path = (ds_dir.resolve().parent) / f"lora_dataset_{spk_id}.zip"
    zip_resolved = zip_path.resolve()
    log(f"Đang đóng gói '{zip_path.name}' để upload lên Google Colab...")
    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        files = sorted(ds_dir.rglob("*"))
        for i, f in enumerate(files):
            progress.boundary("assembling", i, len(files))
            if f.is_file() and f.resolve() != zip_resolved:
                zf.write(f, f.relative_to(ds_dir).as_posix())

    return HarvestSummary(
        speaker_id=spk_id,
        dataset_dir=ds_dir,
        zip_path=zip_path,
        target_clips=len(vi_records),
        english_replay_clips=len(en_records),
        train_clips=len(train_recs),
        val_clips=len(val_recs),
        target_minutes=target_min,
        total_minutes=total_min,
        recommended_steps=rec_steps,
        speaker_filter=speaker_filter,
        sources=sources,
        rights_notice=rights_notice,
    )


def package_pool_speaker_lora(
    pool_speaker_id: str,
    *,
    speaker_name: str,
    target_minutes: float = 15.0,
    english_replay_ratio: float = 0.15,
    min_speaker_sim: float = 0.65,
    allow_unfiltered: bool = False,
    pool_dir: Path = DEFAULT_POOL_DIR,
    warm_start_lora: str | Path | None = None,
    out_dir: Path | None = None,
    encoder: SpeakerEncoder | None = None,
    progress_cb: Callable[[str], None] | None = None,
    replay_pool_dir: Path | None = None,
    progress: HarvestProgress = HarvestProgress(),
) -> HarvestSummary:
    """Build a ready-to-train 48 kHz Colab LoRA ZIP directly from one speaker in `v2-pool`.

    `replay_pool_dir` (default: `pool_dir`) is where English replay speakers come from, so a corpus
    pulled into its own pool dir (e.g. one open single-speaker dataset) still gets English replay.
    """
    log = progress_cb or (lambda msg: None)
    cand_file = Path(pool_dir) / "candidates.json"
    if not cand_file.is_file():
        raise FileNotFoundError(f"Không tìm thấy candidates.json tại {pool_dir}")

    rows = json.loads(cand_file.read_text(encoding="utf-8"))
    matched = [r for r in rows if str(r.get("speaker_id") or r.get("speaker")) == pool_speaker_id]
    if not matched:
        raise ValueError(f"Không tìm thấy speaker '{pool_speaker_id}' trong {pool_dir}")

    spk_id = slugify_voice_id(speaker_name)
    ds_dir = (Path(out_dir) if out_dir else (LORAS_DIR / f"dataset_{spk_id}")).resolve()
    _prepare_safe_dataset_dir(ds_dir)

    sr = 48000
    target_sec_cap = max(60.0, float(target_minutes) * 60.0)
    acc_sec = 0.0
    raw_items: list[dict[str, Any]] = []

    log(f"Đang trích xuất câu sạch của '{pool_speaker_id}' sang 48 kHz PCM_24...")
    for i, r in enumerate(matched):
        progress.boundary("pool", i, len(matched))
        tx = str(r.get("text") or "").strip()
        dur = float(r.get("duration", 0.0))
        if not (2.5 <= dur <= 12.8) or len(tx.split()) < 4 or re.search(r"[\d\[\]{}<>_*#]", tx):
            progress.discard("Độ dài hoặc lời không phù hợp", max(0, dur))
            continue
        src_p = Path(pool_dir) / str(r["audio"])
        if not src_p.is_file():
            progress.discard("Thiếu tệp trong kho", dur)
            continue
        y, sr0 = sf.read(str(src_p), dtype="float32")
        if y.ndim > 1:
            y = y.mean(axis=1)
        if sr0 != sr:
            y = librosa.resample(y, orig_sr=sr0, target_sr=sr, res_type="soxr_hq")
        y = _apply_micro_fade(y, sr, ms=8.0)
        rel_wav = f"wavs/utt_{len(raw_items) + 1:04d}.wav"
        sf.write(str(ds_dir / rel_wav), y, sr, subtype="PCM_24")
        real_dur = round(len(y) / sr, 3)
        raw_items.append({"audio": rel_wav, "text": tx, "duration": real_dur})
        acc_sec += real_dur
        if acc_sec >= target_sec_cap:
            break

    if len(raw_items) < 8:
        raise RuntimeError(f"Speaker '{pool_speaker_id}' chỉ có {len(raw_items)} câu hợp lệ (cần tối thiểu 8 câu).")

    kept_items, spk_report = filter_clips_by_speaker(
        raw_items,
        ds_dir,
        anchor_voice=None,
        auto_cluster=True,
        min_similarity=min_speaker_sim,
        allow_unfiltered=allow_unfiltered,
        encoder=encoder,
        progress=progress,
    )
    repo = str(matched[0].get("source_repo") or "pnnbao-ump/VieNeu-TTS-140h")
    rights_notice = (
        f"Trích từ '{repo}' ({pool_speaker_id}). Kiểm tra giấy phép gốc trước khi xuất bản thương mại "
        "(VieNeu-TTS-140h có xung đột CC-BY-NC-4.0 metadata / Apache-2.0 card; chỉ dùng nội bộ trừ khi xác minh)."
    )
    stat = HarvestSourceStat(
        source=f"{repo}#{pool_speaker_id}",
        raw_segments=len(raw_items),
        speaker_kept_segments=len(kept_items),
        accepted_minutes=round(sum(float(x["duration"]) for x in kept_items) / 60.0, 2),
    )
    return _write_lora_bundle(
        ds_dir,
        spk_id=spk_id,
        speaker_name=speaker_name,
        target_items=kept_items,
        english_replay_ratio=english_replay_ratio,
        pool_dir=Path(replay_pool_dir) if replay_pool_dir is not None else pool_dir,
        warm_start_lora=warm_start_lora,
        speaker_filter=spk_report,
        progress=progress,
        sources=[stat],
        rights_notice=rights_notice,
        log=log,
        transcripts_info={"source": "dataset", "repo": repo},
    )


def _expand_source_specs(inputs: list[str | Path]) -> list[str]:
    """Expand directories and `.txt` manifest lists into individual URLs or media paths."""
    expanded: list[str] = []
    for raw in inputs:
        s = str(raw).strip()
        if not s:
            continue
        if s.startswith(("http://", "https://")):
            expanded.append(s)
            continue
        p = Path(s)
        if p.is_dir():
            for f in sorted(p.rglob("*")):
                if f.is_file() and f.suffix.lower() in SUPPORTED_MEDIA_EXTS:
                    expanded.append(str(f.resolve()))
        elif p.is_file() and p.suffix.lower() == ".txt":
            for line in p.read_text(encoding="utf-8").splitlines():
                ln = line.strip()
                if ln and not ln.startswith("#"):
                    expanded.append(ln)
        elif p.is_file() and p.suffix.lower() in SUPPORTED_MEDIA_EXTS:
            expanded.append(str(p.resolve()))
    return expanded


def harvest_media_sources(
    inputs: list[str | Path],
    *,
    speaker_name: str,
    target_minutes: float = 15.0,
    anchor_voice: str | Path | None = None,
    min_speaker_sim: float = 0.65,
    allow_unfiltered: bool = False,
    slice_start: float | None = None,
    slice_duration: float | None = None,
    separate_vocals: Literal["auto", "always", "never"] = "auto",
    english_replay_ratio: float = 0.15,
    allow_short_debug: bool = False,
    pool_dir: Path = DEFAULT_POOL_DIR,
    warm_start_lora: str | Path | None = None,
    out_dir: Path | None = None,
    encoder: SpeakerEncoder | None = None,
    transcribe_fn: Callable[[np.ndarray, int], str] | None = None,
    progress_cb: Callable[[str], None] | None = None,
    script_path: str | Path | None = None,
    english_clips: Literal["drop", "keep"] = "drop",
    progress: HarvestProgress = HarvestProgress(),
) -> HarvestSummary:
    """Harvest 10–20 minutes of clean single-speaker speech across URLs or long/short media files.

    With `script_path` (the text the speaker read, e.g. `assets/golden_lora_script_120.txt`), every clip's
    training text is the matching script sentence; Whisper only verifies it, and off-script clips are dropped.
    Without a script, clips whose transcript contains English words or answer letters are dropped by default
    (`english_clips="drop"`): forced-Vietnamese Whisper transcribes code-switched English unreliably.
    """
    log = progress_cb or (lambda msg: None)
    script_lines = load_recording_script(script_path) if script_path else None
    if script_path and not script_lines:
        raise ValueError(f"Kịch bản thu âm rỗng: {script_path}")
    sources_list = _expand_source_specs(inputs)
    if not sources_list:
        raise FileNotFoundError("Không tìm thấy URL hoặc file audio/video hợp lệ để thu thập.")

    spk_enc = encoder if encoder is not None else get_speaker_encoder()
    if spk_enc is None and not allow_unfiltered:
        raise RuntimeError(
            "Không nạp được bộ mã hóa giọng ECAPA-TDNN để lọc thuần khiết 1 người nói. "
            "Truyền --allow-unfiltered nếu bạn chắc chắn 100% nguồn thu chỉ có duy nhất 1 người nói."
        )
    if anchor_voice is not None and spk_enc is None:
        raise RuntimeError("Đã truyền --anchor-voice nhưng bộ mã hóa giọng ECAPA-TDNN không khả dụng.")

    if anchor_voice is None:
        log(
            "⚠️ CẢNH BÁO: Đang chạy chế độ auto_medoid (chưa truyền --anchor-voice). "
            "Nếu kênh video có xen lẫn giọng TTS hoặc nhiều MC, giọng chiếm thời lượng dài nhất sẽ được chọn — "
            "khuyên dùng --anchor-voice <file_mau_nguoi_that.wav> để khóa cứng đúng người nói mục tiêu!"
        )

    from .config import check_hardware, release_gpu_memory, resolve_whisper_path
    from .enroll import _separate_vocals_hdemucs
    from .normalizer import VietnameseTextNormalizer

    spk_id = slugify_voice_id(speaker_name)
    ds_dir = (Path(out_dir) if out_dir else (LORAS_DIR / f"dataset_{spk_id}")).resolve()
    _prepare_safe_dataset_dir(ds_dir)
    wavs_dir = ds_dir / "wavs"
    TEMP_DIR.mkdir(parents=True, exist_ok=True)

    anchor_emb: np.ndarray | None = None
    anchor_src: str | None = None
    if anchor_voice is not None and spk_enc is not None:
        anchor_emb, anchor_src = _load_anchor_embedding(anchor_voice, spk_enc)

    sr = 48000
    raw_goal_sec = float(target_minutes) * 60.0 * 1.25
    collected_sec = 0.0
    clip_counter = 0
    candidate_clips: list[dict[str, Any]] = []
    source_stats: list[HarvestSourceStat] = []
    has_external_url = False

    for s_idx, spec in enumerate(sources_list, 1):
        if collected_sec >= raw_goal_sec:
            log(f"Đã gom đủ {collected_sec / 60.0:.1f} phút giọng thô mục tiêu — dừng tải thêm nguồn mới.")
            break

        progress.boundary("sources", s_idx - 1, len(sources_list))
        tmp_dl: Path | None = None
        tmp_44k = TEMP_DIR / f"harvest_{spk_id}_{s_idx}.wav"
        try:
            if spec.startswith(("http://", "https://")):
                has_external_url = True
                tmp_dl = TEMP_DIR / f"harvest_dl_{spk_id}_{s_idx}.mp4"
                log(f"[{s_idx}/{len(sources_list)}] Đang tải nguồn URL: {spec} ...")
                if progress.fetch_with_progress:
                    progress.fetch_with_progress(spec, tmp_dl)
                else:
                    from edit_studio.fetcher import fetch_video
                    fetch_video(spec, tmp_dl, start=slice_start, duration=slice_duration, max_height=720)
                media_path = tmp_dl
            else:
                media_path = Path(spec)
                log(f"[{s_idx}/{len(sources_list)}] Đang xử lý file: {media_path.name} ...")

            if slice_start is not None or slice_duration is not None:
                seek = ["-ss", f"{float(slice_start):.3f}"] if (slice_start and tmp_dl is None) else []
                trim = ["-t", f"{float(slice_duration):.3f}"] if (slice_duration and tmp_dl is None) else []
                subprocess.run(
                    [
                        find_ffmpeg(), "-hide_banner", "-loglevel", "error", "-y",
                        *seek, "-i", str(media_path), *trim,
                        "-vn", "-ac", "2", "-ar", "44100", "-c:a", "pcm_s16le", str(tmp_44k),
                    ],
                    check=True,
                )
            else:
                _extract_audio_44k_stereo(media_path, tmp_44k)

            progress.boundary("sources", s_idx - 1, len(sources_list))
            is_vid = media_path.suffix.lower() in VIDEO_EXTS
            sep_mode = "always" if (separate_vocals == "auto" and is_vid) else separate_vocals
            mono, raw_sr, _, _ = _separate_vocals_hdemucs(tmp_44k, mode=sep_mode)
        finally:
            tmp_44k.unlink(missing_ok=True)
            if tmp_dl is not None:
                tmp_dl.unlink(missing_ok=True)
                tmp_dl.with_suffix(".meta.json").unlink(missing_ok=True)

        wav_48k = _highpass_and_normalize(mono, raw_sr, target_sr=sr)
        utterances, _, _ = _segment_utterances(wav_48k, sr=sr, top_db=33.0)

        src_raw_count = 0
        src_kept_count = 0
        src_burst = 0
        src_sec = 0.0

        for i, (s0, e0) in enumerate(utterances):
            progress.boundary("segments", i, len(utterances))
            raw_seg = wav_48k[s0:e0]
            _, (ts, te) = librosa.effects.trim(raw_seg, top_db=42.0, frame_length=1024, hop_length=256)
            hs = max(0, int(ts) - int(0.050 * sr))
            he = min(len(raw_seg), int(te) + int(0.130 * sr))
            seg = raw_seg[hs:he]
            dur = len(seg) / sr
            if dur < 2.5 or dur > 12.8:
                progress.discard("Đoạn quá ngắn hoặc quá dài", dur)
                continue
            seg = _apply_micro_fade(seg, sr, ms=8.0)
            rms = float(np.sqrt(np.mean(seg ** 2)))
            if rms < 0.012 or int(np.sum(np.abs(seg) >= 0.99)) > 5:
                progress.discard("Âm quá nhỏ hoặc vỡ tiếng", dur)
                continue
            if is_noise_burst(seg, sr):
                progress.discard("Tiếng động đột ngột", dur)
                src_burst += 1
                continue

            src_raw_count += 1
            if anchor_emb is not None and spk_enc is not None:
                emb = spk_enc.embed(seg, sr)
                sim = float(np.dot(emb, anchor_emb))
                if sim < min_speaker_sim:
                    progress.discard("Khác người nói", dur)
                    continue
            else:
                sim = None

            clip_counter += 1
            rel_wav = f"wavs/utt_{clip_counter:04d}.wav"
            sf.write(str(ds_dir / rel_wav), seg, sr, subtype="PCM_24")
            entry: dict[str, Any] = {"audio": rel_wav, "duration": round(dur, 3), "rms": round(rms, 4), "source": spec}
            if sim is not None:
                entry["spk_similarity"] = round(sim, 4)
            candidate_clips.append(entry)
            src_kept_count += 1
            src_sec += dur
            collected_sec += dur

        source_stats.append(
            HarvestSourceStat(
                source=progress.source_label(spec),
                raw_segments=src_raw_count,
                speaker_kept_segments=src_kept_count,
                accepted_minutes=round(src_sec / 60.0, 2),
                burst_rejected=src_burst,
            )
        )

    if anchor_emb is not None and not candidate_clips:
        raise ValueError(
            f"Không có đoạn âm thanh nào đạt ngưỡng ECAPA >= {min_speaker_sim:.2f} so với giọng mẫu neo '{anchor_src}'."
        )
    if len(candidate_clips) < 4:
        raise RuntimeError(
            f"Chỉ thu được {len(candidate_clips)} câu khớp người nói (cần ít nhất 4 câu, khuyến nghị >= 60 câu / 10–20 phút)."
        )

    if anchor_emb is not None:
        sims_vals = [float(c["spk_similarity"]) for c in candidate_clips if "spk_similarity" in c]
        spk_report = SpeakerFilterReport(
            mode="anchor",
            anchor_source=anchor_src,
            min_similarity=min_speaker_sim,
            input_clips=sum(s.raw_segments for s in source_stats),
            kept_clips=len(candidate_clips),
            rejected_clips=sum(s.raw_segments - s.speaker_kept_segments for s in source_stats),
            mean_similarity=round(float(np.mean(sims_vals)), 4) if sims_vals else None,
            min_kept_similarity=round(float(np.min(sims_vals)), 4) if sims_vals else None,
        )
        pure_clips = candidate_clips
    else:
        pure_clips, spk_report = filter_clips_by_speaker(
            candidate_clips,
            ds_dir,
            anchor_voice=None,
            auto_cluster=True,
            min_similarity=min_speaker_sim,
            allow_unfiltered=allow_unfiltered,
            encoder=spk_enc,
            progress=progress,
        )

    normalizer = VietnameseTextNormalizer()
    verified: list[dict[str, Any]] = []
    target_cap_sec = float(target_minutes) * 60.0
    verified_sec = 0.0
    hallucination_rejected = 0
    script_matched = 0
    script_rejected = 0
    english_rejected = 0
    number_rejected = 0
    rate_rejected = 0

    def _accept_transcript(item: dict[str, Any], raw_tx: str, samples: np.ndarray, wav_p: Path) -> bool:
        nonlocal hallucination_rejected, verified_sec, script_matched, script_rejected, english_rejected
        nonlocal number_rejected, rate_rejected
        heard_tx = raw_tx
        if script_lines is not None:
            # Script reading: train on the exact script sentence; Whisper only confirms the clip is on-script.
            matched, _ = match_script_line(raw_tx, script_lines)
            if matched is None:
                script_rejected += 1
                progress.discard("Lệch kịch bản", item["duration"])
                wav_p.unlink(missing_ok=True)
                return False
            script_matched += 1
            raw_tx = matched
        # Spell out unambiguous small integers ("câu số 11"); reject any other digit/symbol BEFORE sea-g2p
        # expands it (prevents 'at 6 a.m.' -> 'at sáu a. Mờ' or Northern 'linh' -> Southern 'lẻ' mismatches).
        spelled = verbalize_small_numbers(raw_tx)
        if spelled is None or re.search(r"[\[\]{}<>_*#%/°²³]", spelled):
            number_rejected += 1
            progress.discard("Có số hoặc ký hiệu", item["duration"])
            wav_p.unlink(missing_ok=True)
            return False
        raw_tx = spelled
        norm_res = normalizer.normalize(raw_tx, auto_en=True)
        if script_lines is None and english_clips == "drop" and (norm_res.has_english or english_tokens_in_transcript(raw_tx)):
            english_rejected += 1
            progress.discard("Lẫn tiếng Anh", item["duration"])
            wav_p.unlink(missing_ok=True)
            return False
        norm_tx = norm_res.voxcpm_text
        # On-script clips are real reading by construction; script CTAs ("đăng ký kênh") are not hallucinations.
        is_hal = False if script_lines is not None else is_whisper_hallucination(raw_tx, norm_tx, samples, sr)[0]
        if is_hal:
            hallucination_rejected += 1
            progress.discard("Nghi chép sai lời", item["duration"])
            wav_p.unlink(missing_ok=True)
            return False
        words = norm_tx.split()
        syl_rate = len(words) / max(float(item["duration"]), 0.1)
        if len(words) < 4 or syl_rate < 1.8 or syl_rate > 7.8 or re.search(r"[\d\[\]{}<>_*#]", norm_tx):
            rate_rejected += 1
            progress.discard("Độ dài lời hoặc tốc độ đọc", item["duration"])
            wav_p.unlink(missing_ok=True)
            return False
        item["text"] = norm_tx
        item["raw_text"] = raw_tx
        if script_lines is not None:
            item["asr_text"] = heard_tx
        verified.append(item)
        verified_sec += float(item["duration"])
        return True

    def _to_transcribe():
        for i, item in enumerate(pure_clips):
            progress.boundary("transcribing", i, len(pure_clips))
            yield item
            if verified_sec >= target_cap_sec:
                for extra in pure_clips[i + 1:]:
                    progress.discard("Đã đủ thời lượng", extra["duration"])
                break

    if transcribe_fn is not None:
        for item in _to_transcribe():
            wav_p = ds_dir / item["audio"]
            samples, _ = sf.read(str(wav_p), dtype="float32")
            raw_tx = transcribe_fn(samples, sr).strip()
            _accept_transcript(item, raw_tx, samples, wav_p)
    else:
        log(f"Đang chép lời tự động {len(pure_clips)} câu đã lọc đúng người nói bằng Whisper-large-v3-turbo (language=vietnamese)...")
        progress.boundary("transcribing", 0, len(pure_clips))
        check_hardware(min_free_ram_gib=3.5)
        import torch
        from transformers import pipeline

        device = "cuda:0" if torch.cuda.is_available() else "cpu"
        dtype = torch.float16 if device.startswith("cuda") else torch.float32
        asr = pipeline("automatic-speech-recognition", model=resolve_whisper_path(), dtype=dtype, device=device)
        try:
            for item in _to_transcribe():
                wav_p = ds_dir / item["audio"]
                samples, _ = sf.read(str(wav_p), dtype="float32")
                res = asr(
                    {"array": samples, "sampling_rate": sr},
                    batch_size=1,
                    num_workers=0,
                    return_timestamps=False,
                    generate_kwargs={"task": "transcribe", "language": "vietnamese", "num_beams": 4},
                )
                raw_tx = str(res.get("text", "")).strip()
                _accept_transcript(item, raw_tx, samples, wav_p)
        finally:
            del asr
            release_gpu_memory()

    if hallucination_rejected > 0:
        log(f"  Đã loại bỏ {hallucination_rejected} câu nghi ảo giác phụ đề/outro Whisper.")
    if script_lines is not None:
        log(
            f"  Theo kịch bản: {script_matched} câu khớp (dùng đúng lời kịch bản), "
            f"bỏ {script_rejected} câu đọc lệch/ngoài kịch bản."
        )
        transcripts_info: dict[str, Any] = {
            "source": "script",
            "script_path": str(script_path),
            "script_lines": len(script_lines),
            "script_matched": script_matched,
            "script_rejected": script_rejected,
            "max_cer": SCRIPT_MATCH_MAX_CER,
            "number_rejected": number_rejected,
            "rate_rejected": rate_rejected,
        }
    else:
        if english_rejected:
            log(f"  Đã bỏ {english_rejected} câu có từ tiếng Anh/chữ cái đáp án (Whisper chép tiếng Anh xen kẽ không đáng tin).")
        transcripts_info = {
            "source": "whisper",
            "hallucination_rejected": hallucination_rejected,
            "english_clips": english_clips,
            "english_rejected": english_rejected,
            "number_rejected": number_rejected,
            "rate_rejected": rate_rejected,
        }

    kept_rel = {item["audio"] for item in verified}
    for f in wavs_dir.glob("utt_*.wav"):
        if f"wavs/{f.name}" not in kept_rel:
            f.unlink(missing_ok=True)

    if len(verified) < 4:
        raise RuntimeError(f"Số câu đạt chuẩn sau lọc phát âm/ảo giác quá ít ({len(verified)} câu).")
    if not allow_short_debug and verified_sec < 45.0:
        raise RuntimeError(
            f"Tổng thời lượng sạch chỉ đạt {verified_sec:.1f}s (< 45s). Hãy cung cấp thêm video/file thu âm của người nói này."
        )

    rights_notice = (
        "Nguồn thu thập có chứa URL/kênh ngoài: chỉ xuất bản thương mại khi là kênh của bạn hoặc đã có sự đồng ý bằng văn bản của chủ giọng."
        if has_external_url
        else "Nguồn file nội bộ: đảm bảo đã có sự đồng ý của giáo viên/host trước khi xuất bản thương mại."
    )
    return _write_lora_bundle(
        ds_dir,
        spk_id=spk_id,
        speaker_name=speaker_name,
        target_items=verified,
        english_replay_ratio=english_replay_ratio,
        pool_dir=pool_dir,
        warm_start_lora=warm_start_lora,
        speaker_filter=spk_report,
        progress=progress,
        sources=source_stats,
        rights_notice=rights_notice,
        log=log,
        transcripts_info=transcripts_info,
    )


def list_empire_internal_sources(repo_root: Path | None = None) -> dict[str, Any]:
    """Inventory Empire's internal long-form teacher lecture catalogs, open Apache-2.0 options, & scripts."""
    from .config import REPO_ROOT

    root = Path(repo_root) if repo_root else REPO_ROOT
    ref_dir = root / "research" / "english9-2026-11-03" / "voice-references"

    lms_videos = 0
    lms_chapters: list[str] = []
    inv_file = ref_dir / "video-inventory.json"
    if inv_file.is_file():
        inv = json.loads(inv_file.read_text(encoding="utf-8"))
        lms_videos = len(inv)
        lms_chapters = sorted({str(x.get("chapter") or "") for x in inv if x.get("chapter")})[:10]

    sheet_links = 0
    sheet_url = ""
    sheet_file = ref_dir / "sheet-video-links.json"
    if sheet_file.is_file():
        sh = json.loads(sheet_file.read_text(encoding="utf-8"))
        sheet_url = str(sh.get("spreadsheet_url") or "")
        sheet_links = len(sh.get("links") or [])

    drive_videos: list[dict[str, str]] = []
    teachers_detected: dict[str, list[str]] = collections.defaultdict(list)
    drive_file = ref_dir / "drive-public-first-page.json"
    if drive_file.is_file():
        items = json.loads(drive_file.read_text(encoding="utf-8"))
        for it in items:
            mime = str(it.get("mime") or "")
            name = str(it.get("name") or "")
            fid = str(it.get("id") or "")
            if mime.startswith("video/"):
                drive_videos.append({"id": fid, "name": name, "url": f"https://drive.google.com/file/d/{fid}/view"})
            m_teacher = re.search(r"-\s*((?:thầy|cô)\s+[^.]+)\.pdf$", name, flags=re.IGNORECASE)
            if m_teacher:
                t_name = m_teacher.group(1).strip().title()
                subj_m = re.search(r"\)\s*-\s*([^-]+?)\s*-", name)
                subj = subj_m.group(1).strip() if subj_m else "Chuyên đề"
                if subj not in teachers_detected[t_name]:
                    teachers_detected[t_name].append(subj)

    local_preview = root / "output" / "final" / "English9-Voice-4-mau-2026-11-03" / "mai-unit1-reference-30s-48k.wav"
    empire_nam_ref = VOICES_DIR / "empire-nam" / "reference_48k.wav"

    return {
        "lms_english9": {
            "inventory_file": str(inv_file) if inv_file.is_file() else None,
            "lecture_count": lms_videos,
            "typical_duration_min": "56–67 phút/buổi (AAC 48 kHz, không nhạc nền, có song ngữ Anh–Việt)",
            "sample_chapters": lms_chapters,
            "local_48k_preview": str(local_preview) if local_preview.is_file() else None,
        },
        "google_sheet_english9": {
            "spreadsheet_url": sheet_url,
            "drive_video_links_count": sheet_links,
            "links_file": str(sheet_file) if sheet_file.is_file() else None,
        },
        "google_drive_raw_lectures": {
            "catalog_file": str(drive_file) if drive_file.is_file() else None,
            "video_files_indexed": len(drive_videos),
            "teachers_by_subject": {k: v for k, v in sorted(teachers_detected.items())},
            "sample_videos": drive_videos[:8],
        },
        "empire_nam_host": {
            "current_reference_wav": str(empire_nam_ref) if empire_nam_ref.is_file() else None,
            "current_duration_sec": 12.9,
            "direction_1_instant_90s_script": str(root / "voice_studio" / "assets" / "instant_clone_script_90s.txt"),
            "direction_2_lora_12m_script": str(root / "voice_studio" / "assets" / "golden_lora_script_120.txt"),
        },
        "open_apache2_corpora_16khz": {
            "note": (
                "VoxCPM2 AudioVAEV2 mã hóa đầu vào ở 16 kHz (sample_rate=16000 -> out_sample_rate=48000). "
                "Vì vậy các kho mở Apache-2.0 ở 16 kHz (SEACrowd/bud500, NhutP/VietSpeech) không hề thiệt băng thông "
                "cho VoxCPM2 và sạch giấy phép thương mại khi lọc SNR >= 24 dB + phân cụm ECAPA >= 0.65."
            ),
            "recommended_datasets": ["SEACrowd/bud500 (Apache-2.0)", "NhutP/VietSpeech (Apache-2.0)"],
        },
    }
