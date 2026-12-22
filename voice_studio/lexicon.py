"""Scoped pronunciation rules. Matching is against the source, never earlier replacements."""
from __future__ import annotations

import os
import re
import tempfile
import threading
import unicodedata
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Callable, Literal
from uuid import uuid4

import regex
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from voicecard.terms import Term, TermSet

from .config import STUDIO_DATA_ROOT

WINDOWS_PATH = re.compile(r"(?<!\w)[A-Za-z]:[\\/]|\\\\[^\\]+\\")
WRITE_LOCK = threading.Lock()


def _now() -> datetime:
    return datetime.now(timezone.utc)


@lru_cache(maxsize=512)
def _compile(pattern: str, is_regex: bool):
    return regex.compile(pattern if is_regex else rf"(?<!\w){regex.escape(pattern)}(?!\w)")


class Entry(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, frozen=True)

    id: str = Field(default_factory=lambda: uuid4().hex, pattern=r"^[\w-]{1,100}$")
    pattern: str = Field(min_length=1, max_length=256)
    regex: bool = False
    replacement: str = Field(min_length=1, max_length=512)
    scope: str = Field(default="global", pattern=r"^(global|(project|voice):[\w-]{1,128})$")
    lang: Literal["vi", "en", "any"] = "any"
    context: Literal["any", "formula", "text"] = "any"
    note: str = Field(default="", max_length=1000)
    updated_at: datetime = Field(default_factory=_now)

    @field_validator("pattern", "replacement", "note")
    @classmethod
    def safe_text(cls, value):
        if WINDOWS_PATH.search(value):
            raise ValueError("Không dùng đường dẫn trong từ điển.")
        return unicodedata.normalize("NFC", value)

    @model_validator(mode="after")
    def check_pattern(self):
        try:
            if _compile(self.pattern, self.regex).match("", timeout=.05):
                raise ValueError("Biểu thức khớp chuỗi trống.")
        except (regex.error, OverflowError, RecursionError, TimeoutError) as exc:
            raise ValueError("Biểu thức không hợp lệ.") from exc
        return self

    def refreshed(self, entry_id: str) -> Entry:
        return self.model_copy(update={"id": entry_id, "updated_at": _now()})


class Lexicon(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)
    version: Literal[1]
    entries: tuple[Entry, ...] = Field(max_length=5000)

    @model_validator(mode="after")
    def unique(self):
        if len({e.id for e in self.entries}) != len(self.entries):
            raise ValueError("Mã mục từ bị trùng.")
        return self

    def find(self, entry_id: str):
        return next((e for e in self.entries if e.id == entry_id), None)

    def change(self, entry_id: str, entry: Entry | None) -> Lexicon:
        rows = [e for e in self.entries if e.id != entry_id]
        if entry:
            rows.append(entry.refreshed(entry_id))
        return Lexicon(version=1, entries=rows)

    def save(self):
        path = _path()
        path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
            temp = Path(f.name)
        try:
            temp.write_text(self.model_dump_json(indent=2), encoding="utf-8")
            os.replace(temp, path)
        finally:
            temp.unlink(missing_ok=True)

    def apply(self, text: str, *, source: str, voice: str | None, project: str | None, lang: str,
              formulas: list[tuple[int, int]], applied: list[dict],
              terms: TermSet | None = None, shield: Callable[[int, Term], str] | None = None) -> str:
        scopes = ["global"]
        if project:
            scopes.append(f"project:{project}")
        if voice:
            scopes.append(f"voice:{voice}")
        rules = [e for e in self.entries if e.scope in scopes and e.lang in ("any", lang)]
        # A more specific scope always wins overlapping matches. At equal
        # scope prefer longer patterns, then the most recently saved entry.
        rules.reverse()
        rules.sort(key=lambda e: (scopes.index(e.scope), len(e.pattern)), reverse=True)
        candidates: list[Entry | Term] = rules
        if terms and lang != "en":
            # Video overrides web rules, which in turn override topic defaults.
            candidates = [*sorted(terms.video, key=lambda t: -len(t.write)), *rules,
                          *sorted(terms.packs, key=lambda t: -len(t.write))]
        occupied = bytearray(len(text))
        matches = []
        for entry in candidates:
            pattern = _compile(entry.write, False) if isinstance(entry, Term) else _compile(entry.pattern, entry.regex)
            for match in pattern.finditer(text, timeout=.05):
                start, end = match.span()
                if end <= start or any(occupied[start:end]):
                    continue
                if isinstance(entry, Entry) and entry.context != "any":
                    formula = any(a < end and start < b for a, b in formulas)
                    if formula != (entry.context == "formula"):
                        continue
                occupied[start:end] = b"\1" * (end - start)
                matches.append((start, end, entry))
        parts, pos = [], 0
        for start, end, entry in sorted(matches):
            if isinstance(entry, Term):
                replacement = shield(start, entry) if shield else entry.say
                row = dict(entry_id=f"term:{entry.write}", before=text[start:end], after=entry.say)
                if entry.heard:
                    row["heard"] = list(entry.heard)
            else:
                replacement = entry.replacement
                row = dict(entry_id=entry.id, before=text[start:end], after=replacement)
            parts.extend((source[pos:start], replacement))
            applied.append(row)
            pos = end
        return "".join(parts) + source[pos:]


def _path() -> Path:
    return Path(os.environ.get("VOICE_STUDIO_ROOT") or STUDIO_DATA_ROOT) / "state" / "lexicon.json"


@lru_cache(maxsize=4)
def _load(path: Path, mtime: int, size: int, inode: int) -> Lexicon:
    return Lexicon.model_validate_json(path.read_bytes())


def load() -> Lexicon:
    path = _path()
    try:
        stat = path.stat()
        return _load(path, stat.st_mtime_ns, stat.st_size, stat.st_ino)
    except FileNotFoundError:
        return Lexicon(version=1, entries=())
