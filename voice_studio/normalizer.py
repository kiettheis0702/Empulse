"""Vietnamese & STEM Educational Text Normalizer (Vbee-inspired + Rust sea-g2p).

Solves the key Vietnamese TTS failure modes:
1. Numbers, decimals, percentages, dates, currencies, Roman numerals in Vietnamese context.
2. Math & Physics symbols/units (x², b² - 4ac, √, Δ, π, ≥, ≤, ≈, m/s², km/h, kg/m³, °C).
3. Vietnamese abbreviations & domain terms (THPT, SGK, TP.HCM, GD&ĐT, Ác-si-mét...).
4. Smart English code-switching detection (<en>...</en>) using Vietnamese phonotactics
   while keeping everyday assimilated loanwords ("video", "logo", "tiktok") in natural flow.
"""
from __future__ import annotations

import difflib
import json
import re
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from typing import Literal

from sea_g2p import Normalizer as SeaNormalizer

from voicecard.terms import Term, TermSet

from .config import STUDIO_DATA_ROOT
from . import lexicon

# ---------------------------------------------------------------------------
# Curated Vietnamese Abbreviations & STEM Symbols
# ---------------------------------------------------------------------------

DEFAULT_VI_ABBREVIATIONS: dict[str, str] = {
    "HSA": "hát ét a",
    "TSA": "tê ét a",
    "V-SAT": "vi sát",
    "TCN": "trước công nguyên",
    "M-TP": "em ti pi",
    "MV": "em vi",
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
    "AI": "a i",
    "CEO": "xi i âu",
    "IQ": "ai kiu",
    "Q&A": "hỏi đáp",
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

# Keep the right operand for chained products. Require whitespace on both
# sides of a letter x, except for numeric dimensions (2x3). 2x is a variable.
_ATOM = r"(?:\d+(?:[.,]\d+)?|[a-zA-Zπ][²³₀-₉]?)"
_PRODUCT = re.compile(
    rf"((?<!\w){_ATOM}|\))(\s+[xX]\s+|\s*\*\s*)(?={_ATOM}(?!\w)|\()"
)
_FORMULA = re.compile(
    rf"(?<!\w){_ATOM}(?:\s*(?:[=+×*/÷−<>≥≤]|\s[xX]\s|(?<=\d)x(?=\d))\s*{_ATOM})+(?!\w)"
    r"|\b(?:\d+[a-zA-Z]|[a-zA-Z][²³]|[a-zA-Z]\([a-zA-Z]\))(?!\w)"
)


def normalize_products(text: str) -> str:
    # Preserve character offsets so rules can still match the original source.
    text = re.sub(r"(?<=\d)[xX](?=\d)", "×", text)
    return _PRODUCT.sub(lambda m: m[1] + re.sub(r"[xX*]", "×", m[2]), text)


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
    (re.compile(r"(?<=\d)\s*[µμ]F\b"), " mi crô pha ra"),
    (re.compile(r"(?<=\d)\s*[µμ]s\b"), " mi crô giây"),
    (re.compile(r"µ(?![A-Za-z])"), "μ"),  # sea-g2p drops the lone micro sign
    (re.compile(r"≥"), " lớn hơn hoặc bằng "),
    (re.compile(r"≤"), " nhỏ hơn hoặc bằng "),
    (re.compile(r"≠"), " khác "),
    (re.compile(r"≈"), " xấp xỉ "),
    (re.compile(r"±"), " cộng trừ "),
    (re.compile(r"∞"), " vô cùng "),
    (re.compile(r"⇒|->|→"), ", suy ra "),
    (re.compile(r"⇔|<->|↔"), " tương đương "),
]

GREEK_NAMES = {
    "Δ": "đen ta", "π": "pi", "α": "an pha", "β": "bê ta", "γ": "gam ma",
    "ω": "ô mê ga", "Ω": "ôm", "λ": "lam đa", "ρ": "rô", "θ": "tê ta",
}
GREEK_CHARS = "".join(GREEK_NAMES)
RE_GREEK = re.compile(f"([{GREEK_CHARS}])([²³]?)")
RE_CLAUSE = re.compile(r"(?:[^,.;!?\n]|(?<=\d)[.,](?=\d)|(?<=\b[A-Za-z])\.(?=[A-Za-z]\b))+")
RE_FORCE = re.compile(r"\b(?:F|(?i:lực|trọng\s+lượng))\b")


def _expand_contextual_units(match: re.Match[str]) -> str:
    clause = match.group()
    if RE_FORCE.search(clause):
        clause = re.sub(r"\b(\d+(?:[.,]\d+)?)\s*N\b", r"\1 niu tơn", clause)
    clause = re.sub(r"(=\s*\d+(?:[.,]\d+)?)\s*N\b", r"\1 niu tơn", clause)
    if "=" in clause:
        clause = re.sub(r"(?<=\b[A-Za-z])\.(?=[A-Za-z]\b)", " nhân ", clause)
    return clause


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
    "tik", "tok", "tiktok", "youtube", "facebook", "zalo", "internet",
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
    "every day",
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
RE_DIRECTOR_TAG = re.compile(
    r"\[(?:"
    r"hào hứng|hao hung|sôi nổi|soi noi|excited|"
    r"nói nhỏ|noi nho|nhỏ giọng|nho giong|thầm thì|tham thi|bí mật|bi mat|whisper|whispering|"
    r"trầm lắng|tram lang|sâu lắng|sau lang|calm|serious|"
    r"nhấn mạnh|nhan manh|kịch tính|kich tinh|dramatic|emphasis|"
    r"chậm rãi|cham rai|chậm|cham|slow|"
    r"nhanh|dồn dập|don dap|gấp gáp|gap gap|fast|"
    r"(?:nghỉ|nghi|pause)\s*:?\s*\d+(?:[.,]\d+)?\s*s?|"
    r"(?:chồng lời|chong loi|cướp lời|cuop loi|overlap)(?:\s*:?\s*\d+(?:[.,]\d+)?\s*s?)?"
    r")\]",
    re.IGNORECASE,
)
RE_SPEAKER_PREFIX = re.compile(
    r"^\s*(?:\[\s*voice\s*:\s*([A-Za-z0-9_-]+)\s*\]\s*:?\s*|\[\s*([^:\]\n]{1,28})\s*:\s*([A-Za-z0-9_-]+)\s*\]\s*:?\s*|\[\s*([^:\]\n]{1,28})\s*\]\s*:\s*)",
    re.IGNORECASE,
)
EN_CONTRACTION = re.compile(r"\b[A-Za-z]+(?:n['’]t|['’](?:ll|re|ve|d|m|s))\b", re.IGNORECASE | re.ASCII)
EN_GLUE = frozenset("the is are was were it not of and you she we they my your his her "
                    "will would did does have has had if".split())
EN_AMBIGUOUS = frozenset("a an am be can do he i in may me on or to up at go so no".split())
RE_ASCII_WORD = re.compile(r"\b[A-Za-z](?:[A-Za-z'’-]{0,23}[A-Za-z])?\b")
RE_EN_TOKEN = re.compile(r"__PROT(\d+)__|" + RE_ASCII_WORD.pattern)
RE_ROMAN_STANDALONE = re.compile(r"^[IVXLCDM]{2,8}$")
RE_ROMAN_CONTEXT = re.compile(
    r"\b([Tt]hế\s+[Kk][ỷỉ]|[Đđ]ịnh\s+luật|[Cc]hương|[Pp]hần|[Kk]ho[áa]|[Tt]ập|[Bb]ài|[Mm]ục|[Ll]oại|[Cc]ấp|[Qq]uyển|[Hh]ồi|[Đđ]ại\s+[Hh]ội|[Ll]ần(?:\s+thứ)?|[Tt]hế\s+hệ)\s+([IVXLCDM]{1,8})\b"
)
RE_EMAIL = re.compile(r"\b([A-Za-z0-9._%+-]+)@([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+)\b")
RE_URL_DOMAIN = re.compile(
    r"\b(?:(https?)://)?(www\.)?([A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.(?:vn|com|edu|org|net|gov|io|ai|app|dev|info|co|me|tv))\b(?:/[^\s.,!?;:)]*)?",
    re.IGNORECASE,
)

_RULE_BOUNDARY = re.compile(
    "|".join((r"<(?P<tag>en|math)>(?P<body>.*?)</(?P=tag)>", RE_EMOTION_TAG.pattern,
              RE_EMAIL.pattern, RE_URL_DOMAIN.pattern)), re.IGNORECASE | re.DOTALL,
)
_TERM_BOUNDARY = re.compile(
    r"\b(?:[a-z][a-z0-9+.-]*://|www\.|(?:[\w-]+\.)+[a-z]{2,}(?=[:/?#]))[^\s<>]+|"
    r"\b[\w.%+-]+@[\w.-]+\.\w+\b|" + _RULE_BOUNDARY.pattern,
    _RULE_BOUNDARY.flags,
)

_DOMAIN_PART_SPOKEN: dict[str, str] = {
    "edu": "e đu",
    "vn": "vê en",
    "com": "com",
    "net": "nét",
    "org": "o rờ gờ",
    "gov": "gờ ô vê",
    "www": "vê kép vê kép vê kép",
    "io": "i ô",
    "ai": "a i",
    "co": "cô",
    "tv": "ti vi",
    "info": "in phô",
}

_ROMAN_VALUES = {"I": 1, "V": 5, "X": 10, "L": 50, "C": 100, "D": 500, "M": 1000}


def _roman_to_int(roman: str) -> int | None:
    s = roman.strip().upper()
    if not s or any(ch not in _ROMAN_VALUES for ch in s):
        return None
    total = 0
    prev = 0
    for ch in reversed(s):
        val = _ROMAN_VALUES[ch]
        if val < prev:
            total -= val
        else:
            total += val
            prev = val
    if not (1 <= total <= 3999):
        return None
    # Canonical check to reject malformed sequences like 'IIV' or 'VX'
    pairs = (
        (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"),
        (100, "C"), (90, "XC"), (50, "L"), (40, "XL"),
        (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
    )
    rem = total
    canon = []
    for v, sym in pairs:
        while rem >= v:
            canon.append(sym)
            rem -= v
    return total if "".join(canon) == s else None


def _spoken_domain_label(label: str) -> str:
    low = label.strip().lower()
    if not low:
        return ""
    if low in _DOMAIN_PART_SPOKEN:
        return _DOMAIN_PART_SPOKEN[low]
    return re.sub(r"[-_]+", " ", label.strip())


def _format_spoken_email(m: re.Match[str]) -> str:
    user, domain = m.group(1), m.group(2)
    user_s = " chấm ".join(_spoken_domain_label(p) for p in user.split(".") if p)
    dom_s = " chấm ".join(_spoken_domain_label(p) for p in domain.split(".") if p)
    return f"{user_s} a còng {dom_s}"


def _format_spoken_url(m: re.Match[str]) -> str:
    _scheme, www_part, host = m.group(1), m.group(2), m.group(3)
    parts: list[str] = []
    if www_part:
        parts.append(_DOMAIN_PART_SPOKEN["www"])
    for p in host.split("."):
        if p:
            parts.append(_spoken_domain_label(p))
    return " chấm ".join(parts)


_TOK_WRAP_RE = re.compile(r"^((?:<en>)?[^\wÀ-ỹ]*?)([\wÀ-ỹ]+)([^\wÀ-ỹ]*?(?:</en>)?)$", re.IGNORECASE)


def _preserve_original_token_casing(pre_sea: str, post_sea: str) -> str:
    """Restore original proper-noun casing ('Hà Nội', 'Chu Văn An', 'Covid', 'OpenAI') for unexpanded tokens."""
    orig_toks = pre_sea.split()
    norm_toks = post_sea.split()
    if not orig_toks or not norm_toks:
        return post_sea

    def _core(tok: str) -> str:
        m = _TOK_WRAP_RE.match(tok)
        return m.group(2) if m else ""

    orig_low = [_core(t).lower() for t in orig_toks]
    norm_low = [_core(t).lower() for t in norm_toks]
    matcher = difflib.SequenceMatcher(a=orig_low, b=norm_low, autojunk=False)
    rebuilt = list(norm_toks)
    for tag, i1, i2, j1, _j2 in matcher.get_opcodes():
        if tag != "equal":
            continue
        for off in range(i2 - i1):
            o_core = _core(orig_toks[i1 + off])
            if not o_core or o_core.lower().startswith("qxz") or not any(ch.isupper() for ch in o_core):
                continue
            m_n = _TOK_WRAP_RE.match(rebuilt[j1 + off])
            if m_n and len(m_n.group(2)) == len(o_core) and m_n.group(2).lower() == o_core.lower():
                rebuilt[j1 + off] = f"{m_n.group(1)}{o_core}{m_n.group(3)}"
    return " ".join(rebuilt)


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
    applied: list[dict] = field(default_factory=list)
    heard_at: dict[int, Term] = field(default_factory=dict)  # spoken token index, not a global alias


def _default_lexicon_path() -> Path:
    import os

    env_p = os.environ.get("VOICE_STUDIO_LEXICON", "").strip()
    return Path(env_p) if env_p else (STUDIO_DATA_ROOT / "custom_lexicon.json")


DEFAULT_CUSTOM_LEXICON_PATH = STUDIO_DATA_ROOT / "custom_lexicon.json"

STARTER_CHANNEL_LEXICON: dict[str, str] = {
    "Bernoulli": "Béc nu li",
    "Euler": "Ơ le",
    "Leibniz": "Lai bơ nít",
    "Laplace": "La plát",
    "Poisson": "Poa xông",
    "Zeigarnik": "Dai ga níc",
    "Dopamine": "Đô pa min",
    "Cortisol": "Coóc ti dôn",
    "Fibonacci": "Phi bô na xi",
    "Pythagoras": "Pi ta go",
    "AI": "a i",
    "CEO": "xi i âu",
    "IQ": "ai kiu",
    "Q&A": "hỏi đáp",
}


def load_custom_lexicon_specs(path: Path | None = None) -> dict[str, tuple[str, bool]]:
    """Load custom lexicon mapping `key -> (spoken_text, ignore_case)`.

    Supports both plain `{"Bernoulli": "Béc nu li"}` and structured
    `{"Bernoulli": {"text": "Béc nu li", "ignore_case": true}}`.
    """
    lex_path = Path(path) if path is not None else _default_lexicon_path()
    if not lex_path.exists():
        return {}
    try:
        raw = json.loads(lex_path.read_text(encoding="utf-8"))
        if not isinstance(raw, dict):
            return {}
        out: dict[str, tuple[str, bool]] = {}
        for k, v in raw.items():
            key_s = unicodedata.normalize("NFC", str(k).strip())
            if not key_s:
                continue
            if isinstance(v, dict):
                txt_s = unicodedata.normalize("NFC", str(v.get("text") or "").strip())
                ic = bool(v.get("ignore_case", False))
            else:
                txt_s = unicodedata.normalize("NFC", str(v).strip())
                ic = False
            if txt_s:
                out[key_s] = (txt_s, ic)
        return out
    except Exception:
        return {}


def load_custom_lexicon(path: Path | None = None) -> dict[str, str]:
    """Load user/channel custom pronunciation lexicon (`word -> spoken Vietnamese`)."""
    return {k: v[0] for k, v in load_custom_lexicon_specs(path).items()}


def save_custom_lexicon(entries: dict[str, str | dict], path: Path | None = None) -> Path:
    """Persist custom pronunciation lexicon to disk (hot-reloaded automatically on next `normalize`)."""
    lex_path = Path(path) if path is not None else _default_lexicon_path()
    lex_path.parent.mkdir(parents=True, exist_ok=True)
    cleaned: dict[str, str | dict] = {}
    for k, v in entries.items():
        key_s = unicodedata.normalize("NFC", str(k).strip())
        if not key_s:
            continue
        if isinstance(v, dict):
            txt_s = unicodedata.normalize("NFC", str(v.get("text") or "").strip())
            if txt_s:
                cleaned[key_s] = {"text": txt_s, "ignore_case": bool(v.get("ignore_case", False))}
        else:
            txt_s = unicodedata.normalize("NFC", str(v).strip())
            if txt_s:
                cleaned[key_s] = txt_s
    lex_path.write_text(json.dumps(cleaned, ensure_ascii=False, indent=2), encoding="utf-8")
    return lex_path


class VietnameseTextNormalizer:
    """Production normalizer bridging Vbee-style rules, STEM formulas, and sea-g2p."""

    def __init__(self, custom_lexicon_path: Path | None = None, *, project: str | None = None,
                 rules: lexicon.Lexicon | None = None, for_asr: bool = False,
                 terms: TermSet | None = None) -> None:
        self.terms = terms
        self.project = project
        self.rules = rules
        self.for_asr = for_asr
        self._sea = SeaNormalizer(lang="vi")
        self._explicit_lex_path = Path(custom_lexicon_path) if custom_lexicon_path else None
        self._voice_lexicon: Path | None = None
        self._lexicon_signature = None
        self._refresh_lexicon_if_changed()

    def set_voice_lexicon(self, path: Path | None) -> None:
        self._voice_lexicon = path
        self._refresh_lexicon_if_changed()

    def _refresh_lexicon_if_changed(self) -> None:
        if self.for_asr:
            self.abbreviations = DEFAULT_VI_ABBREVIATIONS
            self._lexicon_case_flags = {}
            return
        channel = STUDIO_DATA_ROOT / "custom_lexicon.json"
        project = self._explicit_lex_path or _default_lexicon_path()
        paths = [channel]
        if self._voice_lexicon:
            paths.append(self._voice_lexicon)
        if project.absolute() != channel.absolute():
            paths.append(project)
        signature = []
        for path in paths:
            try:
                signature.append((path, path.stat().st_mtime_ns))
            except OSError:
                signature.append((path, None))
        if signature == self._lexicon_signature:
            return
        merged = dict(DEFAULT_VI_ABBREVIATIONS)
        flags = {}
        for path, mtime in signature:
            if mtime is not None:
                for key, (spoken, ic) in load_custom_lexicon_specs(path).items():
                    merged[key] = spoken
                    flags[key] = ic
        self.abbreviations = merged
        self._lexicon_case_flags = flags
        self._lexicon_signature = signature

    def _expand_abbreviations_and_stem(self, text: str) -> str:
        out = unicodedata.normalize("NFC", text)
        if "N" in out or "=" in out:
            out = RE_CLAUSE.sub(_expand_contextual_units, out)
        out = re.sub(r"\b(\d+(?:[.,]\d+)?)M(?=\s+(?i:views?|lượt|người|đồng|USD|subs?|follows?)\b)",
                     r"\1 triệu", out)
        out = re.sub(r"\btriệu\s+USD\b", "triệu đô la", out)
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

        # Roman numerals after Vietnamese ordinal/section nouns (Thế kỷ XXI, Chương IV, Khoá XII, Tập III...)
        def _repl_roman(m: re.Match[str]) -> str:
            val = _roman_to_int(m.group(2))
            return f"{m.group(1)} {val}" if val is not None else m.group(0)

        out = RE_ROMAN_CONTEXT.sub(_repl_roman, out)

        # Letter-prefixed decimals / version numbers (v2.6, v1.0.2, x2.5) -> read '.' as 'chấm' without sentence split
        out = re.sub(
            r"\b([A-Za-z])(\d+(?:\.\d+)+)\b",
            lambda m: f"{VI_LETTER_NAMES.get(m.group(1).lower(), m.group(1))} " + " chấm ".join(m.group(2).split(".")),
            out,
        )
        # Multi-dot version strings (3.12.4 -> 3 chấm 12 chấm 4)
        out = re.sub(
            r"\b(\d+(?:\.\d+){2,})\b",
            lambda m: (m.group(1) if re.fullmatch(r"\d{1,3}(?:\.\d{3}){2,}", m.group(1))
                       else " chấm ".join(m.group(1).split("."))),
            out,
        )

        # Currencies: $5, 5$, 100 USD -> N đô la
        out = re.sub(r"(?<![\wÀ-ỹ])\$\s*(\d+(?:[.,]\d+)?)\b", r"\1 đô la", out)
        out = re.sub(r"\b(\d+(?:[.,]\d+)?)\s*\$(?![\wÀ-ỹ])", r"\1 đô la", out)
        out = re.sub(r"\b(\d+(?:[.,]\d+)?)\s*USD\b", r"\1 đô la", out, flags=re.IGNORECASE)

        # Exact hours: 9:00 / 09:00 / 9h00 -> 9 giờ (drop 'không phút')
        out = re.sub(r"(?<!:)\b([01]?\d|2[0-3]):00\b(?!:)", lambda m: f"{int(m.group(1))} giờ", out)
        out = re.sub(r"\b([01]?\d|2[0-3])[hH]00\b", lambda m: f"{int(m.group(1))} giờ", out)

        # Hyphen between letter(s) and digits: 'F-16' -> 'ép 16', 'Covid-19' -> 'Covid 19'
        out = re.sub(
            r"\b([A-Za-z])-(\d+)\b",
            lambda m: f"{VI_LETTER_NAMES.get(m.group(1).lower(), m.group(1))} {m.group(2)}",
            out,
        )
        out = re.sub(r"(?<=[A-Za-zÀ-ỹ]{2})-(?=\d)", " ", out)
        out = re.sub(r"(?<=\d)-(?=[A-Za-zÀ-ỹ])", " ", out)

        # Thousands shorthand '45k' / '100K' -> '45 nghìn' (never touching km, kg, kW, kHz...)
        out = re.sub(r"\b(\d+(?:[.,]\d+)?)[kK]\b(?![A-Za-zÀ-ỹ²³°/])", r"\1 nghìn", out)

        # Abbreviations & custom lexicon (use lambda replacement so '\' or '\1' never trigger re backreferences)
        for abbr, expanded in sorted(self.abbreviations.items(), key=lambda kv: -len(kv[0])):
            escaped = re.escape(abbr)
            flags = re.IGNORECASE if self._lexicon_case_flags.get(abbr) else 0
            out = re.sub(rf"(?<![\wÀ-ỹ]){escaped}(?![\wÀ-ỹ])", lambda _m, v=expanded: v, out, flags=flags)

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

        english_blocks = {f"__PROT{i}__" for i, block in enumerate(protected)
                          if block.lower().startswith("<en>")}

        # Only extend a confident English token through uninterrupted candidate words.
        def _is_english(token: re.Match[str]) -> bool:
            if token[1] is not None:
                return token.group() in english_blocks
            word = token.group()
            if EN_CONTRACTION.fullmatch(word):
                return True
            if RE_ROMAN_STANDALONE.fullmatch(word) and _roman_to_int(word) is not None:
                return False
            low = word.lower()
            return (len(low) > 2 and low not in ASSIMILATED_LOANWORDS
                    and low not in EN_AMBIGUOUS and not is_plausible_vietnamese_ascii_syllable(low))

        candidates = EN_GLUE | EN_AMBIGUOUS
        run: list[re.Match[str]] = []
        anchors: set[int] = set()
        tagged: set[int] = set()

        def _finish_run() -> None:
            if anchors:
                # "do don't" alone may be Vietnamese "do". Two confident words make a phrase.
                if any(t.group().lower() in EN_GLUE for t in run) or (
                        len(anchors) > 1 and any(EN_CONTRACTION.fullmatch(t.group()) for t in run)):
                    tagged.update(t.start() for t in run)
                else:
                    tagged.update(anchors)
            run.clear()
            anchors.clear()

        for token in RE_EN_TOKEN.finditer(work):
            if run and not work[run[-1].end():token.start()].isspace():
                _finish_run()
            if _is_english(token):
                anchors.add(token.start())
            elif token.group().lower() not in candidates:
                _finish_run()
                continue
            run.append(token)
        _finish_run()
        work = RE_ASCII_WORD.sub(
            lambda m: f"<en>{m.group()}</en>" if m.start() in tagged else m.group(), work,
        )

        # Restore placeholders
        for idx in range(len(protected) - 1, -1, -1):
            work = work.replace(f"__PROT{idx}__", protected[idx])

        # Merge adjacent <en>word1</en> <en>word2</en> into single <en>word1 word2</en>
        work = re.sub(r"</en>(\s+)<en>", r"\1", work, flags=re.IGNORECASE)
        return work

    @staticmethod
    def _restore_expressive_punctuation_and_case(original: str, normalized: str) -> str:
        """Keep terminal ?, !, ... from the original clause and capitalize all sentence starts."""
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

        # Capitalize first alphabetical letter AND letters following sentence-ending ., !, ?, ...
        # so multi-sentence reference prompts and chunks preserve natural pitch reset in VoxCPM2.
        chars = list(out)
        cap_next = True
        i = 0
        n = len(chars)
        while i < n:
            ch = chars[i]
            if cap_next and ch.isalpha():
                chars[i] = ch.upper()
                cap_next = False
            elif ch in ".!?":
                # Only trigger sentence-start capitalization after hard sentence endings (not mid-clause ellipsis '...')
                j = i + 1
                while j < n and chars[j] in ".!?…":
                    j += 1
                span_punct = "".join(chars[i:j])
                if span_punct not in ("...", "..") and "…" not in span_punct and j < n and chars[j].isspace():
                    cap_next = True
                i = j - 1
            i += 1
        return "".join(chars)

    def _apply_rules(self, raw: str, voice_id: str | None, applied: list[dict],
                     matches: list[tuple[int, Term]]) -> str:
        rules = self.rules or lexicon.load()
        terms = self.terms if self.terms and self.terms.fingerprint else None
        if not rules.entries and not terms:
            return raw
        if not voice_id and self._voice_lexicon:
            voice_id = self._voice_lexicon.parent.name

        def replace(text: str, offset: int, tag: str = "") -> str:
            def shield(start: int, term: Term) -> str:
                matches.append((offset + start, term))
                return f"__LITERALSHIELD{len(matches) - 1}__"

            formulas = ([(0, len(text))] if tag == "math"
                        else [m.span() for m in _FORMULA.finditer(text)])
            return rules.apply(text, source=text if tag == "en" else normalize_products(text),
                               voice=voice_id, project=self.project,
                               terms=terms, shield=shield,
                               lang="en" if tag == "en" else "vi", formulas=formulas, applied=applied)

        # Language is explicit at this point. Don't rewrite XML, URLs, or
        # performance cues, and don't let a pattern cross their boundaries.
        parts, pos = [], 0
        for m in (_TERM_BOUNDARY if terms else _RULE_BOUNDARY).finditer(raw):
            parts.append(replace(raw[pos:m.start()], pos))
            if m.group("tag"):
                tag = m.group("tag").lower()
                count = len(applied)
                body = replace(m.group("body"), m.start("body"), tag)
                # The math parser spells out letters inside spoken replacements.
                parts.append(body if tag == "math" and len(applied) > count else f"<{tag}>{body}</{tag}>")
            else:
                parts.append(m.group())
            pos = m.end()
        return "".join(parts) + replace(raw[pos:], pos)

    def term_matches(self, raw: str, voice_id: str | None = None) -> list[tuple[int, Term]]:
        """Source positions for projecting spoken syllables back to subtitle tokens."""
        matches = []
        if self.terms and self.terms.fingerprint:
            self._apply_rules(raw, voice_id, [], matches)
        return matches

    def normalize(self, text: str, *, auto_en: bool = True, voice_id: str | None = None) -> NormalizedResult:
        """Normalize raw Vietnamese/STEM/Bilingual text into both VieNeu and VoxCPM representations."""
        self._refresh_lexicon_if_changed()
        raw = unicodedata.normalize("NFC", text or "").strip()
        raw = RE_SPEAKER_PREFIX.sub("", raw)
        raw = RE_DIRECTOR_TAG.sub(" ", raw)
        raw = re.sub(r"\s{2,}", " ", raw).strip()
        if not raw:
            return NormalizedResult("", "", "", [], False, [])

        # Step 1: Expand Vietnamese abbreviations and STEM symbols outside protected <en>, <math>, and email/URL spans
        en_saved: list[str] = []
        math_saved: list[str] = []
        literal_saved: list[str] = []

        def _save_en(m: re.Match[str]) -> str:
            en_saved.append(m.group(1).strip())
            return f"__ENBLOCK{len(en_saved) - 1}__"

        def _save_math(m: re.Match[str]) -> str:
            math_saved.append(normalize_products(m.group(1).strip()))
            return f"__MATHBLOCK{len(math_saved) - 1}__"

        def _save_email(m: re.Match[str]) -> str:
            literal_saved.append(_format_spoken_email(m))
            return f"__LITERALSHIELD{len(literal_saved) - 1}__"

        def _save_url(m: re.Match[str]) -> str:
            literal_saved.append(_format_spoken_url(m))
            return f"__LITERALSHIELD{len(literal_saved) - 1}__"

        applied = []
        matches = []
        source = raw if self.for_asr else self._apply_rules(raw, voice_id, applied, matches)
        # Defer the final substitution until after language detection and sea-g2p.
        literal_saved.extend(f"__LITERALSHIELD{i}__" for i in range(len(matches)))
        masked = RE_EN_TAG.sub(_save_en, source)
        masked = RE_MATH_TAG.sub(_save_math, masked)
        masked = RE_EMAIL.sub(_save_email, masked)
        masked = RE_URL_DOMAIN.sub(_save_url, masked)
        # Shield spoken Greek names like URLs: sea-g2p spells out short words beside "=".
        def _save_greek(m: re.Match[str]) -> str:
            power = {"": "", "²": " bình phương", "³": " lập phương"}[m[2]]
            literal_saved.append(GREEK_NAMES[m[1]] + power)
            return f" __LITERALSHIELD{len(literal_saved) - 1}__ "

        masked = normalize_products(masked)
        masked = re.sub(rf"(=\s*)[-−]\s*(?=[{GREEK_CHARS}\d]|[a-zA-Z]\b)", r"\1 trừ ", masked)
        masked = RE_GREEK.sub(_save_greek, masked)
        expanded = self._expand_abbreviations_and_stem(masked)
        for i, val in enumerate(math_saved):
            expanded = expanded.replace(f"__MATHBLOCK{i}__", f"<math>{val}</math>")
        for i, val in enumerate(en_saved):
            expanded = expanded.replace(f"__ENBLOCK{i}__", f"<en>{val}</en>")

        # Step 2: Auto-detect English code-switched words/phrases
        tagged = self.auto_tag_english(expanded) if auto_en else expanded

        # Expand standalone integers 0..100 inside <en>...</en> into English words so Vietnamese sea-g2p
        # never turns '<en>I get up at 6 a.m.</en>' into 'I get up at sáu a.m.', and shield <en> spans during sea-g2p!
        _EN_ONES = (
            "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
            "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
            "seventeen", "eighteen", "nineteen",
        )
        _EN_TENS = ("", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety")

        def _int_to_en(n: int) -> str | None:
            if 0 <= n < 20:
                return _EN_ONES[n]
            if 20 <= n < 100:
                t_w = _EN_TENS[n // 10]
                r = n % 10
                return t_w if r == 0 else f"{t_w} {_EN_ONES[r]}"
            if n == 100:
                return "one hundred"
            return None

        en_shield: list[str] = []

        def _shield_en_for_sea(m: re.Match[str]) -> str:
            inner = m.group(1).strip()
            inner = re.sub(
                r"\b(\d{1,3})\b",
                lambda dm: _int_to_en(int(dm.group(1))) or dm.group(1),
                inner,
            )
            en_shield.append(inner)
            return f"__ENSEASHIELD{len(en_shield) - 1}__"

        tagged_shielded = RE_EN_TAG.sub(_shield_en_for_sea, tagged)

        # Step 3: Preserve emotion tags while running sea-g2p normalizer on Vietnamese segments
        warnings = []
        audit_probe = RE_EMOTION_TAG.sub("", re.sub(r"__(?:ENSEASHIELD|LITERALSHIELD)\d+__", " ", tagged_shielded))
        audited = self._sea.audit(audit_probe)
        if audited:
            warnings.append(f"Ký tự đặc biệt đã lọc bỏ khi chuẩn hóa: {''.join(audited)}")

        # Build VieNeu string (keeps [cười]/[thở dài], ellipsis ..., and <en>...</en>; expands numbers & <math>)
        tagged_ellipsis = re.sub(r"\.\.\.|…", " __ELLIPSIS__ ", tagged_shielded)
        emo_parts = RE_EMOTION_TAG.split(tagged_ellipsis)
        emo_tags = RE_EMOTION_TAG.findall(tagged_ellipsis)
        norm_parts: list[str] = []
        for idx, part in enumerate(emo_parts):
            if part.strip():
                # Sub-split by __ELLIPSIS__ so sea-g2p never collapses "..." into a hard period "."
                sub_ell = part.split("__ELLIPSIS__")
                norm_sub: list[str] = []
                for sp in sub_ell:
                    # Temporarily swap shield tokens with pure-alphabetic placeholders (zero digits!) so sea-g2p never expands digits
                    def _idx_to_alpha(idx_num: int) -> str:
                        letters = []
                        v = idx_num + 1
                        while v > 0:
                            v, rem = divmod(v - 1, 26)
                            letters.append(chr(ord("a") + rem))
                        return "".join(reversed(letters))

                    alpha_map: dict[str, str] = {}

                    def _to_alpha_tok(m_s: re.Match[str]) -> str:
                        i_n = int(m_s.group(1))
                        key_a = f"qxzblock{_idx_to_alpha(i_n)}qxz"
                        alpha_map[key_a] = f"<en>{en_shield[i_n]}</en>"
                        return key_a

                    def _to_literal_alpha_tok(m_u: re.Match[str]) -> str:
                        i_u = int(m_u.group(1))
                        # An ASCII-only expression makes sea-g2p read operators in English.
                        key_u = f"qxzchữ{_idx_to_alpha(i_u)}qxz"
                        alpha_map[key_u] = literal_saved[i_u]
                        return key_u

                    sp_alpha = re.sub(r"__ENSEASHIELD(\d+)__", _to_alpha_tok, sp)
                    sp_alpha = re.sub(r"__LITERALSHIELD(\d+)__", _to_literal_alpha_tok, sp_alpha)
                    sp_norm = self._sea.normalize(sp_alpha, punc_norm=False).strip()
                    sp_cased = _preserve_original_token_casing(sp_alpha, sp_norm)
                    sp_restored = sp_cased
                    for key_a, en_tag_val in alpha_map.items():
                        sp_restored = re.sub(re.escape(key_a), lambda _m, v=en_tag_val: v, sp_restored, flags=re.IGNORECASE)
                    norm_sub.append(sp_restored)
                joined_ell = "... ".join(s.rstrip(".") for s in norm_sub if s)
                if part.rstrip().endswith("__ELLIPSIS__") and not joined_ell.endswith("..."):
                    joined_ell = joined_ell.rstrip() + "..."
                orig_restored = re.sub(
                    r"__ENSEASHIELD(\d+)__",
                    lambda m_r: f"<en>{en_shield[int(m_r.group(1))]}</en>",
                    part.replace("__ELLIPSIS__", "..."),
                )
                orig_restored = re.sub(
                    r"__LITERALSHIELD(\d+)__",
                    lambda m_u: literal_saved[int(m_u.group(1))],
                    orig_restored,
                )
                norm_p = self._restore_expressive_punctuation_and_case(orig_restored, joined_ell)
                norm_parts.append(norm_p)
            if idx < len(emo_tags):
                norm_parts.append(emo_tags[idx])
        vieneu_text = re.sub(r"\s+([.,!?;:])", r"\1", " ".join(norm_parts)).strip()
        heard_at = {}
        if matches:
            # Record positions before removing the shields. A plain word with the
            # same spelling elsewhere must not inherit a term's ASR exceptions.
            parts, pos, count = [], 0, 0
            for m in re.finditer(r"__LITERALSHIELD(\d+)__", vieneu_text):
                term = matches[int(m[1])][1]
                prefix = vieneu_text[pos:m.start()]
                count += len(re.findall(r"\w+", RE_EMOTION_TAG.sub("", re.sub(r"</?en>", "", prefix, flags=re.I))))
                if term.heard:
                    heard_at[count] = term
                count += len(re.findall(r"\w+", term.say))
                parts.extend((prefix, term.say))
                pos = m.end()
            vieneu_text = self._restore_expressive_punctuation_and_case(raw, "".join(parts) + vieneu_text[pos:])
        # Strip any orphan unclosed/unopened <en> or <math> tags so TTS can NEVER speak raw XML tag names out loud
        _ORPHAN_TAG = re.compile(r"</?(?:en|math)>", re.IGNORECASE)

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
        voxcpm_clean = _ORPHAN_TAG.sub(" ", voxcpm_clean)
        voxcpm_clean = re.sub(r"\s+([.,!?;:])", r"\1", voxcpm_clean)
        voxcpm_clean = re.sub(r"\s{2,}", " ", voxcpm_clean).strip()
        voxcpm_clean = self._restore_expressive_punctuation_and_case(
            _ORPHAN_TAG.sub(" ", RE_EN_TAG.sub(lambda m: m.group(1).strip(), raw)),
            voxcpm_clean,
        )

        has_en = any(s.lang == "en" for s in spans)
        return NormalizedResult(
            original=raw,
            vieneu_text=vieneu_text,
            voxcpm_text=voxcpm_clean,
            spans=spans,
            has_english=has_en,
            warnings=warnings,
            applied=applied,
            heard_at=heard_at,
        )
