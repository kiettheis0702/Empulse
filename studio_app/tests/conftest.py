import pytest
from fastapi.testclient import TestClient


@pytest.fixture
def client(tmp_path, monkeypatch, engine):
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    from studio_app.app import app
    monkeypatch.setattr("studio_app.app.ClaudeEngine", lambda: engine)
    monkeypatch.setattr("studio_app.routers.chat.REPO", tmp_path)
    url = "http://127.0.0.1:7894"
    with TestClient(app, base_url=url, headers={"origin": url}) as http:
        yield http
    assert not hasattr(app.state, "jobs")
    assert not hasattr(app.state, "chat_store")


@pytest.fixture
def engine():
    import sys
    from pathlib import Path
    from studio_app.engines.claude import ClaudeEngine
    return ClaudeEngine([sys.executable, "-u", str(Path(__file__).with_name("fake_claude.py"))])
