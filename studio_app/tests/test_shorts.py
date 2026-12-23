import pytest

ROOT = "/v1/edit/shorts"


def test_guard_and_source_refs(client):
    assert client.get(ROOT + "/unknown").status_code == 403
    client.get("/studio/")
    assert client.post(ROOT, json={}, headers={"origin": "http://example.org"}).status_code == 403
    assert client.post(ROOT, json={"source": "C:/movie.mp4"}).status_code == 404
    assert client.post(ROOT + "/compare", json={
        "key": "../bad","left": "a","right": "b","audio": "right"}).status_code == 404


@pytest.mark.parametrize("bad", [{"lut": "../a"}, {"focus_x": 2}, {"framing_mode": "unsafe"}])
def test_bad_clip(client, bad):
    client.get("/studio/")
    clip = dict(id="clip-01", start=0, end=3, title="Test", focus_x=.6, framing_mode="manual_focus",
                caption_style="empire-clean", lut="none", selected=True)
    res = client.patch(ROOT + "/test", json={"base": "1", "patches": [clip | bad]})
    assert res.status_code == 422


def test_job_costs_snapshots_and_private_paths(client, monkeypatch, tmp_path):
    client.get("/studio/")
    state = client.app.state
    calls = []
    monkeypatch.setattr(state.sources, "resolve", lambda ref: tmp_path / "bài thử.mov")
    monkeypatch.setattr(state.sources, "get", lambda ref: dict(
        kind="video", missing=False, width=1080, height=1920))

    def submit(kind, params, **opts):
        calls.append((kind, params, opts))
        return dict(id="1", owner=opts["owner"], kind=kind)

    monkeypatch.setattr(state.work_lane, "submit", submit)
    response = client.post(ROOT, json={"source": "tep:1"})
    assert response.status_code == 200 and "bài thử.mov" not in response.text
    session = response.json()["owner"].split(":")[1]
    assert calls[0][2]["cost"] == "gpu" and calls[0][1]["height"] == 1920

    def call(method, **params):
        assert method == "shorts.prepare"
        assert params == dict(session=session, base="abc", ids=["clip-01"])
        return [{"title": "Bản lúc bấm xuất"}]

    monkeypatch.setattr(state.worker, "call", call)
    url = ROOT + "/" + session
    assert client.post(url + "/export", json={"base": "abc", "ids": ["clip-01"]}).status_code == 200
    assert calls[-1][2]["cost"] == "heavy" and calls[-1][1]["snaps"][0]["title"] == "Bản lúc bấm xuất"
    assert client.post(url + "/bench/clip-01", json={"base": "abc"}).status_code == 200
    assert calls[-1][0] == "shorts-bench"
