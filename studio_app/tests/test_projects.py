import json
import os
from pathlib import Path
import subprocess

import pytest

from studio_app.tests.test_render_lane import setup_video
from studio_app.tests.test_runner import events, wait_for


def test_existing_hardlinks_do_not_break_catalog_or_change_old_copy(setup_video, tmp_path):
    runner, _ = setup_video
    archive = tmp_path / "archive.mp4"
    archive.hardlink_to(tmp_path / "output/demo.mp4")
    data = runner.projects.detail("demo")
    assert not any(m["kind"] == "video" for m in data["media"])
    jid = runner.lane.submit("demo")["job_id"]
    wait_for(lambda: runner.lane.get(jid)["state"] == "done")
    assert archive.read_text() == "old"
    assert (tmp_path / "output/demo.mp4").read_text() == "complete"


def test_turn_and_restore_snapshots(setup_video, tmp_path):
    runner, cid = setup_video
    runner.open_project(cid, "demo")
    folder = tmp_path / "projects/demo"
    script = folder / "film.js"
    script.write_text("before")
    (folder / "secret.txt").write_text("skip")
    (folder / "big.md").write_bytes(b"x" * (2 * 1024**2 + 1))
    (folder / "video.mp4").write_bytes(b"binary")
    (folder / "binary.txt").write_bytes(b"\x00\xff")
    tid, _ = runner.submit(cid, dict(client_id="a", text="plain"))
    wait_for(lambda: events(runner.store, cid, "turn_end"))
    root = tmp_path / "state/studio/snapshots"
    assert sorted(p.name for p in (root / tid).iterdir()) == ["film.js", "project.json"]
    script.write_text("after")
    result = runner.projects.restore("demo", tid)
    assert script.read_text() == "before"
    assert (root / result["backup_id"] / script.name).read_text() == "after"
    with pytest.raises(ValueError):
        runner.projects.restore("demo", "../" + tid)


def test_publish_failure_rolls_back_both_files(setup_video, tmp_path, monkeypatch):
    runner, _ = setup_video
    replace = Path.replace

    def fail_subtitle(path, target):
        if path.name == "demo.srt" and target.parent == tmp_path / "output":
            raise PermissionError("locked")
        return replace(path, target)

    monkeypatch.setattr(Path, "replace", fail_subtitle)
    jid = runner.lane.submit("demo")["job_id"]
    wait_for(lambda: runner.lane.get(jid)["state"] == "failed")
    assert (tmp_path / "output/demo.mp4").read_text() == "old"
    assert (tmp_path / "output/demo.srt").read_text() == "old"
    assert not (tmp_path / "work/demo/versions" / jid).exists()


def test_junction_cannot_redirect_restore(setup_video, tmp_path):
    runner, _ = setup_video
    sub = tmp_path / "projects/demo/sub"
    sub.mkdir()
    (sub / "film.js").write_text("before")
    sid = runner.projects.snapshot("demo")
    outside = tmp_path / "outside"
    sub.rename(outside)
    (outside / "film.js").write_text("safe")
    if os.name == "nt":
        subprocess.run(["cmd", "/c", "mklink", "/J", str(sub), str(outside)], check=True)
    else:
        sub.symlink_to(outside, target_is_directory=True)
    with pytest.raises(ValueError):
        runner.projects.restore("demo", sid)
    assert (outside / "film.js").read_text() == "safe"


def test_history_pin_and_timing(setup_video, tmp_path):
    runner, _ = setup_video
    lane = runner.lane
    ids = []
    for i in range(7):
        jid = lane.submit("demo")["job_id"]
        ids.append(jid)
        wait_for(lambda: lane.get(jid)["state"] == "done")
        if not i:
            runner.projects.pin("demo", jid, True)
    root = tmp_path / "work/demo"
    (root / "build.json").write_text(json.dumps({"scenes":[{"id":"a","start":2,"duration":3}]}))
    data = runner.projects.detail("demo")
    assert data["scenes"][0]["start"] == 2 and data["scenes"][0]["narration"] == "Hi"
    assert {p.name for p in (root / "versions").iterdir()} == {ids[0], *ids[-5:]}
    assert (root / "versions" / ids[0] / "demo.mp4").read_text() == "complete"
    assert (root / "versions" / ids[0] / "demo.srt").read_text() == "sub"


def test_busy_project_read_only(setup_video):
    from studio_app.policy import Action, Verdict

    runner, a = setup_video
    b = runner.store.create(engine="claude", model=None, mode="auto")["id"]
    runner.open_project(a, "demo")
    runner.submit(a, dict(client_id="a", text="interrupt"))
    wait_for(lambda: events(runner.store, a, "text"))
    allow = lambda action: Verdict("allow", "", "low")
    assert runner._decide(b, allow, Action("command", command="mkdir projects/demo/x")).decision == "deny"
    assert runner._decide(b, allow, Action("write", ("projects/other/../demo/film.js",))).decision == "deny"
    assert runner.open_project(b, "demo")["read_only"]
    write = Action("write", ("projects/demo/film.js",))
    assert runner._decide(b, allow, write).decision == "deny"
    assert runner._decide(a, allow, write).decision == "allow"
    with pytest.raises(ValueError, match="bận"):
        runner.lane.submit("demo", conv_id=b)
    runner.stop(a)
    wait_for(lambda: events(runner.store, a, "turn_end"))
    assert not runner.open_project(b, "demo")["read_only"]
    assert runner._decide(b, allow, write).decision == "allow"


def test_looking_neither_binds_nor_waits_and_chat_continues_during_build(setup_video, tmp_path):
    from studio_app.policy import Action, Verdict

    runner, cid = setup_video
    allow = lambda action: Verdict("allow", "", "low")
    look = Action("command", command="ls projects/demo")
    assert runner._decide(cid, allow, look).decision == "allow"
    assert not runner.store.get(cid)["project_slug"]

    runner.open_project(cid, "demo")
    (tmp_path / "hang").touch()
    jid = runner.lane.submit("demo", preview=True, conv_id=cid)["job_id"]
    wait_for((tmp_path / "pids").exists)
    assert runner._decide(cid, allow, look).decision == "allow"
    assert runner._decide(cid, allow, Action("command", command="git checkout projects/demo")).decision == "deny"
    assert runner._decide(cid, allow, Action("write", ("projects/demo/film.js",))).decision == "deny"
    runner.submit(cid, dict(client_id="talk", text="plain"))
    wait_for(lambda: events(runner.store, cid, "turn_end"))
    assert events(runner.store, cid, "turn_end")[0]["data"]["status"] == "done"
    runner.lane.cancel(jid)
    wait_for(lambda: not runner.lane.active("demo"))


def test_repo_option_points_studio_at_another_checkout(tmp_path, monkeypatch):
    from unittest.mock import MagicMock

    import uvicorn
    from studio_app import __main__
    from studio_app.routers import chat

    monkeypatch.setattr(chat, "REPO", chat.REPO)
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    sockets = MagicMock()
    sockets.socket.return_value.__enter__.return_value.getsockname.return_value = ("127.0.0.1", 7891)
    monkeypatch.setattr(__main__, "socket", sockets)
    stop = []

    def run(self, **kwargs):
        self.started = True
        stop.append(self.config.timeout_graceful_shutdown)

    monkeypatch.setattr(uvicorn.Server, "run", run)
    assert __main__.main(["--no-browser", "--repo", str(tmp_path)]) == 0
    assert chat.REPO == tmp_path.resolve()
    assert stop == [2], "an open tab must not keep Studio from closing"
    with pytest.raises(OSError):
        __main__.main(["--no-browser", "--repo", str(tmp_path / "missing")])
