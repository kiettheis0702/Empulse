"""Prosodic Breath, Director-Tag & Multi-Speaker Chunker for Vietnamese Speech Synthesis.

Splits paragraphs/scripts into acoustically optimal Vietnamese thought groups (5–13s,
roughly 10–32 syllables) without ever breaking inside compound words or <en>...</en> spans.
Supports:
1. Communicative intent classification (hook, question, exclamation, contrast, explain, closing).
2. ElevenLabs-v3 style inline `[Director Tags]` (`[hào hứng]`, `[thầm thì]`, `[trầm lắng]`,
   `[nhấn mạnh]`, `[chậm]`, `[nhanh]`, `[nghỉ 0.8s]` / `[pause 0.8s]`).
3. Multi-speaker dialogue scripts (`[Nam:empire-nam]: ...` / `[Nữ:ngoc-huyen-beta]: ...` / `[Nam]: ...`).
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass
from typing import Literal

from .normalizer import (
    NormalizedResult, RE_EMOTION_TAG, RE_SPEAKER_PREFIX, RE_VI_DIACRITIC,
    VietnameseTextNormalizer, is_plausible_vietnamese_ascii_syllable,
)

ClauseIntent = Literal["hook", "question", "exclamation", "contrast", "explain", "closing"]

PROTECTED_VI_COMPOUNDS = (
    "vì sao", "tại sao", "như thế nào", "bởi vì", "cho nên", "tuy nhiên", "mặc dù",
    "không chỉ", "mà còn", "chẳng hạn", "ví dụ như", "nói cách khác", "điều gì",
    "trung học phổ thông", "trung học cơ sở", "sách giáo khoa", "thành phố hồ chí minh",
    "lực đẩy ác si mét", "định luật bảo toàn", "phương trình bậc hai", "bất phương trình",
)

RE_PARA_SPLIT = re.compile(
    r"\n\s*\n+|\r\n\s*\r\n+|(?=\n\s*\[[^\]\n]{1,48}\]\s*:)|(?<=[.!?…])\s+(?=\[\s*[^\]\n]{1,48}\]\s*:)"
)
RE_SENT_BOUNDARY = re.compile(r"(?<=[.!?…])\s+(?=[A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬĐÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴ\"“(<\[0-9])")
RE_CLAUSE_PUNCT = re.compile(r"([,;:\u2014\u2013])\s+")
RE_PAUSE_TAG = re.compile(r"\[\s*(?:nghỉ|nghi|pause)\s*:?\s*(\d+(?:[.,]\d+)?)\s*s?\s*\]", re.IGNORECASE)
RE_OVERLAP_TAG = re.compile(
    r"\[\s*(?:chồng lời|chong loi|cướp lời|cuop loi|overlap)(?:\s*:?\s*(\d+(?:[.,]\d+)?)\s*s?)?\s*\]",
    re.IGNORECASE,
)
RE_STYLE_TAG = re.compile(
    r"\[\s*("
    r"hào hứng|hao hung|sôi nổi|soi noi|excited|"
    r"nói nhỏ|noi nho|nhỏ giọng|nho giong|thầm thì|tham thi|bí mật|bi mat|whisper|whispering|"
    r"trầm lắng|tram lang|sâu lắng|sau lang|calm|serious|"
    r"nhấn mạnh|nhan manh|kịch tính|kich tinh|dramatic|emphasis|"
    r"chậm rãi|cham rai|chậm|cham|slow|"
    r"nhanh|dồn dập|don dap|gấp gáp|gap gap|fast"
    r")\s*\]",
    re.IGNORECASE,
)


def _is_reserved_director_keyword(label: str) -> bool:
    """True when `[label]:` is actually an inline director/pause/overlap/emotion tag, not a speaker."""
    probe = f"[{label.strip()}]"
    return bool(
        RE_STYLE_TAG.fullmatch(probe)
        or RE_PAUSE_TAG.fullmatch(probe)
        or RE_OVERLAP_TAG.fullmatch(probe)
        or RE_EMOTION_TAG.fullmatch(probe)
    )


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
    prompt_style: str | None = None
    voice_id: str | None = None
    speaker_label: str | None = None
    tempo_mul: float = 1.0
    gain_db: float = 0.0
    temp_offset: float = 0.0
    lead_pause_sec: float = 0.0
    explicit_pause_after: bool = False
    overlap_prev_sec: float = 0.0
    cfg_max: float | None = None


def _estimate_syllables(text: str) -> int:
    """Estimate spoken Vietnamese syllables (accounting for numbers, units, and abbreviations
    that expand into multiple syllables after normalization)."""
    clean = re.sub(r"<[^>]+>|\[[^\]]+\]", " ", text)
    tokens = [t for t in re.split(r"\s+", clean.strip()) if re.search(r"[\wÀ-ỹ]", t)]
    count = 0
    for tok in tokens:
        digits = re.findall(r"\d+", tok)
        if digits:
            for d in digits:
                count += max(1, min(8, int(len(d) * 1.8)))
            if re.search(r"(?:km/h|m/s|°C|m²|cm²|%|THPT|THCS|SGK)", tok, re.IGNORECASE):
                count += 3
        elif tok.upper() in ("THPT", "THCS", "TP.HCM", "TPHCM", "ĐKXĐ", "GTLN", "GTNN", "ƯCLN", "BCNN"):
            count += 4
        elif tok.upper() in ("SGK", "SBT", "BPT", "HPT", "ĐHQG", "ĐHBK"):
            count += 3
        else:
            count += 1
    return count


COMMA_PAUSE_SEC = 0.22


def _sentence_tail(text: str) -> str:
    """Look through a final language tag without changing the text sent to TTS."""
    return re.sub(r"</(?:en|math)>$", "", text.strip(), flags=re.IGNORECASE).rstrip()


def classify_intent(
    raw_text: str,
    index: int,
    total: int,
    *,
    style_tags: list[str] | None = None,
    is_mid_sentence: bool = False,
) -> tuple[ClauseIntent, float, float, str]:
    """Return (intent, recommended_voxcpm_cfg, pause_after_sec, english_style_hint).

    `hook` is assigned ONLY when a clause ends with `!`/`?` or carries `[hào hứng]`/`[sôi nổi]`/`[excited]`,
    never blindly by position 0 on a calm declarative clause. Clauses ending with `,`/`;` or split at a
    conjunction mid-sentence always receive `COMMA_PAUSE_SEC` (<= 0.3s) regardless of position.
    """
    s = _sentence_tail(raw_text)
    is_last = index == total - 1
    is_first = index == 0
    ends_comma = s.endswith((",", ";", "\u2014", "\u2013")) or is_mid_sentence
    norm_styles = {unicodedata.normalize("NFC", t.lower().strip()) for t in (style_tags or [])}
    has_excited = bool(norm_styles & {"hào hứng", "hao hung", "sôi nổi", "soi noi", "excited"})

    if s.endswith("?") or s.endswith("?!"):
        return (
            "question",
            1.60,
            0.58,
            "curious, engaging upward question intonation, clear articulation",
        )
    if (is_first and (s.endswith("!") or has_excited)) or (has_excited and not ends_comma):
        return (
            "hook",
            2.00 if is_first else 1.98,
            COMMA_PAUSE_SEC if ends_comma else 0.52,
            "energetic, captivating opening hook, crisp and clear pace",
        )
    if ends_comma:
        if re.search(r"\b(không chỉ|nhưng|tuy nhiên|ngược lại|thế nhưng|mà còn)\b", s.lower()):
            return (
                "contrast",
                1.90,
                COMMA_PAUSE_SEC,
                "expressive contrast, balanced emphasis, clear pacing",
            )
        return (
            "explain",
            1.90,
            COMMA_PAUSE_SEC,
            "clear, natural, engaging explainer tone, steady moderate pace",
        )
    if is_last and total > 1:
        cfg = 1.75 if s.endswith("!") else 1.80
        return (
            "closing",
            cfg,
            0.25,
            "confident, decisive closing statement, crisp final cadence",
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
            1.92,
            0.52,
            "upbeat, enthusiastic emphasis, clear and lively",
        )
    return (
        "explain",
        1.90,
        0.25 if is_last else 0.42,
        "clear, natural, engaging explainer tone, steady moderate pace",
    )


def _apply_style_tags(
    tags: list[str],
    base_cfg: float,
    base_hint: str,
) -> tuple[float, float | None, float, float, float, str]:
    """Map inline `[Director Tags]` to (cfg, cfg_max, tempo_mul, gain_db, vieneu_temp_offset, style_hint)."""
    cfg = base_cfg
    cfg_max: float | None = None
    tempo_mul = 1.0
    gain_db = 0.0
    temp_off = 0.0
    hints: list[str] = []

    def _cap(val: float) -> None:
        nonlocal cfg_max
        cfg_max = val if cfg_max is None else min(cfg_max, val)

    for raw_t in tags:
        t = unicodedata.normalize("NFC", raw_t.lower().strip())
        if t in ("hào hứng", "hao hung", "sôi nổi", "soi noi", "excited"):
            cfg = max(cfg, 1.98)
            tempo_mul *= 1.04
            gain_db += 0.9
            temp_off += 0.05
            hints.append("upbeat enthusiastic delivery")
        elif t in ("nói nhỏ", "noi nho", "nhỏ giọng", "nho giong", "thầm thì", "tham thi", "bí mật", "bi mat", "whisper", "whispering"):
            cfg = min(cfg, 1.62)
            _cap(1.62)
            tempo_mul *= 0.93
            gain_db -= 3.0
            temp_off -= 0.08
            hints.append("soft intimate quiet voice")
        elif t in ("trầm lắng", "tram lang", "sâu lắng", "sau lang", "calm", "serious"):
            cfg = min(cfg, 1.72)
            _cap(1.72)
            tempo_mul *= 0.94
            gain_db -= 0.8
            temp_off -= 0.05
            hints.append("calm reflective warm tone")
        elif t in ("nhấn mạnh", "nhan manh", "kịch tính", "kich tinh", "dramatic", "emphasis"):
            cfg = min(max(cfg, 1.86), 1.90)
            _cap(1.90)
            tempo_mul *= 0.92
            gain_db += 1.4
            temp_off += 0.03
            hints.append("strong emphatic articulation")
        elif t in ("chậm rãi", "cham rai", "chậm", "cham", "slow"):
            tempo_mul *= 0.90
            hints.append("deliberate unhurried pace")
        elif t in ("nhanh", "dồn dập", "don dap", "gấp gáp", "gap gap", "fast"):
            tempo_mul *= 1.09
            hints.append("brisk energetic pace")

    tempo_mul = round(float(max(0.82, min(1.22, tempo_mul))), 3)
    gain_db = round(float(max(-4.5, min(2.5, gain_db))), 2)
    cfg = round(float(max(1.45, min(2.25, cfg))), 2)
    if cfg_max is not None:
        cfg = round(min(cfg, cfg_max), 2)
    temp_off = round(float(max(-0.12, min(0.10, temp_off))), 2)
    final_hint = ", ".join(hints + [base_hint]) if hints else base_hint
    return cfg, cfg_max, tempo_mul, gain_db, temp_off, final_hint


_CONJ_SPLIT_RE = re.compile(
    r"\s+(?=(?:bởi\s+vì|cho\s+nên|thế\s+nên|tuy\s+nhiên|mặc\s+dù|thế\s+nhưng|thì|và|mà|nhưng|để|khi|nên|vì|nếu|hoặc)\b)",
    re.IGNORECASE,
)

# Compounds containing a conjunction word internally that must NEVER be cleaved at that word
_NON_SPLITTABLE_COMPOUNDS = tuple(
    c for c in PROTECTED_VI_COMPOUNDS if c not in ("bởi vì", "cho nên", "tuy nhiên", "mặc dù", "mà còn")
)


def _split_unpunctuated_by_conjunctions(
    clause: str,
    max_words: int = 34,
    min_words: int = 6,
) -> list[tuple[str, bool]]:
    """Recursively split an unpunctuated clause > `max_words` syllables at Vietnamese conjunctions.

    Returns `(sub_clause, is_mid_sentence_split)`. Protects `<en>`, `<math>`, `[tags]`, and
    compound phrases (`vì sao`, `không chỉ`, etc.).
    """
    txt = clause.strip()
    if _estimate_syllables(txt) <= max_words:
        return [(txt, False)]

    saved: list[str] = []

    def _stash(m: re.Match[str]) -> str:
        saved.append(m.group(0))
        return f"__CPROT{len(saved) - 1}__"

    masked = re.sub(r"<(?:en|math)>.*?</(?:en|math)>|\[[^\]]+\]", _stash, txt, flags=re.IGNORECASE | re.DOTALL)
    for comp in sorted(_NON_SPLITTABLE_COMPOUNDS, key=len, reverse=True):
        masked = re.sub(rf"(?<![\wÀ-ỹ]){re.escape(comp)}(?![\wÀ-ỹ])", _stash, masked, flags=re.IGNORECASE)

    def _restore(s: str) -> str:
        out = s
        for i in range(len(saved) - 1, -1, -1):
            out = out.replace(f"__CPROT{i}__", saved[i])
        return out.strip()

    best_pair: tuple[str, str] | None = None
    best_score: int | None = None
    for m in _CONJ_SPLIT_RE.finditer(masked):
        left = _restore(masked[:m.start()])
        right = _restore(masked[m.end():])
        sl, sr = _estimate_syllables(left), _estimate_syllables(right)
        if sl < min_words or sr < min_words:
            continue
        score = max(sl, sr)
        if best_score is None or score < best_score:
            best_score = score
            best_pair = (left, right)

    if best_pair is None:
        return [(txt, False)]

    left_parts = [(p, True) for p, _ in _split_unpunctuated_by_conjunctions(best_pair[0], max_words, min_words)]
    right_parts = _split_unpunctuated_by_conjunctions(best_pair[1], max_words, min_words)
    return left_parts + right_parts


def _split_long_sentence(sentence: str, max_words: int = 28, min_words: int = 6) -> list[tuple[str, bool]]:
    """Split an overly long Vietnamese sentence at clause punctuation, then at conjunctions if >34 syllables."""
    unpunct_cap = max(max_words, 34)
    if _estimate_syllables(sentence) <= max_words:
        return [(sentence.strip(), False)]

    saved: list[str] = []

    def _stash(m: re.Match[str]) -> str:
        saved.append(m.group(0))
        return f"__TAG{len(saved) - 1}__"

    work = re.sub(r"<(?:en|math)>.*?</(?:en|math)>|\[[^\]]+\]", _stash, sentence, flags=re.IGNORECASE | re.DOTALL)

    parts: list[str] = []
    last = 0
    for m in RE_CLAUSE_PUNCT.finditer(work):
        seg = work[last:m.end()].strip()
        parts.append(seg)
        last = m.end()
    if work[last:].strip():
        parts.append(work[last:].strip())

    restored_parts: list[str] = []
    for p in parts:
        for i, val in enumerate(saved):
            p = p.replace(f"__TAG{i}__", val)
        restored_parts.append(p)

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

    final_clauses: list[tuple[str, bool]] = []
    for seg in packed:
        if _estimate_syllables(seg) > unpunct_cap and not RE_CLAUSE_PUNCT.search(seg):
            final_clauses.extend(_split_unpunctuated_by_conjunctions(seg, max_words=unpunct_cap, min_words=min_words))
        else:
            final_clauses.append((seg, False))
    return final_clauses


def _split_by_explicit_pause_tags(clause: str) -> list[tuple[str, float, float | None]]:
    """Split a clause on `[nghỉ Xs]` / `[pause Xs]` into `(sub_text, lead_pause_sec, explicit_after_sec)`."""
    lead_pause = 0.0
    work = clause.strip()

    # Consume any leading [nghỉ Xs] tags
    while True:
        m0 = RE_PAUSE_TAG.match(work)
        if not m0:
            break
        lead_pause += min(4.0, max(0.05, float(m0.group(1).replace(",", "."))))
        work = work[m0.end():].strip()

    if not work:
        return []

    out: list[tuple[str, float, float | None]] = []
    cursor = 0
    cur_lead = lead_pause
    for m in RE_PAUSE_TAG.finditer(work):
        seg = work[cursor:m.start()].strip()
        p_val = min(4.0, max(0.05, float(m.group(1).replace(",", "."))))
        if seg:
            if out and out[-1][2] is not None and not re.search(r"[\wÀ-ỹ]", seg):
                out[-1] = (out[-1][0], out[-1][1], round((out[-1][2] or 0.0) + p_val, 3))
            else:
                out.append((seg, round(cur_lead, 3), round(p_val, 3)))
                cur_lead = 0.0
        else:
            cur_lead += p_val
        cursor = m.end()

    tail = work[cursor:].strip()
    if tail:
        out.append((tail, round(cur_lead, 3), None))
    return out


def _looks_vietnamese(text: str) -> bool:
    if RE_VI_DIACRITIC.search(text.lower()):
        return True
    words = re.findall(r"[A-Za-z]+", text)
    return bool(words) and all(is_plausible_vietnamese_ascii_syllable(w) for w in words)


def _short_lead(text: str) -> bool:
    match = re.fullmatch(r"([^<\[\]]+)<en>[^<]+</en>", text, re.IGNORECASE)
    return bool(match and 1 <= _estimate_syllables(match[1]) <= 2 and _looks_vietnamese(match[1]))


def _join_short_lead(clauses: list[tuple[str, bool]], max_words: int) -> list[tuple[str, bool]]:
    """Join a short introduction and its translation within one speaker paragraph."""
    joined: list[tuple[str, bool]] = []
    for text, is_mid in clauses:
        if (joined and not joined[-1][1] and _short_lead(joined[-1][0])
                and not text.startswith(("[", "<")) and "<en>" not in text.lower()
                and _looks_vietnamese(text)
                and _estimate_syllables(joined[-1][0]) + _estimate_syllables(text) <= max_words):
            joined[-1] = (f"{joined[-1][0]} {text}", is_mid)
        else:
            joined.append((text, is_mid))
    return joined


class ProsodicChunker:
    """Turns arbitrary text or multi-scene scripts into normalized, prosody-tagged SpeechChunks."""

    def __init__(
        self,
        normalizer: VietnameseTextNormalizer | None = None,
        max_words_per_chunk: int = 28,
        min_words_per_chunk: int = 5,
        merge_short: bool = True,
    ) -> None:
        self.normalizer = normalizer or VietnameseTextNormalizer()
        self.max_words = max_words_per_chunk
        self.min_words = min_words_per_chunk
        self.merge_short = merge_short
        self.last_warnings: list[str] = []

    def chunk_text(
        self,
        text: str,
        *,
        scene_id: str | None = None,
        scene_voice_id: str | None = None,
        auto_en: bool = True,
        paragraph_pause: float = 0.72,
        speaker_aliases: dict[str, tuple[str, str]] | None = None,
        allow_initial_overlap: bool = False,
        _reset_warnings: bool = True,
    ) -> list[SpeechChunk]:
        if _reset_warnings:
            self.last_warnings = []
        paragraphs = [p.strip() for p in RE_PARA_SPLIT.split(text or "") if p.strip()]
        if not paragraphs:
            return []

        alias_map: dict[str, tuple[str, str]] = speaker_aliases if speaker_aliases is not None else {}
        active_voice: str | None = scene_voice_id
        active_label: str | None = None

        # (clause_text, is_para_end, voice_id, speaker_label, lead_pause, explicit_after_pause, inherited_styles, overlap_prev_sec, is_mid_sentence)
        raw_units: list[tuple[str, bool, str | None, str | None, float, float | None, list[str], float, bool]] = []

        for p in paragraphs:
            p_clean = re.sub(r"\s*\n\s*", " ", p).strip()
            m_spk = RE_SPEAKER_PREFIX.match(p_clean)
            if m_spk:
                g_voice_only, g_label, g_vid, g_bare = m_spk.groups()
                cand_kw = (g_bare or g_label or "").strip()
                if cand_kw and not g_vid and _is_reserved_director_keyword(cand_kw):
                    # "[hào hứng]: Hôm nay..." -> keep as director tag "[hào hứng] Hôm nay...", NOT speaker!
                    self.last_warnings.append(
                        f"Thẻ '[{cand_kw}]:' trùng từ khóa đạo diễn — giữ làm thẻ diễn xuất, không hiểu là tên người nói."
                    )
                    p_clean = f"[{cand_kw}] {p_clean[m_spk.end():].strip()}".strip()
                else:
                    if g_voice_only:
                        active_voice = g_voice_only.strip()
                        active_label = active_voice
                    elif g_label and g_vid:
                        lbl = g_label.strip()
                        vid = g_vid.strip()
                        if _is_reserved_director_keyword(lbl):
                            self.last_warnings.append(
                                f"Nhãn người nói '{lbl}' trùng tên thẻ đạo diễn — nên đặt tên riêng như '[Minh:{vid}]'."
                            )
                        prev_alias = alias_map.get(lbl.lower())
                        if prev_alias and prev_alias[1] != vid:
                            self.last_warnings.append(
                                f"Nhãn '[{lbl}]' bị gán lại từ giọng '{prev_alias[1]}' sang '{vid}' — dễ nhầm vai ở các câu sau."
                            )
                        alias_map[lbl.lower()] = (lbl, vid)
                        active_label, active_voice = lbl, vid
                    elif g_bare:
                        key = g_bare.strip()
                        if key.lower() in alias_map:
                            active_label, active_voice = alias_map[key.lower()]
                        else:
                            active_voice = key
                            active_label = key
                    p_clean = p_clean[m_spk.end():].strip()

            if not p_clean:
                continue

            # Protect <en>...</en> and <math>...</math> BEFORE sentence splitting so internal periods
            # (e.g. "<en>look at. Look at the board.</en>" or "<en>6 a.m.</en>") never cleave XML tags in half!
            sent_tags: dict[str, str] = {}

            def _stash_sent_tag(m: re.Match[str]) -> str:
                # Keep the final boundary visible for "...?</en> Câu tiếp theo".
                # All internal punctuation, including abbreviations, stays protected.
                tail = _sentence_tail(m.group(0))[-1:]
                mark = tail if tail in (".", "!", "?", "…") else ""
                key = f"__SENTTAG{len(sent_tags)}__{mark}"
                sent_tags[key] = m.group(0)
                return key

            p_masked = re.sub(r"<(?:en|math)>.*?</(?:en|math)>", _stash_sent_tag, p_clean, flags=re.IGNORECASE | re.DOTALL)
            sentences_masked = [s.strip() for s in RE_SENT_BOUNDARY.split(p_masked) if s.strip()]
            sentences: list[str] = []
            for sm in sentences_masked:
                for key, raw_tag in sent_tags.items():
                    sm = sm.replace(key, raw_tag)
                # A second masked tag starts with "_" and hides the next sentence.
                adjacent = re.search(r"(?<=[.!?…]</en>)\s+(?=<en>)", sm, re.IGNORECASE)
                if adjacent and _short_lead(sm[:adjacent.start()]):
                    sentences.append(sm[:adjacent.start()])
                    sm = sm[adjacent.end():]
                sentences.append(sm)
            clauses: list[tuple[str, bool]] = []
            for sent in sentences:
                clauses.extend(_split_long_sentence(sent, self.max_words, self.min_words))

            merged: list[tuple[str, bool]] = []
            for c, is_mid in clauses:
                if (
                    self.merge_short and merged
                    and _estimate_syllables(c) < 3
                    and not _short_lead(merged[-1][0])
                    and not _sentence_tail(c).endswith(("?", "!"))
                    and not RE_PAUSE_TAG.search(c)
                    and not RE_OVERLAP_TAG.search(c)
                ):
                    merged[-1] = (f"{merged[-1][0]} {c}".strip(), is_mid)
                else:
                    merged.append((c, is_mid))

            if self.merge_short:
                merged = _join_short_lead(merged, self.max_words)

            expanded_clauses: list[tuple[str, float, float | None, list[str], float, bool]] = []
            carry_styles: list[str] = []
            for c, is_mid in merged:
                found_styles = [m.group(1) for m in RE_STYLE_TAG.finditer(c)]
                if found_styles:
                    carry_styles = found_styles
                ov_sec = 0.0
                for m_ov in RE_OVERLAP_TAG.finditer(c):
                    raw_ov = m_ov.group(1)
                    val_ov = float(raw_ov.replace(",", ".")) if raw_ov else 0.14
                    ov_sec = max(ov_sec, round(float(max(0.04, min(0.45, val_ov))), 3))
                c_no_style = RE_STYLE_TAG.sub(" ", c)
                c_no_style = RE_OVERLAP_TAG.sub(" ", c_no_style)
                c_no_style = re.sub(r"\s{2,}", " ", c_no_style).strip()
                sub_paused = _split_by_explicit_pause_tags(c_no_style)
                for sub_idx, (sub_txt, lead_p, exp_after) in enumerate(sub_paused):
                    sub_is_mid = is_mid if sub_idx == len(sub_paused) - 1 else True
                    expanded_clauses.append((
                        sub_txt,
                        lead_p,
                        exp_after,
                        list(carry_styles),
                        ov_sec if sub_idx == 0 else 0.0,
                        sub_is_mid,
                    ))
                    if _sentence_tail(sub_txt).endswith((".", "!", "?")):
                        carry_styles = []

            for j, (sub_txt, lead_p, exp_after, st_tags, ov_s, sub_is_mid) in enumerate(expanded_clauses):
                raw_units.append((
                    sub_txt,
                    j == len(expanded_clauses) - 1,
                    active_voice,
                    active_label,
                    lead_p,
                    exp_after,
                    st_tags,
                    ov_s,
                    sub_is_mid,
                ))

        total = len(raw_units)
        chunks: list[SpeechChunk] = []
        for idx, (clause, is_para_end, v_id, s_lbl, lead_p, exp_after, st_tags, ov_s, is_mid) in enumerate(raw_units):
            norm = self.normalizer.normalize(clause, auto_en=auto_en, voice_id=v_id)
            if not norm.voxcpm_text.strip():
                continue
            ends_comma = clause.strip().endswith((",", ";", "\u2014", "\u2013")) or is_mid
            intent, base_cfg, pause, base_hint = classify_intent(
                clause, idx, total, style_tags=st_tags, is_mid_sentence=is_mid
            )
            cfg, cfg_max, tempo_mul, gain_db, temp_off, hint = _apply_style_tags(st_tags, base_cfg, base_hint)
            if exp_after is not None:
                pause = exp_after
                explicit_after = True
            else:
                if is_para_end and idx < total - 1 and not ends_comma:
                    pause = max(pause, paragraph_pause)
                explicit_after = False

            chunks.append(
                SpeechChunk(
                    index=len(chunks),
                    scene_id=scene_id,
                    raw_text=clause,
                    normalized=norm,
                    intent=intent,
                    recommended_cfg=cfg,
                    pause_after=pause,
                    syllable_estimate=_estimate_syllables(norm.voxcpm_text),
                    style_hint=hint,
                    voice_id=v_id,
                    speaker_label=s_lbl,
                    tempo_mul=tempo_mul,
                    gain_db=gain_db,
                    temp_offset=temp_off,
                    lead_pause_sec=lead_p,
                    explicit_pause_after=explicit_after,
                    overlap_prev_sec=ov_s if (len(chunks) > 0 or allow_initial_overlap) else 0.0,
                    cfg_max=cfg_max,
                )
            )
        return chunks

    def chunk_scenes(
        self,
        scenes: list[tuple[str, str] | tuple[str, str, str | None]],
        *,
        auto_en: bool = True,
        scene_pause: float = 0.65,
    ) -> list[SpeechChunk]:
        """Chunk a list of (scene_id, narration[, voice_id]) tuples from Vidempire project.json."""
        self.last_warnings = []
        all_chunks: list[SpeechChunk] = []
        shared_aliases: dict[str, tuple[str, str]] = {}
        for s_idx, item in enumerate(scenes):
            sid = item[0]
            narration = item[1]
            sc_voice = item[2] if len(item) >= 3 else None
            sc_chunks = self.chunk_text(
                narration,
                scene_id=sid,
                scene_voice_id=sc_voice,
                auto_en=auto_en,
                speaker_aliases=shared_aliases,
                allow_initial_overlap=bool(all_chunks),
                _reset_warnings=False,
            )
            if all_chunks and sc_chunks and sc_chunks[0].overlap_prev_sec > 0.01:
                all_chunks[-1].pause_after = 0.0
                all_chunks[-1].explicit_pause_after = True
            if (
                sc_chunks
                and s_idx < len(scenes) - 1
                and not sc_chunks[-1].explicit_pause_after
                and not sc_chunks[-1].raw_text.strip().endswith((",", ";", "\u2014", "\u2013"))
            ):
                sc_chunks[-1].pause_after = max(sc_chunks[-1].pause_after, scene_pause)
            all_chunks.extend(sc_chunks)
        for idx, ch in enumerate(all_chunks):
            ch.index = idx
        return all_chunks
