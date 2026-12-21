"""Portable voice metadata. Importing this module must never load an ML runtime."""
from __future__ import annotations

import hashlib
import json
import math
import os
import re
import tempfile
import unicodedata
import warnings
from dataclasses import asdict, dataclass, field, fields
from datetime import datetime
from pathlib import Path
from typing import Literal

CARD_FILE = "card.json"


@dataclass
class Rights:
    license: str = "unknown"
    commercial_ok: bool = False
    internal_only: bool = False
    source_url: str = ""
    consent_file: str | None = None
    note: str = ""


@dataclass
class Tuning:
    engine: Literal["voxcpm2", "vieneu"] = "voxcpm2"
    steps: int = 24
    cfg_scale: float | None = None
    temperature: float = 0.78
    top_k: int = 25
    pause_scale_studio: float | None = None
    candidates: int = 2
    prompt_style: str | None = None
    room_tone: bool = True


@dataclass
class VoiceCard:
    voice_id: str
    status: Literal["draft", "tested", "certified", "retired"] = "draft"
    aliases: list[str] = field(default_factory=list)
    rights: Rights = field(default_factory=Rights)
    tags: dict = field(default_factory=dict)
    tuning: Tuning = field(default_factory=Tuning)
    known_issues: list[str] = field(default_factory=list)
    bench: dict = field(default_factory=dict)
    human: list[dict] = field(default_factory=list)
    updated_at: str = ""


def valid_id(value: str) -> bool:
    return bool(re.fullmatch(r"[\w-]+", value))


def has_card(voices_dir: Path, voice_id: str) -> bool:
    return valid_id(voice_id) and (voices_dir / voice_id / CARD_FILE).is_file()


def _known(cls, obj):
    if not isinstance(obj, dict):
        raise ValueError(cls.__name__)
    return {f.name: obj[f.name] for f in fields(cls) if f.name in obj}


def _validate(c: VoiceCard) -> None:
    t, r = c.tuning, c.rights
    if not valid_id(c.voice_id) or c.status not in ("draft", "tested", "certified", "retired"):
        raise ValueError("voice_id/status")
    if (t.engine not in ("voxcpm2", "vieneu")
            or any(type(x) is not int or x <= 0 for x in (t.steps, t.top_k, t.candidates))
            or t.temperature is None
            or any(x is not None and (type(x) not in (float, int) or not math.isfinite(x) or x < 0)
                   for x in (t.temperature, t.cfg_scale, t.pause_scale_studio))
            or any(type(x) is not bool for x in (t.room_tone, r.internal_only, r.commercial_ok))
            or (r.internal_only and r.commercial_ok)):
        raise ValueError("tuning/rights")
    if (not all(isinstance(x, dict) for x in (c.tags, c.bench))
            or not all(isinstance(x, str) for x in (c.updated_at, r.license, r.note, r.source_url))
            or any(x is not None and not isinstance(x, str) for x in (r.consent_file, t.prompt_style))
            or any(not isinstance(seq, list) or any(not isinstance(x, typ) for x in seq)
                   for seq, typ in ((c.aliases, str), (c.known_issues, str), (c.human, dict)))):
        raise ValueError("metadata")


def load_card(voices_dir: Path, voice_id: str, *, strict: bool = False) -> VoiceCard:
    if not has_card(voices_dir, voice_id):
        return VoiceCard(voice_id)
    path = voices_dir / voice_id / CARD_FILE
    try:
        data = _known(VoiceCard, json.loads(path.read_text(encoding="utf-8-sig")))
        if data.get("voice_id") != voice_id:
            raise ValueError("voice_id")
        data["rights"] = Rights(**_known(Rights, data.get("rights", {})))
        data["tuning"] = Tuning(**_known(Tuning, data.get("tuning", {})))
        card = VoiceCard(**data)
        _validate(card)
        return card
    except (OSError, TypeError, ValueError, OverflowError) as exc:
        if strict:
            raise
        warnings.warn(f"Thẻ giọng lỗi {path}: {exc}. Dùng mặc định.", stacklevel=2)
        return VoiceCard(voice_id)


def atomic_json(path: Path, data) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as f:
        tmp = Path(f.name)
    try:
        tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False), encoding="utf-8")
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)
    return path


def save_card(voices_dir: Path, card: VoiceCard) -> Path:
    _validate(card)
    card.updated_at = datetime.now().astimezone().isoformat()
    return atomic_json(voices_dir / card.voice_id / CARD_FILE, asdict(card))


def tuning_fingerprint(card: VoiceCard) -> str:
    return hashlib.sha1(json.dumps(asdict(card.tuning), sort_keys=True).encode()).hexdigest()[:12]


def normalize_alias(name: str) -> str:
    value = unicodedata.normalize("NFD", name.strip().casefold().replace("đ", "d"))
    return re.sub(r"[\s-]+", "-", "".join(c for c in value if not unicodedata.combining(c)))


def alias_index(voices_dir: Path) -> dict[str, str]:
    ids: dict[str, set[str]] = {}
    for path in sorted(voices_dir.glob("*/card.json")):
        card = load_card(voices_dir, path.parent.name)
        if card.status != "retired":
            for key in map(normalize_alias, card.aliases):
                if key:
                    ids.setdefault(key, set()).add(card.voice_id)
    ambiguous = [key for key, group in ids.items() if len(group) > 1]
    if ambiguous:
        warnings.warn(f"Bí danh trùng, hãy dùng mã giọng: {ambiguous}", stacklevel=2)
    return {key: next(iter(group)) for key, group in ids.items() if len(group) == 1}
