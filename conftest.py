import os
from pathlib import Path

import pytest


def pytest_collection_finish(session):
    # Runs after every conftest has loaded, so voice_studio/tests/conftest.py keeps its D: temp root
    # even when its folder is only found during collection (e.g. `pytest .`). tmp_path reads it later.
    # Let pytest number each run so concurrent sessions never wipe each other's files.
    temp_root = Path(__file__).resolve().parent / "work" / "pytest-tmp"
    temp_root.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("PYTEST_DEBUG_TEMPROOT", str(temp_root))


@pytest.fixture(autouse=True)
def _no_registry_keys(monkeypatch):
    """Tests must not pick up real API keys from the Windows user environment."""
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
