"""Shared pytest setup for voice_studio tests."""
from __future__ import annotations

import os
from pathlib import Path

# Numbered, lock-protected per-run temp dirs on D: (<root>/pytest-of-<user>/pytest-N) instead of one fixed
# --basetemp: two sessions running these tests at the same time used to wipe each other's temp files.
# An explicit --basetemp on the command line still wins.
_TEMP_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio")) / "temp" / "pytest-runs"
try:
    _TEMP_ROOT.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("PYTEST_DEBUG_TEMPROOT", str(_TEMP_ROOT))
except OSError:
    pass  # D: unavailable: fall back to pytest's default temp location
