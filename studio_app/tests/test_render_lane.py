import json
from pathlib import Path
import shutil
import sys

import psutil
import pytest

from studio_app.tests.test_runner import events, wait_for

# A real child and grandchild, with vidgen's output naming and write order.
CLI = """
import json, os, sys, subprocess, time
from pathlib import Path
from . import build

def main():
    cmd = sys.argv[1]
    if cmd == 'plan':
        print(Path('plan.json').read_text())
        return 0
    if cmd == 'qa':
        print('checked')
        return 0
    root = build.OUTPUT_ROOT
    root.mkdir(parents=True, exist_ok=True)
    name = 'demo' + ('.scene-a' if '--scene' in sys.argv else '')
    (root / (name + '.srt')).write_text('sub')
    video = root / (name + ('.preview' if '--preview' in sys.argv else '') + '.mp4')
    video.write_text('partial')
    Path('started').touch()
    for i in range(1,7):
        print(f'[{i}/6] stage', flush=True)
    if Path('hang').exists():
        child = subprocess.Popen([sys.executable, '-c', 'import time;time.sleep(60)'])
        Path('pids').write_text(json.dumps([os.getpid(), child.pid]))
        time.sleep(60)
    if Path('fail').exists():
        return 2
    video.write_text('complete')
    return 0
"""


@pytest.fixture
def setup_video(tmp_path, client):
    client.get("/studio/")
    cid = client.post("/v1/studio-chat/conversations", json={}).json()["id"]
    p = tmp_path / "projects/demo"
    p.mkdir(parents=True)
    (p / "project.json").write_text('{"slug":"demo","scenes":[{"id":"a","narration":"Hi"}]}')
    fake = tmp_path / "vidgen"
    fake.mkdir()
    for file in ("__init__", "build"):
        (fake / f"{file}.py").touch()
    (fake / "cli.py").write_text(CLI)
    (fake / "__main__.py").write_text("from .cli import main\nraise SystemExit(main())")
    (tmp_path / "plan.json").write_text('{"slug":"demo","actions":[]}')
    (tmp_path / "output").mkdir()
    for ext in ("mp4", "srt"):
        (tmp_path / f"output/demo.{ext}").write_text("old")
    runner = client.app.state.chat_runner
    runner.lane.python = Path(sys.executable)
    return runner, cid


def test_progress_and_one_followup(setup_video, tmp_path, monkeypatch):
    runner, cid = setup_video
    db, lane = runner.store, runner.lane
    sent = []
    monkeypatch.setattr(runner, "submit", lambda c, msg: sent.append((c, msg)))
    j = lane.submit("demo", preview=True, scenes=["a"], conv_id=cid, confirmed_paid=False)
    wait_for(lambda: sent)
    assert len(sent) == 1 and sent[0][0] == cid and sent[0][1]["role"] == "system"
    assert [e["data"]["step"] for e in events(db, cid, "job") if e["data"]["state"] == "running"
            and e["data"]["step"]] == list(range(1, 7))
    assert lane.get(j["job_id"])["state"] == "done"
    assert events(db, cid, "artifact")[-1]["data"]["url"]
    assert (tmp_path / "output/demo.scene-a.preview.mp4").read_text() == "complete"
    assert (tmp_path / "output/demo.scene-a.srt").read_text() == "sub"


@pytest.mark.parametrize("action", ["cancel", "shutdown", "fail"])
def test_previous_pair_survives(setup_video, tmp_path, action):
    runner, cid = setup_video
    lane = runner.lane
    (tmp_path / ("fail" if action == "fail" else "hang")).touch()
    jid = lane.submit("demo", conv_id=cid)["job_id"]
    if action != "fail":
        pidfile = tmp_path / "pids"
        wait_for(lambda: pidfile.exists() and pidfile.stat().st_size)
        processes = [psutil.Process(i) for i in json.loads(pidfile.read_text())]
        if action == "shutdown":
            lane.close()
        else:
            assert runner.stop(cid)
        assert not psutil.wait_procs(processes, timeout=3)[1]
    expected = dict(fail="failed", shutdown="interrupted", cancel="cancelled")[action]
    wait_for(lambda: lane.get(jid)["state"] == expected)
    for ext in ("mp4", "srt"):
        assert (tmp_path / f"output/demo.{ext}").read_text() == "old"
    if action != "fail":
        assert not events(runner.store, cid, "turn_start")


def test_failure_reaches_the_assistant_once(setup_video, tmp_path, monkeypatch):
    runner, cid = setup_video
    sent = []
    monkeypatch.setattr(runner, "submit", lambda c, msg: sent.append(msg))
    (tmp_path / "fail").touch()
    for count in (1, 2):
        runner.lane.submit("demo", conv_id=cid)
        wait_for(lambda: len(sent) == count)
        wait_for(lambda: not runner.lane.active("demo"))
    assert all(m["role"] == "system" and "không thành công" in m["text"] for m in sent)
    assert "dựng lại một lần" in sent[0]["text"]
    assert "Không dựng lại" in sent[1]["text"]
    runner.lane.submit("demo")  # nobody to tell
    wait_for(lambda: not runner.lane.active("demo"))
    assert len(sent) == 2


def test_low_ram_restart_retry(setup_video, tmp_path, monkeypatch):
    from studio_app.render_lane import RenderLane
    runner, _ = setup_video
    lane = runner.lane
    monkeypatch.setattr(lane, "free_gib", lambda: 7)
    jid = lane.submit("demo")["job_id"]
    wait_for(lambda: "RAM" in lane.get(jid).get("reason", ""))
    assert not (tmp_path / "started").exists()
    lane.close()
    new = RenderLane(runner, python=lane.python)
    try:
        assert new.get(jid)["state"] == "interrupted"
        retry = new.retry(jid)
        wait_for(lambda: new.get(retry["job_id"])["state"] == "done")
    finally:
        new.close()


def test_approval_is_single_use_and_bound_to_plan(client, setup_video, tmp_path, monkeypatch):
    runner, cid = setup_video
    monkeypatch.setattr(runner, "submit", lambda *a: None)
    plan = tmp_path / "plan.json"
    def cost(model):
        plan.write_text(json.dumps(dict(slug="demo", actions=[
            dict(paid=True, cached=False, model=model), dict(paid=True, cached=True, model="skip")])))
    cost("first")
    jid = runner.lane.submit("demo", conv_id=cid)["job_id"]
    def approval(n):
        wait_for(lambda: len(events(runner.store, cid, "approval")) == n)
        data = events(runner.store, cid, "approval")[-1]["data"]
        assert "skip" not in data["detail"] and not data["can_remember"]
        assert not (tmp_path / "started").exists()
        return f'/v1/studio-chat/conversations/{cid}/answers/{data["request_id"]}'
    url = approval(1)
    cost("second")
    assert client.post(url, json={"allow": True, "always": True}).status_code == 422
    assert client.post(url, json={"allow": True}).status_code == 200
    assert client.post(url, json={"allow": True}).status_code == 409
    assert client.post(approval(2), json={"allow": True}).status_code == 200
    wait_for(lambda: runner.lane.get(jid)["state"] == "done")
    assert (tmp_path / "started").exists()


def test_queue_serializes_and_cached_calls_do_not_ask(setup_video, tmp_path):
    runner, _ = setup_video
    lane = runner.lane
    other = tmp_path / "projects/other"
    shutil.copytree(tmp_path / "projects/demo", other)
    (other / "project.json").write_text('{"slug":"other"}')
    (tmp_path / "plan.json").write_text('{"slug":"demo","actions":[{"paid":true,"cached":true}]}')
    (tmp_path / "hang").touch()
    first = lane.submit("demo")["job_id"]
    wait_for(lambda: (tmp_path / "pids").exists())
    second = lane.submit("other")["job_id"]
    assert lane.get(second)["state"] == "queued"
    lane.cancel(second)
    lane.cancel(first)
    assert lane.get(second)["state"] == "cancelled"


def test_stopping_approval_clears_it_and_retry_asks_again(setup_video, tmp_path):
    runner, cid = setup_video
    lane = runner.lane
    (tmp_path / "plan.json").write_text('{"slug":"demo","actions":[{"paid":true,"cached":false}]}')
    jid = lane.submit("demo", conv_id=cid)["job_id"]
    first = wait_for(lambda: lane.get(jid).get("request_id"))
    assert runner.stop(cid)
    with pytest.raises(KeyError):
        runner.answer(cid, first, {"allow": True})
    second = lane.retry(jid)["job_id"]
    rid = wait_for(lambda: lane.get(second).get("request_id"))
    assert rid != first
    runner.answer(cid, rid, {"allow": False})
    assert lane.get(second)["state"] == "cancelled"
    assert not (tmp_path / "started").exists()


def test_unclean_restart_expires_unanswered_approval(setup_video, tmp_path):
    from studio_app.render_lane import RenderLane
    runner, cid = setup_video
    runner.lane.close()
    record = dict(job_id="orphan", state="approval", conv_id=cid, slug="demo", request_id="expired")
    runner.store.query("INSERT INTO renders VALUES(?,?)", "orphan", json.dumps(record))
    runner.lane = RenderLane(runner)
    assert runner.lane.get("orphan")["state"] == "interrupted"
    assert events(runner.store, cid, "answered")[-1]["data"] == {"request_id":"expired", "allow":False}


def test_shown_output_keeps_its_own_version(setup_video, tmp_path):
    runner, _ = setup_video
    shown = []
    for text in ("first", "second"):
        cli = tmp_path / "vidgen/cli.py"
        cli.write_text(CLI.replace("'complete'", repr(text)))
        runner.lane.submit("demo")
        wait_for(lambda: not runner.lane.active("demo"))
        shown.append(runner.projects.artifact("demo", "output/demo.mp4", title=text)["id"])
    assert [runner.projects.media("demo", mid).read_text() for mid in shown] == ["first", "second"]
