import os
from pathlib import Path

import pytest

# Keep test temp files off the small C: drive, but let pytest create a fresh numbered dir per run
# (<root>/pytest-of-<user>/pytest-N, lock-protected). A fixed --basetemp is wiped at session start,
# so two sessions running pytest at the same time deleted each other's files (flaky ffmpeg/IO tests).
_TEMP_ROOT = Path(__file__).resolve().parent.parent / "work" / "pytest-tmp"
_TEMP_ROOT.mkdir(parents=True, exist_ok=True)
os.environ.setdefault("PYTEST_DEBUG_TEMPROOT", str(_TEMP_ROOT))


@pytest.fixture(autouse=True)
def _no_registry_keys(monkeypatch):
    """Tests must not pick up real API keys from the Windows user environment."""
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
