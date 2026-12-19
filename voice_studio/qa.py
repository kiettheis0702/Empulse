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

import numpy as np
from rapidfuzz.distance import Levenshtein

from .chunker import SpeechChunk
from .config import check_hardware, release_gpu_memory, resolve_whisper_path
from .engines.base import CandidateTake
from .normalizer import VI_LETTER_NAMES, VietnameseTextNormalizer, is_plausible_vietnamese_ascii_syllable

_PUNCT_STRIP = re.compile(r"[^\wÀ-ỹ\s]+", re.UNICODE)
_ASR_NORM_SINGLETON: VietnameseTextNormalizer | None = None

# Score budget (out of 100). The review page badges a take "good" at >= GOOD_SCORE.
GOOD_SCORE = 92.0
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
        _ASR_NORM_SINGLETON = VietnameseTextNormalizer()
    return _ASR_NORM_SINGLETON


_ASR_UNIT_WORDS: dict[str, str] = {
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
    s = unicodedata.normalize("NFC", text or "")
    s = re.sub(r"\bđộ\s+c\b", "độ xê", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(\d+)\s*m\s+bình\s+phương\b", r"\1 mét bình phương", s, flags=re.IGNORECASE)
    # Expand attached or spaced numeric units ('343m', '54 km', '20s', '5g') BEFORE algebraic variables,
    # without spelling out ordinary Vietnamese words after spaces (e.g. '3 nha', '5 em', '10 con').
    def _expand_num_suffix(m: re.Match[str]) -> str:
        num_s, sep_s, word_s = m.group(1), m.group(2), m.group(3)
        low_w = word_s.lower()
        if low_w in _ASR_UNIT_WORDS:
            return f"{num_s} {_ASR_UNIT_WORDS[low_w]}"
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


def _syllable_errors_detail(
    expected: str,
    actual: str,
    *,
    expand_asr: bool = True,
    english_words: set[str] | None = None,
) -> tuple[float, list[str], int]:
    exp_toks = normalize_for_compare(expected).split()
    act_toks = normalize_for_compare(actual, expand_asr=expand_asr).split()
    matcher = difflib.SequenceMatcher(a=exp_toks, b=act_toks, autojunk=False)
    total = 0.0
    en_near_miss = 0
    notes: list[str] = []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        exp_seg = exp_toks[i1:i2]
        act_seg = act_toks[j1:j2]
        for k in range(max(len(exp_seg), len(act_seg))):
            if k < len(exp_seg) and k < len(act_seg) and _is_regional_onset_homophone(exp_seg[k], act_seg[k]):
                total += REGIONAL_ONSET_WEIGHT
            elif (
                k < len(exp_seg)
                and k < len(act_seg)
                and _is_english_asr_near_match(exp_seg[k], act_seg[k], english_words=english_words)
            ):
                total += EN_PHONETIC_WEIGHT
                en_near_miss += 1
            else:
                total += 1.0
        notes.append(f"'{' '.join(exp_seg) or '∅'}' → ASR nghe '{' '.join(act_seg) or '∅'}'")
    return round(total, 3), notes, en_near_miss


def syllable_errors(
    expected: str,
    actual: str,
    *,
    expand_asr: bool = True,
    english_words: set[str] | None = None,
) -> tuple[float, list[str]]:
    """Weighted syllable errors between the script and an ASR transcript, plus concrete word pairs."""
    total, notes, _ = _syllable_errors_detail(
        expected, actual, expand_asr=expand_asr, english_words=english_words
    )
    return total, notes


def take_needs_retry(take: CandidateTake) -> bool:
    """True when a take is below the 'good' bar: audible syllable errors, English near-miss, timbre drift or acoustic faults."""
    if take.total_score < GOOD_SCORE:
        return True
    if int(getattr(take, "en_near_miss", 0)) > 0:
        return True
    return take.timbre_similarity is not None and take.timbre_similarity < TIMBRE_WARN


def rank_key(take: CandidateTake, *, naturalness_rerank: bool = False) -> tuple:
    """Sort key (use with reverse=True): best score, zero English near-miss, closest timbre, fewest errors, shortest."""
    timbre = take.timbre_similarity if take.timbre_similarity is not None else 0.0
    if naturalness_rerank:
        # Within each bucket a cleaner transcript always wins the MOS tie-break.
        return (round(take.total_score/5), -take.en_near_miss, -take.syllable_errors,
                take.naturalness or 0., timbre, -take.cer_score, -take.duration_sec)
    return (
        take.total_score,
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
        exp_norm = normalize_for_compare(expected)
        exp_toks = exp_norm.split()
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
                take.asr_text = str(res.get("text", "")).strip()
                spoken_asr = _expand_bilingual_digits(take.asr_text, chunk)
                act_norm = normalize_for_compare(spoken_asr, expand_asr=True)
                act_toks = act_norm.split()

                # Relax ONLY pure regional homophone spellings ('trọn' vs 'chọn', 'giây' vs 'dây')
                # where vowel, coda, and Vietnamese tone mark are 100% identical!
                if len(exp_toks) == len(act_toks) and exp_toks != act_toks:
                    canonical_act = [
                        e_w if _is_regional_onset_homophone(e_w, a_w) else a_w
                        for e_w, a_w in zip(exp_toks, act_toks)
                    ]
                    canon_str = " ".join(canonical_act)
                    raw_cer = float(Levenshtein.normalized_distance(exp_norm, act_norm)) if exp_norm else 0.0
                    canon_cer = float(Levenshtein.normalized_distance(exp_norm, canon_str)) if exp_norm else 0.0
                    cer = canon_cer + (raw_cer - canon_cer) * 0.2
                else:
                    cer = float(Levenshtein.normalized_distance(exp_norm, act_norm)) if exp_norm else 0.0

                take.cer_score = round(cer, 4)
                syl_err, mismatches, en_nm = _syllable_errors_detail(
                    expected,
                    spoken_asr,
                    expand_asr=True,
                    english_words=en_words if chunk.normalized.has_english else None,
                )
                take.syllable_errors = syl_err
                take.en_near_miss = en_nm
                if mismatches:
                    take.qa_notes.extend(mismatches[:4])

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


def probe_english_spans(take: CandidateTake, chunk: SpeechChunk, asr) -> list[str]:
    """Listen again in English using the selected take's aligned word times. Never adjust Vietnamese scores."""
    from difflib import SequenceMatcher

    wrong = []
    raw = re.sub(r"\[[^\]]+\]|</?math>", "", chunk.raw_text, flags=re.I)
    for match in re.finditer(r"<en>(.*?)</en>", raw, re.I | re.S):
        expected = normalize_for_compare(match.group(1)).split()
        if len(expected) < 3:
            continue
        start = len(re.sub(r"</?en>", "", raw[:match.start()], flags=re.I).split())
        last = start + len(match.group(1).split()) - 1
        if not asr or last >= len(take.word_times):
            take.needs_review = True
            take.qa_notes.append("Thiếu mốc từ để kiểm tra đoạn tiếng Anh.")
            continue
        a = max(0, round((take.word_times[start][0] - .04) * take.sample_rate))
        b = round((take.word_times[last][1] + .05) * take.sample_rate)
        try:
            response = asr({"array": take.samples[a:b], "sampling_rate": take.sample_rate},
                           batch_size=1, num_workers=0, return_timestamps=False,
                           generate_kwargs={"language": "en", "task": "transcribe"})
            actual = normalize_for_compare(response["text"]).split()
        except (RuntimeError, ValueError, KeyError) as exc:
            take.qa_notes.append(f"Không kiểm tra được đoạn tiếng Anh: {exc}")
            take.needs_review = True
            continue
        for tag, i, j, m, n in SequenceMatcher(a=expected, b=actual).get_opcodes():
            if tag != "equal":
                wrong.extend(expected[i:j] or actual[m:n])
                take.qa_notes.append(f"Nghe lại tiếng Anh: {' '.join(expected[i:j])} / ASR: {' '.join(actual[m:n])}")
                take.needs_review = True
    return wrong
