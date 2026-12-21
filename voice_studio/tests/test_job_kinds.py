"""Job kinds: unknown kinds are refused, validation is per kind, CPU kinds skip the GPU lock."""
import threading
import time
from typing import Literal

from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict

from voice_studio import server
from voice_studio.runtime import kinds
from voice_studio.runtime.gpu_lock import current_holder


class _EchoRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    client_request_id: str
    kind: Literal["test-echo"]
    word: str


def _wait(client, job_id, states=("done", "failed", "cancelled")):
    deadline = time.monotonic() + 8
    while time.monotonic() < deadline:
        job = client.get(f"/v1/jobs/{job_id}").json()
        if job["state"] in states:
            return job
        time.sleep(0.05)
    raise AssertionError(job)


def test_unknown_kind_and_bad_speak_are_refused_in_vietnamese():
    with TestClient(server.app) as client:
        r = client.post("/v1/jobs", json={"client_request_id": "x", "kind": "nope"})
        assert r.status_code == 422 and r.json()["detail"] == "Loại công việc không được hỗ trợ."
        r = client.post("/v1/jobs", json={"client_request_id": "y", "kind": "speak", "voice": "..", "text": "a"})
        assert r.status_code == 422 and r.json()["detail"] == "Hãy chọn giọng trong kho."
        r = client.post("/v1/jobs", json={"client_request_id": "z", "kind": "speak", "voice": "a", "text": " "})
        assert r.status_code == 422 and "Yêu cầu không hợp lệ" in r.json()["detail"]
        r = client.post("/v1/jobs", json=["not", "an", "object"])
        assert r.status_code == 422


def test_cpu_kind_runs_without_gpu_lock_and_reports_progress(monkeypatch):
    seen = {}

    def run(ctx):
        seen["holder"] = current_holder()
        ctx.progress({"stage": "checking", "done": 1, "total": 1})
        ctx.configure({"word": ctx.request["word"]})
        return {"echo": ctx.request["word"]}

    monkeypatch.setitem(kinds.KINDS, "test-echo", kinds.JobKind("test-echo", _EchoRequest, run, needs_gpu=False))
    with TestClient(server.app) as client:
        r = client.post("/v1/jobs", json={"client_request_id": "e1", "kind": "test-echo", "word": "chào"})
        assert r.status_code == 202
        job = _wait(client, r.json()["job_id"])
    assert job["state"] == "done" and job["result"] == {"echo": "chào"}
    assert job["resolved_config"] == {"word": "chào"} and job["kind"] == "test-echo"
    assert seen["holder"] is None


def test_failing_kind_uses_its_own_message_and_hides_details(monkeypatch):
    def run(ctx):
        raise RuntimeError(r"D:\private\secret.wav")

    monkeypatch.setitem(kinds.KINDS, "test-echo", kinds.JobKind(
        "test-echo", _EchoRequest, run, needs_gpu=True, failure_message="Không thể chạy thử."))
    with TestClient(server.app) as client:
        r = client.post("/v1/jobs", json={"client_request_id": "e2", "kind": "test-echo", "word": "a"})
        job = _wait(client, r.json()["job_id"])
    assert job["state"] == "failed" and job["error"] == "Không thể chạy thử."


def test_register_refuses_a_second_definition():
    spec = kinds.JobKind("test-dup", _EchoRequest, lambda ctx: {})
    try:
        kinds.register(spec)
        assert kinds.register(spec) is spec
        other = kinds.JobKind("test-dup", _EchoRequest, lambda ctx: {})
        try:
            kinds.register(other)
        except ValueError:
            pass
        else:
            raise AssertionError("duplicate kind accepted")
    finally:
        kinds.KINDS.pop("test-dup", None)
