import json
import time

import psutil
import pytest


def wait_for(fn):
    deadline = time.monotonic() + 6
    while time.monotonic() < deadline:
        if result := fn():
            return result
        time.sleep(.02)
    pytest.fail("Timed out waiting for chat")


def events(db, cid, kind):
    return [e for e in db.events(cid) if e["type"] == kind]


@pytest.fixture
def runner(engine, tmp_path):
    from studio_app.runner import Runner
    from studio_app.store import Store
    db = Store(tmp_path / "test.db")
    cid = db.create(engine="claude", mode="plan", model="haiku")["id"]
    service = Runner(db, tmp_path, engine, idle_seconds=.6)
    try:
        yield service, db, cid
    finally:
        service.close()
        db.close()


def test_queue_stop_idle_resume(runner, tmp_path):
    service, db, cid = runner
    tid, fresh = service.submit(cid, {"client_id": "a", "text": "interrupt"})
    assert fresh
    wait_for(lambda: events(db, cid, "text"))
    assert service.submit(cid, {"client_id": "a", "text": "interrupt"}) == (tid, False)
    service.submit(cid, {"client_id": "b", "text": "plain"})
    assert len(events(db, cid, "turn_start")) == 1
    assert service.stop(cid)
    wait_for(lambda: len(events(db, cid, "turn_end")) == 2)
    assert [e["data"]["status"] for e in events(db, cid, "turn_end")] == ["stopped", "done"]
    assert not service.stop(cid)
    time.sleep(1)
    service.submit(cid, {"client_id": "c", "text": "plain"})
    wait_for(lambda: len(events(db, cid, "turn_end")) == 3)
    first, second = [json.loads(s) for s in (tmp_path / "launch.jsonl").read_text(encoding="utf-8").splitlines()]
    assert "Chỉ bàn" in first[first.index("--append-system-prompt")+1]
    assert second[second.index("--resume")+1] == first[first.index("--session-id")+1] == db.get(cid)["native_id"]


def test_close_kills_tree_and_interrupts(runner, tmp_path):
    service, db, cid = runner
    service.submit(cid, {"client_id": "a", "text": "tree"})
    wait_for(lambda: events(db, cid, "text"))
    pids = json.loads((tmp_path / "tree.json").read_text())
    processes = [psutil.Process(pid) for pid in pids]
    service.close()
    assert not psutil.wait_procs(processes, timeout=3)[1]
    assert events(db, cid, "turn_end")[-1]["data"]["status"] == "interrupted"


def test_http_approval_and_retry(client, engine):
    client.get("/studio/")
    base = "/v1/studio-chat/conversations"
    cid = client.post(base, json={}).json()["id"]
    path = f"{base}/{cid}"
    db = client.app.state.chat_store
    def send(key, text):
        return client.post(path + "/messages", json={"client_id": key, "text": text}).json()
    client.patch(path, json={"mode": "ask"})
    first = send("a", "approval")
    wait_for(lambda: events(db, cid, "approval"))
    assert client.delete(path).status_code == 409
    assert client.post(path + "/answers/req", json={"allow": False}).status_code == 200
    wait_for(lambda: events(db, cid, "turn_end"))
    assert client.post(path + "/answers/req", json={"allow": True}).status_code == 409
    assert send("a", "approval") == {**first, "duplicate": True}
    send("b", "crash")
    wait_for(lambda: db.get(cid)["status"] == "failed")
    send("c", "plain")
    wait_for(lambda: db.get(cid)["status"] == "done")
    assert client.delete(path).status_code == 200


def test_native_id_saved_before_shutdown(runner):
    service, db, cid = runner
    service.submit(cid, {"client_id": "live", "text": "interrupt"})
    wait_for(lambda: events(db, cid, "text"))
    assert db.get(cid)["native_id"]
    service.submit(cid, {"client_id": "later", "text": "plain"})
    service.close()
    assert [e["data"]["status"] for e in events(db, cid, "turn_end")] == ["interrupted", "interrupted"]


def test_shutdown_not_blocked_by_child_stdin(tmp_path):
    import sys
    from studio_app.engines.claude import ClaudeEngine
    from studio_app.runner import Runner
    from studio_app.store import Store
    db = Store(tmp_path / "chat.db")
    cid = db.create(engine="claude", mode="ask", model=None)["id"]
    command = [sys.executable, "-c", "import time; time.sleep(4)"]
    service = Runner(db, tmp_path, ClaudeEngine(command))
    try:
        service.submit(cid, {"client_id": "live", "text": "x" * 150000})
        wait_for(lambda: db.get(cid)["status"] == "running")
        time.sleep(.2)
        start = time.monotonic()
        service.close()
        assert time.monotonic() - start < 2
    finally:
        service.close()
        db.close()


def test_killing_windows_parent_ends_interactive_tree(tmp_path):
    import os
    if os.name != "nt":
        return  # Job Objects are a Windows-specific guarantee.
    import subprocess
    import sys
    from pathlib import Path

    fake = Path(__file__).with_name("fake_claude.py")
    code = """
import json, sys, subprocess, time
from studio_app.engines.claude import child_env
from media_common.proc import ProcessTree
tree = ProcessTree([sys.argv[1], sys.argv[2]], cwd=sys.argv[3], env=child_env(),
                   stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
print(json.dumps(dict(type="user", message=dict(content=[dict(type="text", text="tree")]))),
      file=tree.child.stdin, flush=True)
time.sleep(30)
"""
    parent = subprocess.Popen([sys._base_executable, "-c", code, sys.executable, str(fake), str(tmp_path)])
    try:
        path = tmp_path / "tree.json"
        wait_for(lambda: path.exists() and path.stat().st_size)
        processes = [psutil.Process(pid) for pid in json.loads(path.read_text())]
    finally:
        parent.kill()
        parent.wait(timeout=3)
    assert not psutil.wait_procs(processes, timeout=3)[1]


def test_denied_by_session_policy_without_prompt(tmp_path, engine):
    from studio_app.runner import Runner
    from studio_app.store import Store

    db = Store(tmp_path / "policy.db")
    cid = db.create(engine="claude", mode="plan", model=None)["id"]

    runner = Runner(db, tmp_path, engine)
    try:
        runner.submit(cid, {"client_id": "a", "text": "approval"})
        wait_for(lambda: events(db, cid, "turn_end"))
        assert not events(db, cid, "approval")
        assert not events(db, cid, "answered")
        sent = [json.loads(s) for s in (tmp_path / "wire.jsonl").read_text(encoding="utf-8").splitlines()]
        response = sent[1]["response"]["response"]
        assert response["behavior"] == "deny" and "Chỉ bàn" in response["message"]
    finally:
        runner.close()
        db.close()


def test_unresponsive_interrupt_releases_queue(tmp_path, engine):
    from studio_app.runner import Runner
    from studio_app.store import Store

    db = Store(tmp_path / "hung.db")
    cid = db.create(engine="claude", mode="ask", model=None)["id"]
    runner = Runner(db, tmp_path, engine, stop_timeout=.3)
    try:
        runner.submit(cid, {"client_id": "a", "text": "hung"})
        wait_for(lambda: events(db, cid, "text"))
        runner.submit(cid, {"client_id": "b", "text": "plain"})
        assert runner.stop(cid)
        wait_for(lambda: len(events(db, cid, "turn_end")) == 2)
        assert [e["data"]["status"] for e in events(db, cid, "turn_end")] == ["stopped", "done"]
    finally:
        runner.close()
        db.close()


def test_always_allow_survives_reopen(tmp_path, engine):
    from studio_app.runner import Runner
    from studio_app.store import Store

    db = Store(tmp_path / "remember.db")
    cid = db.create(engine="claude", mode="auto", model=None)["id"]
    other = db.create(engine="claude", mode="auto", model=None)["id"]

    def run(runner, conv, key, answer=None):
        done = len(events(db, conv, "turn_end"))
        asked = len(events(db, conv, "approval"))
        runner.submit(conv, {"client_id": key, "text": "command"})
        if answer:
            wait_for(lambda: len(events(db, conv, "approval")) > asked)
            runner.answer(conv, "req", answer)
        wait_for(lambda: len(events(db, conv, "turn_end")) > done)
        return len(events(db, conv, "approval")) - asked

    runner = Runner(db, tmp_path, engine)
    try:
        assert run(runner, cid, "a", {"allow": True}) == 1
        assert run(runner, cid, "b", {"allow": True, "always": True}) == 1
        assert events(db, cid, "approval")[0]["data"]["can_remember"]
        assert run(runner, cid, "c") == 0
        assert run(runner, other, "a", {"allow": False}) == 1
        runner.close()
        runner = Runner(db, tmp_path, engine)
        assert run(runner, cid, "d") == 0
    finally:
        runner.close()
        db.close()


def test_expired_claude_session_can_start_again(runner):
    service, db, cid = runner
    db.update(cid, native_id="gone")
    service.submit(cid, {"client_id": "a", "text": "lost"})
    wait_for(lambda: events(db, cid, "turn_end"))
    assert events(db, cid, "turn_end")[0]["data"]["session_lost"]
    assert db.get(cid)["native_id"] is None
    service.submit(cid, {"client_id": "b", "text": "plain"})
    wait_for(lambda: len(events(db, cid, "turn_end")) == 2)
    assert db.get(cid)["status"] == "done" and db.get(cid)["native_id"] != "gone"
