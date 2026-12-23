import json
from urllib.parse import unquote

import pytest


@pytest.mark.parametrize(("payload", "title"), [
    ({"source": "video:x"}, "Một năm sau"),
    ({"source": "tep:a"}, "Bài giảng"),
    ({"sources": ["tep:a", "tep:b", "tep:c"], "music": "test.mp3"}, "Bài giảng và 2 clip khác"),
])
def test_session_names(client, tmp_path, monkeypatch, payload, title):
    client.get("/studio/")
    state = client.app.state
    monkeypatch.setattr(state.sources, "resolve", lambda ref: tmp_path / "hidden.mp4")
    monkeypatch.setattr(state.sources, "get", lambda ref: dict(name="Bài giảng.mp4", width=1920, height=1080))
    monkeypatch.setattr(state.video_library, "listing", lambda active: dict(items=[
        dict(key="mot-nam", title="Một năm sau", versions=[{"id": "x"}])]))
    monkeypatch.setattr(state.work_lane, "submit", lambda *a, **kw: dict(id="job"))
    sid = client.post("/v1/edit/sessions", json=payload).json()["id"]
    assert client.get("/v1/edit/sessions/" + sid).json()["title"] == title
    if payload.get("source") == "video:x":
        meta = json.loads((tmp_path / "work/edits" / sid / "session.json").read_bytes())
        assert meta["origin"]["key"] == "mot-nam"


@pytest.mark.parametrize("extension", ["srt", "xml", "fcpxml"])
def test_download_name(client, tmp_path, extension):
    client.get("/studio/")
    state = client.app.state
    sid = state.worker.call("edit.reserve", title="Đo góc", origin={}, files={}, kind="chinh")
    dest = tmp_path / "exports" / sid / (sid + ".0123456789." + extension)
    dest.parent.mkdir(parents=True)
    dest.write_bytes(b"file")
    r = client.get(f"/v1/edit/sessions/{sid}/files/{dest.name}")
    assert "Đo góc." + extension in unquote(r.headers["content-disposition"])


def test_gpu_job(client, monkeypatch):
    client.get("/studio/")
    state = client.app.state
    monkeypatch.setattr(state.worker, "call", lambda *a, **kw: "version")
    monkeypatch.setattr(state.work_lane, "submit", lambda kind, params, **kw: dict(kind=kind, cost=kw["cost"]))
    result = client.post("/v1/edit/sessions/1/captions", json={"base": "a"})
    assert result.json() == dict(kind="edit-captions", cost="gpu")
