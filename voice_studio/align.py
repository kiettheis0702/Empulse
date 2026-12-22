"""Stage 5: Neural MMS-FA CTC Forced Alignment (±20 ms) & Multi-Speaker SRT / gen-video Exporter.

Primary word-boundary engine:
- Meta `MMS_FA` CTC Viterbi Forced Aligner (`torchaudio.pipelines.MMS_FA`, 20 ms frame resolution)
  cached on `D:\\AI\\VoiceStudio\\models\\torch_hub`.
- Expands numbers, STEM units, abbreviations, and `<math>` expressions (`343` -> `["ba", "trăm", "bốn", "mươi", "ba"]`,
  `m/s` -> `["mét", "trên", "giây"]`, `THPT` -> `["trung", "học", "phổ", "thông"]`) into spoken Vietnamese syllables,
  romanizes onto MMS character labels, runs exact CTC Viterbi frame alignment, and projects `[t0, t1]` back onto
  each `script_token` with zero cumulative drift and `len(words) == len(tokens)`.
- Falls back gracefully to Whisper cross-attention word timestamps or syllable-weighted monotonic interpolation
  whenever neural CTC is disabled (`--no-asr`) or an audio window is degenerate.
"""
from __future__ import annotations

import difflib
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
import soundfile as sf

from .config import MMS_TORCH_HUB_DIR, check_hardware, release_gpu_memory, resolve_whisper_path
from .mastering import ChunkSpanTiming
from .normalizer import RE_SPEAKER_PREFIX, VietnameseTextNormalizer

_WORD_CLEAN = re.compile(r"[^\wÀ-ỹ]+", re.UNICODE)
_MMS_ALLOWED = re.compile(r"[^a-z']+")
_ALIGN_NORM_SINGLETON: VietnameseTextNormalizer | None = None
_MMS_BUNDLE_SINGLETON: tuple[Any, Any, Any, int, str] | None = None
_MMS_LOAD_FAILED: bool = False


def _get_align_normalizer() -> VietnameseTextNormalizer:
    global _ALIGN_NORM_SINGLETON
    if _ALIGN_NORM_SINGLETON is None:
        _ALIGN_NORM_SINGLETON = VietnameseTextNormalizer()
    return _ALIGN_NORM_SINGLETON


@dataclass
class AlignedWord:
    text: str
    t0: float
    t1: float
    scene_id: str | None = None
    speaker: str | None = None


def _clean_tok(tok: str) -> str:
    return _WORD_CLEAN.sub("", unicodedata.normalize("NFC", tok).lower())


def _romanize_for_mms(word: str) -> str:
    """Project a Vietnamese/English spoken syllable onto MMS_FA's 28-letter ASCII vocabulary."""
    s = word.replace("đ", "d").replace("Đ", "d")
    s = unicodedata.normalize("NFKD", s)
    s = "".join(ch for ch in s if not unicodedata.combining(ch)).lower()
    return _MMS_ALLOWED.sub("", s).strip("'")


def mms_aligner_status() -> str:
    """Report MMS_FA CTC Forced Aligner availability without forcing a model load."""
    if _MMS_BUNDLE_SINGLETON is not None:
        return f"mms-fa-ctc (loaded on {_MMS_BUNDLE_SINGLETON[4]}, ±20ms)"
    ckpt = MMS_TORCH_HUB_DIR / "checkpoints" / "model.pt"
    try:
        import torchaudio  # noqa: F401
    except Exception as exc:
        return f"unavailable ({exc})"
    if ckpt.exists():
        return "mms-fa-ctc (cached on D:, ±20ms)"
    return "whisper-word-fallback (mms-fa checkpoint not downloaded)"


def get_mms_aligner(device: str = "cpu") -> tuple[Any, Any, Any, int, str] | None:
    """Lazily load & cache `torchaudio.pipelines.MMS_FA` from `D:\\AI\\VoiceStudio\\models\\torch_hub`."""
    global _MMS_BUNDLE_SINGLETON, _MMS_LOAD_FAILED
    if _MMS_BUNDLE_SINGLETON is not None:
        return _MMS_BUNDLE_SINGLETON
    if _MMS_LOAD_FAILED:
        return None
    ckpt = MMS_TORCH_HUB_DIR / "checkpoints" / "model.pt"
    if not ckpt.exists():
        return None
    try:
        import torch
        import torchaudio

        prev_hub_dir = torch.hub.get_dir()
        MMS_TORCH_HUB_DIR.mkdir(parents=True, exist_ok=True)
        torch.hub.set_dir(str(MMS_TORCH_HUB_DIR))
        try:
            bundle = torchaudio.pipelines.MMS_FA
            model = bundle.get_model(with_star=False).to(device)
            model.eval()
            tokenizer = bundle.get_tokenizer()
            aligner = bundle.get_aligner()
            sr = int(bundle.sample_rate)
        finally:
            torch.hub.set_dir(prev_hub_dir)
        _MMS_BUNDLE_SINGLETON = (model, tokenizer, aligner, sr, device)
        return _MMS_BUNDLE_SINGLETON
    except Exception:
        _MMS_LOAD_FAILED = True
        return None


def _spoken_subwords_for_token(tok: str) -> list[str]:
    """Expand a single script token (e.g. '50m²', '2026.', 'THPT') into clean spoken subwords."""
    cleaned_raw = _clean_tok(tok)
    if not cleaned_raw:
        return [""]
    bare_tok = tok.strip(".,!?;:…\"'()“”")
    if bare_tok.isalpha() and not (bare_tok.isupper() and len(bare_tok) >= 2):
        return [cleaned_raw]
    try:
        expanded = _get_align_normalizer().normalize(tok, auto_en=False).voxcpm_text
        subs = [_clean_tok(x) for x in expanded.split() if _clean_tok(x)]
        return subs or [cleaned_raw]
    except Exception:
        return [cleaned_raw]


def _script_subwords(tokens: list[str], normalizer: VietnameseTextNormalizer | None,
                     source: str | None, voice_id: str | None) -> list[list[str]]:
    # Match before stripping markup, so an explicit English span stays protected.
    result = [_spoken_subwords_for_token(t) for t in tokens]
    if not normalizer or not normalizer.terms:
        return result
    raw = unicodedata.normalize("NFC", source or " ".join(tokens))
    for start, term in normalizer.term_matches(raw, voice_id):
        prefix = re.sub(r"</?(?:en|math)>|\[[^\]]+\]", "", raw[:start], flags=re.I)
        first = len(prefix.split()) - int(bool(prefix) and not prefix[-1].isspace())
        size = len(term.write.split())
        spoken = re.findall(r"\w+", term.say.lower())
        # Keep one timestamp per original word even when the reading is shorter.
        for k in range(size):
            if first + k < len(result):
                result[first + k] = spoken[k * len(spoken) // size:(k + 1) * len(spoken) // size] or [""]
    return result


def _expand_asr_words_to_syllables(asr_words: list[tuple[str, float, float]]) -> list[tuple[str, float, float]]:
    """If Whisper wrote digits/units ('50m²' or '2026') in a single chunk word, split its time across spoken syllables."""
    out: list[tuple[str, float, float]] = []
    for raw_w, w0, w1 in asr_words:
        subs = _spoken_subwords_for_token(raw_w)
        if len(subs) <= 1:
            out.append((subs[0] if subs else _clean_tok(raw_w), w0, w1))
        else:
            dur = max(0.01, w1 - w0)
            step = dur / len(subs)
            for idx, sw in enumerate(subs):
                out.append((sw, w0 + idx * step, w0 + (idx + 1) * step))
    return out


def align_tokens_in_window(
    script_tokens: list[str],
    asr_words: list[tuple[str, float, float]],
    win_start: float,
    win_end: float,
    *,
    normalizer: VietnameseTextNormalizer | None = None,
    source: str | None = None,
    voice_id: str | None = None,
) -> list[AlignedWord]:
    """Monotonically map ASR word timestamps onto exact script whitespace tokens within [win_start, win_end]."""
    if not script_tokens:
        return []
    win_dur = max(0.02, win_end - win_start)
    subwords_per_tok = _script_subwords(script_tokens, normalizer, source, voice_id)
    syl_weights = [max(1, sum(max(2, len(sw)) for sw in subs)) for subs in subwords_per_tok]

    if not asr_words:
        total_w = float(sum(syl_weights))
        t = win_start
        out: list[AlignedWord] = []
        for tok, w in zip(script_tokens, syl_weights):
            dt = win_dur * w / total_w
            out.append(AlignedWord(tok, round(t, 3), round(min(win_end, t + dt), 3)))
            t += dt
        return out

    flat_script: list[str] = []
    flat_parent: list[int] = []
    for p_idx, subs in enumerate(subwords_per_tok):
        for sw in subs:
            flat_script.append(sw)
            flat_parent.append(p_idx)

    exp_asr = _expand_asr_words_to_syllables(asr_words)
    a_norm = [w[0] for w in exp_asr]

    matcher = difflib.SequenceMatcher(a=flat_script, b=a_norm, autojunk=False)
    parent_spans: list[list[tuple[float, float]]] = [[] for _ in script_tokens]

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for offset in range(i2 - i1):
                p_idx = flat_parent[i1 + offset]
                _, w0, w1 = exp_asr[j1 + offset]
                t0 = max(win_start, min(win_end, w0))
                t1 = max(t0 + 0.01, min(win_end, w1))
                parent_spans[p_idx].append((t0, t1))

    assigned: list[tuple[float, float] | None] = [
        (min(sp[0] for sp in spans), max(sp[1] for sp in spans)) if spans else None
        for spans in parent_spans
    ]
    return _finalize_assigned_spans(script_tokens, syl_weights, assigned, win_start, win_end)


def _finalize_assigned_spans(
    script_tokens: list[str],
    syl_weights: list[int],
    assigned: list[tuple[float, float] | None],
    win_start: float,
    win_end: float,
) -> list[AlignedWord]:
    """Interpolate any unmatched tokens monotonically weighted by spoken syllable length."""
    result: list[AlignedWord] = []
    n = len(script_tokens)
    k = 0
    while k < n:
        if assigned[k] is not None:
            t0, t1 = assigned[k]  # type: ignore[misc]
            if result and t0 < result[-1].t1:
                t0 = result[-1].t1
            t1 = max(t0 + 0.01, min(win_end, t1))
            result.append(AlignedWord(script_tokens[k], round(t0, 3), round(t1, 3)))
            k += 1
            continue
        gap_start = k
        while k < n and assigned[k] is None:
            k += 1
        prev_t = result[-1].t1 if result else win_start
        next_t = assigned[k][0] if k < n and assigned[k] is not None else win_end
        if next_t < prev_t:
            next_t = prev_t
        gap_toks = script_tokens[gap_start:k]
        gap_w = syl_weights[gap_start:k]
        total_w = float(sum(gap_w))
        cur = prev_t
        for tok, w in zip(gap_toks, gap_w):
            dt = (next_t - prev_t) * w / total_w
            result.append(AlignedWord(tok, round(cur, 3), round(min(win_end, cur + dt), 3)))
            cur += dt
    return result


def ctc_align_tokens_in_window(
    clip_samples: np.ndarray,
    sr: int,
    script_tokens: list[str],
    win_start: float,
    win_end: float,
    *,
    normalizer: VietnameseTextNormalizer | None = None,
    source: str | None = None,
    voice_id: str | None = None,
) -> list[AlignedWord] | None:
    """True neural CTC Viterbi Forced Alignment (±20 ms frames) via Meta MMS_FA."""
    if not script_tokens or len(clip_samples) < int(0.12 * sr):
        return None
    bundle_info = get_mms_aligner("cpu")
    if bundle_info is None:
        return None
    model, tokenizer, aligner, target_sr, device = bundle_info

    subwords_per_tok = _script_subwords(script_tokens, normalizer, source, voice_id)
    syl_weights = [max(1, sum(max(2, len(sw)) for sw in subs)) for subs in subwords_per_tok]

    rom_words: list[str] = []
    rom_parents: list[int] = []
    for p_idx, subs in enumerate(subwords_per_tok):
        for sw in subs:
            rom = _romanize_for_mms(sw)
            if rom:
                rom_words.append(rom)
                rom_parents.append(p_idx)
    if not rom_words:
        return None

    try:
        import torch
        import torchaudio

        wav_t = torch.from_numpy(np.asarray(clip_samples, dtype=np.float32)).unsqueeze(0)
        if sr != target_sr:
            wav_t = torchaudio.functional.resample(wav_t, sr, target_sr)
        with torch.inference_mode():
            emission, _ = model(wav_t.to(device))
        num_frames = int(emission.shape[1])
        tokenized = tokenizer(rom_words)
        if num_frames < sum(len(toks) for toks in tokenized) + 2:
            return None
        word_spans = aligner(emission[0].cpu(), tokenized)
    except Exception:
        return None

    clip_dur = max(0.02, len(clip_samples) / float(sr))
    frame_sec = clip_dur / max(1, num_frames)
    parent_spans: list[list[tuple[float, float]]] = [[] for _ in script_tokens]
    for w_idx, char_spans in enumerate(word_spans):
        if not char_spans:
            continue
        p_idx = rom_parents[w_idx]
        t0 = max(win_start, min(win_end, win_start + char_spans[0].start * frame_sec))
        t1 = max(t0 + 0.01, min(win_end, win_start + char_spans[-1].end * frame_sec))
        parent_spans[p_idx].append((t0, t1))

    assigned: list[tuple[float, float] | None] = [
        (min(sp[0] for sp in spans), max(sp[1] for sp in spans)) if spans else None
        for spans in parent_spans
    ]
    return _finalize_assigned_spans(script_tokens, syl_weights, assigned, win_start, win_end)


class ChunkForcedAligner:
    """Extracts Drift-Free Word-Level Timestamps across all assembled chunks."""

    def __init__(self) -> None:
        self._asr = None
        self.last_aligner_counts: dict[str, int] = {"mms_fa": 0, "whisper": 0, "interpolated": 0}
        self.last_chunk_aligners: list[str] = []

    def load(self) -> None:
        if self._asr is not None:
            return
        check_hardware(min_free_ram_gib=3.0)
        import torch
        from transformers import pipeline

        device = "cuda:0" if torch.cuda.is_available() else "cpu"
        dtype = torch.float16 if device.startswith("cuda") else torch.float32
        self._asr = pipeline(
            "automatic-speech-recognition",
            model=resolve_whisper_path(),
            dtype=dtype,
            device=device,
        )

    def unload(self) -> None:
        if self._asr is not None:
            del self._asr
            self._asr = None
        release_gpu_memory()

    def align_assembled(
        self,
        wav_path: Path,
        chunk_spans: list[ChunkSpanTiming],
        *,
        use_whisper_words: bool = True,
        use_ctc: bool | None = None,
        normalizer: VietnameseTextNormalizer | None = None,
    ) -> list[AlignedWord]:
        samples, sr = sf.read(str(wav_path), dtype="float32")
        if samples.ndim > 1:
            samples = samples.mean(axis=1)

        do_ctc = use_whisper_words if use_ctc is None else bool(use_ctc)
        counts: dict[str, int] = {"mms_fa": 0, "whisper": 0, "interpolated": 0}
        chunk_methods: list[str] = []

        all_words: list[AlignedWord] = []
        for span in chunk_spans:
            clean_script = RE_SPEAKER_PREFIX.sub("", span.raw_text)
            context = dict(normalizer=normalizer, source=clean_script, voice_id=getattr(span, "voice_id", None))
            clean_script = re.sub(r"<en>(.*?)</en>", r"\1", clean_script, flags=re.IGNORECASE | re.DOTALL)
            clean_script = re.sub(r"<math>(.*?)</math>", r"\1", clean_script, flags=re.IGNORECASE | re.DOTALL)
            clean_script = re.sub(r"\[[^\]]+\]", "", clean_script)
            tokens = [t for t in clean_script.split() if t.strip()]
            if not tokens:
                continue

            s_idx = max(0, int(span.start_sec * sr))
            e_idx = min(len(samples), int(span.end_sec * sr))
            clip = samples[s_idx:e_idx]

            mapped: list[AlignedWord] | None = None
            if do_ctc:
                mapped = ctc_align_tokens_in_window(clip, sr, tokens, span.start_sec, span.end_sec, **context)

            if mapped is not None:
                counts["mms_fa"] += 1
                chunk_methods.append("mms_fa")
            else:
                asr_w: list[tuple[str, float, float]] = []
                if use_whisper_words and len(clip) > int(0.15 * sr):
                    if self._asr is None:
                        self.load()
                    if self._asr is not None:
                        try:
                            out = self._asr(
                                {"array": clip, "sampling_rate": sr},
                                batch_size=1,
                                num_workers=0,
                                return_timestamps="word",
                                generate_kwargs={"task": "transcribe"},
                            )
                            for ch in out.get("chunks") or []:
                                w_txt = str(ch.get("text", "")).strip()
                                ts = ch.get("timestamp") or (None, None)
                                if w_txt and ts[0] is not None:
                                    t0 = span.start_sec + float(ts[0])
                                    t1 = span.start_sec + (float(ts[1]) if ts[1] is not None else float(ts[0]) + 0.18)
                                    asr_w.append((w_txt, t0, t1))
                        except Exception:
                            asr_w = []
                if asr_w:
                    counts["whisper"] += 1
                    chunk_methods.append("whisper")
                else:
                    counts["interpolated"] += 1
                    chunk_methods.append("interpolated")
                mapped = align_tokens_in_window(tokens, asr_w, span.start_sec, span.end_sec, **context)

            spk = getattr(span, "speaker_label", None) or getattr(span, "voice_id", None)
            for mw in mapped:
                mw.scene_id = span.scene_id
                mw.speaker = spk
            all_words.extend(mapped)

        self.last_aligner_counts = counts
        self.last_chunk_aligners = chunk_methods
        return all_words


def _fmt_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hh, rem = divmod(ms_total, 3_600_000)
    mm, rem = divmod(rem, 60_000)
    ss, ms = divmod(rem, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def export_srt(words: list[AlignedWord], out_srt: Path, *, max_chars: int = 38) -> Path:
    """Group aligned words into readable TikTok/video subtitle cues (with speaker turn breaks) and write `.srt`."""
    unique_speakers = {w.speaker for w in words if w.speaker}
    multi_speaker = len(unique_speakers) >= 2

    cues: list[tuple[float, float, str]] = []
    buf: list[AlignedWord] = []
    cur_spk_announced: str | None = None

    def _flush() -> None:
        nonlocal cur_spk_announced
        if not buf:
            return
        spk = buf[0].speaker
        prefix = ""
        if multi_speaker and spk and spk != cur_spk_announced:
            prefix = f"[{spk}] "
            cur_spk_announced = spk
        cues.append((buf[0].t0, buf[-1].t1, prefix + " ".join(x.text for x in buf)))

    for w in words:
        candidate_len = sum(len(x.text) for x in buf) + len(buf) + len(w.text)
        gap = (w.t0 - buf[-1].t1) if buf else 0.0
        spk_changed = bool(buf) and multi_speaker and (w.speaker != buf[-1].speaker)
        prev_ended = bool(buf) and buf[-1].text.endswith((".", "!", "?", "…", ":", ";")) and len(buf) >= 3
        if buf and (spk_changed or candidate_len > max_chars or gap > 0.65 or prev_ended):
            _flush()
            buf = []
        buf.append(w)
    if buf:
        _flush()

    lines: list[str] = []
    for i, (t0, t1, txt) in enumerate(cues, 1):
        end_hold = min(t1 + 0.14, cues[i][0] if i < len(cues) else t1 + 0.14)
        lines.append(f"{i}\n{_fmt_srt_time(t0)} --> {_fmt_srt_time(max(t0 + 0.05, end_hold))}\n{txt}\n")

    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(lines), encoding="utf-8")
    return out_srt
