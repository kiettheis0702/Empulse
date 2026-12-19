"""Human-readable names shared by vidgen and ViVoice Studio, without loading ML libraries."""
from __future__ import annotations

import re
import unicodedata
from pathlib import Path
from typing import Literal


# "Adam" (southern preset) and hf-adam-tiktok-vn are different voices.
NATIVE_PRESETS = {"vieneu-adam-bua": "Adam bựa", "vieneu-hai-dang": "Hải Đăng"}
VBEE_PROFILES = {"vbee-quoc-huy-pro": 0.35, "vbee-thanh-long-beta": 0.45}
_SHORTCUTS = {vid.removeprefix("vieneu-"): vid for vid in NATIVE_PRESETS}
_SHORTCUTS.update({vid.removeprefix("vbee-"): vid for vid in VBEE_PROFILES})


def shortcut_engine(shortcut: str | None) -> Literal["vieneu", "voxcpm2"]:
    """Only a native nickname opts into VieNeu. An explicit profile ID keeps VoxCPM2."""
    return "vieneu" if shortcut in NATIVE_PRESETS else "voxcpm2"


def default_pause_scale(voice_id: str, engine: str, preset: str) -> float:
    """Account for lead/trail silence already inside each take."""
    if voice_id in NATIVE_PRESETS and engine == "vieneu" and preset == "studio":
        return 0.45
    if voice_id in VBEE_PROFILES and engine == "voxcpm2" and preset == "studio":
        return VBEE_PROFILES[voice_id]
    return 1.0


def studio_shortcut(name: str | Path, voices_dir: Path) -> str | None:
    """Resolve only the full nickname. Preserve files, existing local IDs and explicit profile IDs."""
    key = unicodedata.normalize("NFD", str(name).strip().casefold().replace("đ", "d"))
    key = "".join(c for c in key if not unicodedata.combining(c))
    key = re.sub(r"[\s-]+", "-", key)
    profile_id = _SHORTCUTS.get(key)
    if not profile_id or Path(name).exists() or (voices_dir / key / "profile.json").exists():
        return None
    return profile_id
