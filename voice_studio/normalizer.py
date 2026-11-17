"""Vietnamese & STEM Educational Text Normalizer (Vbee-inspired + Rust sea-g2p).

Solves the key Vietnamese TTS failure modes:
1. Numbers, decimals, percentages, dates, currencies, Roman numerals in Vietnamese context.
2. Math & Physics symbols/units (x², b² - 4ac, √, Δ, π, ≥, ≤, ≈, m/s², km/h, kg/m³, °C).
3. Vietnamese abbreviations & domain terms (THPT, SGK, TP.HCM, GD&ĐT, Ác-si-mét...).
4. Smart English code-switching detection (<en>...</en>) using Vietnamese phonotactics
   while keeping everyday assimilated loanwords ("video", "logo", "tiktok") in natural flow.
"""
from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from typing import Literal

from sea_g2p import Normalizer as SeaNormalizer

from .config import STUDIO_DATA_ROOT

# ---------------------------------------------------------------------------
# Curated Vietnamese Abbreviations & STEM Symbols
# ---------------------------------------------------------------------------

DEFAULT_VI_ABBREVIATIONS: dict[str, str] = {
    "THPT": "trung học phổ thông",
    "THCS": "trung học cơ sở",
    "SGK": "sách giáo khoa",
    "SBT": "sách bài tập",
    "GD&ĐT": "giáo dục và đào tạo",
    "BGD": "bộ giáo dục",
    "ĐHQG": "đại học quốc gia",
    "ĐHBK": "đại học bách khoa",
    "TP.HCM": "thành phố Hồ Chí Minh",
    "TPHCM": "thành phố Hồ Chí Minh",
    "HN": "Hà Nội",
    "VN": "Việt Nam",
    "NXB": "nhà xuất bản",
    "ĐK": "điều kiện",
    "ĐKXĐ": "điều kiện xác định",
    "PT": "phương trình",
    "BPT": "bất phương trình",
    "HPT": "hệ phương trình",
    "GTLN": "giá trị lớn nhất",
    "GTNN": "giá trị nhỏ nhất",
    "ƯCLN": "ước chung lớn nhất",
    "BCNN": "bội chung nhỏ nhất",
    "HĐH": "hệ điều hành",
    "VD": "ví dụ",
    # Thuật ngữ & tên riêng Khoa học tự nhiên phổ thông đọc theo chuẩn giáo viên Việt Nam
    "ferit": "phe rít",
    "Ferit": "Phe rít",
    "Curie": "Cu ri",
    "Newton": "Niu tơn",
    "Pascal": "Pát can",
    "Joule": "Giun",
    "Coulomb": "Cu lông",
    "Archimedes": "Ác si mét",
}

# Explicit STEM / Physics / Math symbols that sea-g2p might drop or need exact Vietnamese reading
STEM_SYMBOL_MAP: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r"°C\b"), " độ xê"),
    (re.compile(r"°F\b"), " độ ép"),
    (re.compile(r"°K\b"), " độ ca"),
    (re.compile(r"km/h\b", re.IGNORECASE), " ki lô mét trên giờ"),
    (re.compile(r"m/s²\b"), " mét trên giây bình phương"),
    (re.compile(r"m/s\^2\b"), " mét trên giây bình phương"),
    (re.compile(r"m/s\b"), " mét trên giây"),
    (re.compile(r"kg/m³\b"), " ki lô gam trên mét khối"),
    (re.compile(r"g/cm³\b"), " gam trên xăng ti mét khối"),
    (re.compile(r"\bcm³\b"), "xăng ti mét khối"),
    (re.compile(r"\bcm²\b"), "xăng ti mét vuông"),
    (re.compile(r"\bmm²\b"), "mi li mét vuông"),
    (re.compile(r"\bkm²\b"), "ki lô mét vuông"),
    (re.compile(r"\bm³\b"), "mét khối"),
    (re.compile(r"\bm²\b"), "mét vuông"),
    (re.compile(r"Δ"), " đen ta "),
    (re.compile(r"π"), " pi "),
    (re.compile(r"α"), " an pha "),
    (re.compile(r"β"), " bê ta "),
    (re.compile(r"γ"), " gam ma "),
    (re.compile(r"ω"), " ô mê ga "),
    (re.compile(r"Ω"), " ôm "),
    (re.compile(r"≥"), " lớn hơn hoặc bằng "),
    (re.compile(r"≤"), " nhỏ hơn hoặc bằng "),
    (re.compile(r"≠"), " khác "),
    (re.compile(r"≈"), " xấp xỉ "),
    (re.compile(r"±"), " cộng trừ "),
    (re.compile(r"∞"), " vô cùng "),
    (re.compile(r"⇒|->|→"), ", suy ra "),
    (re.compile(r"⇔|<->|↔"), " tương đương "),
]

SUBSCRIPT_MAP = str.maketrans("₀₁₂₃₄₅₆₇₈₉", "0123456789")

# Superscript powers outside <math> tags (e.g., 10⁻³, x², a³)
RE_POWER_NEG = re.compile(r"(\d+)\s*⁻([⁰¹²³⁴⁵⁶⁷⁸⁹]+)")
SUPERSCRIPT_DIGITS = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹", "0123456789")
RE_VAR_SQUARE = re.compile(r"\b([a-zA-Z])\s*²")
RE_VAR_CUBE = re.compile(r"\b([a-zA-Z])\s*³")
RE_SQRT_SIMPLE = re.compile(r"√\s*(\d+|[a-zA-Z]+)")

VI_LETTER_NAMES = {
    "a": "a", "b": "bê", "c": "xê", "d": "đê", "e": "e", "f": "ép",
    "g": "gờ", "h": "hát", "i": "i", "j": "gi", "k": "ca", "l": "lờ",
    "m": "mờ", "n": "nờ", "o": "o", "p": "pê", "q": "quy", "r": "rờ",
    "s": "ét", "t": "tê", "u": "u", "v": "vê", "w": "vê kép", "x": "ích",
    "y": "y", "z": "dét",
}

# ---------------------------------------------------------------------------
# Vietnamese Phonotactics vs English Code-Switching
# ---------------------------------------------------------------------------

# Words commonly used inside Vietnamese speech that sound MORE natural in flow
# when not hard-switched to an isolated American English voice segment.
ASSIMILATED_LOANWORDS = {
    "video", "videos", "logo", "alo", "ok", "okay", "cafe", "coffee", "auto",
    "studio", "mini", "pro", "vip", "top", "fan", "app", "web", "link", "wifi",
    "tik", "tok", "tiktok", "youtube", "facebook", "zalo", "google", "internet",
    "email", "gmail", "camera", "micro", "pin", "gas", "sô", "kê", "hit",
    "hot", "trend", "clip", "view", "like", "share", "comment", "vlog", "blog",
    "game", "gamer", "admin", "group", "page", "post", "tag", "tip", "tips",
    "full", "size", "form", "set", "bill", "ship", "code", "test", "file",
    "ion", "electron", "proton", "neutron", "photon", "laser", "plasma", "radar",
    "robot", "virus", "vitamin", "protein", "calo", "axit", "oxit", "vaccine",
    "watt", "volt", "ampere", "kelvin", "hertz",
}

# Multi-word or brand/academic English terms that MUST be pronounced in clean English
FORCE_ENGLISH_PHRASES = [
    "Empire Team",
    "phrasal verbs",
    "phrasal verb",
    "modal verbs",
    "modal verb",
    "present simple",
    "present continuous",
    "present perfect",
    "past simple",
    "past continuous",
    "past perfect",
    "future simple",
    "conditional sentence",
    "conditional sentences",
    "relative clause",
    "relative clauses",
    "passive voice",
    "reported speech",
    "gerund",
    "infinitive",
]

# Valid Vietnamese syllable check (ASCII-only words without diacritics)
_VI_ONSETS = (
    "ngh", "ng", "nh", "ch", "gh", "gi", "kh", "ph", "qu", "th", "tr",
    "b", "c", "d", "g", "h", "k", "l", "m", "n", "p", "r", "s", "t", "v", "x", "",
)
_VI_CODAS = ("nh", "ng", "ch", "c", "m", "n", "p", "t", "")
_VI_NUCLEI = {
    "a", "ai", "ao", "au", "ay",
    "e", "eo",
    "i", "ia", "ie", "ieu", "iu",
    "o", "oa", "oai", "oay", "oe", "oi",
    "u", "ua", "ue", "ui", "uo", "uoi", "uu", "uy", "uya", "uye", "uyu",
    "y", "ye", "yeu",
}

RE_VI_DIACRITIC = re.compile(
    r"[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđĐ]"
)
RE_EN_TAG = re.compile(r"<en>(.*?)</en>", re.IGNORECASE | re.DOTALL)
RE_MATH_TAG = re.compile(r"<math>(.*?)</math>", re.IGNORECASE | re.DOTALL)
RE_EMOTION_TAG = re.compile(r"\[(?:cười|cuoi|chuckle|thở dài|tho dai|sigh|hắng giọng|hang giong|clear throat)\]", re.IGNORECASE)
RE_ASCII_WORD = re.compile(r"\b[A-Za-z][A-Za-z'-]{1,24}\b")


def is_plausible_vietnamese_ascii_syllable(word: str) -> bool:
    """Return True if an ASCII word conforms to native Vietnamese syllable structure."""
    w = word.lower().strip("'-")
    if not w or not w.isalpha():
        return True
    if any(ch in w for ch in ("f", "j", "w", "z")):
        return False
    for onset in _VI_ONSETS:
        if w.startswith(onset):
            rest = w[len(onset):]
            if onset == "q":
                continue
            if onset == "qu":
                # 'qu' consumes the glide 'u', so nucleus follows directly
                pass
            for coda in _VI_CODAS:
                if coda and not rest.endswith(coda):
                    continue
                nucleus = rest[:-len(coda)] if coda else rest
                if nucleus in _VI_NUCLEI:
                    return True
    return False


@dataclass
class TextSpan:
    lang: Literal["vi", "en"]
    text: str


@dataclass
class NormalizedResult:
    original: str
    vieneu_text: str          # Preserves <en>...</en> and [cười]/[thở dài] for VieNeu-TTS v3 Turbo
    voxcpm_text: str          # Clean grapheme text with capitalization & expressive punctuation for VoxCPM2
    spans: list[TextSpan] = field(default_factory=list)
    has_english: bool = False
    warnings: list[str] = field(default_factory=list)


class VietnameseTextNormalizer:
    """Production normalizer bridging Vbee-style rules, STEM formulas, and sea-g2p."""

    def __init__(self, custom_lexicon_path: Path | None = None) -> None:
        self._sea = SeaNormalizer(lang="vi")
        self.abbreviations = dict(DEFAULT_VI_ABBREVIATIONS)
        lex_path = custom_lexicon_path or (STUDIO_DATA_ROOT / "custom_lexicon.json")
        if lex_path.exists():
            try:
                user_lex = json.loads(lex_path.read_text(encoding="utf-8"))
                if isinstance(user_lex, dict):
                    self.abbreviations.update(user_lex)
            except Exception:
                pass

    def _expand_abbreviations_and_stem(self, text: str) -> str:
        out = unicodedata.normalize("NFC", text)
        # Convert variable subscripts like x₁ -> x 1
        out = re.sub(
            r"\b([a-zA-Z])([₀₁₂₃₄₅₆₇₈₉]+)\b",
            lambda m: f"{VI_LETTER_NAMES.get(m.group(1).lower(), m.group(1))} {m.group(2).translate(SUBSCRIPT_MAP)}",
            out,
        )
        # Negative superscripts like 10⁻³ -> 10 mũ trừ 3
        out = RE_POWER_NEG.sub(
            lambda m: f"{m.group(1)} mũ trừ {m.group(2).translate(SUPERSCRIPT_DIGITS)}",
            out,
        )
        # Apply explicit STEM units and symbols before sea-g2p so nothing is silently stripped
        for pattern, replacement in STEM_SYMBOL_MAP:
            out = pattern.sub(replacement, out)

        # Standalone variable powers outside <math>: b² -> bê bình phương, x³ -> ích lập phương
        out = RE_VAR_SQUARE.sub(
            lambda m: f"{VI_LETTER_NAMES.get(m.group(1).lower(), m.group(1))} bình phương",
            out,
        )
        out = RE_VAR_CUBE.sub(
            lambda m: f"{VI_LETTER_NAMES.get(m.group(1).lower(), m.group(1))} lập phương",
            out,
        )
        out = RE_SQRT_SIMPLE.sub(
            lambda m: f"căn bậc hai của {m.group(1)}",
            out,
        )

        # Abbreviations (match whole token boundaries)
        for abbr, expanded in sorted(self.abbreviations.items(), key=lambda kv: -len(kv[0])):
            escaped = re.escape(abbr)
            out = re.sub(rf"(?<![\wÀ-ỹ]){escaped}(?![\wÀ-ỹ])", expanded, out)

        return re.sub(r"[ \t]{2,}", " ", out).strip()

    def auto_tag_english(self, text: str) -> str:
        """Wrap genuine English words/phrases in <en>...</en> while respecting existing tags."""
        # Protect existing <en>...</en>, <math>...</math>, and [emotion] blocks with placeholders
        protected: list[str] = []

        def _stash(match: re.Match[str]) -> str:
            idx = len(protected)
            protected.append(match.group(0))
            return f"__PROT{idx}__"

        work = RE_EN_TAG.sub(_stash, text)
        work = RE_MATH_TAG.sub(_stash, work)
        work = RE_EMOTION_TAG.sub(_stash, work)

        def _stash_raw(val: str) -> str:
            idx = len(protected)
            protected.append(val)
            return f"__PROT{idx}__"

        # 1. Force known multi-word English phrases
        for phrase in sorted(FORCE_ENGLISH_PHRASES, key=len, reverse=True):
            pat = re.compile(rf"(?<![A-Za-zÀ-ỹ])({re.escape(phrase)})(?![A-Za-zÀ-ỹ])", re.IGNORECASE)
            work = pat.sub(lambda m: _stash_raw(f"<en>{m.group(1)}</en>"), work)

        # 2. Detect standalone non-Vietnamese ASCII words (e.g. Grammar, Phrasal, Modal, Unit, Stream)
        def _check_word(match: re.Match[str]) -> str:
            word = match.group(0)
            if word.startswith("__PROT") and word.endswith("__"):
                return word
            low = word.lower()
            if low in ASSIMILATED_LOANWORDS:
                return word
            if RE_VI_DIACRITIC.search(word):
                return word
            if len(low) <= 2:
                return word
            if not is_plausible_vietnamese_ascii_syllable(low):
                return f"<en>{word}</en>"
            return word

        work = RE_ASCII_WORD.sub(_check_word, work)

        # Restore placeholders
        for idx in range(len(protected) - 1, -1, -1):
            work = work.replace(f"__PROT{idx}__", protected[idx])

        # Merge adjacent <en>word1</en> <en>word2</en> into single <en>word1 word2</en>
        work = re.sub(r"</en>(\s+)<en>", r"\1", work, flags=re.IGNORECASE)
        return work

    @staticmethod
    def _restore_expressive_punctuation_and_case(original: str, normalized: str) -> str:
        """Keep terminal ?, !, ... from the original clause and capitalize sentence starts."""
        out = normalized.strip()
        orig_s = original.strip()
        if not out:
            return out

        # Restore expressive ending punctuation if sea-g2p stripped or flattened it
        if orig_s.endswith("...") or orig_s.endswith("…"):
            out = out.rstrip(".,!?;:…") + "..."
        elif orig_s.endswith("?!"):
            out = out.rstrip(".,!?;:…") + "?!"
        elif orig_s.endswith("?"):
            out = out.rstrip(".,!?;:…") + "?"
        elif orig_s.endswith("!"):
            out = out.rstrip(".,!?;:…") + "!"
        elif orig_s[-1:] in ".,;:":
            out = out.rstrip(".,!?;:…") + orig_s[-1]

        # Capitalize first alphabetical letter for natural prosody in LLM/AR models like VoxCPM2
        chars = list(out)
        for i, ch in enumerate(chars):
            if ch.isalpha():
                chars[i] = ch.upper()
                break
        return "".join(chars)

    def normalize(self, text: str, *, auto_en: bool = True) -> NormalizedResult:
        """Normalize raw Vietnamese/STEM/Bilingual text into both VieNeu and VoxCPM representations."""
        raw = unicodedata.normalize("NFC", text or "").strip()
        if not raw:
            return NormalizedResult("", "", "", [], False, [])

        # Step 1: Expand Vietnamese abbreviations and STEM symbols outside protected <en> and <math> spans
        en_saved: list[str] = []
        math_saved: list[str] = []

        def _save_en(m: re.Match[str]) -> str:
            en_saved.append(m.group(1).strip())
            return f"__ENBLOCK{len(en_saved) - 1}__"

        def _save_math(m: re.Match[str]) -> str:
            math_saved.append(m.group(1).strip())
            return f"__MATHBLOCK{len(math_saved) - 1}__"

        masked = RE_EN_TAG.sub(_save_en, raw)
        masked = RE_MATH_TAG.sub(_save_math, masked)
        expanded = self._expand_abbreviations_and_stem(masked)
        for i, val in enumerate(math_saved):
            expanded = expanded.replace(f"__MATHBLOCK{i}__", f"<math>{val}</math>")
        for i, val in enumerate(en_saved):
            expanded = expanded.replace(f"__ENBLOCK{i}__", f"<en>{val}</en>")

        # Step 2: Auto-detect English code-switched words/phrases
        tagged = self.auto_tag_english(expanded) if auto_en else expanded

        # Step 3: Preserve emotion tags while running sea-g2p normalizer on Vietnamese segments
        warnings = []
        audited = self._sea.audit(RE_EMOTION_TAG.sub("", tagged))
        if audited:
            warnings.append(f"Ký tự đặc biệt đã lọc bỏ khi chuẩn hóa: {''.join(audited)}")

        # Build VieNeu string (keeps [cười]/[thở dài], ellipsis ..., and <en>...</en>; expands numbers & <math>)
        tagged_ellipsis = re.sub(r"\.\.\.|…", " __ELLIPSIS__ ", tagged)
        emo_parts = RE_EMOTION_TAG.split(tagged_ellipsis)
        emo_tags = RE_EMOTION_TAG.findall(tagged_ellipsis)
        norm_parts: list[str] = []
        for idx, part in enumerate(emo_parts):
            if part.strip():
                # Sub-split by __ELLIPSIS__ so sea-g2p never collapses "..." into a hard period "."
                sub_ell = part.split("__ELLIPSIS__")
                norm_sub = [
                    self._sea.normalize(sp, punc_norm=False).strip()
                    for sp in sub_ell
                ]
                joined_ell = "... ".join(s.rstrip(".") for s in norm_sub if s)
                if part.rstrip().endswith("__ELLIPSIS__") and not joined_ell.endswith("..."):
                    joined_ell = joined_ell.rstrip() + "..."
                norm_p = self._restore_expressive_punctuation_and_case(
                    part.replace("__ELLIPSIS__", "..."), joined_ell
                )
                norm_parts.append(norm_p)
            if idx < len(emo_tags):
                norm_parts.append(emo_tags[idx])
        vieneu_text = re.sub(r"\s+([.,!?;:])", r"\1", " ".join(norm_parts)).strip()

        # Step 4: Build clean spans (vi vs en) and clean VoxCPM text (no XML/emotion brackets)
        vox_source = RE_EMOTION_TAG.sub("", vieneu_text)
        vox_source = re.sub(r"\s{2,}", " ", vox_source).strip()

        spans: list[TextSpan] = []
        cursor = 0
        for m in RE_EN_TAG.finditer(vox_source):
            before = vox_source[cursor:m.start()]
            if before.strip():
                if not re.search(r"[\wÀ-ỹ]", before) and spans:
                    spans[-1].text = spans[-1].text.rstrip() + before.strip()
                else:
                    spans.append(TextSpan(lang="vi", text=before))
            en_inner = m.group(1).strip()
            if en_inner:
                spans.append(TextSpan(lang="en", text=en_inner))
            cursor = m.end()
        tail = vox_source[cursor:]
        if tail.strip():
            if not re.search(r"[\wÀ-ỹ]", tail) and spans:
                spans[-1].text = spans[-1].text.rstrip() + tail.strip()
            else:
                spans.append(TextSpan(lang="vi", text=tail))

        voxcpm_clean = RE_EN_TAG.sub(lambda m: m.group(1).strip(), vox_source)
        voxcpm_clean = re.sub(r"\s+([.,!?;:])", r"\1", voxcpm_clean)
        voxcpm_clean = re.sub(r"\s{2,}", " ", voxcpm_clean).strip()
        voxcpm_clean = self._restore_expressive_punctuation_and_case(raw, voxcpm_clean)

        has_en = any(s.lang == "en" for s in spans)
        return NormalizedResult(
            original=raw,
            vieneu_text=vieneu_text,
            voxcpm_text=voxcpm_clean,
            spans=spans,
            has_english=has_en,
            warnings=warnings,
        )
