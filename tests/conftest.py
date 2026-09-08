import os

import pytest


@pytest.fixture(autouse=True)
def _no_registry_keys(monkeypatch):
    """Tests must not pick up real API keys from the Windows user environment."""
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
