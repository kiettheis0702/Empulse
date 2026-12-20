"""Shared state for local ViVoice processes. Importing this module starts no workers."""
import os
from pathlib import Path

from .. import config


def state_dir() -> Path:
    return Path(os.environ.get("VOICE_STUDIO_ROOT", config.STUDIO_DATA_ROOT)) / "state"
