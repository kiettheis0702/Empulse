"""Offline diagnostics for the words and reading modes sent to Studio."""
from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

from voicecard.card import VoiceCard, load_card

from .chunker import ProsodicChunker
from .engines.base import SynthesisConfig
from .normalizer import (
    EN_AMBIGUOUS, EN_CONTRACTION, EN_GLUE, RE_EN_TAG, RE_ROMAN_CONTEXT, VI_LETTER_NAMES,
    NormalizedResult, TextSpan, VietnameseTextNormalizer,
)
from .reading_mode import planned_mode
from .voice_config import build_synthesis_config, resolve_voice


@dataclass(frozen=True)
class Issue:
    code: str
    severity: Literal["error", "warning", "info"]
    scene_id: str | None
    excerpt: str
    message: str
    suggestion: str


@dataclass(frozen=True)
class ScriptReport:
    ok: bool
    issues: list[Issue]
    chunks: list[dict]


GRAMMAR_WORDS = frozenset(
    "did do does was were is are had has have will not didn't don't doesn't wasn't weren't "
    "isn't aren't hadn't hasn't haven't won't".split()
)


def sandwich_warning(spans: list[TextSpan]) -> str | None:
    if [s.lang for s in spans[:3]] == ["en", "vi", "en"]:
        mid_words = [w for w in spans[1].text.split() if re.search(r"[\wÀ-ỹ]", w)]
        en2_words = [w for w in spans[2].text.split() if re.search(r"[A-Za-z]", w)]
        if 1 <= len(mid_words) <= 3 and len(en2_words) >= 3:
            return (
                f"Mở câu bằng Tiếng Anh rồi kẹp cụm Việt ngắn '{spans[1].text.strip()}' trước câu Tiếng Anh dài dễ bị kéo giọng lơ lớ. "
                f"Khuyên đổi sang cấu trúc 2 vế '[Cụm Việt >= 3 từ] <en>[Cụm Anh]</en>' để kích hoạt bilingual_splice."
            )
    return None


def _voice_issues(card: VoiceCard, profile: Path):
    if card.status != "certified":
        yield Issue("NOT_CERTIFIED", "info", None, "", f"{card.voice_id} chưa được duyệt ({card.status}).", "")
    if card.rights.internal_only:
        message = "Chỉ thử nội bộ."
    elif not card.rights.commercial_ok:
        message = "Chưa rõ quyền dùng thương mại."
    else:
        data = json.loads(profile.read_text(encoding="utf-8-sig")) if profile.is_file() else {}
        if (data.get("extra") or {}).get("rights_confirmed") is True:
            return
        message = "Chưa xác nhận quyền đăng kênh."
    yield Issue("RIGHTS", "info", None, "", message, "")


def _english(raw, spans, mode, sid):
    if message := sandwich_warning(spans):
        first, middle, last = (s.text.strip() for s in spans[:3])
        meaning = re.sub(r"^là\s+", "", middle, flags=re.I)
        tags = list(RE_EN_TAG.finditer(raw))
        excerpt = raw[:tags[1].end()] if len(tags) >= 2 else raw
        yield Issue("EN_SANDWICH", "warning", sid, excerpt, message,
                    f"{meaning.capitalize()} dùng <en>{first}: {last}</en>")
    elif mode == "bilingual_ref" and len(spans) == 2 and spans[0].lang == "vi":
        quote = spans[1].text.strip()
        sentence = len(quote.split()) >= 3 or (len(quote.split()) == 2 and quote.endswith((".", "?", "!")))
        if 1 <= len(re.findall(r"\w+", spans[0].text)) <= 2 and sentence:
            yield Issue("SHORT_LEAD", "warning", sid, raw, "Câu dẫn quá ngắn dễ bị kéo giọng tiếng Anh.",
                        f"Ví dụ như sau: <en>{quote}</en>")

    if mode not in ("continuation", "reference_en"):
        return
    for span in spans:
        if span.lang != "en":
            continue
        phrase = span.text.strip(" \t.,;:?!…“”\"")
        words = re.findall(r"[\w']+", phrase.lower().replace("’", "'"))
        if not 1 <= len(words) <= 2 or not phrase:
            continue
        # Adjacent tagged words are merged by the normalizer. Match the whole
        # original tag(s), so replacing an excerpt never nests <en> markup.
        pattern = r"(?:</en>\s+<en>|\s+)".join(map(re.escape, phrase.split()))
        tagged = re.search(rf"<en>\s*{pattern}[\s.,;:?!…]*</en>", raw, re.I)
        grammar = all(w in GRAMMAR_WORDS for w in words)
        match = tagged or re.search(rf"(?<!\w){pattern}(?!\w)", raw)
        if mode == "continuation" and grammar and match:
            severity = "error"
        elif tagged and not grammar:
            # A stand-alone <en> quote always plans as reference_en (E4b).
            severity = "warning"
        else:
            continue
        yield Issue("LONE_ENGLISH", severity, sid, match[0],
                    f"Cụm tiếng Anh ngắn “{phrase}” dễ bị đọc sai khi đứng riêng.",
                    f"<en>the {'word' if len(words) == 1 else 'phrase'} {phrase}</en>")


def _numbers(plain, sid):
    for clause in re.split(r"[;!?\n]|[.,](?!\d)", plain):
        if not re.search(r"\b(lúc|giờ|phút|giây)\b", clause, re.I):
            for m in re.finditer(r"(?<![\d:])(\d{1,2}):([0-5]\d)(?![\d:])", clause):
                yield Issue("AMBIGUOUS_NUMBER", "warning", sid, m[0],
                            "Chưa rõ giờ và phút hay phút và giây.", f"{m[1]} phút {int(m[2])} giây")
        for m in re.finditer(r"\b(\d+(?:[.,]\d+)?)M\b(?!\s+(?i:views?|lượt|người|đồng|USD|subs?|follows?)\b)", clause):
            yield Issue("AMBIGUOUS_NUMBER", "warning", sid, m[0],
                        "Chưa rõ M có nghĩa là triệu hay đơn vị đo.", f"{m[1]} triệu")


def _symbols(plain, result, sid):
    spoken = result.voxcpm_text.casefold()
    for warning in result.warnings:
        for ch in warning.partition(": ")[2]:
            if ch in plain:
                yield Issue("SYMBOL_DROPPED", "warning", sid, ch, warning, "")
    # A numeric range (e.g. 2010 - 2011) is read with "đến".
    if "đến" in spoken:
        plain = re.sub(r"(?<=\d)\s*-\s*(?=\d)", " ", plain)
    for pattern, reading, replacement in [
        (r"±", "cộng trừ", "cộng trừ"), (r"√", "căn", "căn bậc hai của"),
        (r"−|(?<!\w)-(?=\s*\d)|(?<=\b[a-zA-Z])-(?=\d)|(?<=\s)-(?=\s*[A-Za-z]\b)",
         r"(?<!cộng )\b(?:âm|trừ)\b", "trừ"),
    ]:
        matches = re.findall(pattern, plain)
        if len(matches) > len(re.findall(reading, spoken)):
            yield Issue("SYMBOL_DROPPED", "warning", sid, matches[-1],
                        f"Thiếu dấu {matches[-1]} trong lời đọc.", replacement)


def _word_issues(plain, result: NormalizedResult, norm, card, sid):
    def covered(word):
        return (word in norm.abbreviations
                or any(ic and key.casefold() == word.casefold() for key, ic in norm._lexicon_case_flags.items()))

    for issue in card.known_issues:
        word = issue.split("→")[0].strip(" '")
        match = word and re.search(rf"(?<!\w){re.escape(word)}(?!\w)", plain, re.I)
        if match and not covered(match[0]):
            yield Issue("KNOWN_ISSUE", "warning", sid, match[0], f"Kiểm tra phát âm {issue}",
                        json.dumps({match[0]: match[0]}, ensure_ascii=False))

    # Ignore Roman numerals in context, and keep compound abbreviations intact.
    plain = EN_CONTRACTION.sub(" ", RE_ROMAN_CONTEXT.sub(" ", plain))
    if "đô la" in result.voxcpm_text.casefold():
        plain = re.sub(r"\bUSD\b", " ", plain)
    english = {sp.text.strip(" \t.,;:?!…") for sp in result.spans if sp.lang == "en"}
    for word in re.findall(r"\b[A-ZĐ][a-zA-ZĐ]+(?:[.&-][A-ZĐ]+)*\b|\b[A-Z][-&][A-Z]+\b", plain):
        if covered(word) or word.lower() in GRAMMAR_WORDS:
            continue
        if re.match(r"[A-ZĐ](?:[.&-]?[A-ZĐ])", word):
            spelling = " ".join(VI_LETTER_NAMES.get(ch, ch) for ch in word.lower() if ch.isalpha())
            yield Issue("UNREAD_ACRONYM", "warning", sid, word, f"Chưa có cách đọc riêng cho {word} trong từ điển.",
                        json.dumps({word: spelling}, ensure_ascii=False))
        elif word in english and word.lower() not in EN_GLUE | EN_AMBIGUOUS:
            yield Issue("FOREIGN_NAME", "info", sid, word, f"Máy tự nhận {word} là tiếng Anh.", f"<en>{word}</en>")


def check_script(scenes: list[tuple[str | None, str]], *, voice_id: str, voices_dir: Path,
                 normalizer: VietnameseTextNormalizer | None = None,
                 config: SynthesisConfig | None = None) -> ScriptReport:
    resolved = resolve_voice(voice_id, voices_dir=voices_dir)
    config = config or build_synthesis_config(resolved)
    folder = voices_dir / resolved.voice_id
    card = load_card(voices_dir, resolved.voice_id)
    issues = list(_voice_issues(card, folder / "profile.json"))
    norm = normalizer or VietnameseTextNormalizer()
    path = folder / "lexicon.json"
    if path.resolve().is_relative_to(voices_dir.resolve()):
        norm.set_voice_lexicon(path)
    chunks = []
    originals = dict(scenes)
    planned = ProsodicChunker(norm).chunk_scenes(scenes)
    # A scene consisting only of filtered symbols has no speech chunk.
    spoken_ids = {chunk.scene_id for chunk in planned}
    for sid, source in scenes:
        if sid not in spoken_ids:
            issues.extend(_symbols(source, norm.normalize(source), sid))
    for chunk in planned:
        raw, result, sid = chunk.raw_text, chunk.normalized, chunk.scene_id
        # The chunker contracts whitespace. Keep the source spelling in issues.
        source = originals[sid]
        if raw not in source:
            match = re.search(r"\s+".join(map(re.escape, raw.split())), source)
            if match:
                raw = match[0]
        mode = planned_mode(result.spans, config) if config.engine == "voxcpm2" else "vieneu"
        spoken = result.voxcpm_text if config.engine == "voxcpm2" else result.vieneu_text
        chunks.append(dict(index=chunk.index, scene_id=sid, raw_text=raw, normalized_text=spoken, mode=mode))
        plain = RE_EN_TAG.sub(" ", raw)
        for entry in result.applied:
            plain = plain.replace(entry["before"], " ")
        issues.extend(_english(raw, result.spans, mode, sid))
        issues.extend(_numbers(plain, sid))
        issues.extend(_symbols(plain, result, sid))
        issues.extend(_word_issues(plain, result, norm, card, sid))
    return ScriptReport(not any(i.severity == "error" for i in issues), list(dict.fromkeys(issues)), chunks)
