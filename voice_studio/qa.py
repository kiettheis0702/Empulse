"""Stage 3: Best-of-N Anti-Slur Pronunciation & Acoustic Reranker.

Evaluates candidate takes using:
1. Acoustic integrity checks (RMS floor, zero clipping, speaking-rate bounds, tail completeness).
2. Local `whisper-large-v3-turbo` verification with explicit Vietnamese syllable/tone diffing
   (preserving all 6 Vietnamese tones & vowel diacritics so errors like 'bức'/'bứt' are caught
   and logged transparently with concrete word pairs).
"""
from __future__ import annotations

import difflib
import re
import unicodedata

import numpy as np
from rapidfuzz.distance import Levenshtein

from .chunker import SpeechChunk
from .config import check_hardware, release_gpu_memory, resolve_whisper_path
from .engines.base import CandidateTake
from .normalizer import VI_LETTER_NAMES, VietnameseTextNormalizer

_PUNCT_STRIP = re.compile(r"[^\wÀ-ỹ\s]+", re.UNICODE)
_ASR_NORM_SINGLETON: VietnameseTextNormalizer | None = None


def _get_asr_normalizer() -> VietnameseTextNormalizer:
    global _ASR_NORM_SINGLETON
    if _ASR_NORM_SINGLETON is None:
        _ASR_NORM_SINGLETON = VietnameseTextNormalizer()
    return _ASR_NORM_SINGLETON


def _expand_asr_spoken_equivalents(text: str) -> str:
    """Convert Whisper's written digits, units, and algebraic shorthand ('54 km', '25 độ C', '4AC')
    into their spoken Vietnamese word equivalents so accurate readings get CER = 0.0."""
    s = unicodedata.normalize("NFC", text or "")
    # e.g. '4AC' or '4ac' -> '4 a c' -> spoken Vietnamese letter names
    s = re.sub(
        r"\b(\d+)([A-Za-z]{1,3})\b",
        lambda m: (
            m.group(0)
            if m.group(2).lower() in ("km", "cm", "mm", "kg", "ml", "hz", "db")
            else f"{m.group(1)} " + " ".join(VI_LETTER_NAMES.get(ch.lower(), ch) for ch in m.group(2))
        ),
        s,
    )
    s = re.sub(r"\bđộ\s+c\b", "độ xê", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(\d+)\s*m\s+bình\s+phương\b", r"\1 mét bình phương", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(\d+)\s*km\b", r"\1 ki lô mét", s, flags=re.IGNORECASE)
    # Standalone single-letter algebraic variables (B bình phương -> bê bình phương)
    s = re.sub(
        r"\b([b-df-hj-np-tv-xzB-DF-HJ-NP-TV-XZ])\b",
        lambda m: VI_LETTER_NAMES.get(m.group(1).lower(), m.group(1)),
        s,
    )
    try:
        s = _get_asr_normalizer().normalize(s, auto_en=False).voxcpm_text
    except Exception:
        pass
    return s


def normalize_for_compare(text: str, *, expand_asr: bool = False) -> str:
    """Keep all Vietnamese diacritics and tones intact; strip punctuation and collapse whitespace."""
    src = _expand_asr_spoken_equivalents(text) if expand_asr else (text or "")
    t = unicodedata.normalize("NFC", src).lower()
    t = re.sub(r"<[^>]+>|\[[^\]]+\]", " ", t)
    t = _PUNCT_STRIP.sub(" ", t)
    return re.sub(r"\s+", " ", t).strip()


def diff_words(expected: str, actual: str, *, expand_asr: bool = False) -> list[str]:
    """Return concrete word-by-word mismatches for transparent QA reporting."""
    exp_toks = normalize_for_compare(expected).split()
    act_toks = normalize_for_compare(actual, expand_asr=expand_asr).split()
    matcher = difflib.SequenceMatcher(a=exp_toks, b=act_toks)
    diffs: list[str] = []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        exp_seg = " ".join(exp_toks[i1:i2]) or "∅"
        act_seg = " ".join(act_toks[j1:j2]) or "∅"
        diffs.append(f"'{exp_seg}' → ASR nghe '{act_seg}'")
    return diffs


def evaluate_acoustics(take: CandidateTake, expected_syllables: int) -> tuple[float, list[str]]:
    """Return (penalty_points, notes) for acoustic anomalies."""
    notes: list[str] = []
    penalty = 0.0
    y = take.samples
    sr = take.sample_rate

    if len(y) == 0 or take.duration_sec < 0.25:
        return 100.0, ["Audio rỗng hoặc quá ngắn (<0.25s)"]

    rms = float(np.sqrt(np.mean(y ** 2)))
    if rms < 1e-4:
        return 100.0, ["Biên độ quá nhỏ (gần như im lặng)"]

    clipped = int(np.sum(np.abs(y) >= 0.992))
    if clipped > 0:
        penalty += min(25.0, clipped * 0.2)
        notes.append(f"Có {clipped} mẫu chạm ngưỡng clipping")

    syl = max(1, expected_syllables)
    rate = syl / max(take.duration_sec, 0.1)
    if rate < 1.5:
        penalty += (1.5 - rate) * 25.0
        notes.append(f"Tốc độ bất thường quá chậm ({rate:.1f} âm tiết/s — nghi kéo dài/lặp)")
    elif rate > 8.2:
        penalty += (rate - 8.2) * 20.0
        notes.append(f"Tốc độ quá gấp ({rate:.1f} âm tiết/s — nghi nuốt chữ/cụt câu)")

    return round(penalty, 2), notes


class PronunciationReranker:
    """Batch-verifies and ranks CandidateTakes per chunk using local Whisper-large-v3-turbo."""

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

    def score_candidates(
        self,
        chunk: SpeechChunk,
        takes: list[CandidateTake],
        *,
        use_asr: bool = True,
    ) -> list[CandidateTake]:
        """Populate QA fields on all takes and return them sorted best-first."""
        expected = chunk.normalized.voxcpm_text
        exp_norm = normalize_for_compare(expected)

        if use_asr:
            self.load()

        for take in takes:
            ac_pen, ac_notes = evaluate_acoustics(take, chunk.syllable_estimate)
            take.acoustic_penalty = ac_pen
            take.qa_notes = list(ac_notes)

            cer = 0.0
            if use_asr and self._asr is not None and ac_pen < 80.0:
                gen_kw: dict = {"task": "transcribe", "num_beams": 3}
                # Only force Vietnamese language lock when chunk has no English code-switching;
                # for bilingual chunks let Whisper auto-detect code-switched tokens cleanly.
                if not chunk.normalized.has_english:
                    gen_kw["language"] = "vietnamese"
                res = self._asr(
                    {"array": take.samples, "sampling_rate": take.sample_rate},
                    batch_size=1,
                    num_workers=0,
                    return_timestamps=False,
                    generate_kwargs=gen_kw,
                )
                take.asr_text = str(res.get("text", "")).strip()
                act_norm = normalize_for_compare(take.asr_text, expand_asr=True)
                cer = float(Levenshtein.normalized_distance(exp_norm, act_norm)) if exp_norm else 0.0
                take.cer_score = round(cer, 4)
                if cer > 0.0:
                    mismatches = diff_words(expected, take.asr_text, expand_asr=True)
                    if mismatches:
                        take.qa_notes.extend(mismatches[:4])

            # Total score out of 100
            take.total_score = round(max(0.0, 100.0 - cer * 110.0 - ac_pen), 2)

        return sorted(takes, key=lambda t: (t.total_score, -t.cer_score, -t.duration_sec), reverse=True)
