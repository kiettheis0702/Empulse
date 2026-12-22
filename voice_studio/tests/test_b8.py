"""B8: real OS locks, fake engines, isolated queue."""
import json
import os
import sqlite3
import subprocess
import sys
import threading
import time
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from voice_studio import cli, gpu_session, server
from voice_studio.runtime import jobs, job_config, kind_speak
from voice_studio.runtime.errors import check_cancelled
from voice_studio.runtime.gpu_lock import current_holder, gpu_lock
from voice_studio.runtime.jobs import JobStore, _available_memory


def request(key):
    return dict(kind="speak", voice="test", text=key, client_request_id=key)


def test_qa11_surviving_store_recovers_without_reopening():
    store = JobStore()
    jid = store.enqueue(request("lost"))["job_id"]
    subprocess.run([sys.executable, "-c", """
from voice_studio.runtime.gpu_lock import gpu_lock
from voice_studio.runtime.jobs import JobStore
import os
store = JobStore()
jid = store.pending()
with gpu_lock("speak:" + jid):
    assert store.claim(jid)
    os._exit(0)
"""], check=True, timeout=20)
    assert store.pending() is None
    assert store.get(jid)["state"] == "interrupted"
    assert store.cancel(jid)["state"] == "interrupted"


def until(predicate):
    deadline = time.monotonic() + 12
    while time.monotonic() < deadline:
        if predicate():
            return
        time.sleep(.05)
    pytest.fail("Quá thời gian chờ trạng thái việc")


def test_machine_lock_not_root_or_legacy(tmp_path, monkeypatch):
    monkeypatch.delenv("VIVOICE_GPU_LOCK")
    monkeypatch.setenv("LOCALAPPDATA", str(tmp_path / "local"))
    with gpu_session("Thử khóa chung"):
        subprocess.run([sys.executable, "-c", """
from voice_studio.runtime.gpu_lock import current_holder, gpu_lock
assert current_holder()["label"] == "Thử khóa chung"
try:
    with gpu_lock("khác", wait=False):
        raise AssertionError("Không chặn tiến trình thứ hai")
except BlockingIOError:
    pass
"""], env=dict(os.environ, VOICE_STUDIO_ROOT=str(tmp_path / "other")), check=True, timeout=20)


def test_reconcile_live_cpu_and_gpu_lost_lock():
    store = JobStore()
    cpu = store.enqueue(dict(request("cpu"), kind="effects"))["job_id"]
    assert store.claim(cpu)
    assert JobStore().get(cpu)["state"] == "running"
    jid = store.enqueue(request("gpu"))["job_id"]
    with gpu_lock("speak:" + jid):
        assert store.claim(jid)
        assert JobStore().get(jid)["state"] == "running"
    assert store.list_jobs()[-1]["state"] == "interrupted"
    assert store.get(cpu)["state"] == "running"


def test_v1_priority_pause_restart_and_retry(tmp_path):
    folder = tmp_path / "state"
    folder.mkdir(exist_ok=True)
    with sqlite3.connect(folder / "jobs.sqlite3") as db:
        db.execute(jobs._SCHEMA.split(",\n    priority")[0] + ")")
        db.execute("PRAGMA user_version=1")
        db.execute("""INSERT INTO jobs(job_id,client_request_id,request,created_at,state,result)
                      VALUES ('old','old',?,'old','done','{}')""", (json.dumps(request("old")),))
    store = JobStore()
    assert store.get("old")["priority"] == 0
    assert store.requeue("old", "interrupted")["state"] == "done"
    a = store.enqueue(request("a"))["job_id"]
    b = store.enqueue(dict(request("b"), priority=8))["job_id"]
    assert store.pending() == b and store.get(a)["queue_position"] == 2
    assert not store.claim(a)
    assert store.pause(b)["state"] == "paused"
    assert store.pending() == a
    assert JobStore().get(b)["state"] == "paused"
    assert store.requeue(b, "paused")["queue_position"] == 1
    assert store.claim(b)
    assert store.get(b)["state"] == "interrupted"
    assert store.requeue(b, "interrupted")["job_id"] == b
    assert store.pending() == b
    assert store.cancel(b)["state"] == store.cancel(a)["state"] == "cancelled"
    assert JobStore().pending() is None


def test_pause_boundary_resume_and_interrupted_reuse(tmp_path, monkeypatch):
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(kind_speak, "OUTPUTS_DIR", tmp_path)
    first, release = threading.Event(), threading.Event()
    generated, calls = [], []

    def fake(job_name, cancel_check, progress_event, **kwargs):
        calls.append(job_name)
        for sentence in ("Một", "Hai"):
            check_cancelled(cancel_check)
            if sentence in generated:
                continue
            if not generated:
                first.set()
                assert release.wait(8)
            generated.append(sentence)
            progress_event(dict(stage="generating", done=len(generated), total=2))
        return SimpleNamespace(job_dir=tmp_path / job_name, duration_sec=1, needs_review=[])

    monkeypatch.setattr(server._pipeline, "synthesize", fake)
    with TestClient(server.app) as client:
        assert client.post("/v1/jobs", json=dict(request("bad"), priority=True)).status_code == 422
        jid = client.post("/v1/jobs", json=dict(request("A"), priority=4)).json()["job_id"]
        url = "/v1/jobs/" + jid
        try:
            assert first.wait(8)
            assert client.post(url + "/pause").json()["pause_requested"]
            assert client.get(url).json()["state"] == "running"
        finally:
            release.set()
        until(lambda: client.get(url).json()["state"] == "paused")
        assert generated == ["Một"] and current_holder() is None
        assert client.post(url + "/resume").json()["job_id"] == jid
        until(lambda: client.get(url).json()["state"] == "done")
        assert client.post(url + "/retry").status_code == 409
    assert generated == ["Một", "Hai"] and calls == ["speak-" + jid] * 2
    with TestClient(server.app) as client:
        assert client.post("/v1/jobs", json=request("A")).json()["state"] == "done"
        assert not JobStore().pending()
    assert len(calls) == 2


def test_probe_reads_free_mib_and_skips_gpu_for_cpu(monkeypatch):
    monkeypatch.setattr(jobs.psutil, "virtual_memory", lambda: SimpleNamespace(available=8 * 2**30))
    calls = []

    def probe(argv, **kw):
        calls.append(argv)
        return "2048"

    monkeypatch.setattr(subprocess, "check_output", probe)
    assert _available_memory(False) == (8, None) and not calls
    assert _available_memory(True) == (8, 2)
    assert "--query-gpu=memory.free" in calls[0] and calls[0][0] == "nvidia-smi"


def test_resource_wait_then_recover(monkeypatch, tmp_path):
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(kind_speak, "OUTPUTS_DIR", tmp_path)
    mem = [7.999, 12]
    monkeypatch.setattr(jobs, "_available_memory", lambda gpu: mem)
    calls = []

    def fake(job_name, **kw):
        calls.append(job_name)
        return SimpleNamespace(job_dir=tmp_path / job_name, duration_sec=1, needs_review=[])

    monkeypatch.setattr(server._pipeline, "synthesize", fake)
    store = JobStore()
    jid = store.enqueue(request("A"))["job_id"]
    assert store.claim(jid)
    assert store.get(jid)["state"] == "interrupted"
    with TestClient(server.app) as client:
        assert client.get("/v1/jobs?active=true&recoverable=true").json()["jobs"][0]["job_id"] == jid
        assert client.post(f"/v1/jobs/{jid}/retry").json()["job_id"] == jid
        for ram, vram, reason in [(7.999, 12, "GiB RAM"), (8, .1, "GiB VRAM"), (9, None, "nvidia-smi")]:
            mem[:] = ram, vram
            until(lambda: reason in (store.get(jid)["wait_reason"] or ""))
            assert store.get(jid)["stage"] == "waiting_resources" and not calls
        mem[:] = 8, 12
        until(lambda: store.get(jid)["state"] == "done")
    assert calls == ["speak-" + jid]


def test_cli_and_settings(tmp_path, monkeypatch):
    import uvicorn

    monkeypatch.delenv("VIVOICE_UI", raising=False)
    gradio, modern, api = [], [], []
    fake = SimpleNamespace(build_ui=lambda: SimpleNamespace(launch=lambda **kw: gradio.append(kw)))
    monkeypatch.setitem(sys.modules, "voice_studio.ui", fake)
    monkeypatch.setattr("media_common.proc.run_tied", lambda cmd, cwd: modern.append(cmd) or 0)
    monkeypatch.setattr(uvicorn, "run", lambda app, host, port: api.append((app, port)))
    cli.main(["ui"])
    with TestClient(server.app) as c:
        assert "python -m studio_app" in c.get("/").text
        assert c.get("/v1/settings").json()["ui"] == "gradio"
        assert c.get("/v1/settings").json()["ports"]["ui"] == 7865
        assert c.post("/v1/settings", json={"ui": "bad"}).status_code == 422
        with gpu_session("Thử khóa"):
            r = c.post("/v1/settings", json={"ui": "next"})
            assert r.json()["ports"] == {"ui": 8010, "serve": 8010, "studio": 8010}
            assert r.json()["gpu_holder"]["pid"] == os.getpid()
            assert str(tmp_path) not in r.text and r.json()["ui"] == "next"
        assert json.loads((tmp_path / "state/settings.json").read_text())["ui"] == "next"
        cli.main(["ui"])
        monkeypatch.setenv("VIVOICE_UI", "gradio")
        cli.main(["ui"])
        assert "python -m studio_app" in c.get("/").text
        assert c.get("/v1/settings").json()["ui"] == "gradio"
        assert c.get("/v1/settings").json()["ports"]["ui"] == 7865
        monkeypatch.setenv("VIVOICE_UI", "next")
        cli.main(["ui", "--gradio", "--port", "7897"])
        cli.main(["ui", "--no-browser"])
        cli.main(["studio"])
        cli.main(["serve"])
    assert [r["server_port"] for r in gradio] == [7865, 7865, 7897]
    cmd = [sys.executable, "-X", "utf8", "-m", "studio_app", "--port", "8010"]
    assert modern == [cmd, [*cmd, "--no-browser"], cmd]
    assert api == [(server.app, 8010)]


def test_two_service_processes_share_one_model_and_queue(tmp_path, monkeypatch):
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(kind_speak, "OUTPUTS_DIR", tmp_path)
    calls = []

    def fake(**kw):
        status = client.get("/v1/status").json()
        assert status["busy"] and status["gpu_holder"]["pid"] == os.getpid()
        calls.append(kw["text"])
        if "job_name" not in kw:
            raise ValueError("Dừng giả lập")
        return SimpleNamespace(job_dir=tmp_path / kw["job_name"], duration_sec=1, needs_review=[])

    monkeypatch.setattr(server._pipeline, "synthesize", fake)
    with TestClient(server.app) as client:
        assert client.post("/v1/audio/speech", json={"input": "sync1"}).status_code == 400
        assert client.post("/v1/studio/synthesize", json={"text": "sync2"}).status_code == 400
        client.post("/v1/jobs", json=request("first"))
        subprocess.run([sys.executable, "-c", """
from fastapi.testclient import TestClient
from voice_studio import server
from voice_studio.runtime import jobs
jobs._available_memory = lambda gpu: (16, 12)
def forbidden(**kw):
    raise AssertionError("Nạp trùng")
server._pipeline.synthesize = forbidden
with TestClient(server.app) as client:
    assert client.post("/v1/audio/speech", json={"input":"bad"}).status_code == 409
    assert client.post("/v1/studio/synthesize", json={"text":"bad"}).status_code == 409
    assert client.post("/v1/jobs", json=dict(kind="speak",text="second",voice="test",client_request_id="second")).status_code == 202
    assert len(client.get("/v1/jobs").json()["jobs"]) == 2
"""], check=True, timeout=40)
        until(lambda: [j["state"] for j in JobStore().list_jobs()] == ["done", "done"])
    assert calls == ["sync1", "sync2", "first", "second"]
