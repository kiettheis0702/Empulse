import json
import os
import subprocess

import numpy as np
import pytest
import soundfile as sf
from fastapi import FastAPI
from fastapi.testclient import TestClient

from voice_studio import loudness
from voice_studio.library import api
from voice_studio.routers import feature_routers


def client():
    app = FastAPI()
    for router in feature_routers():
        app.include_router(router)
    return TestClient(app)


@pytest.fixture
def pair(tmp_path, monkeypatch):
    library = api.Library(tmp_path, tmp_path / "projects")
    monkeypatch.setattr(api, "library", library)
    for i, voice in enumerate(("mai", "nam")):
        folder = library.outputs / voice
        folder.mkdir(parents=True)
        tone = .2 * 10 ** (-6 * i / 20) * np.sin(2 * np.pi * 1000 * np.arange(96000) / 48000)
        sf.write(folder / "test.wav", tone, 48000, subtype="FLOAT")
        (folder / "manifest.json").write_text(json.dumps(dict(
            text="Chào bạn", voice_id=voice, voice_name=voice.title(), wav="test.wav",
        )), encoding="utf-8")
    return library.history()["items"]


def compare(pair):
    res = client().post("/v1/compare", json={"history_ids": [r["history_id"] for r in pair]})
    assert res.status_code == 200, res.text
    return res.json()


def test_match_measured_loudness(pair, tmp_path):
    items = compare(pair)["items"]
    assert abs(items[0]["lufs"] - items[1]["lufs"]) == pytest.approx(6, abs=.15)
    levels = []
    for item in items:
        assert item["duration_sec"] == pytest.approx(2)
        samples, rate = sf.read(api.library.asset(item["asset_id"]))
        output = tmp_path / (item["label"] + ".wav")
        sf.write(output, samples * 10 ** (item["gain_db"] / 20), rate)
        levels.append(loudness.measure(item["label"], output)[0])
    assert abs(levels[0] - levels[1]) <= .5


def test_gate_cache_and_mp3(tmp_path):
    file = tmp_path / "tone.wav"
    tone = .2 * np.sin(2 * np.pi * 1000 * np.arange(96000) / 48000)
    sf.write(file, np.concatenate([tone, tone * .001, tone * .001]), 48000)
    level, duration = loudness.measure("tone", file)
    assert -18 < level < -16 and duration == pytest.approx(6)
    hits = loudness._measure.cache_info().hits
    assert loudness.measure("tone", file)[0] == level
    assert loudness._measure.cache_info().hits == hits + 1
    sf.write(file, tone * .5, 48000)
    os.utime(file, (100, 100))
    assert loudness.measure("tone", file)[0] < level - 5
    mp3 = file.with_suffix(".mp3")
    subprocess.run([loudness.find_ffmpeg(), "-loglevel", "error", "-i", str(file), str(mp3)], check=True)
    assert loudness.measure("mp3", mp3)[0] == pytest.approx(-23, abs=1)


def test_blind_persists_after_reopen(pair, monkeypatch):
    monkeypatch.setattr("voice_studio.routers.compare.secrets.randbelow", lambda n: 1)
    before = compare(pair)
    url = "/v1/compare/" + before["session_id"]
    assert client().get(url).json() == before
    assert all(i["voice_name"] is None for i in before["items"])
    assert before["items"][0]["asset_id"] == pair[1]["assets"]["wav"]
    visible = client().post(url + "/visibility", json={"blind": False}).json()
    assert [i["voice_name"] for i in visible["items"]] == [r["voice_name"] for r in reversed(pair)]
    assert client().get(url).json() == visible
    assert client().post(url + "/visibility", json={"blind": True}).json() == before
    choice = {"winner": "B", "reason": "Rõ dấu hơn"}
    assert client().post(url + "/choice", json=choice).is_success
    assert client().get(url).json()["choice"] == choice


def test_reuse_and_plan(pair):
    c = client()
    plan = c.post("/v1/compare", json={"voices": ["mai", "mai"], "text": "Chào bạn"}).json()
    assert plan["needs_creation"] and plan["history_ids"][0] and plan["history_ids"][1] is None
    assert c.post("/v1/compare", json={"voices": ["mai", "nam"], "text": "Chào bạn"}).json()["items"]
    assert c.post("/v1/compare", json={"voices": ["mai", "nam"], "text": "Lời khác"}).json() == {
        "needs_creation": True, "history_ids": [None, None]}


def test_scoped_choice_uses_actual_winner(pair):
    scope = dict(project_id="p", scene_id="s", line_id="l")
    app = FastAPI()
    pins = []
    takes = [{**r, "take_id": "t_" + str(i), "scope": scope} for i, r in enumerate(pair)]

    @app.get("/v1/takes")
    def get():
        return {"takes": takes}

    for router in feature_routers():
        if router.prefix == "/v1/compare":
            app.include_router(router)
    c = TestClient(app)
    data = c.post("/v1/compare", json={"take_ids": ["t_0", "t_1"]}).json()
    assert data["scope"] == scope
    url = "/v1/compare/" + data["session_id"]
    choice = {"winner": "B", "reason": "Rõ"}
    assert c.post(url + "/choice", json=choice).status_code == 503
    assert c.get(url).json()["choice"] is None

    @app.put("/v1/pins")
    def put(payload: dict):
        pins.append(payload)
        return {"take_id": payload["take_id"], "scope": scope}

    assert c.post(url + "/choice", json=choice).json()["choice"] == choice
    winner = next(t for t in takes if t["assets"]["wav"] == data["items"][1]["asset_id"])
    assert pins == [{**scope, "take_id": winner["take_id"], "reason": "Rõ"}]

def test_unmeasurable_audio_and_unknown_session(pair):
    source = api.library.asset(pair[0]["assets"]["wav"])
    sf.write(source, np.zeros(48000), 48000)
    c = client()
    response = c.post("/v1/compare", json={"history_ids": [r["history_id"] for r in pair]})
    assert response.status_code == 422 and "độ lớn" in response.json()["detail"]
    assert str(source.parent) not in response.json()["detail"]
    assert c.get("/v1/compare/unknown").status_code == 404
