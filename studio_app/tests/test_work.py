import io
import json
import socket
import time
import wave
from types import SimpleNamespace

import psutil
import pytest
from fastapi import HTTPException

from studio_app import worker
from studio_app.work_lane import WorkLane
from studio_app.store import Store


def wait(predicate):
    end = time.monotonic() + 10
    while not predicate():
        assert time.monotonic() < end
        time.sleep(.03)


def test_worker_restart_and_missing(tmp_path, monkeypatch):
    rpc = worker.Worker(tmp_path)
    try:
        for _ in range(2):
            with pytest.raises(HTTPException) as e:
                rpc.call("unknown")
            assert e.value.status_code == 404
            rpc.tree.close()
        monkeypatch.setenv("STUDIO_WORKER_PYTHON", str(tmp_path / "absent"))
        with pytest.raises(HTTPException) as e:
            rpc.call("unknown")
        assert e.value.status_code == 503
    finally:
        rpc.close()


def test_worker_death_during_call(tmp_path, monkeypatch):
    rpc = worker.Worker(tmp_path)
    try:
        with monkeypatch.context() as patch:
            patch.setattr(worker, "command", lambda *_: [str(worker.repo_python()), "-c",
                          "import sys;sys.stdin.readline();sys.exit(1)"])
            with pytest.raises(HTTPException) as e:
                rpc.call("test")
            assert e.value.status_code == 500
        with pytest.raises(HTTPException) as e:
            rpc.call("unknown")
        assert e.value.status_code == 404
    finally:
        rpc.close()


def test_worker_timeout(tmp_path, monkeypatch):
    monkeypatch.setattr(worker, "TIMEOUT", .2)
    monkeypatch.setattr(worker, "command", lambda *_: [str(worker.repo_python()), "-c",
                        "import time;time.sleep(60)"])
    rpc = worker.Worker(tmp_path)
    try:
        with pytest.raises(HTTPException) as e:
            rpc.call("test")
        assert e.value.status_code == 504
    finally:
        rpc.close()


def test_lane(tmp_path, monkeypatch):
    script = tmp_path / "job.py"
    script.write_text("""
import subprocess, sys, time, json, os
assert 'FAL_KEY' not in os.environ
p = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(30)'])
print(json.dumps(dict(stage='test',step=p.pid,total=0,progress=None)), flush=True)
print('x'*9000 + ' FAL_KEY=secret ' + os.path.expanduser('~'), file=sys.stderr)
if sys.argv[1]=='wait': time.sleep(30)
print(json.dumps(dict(result={'ok':True})))
""")
    monkeypatch.setenv("FAL_KEY", "secret")
    monkeypatch.setattr(worker, "command", lambda repo, mode, kind, path: [str(worker.repo_python()), str(script), kind])
    store = Store(tmp_path / "chat.sqlite3")
    lane = WorkLane(store, tmp_path)
    kw = dict(owner="edit:1", title="Test", key="key", cost="heavy")
    try:
        monkeypatch.setattr(lane, "free_gib", lambda: 1)
        jid = lane.submit("wait", {}, **kw)["id"]
        wait(lambda: "8 GB" in lane.get(jid)["reason"])
        assert lane.submit("wait", {}, **kw)["id"] == jid
        monkeypatch.setattr(lane, "free_gib", lambda: 10)
        wait(lambda: lane.get(jid)["step"])
        pid = lane.get(jid)["step"]
        assert lane.cancel(jid)["state"] == "cancelled"
        wait(lambda: not psutil.pid_exists(pid))
        second = lane.retry(jid)["id"]
        wait(lambda: lane.get(second)["step"])
        lane.close()
        lane = WorkLane(store, tmp_path)
        assert lane.get(second)["state"] == "interrupted"
        done = lane.submit("fast", {}, **kw)["id"]
        wait(lambda: lane.get(done)["state"] == "done")
        result = lane.get(done)
        assert result["result"]["ok"]
        assert 7000 < len(result["log"]) <= 8000 and "secret" not in result["log"]
    finally:
        lane.close()
        store.close()


@pytest.mark.parametrize("prefix", ["work", "create", "edit", "shelf"])
def test_guard(client, prefix):
    path = "/v1/" + prefix + "/jobs"
    assert client.get(path).status_code == 403
    client.get("/studio/")
    assert client.get(path, headers={"origin": "https://example.org"}).status_code == 403


ROOT = "/v1/work/sources"


def test_sources(client, tmp_path, monkeypatch):
    client.get("/studio/")
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wav:
        wav.setparams((1, 2, 8000, 0, "NONE", ""))
        wav.writeframes(bytes(16000))
    name = "đọc thử.wav"
    data = buf.getvalue()
    def send(filename):
        return client.post(ROOT, params={"name": filename}, content=data)
    assert send("../x.wav").status_code == 422
    source = send(name).json()
    assert source["name"] == name and source["duration"] == 1 and source["kind"] == "audio"
    assert str(tmp_path) not in str(source)
    media = client.get(source["url"], headers={"range": "bytes=1-3"})
    assert media.status_code == 206 and media.content == data[1:4]
    path = next((tmp_path / "input").rglob(name))
    local = client.post(ROOT + "/link", json={"url": str(path)}).json()
    assert client.post(ROOT + "/link", json={"url": f'"{path}"'}).status_code == 200
    path.unlink()
    for ref in (source["ref"], local["ref"]):
        assert client.get(ROOT + "/" + ref).json()["missing"]
        assert client.get(ROOT + "/" + ref + "/media").status_code == 404
    monkeypatch.setattr("studio_app.sources.disk_usage", lambda path: SimpleNamespace(free=5*1024**3))
    assert send(name).status_code == 507
    assert not list((tmp_path / "input").rglob(name))


def test_symlink(client, tmp_path):
    client.get("/studio/")
    target = tmp_path / "real.mp4"
    target.write_bytes(b"test")
    path = tmp_path / "alias.mp4"
    try:
        path.symlink_to(target)
    except OSError:
        import _winapi
        directory = tmp_path / "real"
        directory.mkdir()
        (directory / target.name).write_bytes(b"test")
        junction = tmp_path / "junction"
        _winapi.CreateJunction(str(directory), str(junction))
        path = junction / target.name
    assert client.post(ROOT + "/link", json={"url": str(path)}).status_code == 422


def test_internal(client, monkeypatch):
    client.get("/studio/")
    monkeypatch.setattr(socket, "getaddrinfo", lambda *a, **kw: [(2, 1, 6, "", ("192.168.0.3", 80))])
    for url in ["http://127.0.0.1", "https://example.org", "file:///a", "https://[::1]"]:
        assert client.post(ROOT + "/link", json={"url": url}).status_code == 422


def test_queue_names_follow_running_job(tmp_path, monkeypatch):
    monkeypatch.setattr(worker, "command", lambda *a: [str(worker.repo_python()), "-c", "import time;time.sleep(30)"])
    store = Store(tmp_path / "chat.sqlite3")
    lane = WorkLane(store, tmp_path)
    monkeypatch.setattr(lane, "free_gib", lambda: 10)
    def submit(title):
        return lane.submit("test", {}, owner="test", title=title, cost="gpu")
    try:
        first = submit("Một")
        wait(lambda: lane.get(first["id"])["state"] == "running")
        second = submit("Hai")
        third = submit("Ba")
        assert third["reason"] == "Đang chờ «Một» xong."
        assert lane.list()[0]["reason"] == third["reason"]
        lane.cancel(first["id"])
        wait(lambda: lane.get(second["id"])["state"] == "running")
        assert lane.get(third["id"])["reason"] == "Đang chờ «Hai» xong."
        monkeypatch.setattr(lane, "free_gib", lambda: 1)
        lane.cancel(second["id"])
        wait(lambda: "8 GB" in lane.get(third["id"])["reason"])
    finally:
        lane.close()
        store.close()


@pytest.mark.parametrize("kind,stage,reason", [
    ("broll-index", "Đang mở thư mục clip", "Không mở được thư mục clip. Kiểm tra ổ đĩa rồi thử lại."),
    ("edit-export", "Đang xuất bản dựng", "Chưa cài CapCut trên máy này hoặc chưa mở lần đầu."),
    ("edit-render", "Cắt và dựng từng đoạn", ""),
    ("edit-captions", "Đang chép lời trên máy", ""),
    ("fetch", "Đang tải video", ""),
    ("compare", "", ""),
])
def test_failed_job_protocol(tmp_path, monkeypatch, kind, stage, reason):
    """Exercise -m studio_worker job through WorkLane, without network, models or CapCut."""
    monkeypatch.setenv("LOCALAPPDATA", str(tmp_path))
    session = "edit-" + "a" * 16
    folder = tmp_path / "work/edits" / session
    snapshots = folder / "snapshots"
    snapshots.mkdir(parents=True)
    (folder / "session.json").write_text(json.dumps(dict(files={}, title="Test", origin={}, kind="chinh")))
    project = dict(title="Test", source=str(tmp_path / "missing.mp4"), segments=[dict(start=0, end=1)])
    (snapshots / "test.json").write_text(json.dumps(project))
    edit = dict(session=session, version="test")
    params = {
        "broll-index": dict(folder=str(tmp_path / "missing")),
        "edit-export": dict(edit, format="capcut"),
        "edit-render": dict(edit, format="mp4"),
        "edit-captions": edit,
        "fetch": dict(url="https://93.184.216.34/clip.mp4", ref="tep:test"),
        "compare": {},  # Unexpected exception before the first progress event.
    }
    if kind == "fetch":
        # A numeric host avoids DNS. Only the downloader is replaced in the job process.
        (tmp_path / "input/studio/test").mkdir(parents=True)
        (tmp_path / "yt_dlp.py").write_text("""
def YoutubeDL(options):
    options["progress_hooks"][0](dict(status="downloading", downloaded_bytes=42, total_bytes=100))
    raise OSError("offline download interrupted")
""")
        monkeypatch.setenv("PYTHONPATH", str(tmp_path))
    store = Store(tmp_path / "chat.sqlite3")
    lane = WorkLane(store, tmp_path)
    try:
        jid = lane.submit(kind, params[kind], owner="test", title="Test")["id"]
        wait(lambda: lane.get(jid)["state"] not in {"queued", "running"})
        lane.close()
        lane = WorkLane(store, tmp_path)
        job = lane.get(jid)
        assert job["state"] == "failed"
        assert job["stage"] == stage, job["log"]
        assert job["reason"] == reason
        assert "Traceback" in job["log"]
        if kind == "fetch":
            assert job["progress"] == 42 and "offline download interrupted" in job["log"]
    finally:
        lane.close()
        store.close()
