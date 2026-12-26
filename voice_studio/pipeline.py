"""End-to-End Voice Studio Orchestrator.

Handles:
1. Resolving a saved `VoiceProfile` OR auto-enrolling ANY raw audio/video file on the fly.
2. Normalizing & prosodically chunking text or `Vidempire` multi-scene `project.json`.
3. Generating Best-of-N takes on GPU (`voxcpm2` or `vieneu`), cleanly managing VRAM.
4. Running a unified single-load Whisper pass for BOTH Pronunciation Reranking AND Word Alignment.
5. Assembling with natural room-tone breaths, broadcast mastering to 48kHz/24-bit WAV + 192k MP3,
   exporting `.srt`, `manifest.json`, per-scene WAVs, and an interactive HTML review player.
"""
from __future__ import annotations

import hashlib
import html
import json
import os
import re
import subprocess
import time
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Callable

import numpy as np
import soundfile as sf

from voicecard.terms import Term, TermSet

from .align import AlignedWord, ChunkForcedAligner, export_srt
from .chunker import ProsodicChunker, SpeechChunk, _estimate_syllables
from .config import LORAS_DIR, OUTPUTS_DIR, STUDIO_DATA_ROOT, VOICES_DIR, release_gpu_memory
from .engines.base import CandidateTake, ChunkSynthResult, SynthesisConfig
from .runtime.errors import check_cancelled, checkpoint
from .enroll import VoiceProfile, enroll_voice, ensure_default_profiles, find_ffmpeg, slugify_voice_id
from .mastering import AssembledAudio, assemble_and_master
from .qa import (
    TIMBRE_WARN, PronunciationReranker, qa_details, rank_key, restore_qa_details, take_needs_retry, take_needs_review,
)
from .review_report import TEMPO_WARN, build_review
from .rights import license_warning
from .speaker import get_speaker_encoder

# Lazy-imported in `_make_engine` so VieNeu works even if `voxcpm` is absent; kept as module
# attributes so unit tests can `monkeypatch.setattr(pipeline, "VoxCPM2StudioEngine", FakeEngine)`.
VoxCPM2StudioEngine = None
VieNeuV3TurboEngine = None

# Total takes per chunk (first pass + self-heal retries) when ASR verification is on.
MAX_TAKES_PER_CHUNK = 4
TAKE_SYNTH_VERSION = "1"   # bump when synthesis logic changes (invalidates cached WAVs)
TAKE_QA_VERSION = "7"      # English probes on individual WAVs


@dataclass
class StudioJobResult:
    job_dir: Path
    engine: str
    voice_id: str
    voice_name: str
    wav_path: Path
    mp3_path: Path | None
    srt_path: Path
    manifest_path: Path
    review_html_path: Path
    duration_sec: float
    mean_score: float
    mean_cer: float
    words: list[AlignedWord]
    chunk_results: list[ChunkSynthResult]
    scene_outputs: dict[str, dict]
    license_warning: str | None = None
    needs_review: list[int] = field(default_factory=list)  # zero-based listening cues
    review: dict = field(default_factory=dict)


def _base_lora_enabled() -> bool:
    return os.environ.get("VOICE_STUDIO_BASE_LORA", "1").strip().lower() not in ("0", "false", "no", "off")


def _auto_discover_lora(voice_id: str, current_lora: str | None) -> str | None:
    """Auto-bind QA-approved Colab LoRAs in `D:\\AI\\VoiceStudio\\loras\\` without risking unverified checkpoints.

    Priority: explicit `--lora` path > approved `loras/<voice_id>` > approved `loras/vn-bilingual-base`
    (skipped when VOICE_STUDIO_BASE_LORA=0). Auto-discovery strictly requires `is_lora_dir_approved()`
    (`training_report.json` with `gate_passed: true` + matching SHA-256, or `APPROVED` marker).
    """
    from .lora_gate import is_lora_dir_approved

    if current_lora:
        raw_lp = Path(current_lora)
        if not raw_lp.exists():
            raise FileNotFoundError(f"Không tìm thấy đường dẫn LoRA đã chỉ định: {current_lora}")
        exp_p = raw_lp.resolve()
        check_dir = exp_p if exp_p.is_dir() else exp_p.parent
        if (check_dir / "README-QA-FAILED.txt").exists():
            raise RuntimeError(f"LoRA '{exp_p}' đã bị đánh dấu rớt cổng QA (README-QA-FAILED.txt).")
        return str(exp_p)
    candidates = [LORAS_DIR / voice_id]
    if _base_lora_enabled():
        candidates.append(LORAS_DIR / "vn-bilingual-base")
    for candidate in candidates:
        ok, reason = is_lora_dir_approved(candidate)
        if ok:
            return str(candidate.resolve())
        if candidate == LORAS_DIR / voice_id and candidate.is_dir():  # the shared base is not this voice's news
            import sys

            print(
                f"[voice_studio] Không tự nạp LoRA '{candidate}' ({reason}). "
                "Nếu đã nghe và vẫn muốn dùng, đặt file APPROVED vào thư mục đó.",
                file=sys.stderr,
            )
    return None


def resolve_or_enroll_voice(
    voice_input: str | Path,
    *,
    transcript: str | None = None,
    lora_path: str | Path | None = None,
) -> VoiceProfile:
    """Accept either a registered `voice_id` OR any path to an audio/video file."""
    ensure_default_profiles()
    p = Path(voice_input)
    if p.exists() and p.is_file() and p.name != "profile.json":
        # Cache auto-enrolled ad-hoc files by path + mtime so repeated calls are instant
        sig = hashlib.sha1(f"{p.resolve()}|{p.stat().st_mtime_ns}".encode("utf-8")).hexdigest()[:8]
        auto_id = f"auto-{slugify_voice_id(p.stem)[:20]}-{sig}"
        existing = VOICES_DIR / auto_id / "profile.json"
        if existing.exists():
            prof = VoiceProfile.load(existing)
        else:
            prof = enroll_voice(
                p,
                display_name=f"{p.stem} (Auto-Cloned)",
                voice_id=auto_id,
                transcript=transcript,
                lora_path=lora_path,
            )
        explicit = str(Path(lora_path).resolve()) if lora_path else prof.lora_path
        prof.lora_path = _auto_discover_lora(prof.voice_id, explicit)
        return prof

    prof = VoiceProfile.load(voice_input)
    explicit = str(Path(lora_path).resolve()) if lora_path else prof.lora_path
    prof.lora_path = _auto_discover_lora(prof.voice_id, explicit)
    return prof


def _write_review_html(
    out_html: Path,
    *,
    title: str,
    engine: str,
    profile: VoiceProfile,
    wav_rel: str,
    mp3_rel: str | None,
    duration_sec: float,
    chunk_results: list[ChunkSynthResult],
    take_files: dict[tuple[int, int], str],
    license_note: str | None = None,
) -> None:
    e = html.escape

    def _timbre_txt(t: CandidateTake) -> str:
        return "chưa đo" if t.timbre_similarity is None else f"{t.timbre_similarity:.2f}"

    rows_html: list[str] = []
    for cr in chunk_results:
        sel = cr.selected
        sel_file = take_files.get((cr.chunk_index, 0), "")
        notes = " · ".join(sel.qa_notes) if sel.qa_notes else "Khớp chữ & âm học tốt"
        badge_cls = "warn" if take_needs_review(sel) else "good"
        if sel.total_score < 78:
            badge_cls = "bad"

        alt_html = ""
        for a_idx, alt in enumerate(cr.alternatives, 1):
            af = take_files.get((cr.chunk_index, a_idx), "")
            if af:
                alt_html += (
                    f'<div class="alt"><span>Bản dự phòng #{a_idx} (seed {alt.seed}, điểm {alt.total_score:.1f}):</span>'
                    f'<audio controls preload="none" src="{e(af)}"></audio></div>'
                )

        rows_html.append(
            f"""
            <div class="card">
              <div class="meta">
                <span><b>Câu #{cr.chunk_index + 1}</b> {f'· Cảnh <code>{e(cr.scene_id)}</code>' if cr.scene_id else ''}</span>
                <span>Intent: <code>{e(cr.intent)}</code> · Mode: <code>{e(sel.mode_used)}</code> · Seed: <code>{sel.seed}</code> · CFG/Temp: <code>{sel.cfg_value}</code></span>
                <span class="badge {badge_cls}">Điểm lọc tự động: {sel.total_score:.1f} · Lỗi âm tiết {sel.syllable_errors:g} · Màu giọng (ECAPA) {_timbre_txt(sel)}</span>
              </div>
              <p class="raw"><b>Kịch bản:</b> {e(cr.raw_text)}</p>
              <p class="norm"><b>Chuẩn hóa đọc:</b> {e(cr.normalized_text)}</p>
              <p class="asr"><b>Whisper đọc lại:</b> {e(sel.asr_text or '(tắt ASR)')} — <i>{e(notes)}</i></p>
              <audio controls preload="none" src="{e(sel_file)}"></audio>
              {alt_html}
            </div>
            """
        )

    master_src = mp3_rel or wav_rel
    license_html = (
        f'<div class="notice" style="border-color:#dc2626;background:#fef2f2"><b>Quyền dùng giọng:</b> {e(license_note)}</div>'
        if license_note
        else ""
    )
    doc = f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<style>
  body {{ font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; max-width: 960px; margin: 24px auto; padding: 0 16px; background: #f8fafc; color: #0f172a; line-height: 1.5; }}
  .hero {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 6px rgba(15,23,42,0.04); }}
  h1 {{ margin: 0 0 8px; font-size: 22px; }}
  .notice {{ background: #fffbeb; border-left: 4px solid #f59e0b; padding: 10px 14px; font-size: 13.5px; margin: 12px 0; border-radius: 6px; }}
  .card {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; }}
  /* Cue ids and titles can be one long unbroken token: wrap them instead of widening the page. */
  .hero, .card {{ overflow-wrap: anywhere; }}
  .meta {{ display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 8px; }}
  .meta > span {{ min-width: 0; max-width: 100%; }}
  .badge {{ padding: 2px 8px; border-radius: 99px; font-weight: 600; }}
  .badge.good {{ background: #dcfce7; color: #166534; }}
  .badge.warn {{ background: #fef3c7; color: #92400e; }}
  .badge.bad {{ background: #fee2e2; color: #991b1b; }}
  p {{ margin: 4px 0; font-size: 14px; }}
  .norm, .asr {{ color: #475569; font-size: 13px; }}
  audio {{ width: 100%; margin-top: 8px; height: 38px; }}
  .alt {{ margin-top: 8px; padding-top: 8px; border-top: 1px dashed #e2e8f0; font-size: 12.5px; color: #64748b; }}
  code {{ background: #f1f5f9; padding: 1px 5px; border-radius: 4px; }}
</style>
</head>
<body>
  <div class="hero">
    <h1>{e(title)}</h1>
    <p>Engine: <b>{e(engine)}</b> · Giọng clone: <b>{e(profile.display_name)}</b> (<code>{e(profile.voice_id)}</code>) · Thời lượng: <b>{duration_sec:.2f}s</b> · Chuẩn xuất: <b>48 kHz / 24-bit</b></p>
    <div class="notice">
      <b>Lưu ý duyệt chất lượng:</b> Điểm lọc ASR chỉ dùng để loại bản lỗi chữ tự động. Hãy nghe trực tiếp thanh điệu tiếng Việt, âm cuối và chỗ nối tiếng Anh để quyết định cuối cùng.
      Mỗi âm tiết sai (kể cả chỉ sai dấu) trừ 10 điểm; màu giọng ECAPA dưới {TIMBRE_WARN:.2f} bị đánh dấu lệch giọng.
    </div>
    {license_html}
    <p><b>Bản ghép hoàn chỉnh (Master 48 kHz):</b> (<a href="{e(wav_rel)}" download>Tải WAV 24-bit</a>{f' · <a href="{e(mp3_rel)}" download>Tải MP3 192k</a>' if mp3_rel else ''})</p>
    <audio controls src="{e(master_src)}"></audio>
  </div>
  {''.join(rows_html)}
</body>
</html>
"""
    out_html.write_text(doc, encoding="utf-8")


def _mtime_ns(p: Path) -> int:
    try:
        return p.stat().st_mtime_ns
    except OSError:
        return 0


def profile_cache_fingerprint(profile: VoiceProfile) -> str:
    """Fast file-stat fingerprint of a VoiceProfile, its prompt bank WAVs, and active LoRA weights."""
    parts = [
        profile.voice_id,
        profile.prompt_text or "",
        str(_mtime_ns(profile.dir / "profile.json")),
        str(_mtime_ns(Path(profile.prompt_wav))) if profile.prompt_wav else "0",
        str(_mtime_ns(Path(profile.reference_wav))) if profile.reference_wav else "0",
    ]
    try:
        for bw in sorted([*profile.dir.glob("prompt_*_48k.wav"), *(profile.dir / "prompts").glob("*_48k.wav")]):
            parts.append(f"{bw.name}:{_mtime_ns(bw)}")
    except OSError:
        pass
    if profile.lora_path:
        lp = Path(profile.lora_path)
        l_dir = lp if lp.is_dir() else lp.parent
        parts += [
            str(lp),
            str(_mtime_ns(lp if lp.is_file() else (l_dir / "lora_weights.safetensors"))),
            str(_mtime_ns(l_dir / "lora_config.json")),
        ]
    return hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:12]


def _takes_cache_dir() -> Path:
    explicit = os.environ.get("VOICE_STUDIO_TAKES_CACHE", "").strip()
    if explicit:
        return Path(explicit)
    root = Path(os.environ.get("VOICE_STUDIO_ROOT", str(STUDIO_DATA_ROOT)))
    return root / "cache" / "takes"


def _canonical_mode_name(mode_used: str) -> str:
    s = (mode_used or "unknown").split(":", 1)[-1]
    return re.sub(r"\[.*\]$", "", s)


def _make_engine(cfg: SynthesisConfig, profile: VoiceProfile, all_profiles: list[VoiceProfile] | None = None):
    if cfg.engine == "voxcpm2":
        init_lora = profile.lora_path
        if not init_lora and all_profiles:
            for p_cand in all_profiles:
                if p_cand.lora_path:
                    init_lora = p_cand.lora_path
                    break
        cls = VoxCPM2StudioEngine
        if cls is None:
            from .engines.voxcpm_engine import VoxCPM2StudioEngine as cls
        return cls(lora_path=init_lora)
    if cfg.engine == "vieneu":
        cls = VieNeuV3TurboEngine
        if cls is None:
            from .engines.vieneu_engine import VieNeuV3TurboEngine as cls
        return cls()
    raise ValueError(f"Engine '{cfg.engine}' không hợp lệ (hỗ trợ 'voxcpm2' | 'vieneu').")


def _compute_take_seed_and_param(cfg: SynthesisConfig, ch: SpeechChunk, k: int) -> tuple[int, float]:
    chunk_off = int(hashlib.sha1(ch.normalized.voxcpm_text.encode("utf-8")).hexdigest()[:6], 16) % 997
    seed_k = cfg.base_seed + chunk_off + k * 97
    if cfg.engine == "voxcpm2":
        base_c = cfg.cfg_scale or ch.recommended_cfg
        offsets = (0.0, -0.12, 0.10, -0.20)
        cfg_k = round(max(1.45, base_c + offsets[k % len(offsets)]), 2)
        ch_cfg_max = getattr(ch, "cfg_max", None)
        if cfg.cfg_scale is None and ch_cfg_max is not None:
            cfg_k = round(min(cfg_k, float(ch_cfg_max)), 2)
        return seed_k, cfg_k
    base_t = float(np.clip(cfg.temperature + getattr(ch, "temp_offset", 0.0), 0.62, 0.90)) if hasattr(ch, "temp_offset") else cfg.temperature
    temps = (base_t, max(0.65, base_t - 0.08), min(0.88, base_t + 0.06), 0.72)
    return seed_k, float(temps[k % len(temps)])


def _take_cache_key(
    engine,
    cfg: SynthesisConfig,
    ch: SpeechChunk,
    profile: VoiceProfile,
    seed_k: int,
    param_k: float,
) -> str:
    eng_cls = f"{type(engine).__module__}.{type(engine).__qualname__}"
    model_id = str(getattr(engine, "model_path", cfg.engine))
    prof_fp = profile_cache_fingerprint(profile)
    norm_txt = ch.normalized.voxcpm_text if cfg.engine == "voxcpm2" else ch.normalized.vieneu_text
    spans_s = json.dumps([(s.lang, s.text) for s in ch.normalized.spans], ensure_ascii=False)
    step_s = (
        str(cfg.inference_timesteps)
        if cfg.engine == "voxcpm2"
        else f"{cfg.top_k}:{cfg.top_p}:{int(cfg.watermark)}"
    )
    payload = "|".join([
        TAKE_SYNTH_VERSION,
        eng_cls,
        cfg.engine,
        model_id,
        prof_fp,
        norm_txt,
        spans_s,
        ch.intent,
        ch.style_hint,
        *([f"prompt={cfg.prompt_style}"] if cfg.prompt_style else []),
        cfg.cloning_mode,
        cfg.bilingual_mode,
        str(getattr(cfg, "bilingual_min_en_words", 3)),
        f"{float(getattr(cfg, 'bilingual_min_en_ratio', 0.30)):.3f}",
        cfg.style_instruction,
        str(seed_k),
        f"{param_k:.4f}",
        step_s,
    ])
    return hashlib.sha1(payload.encode("utf-8")).hexdigest()[:20]


def _qa_terms(heard_at: dict[int, Term] | None) -> list:
    # A new ASR spelling requires rescoring but does not change the waveform.
    return [[i, t.say, *t.heard] for i, t in (heard_at or {}).items()]


def _load_cached_take(
    cache_dir: Path,
    key: str,
    *,
    allow_qa: bool,
    use_asr: bool,
    has_timbre: bool,
    bilingual: bool = True,
    heard_at: dict[int, Term] | None = None,
) -> CandidateTake | None:
    wav_p = cache_dir / f"{key}.wav"
    json_p = cache_dir / f"{key}.json"
    if not wav_p.is_file() or not json_p.is_file():
        return None
    try:
        samples, sr = sf.read(str(wav_p), dtype="float32")
        if samples.ndim > 1:
            samples = samples.mean(axis=1)
        meta = json.loads(json_p.read_text(encoding="utf-8"))
        tk = CandidateTake(
            seed=int(meta["seed"]),
            cfg_value=float(meta["cfg_value"]),
            samples=np.asarray(samples, dtype=np.float32),
            sample_rate=int(sr),
            duration_sec=float(meta.get("duration_sec") or round(len(samples) / sr, 3)),
            generation_sec=float(meta.get("generation_sec") or 0.0),
            mode_used=str(meta.get("mode_used") or "cached"),
        )
        tk._cache_key = key  # type: ignore[attr-defined]
        if (
            allow_qa
            and meta.get("qa_scored")
            and meta.get("qa_version") == TAKE_QA_VERSION
            and meta.get("qa_terms", []) == _qa_terms(heard_at)
            and bool(meta.get("qa_use_asr")) == bool(use_asr)
            and bool(meta.get("qa_has_timbre")) == bool(has_timbre)
        ):
            tk.asr_text = str(meta.get("asr_text") or "")
            restore_qa_details(tk, meta)
            tk.cer_score = float(meta.get("cer_score") or 0.0)
            tk.syllable_errors = float(meta.get("syllable_errors") or 0.0)
            tk.en_near_miss = int(meta.get("en_near_miss") or 0)
            tk.timbre_similarity = (
                float(meta["timbre_similarity"]) if meta.get("timbre_similarity") is not None else None
            )
            tk.acoustic_penalty = float(meta.get("acoustic_penalty") or 0.0)
            tk.total_score = float(meta.get("total_score", 100.0))
            tk.qa_notes = list(meta.get("qa_notes") or [])
            tk._qa_cached = True  # type: ignore[attr-defined]
        else:
            tk._qa_cached = False  # type: ignore[attr-defined]
        return tk
    except Exception:
        return None


def _save_cached_take(
    cache_dir: Path,
    key: str,
    tk: CandidateTake,
    *,
    qa_scored: bool,
    use_asr: bool,
    has_timbre: bool,
    heard_at: dict[int, Term] | None = None,
) -> None:
    try:
        cache_dir.mkdir(parents=True, exist_ok=True)
        wav_p = cache_dir / f"{key}.wav"
        if not wav_p.exists():
            tmp_w = cache_dir / f"{key}.tmp.wav"
            sf.write(str(tmp_w), tk.samples, tk.sample_rate, subtype="PCM_24")
            tmp_w.replace(wav_p)
        meta = {
            "seed": tk.seed,
            "cfg_value": tk.cfg_value,
            "sample_rate": tk.sample_rate,
            "duration_sec": tk.duration_sec,
            "generation_sec": tk.generation_sec,
            "mode_used": tk.mode_used,
            "qa_scored": qa_scored,
            "qa_version": TAKE_QA_VERSION if qa_scored else None,
            "qa_terms": _qa_terms(heard_at),
            "qa_use_asr": bool(use_asr),
            "qa_has_timbre": bool(has_timbre),
            "asr_text": tk.asr_text,
            **qa_details(tk),
            "cer_score": tk.cer_score,
            "syllable_errors": tk.syllable_errors,
            "en_near_miss": int(getattr(tk, "en_near_miss", 0)),
            "timbre_similarity": tk.timbre_similarity,
            "acoustic_penalty": tk.acoustic_penalty,
            "total_score": tk.total_score,
            "qa_notes": list(tk.qa_notes),
        }
        tmp_j = cache_dir / f"{key}.tmp.json"
        tmp_j.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp_j.replace(cache_dir / f"{key}.json")
    except OSError:
        pass


def _synth_take(
    engine,
    cfg: SynthesisConfig,
    ch: SpeechChunk,
    profile: VoiceProfile,
    k: int,
    n_chunks: int,
    log: Callable[[str], None],
    *,
    cache_dir: Path | None = None,
    use_cache: bool = True,
    allow_cached_qa: bool = True,
    has_timbre: bool = False,
    ensure_loaded: Callable[[], None] | None = None,
) -> CandidateTake:
    """Take #k of a chunk with persistent SHA-1 take cache (survives mid-job crashes & single-scene edits)."""
    seed_k, param_k = _compute_take_seed_and_param(cfg, ch, k)
    key = _take_cache_key(engine, cfg, ch, profile, seed_k, param_k)
    spk_tag = f" [{ch.speaker_label or profile.voice_id}]" if ch.voice_id else ""
    if use_cache and cache_dir is not None:
        hit = _load_cached_take(
            cache_dir,
            key,
            allow_qa=allow_cached_qa,
            use_asr=cfg.enable_asr_rerank,
            has_timbre=has_timbre,
            bilingual=ch.normalized.has_english,
            heard_at=ch.normalized.heard_at,
        )
        if hit is not None:
            log(f"  [Cache]{spk_tag} Câu {ch.index + 1}/{n_chunks} · take {k + 1} (trúng cache)")
            return hit

    if ensure_loaded is not None:
        ensure_loaded()
    if cfg.engine == "voxcpm2":
        if hasattr(engine, "use_lora"):
            engine.use_lora(profile.lora_path)
        log(f"  [VoxCPM2]{spk_tag} Câu {ch.index + 1}/{n_chunks} · take {k + 1}...")
        tk = engine.synthesize_take(ch, profile, cfg, seed=seed_k, cfg_override=param_k)
    else:
        log(f"  [VieNeu-v3-Turbo]{spk_tag} Câu {ch.index + 1}/{n_chunks} · take {k + 1}...")
        tk = engine.synthesize_take(ch, profile, cfg, seed=seed_k, temp_override=param_k)
    tk._cache_key = key  # type: ignore[attr-defined]
    tk._qa_cached = False  # type: ignore[attr-defined]
    if use_cache and cache_dir is not None:
        _save_cached_take(cache_dir, key, tk, qa_scored=False, use_asr=cfg.enable_asr_rerank, has_timbre=has_timbre)
    return tk


class VoiceStudioPipeline:
    """High-level coordinator for single-script, `Vidempire` project, and A/B synthesis."""

    def __init__(self) -> None:
        self.chunker = ProsodicChunker()
        self.loaded_engine: str | None = None

    def synthesize(
        self,
        *,
        voice: str | Path,
        text: str | None = None,
        scenes: list[tuple[str, str] | tuple[str, str, str | None]] | None = None,
        scene_target_durations: dict[str, float] | None = None,
        config: SynthesisConfig | None = None,
        out_dir: Path | None = None,
        job_name: str | None = None,
        project: str | None = None,
        voice_transcript: str | None = None,
        lora_path: str | Path | None = None,
        use_take_cache: bool = True,
        rescore_qa: bool = False,
        progress_cb: Callable[[str], None] | None = None,
        cancel_check: Callable[[], bool] | None = None,
        progress_event: Callable[[dict], None] | None = None,
        selected_chunks: list[SpeechChunk] | None = None,
        project_id: str | None = None,
        terms: TermSet | None = None,
    ) -> StudioJobResult:
        cfg = config or SynthesisConfig()
        log = progress_cb or (lambda msg: None)
        check_cancelled(cancel_check)

        if not text and not scenes and not selected_chunks:
            raise ValueError("Cần cung cấp `text` hoặc danh sách `scenes`.")

        log("1/5 Đang nạp / chuẩn hóa hồ sơ giọng clone...")
        profile = resolve_or_enroll_voice(voice, transcript=voice_transcript, lora_path=lora_path)
        # Never install request-specific terms on the pipeline's shared chunker.
        chunker = ProsodicChunker() if terms and terms.fingerprint else self.chunker
        chunker.normalizer.terms = terms
        chunker.normalizer.set_voice_lexicon(profile.dir / "lexicon.json")
        chunker.normalizer.project = project
        if (profile.extra or {}).get("prompt_text_review"):
            log("  ⚠ prompt_text của giọng này có chữ số/ký hiệu: nghe prompt_48k.wav và sửa prompt_text.txt nếu đọc khác.")
        if profile.lora_path:
            log(f"  LoRA sẽ dùng: {profile.lora_path}")

        log("2/5 Đang chuẩn hóa văn bản tiếng Việt, công thức & chia nhịp hơi thở...")
        if selected_chunks is not None:
            # Project jobs keep the original dialogue context, even for a single replacement.
            from dataclasses import replace
            chunks = [replace(chunk, index=i) for i, chunk in enumerate(selected_chunks)]
            for ch in chunks:
                if (terms and terms.fingerprint) or any(
                    row["entry_id"].startswith("term:") for row in ch.normalized.applied
                ):
                    ch.normalized = chunker.normalizer.normalize(ch.raw_text, voice_id=ch.voice_id)
                    ch.syllable_estimate = _estimate_syllables(ch.normalized.voxcpm_text)
        elif scenes:
            chunks: list[SpeechChunk] = chunker.chunk_scenes(scenes, auto_en=True)
        else:
            chunks = chunker.chunk_text(text or "", auto_en=True)
        for cw in getattr(chunker, "last_warnings", []):
            log(f"  ⚠ {cw}")
        if not chunks:
            raise ValueError("Kịch bản sau chuẩn hóa không có nội dung để đọc.")

        # Resolve any secondary speakers referenced via `[Speaker:voice_id]:` or per-scene `voice`
        profiles_by_id: dict[str, VoiceProfile] = {profile.voice_id: profile}
        rights_list: list[str] = []
        w0 = license_warning(profile)
        if w0:
            rights_list.append(w0)
        for ch in chunks:
            check_cancelled(cancel_check)
            if not ch.voice_id or ch.voice_id == profile.voice_id:
                ch.voice_id = profile.voice_id
                ch.prompt_style = cfg.prompt_style
                continue
            if ch.voice_id not in profiles_by_id:
                sub_prof = resolve_or_enroll_voice(ch.voice_id)
                profiles_by_id[ch.voice_id] = sub_prof
                profiles_by_id[sub_prof.voice_id] = sub_prof
                w_sub = license_warning(sub_prof)
                if w_sub and w_sub not in rights_list:
                    rights_list.append(w_sub)
            ch.voice_id = profiles_by_id[ch.voice_id].voice_id

        rights_note = " | ".join(rights_list) if rights_list else None
        if rights_note:
            log(f"  ⚠ {rights_note}")

        stamp = time.strftime("%Y%m%d-%H%M%S")
        slug = slugify_voice_id(job_name or f"{cfg.engine}-{profile.voice_id}-{stamp}")
        job_dir = Path(out_dir) if out_dir else (OUTPUTS_DIR / slug)
        from uuid import uuid4
        from .selections import runs, data_root
        folder = job_dir
        run_id = uuid4().hex
        # vidgen copies a single-use temp report, B6 already supplied a private batch folder.
        private = selected_chunks is not None or folder.resolve().is_relative_to(data_root() / "temp")
        if not private and (scenes or (folder / "manifest.json").exists() or (folder / "takes").exists()):
            job_dir = folder / "runs" / run_id
        takes_dir = job_dir / "takes"
        takes_dir.mkdir(parents=True, exist_ok=True)
        scopes = runs.scopes(project_id, chunks)
        pinned = runs.pinned(scopes, chunks)

        # Stage 2 & 3: Closed-Loop Self-Healing when VRAM >= 7.2 GiB (engine + Whisper resident together),
        # else sequential safe mode (engine -> Whisper -> engine for retries -> Whisper).
        from .config import check_hardware

        hw_now = check_hardware(min_free_ram_gib=3.0)
        closed_loop = bool(cfg.enable_asr_rerank and hw_now.cuda_available and hw_now.free_vram_gib >= 7.2)

        reranker = PronunciationReranker()
        aligner = ChunkForcedAligner()
        n_cand = max(1, int(cfg.candidates_per_chunk))
        max_takes = max(n_cand, MAX_TAKES_PER_CHUNK) if cfg.enable_asr_rerank else n_cand
        takes_by_chunk: list[list[CandidateTake]] = [[] for _ in chunks]

        speaker_enc = get_speaker_encoder()
        ref_emb_by_id: dict[str, np.ndarray | None] = {}
        for vid_k, p_obj in list(profiles_by_id.items()):
            if p_obj.voice_id in ref_emb_by_id:
                ref_emb_by_id[vid_k] = ref_emb_by_id[p_obj.voice_id]
                continue
            emb_val = None
            if speaker_enc is not None and Path(p_obj.reference_wav).exists():
                try:
                    r_wav, r_sr = sf.read(str(p_obj.reference_wav), dtype="float32")
                    emb_val = speaker_enc.embed(r_wav, int(r_sr))
                except Exception:
                    emb_val = None
            ref_emb_by_id[p_obj.voice_id] = emb_val
            ref_emb_by_id[vid_k] = emb_val
        ref_emb = ref_emb_by_id.get(profile.voice_id)
        if ref_emb is None:
            log("  ⚠ Chưa đo được màu giọng (thiếu checkpoint ECAPA hoặc reference_48k.wav) — chỉ lọc theo phát âm & âm học.")

        cache_dir = _takes_cache_dir() if use_take_cache else None

        def _prof_for(ch: SpeechChunk) -> VoiceProfile:
            return profiles_by_id.get(ch.voice_id or profile.voice_id, profile)

        def _has_timbre_for(ch: SpeechChunk) -> bool:
            return ref_emb_by_id.get(ch.voice_id or profile.voice_id, ref_emb) is not None

        def rank(take):
            return rank_key(take, naturalness_rerank=cfg.naturalness_rerank)

        def _score(ch: SpeechChunk, takes: list[CandidateTake]) -> None:
            unscored = [t for t in takes if rescore_qa or not getattr(t, "_qa_cached", False)]
            if cfg.naturalness_rerank:
                from .qa import score_naturalness
                score_naturalness(takes)
            if not unscored:
                return
            if cfg.enable_asr_rerank and reranker._asr is None:
                reranker.load()
                aligner._asr = reranker._asr
            ch_emb = ref_emb_by_id.get(ch.voice_id or profile.voice_id, ref_emb)
            reranker.score_candidates(
                ch, unscored, use_asr=cfg.enable_asr_rerank, ref_embedding=ch_emb, speaker_encoder=speaker_enc
            )
            if cfg.enable_asr_rerank and ch.normalized.has_english:
                from .qa import check_english_spans
                for t in unscored:
                    check_cancelled(cancel_check)
                    t.english_spans = check_english_spans(t, ch, reranker._asr)
                    for span in t.english_spans:
                        if span.verdict == "suspect":
                            t.qa_notes.append(f"Cần nghe lại tiếng Anh “{span.text}”, máy nghe “{span.heard}”.")
                        elif span.verdict == "unmeasured":
                            t.qa_notes.append(f"Chưa đo được đoạn tiếng Anh “{span.text}”.")
            if use_take_cache and cache_dir is not None:
                for t in unscored:
                    ck = getattr(t, "_cache_key", None)
                    if ck:
                        _save_cached_take(
                            cache_dir,
                            ck,
                            t,
                            qa_scored=True,
                            heard_at=ch.normalized.heard_at,
                            use_asr=cfg.enable_asr_rerank,
                            has_timbre=(ch_emb is not None),
                        )
                    t._qa_cached = True  # type: ignore[attr-defined]

        def _retry_reason(t: CandidateTake) -> str:
            bits = []
            if any(s.verdict == "suspect" for s in t.english_spans):
                bits.append("cần đối chiếu tiếng Anh")
            if t.syllable_errors:
                bits.append(f"{t.syllable_errors:g} âm tiết sai")
            if int(getattr(t, "en_near_miss", 0)) > 0:
                bits.append(f"{t.en_near_miss} từ Tiếng Anh gần âm")
            if t.timbre_similarity is not None and t.timbre_similarity < TIMBRE_WARN:
                bits.append(f"màu giọng {t.timbre_similarity:.2f}")
            return ", ".join(bits) or f"điểm {t.total_score:.1f}"

        unique_profiles = list({p.voice_id: p for p in profiles_by_id.values()}.values())
        engine = _make_engine(cfg, profile, unique_profiles)
        engine_loaded = False

        def _ensure_engine_loaded() -> None:
            nonlocal engine_loaded
            if not engine_loaded:
                engine.load()
                engine_loaded = True
                self.loaded_engine = cfg.engine
                if getattr(engine, "lora_report", None):
                    rep = engine.lora_report
                    log(f"  LoRA: {rep['path']} (nạp {rep['loaded']} tensor, bỏ qua {rep['skipped']})")

        try:
            if closed_loop:
                log(
                    f"3/5 Chế độ Closed-Loop Self-Healing ({cfg.engine} + Whisper song song, VRAM trống {hw_now.free_vram_gib:.1f} GiB)..."
                )
            else:
                log(f"3/5 Đang tổng hợp giọng bằng engine '{cfg.engine}' ({len(chunks)} câu × {n_cand} ứng viên)...")

            try:
                for ch, cands in zip(chunks, takes_by_chunk):
                    if ch.index in pinned:
                        cands.append(pinned[ch.index])
                        continue
                    for k in range(max_takes if closed_loop else n_cand):
                        if k >= n_cand:
                            best = max(cands, key=rank)
                            if not take_needs_retry(best):
                                break
                            log(f"  ↻ [Self-Heal] Câu {ch.index + 1}: {_retry_reason(best)} → thử seed mới #{k + 1}...")
                        checkpoint(cancel_check, progress_event, "generating", ch.index, len(chunks))
                        tk = _synth_take(
                            engine,
                            cfg,
                            ch,
                            _prof_for(ch),
                            k,
                            len(chunks),
                            log,
                            cache_dir=cache_dir,
                            use_cache=use_take_cache,
                            allow_cached_qa=not rescore_qa,
                            has_timbre=_has_timbre_for(ch),
                            ensure_loaded=_ensure_engine_loaded,
                        )
                        if closed_loop:
                            checkpoint(cancel_check, progress_event, "checking", ch.index, len(chunks))
                            _score(ch, [tk])
                        cands.append(tk)
            finally:
                if engine_loaded:
                    self.loaded_engine = None
                    engine.unload()
                    engine_loaded = False

            if not closed_loop:
                if cfg.enable_asr_rerank:
                    log("4/5 Đang kiểm tra phát âm & thanh điệu bằng Whisper-large-v3-turbo...")
                for ch, cands in zip(chunks, takes_by_chunk):
                    checkpoint(cancel_check, progress_event, "checking", ch.index, len(chunks))
                    if ch.index not in pinned:
                        _score(ch, cands)

                retry_idx = [
                    i for i, cands in enumerate(takes_by_chunk) if i not in pinned and take_needs_retry(max(cands, key=rank))
                ]
                if cfg.enable_asr_rerank and retry_idx and max_takes > n_cand:
                    log(
                        f"  ↻ [Self-Heal tuần tự] {len(retry_idx)} câu dưới chuẩn → sinh thêm {max_takes - n_cand} bản/câu "
                        "(VRAM không đủ chạy song song nên luân phiên engine ↔ Whisper)..."
                    )
                    aligner._asr = None
                    reranker.unload()
                    try:
                        for done, i in enumerate(retry_idx):
                            checkpoint(cancel_check, progress_event, "generating", done, len(retry_idx))
                            for k in range(n_cand, max_takes):
                                takes_by_chunk[i].append(
                                    _synth_take(
                                        engine,
                                        cfg,
                                        chunks[i],
                                        _prof_for(chunks[i]),
                                        k,
                                        len(chunks),
                                        log,
                                        cache_dir=cache_dir,
                                        use_cache=use_take_cache,
                                        allow_cached_qa=not rescore_qa,
                                        has_timbre=_has_timbre_for(chunks[i]),
                                        ensure_loaded=_ensure_engine_loaded,
                                    )
                                )
                    finally:
                        if engine_loaded:
                            self.loaded_engine = None
                            engine.unload()
                            engine_loaded = False
                    for done, i in enumerate(retry_idx):
                        checkpoint(cancel_check, progress_event, "checking", done, len(retry_idx))
                        _score(chunks[i], takes_by_chunk[i][n_cand:])

            chunk_results: list[ChunkSynthResult] = []
            take_files: dict[tuple[int, int], str] = {}

            for ch, cands in zip(chunks, takes_by_chunk):
                check_cancelled(cancel_check)
                ranked = sorted(cands, key=rank, reverse=True)
                selected = ranked[0]
                alts = ranked[1:]
                cr = ChunkSynthResult(
                    chunk_index=ch.index,
                    scene_id=ch.scene_id,
                    raw_text=ch.raw_text,
                    normalized_text=ch.normalized.voxcpm_text,
                    intent=ch.intent,
                    pause_after=ch.pause_after,
                    selected=selected,
                    alternatives=alts,
                    voice_id=ch.voice_id,
                    speaker_label=ch.speaker_label,
                    tempo_mul=ch.tempo_mul,
                    gain_db=ch.gain_db,
                    lead_pause_sec=ch.lead_pause_sec,
                    explicit_pause_after=ch.explicit_pause_after,
                    overlap_prev_sec=ch.overlap_prev_sec,
                    cfg_max=ch.cfg_max,
                )
                chunk_results.append(cr)

                sel_path = takes_dir / f"chunk_{ch.index:03d}_best_seed{selected.seed}.wav"
                sf.write(str(sel_path), selected.samples, selected.sample_rate, subtype="PCM_24")
                take_files[(ch.index, 0)] = f"takes/{sel_path.name}"
                for a_idx, alt in enumerate(alts, 1):
                    alt_path = takes_dir / f"chunk_{ch.index:03d}_alt{a_idx}_seed{alt.seed}.wav"
                    sf.write(str(alt_path), alt.samples, alt.sample_rate, subtype="PCM_24")
                    take_files[(ch.index, a_idx)] = f"takes/{alt_path.name}"

            checkpoint(cancel_check, progress_event, "assembling", len(chunks), len(chunks))
            log(f"5/5 Đang ghép nối hơi thở, mastering 48 kHz ({cfg.style_preset}) & căn mốc từng từ...")
            master_wav = job_dir / "voice_48k.wav"
            assembled: AssembledAudio = assemble_and_master(
                chunk_results,
                profile,
                master_wav,
                pause_scale=cfg.pause_scale,
                tempo=cfg.tempo,
                style_preset=cfg.style_preset,
                target_duration_sec=cfg.target_duration_sec,
                scene_target_durations=scene_target_durations,
                level_chunks=cfg.level_chunks,
                master_audio=cfg.master_audio,
                also_mp3=True,
            )

            dur_issues: list[str] = []
            if assembled.duration_fit and assembled.duration_fit.get("status") != "ok":
                df = assembled.duration_fit
                msg_df = (
                    f"Khóa thời lượng cả bài {df['status']}: mục tiêu {df['target']}s, "
                    f"thực đạt {df['achieved']}s (tự nhiên {df['natural']}s, tempo {df['tempo_applied']}x)."
                )
                log(f"  ⚠ {msg_df}")
                dur_issues.append(msg_df)
            for sid_df, sdf in (assembled.scene_duration_fits or {}).items():
                if sdf.get("status") != "ok":
                    msg_sc = (
                        f"Khóa thời lượng cảnh '{sid_df}' {sdf['status']}: mục tiêu {sdf['target']}s, "
                        f"thực đạt {sdf['achieved']}s (tự nhiên {sdf['natural']}s, tempo {sdf['tempo_applied']}x)."
                    )
                    log(f"  ⚠ {msg_sc}")
                    dur_issues.append(msg_sc)
            if dur_issues and cfg.strict_duration:
                raise RuntimeError(" ; ".join(dur_issues))

            words = aligner.align_assembled(
                assembled.wav_path,
                assembled.chunk_spans,
                use_whisper_words=cfg.enable_asr_rerank,
                normalizer=chunker.normalizer,
            )
            al_counts = dict(aligner.last_aligner_counts)
            used_parts = [f"{k}={v}" for k, v in al_counts.items() if v > 0]
            if used_parts:
                log(f"  Bộ căn mốc từ đã chạy: {', '.join(used_parts)}")
        finally:
            aligner._asr = None
            reranker.unload()

        srt_path = export_srt(words, job_dir / "subtitles.srt")

        # Export sample-exact per-scene cut WAVs + relative word timings if `scenes` were supplied (Vidempire ready!)
        scene_outputs: dict[str, dict] = {}
        if scenes:
            scenes_dir = job_dir / "scenes"
            scenes_dir.mkdir(parents=True, exist_ok=True)
            master_samples, master_sr = sf.read(str(assembled.wav_path), dtype="float32")
            if master_samples.ndim > 1:
                master_samples = master_samples.mean(axis=1)
            sc_targets = scene_target_durations or {}
            seen_sids: set[str] = set()
            for sc_item in scenes:
                sid = sc_item[0]
                if sid in seen_sids:
                    continue
                seen_sids.add(sid)
                sc_spans = [sp for sp in assembled.chunk_spans if sp.scene_id == sid]
                if not sc_spans:
                    continue
                cut0 = max(0.0, sc_spans[0].start_sec - 0.04)
                req_sc_dur = float(sc_targets.get(sid) or 0.0)
                sc_df = (assembled.scene_duration_fits or {}).get(sid)
                if req_sc_dur > 0.35 and (not sc_df or sc_df.get("status") == "ok"):
                    cut1 = cut0 + req_sc_dur
                elif req_sc_dur > 0.35 and sc_df and sc_df.get("status") == "underflow":
                    cut1 = min(assembled.duration_sec, cut0 + float(sc_df["achieved"]))
                else:
                    cut1 = min(assembled.duration_sec, sc_spans[-1].end_sec + 0.08)
                s0 = max(0, int(round(cut0 * master_sr)))
                n_want = max(1, int(round((cut1 - cut0) * master_sr)))
                sc_slice = master_samples[s0:min(len(master_samples), s0 + n_want)]
                if len(sc_slice) < n_want:
                    sc_slice = np.pad(sc_slice, (0, n_want - len(sc_slice)))
                sc_wav = scenes_dir / f"{sid}.wav"
                sf.write(str(sc_wav), sc_slice, master_sr, subtype="PCM_16")
                actual_sc_dur = round(len(sc_slice) / master_sr, 3)
                if sc_df is not None:
                    sc_df["achieved"] = actual_sc_dur
                sc_words = [
                    {
                        "text": w.text,
                        "t0": round(max(0.0, w.t0 - cut0), 3),
                        "t1": round(max(0.01, min(actual_sc_dur, w.t1 - cut0)), 3),
                    }
                    for w in words
                    if w.scene_id == sid
                ]
                sc_entry: dict = {
                    "audio": str(sc_wav),
                    "duration": actual_sc_dur,
                    "words": sc_words,
                }
                if sc_df is not None:
                    sc_entry["duration_fit"] = sc_df
                scene_outputs[sid] = sc_entry

        mean_score = round(
            sum(cr.selected.total_score for cr in chunk_results) / max(1, len(chunk_results)), 2
        )
        mean_cer = round(
            sum(cr.selected.cer_score for cr in chunk_results) / max(1, len(chunk_results)), 4
        )
        timbres = [cr.selected.timbre_similarity for cr in chunk_results if cr.selected.timbre_similarity is not None]
        for cr, span in zip(chunk_results, assembled.chunk_spans):
            if span.tempo_applied > TEMPO_WARN:
                cr.selected.needs_review = True
                cr.selected.qa_notes.append(f"Nghe lại bản ghép ở tốc độ {span.tempo_applied:g}×.")
        needs_review = [cr.chunk_index for cr in chunk_results if take_needs_review(cr.selected)]
        if needs_review:
            log(f"  ⚠ {len(needs_review)} câu cần nghe đối chiếu: {[i + 1 for i in needs_review]} — nghe lại trong review.html.")

        review_html = job_dir / "review.html"
        _write_review_html(
            review_html,
            title=f"ViVoice Studio · {profile.display_name} ({cfg.engine})",
            engine=cfg.engine,
            profile=profile,
            wav_rel=assembled.wav_path.name,
            mp3_rel=assembled.mp3_path.name if assembled.mp3_path else None,
            duration_sec=assembled.duration_sec,
            chunk_results=chunk_results,
            take_files=take_files,
            license_note=rights_note,
        )

        mode_counts: dict[str, int] = {}
        for cr in chunk_results:
            m_key = _canonical_mode_name(cr.selected.mode_used)
            mode_counts[m_key] = mode_counts.get(m_key, 0) + 1

        manifest_data = {
            "engine": cfg.engine,
            "modes": mode_counts,
            "voice_profile": {
                "voice_id": profile.voice_id,
                "display_name": profile.display_name,
                "prompt_wav": profile.prompt_wav,
                "prompt_text": profile.prompt_text,
                "reference_duration_sec": profile.reference_duration_sec,
                "prompt_bank_styles": sorted(((profile.extra or {}).get("prompt_bank") or {}).keys()),
                "lora_path": profile.lora_path,
                "lora_report": getattr(engine, "lora_report", None),
                "license_warning": rights_note,
                "prompt_text_review": bool((profile.extra or {}).get("prompt_text_review")),
            },
            "config": asdict(cfg),
            "audio": {
                "wav": str(assembled.wav_path),
                "mp3": str(assembled.mp3_path) if assembled.mp3_path else None,
                "srt": str(srt_path),
                "sample_rate": assembled.sample_rate,
                "duration_sec": assembled.duration_sec,
                "peak": assembled.peak,
                "clipped_samples": assembled.clipped_samples,
                "mastered": assembled.mastered,
                "duration_fit": assembled.duration_fit,
            },
            "qa_summary": {
                "chunks": len(chunk_results),
                "mean_score": mean_score,
                "mean_cer": mean_cer,
                "total_syllable_errors": round(sum(cr.selected.syllable_errors for cr in chunk_results), 3),
                "total_en_near_miss": sum(int(getattr(cr.selected, "en_near_miss", 0)) for cr in chunk_results),
                "modes": mode_counts,
                "aligner": dict(aligner.last_aligner_counts),
                "timbre_metric": "ecapa-voxceleb cosine vs reference_48k.wav" if ref_emb is not None else None,
                "timbre_warn_below": TIMBRE_WARN,
                "min_timbre_similarity": min(timbres) if timbres else None,
                "mean_timbre_similarity": round(sum(timbres) / len(timbres), 4) if timbres else None,
                "needs_review_chunks": needs_review,
                "note": "ASR scores filter misread candidates only; human listening review is authoritative.",
            },
            "chunks": [
                {
                    "index": cr.chunk_index,
                    "other_takes": len(cr.alternatives),
                    "scene_id": cr.scene_id,
                    "raw_text": cr.raw_text,
                    "normalized_text": cr.normalized_text,
                    "intent": cr.intent,
                    "pause_after": cr.pause_after,
                    "aligner": (
                        aligner.last_chunk_aligners[cr.chunk_index]
                        if cr.chunk_index < len(aligner.last_chunk_aligners)
                        else None
                    ),
                    "selected": {
                        "cache_key": getattr(cr.selected, "_cache_key", None),
                        "seed": cr.selected.seed,
                        "cfg_value": cr.selected.cfg_value,
                        "duration_sec": cr.selected.duration_sec,
                        "generation_sec": cr.selected.generation_sec,
                        "mode_used": cr.selected.mode_used,
                        "asr_text": cr.selected.asr_text,
                        **qa_details(cr.selected),
                        "cer_score": cr.selected.cer_score,
                        "syllable_errors": cr.selected.syllable_errors,
                        "en_near_miss": int(getattr(cr.selected, "en_near_miss", 0)),
                        "timbre_similarity": cr.selected.timbre_similarity,
                        "total_score": cr.selected.total_score,
                        "naturalness": cr.selected.naturalness,
                        "qa_notes": cr.selected.qa_notes,
                        "file": take_files.get((cr.chunk_index, 0)),
                    },
                }
                for cr in chunk_results
            ],
            "words": [asdict(w) for w in words],
            "chunk_spans": [asdict(sp) for sp in assembled.chunk_spans],
            "scenes": scene_outputs,
        }
        review = build_review(manifest_data)
        (job_dir / "review.json").write_bytes(runs.payload(review))
        manifest_path = job_dir / "manifest.json"
        manifest_data.update(run_id=run_id, review_html=str(review_html))
        if project_id:
            manifest_data.update(kind="project", project_slug=project_id)
        runs.require_files([assembled.wav_path, review_html, srt_path,
                            *([assembled.mp3_path] if assembled.mp3_path else []),
                            *(Path(scene["audio"]) for scene in scene_outputs.values()),
                            *(job_dir / ref for ref in take_files.values())])
        check_cancelled(cancel_check)
        runs.finish(folder, job_dir, manifest_data, chunk_results, take_files, scopes, needs_review,
                    private=private, cancel_check=cancel_check)
        release_gpu_memory()

        return StudioJobResult(
            job_dir=job_dir,
            engine=cfg.engine,
            voice_id=profile.voice_id,
            voice_name=profile.display_name,
            wav_path=assembled.wav_path,
            mp3_path=assembled.mp3_path,
            srt_path=srt_path,
            manifest_path=manifest_path,
            review_html_path=review_html,
            duration_sec=assembled.duration_sec,
            mean_score=mean_score,
            mean_cer=mean_cer,
            words=words,
            chunk_results=chunk_results,
            scene_outputs=scene_outputs,
            license_warning=rights_note,
            needs_review=needs_review,
            review=review,
        )

    def synthesize_project(
        self,
        project_json_path: str | Path,
        *,
        voice: str | Path = "empire-nam",
        config: SynthesisConfig | None = None,
        out_dir: Path | None = None,
        progress_cb: Callable[[str], None] | None = None,
        terms: TermSet | None = None,
    ) -> StudioJobResult:
        """Read `scenes[].narration` directly from a `Vidempire` project.json and render all voice assets."""
        pj = Path(project_json_path).resolve()
        data = json.loads(pj.read_text(encoding="utf-8"))
        scenes_raw = data.get("scenes") or []
        pairs: list[tuple[str, str, str | None]] = []
        sc_targets: dict[str, float] = {}
        for idx, sc in enumerate(scenes_raw):
            sid = str(sc.get("id") or f"s{idx + 1}")
            nar = str(sc.get("narration") or "").strip()
            sc_voice = str(sc.get("voice")).strip() if sc.get("voice") else None
            raw_td = sc.get("target_duration")
            if raw_td is not None:
                try:
                    td_val = float(raw_td)
                    if td_val > 0.35:
                        sc_targets[sid] = td_val
                except (TypeError, ValueError):
                    pass
            if nar:
                pairs.append((sid, nar, sc_voice))
        if not pairs:
            raise ValueError(f"Không tìm thấy scenes[].narration trong {pj}")
        slug = pj.parent.name
        return self.synthesize(
            voice=voice,
            scenes=pairs,
            scene_target_durations=sc_targets or None,
            config=config,
            out_dir=out_dir,
            project_id=slug,
            job_name=f"project-{slug}",
            project=slug,
            terms=terms,
            progress_cb=progress_cb,
        )

    def run_ab_suite(
        self,
        *,
        voice: str | Path,
        test_cases: list[tuple[str, str, str]],
        candidates_per_chunk: int = 2,
        out_dir: Path | None = None,
        progress_cb: Callable[[str], None] | None = None,
    ) -> Path:
        """Run a side-by-side benchmark across VoxCPM2-VN-Studio & VieNeu-TTS v3 Turbo and emit `index.html`.

        `test_cases`: list of `(case_id, label, script_text)`.
        """
        log = progress_cb or (lambda msg: None)
        suite_dir = Path(out_dir) if out_dir else (OUTPUTS_DIR / f"ab-suite-{time.strftime('%Y%m%d-%H%M%S')}")
        suite_dir.mkdir(parents=True, exist_ok=True)
        profile = resolve_or_enroll_voice(voice)

        records: list[dict] = []
        for cid, label, script in test_cases:
            entry: dict = {"id": cid, "label": label, "script": script, "runs": {}}
            for eng in ("voxcpm2", "vieneu"):
                log(f"=== A/B [{cid}] · Engine: {eng} ===")
                cfg = SynthesisConfig(
                    engine=eng,  # type: ignore[arg-type]
                    candidates_per_chunk=candidates_per_chunk,
                    enable_asr_rerank=True,
                )
                sub_dir = suite_dir / f"{cid}_{eng}"
                res = self.synthesize(
                    voice=profile.voice_id,
                    text=script,
                    config=cfg,
                    out_dir=sub_dir,
                    job_name=f"{cid}_{eng}",
                    progress_cb=log,
                )
                entry["runs"][eng] = {
                    "wav": f"{cid}_{eng}/{res.wav_path.name}",
                    "mp3": f"{cid}_{eng}/{res.mp3_path.name}" if res.mp3_path else f"{cid}_{eng}/{res.wav_path.name}",
                    "review": f"{cid}_{eng}/review.html",
                    "duration": res.duration_sec,
                    "mean_score": res.mean_score,
                    "mean_cer": res.mean_cer,
                    "chunks": [
                        {
                            "raw": cr.raw_text,
                            "norm": cr.normalized_text,
                            "asr": cr.selected.asr_text,
                            "mode": cr.selected.mode_used,
                            "cer": cr.selected.cer_score,
                            "notes": cr.selected.qa_notes,
                        }
                        for cr in res.chunk_results
                    ],
                }
            records.append(entry)

        (suite_dir / "ab_results.json").write_text(
            json.dumps({"voice": asdict(profile), "cases": records}, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

        # Copy reference audio into suite_dir for direct ear-to-ear timbre comparison
        ref_copy = suite_dir / "reference_prompt.wav"
        if Path(profile.prompt_wav).exists():
            ref_copy.write_bytes(Path(profile.prompt_wav).read_bytes())

        e = html.escape
        cards: list[str] = []
        for rec in records:
            cols: list[str] = []
            for eng, eng_title in (
                ("voxcpm2", "VoxCPM2-VN-Studio (2B Tokenizer-Free + Auto Bilingual)"),
                ("vieneu", "VieNeu-TTS v3 Turbo (10,000h Native Vi-En + sea-g2p)"),
            ):
                r = rec["runs"][eng]
                chunk_notes = "".join(
                    f'<li><code>{e(c["mode"])}</code> CER={c["cer"]:.3f} · ASR: <i>{e(c["asr"])}</i>'
                    + (f' <b style="color:#b45309">[{e("; ".join(c["notes"]))}]</b>' if c["notes"] else "")
                    + "</li>"
                    for c in r["chunks"]
                )
                cols.append(
                    f"""
                    <div class="col">
                      <h3>{e(eng_title)}</h3>
                      <p class="stat">Thời lượng: <b>{r['duration']:.2f}s</b> · CER trung bình: <b>{r['mean_cer']:.4f}</b> · <a href="{e(r['review'])}">Xem từng câu & take dự phòng →</a></p>
                      <audio controls src="{e(r['mp3'])}"></audio>
                      <p style="font-size:12.5px;margin-top:6px"><a href="{e(r['wav'])}" download>Tải WAV 48kHz 24-bit</a></p>
                      <ul class="notes">{chunk_notes}</ul>
                    </div>
                    """
                )
            cards.append(
                f"""
                <section class="case">
                  <h2>{e(rec['label'])}</h2>
                  <blockquote class="script">{e(rec['script'])}</blockquote>
                  <div class="grid">{''.join(cols)}</div>
                </section>
                """
            )

        index_html = suite_dir / "index.html"
        index_html.write_text(
            f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bảng Đấu A/B Voice Tiếng Việt — ViVoice Studio</title>
<style>
  body {{ font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; max-width: 1180px; margin: 24px auto; padding: 0 16px; background: #f1f5f9; color: #0f172a; }}
  .header {{ background: #fff; padding: 20px 24px; border-radius: 14px; border: 1px solid #cbd5e1; margin-bottom: 20px; }}
  .case {{ background: #fff; padding: 20px 24px; border-radius: 14px; border: 1px solid #cbd5e1; margin-bottom: 20px; }}
  .script {{ background: #f8fafc; border-left: 4px solid #3b82f6; margin: 10px 0 16px; padding: 10px 14px; font-size: 15px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(440px, 1fr)); gap: 16px; }}
  .col {{ background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; }}
  h1 {{ margin: 0 0 8px; font-size: 24px; }}
  h2 {{ margin: 0 0 6px; font-size: 19px; color: #1e3a8a; }}
  h3 {{ margin: 0 0 6px; font-size: 15.5px; }}
  audio {{ width: 100%; height: 40px; margin-top: 6px; }}
  .stat {{ font-size: 13px; color: #475569; margin: 4px 0; }}
  .notes {{ font-size: 12.5px; color: #334155; padding-left: 18px; margin: 10px 0 0; }}
  .notes li {{ margin-bottom: 4px; }}
  code {{ background: #e2e8f0; padding: 1px 5px; border-radius: 4px; font-size: 12px; }}
</style>
</head>
<body>
  <div class="header">
    <h1>Bảng Đấu A/B Voice Cloning Tiếng Việt (48 kHz Studio)</h1>
    <p>Giọng mẫu đang clone: <b>{e(profile.display_name)}</b> (<code>{e(profile.voice_id)}</code>) — Transcript mẫu: <i>"{e(profile.prompt_text)}"</i></p>
    <p><b>Nghe giọng gốc đối chiếu ({profile.prompt_duration_sec}s):</b></p>
    <audio controls src="reference_prompt.wav"></audio>
    <p class="stat" style="margin-top:10px">Quy tắc duyệt: Kiểm tra độ chuẩn 6 thanh điệu & phụ âm cuối tiếng Việt trước (Bài 1 & 2), sau đó kiểm tra giữ màu giọng khi chuyển sang Tiếng Anh (Bài 3). Số đo CER chỉ hỗ trợ lọc lỗi chữ, tai nghe thực tế quyết định.</p>
  </div>
  {''.join(cards)}
</body>
</html>
""",
            encoding="utf-8",
        )
        return index_html
