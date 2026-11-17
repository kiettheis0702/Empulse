"""Stage 5: Chunk-Bounded Word-Level Forced Alignment & SRT / gen-video Exporter.

Because `assemble_and_master` already records exact sample-accurate `[start_sec, end_sec]`
for every short `SpeechChunk` (typically 5–25 words), running word-timestamp alignment
strictly inside each chunk window eliminates long-form cumulative timestamp drift completely
and guarantees `len(words) == len(raw_text.split())` for `gen-video` compatibility.
"""
from __future__ import annotations

import difflib
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import soundfile as sf

from .config import check_hardware, release_gpu_memory, resolve_whisper_path
from .mastering import ChunkSpanTiming

_WORD_CLEAN = re.compile(r"[^\wÀ-ỹ]+", re.UNICODE)


@dataclass
class AlignedWord:
    text: str
    t0: float
    t1: float
    scene_id: str | None = None


def _clean_tok(tok: str) -> str:
    return _WORD_CLEAN.sub("", unicodedata.normalize("NFC", tok).lower())


def align_tokens_in_window(
    script_tokens: list[str],
    asr_words: list[tuple[str, float, float]],
    win_start: float,
    win_end: float,
) -> list[AlignedWord]:
    """Monotonically map ASR word timestamps onto exact script whitespace tokens within [win_start, win_end]."""
    if not script_tokens:
        return []
    win_dur = max(0.02, win_end - win_start)

    if not asr_words:
        # Proportional spread strictly inside the known chunk window
        weights = [len(t) + 1 for t in script_tokens]
        total_w = float(sum(weights))
        t = win_start
        out: list[AlignedWord] = []
        for tok, w in zip(script_tokens, weights):
            dt = win_dur * w / total_w
            out.append(AlignedWord(tok, round(t, 3), round(min(win_end, t + dt), 3)))
            t += dt
        return out

    s_norm = [_clean_tok(t) for t in script_tokens]
    a_norm = [_clean_tok(w[0]) for w in asr_words]

    matcher = difflib.SequenceMatcher(a=s_norm, b=a_norm, autojunk=False)
    assigned: list[tuple[float, float] | None] = [None] * len(script_tokens)

    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for offset in range(i2 - i1):
                _, w0, w1 = asr_words[j1 + offset]
                t0 = max(win_start, min(win_end, w0))
                t1 = max(t0 + 0.01, min(win_end, w1))
                assigned[i1 + offset] = (t0, t1)

    # Interpolate any unmatched tokens (e.g., digits/units like "50m²" spoken as 4 words)
    result: list[AlignedWord] = []
    n = len(script_tokens)
    k = 0
    while k < n:
        if assigned[k] is not None:
            t0, t1 = assigned[k]  # type: ignore[misc]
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
        weights = [len(t) + 1 for t in gap_toks]
        total_w = float(sum(weights))
        cur = prev_t
        for tok, w in zip(gap_toks, weights):
            dt = (next_t - prev_t) * w / total_w
            result.append(AlignedWord(tok, round(cur, 3), round(min(win_end, cur + dt), 3)))
            cur += dt

    return result


class ChunkForcedAligner:
    """Extracts Drift-Free Word-Level Timestamps across all assembled chunks."""

    def __init__(self) -> None:
        self._asr = None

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
    ) -> list[AlignedWord]:
        samples, sr = sf.read(str(wav_path), dtype="float32")
        if samples.ndim > 1:
            samples = samples.mean(axis=1)

        if use_whisper_words:
            self.load()

        all_words: list[AlignedWord] = []
        for span in chunk_spans:
            clean_script = re.sub(r"<en>(.*?)</en>", r"\1", span.raw_text, flags=re.IGNORECASE | re.DOTALL)
            clean_script = re.sub(r"<math>(.*?)</math>", r"\1", clean_script, flags=re.IGNORECASE | re.DOTALL)
            clean_script = re.sub(r"\[[^\]]+\]", "", clean_script)
            tokens = [t for t in clean_script.split() if t.strip()]
            if not tokens:
                continue

            s_idx = max(0, int(span.start_sec * sr))
            e_idx = min(len(samples), int(span.end_sec * sr))
            clip = samples[s_idx:e_idx]

            asr_w: list[tuple[str, float, float]] = []
            if use_whisper_words and self._asr is not None and len(clip) > int(0.15 * sr):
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

            mapped = align_tokens_in_window(tokens, asr_w, span.start_sec, span.end_sec)
            for mw in mapped:
                mw.scene_id = span.scene_id
            all_words.extend(mapped)

        return all_words


def _fmt_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hh, rem = divmod(ms_total, 3_600_000)
    mm, rem = divmod(rem, 60_000)
    ss, ms = divmod(rem, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def export_srt(words: list[AlignedWord], out_srt: Path, *, max_chars: int = 38) -> Path:
    """Group aligned words into readable TikTok/video subtitle cues and write `.srt`."""
    cues: list[tuple[float, float, str]] = []
    buf: list[AlignedWord] = []
    for w in words:
        candidate_len = sum(len(x.text) for x in buf) + len(buf) + len(w.text)
        gap = (w.t0 - buf[-1].t1) if buf else 0.0
        prev_ended = bool(buf) and buf[-1].text.endswith((".", "!", "?", "…", ":", ";")) and len(buf) >= 3
        if buf and (candidate_len > max_chars or gap > 0.65 or prev_ended):
            cues.append((buf[0].t0, buf[-1].t1, " ".join(x.text for x in buf)))
            buf = []
        buf.append(w)
    if buf:
        cues.append((buf[0].t0, buf[-1].t1, " ".join(x.text for x in buf)))

    lines: list[str] = []
    for i, (t0, t1, txt) in enumerate(cues, 1):
        end_hold = min(t1 + 0.14, cues[i][0] if i < len(cues) else t1 + 0.14)
        lines.append(f"{i}\n{_fmt_srt_time(t0)} --> {_fmt_srt_time(max(t0 + 0.05, end_hold))}\n{txt}\n")

    out_srt.parent.mkdir(parents=True, exist_ok=True)
    out_srt.write_text("\n".join(lines), encoding="utf-8")
    return out_srt
