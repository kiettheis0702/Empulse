"""Prosodic Breath & Thought-Group Chunker for Vietnamese Speech Synthesis.

Splits paragraphs/scripts into acoustically optimal Vietnamese thought groups (5–13s,
roughly 10–32 syllables) without ever breaking inside compound words or <en>...</en> spans.
Also classifies clause communicative intent (hook, question, exclamation, explain, closing)
to drive dynamic CFG and natural pause durations.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Literal

from .normalizer import NormalizedResult, VietnameseTextNormalizer

ClauseIntent = Literal["hook", "question", "exclamation", "contrast", "explain", "closing"]

# Common 2–4 syllable Vietnamese compound connectors/phrases that should never be split mid-phrase
PROTECTED_VI_COMPOUNDS = (
    "vì sao", "tại sao", "như thế nào", "bởi vì", "cho nên", "tuy nhiên", "mặc dù",
    "không chỉ", "mà còn", "chẳng hạn", "ví dụ như", "nói cách khác", "điều gì",
    "trung học phổ thông", "trung học cơ sở", "sách giáo khoa", "thành phố hồ chí minh",
    "lực đẩy ác si mét", "định luật bảo toàn", "phương trình bậc hai", "bất phương trình",
)

RE_PARA_SPLIT = re.compile(r"\n\s*\n+|\r\n\s*\r\n+")
RE_SENT_BOUNDARY = re.compile(r"(?<=[.!?…])\s+(?=[A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬĐÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ\"“(<\[0-9])")
RE_ELLIPSIS_PAUSE = re.compile(r"(\.\.\.|…)\s*")
RE_CLAUSE_PUNCT = re.compile(r"([,;:\u2014\u2013])\s+")


@dataclass
class SpeechChunk:
    index: int
    scene_id: str | None
    raw_text: str
    normalized: NormalizedResult
    intent: ClauseIntent
    recommended_cfg: float
    pause_after: float
    syllable_estimate: int
    style_hint: str = ""


def _estimate_syllables(text: str) -> int:
    clean = re.sub(r"<[^>]+>|\[[^\]]+\]", " ", text)
    tokens = [t for t in re.split(r"\s+", clean.strip()) if re.search(r"[\wÀ-ỹ]", t)]
    return len(tokens)


def classify_intent(raw_text: str, index: int, total: int) -> tuple[ClauseIntent, float, float, str]:
    """Return (intent, recommended_voxcpm_cfg, pause_after_sec, english_style_hint).

    Tuned from empirical VoxCPM2 listening benchmarks on Vietnamese educational & promo scripts:
    - Questions need slightly lower CFG (1.6) so pitch opens naturally at the end instead of dropping flat.
    - Hooks / Exclamations benefit from crisp articulation (CFG 2.0–2.1).
    - Explanations stay steady and natural at CFG 1.85–1.95.
    """
    s = raw_text.strip()
    is_last = index == total - 1
    is_first = index == 0

    if s.endswith("?") or s.endswith("?!"):
        return (
            "question",
            1.60,
            0.58,
            "curious, engaging upward question intonation, clear articulation",
        )
    if is_last:
        cfg = 1.75 if s.endswith("!") else 1.80
        return (
            "closing",
            cfg,
            0.25,
            "confident, decisive closing statement, crisp final cadence",
        )
    if is_first:
        return (
            "hook",
            2.00,
            0.52,
            "energetic, captivating opening hook, crisp and clear pace",
        )
    if re.search(r"\b(không chỉ|nhưng|tuy nhiên|ngược lại|thế nhưng|mà còn)\b", s.lower()):
        return (
            "contrast",
            1.90,
            0.48,
            "expressive contrast, balanced emphasis, clear pacing",
        )
    if s.endswith("!"):
        return (
            "exclamation",
            2.05,
            0.52,
            "upbeat, enthusiastic emphasis, clear and lively",
        )
    return (
        "explain",
        1.90,
        0.42,
        "clear, natural, engaging explainer tone, steady moderate pace",
    )


def _split_long_sentence(sentence: str, max_words: int = 28, min_words: int = 6) -> list[str]:
    """Split an overly long Vietnamese sentence at natural clause commas/semicolons/dashes."""
    if _estimate_syllables(sentence) <= max_words:
        return [sentence.strip()]

    # Protect <en>...</en> and <math>...</math> from internal comma splitting
    saved: list[str] = []

    def _stash(m: re.Match[str]) -> str:
        saved.append(m.group(0))
        return f"__TAG{len(saved) - 1}__"

    work = re.sub(r"<(?:en|math)>.*?</(?:en|math)>", _stash, sentence, flags=re.IGNORECASE | re.DOTALL)

    parts: list[str] = []
    last = 0
    for m in RE_CLAUSE_PUNCT.finditer(work):
        seg = work[last:m.end()].strip()
        parts.append(seg)
        last = m.end()
    if work[last:].strip():
        parts.append(work[last:].strip())

    # Restore stashed tags
    restored_parts: list[str] = []
    for p in parts:
        for i, val in enumerate(saved):
            p = p.replace(f"__TAG{i}__", val)
        restored_parts.append(p)

    # Pack clauses into balanced breath groups (target 10..max_words syllables)
    packed: list[str] = []
    buf = ""
    for part in restored_parts:
        candidate = f"{buf} {part}".strip() if buf else part
        if buf and _estimate_syllables(candidate) > max_words and _estimate_syllables(buf) >= min_words:
            packed.append(buf)
            buf = part
        else:
            buf = candidate
    if buf:
        if packed and _estimate_syllables(buf) < min_words:
            packed[-1] = f"{packed[-1]} {buf}".strip()
        else:
            packed.append(buf)

    return packed


class ProsodicChunker:
    """Turns arbitrary text or multi-scene scripts into normalized, prosody-tagged SpeechChunks."""

    def __init__(
        self,
        normalizer: VietnameseTextNormalizer | None = None,
        max_words_per_chunk: int = 28,
        min_words_per_chunk: int = 5,
    ) -> None:
        self.normalizer = normalizer or VietnameseTextNormalizer()
        self.max_words = max_words_per_chunk
        self.min_words = min_words_per_chunk

    def chunk_text(
        self,
        text: str,
        *,
        scene_id: str | None = None,
        auto_en: bool = True,
        paragraph_pause: float = 0.72,
    ) -> list[SpeechChunk]:
        paragraphs = [p.strip() for p in RE_PARA_SPLIT.split(text or "") if p.strip()]
        if not paragraphs:
            return []

        raw_units: list[tuple[str, bool]] = []  # (clause_text, is_paragraph_end)
        for p in paragraphs:
            # Collapse single newlines inside a paragraph into spaces
            p_clean = re.sub(r"\s*\n\s*", " ", p).strip()
            sentences = [s.strip() for s in RE_SENT_BOUNDARY.split(p_clean) if s.strip()]
            clauses: list[str] = []
            for sent in sentences:
                clauses.extend(_split_long_sentence(sent, self.max_words, self.min_words))

            # Merge tiny 1–3 word exclamations/openers only if followed by a tiny fragment;
            # keep deliberate dramatic openers like "Cơm vừa chín là… cạch!" intact.
            merged: list[str] = []
            for c in clauses:
                if merged and _estimate_syllables(c) < 3 and not c.endswith(("?", "!")):
                    merged[-1] = f"{merged[-1]} {c}".strip()
                else:
                    merged.append(c)

            for j, c in enumerate(merged):
                raw_units.append((c, j == len(merged) - 1))

        total = len(raw_units)
        chunks: list[SpeechChunk] = []
        for idx, (clause, is_para_end) in enumerate(raw_units):
            norm = self.normalizer.normalize(clause, auto_en=auto_en)
            intent, cfg, pause, hint = classify_intent(clause, idx, total)
            if is_para_end and idx < total - 1:
                pause = max(pause, paragraph_pause)
            chunks.append(
                SpeechChunk(
                    index=idx,
                    scene_id=scene_id,
                    raw_text=clause,
                    normalized=norm,
                    intent=intent,
                    recommended_cfg=cfg,
                    pause_after=pause,
                    syllable_estimate=_estimate_syllables(norm.voxcpm_text),
                    style_hint=hint,
                )
            )
        return chunks

    def chunk_scenes(
        self,
        scenes: list[tuple[str, str]],
        *,
        auto_en: bool = True,
        scene_pause: float = 0.65,
    ) -> list[SpeechChunk]:
        """Chunk a list of (scene_id, narration) pairs from gen-video project.json."""
        all_chunks: list[SpeechChunk] = []
        for s_idx, (sid, narration) in enumerate(scenes):
            sc_chunks = self.chunk_text(narration, scene_id=sid, auto_en=auto_en)
            if sc_chunks and s_idx < len(scenes) - 1:
                sc_chunks[-1].pause_after = max(sc_chunks[-1].pause_after, scene_pause)
            all_chunks.extend(sc_chunks)
        for idx, ch in enumerate(all_chunks):
            ch.index = idx
        return all_chunks
