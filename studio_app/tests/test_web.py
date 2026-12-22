from fastapi import FastAPI
from fastapi.testclient import TestClient

from voice_studio import server
from studio_app.app import app


def test_api_only():
    assert app is not server.app
    assert server.create_app() is not server.app
    assert all(getattr(r, "path", None) != "/studio" for r in server.app.routes)
    api = TestClient(server.app)
    for path, status in [("/", 200), ("/studio/", 404)]:
        response = api.get(path, follow_redirects=False)
        assert response.status_code == status
        assert "python -m studio_app" in response.text
    assert api.get("/v1/studio-chat/conversations").status_code == 404


def test_web_and_lifespans(client, monkeypatch):
    assert client.get("/", follow_redirects=False).headers["location"] == "/studio/"
    assert "/studio/assets/" in client.get("/studio/").text
    assert app.state.chat_runner.url == "http://127.0.0.1:7894"
    monkeypatch.setattr(app.state.jobs, "queue_length", lambda: 42)
    assert client.get("/v1/status").json()["queue_length"] == 42
    assert not hasattr(server.app.state, "jobs")


def test_spa(tmp_path):
    from studio_app.web import StudioFiles

    app = FastAPI()
    app.mount("/studio", StudioFiles(tmp_path))
    client = TestClient(app)
    assert "Giao diện mới chưa được build" in client.get("/studio").text
    (tmp_path / "index.html").write_text("Studio")
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets/index-1234abcd.js").write_text("js")
    assert client.get("/studio/").text == client.get("/studio/history/h_123").text == "Studio"
    js = client.get("/studio/assets/index-1234abcd.js")
    assert js.text == "js" and "immutable" in js.headers["cache-control"]
    assert client.get("/studio/assets/missing.js").status_code == 404
