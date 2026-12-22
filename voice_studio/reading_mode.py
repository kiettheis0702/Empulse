"""Select VoxCPM2 reading modes without loading the synthesis engine."""
import re
from typing import Literal

from .engines.base import SynthesisConfig
from .normalizer import TextSpan

Mode = Literal["continuation", "bilingual_ref", "bilingual_splice", "reference_en", "controllable_ref"]

_VI_UNSPLITTABLE_TAILS = {
    "cùng", "tại", "với", "của", "về", "như", "là", "trong", "cho", "đến",
    "từ", "ở", "theo", "bằng", "qua", "bởi", "gồm", "nhờ", "và", "hay",
    "hoặc", "bộ", "trúc", "đề", "cụm", "mục", "kênh", "nhóm", "đội", "câu",
}


def can_splice(spans: list[TextSpan]) -> bool:
    """Splice only at a clause boundary or before a long English phrase."""
    if len(spans) != 2:
        return False
    for sp in spans:
        words = [w for w in re.split(r"\s+", sp.text.strip()) if re.search(r"[\wÀ-ỹ]", w)]
        if sp.lang == "vi" and len(words) < 3:
            return False
        if sp.lang == "en" and len(words) < 2:
            return False

    first, second = spans[0], spans[1]
    if first.lang == "vi" and second.lang == "en":
        vi_trim = first.text.strip()
        has_clause_punct = vi_trim.endswith((":", ",", ";", ".", "!", "?", "—", "–", "..."))
        en_words = [w for w in re.split(r"\s+", second.text.strip()) if re.search(r"[A-Za-z]", w)]
        last_vi_tok = re.sub(r"[^\wÀ-ỹ]", "", vi_trim.split()[-1]).lower() if vi_trim.split() else ""
        if not has_clause_punct and (last_vi_tok in _VI_UNSPLITTABLE_TAILS or len(en_words) < 4):
            return False
    return True


def needs_bilingual_ref(spans: list[TextSpan], config: SynthesisConfig) -> bool:
    """Use the configured English word count or ratio for mixed speech."""
    if config.bilingual_mode == "continuation_only":
        return False
    en_words = 0
    total_words = 0
    for sp in spans:
        toks = [w for w in re.split(r"\s+", sp.text.strip()) if re.search(r"[\wÀ-ỹ]", w)]
        total_words += len(toks)
        if sp.lang == "en":
            en_words += len(toks)
    if en_words == 0:
        return False
    if config.bilingual_mode == "unified_ref":
        return True
    min_words = max(1, int(getattr(config, "bilingual_min_en_words", 3)))
    min_ratio = float(getattr(config, "bilingual_min_en_ratio", 0.30))
    return en_words >= min_words or (total_words > 0 and (en_words / total_words) >= min_ratio)


def planned_mode(spans: list[TextSpan], config: SynthesisConfig) -> Mode:
    if spans and all(s.lang == "en" for s in spans):
        return "reference_en"
    if (config.bilingual_mode == "auto_switch" and any(s.lang == "en" for s in spans)
            and can_splice(spans)):
        return "bilingual_splice"
    if needs_bilingual_ref(spans, config):
        return "bilingual_ref"
    if config.cloning_mode == "controllable":
        return "controllable_ref"
    return "continuation"
