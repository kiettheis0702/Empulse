"""Offline tests. No child or worker has access to the live queue."""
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

from voice_studio import server
from voice_studio.ids import history_id
from voice_studio.runtime import job_config, jobs, kind_speak
from voice_studio.runtime.errors import JobCancelled
from voice_studio.runtime.gpu_lock import current_holder, gpu_lock


def _until(predicate):
    deadline = time.monotonic() + 12
    while time.monotonic() < deadline:
        if predicate():
            return
        time.sleep(0.03)
    pytest.fail("Hết thời gian chờ điều kiện kiểm thử")


def test_process_lock_waits_and_recovers_after_exit(tmp_path):
    # Both children import only runtime.gpu_lock. The first exits without running finally.
    common = """
from voice_studio.runtime.gpu_lock import gpu_lock
import os, time
from pathlib import Path
root = Path(os.environ['VOICE_STUDIO_ROOT'])
"""
    first = subprocess.Popen([sys.executable, "-c", common + """
(root / 'child.pid').write_text(str(os.getpid()))
with gpu_lock('đọc thử'):
    deadline = time.monotonic() + 15
    while not (root / 'exit').exists() and time.monotonic() < deadline:
        time.sleep(.03)
    os._exit(0)
"""])
    try:
        _until(lambda: current_holder() is not None)
        holder = current_holder()
        child_pid = int((tmp_path / "child.pid").read_text())
        assert holder["pid"] == child_pid and holder["label"] == "đọc thử"
        with pytest.raises(BlockingIOError), gpu_lock("khác", wait=False):
            pytest.fail("Khóa không độc quyền")
        second = subprocess.Popen([sys.executable, "-c", common + """
def waiting(message):
    (root / 'waiting').write_text(message, encoding='utf-8')
def expired():
    return time.monotonic() > deadline
deadline = time.monotonic() + 15
with gpu_lock('kế tiếp', on_wait=waiting, cancel_check=expired):
    (root / 'acquired').touch()
"""])
        try:
            message = tmp_path / "waiting"
            _until(lambda: message.exists() and message.stat().st_size > 0)
            assert message.read_text(encoding="utf-8") == f"Đang chờ GPU (đang dùng bởi đọc thử, pid {child_pid})"
            assert current_holder() == holder and not (tmp_path / "acquired").exists()
        finally:
            (tmp_path / "exit").touch()
            assert second.wait(timeout=20) == 0
        assert (tmp_path / "acquired").exists()
        assert current_holder() is None
    finally:
        (tmp_path / "exit").touch()
        assert first.wait(timeout=20) == 0


def test_lock_reentrant_and_stale_metadata(tmp_path):
    with gpu_lock("bên ngoài"):
        holder = current_holder()
        with gpu_lock("bên trong", wait=False):
            assert current_holder() == holder
        assert current_holder() == holder
    assert current_holder() is None
    path = tmp_path / "state/gpu.holder.json"
    path.write_text("{")
    assert current_holder() is None
    path.write_text(json.dumps(dict(holder, pid=0)))
    assert current_holder() is None
    with pytest.raises(JobCancelled), gpu_lock("hủy", cancel_check=lambda: True):
        pytest.fail("Không được giữ GPU khi đã hủy")


def test_legacy_tool_and_new_gpu_lock_exclude_each_other(tmp_path):
    from filelock import FileLock, Timeout

    old = FileLock(str(tmp_path / "temp/synthesis.lock"))
    with old, pytest.raises(BlockingIOError), gpu_lock("mới", wait=False):
        pytest.fail("Đã có công cụ cũ dùng GPU")
    with gpu_lock("mới"), pytest.raises(Timeout):
        old.acquire(timeout=0)


def _request(key):
    return dict(kind="speak", client_request_id=key, voice="test", text=key, overrides={"tempo": 1.1})


def test_restart_preserves_fifo_and_deduplication(tmp_path):
    store = jobs.JobStore()
    first, second, third = [store.enqueue(_request(k))["job_id"] for k in "ABC"]
    assert store.claim(first)
    store = jobs.JobStore()
    with sqlite3.connect(store.path) as db:
        assert db.execute("PRAGMA user_version").fetchone()[0] == 2
        assert db.execute("PRAGMA journal_mode").fetchone()[0] == "wal"
    assert store.get(first)["state"] == "interrupted"
    assert store.enqueue(_request("A"))["job_id"] == first
    assert store.pending() == second
    assert store.get(third)["queue_position"] == 2
    assert store.cancel(second)["state"] == "cancelled"
    assert store.get(third)["queue_position"] == 1
    assert store.pending() == third


def test_shutdown_interrupts_only_running_job_and_keeps_queue(monkeypatch, tmp_path):
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    started = threading.Event()

    def synthesize(**kw):
        started.set()
        _until(kw["cancel_check"])
        raise JobCancelled()

    monkeypatch.setattr(server._pipeline, "synthesize", synthesize)
    with TestClient(server.app) as client:
        a = client.post("/v1/jobs", json=_request("A")).json()["job_id"]
        b = client.post("/v1/jobs", json=_request("B")).json()["job_id"]
        assert started.wait(timeout=8)
        # Opening a second store while the first worker holds the lock must not interrupt it.
        assert jobs.JobStore().get(a)["state"] == "running"
    store = jobs.JobStore()
    assert store.get(a)["state"] == "interrupted"
    assert store.pending() == b


def test_concurrent_submission_has_one_id():
    from concurrent.futures import ThreadPoolExecutor

    store = jobs.JobStore()
    with ThreadPoolExecutor(max_workers=2) as pool:
        submitted = list(pool.map(store.enqueue, [_request("A")] * 4))
    assert len({job["job_id"] for job in submitted}) == store.queue_length() == 1


def test_api_fifo_cancel_progress_and_history(tmp_path, monkeypatch):
    monkeypatch.setattr(kind_speak, "OUTPUTS_DIR", tmp_path)
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    started = threading.Event()
    calls = []

    def synthesize(*, voice, config, text, job_name, cancel_check, progress_event, terms=None):
        assert current_holder()["pid"] == os.getpid()
        assert voice == "test" and config.tempo == 1.1
        calls.append(text)
        progress_event(dict(stage="checking", done=1, total=2))
        if text == "A":
            started.set()
            _until(cancel_check)
            raise JobCancelled()
        if text == "X":
            raise RuntimeError(r"D:\private\sample.wav")
        assert not cancel_check()
        return SimpleNamespace(job_dir=tmp_path / job_name, duration_sec=2.5, needs_review=[1])

    monkeypatch.setattr(server._pipeline, "synthesize", synthesize)
    with TestClient(server.app) as client:
        def submit(key):
            response = client.post("/v1/jobs", json=_request(key))
            assert response.status_code == 202
            return response.json()["job_id"]

        def get(job_id):
            return client.get(f"/v1/jobs/{job_id}").json()

        with gpu_lock("CLI"):
            a, b, c = [submit(key) for key in "ABC"]
            assert submit("A") == a
            assert get(a)["stage"] == "waiting_gpu"
            assert get(b)["queue_position"] == 2
            assert client.post(f"/v1/jobs/{c}/cancel").json()["state"] == "cancelled"
            status = client.get("/v1/status").json()
            assert status["gpu_holder"]["label"] == "CLI" and status["queue_length"] == 2
            assert not calls

        assert started.wait(timeout=10)
        assert get(a)["progress"] == {"done": 1, "total": 2}
        assert get(a)["stage"] == "checking"
        assert get(a)["resolved_config"]["tempo"] == 1.1
        assert submit("A") == a
        assert client.post(f"/v1/jobs/{a}/cancel").status_code == 200
        _until(lambda: get(b)["state"] == "done")
        assert get(a)["state"] == "cancelled"
        assert get(b)["result"] == {
            "history_id": history_id(tmp_path / f"speak-{b}/manifest.json", tmp_path),
            "duration_sec": 2.5, "needs_review_count": 1,
        }
        assert submit("B") == b and calls == ["A", "B"]
        assert client.get("/v1/jobs?active=true").json() == {"jobs": []}
        assert len(client.get("/v1/jobs").json()["jobs"]) == 3
        x = submit("X")
        _until(lambda: get(x)["state"] == "failed")
        assert "private" not in json.dumps(get(x))
        assert client.get("/v1/jobs/missing").status_code == 404
        invalid = client.post("/v1/jobs", json=dict(_request("Z"), voice="../bad"))
        assert invalid.status_code == 422 and isinstance(invalid.json()["detail"], str)


def test_config_matches_synchronous_api(named_cards, monkeypatch, tmp_path):
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(server, "VOICES_DIR", tmp_path)
    captured = {}

    def capture(**kwargs):
        captured.update(kwargs)
        raise RuntimeError("Dừng sau khi đọc cấu hình")

    monkeypatch.setattr(server._pipeline, "synthesize", capture)
    for overrides in ({}, {"engine": "voxcpm2", "enable_asr_rerank": False, "candidates_per_chunk": 1}):
        voice, config, resolved = job_config.build_job_config("Hải Đăng", overrides)
        with TestClient(server.app) as client:
            response = client.post("/v1/studio/synthesize", json=dict(voice="Hải Đăng", text="Thử", **overrides))
            assert response.status_code == 400
        assert voice == captured["voice"] == resolved["voice_id"]
        assert config == captured["config"]
    assert job_config.build_job_config("Hải Đăng", {"pause_scale": 0})[1].pause_scale == 0


def test_job_by_profile_id_matches_nickname(named_cards, monkeypatch, tmp_path):
    """The web grid sends profile IDs; jobs must resolve them like the nickname (card engine)."""
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    by_id = job_config.build_job_config("vieneu-hai-dang", {})
    by_name = job_config.build_job_config("Hải Đăng", {})
    assert by_id[0] == by_name[0] == "vieneu-hai-dang"
    assert by_id[1] == by_name[1] and by_id[1].engine == "vieneu" and by_id[1].pause_scale == 0.45
    assert job_config.build_job_config("vieneu-hai-dang", {"engine": "voxcpm2"})[1].engine == "voxcpm2"
