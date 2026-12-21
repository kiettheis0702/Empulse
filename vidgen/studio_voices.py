"""Human-readable names and synthesis settings shared with ViVoice Studio."""
from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Literal

from .voice_card import Tuning, alias_index, load_card, normalize_alias, valid_id


def project_overrides(voice: dict) -> dict:
    """Translate explicit Studio project fields for CLI and queued projects."""
    overrides = {}
    for key in ("engine", "model", "provider"):
        if voice.get(key) in ("voxcpm2", "vieneu"):
            overrides["engine"] = voice[key]
            break
    if voice.get("style") in ("studio", "tiktok-viral", "edu-clear", "story-podcast"):
        overrides["style_preset"] = voice["style"]
    rate = str(voice.get("rate", ""))
    if re.fullmatch(r"[+-]?\d+%", rate):
        overrides["tempo"] = 1 + int(rate[:-1]) / 100
    return overrides


def studio_voices_dir() -> Path:
    return Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio")) / "voices"


def studio_shortcut(name: str | Path, voices_dir: Path) -> str | None:
    key = normalize_alias(str(name))
    if not valid_id(key) or Path(name).exists() or (voices_dir / key / "profile.json").exists():
        return None
    return alias_index(voices_dir).get(key)


def shortcut_engine(shortcut: str | None, voices_dir: Path | None = None) -> Literal["vieneu", "voxcpm2"]:
    return load_card(voices_dir or studio_voices_dir(), shortcut).tuning.engine if shortcut else "voxcpm2"


def settings(voice_id: str, engine: str, voices_dir: Path) -> Tuning:
    tuning = load_card(voices_dir, voice_id).tuning
    return tuning if tuning.engine == engine else Tuning()


def default_pause_scale(voice_id: str, engine: str, preset: str, voices_dir: Path | None = None) -> float:
    scale = settings(voice_id, engine, voices_dir or studio_voices_dir()).pause_scale_studio
    return scale if preset == "studio" and scale is not None else 1.0


def native_vieneu_preset(voice_id: str, voices_dir: Path | None = None) -> str | None:
    root = voices_dir or studio_voices_dir()
    if shortcut_engine(voice_id, root) == "vieneu":
        raw = json.loads((root / voice_id / "profile.json").read_text(encoding="utf-8"))
        return (raw.get("extra") or {}).get("vieneu_preset")
    return None
