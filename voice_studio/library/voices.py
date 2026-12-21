"""Public metadata for the existing voice bank. Never load audio samples into memory."""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path
from types import SimpleNamespace

import soundfile

from vidgen.voice_card import load_card, valid_id

from .. import bank
from ..ids import asset_id
from ..rights import license_warning


def search_key(text: str) -> str:
    folded = unicodedata.normalize("NFD", text.casefold().replace("đ", "d"))
    return " ".join("".join(c for c in folded if not unicodedata.combining(c)).split())


def public(value):
    """Keep free-form fields (including nested QA notes) free of local paths."""
    if isinstance(value, str) and re.search(r"(?<![a-zA-Z])[a-zA-Z]:[\\/]|\\\\", value):
        return None
    if isinstance(value, list):
        return [public(x) for x in value]
    if isinstance(value, dict):
        return {k: public(v) for k, v in value.items() if public(k) is not None}
    return value


def duration(path: Path) -> float | None:
    try:
        info = soundfile.info(path)
        return round(info.frames / info.samplerate, 4)
    except (OSError, RuntimeError, ValueError, ZeroDivisionError):
        return None


def profiles(data: Path, voice_id: str | None = None):
    voices = data / "voices"
    if voice_id is not None and not valid_id(voice_id):
        return
    folders = [voices / voice_id] if voice_id else sorted(p.parent for p in voices.glob("*/profile.json"))
    for folder in folders:
        path = folder / "profile.json"
        if not valid_id(folder.name) or not path.resolve().is_relative_to(voices.resolve()):
            continue
        try:
            p = json.loads(path.read_text(encoding="utf-8-sig"))
        except (OSError, ValueError):
            continue
        if isinstance(p, dict):
            extra = p.get("extra") if isinstance(p.get("extra"), dict) else {}
            yield SimpleNamespace(**{**p, "dir": folder, "voice_id": folder.name, "extra": extra})


def sample_files(data: Path, profile, *, styles=True):
    folder = profile.dir
    refs = [("prompt", "Mẫu giọng", getattr(profile, "prompt_wav", None)),
            ("reference", "Tham chiếu", getattr(profile, "reference_wav", None))]
    refs.extend(("held_out", f"Mẫu kiểm tra {i}", path)
                for i, path in enumerate(bank.held_out_paths(profile), 1))
    prompts = profile.extra.get("prompt_bank")
    if styles and isinstance(prompts, dict):
        labels = {"calm": "Nhẹ nhàng", "energetic": "Sôi nổi", "question": "Câu hỏi", "bilingual": "Song ngữ"}
        refs.extend(("style", labels.get(key, key), entry.get("wav"))
                    for key, entry in prompts.items() if isinstance(entry, dict))
    for kind, label, ref in refs:
        if not isinstance(ref, (str, Path)) or not ref or str(ref).startswith(("\\\\", "//")):
            continue
        path = (folder / ref).resolve()
        if path.is_relative_to(data / "voices") and path.suffix.lower() == ".wav" and path.is_file():
            yield asset_id(path, data), path, kind, label


def samples(data: Path, profile) -> list[dict]:
    return [dict(asset_id=aid, kind=kind, label=label, duration_sec=duration(path))
            for aid, path, kind, label in sample_files(data, profile, styles=False)]


def list_voices(data: Path, include_retired: bool = False) -> list[dict]:
    result = []
    for p in profiles(data):
        card = load_card(p.dir.parent, p.voice_id)
        if card.status == "retired" and not include_retired:
            continue
        name = public(getattr(p, "display_name", None)) or p.voice_id
        aliases = [a for a in card.aliases if public(a)]
        result.append(public(dict(
            voice_id=p.voice_id, display_name=name, aliases=aliases,
            accent=card.tags.get("accent") or getattr(p, "accent", None),
            gender=card.tags.get("gender") or getattr(p, "gender", None),
            status="approved" if card.status == "certified" else card.status,
            engine_default=card.tuning.engine,
            rights=dict(commercial_ok=card.rights.commercial_ok,
                        rights_confirmed=p.extra.get("rights_confirmed") is True,
                        license_warning=license_warning(p)),
            samples=samples(data, p), search_key=search_key(" ".join([name, *aliases])),
        )))
    return result
