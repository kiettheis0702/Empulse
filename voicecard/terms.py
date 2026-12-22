"""Per-video readings and optional topic packs shared by script tools and ViVoice."""
from __future__ import annotations

import hashlib
import json
import re
import unicodedata
from collections.abc import Mapping, Sequence
from dataclasses import astuple, dataclass
from pathlib import Path

PACKS_DIR = Path(__file__).with_name("term_packs")


class TermError(ValueError):
    """An invalid declaration, safe to report to a script author."""


@dataclass(frozen=True)
class Term:
    write: str
    say: str
    heard: tuple[str, ...] = ()


@dataclass(frozen=True)
class TermSet:
    video: tuple[Term, ...]
    packs: tuple[Term, ...]
    fingerprint: str


def _text(value, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise TermError(f"Trường {field} phải là chuỗi có nội dung.")
    return unicodedata.normalize("NFC", value.strip())


def _sequence(value, field: str) -> Sequence:
    if isinstance(value, (str, bytes, bytearray)) or not isinstance(value, Sequence):
        raise TermError(f"Trường {field} phải là danh sách.")
    return value


def _term(write, value) -> Term:
    if isinstance(value, str):
        value = {"say": value}
    if not isinstance(value, Mapping) or set(value) - {"say", "heard"}:
        raise TermError("Cách đọc phải là chuỗi hoặc mục có say và tùy chọn heard.")
    heard = _sequence(value.get("heard", ()), "heard")
    return Term(_text(write, "write"), _text(value.get("say"), "say"),
                tuple(_text(h, "heard") for h in heard))


def load_terms(terms: Mapping[str, str | Mapping] | None, packs: Sequence[str] = (), *,
               root: Path = PACKS_DIR) -> TermSet:
    if terms is not None and not isinstance(terms, Mapping):
        raise TermError("Trường terms phải là bảng cách đọc.")
    video = tuple(sorted((_term(k, v) for k, v in (terms or {}).items()), key=lambda t: t.write))
    entries = []
    for name in _sequence(packs, "packs"):
        if not isinstance(name, str) or not re.fullmatch(r"[a-zA-Z0-9_-]+", name):
            raise TermError("Tên gói cách đọc không hợp lệ.")
        try:
            rows = json.loads((root / f"{name}.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            raise TermError(f"Không đọc được gói cách đọc {name}.") from None
        for row in _sequence(rows, "gói cách đọc"):
            if not isinstance(row, dict) or "write" not in row:
                raise TermError("Mỗi mục trong gói cần có chữ viết (write).")
            entries.append(_term(row.pop("write"), row))
    for group in (video, entries):
        if len({t.write for t in group}) != len(group):
            raise TermError("Trùng chữ viết trong bảng cách đọc.")
    content = [[astuple(t) for t in group] for group in (video, entries)]
    fingerprint = hashlib.sha1(json.dumps(content).encode()).hexdigest() if video or entries else ""
    return TermSet(video, tuple(entries), fingerprint)
