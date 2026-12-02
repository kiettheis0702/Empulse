"""Voice markup helpers shared across `vidgen` (director tags, speaker prefixes, `<en>`/`<math>` spans).

`voice_studio` interprets inline `[Director Tags]` (`[hào hứng]`, `[nghỉ 1.0s]`, `[chồng lời 0.14s]`),
speaker prefixes (`[Nam:empire-nam]:`, `[voice:ngoc-huyen-2-0]:`, `[Nữ]:`), and `<en>`/`<math>` tags.
On-screen subtitles, scene HTML templates, Remotion props, and non-studio TTS providers (`edge`,
`gemini`, `openai`, `fpt`) must receive clean display/spoken text with all markup stripped.
"""
from __future__ import annotations

import re

_RESERVED_INLINE_HEADS = r"(?:nghỉ|nghi|pause|chồng\s*lời|chong\s*loi|cướp\s*lời|cuop\s*loi|overlap)"

# Speaker prefixes at line start OR after whitespace (when continuous mode joins scenes):
#   - [voice:empire-nam]:  or  [voice:empire-nam]
#   - [Nam:empire-nam]:    or  [Nam:empire-nam]
#   - [Nam]:               (colon after ']' required when voice_id is omitted)
SPEAKER_PREFIX = re.compile(
    rf"(?:^|(?<=\s))(?:"
    rf"\[\s*voice\s*:\s*[\w-]+\s*\]\s*:?\s*|"
    rf"\[\s*(?!{_RESERVED_INLINE_HEADS}\b)[^:\]\n]{{1,28}}\s*:\s*[A-Za-z][\w-]*\s*\]\s*:?\s*|"
    rf"\[\s*[^:\]\n]{{1,28}}\s*\]\s*:\s*"
    rf")",
    re.IGNORECASE | re.MULTILINE,
)

INLINE_TAG = re.compile(r"\[[^\]\n]{1,40}\]")
XML_WRAP_TAG = re.compile(r"<(en|math)>(.*?)</\1>", re.IGNORECASE | re.DOTALL)
ORPHAN_XML_TAG = re.compile(r"</?(?:en|math)>", re.IGNORECASE)
_TRAILING_TAGS = re.compile(r"(?:\s*\[[^\]\n]{1,40}\])+\s*$")


def has_voice_markup(text: str) -> bool:
    """Return True if `text` contains director tags, speaker prefixes, or `<en>`/`<math>` markup."""
    if not text:
        return False
    return bool(
        SPEAKER_PREFIX.search(text)
        or INLINE_TAG.search(text)
        or XML_WRAP_TAG.search(text)
        or ORPHAN_XML_TAG.search(text)
    )


def strip_voice_markup(text: str) -> str:
    """Text shown on screen / read by non-studio providers: no director tags, no speaker prefixes, no XML wrappers."""
    if not text:
        return ""
    out = XML_WRAP_TAG.sub(lambda m: m.group(2), text)
    out = ORPHAN_XML_TAG.sub(" ", out)
    out = SPEAKER_PREFIX.sub(" ", out)
    out = INLINE_TAG.sub(" ", out)
    return re.sub(r"\s{2,}", " ", out).strip()


def ensure_terminal_punct(text: str) -> str:
    """Ensure spoken text ends with sentence punctuation without putting '.' after a trailing `[nghỉ ...]` tag."""
    s = (text or "").strip()
    if not s:
        return s
    clean = strip_voice_markup(s)
    if not clean or clean.endswith((".", "!", "?", "…")):
        return s
    m = _TRAILING_TAGS.search(s)
    if m and s[:m.start()].strip():
        head = s[:m.start()].rstrip()
        tail = s[m.start():]
        if not head.endswith((".", "!", "?", "…")):
            return f"{head}.{tail}"
        return s
    return s + "."
