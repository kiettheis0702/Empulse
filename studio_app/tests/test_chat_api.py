import asyncio
import json

import pytest

BASE = "/v1/studio-chat"
CONVS = BASE + "/conversations"


@pytest.fixture
def cid(client):
    client.get("/studio/")
    return client.post(CONVS, json={}).json()["id"]


def test_crud(client, cid):
    path = f"{CONVS}/{cid}"
    assert client.patch(path, json={"title": "Xin chào", "mode": "plan"}).json()["title"] == "Xin chào"
    assert client.patch(path, json={"native_id": "bad"}).status_code == 422
    assert client.patch(path, json={"model": "--dangerously-skip-permissions"}).status_code == 422
    assert client.delete(path).status_code == 200
    assert client.get(CONVS).json() == []
    assert client.get(path + "/events").status_code == 404


def test_reconnect(client, cid):
    from studio_app.events import Event
    from studio_app.routers.chat import stream
    db = client.app.state.chat_store
    for i in range(3):
        db.append(cid, None, Event("notice", {"i": i}))

    async def read(after, n):
        gen = stream(db, cid, after)
        try:
            packets = [await asyncio.wait_for(anext(gen), 1) for _ in range(n)]
            return [json.loads(p.split("data: ")[1]) for p in packets]
        finally:
            await gen.aclose()
    first, = asyncio.run(read(0, 1))
    rest = asyncio.run(read(first["seq"], 2))
    assert [e["data"]["i"] for e in [first, *rest]] == [0, 1, 2]


def test_upload(client, cid, tmp_path, monkeypatch):
    url = BASE + "/uploads"
    params = {"conv_id": cid, "filename": r"..\bad:name.MP4"}
    r = client.post(url, params=params, content=b"abc")
    assert r.status_code == 200
    folder = tmp_path / "input/studio" / cid
    path = folder / r.json()["id"]
    assert path.parent == folder and path.read_bytes() == b"abc"
    monkeypatch.setattr("studio_app.routers.chat.MAX_UPLOAD", 3)
    assert client.post(url, params=params, content=iter([b"123", b"4"])).status_code == 413
    assert list(folder.iterdir()) == [path]
    params["filename"] = "x.mp4.exe"
    assert client.post(url, params=params, content=b"x").status_code == 415
    bad = {"client_id": "a", "text": "hi", "attachments": ["../secret.txt"]}
    assert client.post(f"{CONVS}/{cid}/messages", json=bad).status_code == 422
