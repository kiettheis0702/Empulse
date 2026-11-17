"""Offline GPU Auto-Subtitle & Word-Level Forced Aligner (`edit_studio/subtitles_asr.py`).

Uses the local `whisper-large-v3-turbo` checkpoint (`D:\\AI\\OmniVoice\\models\\whisper-large-v3-turbo`)
via `D:\\AI\\VoiceStudio\\.venv\\Scripts\\python.exe` (100% free, offline, CUDA float16, zero C: drive bloat).
Supports:
- Raw video/audio -> word-level `.words.json` (cached by file fingerprint) + `.srt` + `CaptionCue` list
- Optional `script_text` spelling-anchor alignment (keeps exact user spelling/proper nouns while locking onto Whisper word timestamps)
"""
from __future__ import annotations

import difflib
import hashlib
import json
import os
import re
import subprocess
import unicodedata
from pathlib import Path

from .catalog import ROOT
from .timeline import CaptionCue, WordSpan, ffmpeg_bin

VOICE_STUDIO_PY = Path(os.environ.get("VOICE_STUDIO_PYTHON", r"D:\AI\VoiceStudio\.venv\Scripts\python.exe"))
LOCAL_WHISPER_DIR = Path(os.environ.get("WHISPER_MODEL_DIR", r"D:\AI\OmniVoice\models\whisper-large-v3-turbo"))
STUDIO_TEMP_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio")) / "temp"
ASR_CACHE_DIR = ROOT / "work" / "_asr-cache"

_CLEAN_WORD = re.compile(r"[^\wÀ-ỹ]+", re.UNICODE)


def have_local_whisper() -> bool:
    return VOICE_STUDIO_PY.is_file() and (
        (LOCAL_WHISPER_DIR / "model.safetensors").is_file() or LOCAL_WHISPER_DIR.is_dir()
    )


def _fingerprint(path: Path) -> str:
    st = path.stat()
    h = hashlib.sha1(f"{path.resolve()}|{st.st_size}|{int(st.st_mtime)}".encode("utf-8"))
    return h.hexdigest()[:16]


def _norm_tok(s: str) -> str:
    return _CLEAN_WORD.sub("", unicodedata.normalize("NFC", s).lower())


def align_script_to_asr_words(script_text: str, asr_words: list[WordSpan], total_duration: float) -> list[WordSpan]:
    """Keep exact spelling/punctuation from `script_text` while anchoring onto `asr_words` timestamps."""
    tokens = [t for t in script_text.strip().split() if t.strip()]
    if not tokens:
        return asr_words
    if not asr_words:
        weights = [len(t) + 1 for t in tokens]
        tot = float(sum(weights)) or 1.0
        cur = 0.0
        out: list[WordSpan] = []
        for tok, w in zip(tokens, weights):
            dt = total_duration * (w / tot)
            out.append(WordSpan(text=tok, t0=round(cur, 3), t1=round(min(total_duration, cur + dt), 3)))
            cur += dt
        return out

    s_norm = [_norm_tok(t) for t in tokens]
    a_norm = [_norm_tok(w.text) for w in asr_words]
    matcher = difflib.SequenceMatcher(a=s_norm, b=a_norm, autojunk=False)
    assigned: list[tuple[float, float] | None] = [None] * len(tokens)
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for off in range(i2 - i1):
                aw = asr_words[j1 + off]
                assigned[i1 + off] = (aw.t0, max(aw.t0 + 0.02, aw.t1))

    end_bound = max(total_duration, asr_words[-1].t1)
    result: list[WordSpan] = []
    k = 0
    n = len(tokens)
    while k < n:
        if assigned[k] is not None:
            t0, t1 = assigned[k]  # type: ignore[misc]
            result.append(WordSpan(text=tokens[k], t0=round(t0, 3), t1=round(t1, 3)))
            k += 1
            continue
        g0 = k
        while k < n and assigned[k] is None:
            k += 1
        prev_t = result[-1].t1 if result else (asr_words[0].t0 if asr_words else 0.0)
        next_t = assigned[k][0] if (k < n and assigned[k] is not None) else end_bound
        next_t = max(prev_t + 0.02, next_t)
        gap_toks = tokens[g0:k]
        weights = [len(t) + 1 for t in gap_toks]
        tot = float(sum(weights)) or 1.0
        cur = prev_t
        for tok, w in zip(gap_toks, weights):
            dt = (next_t - prev_t) * (w / tot)
            result.append(WordSpan(text=tok, t0=round(cur, 3), t1=round(min(end_bound, cur + dt), 3)))
            cur += dt
    return result


def group_words_into_cues(words: list[WordSpan], *, max_chars: int = 28, max_gap: float = 0.62) -> list[CaptionCue]:
    """Group word-level spans into short, punchy TikTok safe-zone caption cues."""
    cues: list[CaptionCue] = []
    buf: list[WordSpan] = []
    for w in words:
        cand_len = sum(len(x.text) for x in buf) + len(buf) + len(w.text)
        gap = (w.t0 - buf[-1].t1) if buf else 0.0
        punct_break = bool(buf) and buf[-1].text.endswith((".", "!", "?", "…", ":", ";")) and len(buf) >= 2
        if buf and (cand_len > max_chars or gap > max_gap or punct_break):
            cues.append(CaptionCue(t0=buf[0].t0, t1=max(buf[0].t0 + 0.08, buf[-1].t1), words=list(buf)))
            buf = []
        buf.append(w)
    if buf:
        cues.append(CaptionCue(t0=buf[0].t0, t1=max(buf[0].t0 + 0.08, buf[-1].t1), words=list(buf)))
    # Add natural 120ms tail hold without overlapping the next cue
    for i, c in enumerate(cues):
        nxt_t0 = cues[i + 1].t0 if i + 1 < len(cues) else (c.t1 + 0.12)
        c.t1 = round(min(c.t1 + 0.12, max(c.t0 + 0.06, nxt_t0 - 0.02)), 3)
    return cues


def _fmt_srt_ts(sec: float) -> str:
    ms_all = max(0, int(round(sec * 1000)))
    hh, rem = divmod(ms_all, 3_600_000)
    mm, rem = divmod(rem, 60_000)
    ss, ms = divmod(rem, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def write_srt_from_cues(cues: list[CaptionCue], out_srt: Path) -> Path:
    out_srt.parent.mkdir(parents=True, exist_ok=True)
    blocks: list[str] = []
    for idx, c in enumerate(cues, 1):
        blocks.append(f"{idx}\n{_fmt_srt_ts(c.t0)} --> {_fmt_srt_ts(max(c.t0 + 0.05, c.t1))}\n{c.text}\n")
    out_srt.write_text("\n".join(blocks), encoding="utf-8")
    return out_srt


_WORKER_CODE = r"""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.argv[1])))
from voice_studio.config import bootstrap_env, release_gpu_memory, resolve_whisper_path
bootstrap_env()
import soundfile as sf
import torch
from transformers import pipeline

wav_file = sys.argv[2]
lang = sys.argv[3]
out_json = sys.argv[4]

samples, sr = sf.read(wav_file, dtype="float32")
if samples.ndim > 1:
    samples = samples.mean(axis=1)

device = "cuda:0" if torch.cuda.is_available() else "cpu"
dtype = torch.float16 if device.startswith("cuda") else torch.float32
asr = pipeline(
    "automatic-speech-recognition",
    model=resolve_whisper_path(),
    dtype=dtype,
    device=device,
    chunk_length_s=25,
    stride_length_s=(4, 2),
)
gen_kw = {"task": "transcribe"}
if lang and lang != "auto":
    gen_kw["language"] = lang
res = asr({"array": samples, "sampling_rate": sr}, batch_size=1, return_timestamps="word", generate_kwargs=gen_kw)
words = []
for ch in res.get("chunks") or []:
    txt = str(ch.get("text", "")).strip()
    ts = ch.get("timestamp") or (None, None)
    if txt and ts[0] is not None:
        t0 = round(float(ts[0]), 3)
        t1 = round(float(ts[1]) if ts[1] is not None else t0 + 0.20, 3)
        words.append({"text": txt, "t0": t0, "t1": max(t0 + 0.02, t1)})
Path(out_json).write_text(json.dumps({"text": res.get("text", "").strip(), "words": words}, ensure_ascii=False, indent=2), encoding="utf-8")
del asr
release_gpu_memory()
"""


def transcribe_media_words(media_path: Path, *, language: str = "vi", force: bool = False) -> list[WordSpan]:
    """Extract word-level timestamps from any video/audio file using local GPU `whisper-large-v3-turbo`."""
    media_path = Path(media_path).resolve()
    if not media_path.is_file():
        raise FileNotFoundError(f"Không tìm thấy file media: {media_path}")
    ASR_CACHE_DIR.mkdir(parents=True, exist_ok=True)
    fp = _fingerprint(media_path)
    cache_file = ASR_CACHE_DIR / f"{media_path.stem[:24]}-{fp}-{language}.words.json"
    if cache_file.is_file() and not force:
        raw = json.loads(cache_file.read_text(encoding="utf-8"))
        return [WordSpan(text=w["text"], t0=float(w["t0"]), t1=float(w["t1"])) for w in raw.get("words", [])]

    if not have_local_whisper():
        raise RuntimeError(
            "Không tìm thấy môi trường Whisper GPU cục bộ tại D:\\AI\\VoiceStudio\\.venv "
            "(hoặc truyền sẵn --srt file.srt)."
        )

    tmp_dir = STUDIO_TEMP_ROOT if STUDIO_TEMP_ROOT.parent.exists() else ASR_CACHE_DIR
    tmp_dir.mkdir(parents=True, exist_ok=True)
    wav_16k = tmp_dir / f"asr_{fp}.wav"
    try:
        subprocess.run([
            ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
            "-i", str(media_path), "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(wav_16k),
        ], check=True)
        proc = subprocess.run(
            [str(VOICE_STUDIO_PY), "-c", _WORKER_CODE, str(ROOT), str(wav_16k), language, str(cache_file)],
            capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        if proc.returncode != 0:
            raise RuntimeError(f"Whisper GPU lỗi ({proc.returncode}): {proc.stderr.strip()[:500]}")
    finally:
        wav_16k.unlink(missing_ok=True)

    raw = json.loads(cache_file.read_text(encoding="utf-8"))
    return [WordSpan(text=w["text"], t0=float(w["t0"]), t1=float(w["t1"])) for w in raw.get("words", [])]


def generate_subtitles_for_media(
    media_path: Path,
    *,
    out_srt: Path | None = None,
    language: str = "vi",
    script_text: str | None = None,
    caption_style: str = "tiktok-pop",
    total_duration: float = 0.0,
    force: bool = False,
) -> tuple[list[CaptionCue], Path]:
    """End-to-end auto-subtitle generator: Video/Audio -> Word-Level ASR -> Optional Script Alignment -> `.srt` + `CaptionCue`s."""
    words = transcribe_media_words(media_path, language=language, force=force)
    if script_text and script_text.strip():
        dur = total_duration or (words[-1].t1 if words else 1.0)
        words = align_script_to_asr_words(script_text, words, dur)
    max_ch = 20 if caption_style == "hormozi" else 28
    cues = group_words_into_cues(words, max_chars=max_ch)
    srt_dest = Path(out_srt).resolve() if out_srt else media_path.with_suffix(".srt")
    write_srt_from_cues(cues, srt_dest)
    return cues, srt_dest
