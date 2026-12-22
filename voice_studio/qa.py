"""Stage 3: Best-of-N Anti-Slur Pronunciation, Timbre & Acoustic Reranker.

Evaluates candidate takes using:
1. Acoustic integrity checks (RMS floor, zero clipping, speaking-rate bounds, tail completeness).
2. Local `whisper-large-v3-turbo` verification scored per *syllable*: a single wrong tone
   ('nồi' → 'nội') changes meaning, so it costs a full syllable error instead of the ~3% a
   character-level CER would give it. Concrete word pairs are logged for every mismatch.
3. ECAPA-TDNN speaker similarity against the profile reference (see `speaker.py`).

Automatic scores only pre-filter takes; the user's listening review overrides them (AGENTS.md).
"""
from __future__ import annotations

import difflib
import re
import unicodedata
from collections.abc import Mapping, Sequence
from dataclasses import asdict
from itertools import zip_longest

import numpy as np
from rapidfuzz.distance import Levenshtein

from .align import ctc_align_tokens_in_window
from .audio_flags import detect_flags
from .chunker import SpeechChunk
from .config import check_hardware, release_gpu_memory, resolve_whisper_path
from .engines.base import CandidateTake, EnglishSpan
from .normalizer import (
    STEM_SYMBOL_MAP, VI_LETTER_NAMES, VietnameseTextNormalizer, is_plausible_vietnamese_ascii_syllable,
    normalize_products,
)

_PUNCT_STRIP = re.compile(r"[^\wÀ-ỹ\s]+", re.UNICODE)
_ASR_NORM_SINGLETON: VietnameseTextNormalizer | None = None

# Score budget (out of 100). The review page badges a take "good" at >= GOOD_SCORE.
GOOD_SCORE = 92.0
EN_SPAN_RETRY = False  # Enable only after blind listening calibration.
SYLLABLE_ERROR_POINTS = 10.0     # one audible wrong/missing syllable drops a take below "good"
REGIONAL_ONSET_WEIGHT = 0.2      # tr/ch, s/x, d/gi/r spellings with identical rhyme+tone
EN_PHONETIC_WEIGHT = 0.2         # Whisper phonetic spelling quirks on <en> words ('phrasal' -> 'phresal'/'freso')
# Chunk-level ECAPA cosine vs the profile reference. Calibrated 2026-11-18 on 248 real takes in
# D:\AI\VoiceStudio\outputs: true speaker p5 = 0.61, median 0.76; 9,456 cross-speaker pairs p99 = 0.63.
# 0.55 flags 1.6% of genuine takes while catching 97.4% of impostor-level drift.
TIMBRE_WARN = 0.55
TIMBRE_PENALTY_SLOPE = 60.0
TIMBRE_PENALTY_MAX = 40.0


def _get_asr_normalizer() -> VietnameseTextNormalizer:
    global _ASR_NORM_SINGLETON
    if _ASR_NORM_SINGLETON is None:
        _ASR_NORM_SINGLETON = VietnameseTextNormalizer(for_asr=True)
    return _ASR_NORM_SINGLETON


# Transcript-only aliases. Never merge pronunciation exceptions into this table.
asr_aliases: dict[str, str] = {
    "km": "ki lô mét",
    "cm": "xăng ti mét",
    "mm": "mi li mét",
    "m": "mét",
    "kg": "ki lô gam",
    "mg": "mi li gam",
    "g": "gam",
    "ml": "mi li lít",
    "l": "lít",
    "hz": "héc",
    "khz": "ki lô héc",
    "mhz": "mê ga héc",
    "db": "đê xi ben",
    "s": "giây",
    "ms": "mi li giây",
    "h": "giờ",
    "w": "oát",
    "kw": "ki lô oát",
    "v": "vôn",
}

_REGIONAL_ONSET_GROUPS = (
    ("tr", "ch"),
    ("s", "x"),
    ("d", "gi", "r"),
)


def _is_regional_onset_homophone(w1: str, w2: str) -> bool:
    """Return True when two Vietnamese syllables share 100% identical vowel, tone mark, and coda,
    differing ONLY in natural Northern/Southern merged onset orthography (e.g. 'trọn'/'chọn', 'giây'/'dây')."""
    a = unicodedata.normalize("NFC", w1.lower().strip())
    b = unicodedata.normalize("NFC", w2.lower().strip())
    if a == b or not a or not b:
        return False
    for grp in _REGIONAL_ONSET_GROUPS:
        for p1 in grp:
            if not a.startswith(p1):
                continue
            r1 = a[len(p1):]
            if not r1:
                continue
            for p2 in grp:
                if p1 != p2 and b.startswith(p2) and b[len(p2):] == r1:
                    return True
    return False


def _en_phonetic_skeleton(word: str) -> str:
    """Consonant-preserving phonetic skeleton for English words (vowels collapsed to 'V').

    Matches pure vowel/schwa spelling variants ('phrasal' -> 'phresal'/'freso'/'fraser') while
    strictly rejecting added or dropped consonants ('to' -> 'tool', 'forward' -> 'forwards').
    """
    s = word.lower().strip()
    s = s.replace("ph", "f").replace("ck", "k").replace("qu", "kw")
    s = s.replace("z", "s").replace("c", "k")
    s = re.sub(r"([a-z])\1+", r"\1", s)
    if len(s) >= 5:
        s = re.sub(r"(?<=[^aeiouy])(?:al|el|ol|er|or|o)$", "a", s)
    s = re.sub(r"[aeiouy]+", "V", s)
    return s


def _is_english_asr_near_match(exp_w: str, act_w: str, *, english_words: set[str] | None = None) -> bool:
    """True when `exp_w` is an English content word (>=4 chars, never Vietnamese) and `act_w` has the
    exact same consonant phonetic skeleton (e.g. 'phrasal' vs 'phresal'/'freso'/'fraser'), never when
    consonants or syllables are added/dropped ('to' -> 'tool', 'forward' -> 'forwards')."""
    e = unicodedata.normalize("NFC", exp_w.lower().strip())
    a = unicodedata.normalize("NFC", act_w.lower().strip())
    if not e or not a or e == a or not e.isascii() or not e.isalpha() or len(e) < 4:
        return False
    if english_words is not None:
        if e not in english_words:
            return False
    else:
        if is_plausible_vietnamese_ascii_syllable(e):
            return False
    sk_e, sk_a = _en_phonetic_skeleton(e), _en_phonetic_skeleton(a)
    return bool(sk_e and sk_a and sk_e == sk_a)


def _expand_asr_spoken_equivalents(text: str) -> str:
    """Convert Whisper's written digits, units, and algebraic shorthand ('343m', '54 km', '25 độ C', '4AC')
    into their spoken Vietnamese word equivalents so accurate readings get CER = 0.0."""
    s = unicodedata.normalize("NFC", text or "").replace("−", " trừ ")
    s = normalize_products(s)
    if re.search(r"[×²³]", s):
        return _get_asr_normalizer().normalize(s, auto_en=False).voxcpm_text
    # Expand compound units before single-letter names turn m/s into "mét trên ét".
    for pattern, replacement in STEM_SYMBOL_MAP:
        s = pattern.sub(replacement, s)
    s = re.sub(r"\bđộ\s+c\b", "độ xê", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(\d+)\s*m\s+bình\s+phương\b", r"\1 mét bình phương", s, flags=re.IGNORECASE)
    # Expand attached or spaced numeric units ('343m', '54 km', '20s', '5g') BEFORE algebraic variables,
    # without spelling out ordinary Vietnamese words after spaces (e.g. '3 nha', '5 em', '10 con').
    def _expand_num_suffix(m: re.Match[str]) -> str:
        num_s, sep_s, word_s = m.group(1), m.group(2), m.group(3)
        low_w = word_s.lower()
        if low_w in asr_aliases:
            return f"{num_s} {asr_aliases[low_w]}"
        if sep_s and word_s.islower() and is_plausible_vietnamese_ascii_syllable(low_w):
            return m.group(0)
        return f"{num_s} " + " ".join(VI_LETTER_NAMES.get(ch.lower(), ch) for ch in word_s)

    s = re.sub(r"\b(\d+(?:[.,]\d+)?)(\s*)([A-Za-z]{1,3})\b", _expand_num_suffix, s)
    # Standalone single-letter algebraic variables (B bình phương -> bê bình phương), never English contractions ('s, 't)
    s = re.sub(
        r"(?<![A-Za-zÀ-ỹ0-9'’])([b-df-hj-np-tv-xzB-DF-HJ-NP-TV-XZ])(?![A-Za-zÀ-ỹ0-9'’])",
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


def _expand_bilingual_digits(transcript: str, chunk: SpeechChunk) -> str:
    """Disambiguate digits inside English phrases before Vietnamese ASR normalization.

    Keep Whisper's actual numbers. Use the surrounding English text in the same
    span, including paired numbers joined by "and", "or" or "to".
    """
    if not chunk.normalized.has_english or not re.search(r"\d", transcript):
        return transcript
    contexts = [
        normalize_for_compare(span.text).split()
        for span in chunk.normalized.spans if span.lang == "en"
    ]

    def number_pair(m: re.Match[str]) -> str:
        left, joiner, right = m.groups()
        if not any(joiner.lower() in words[1:-1] for words in contexts):
            return m.group(0)
        if any(int(n) > 100 or str(int(n)) != n for n in (left, right)):
            return m.group(0)
        tag = f"<en>{left} {joiner} {right}</en>"
        return _get_asr_normalizer().normalize(tag, auto_en=False).voxcpm_text

    transcript = re.sub(r"(?<![\d.,])\b(\d{1,3})\s+(and|or|to)\s+(\d{1,3})\b(?![.,]\d)",
                        number_pair, transcript, flags=re.IGNORECASE)

    def expand(m: re.Match[str]) -> str:
        before, digits, after = m.groups()
        if int(digits) > 100 or str(int(digits)) != digits:
            return m.group(0)
        for words in contexts:
            if any(w == before.lower() and after.lower() in words[i + 2:i + 4] for i, w in enumerate(words)):
                spoken = _get_asr_normalizer().normalize(f"<en>{digits}</en>", auto_en=False).voxcpm_text
                return f"{before} {spoken}"
        return m.group(0)

    # The following word can also be the start of the next match.
    return re.sub(
        r"\b([a-zA-Z]+)\s+(\d{1,3})(?=\s+([a-zA-Z]+)\b)",
        expand,
        transcript,
    )


_NUMBERS = set("""
    không một mốt hai ba bốn tư năm lăm sáu bảy bẩy tám chín mười mươi trăm nghìn ngàn triệu tỷ tỉ lẻ linh phẩy
    zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen
    seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million
""".split())
_OPERATORS = set("nhân × chia cộng trừ bằng lớn nhỏ hơn trên phần mũ".split())
_UNITS = {word for name in asr_aliases.values() for word in name.split()}
_UNITS.update("vuông khối độ phút ngày tấn tạ yến đồng ôm ampe niu tơn jun".split())
_OPERANDS = _NUMBERS | set(VI_LETTER_NAMES.values()) | {"pi", "bình", "căn", "sin", "cos", "tan", "góc"}
_CALL_TO_ACTION = re.compile(r"\b(?:đăng k[ýí] kênh|subscribe|like và share)\b")


def _between_operands(words: list[str], i: int) -> bool:
    return 0 < i < len(words) - 1 and words[i - 1] in _OPERANDS and words[i + 1] in _OPERANDS


def _comparison_tokens(expected: str, actual: str, expand_asr: bool) -> tuple[list[str], list[str]]:
    # The pipeline supplies spoken text. Also accept written expressions in standalone comparisons.
    written = expand_asr and bool(re.search(r"\d|\b[xX]\b|[+×*÷=−²³]|[<>](?!/?[a-z]+>)", expected))
    exp = normalize_for_compare(expected, expand_asr=written).split()
    if not expand_asr:
        return exp, normalize_for_compare(actual).split()

    # Preserve the distinction between a written x and a literal spoken "ích".
    # Only the source can authorize interpreting either symbol as multiplication.
    pieces = re.split(r"(\b[xX]\b|×)", actual) if "nhân" in exp or "×" in actual else [actual]
    act = []
    written_x = set()
    for n, piece in enumerate(pieces):
        if n % 2:
            written_x.add(len(act))
            act.append("×" if piece == "×" else "ích")
        else:
            act.extend(normalize_for_compare(piece, expand_asr=True).split())

    if written_x or "sin" in exp:
        matcher = difflib.SequenceMatcher(a=exp, b=act, autojunk=False)
        for tag, i, end, j, stop in matcher.get_opcodes():
            if tag != "replace":
                continue
            for a, b in zip(range(i, end), range(j, stop)):
                if exp[a] == "nhân" and b in written_x:
                    if _between_operands(exp, a) and _between_operands(act, b):
                        act[b] = "nhân"
                elif exp[a] == "sin" and act[b] == "xin":
                    if a + 1 < len(exp) and exp[a + 1] in _OPERANDS:
                        act[b] = "sin"
    return exp, act


def accept_heard(expected: list[str], actual: list[str], accepts: Mapping[str, Sequence[str]]) -> list[str]:
    """Allow complete ASR alternatives for expected spoken phrases only."""
    positions = {}
    for phrase, variants in sorted(accepts.items(), key=lambda item: -len(item[0])):
        words = normalize_for_compare(phrase).split()
        for i in range(len(expected)):
            if words and expected[i:i + len(words)] == words:
                positions.setdefault(i, (words, variants))
    return _accept_at(expected, actual, positions)


def _accept_at(expected: list[str], actual: list[str],
               positions: dict[int, tuple[list[str], Sequence[str]]]) -> list[str]:
    """Word edit alignment with zero-cost edges for declared alternatives at their exact offsets."""
    if not positions or expected == actual:
        return actual
    n, m = len(expected), len(actual)
    costs = [list(range(m + 1))] + [[i] + [0] * m for i in range(1, n + 1)]
    previous = {}
    endings = {}
    for start, (words, variants) in positions.items():
        if words and expected[start:start + len(words)] == words:
            for variant in variants:
                heard = normalize_for_compare(variant, expand_asr=True).split()
                if heard:
                    endings.setdefault(start + len(words), []).append((start, heard))
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            cost, a, b = min(
                (costs[i - 1][j - 1] + (expected[i - 1] != actual[j - 1]), i - 1, j - 1),
                (costs[i - 1][j] + 1, i - 1, j),
                (costs[i][j - 1] + 1, i, j - 1),
            )
            for start, heard in endings.get(i, ()):
                k = j - len(heard)
                if k >= 0 and actual[k:j] == heard and costs[start][k] < cost:
                    cost, a, b = costs[start][k], start, k
                    previous[i, j] = (a, b, True)
            costs[i][j] = cost
            previous.setdefault((i, j), (a, b, False))
    result = actual.copy()
    i, j = n, m
    while i and j:
        a, b, accepted = previous[i, j]
        if accepted:
            result[b:j] = expected[a:i]
        i, j = a, b
    return result


def _protected_rule(words: list[str], index: int) -> str | None:
    word = words[index]
    if word.isnumeric() or word in _NUMBERS:
        return "number"
    if word in _OPERATORS:
        return "operator"
    if word in _UNITS or words[index:index + 3] == ["xen", "ti", "mét"]:
        return "unit"
    if index and words[index - 1] == "độ" and word in {"xê", "ép", "ca"}:
        return "unit"
    if word in {"bình", "phương"} and "giây" in words[max(0, index - 2):index]:
        return "unit"
    return None


def _regional_variant(expected: str, heard: str, protected: str | None) -> bool:
    if {expected, heard} == {"trừ", "chừ"}:
        return True
    return not protected and _is_regional_onset_homophone(expected, heard)


def _word_changes(exp: list[str], act: list[str]):
    matcher = difflib.SequenceMatcher(a=exp, b=act, autojunk=False)
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag != "equal":
            yield i1, j1, exp[i1:i2], act[j1:j2]


def _diff_note(exp: list[str], act: list[str]) -> str:
    return f"'{' '.join(exp) or '∅'}' → ASR nghe '{' '.join(act) or '∅'}'"


def diff_words(expected: str, actual: str, *, expand_asr: bool = False) -> list[str]:
    """Return concrete word-by-word mismatches for transparent QA reporting."""
    exp, act = _comparison_tokens(expected, actual, expand_asr)
    return [_diff_note(e, a) for _, _, e, a in _word_changes(exp, act)]


def _syllable_errors_detail(
    exp_toks: list[str],
    act_toks: list[str],
    english_words: set[str] | None = None,
) -> tuple[float, list[str], int, list[dict]]:
    total = 0.0
    en_near_miss = 0
    notes = []
    mismatches = []
    for i, j, exp_seg, act_seg in _word_changes(exp_toks, act_toks):
        notes.append(_diff_note(exp_seg, act_seg))
        for k, (e, a) in enumerate(zip_longest(exp_seg, act_seg, fillvalue="")):
            protected = _protected_rule(exp_toks, i + k) if e else None
            if not protected and a:
                protected = _protected_rule(act_toks, j + k)
            if _regional_variant(e, a, protected):
                severity, rule = "soft", "regional_onset"
                total += REGIONAL_ONSET_WEIGHT
            elif protected:
                severity, rule = "critical", protected
                total += 1.0
            elif _is_english_asr_near_match(e, a, english_words=english_words):
                severity, rule = "info", "english_near_match"
                total += EN_PHONETIC_WEIGHT
                en_near_miss += 1
            else:
                severity, rule = "soft", "word_difference"
                total += 1.0
            mismatches.append(dict(expected=e, heard=a, severity=severity, rule=rule))
    return round(total, 3), notes, en_near_miss, mismatches


def syllable_errors(
    expected: str,
    actual: str,
    *,
    expand_asr: bool = True,
    english_words: set[str] | None = None,
) -> tuple[float, list[str]]:
    """Weighted syllable errors between the script and an ASR transcript, plus concrete word pairs."""
    exp, act = _comparison_tokens(expected, actual, expand_asr)
    total, notes, _, _ = _syllable_errors_detail(exp, act, english_words)
    return total, notes


def listen_only(take: CandidateTake) -> bool:
    """Do not infer a speech defect from a dubious transcript or regional spelling alone."""
    if getattr(take, "asr_unreliable", False):
        return True
    differences = getattr(take, "mismatches", [])
    return (bool(differences) and all(item["rule"] == "regional_onset" for item in differences)
            and not take.acoustic_penalty
            and (take.timbre_similarity is None or take.timbre_similarity >= TIMBRE_WARN))


def _suspect_count(take: CandidateTake) -> int:
    return sum(s.verdict == "suspect" for s in getattr(take, "english_spans", ()))


def take_needs_retry(take: CandidateTake) -> bool:
    """Only request another seed on reliable evidence."""
    if listen_only(take):
        return False
    if EN_SPAN_RETRY and _suspect_count(take):
        return True
    if take.total_score < GOOD_SCORE:
        return True
    if int(getattr(take, "en_near_miss", 0)) > 0:
        return True
    return take.timbre_similarity is not None and take.timbre_similarity < TIMBRE_WARN


def take_needs_review(take: CandidateTake) -> bool:
    """Listening cues are independent from the decision to synthesize another seed."""
    return (any(s.verdict != "ok" for s in getattr(take, "english_spans", ()))
            or take.needs_review or take_needs_retry(take) or getattr(take, "asr_unreliable", False)
            or bool(getattr(take, "audio_flags", [])) or bool(getattr(take, "mismatches", [])))


def restore_qa_details(take: CandidateTake, meta: dict) -> None:
    """Attach the same diagnostics to scored takes and restored WAVs."""
    take.asr_text_raw = meta.get("asr_text_raw", take.asr_text)
    take.asr_text_compared = meta.get("asr_text_compared", "")
    take.asr_unreliable = bool(meta.get("asr_unreliable"))
    take.mismatches = list(meta.get("mismatches") or [])
    take.audio_flags = list(meta.get("audio_flags") or [])
    take.english_spans = [EnglishSpan(**s) for s in meta.get("english_spans") or []]


def qa_details(take: CandidateTake) -> dict:
    """Shared additive fields for both caches and both manifest formats."""
    return {
        "asr_text_raw": getattr(take, "asr_text_raw", take.asr_text),
        "asr_text_compared": getattr(take, "asr_text_compared", ""),
        "asr_unreliable": getattr(take, "asr_unreliable", False),
        "mismatches": getattr(take, "mismatches", []),
        "audio_flags": getattr(take, "audio_flags", []),
        "english_spans": [asdict(s) for s in getattr(take, "english_spans", ())],
    }


def rank_key(take: CandidateTake, *, naturalness_rerank: bool = False) -> tuple:
    """Sort key (use with reverse=True): best score, zero English near-miss, closest timbre, fewest errors, shortest."""
    timbre = take.timbre_similarity if take.timbre_similarity is not None else 0.0
    suspects = (-_suspect_count(take),) if EN_SPAN_RETRY else ()
    if naturalness_rerank:
        # Within each bucket a cleaner transcript always wins the MOS tie-break.
        return (round(take.total_score/5), *suspects, -take.en_near_miss, -take.syllable_errors,
                take.naturalness or 0., timbre, -take.cer_score, -take.duration_sec)
    return (
        take.total_score,
        *suspects,
        -int(getattr(take, "en_near_miss", 0)),
        timbre,
        -take.syllable_errors,
        -take.cer_score,
        -take.duration_sec,
    )


def _isolated_splice_tail(take: CandidateTake) -> float | None:
    """Locate a short voiced island after the English line. Never strip audio here."""
    if not take.mode_used.startswith("voxcpm2:bilingual_splice"):
        return None
    hop = max(1, take.sample_rate // 100)
    samples = take.samples[-2 * take.sample_rate:]
    frames = samples[:len(samples) // hop * hop].reshape(-1, hop)
    if len(frames) < 60:
        return None
    levels = np.sqrt(np.mean(frames ** 2, axis=1))
    active = np.flatnonzero(levels > max(0.006, float(levels.max()) * 0.045))
    breaks = np.flatnonzero(np.diff(active) >= 31)
    if not len(breaks):
        return None
    tail = active[breaks[-1] + 1:]
    # A separate burst at speech level after >=300 ms silence can escape Whisper.
    if 10 <= tail[-1] - tail[0] + 1 <= 42 and len(tail) >= 8 and levels[tail].max() > levels.max() * 0.22:
        return (len(take.samples) - len(samples) + int(tail[0]) * hop) / take.sample_rate
    return None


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
        ref_embedding: np.ndarray | None = None,
        speaker_encoder=None,
        naturalness_rerank: bool = False,
    ) -> list[CandidateTake]:
        """Populate QA fields on all takes and return them sorted best-first.

        `speaker_encoder.embed(samples, sr)` + `ref_embedding` (both L2-normalized) enable the timbre check;
        without them `timbre_similarity` stays None (unknown) instead of pretending to be a perfect match.
        """
        expected = chunk.normalized.voxcpm_text
        en_words: set[str] = set()
        for sp in chunk.normalized.spans:
            if sp.lang == "en":
                en_words.update(normalize_for_compare(sp.text).split())

        if use_asr:
            self.load()

        for take in takes:
            ac_pen, ac_notes = evaluate_acoustics(take, chunk.syllable_estimate)
            spans = chunk.normalized.spans
            if spans and spans[-1].lang == "en" and len(spans[-1].text.split()) >= 4:
                tail = _isolated_splice_tail(take)
                if tail is not None:
                    ac_pen += 10.0
                    ac_notes.append(f"Nghi có tiếng thừa sau câu tiếng Anh ở giây {tail:.2f}, cần nghe lại")
            take.timbre_similarity = None
            if ref_embedding is not None and speaker_encoder is not None and len(take.samples) > 0:
                try:
                    emb = speaker_encoder.embed(take.samples, take.sample_rate)
                    sim = float(np.clip(np.dot(np.asarray(ref_embedding, dtype=np.float32), emb), -1.0, 1.0))
                    take.timbre_similarity = round(sim, 4)
                    if sim < TIMBRE_WARN:
                        drift_pen = min(TIMBRE_PENALTY_MAX, (TIMBRE_WARN - sim) * TIMBRE_PENALTY_SLOPE)
                        ac_pen = round(ac_pen + drift_pen, 2)
                        ac_notes.append(f"Màu giọng lệch mẫu tham chiếu (ECAPA {sim:.2f} < {TIMBRE_WARN:.2f})")
                except Exception as exc:  # never let the timbre probe kill a synthesis job
                    ac_notes.append(f"Không đo được màu giọng: {exc}")

            take.acoustic_penalty = ac_pen
            take.qa_notes = list(ac_notes)
            take.syllable_errors = 0.0
            take.en_near_miss = 0
            take.asr_text = ""
            take.cer_score = 0.0
            restore_qa_details(take, {})
            take.audio_flags = detect_flags(take.samples, take.sample_rate)
            for flag in take.audio_flags[:4]:
                take.qa_notes.append(f"Nghe lại ở {flag['start_sec']:.3f} s — {flag['detail']}")

            cer = 0.0
            if use_asr and self._asr is not None and ac_pen < 80.0:
                gen_kw: dict = {"task": "transcribe", "num_beams": 3}
                if not chunk.normalized.has_english:
                    gen_kw["language"] = "vietnamese"
                res = self._asr(
                    {"array": take.samples, "sampling_rate": take.sample_rate},
                    batch_size=1,
                    num_workers=0,
                    return_timestamps=False,
                    generate_kwargs=gen_kw,
                )
                take.asr_text_raw = str(res.get("text", ""))
                take.asr_text = take.asr_text_raw.strip()
                extra = set(_CALL_TO_ACTION.findall(normalize_for_compare(take.asr_text))) - set(
                    _CALL_TO_ACTION.findall(normalize_for_compare(expected))
                )
                take.asr_unreliable = bool(extra)
                if extra:
                    take.qa_notes.append("Bản chép có thể bịa lời kêu gọi, cần nghe đối chiếu trước khi quyết định.")
                spoken_asr = _expand_bilingual_digits(take.asr_text, chunk)
                exp_toks, act_toks = _comparison_tokens(expected, spoken_asr, True)
                if chunk.normalized.heard_at:
                    act_toks = _accept_at(exp_toks, act_toks, {
                        i: (normalize_for_compare(term.say).split(), term.heard)
                        for i, term in chunk.normalized.heard_at.items()
                    })
                exp_norm = " ".join(exp_toks)
                act_norm = take.asr_text_compared = " ".join(act_toks)

                # Relax ONLY pure regional homophone spellings ('trọn' vs 'chọn')
                # where vowel, coda, and Vietnamese tone mark are 100% identical!
                if len(exp_toks) == len(act_toks) and exp_toks != act_toks:
                    canonical_act = [
                        e_w if _regional_variant(e_w, a_w, _protected_rule(exp_toks, i) or _protected_rule(act_toks, i))
                        else a_w for i, (e_w, a_w) in enumerate(zip(exp_toks, act_toks))
                    ]
                    canon_str = " ".join(canonical_act)
                    raw_cer = float(Levenshtein.normalized_distance(exp_norm, act_norm)) if exp_norm else 0.0
                    canon_cer = float(Levenshtein.normalized_distance(exp_norm, canon_str)) if exp_norm else 0.0
                    cer = canon_cer + (raw_cer - canon_cer) * 0.2
                else:
                    cer = float(Levenshtein.normalized_distance(exp_norm, act_norm)) if exp_norm else 0.0

                take.cer_score = round(cer, 4)
                syl_err, notes, en_nm, take.mismatches = _syllable_errors_detail(
                    exp_toks, act_toks,
                    english_words=en_words if chunk.normalized.has_english else None,
                )
                take.syllable_errors = syl_err
                take.en_near_miss = en_nm
                take.qa_notes.extend(notes[:4])

            # Total score out of 100: syllable errors (tone errors included) + acoustic/timbre penalties
            take.total_score = round(max(0.0, 100.0 - SYLLABLE_ERROR_POINTS * take.syllable_errors - ac_pen), 2)

        if naturalness_rerank:
            score_naturalness(takes)
        return sorted(takes, key=lambda t: rank_key(t, naturalness_rerank=naturalness_rerank), reverse=True)


def score_naturalness(takes) -> None:
    from .naturalness import get_scorer
    scorer = get_scorer()
    if scorer.backend in ("utmosv2", "dnsmos"):
        for take in takes:
            if take.naturalness is None:
                take.naturalness = scorer.score(take.samples, take.sample_rate)


def check_english_spans(take: CandidateTake, chunk: SpeechChunk, asr, *,
                        align=ctc_align_tokens_in_window) -> list[EnglishSpan]:
    """Probe spoken spans on this WAV. Keep the original subtitle tokens and score intact."""
    norm = chunk.normalized
    tokens, ranges = [], []
    for span in norm.spans:
        words = normalize_for_compare(span.text).split()
        if span.lang == "en" and words:
            ranges.append((span.text.strip(), len(tokens), len(tokens) + len(words)))
        tokens.extend(words)
    if not ranges:
        return []

    sr = take.sample_rate
    duration = len(take.samples) / sr
    try:
        times = align(take.samples, sr, tokens, 0., duration) if asr is not None else None
    except (RuntimeError, ValueError, OSError):
        times = None

    def listen(samples):
        try:
            result = asr({"array": samples, "sampling_rate": sr}, batch_size=1, num_workers=0,
                         return_timestamps=False, generate_kwargs={"language": "en", "task": "transcribe"})
            return normalize_for_compare(_expand_bilingual_digits(result["text"], chunk)).split()
        except (RuntimeError, ValueError, KeyError, OSError):
            return None

    results = []
    whole = None
    listened = False
    for text, i, j in ranges:
        if not times or len(times) != len(tokens) or not 0 <= times[i].t0 < times[j - 1].t1 <= duration:
            results.append(EnglishSpan(text, "", 0., 0., "unmeasured"))
            continue
        start, end = times[i].t0, times[j - 1].t1
        short = len(text.split()) <= 2
        a = max(0, round((start - (.25 if short else .04)) * sr))
        b = round((end + (.25 if short else .05)) * sr)
        local = listen(take.samples[a:b])
        if short and not listened:
            whole = listen(take.samples)
            listened = True

        expected = tokens[i:j]
        accepts = {k - i: (normalize_for_compare(t.say).split(), t.heard)
                   for k, t in norm.heard_at.items() if i <= k < j}
        # Padding and the full sentence can include neighbouring words. Compare
        # contiguous tokens, never a substring ("was" in "wasp").
        best, distance = [], float("inf")
        samples = [local, whole] if short else [local]
        for actual in samples:
            if not actual:
                continue
            compared = _accept_at(expected, actual, accepts)
            # Preserve what Whisper actually heard when a declared spelling matched.
            if compared != actual and compared == expected:
                best, distance = actual, 0
                break
            if short:
                windows = [compared[k:k + len(expected)] for k in range(max(1, len(compared) - len(expected) + 1))]
            else:
                windows = [compared]
            for words in windows:
                error = Levenshtein.distance(expected, words)
                if error < distance:
                    best, distance = words, error
        verdict = "ok" if distance == 0 else "suspect" if all(samples) else "unmeasured"
        results.append(EnglishSpan(text, " ".join(best), start, end, verdict))
    return results
