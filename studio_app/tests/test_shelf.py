import json
import os
from pathlib import Path
from threading import Event
from time import monotonic, sleep, time
from types import SimpleNamespace

import psutil
import pytest

from studio_app.routers import shelf
from studio_app import worker
from voice_studio.selections import Selections

URL = "/v1/shelf"


def wait(fn):
    end = monotonic() + 20
    while monotonic() < end:
        if result := fn():
            return result
        sleep(.05)
    pytest.fail("Hết giờ")


def test_music_and_audio(client, tmp_path):
    client.get("/studio/")
    initial = client.get(URL).json()
    assert client.get(initial["sounds"][0]["url"], headers={"range": "bytes=0-9"}).status_code == 206
    data = client.get(initial["music"][0]["url"]).content
    def send(name):
        return client.post(URL + "/music", params={"name": name}, content=data)
    assert send("../x.mp3").status_code == 422
    name = "Bản thu.mp3"
    key = send(name).json()["id"]
    assert send(name).status_code == 409
    assert (tmp_path / key).read_bytes() == data
    added = next(x for x in client.get(URL).json()["music"] if x["id"] == key)
    assert added["file"] == name and client.get(added["url"]).content == data
    assert client.get(URL + "/media/unknown").status_code == 404


def test_music_empty_repo_and_stock_collision(client, tmp_path):
    client.get("/studio/")
    music = client.get(URL).json()["music"]
    data = client.get(music[0]["url"]).content
    def send(name):
        return client.post(URL + "/music", params={"name": name}, content=data)
    assert not (tmp_path / "input/studio").exists()
    assert send("Nhạc mới.mp3").status_code == 200
    for name in ("calm-synth.mp3", "NEWS-SYNTH.MP3", "NHẠC MỚI.mp3"):
        res = send(name)
        assert res.status_code == 409, name
        assert res.json()["detail"] == "Đã có tệp nhạc trùng tên. Đổi tên rồi thử lại."
    assert [p.name for p in (tmp_path / "input/studio/music").iterdir()] == ["Nhạc mới.mp3"]


def test_clip_ref(client, tmp_path, monkeypatch):
    client.get("/studio/")
    path = URL + "/clips"
    assert client.get(path).json() == dict(items=[], folder=None, indexed_at=None)
    folder = tmp_path / "Kho"
    folder.mkdir()
    image = folder / "Tên ảnh.jpg"
    image.write_bytes(Path("docs/mockups/studio/stills/lecture.jpg").read_bytes())
    (folder / "hỏng.mov").write_bytes(b"bad")
    monkeypatch.setattr(client.app.state.work_lane, "free_gib", lambda: 16)
    job = client.post(path, json={"folder": str(folder)}).json()
    def done():
        j = client.get("/v1/work/jobs/" + job["id"]).json()
        return j if j["state"] not in ("running", "queued") else None
    finished = wait(done)
    assert finished["state"] == "done", finished
    assert finished["result"]["skipped"] == 1
    row, = client.get(path).json()["items"]
    assert row["ref"].startswith("clip:") and client.app.state.sources.resolve(row["ref"]) == image
    assert client.get(row["url"]).content == image.read_bytes()
    assert client.get(URL).json()["counts"]["clips"] == 1
    image.unlink()
    assert client.get("/v1/work/sources/" + row["ref"]).json()["missing"]


def test_close_stops_picker_without_blocking_rpc(tmp_path, monkeypatch):
    # Run the actual worker with a sleeping child in place of the native window.
    code = """
from studio_worker import shelf
from studio_worker.__main__ import main
import subprocess, sys
from pathlib import Path
def dialog():
    child = subprocess.Popen([sys.executable, '-c', 'import time;time.sleep(30)'])
    Path(sys.argv[-1], 'child.pid').write_text(str(child.pid))
    child.wait()
shelf.dialog = dialog
main()
"""
    monkeypatch.setattr(worker, "command", lambda repo, mode:
                        [str(worker.repo_python()), "-B", "-X", "utf8", "-c", code, mode, "--repo", str(repo)])
    rpc = worker.Worker(tmp_path)
    try:
        assert rpc.call("shelf.picker", start=True)["pending"]
        marker = tmp_path / "child.pid"
        pid = int(wait(lambda: marker.exists() and marker.read_text()))
        assert rpc.call("shelf.clips")["items"] == []
        assert psutil.pid_exists(pid)
    finally:
        rpc.close()
    wait(lambda: not psutil.pid_exists(pid))


def test_cache_amount_changes_pins_and_lock(client, tmp_path, monkeypatch):
    client.get("/studio/")
    cache = tmp_path / "cache/takes"
    monkeypatch.setenv("VOICE_STUDIO_TAKES_CACHE", str(cache))
    monkeypatch.setenv("VIVOICE_GPU_LOCK", str(tmp_path / "gpu.lock"))
    cache.mkdir(parents=True, exist_ok=True)
    for name, days in [("new", 1), ("older", 40), ("oldest", 100), ("pin", 100), ("active", 100)]:
        file = cache / (name + ".wav")
        file.write_bytes(bytes(41))
        file.with_suffix(".json").write_bytes(b"{}")
        t = time() - days * 86400
        os.utime(file, (t, t))
    with Selections(tmp_path).connection(True) as db:
        db.execute("INSERT INTO takes VALUES('1','a','cache/takes/pin.wav','{}')")
        db.execute("INSERT INTO choices VALUES(NULL,'p','s','l','1','r','now')")
    output = tmp_path / "outputs/test"
    output.mkdir(parents=True)
    (output / "manifest.json").write_text(json.dumps({"cache_key": "active"}))
    path = URL + "/cache"
    for days, count in [(30, 2), (90, 1), (0, 3)]:
        data = client.get(path, params=dict(days=days)).json()
        assert data["freed_bytes"] == count * 43 and data["total_bytes"] == 215
    def clean(size):
        return client.post(path, json=dict(days=30, expected_bytes=size))
    with shelf.gpu_lock("Tạo giọng"):
        assert "Đang tạo giọng" in clean(86).json()["detail"]
    assert clean(85).status_code == 409
    assert len(list(cache.glob("*.wav"))) == 5
    assert clean(86).json()["freed_bytes"] == 86
    assert {p.stem for p in cache.glob("*")} == {"new", "active", "pin"}


def test_background_machine_last_result_and_privacy(client, monkeypatch):
    client.get("/studio/")
    path = URL + "/machine"
    gate = Event()
    def hardware(**kw):
        assert gate.wait(4)
        return SimpleNamespace(cuda_available=True, gpu_name=r"C:\Users\Alice\sk-secret RTX 3060",
                               free_vram_gib=9.2, c_drive_free_gib=118, d_drive_free_gib=342)
    monkeypatch.setattr(shelf.config, "check_hardware", hardware)
    monkeypatch.setattr(client.app.state.worker, "call", lambda *a: dict(
        whisper=True, capcut=True, version="10.0", pexels=False, hardware=True, ffmpeg=True))
    assert client.get(path).json()["checking"]
    gate.set()
    result = wait(lambda: client.get(path).json()["result"])
    assert "RTX 3060" in str(result) and "Alice" not in str(result) and "sk-secret" not in str(result)
    gate.clear()
    assert client.post(path).json()["checking"]
    assert client.get(path).json()["result"] == result
    gate.set()
