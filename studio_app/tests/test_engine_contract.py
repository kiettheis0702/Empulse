"""The same chat lifecycle, including failure and retry, on all three local transports."""
from dataclasses import replace
import json
from pathlib import Path
from queue import Queue
import sys

import psutil
import pytest

from studio_app.engines.antigravity import AntigravityEngine
from studio_app.engines.base import SessionSpec, UserTurn
from studio_app.engines.claude import ClaudeEngine
from studio_app.engines.codex import CodexEngine
from studio_app.policy import judge
from studio_app.tests.test_claude_engine import receive, wire
from studio_app.tests.test_runner import events, wait_for


def fake(engine, name):
    return engine([sys.executable, "-u", str(Path(__file__).with_name(f"fake_{name}.py"))])


@pytest.fixture(params=["claude", "codex", "agy"])
def peer(request, tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    cls = {"claude": ClaudeEngine, "codex": CodexEngine, "agy": AntigravityEngine}[request.param]
    return fake(cls, request.param)


@pytest.fixture
def connect(peer, tmp_path):
    spec = SessionSpec("c", tmp_path, "local-model", None, "ask", None, "Xin chào",
                       "http://127.0.0.1:7898/mcp", "test-bearer")
    out = Queue()
    opened = []

    def start(sid=None):
        session = peer.open(replace(spec, native_id=sid), out.put,
                            lambda action: judge(action, mode="ask", repo=tmp_path, voice_root=tmp_path / "voice"))
        opened.append(session)
        return session, out

    yield start
    for session in opened:
        session.close()


def test_stream_image_and_resume(connect, tmp_path, peer):
    cli, out = connect()
    image = tmp_path / "test.png"
    image.write_bytes(b"abc")
    cli.send(UserTurn("plain", images=(image,), files=(tmp_path / "in.wav",)))
    result = receive(out)
    assert result[-1].data["status"] == "done"
    assert result[0].data["text"] == "Xin " and not result[0].data["final"]
    assert result[-2].data["text"] == "Xin chào" and result[-2].data["final"]
    assert "test-bearer" not in str(result) + str(cli.tree.child.args)
    sid = cli.native_id
    assert sid
    cli.close()
    cli, out = connect(sid)
    cli.send(UserTurn("plain"))
    assert receive(out)[-1].data["status"] == "done" and cli.native_id == sid
    records = str(wire(tmp_path))
    assert "YWJj" in records and "in.wav" in records
    if peer.id == "claude":
        assert "--resume" in cli.tree.child.args
    else:
        assert "/resume" in records and "local-model" in records and "/mcp" in records


@pytest.mark.parametrize("allow", [True, False])
def test_approval(connect, allow, tmp_path, peer):
    cli, out = connect()
    cli.send(UserTurn("approval"))
    step, card = receive(out, "approval")
    assert step.type == "tool_start" and "example.txt" in card.data["detail"]
    rid = card.data["request_id"]
    with pytest.raises(ValueError):
        cli.answer(rid, dict(allow="yes"))
    cli.answer(rid, dict(allow=allow))
    result = receive(out)
    assert result[0].type == "answered" and result[-1].data["status"] == "done"
    if peer.id == "codex":
        assert wire(tmp_path)[-1]["result"]["decision"] == ("accept" if allow else "decline")
    if peer.id == "antigravity":
        assert wire(tmp_path)[-1]["result"]["outcome"]["optionId"] == ("yes" if allow else "no")


def test_stop_and_follow_up(connect):
    cli, out = connect()
    cli.send(UserTurn("interrupt"))
    receive(out, "text")
    cli.interrupt()
    assert receive(out)[-1].data["status"] == "stopped"
    cli.send(UserTurn("plain"))
    assert receive(out)[-1].data["status"] == "done"


def test_crash(connect):
    cli, out = connect()
    cli.send(UserTurn("crash"))
    end = receive(out)[-1].data
    assert end["status"] == "failed" and end["retryable"]


def test_login_and_models(peer, connect, monkeypatch):
    info = peer.probe()
    assert info["installed"] and info["signed_in"]
    if peer.id == "claude":
        assert info["efforts"] == {"": ["low", "medium", "high", "xhigh", "max"]}
    elif peer.id == "codex":
        assert info["models"] == ["basic", "plain", "local-model"] and not info["asks_permission"]
        assert info["efforts"] == {"": ["low", "high", "xhigh"], "local-model": ["low", "high", "xhigh"],
                                   "basic": ["medium"], "plain": []}
    else:
        assert info["models"] == ["local-model"] and not info["asks_permission"]
        assert info["efforts"] == {"": []}
    monkeypatch.setenv("FAKE_LOGGED_OUT", "1")
    assert peer.probe()["signed_in"] is False
    cli, out = connect()
    cli.send(UserTurn("plain"))
    assert "đăng nhập" in receive(out)[-1].data["error"]


@pytest.mark.parametrize("cls,name", [(CodexEngine, "codex"), (AntigravityEngine, "agy")])
def test_denial_lost_session_and_stop_tree(cls, name, tmp_path):
    from studio_app.runner import Runner
    from studio_app.store import Store

    engine = fake(cls, name)
    store = Store(tmp_path / "store.db")
    cid = store.create(engine=engine.id, model=None, mode="auto")["id"]
    store.update(cid, native_id="gone")
    runner = Runner(store, tmp_path, engine)
    try:
        runner.submit(cid, dict(client_id="1", text="plain"))
        wait_for(lambda: events(store, cid, "turn_end"))
        assert events(store, cid, "turn_end")[0]["data"]["session_lost"]
        assert store.get(cid)["native_id"] is None
        runner.submit(cid, dict(client_id="2", text="secret"))
        wait_for(lambda: len(events(store, cid, "turn_end")) == 2)
        assert not events(store, cid, "approval")
        assert "khóa bí mật" in str(wire(tmp_path))
        runner.submit(cid, dict(client_id="3", text="tree"))
        wait_for(lambda: events(store, cid, "text"))
        processes = [psutil.Process(pid) for pid in json.loads((tmp_path / "tree.json").read_text())]
        assert runner.stop(cid)
        runner.submit(cid, dict(client_id="4", text="plain"))
        wait_for(lambda: len(events(store, cid, "turn_end")) == 4)
        assert not psutil.wait_procs(processes, timeout=3)[1]
        assert [e["data"]["status"] for e in events(store, cid, "turn_end")] == [
            "failed", "done", "stopped", "done"]
    finally:
        runner.close()
        store.close()


def test_codex_choices(tmp_path):
    from studio_app.policy import Verdict
    out = Queue()
    cli = fake(CodexEngine, "codex").open(
        SessionSpec("c", tmp_path, None, None, "auto", None, "", None, None), out.put,
        lambda _: Verdict("ask", "", "low"))
    try:
        cli.send(UserTurn("question"))
        prompt = receive(out, "question")[-1]
        cli.answer(prompt.data["request_id"], {"answers": {"Màu?": "Đỏ"}})
        assert receive(out)[-1].data["status"] == "done"
        assert wire(tmp_path)[-1]["result"]["answers"]["color"]["answers"] == ["Đỏ"]
    finally:
        cli.close()


@pytest.mark.parametrize("engine_id", ["claude", "codex"])
def test_conversation_effort_reaches_engine_and_clears_on_switch(client, tmp_path, engine_id):
    client.get("/studio/")
    runner = client.app.state.chat_runner
    runner.engines["codex"] = fake(CodexEngine, "codex")
    path = "/v1/studio-chat/conversations"
    settings = dict(engine=engine_id, confirm_limited_permissions=True)
    for invalid in ("ultra", "persistent", "bad"):
        assert client.post(path, json=dict(settings, effort=invalid)).status_code == 422
    row = client.post(path, json=dict(settings, effort="high")).json()
    assert row["effort"] == "high"
    cid = row["id"]
    url = f"{path}/{cid}"
    assert client.patch(url, json={"effort": "ultra"}).status_code == 422
    assert client.post(url + "/messages", json={"client_id": "test", "text": "plain"}).status_code == 202
    wait_for(lambda: events(runner.store, cid, "turn_end"))
    if engine_id == "claude":
        args = json.loads((tmp_path / "launch.jsonl").read_text("utf8").splitlines()[0])
        assert args[args.index("--effort") + 1] == "high"
    else:
        turn = next(m for m in wire(tmp_path) if m.get("method") == "turn/start")
        assert turn["params"]["effort"] == "high"
    target = "codex" if engine_id == "claude" else "claude"
    switch = dict(engine=target, confirm_limited_permissions=True, effort="high")
    assert client.patch(url, json=switch).json()["effort"] is None


def test_switch_preserves_history_and_project(client, tmp_path):
    from studio_app.events import Event
    client.get("/studio/")
    runner = client.app.state.chat_runner
    runner.engines["codex"] = fake(CodexEngine, "codex")
    db = runner.store
    path = "/v1/studio-chat/conversations"
    cid = client.post(path, json={"model": "haiku"}).json()["id"]
    path += "/" + cid
    db.update(cid, project_slug="demo", native_id="prior")
    for i in range(22):
        db.append(cid, str(i), Event("turn_start", {"text": f"line-{i:02}"}))
    db.append(cid, "last", Event("text", dict(text="draft", message_id="t", final=False)))
    db.append(cid, "last", Event("text", dict(text="answer", message_id="t", final=True)))
    assert client.patch(path, json={"engine": "codex"}).status_code == 422
    switch = dict(engine="codex", confirm_limited_permissions=True)
    row = client.patch(path, json=switch).json()
    assert row["model"] is None and row["native_id"] is None
    assert db.events(cid)[-1]["data"] == {"kind": "engine", "engine": "codex"}
    for i in range(2):
        runner.submit(cid, dict(client_id=str(i), text="plain"))
        wait_for(lambda: len(events(db, cid, "turn_end")) == i + 1)
    texts = [m["params"]["input"][0]["text"] for m in wire(tmp_path) if m["method"] == "turn/start"]
    assert "line-02" not in texts[0] and "line-03" in texts[0] and "line-21" in texts[0]
    assert "demo" in texts[0] and "answer" in texts[0] and "draft" not in texts[0]
    assert texts[1] == "plain" and len(events(db, cid, "turn_start")) == 24
    db.append(cid, "long", Event("turn_start", {"text": "z" * 30000}))
    assert len(db.handoff(cid, "new")) == 24000
    assert client.patch(path, json={"engine": "claude"}).json()["native_id"] is None
    assert cid not in runner.tokens
    runner.submit(cid, dict(client_id="next", text="plain"))
    wait_for(lambda: len(events(db, cid, "turn_end")) == 3)
    assert db.get(cid)["status"] == "done"


def test_confirm_restrictions_and_one_mcp_call(client, monkeypatch):
    from studio_app.tests.test_mcp import rpc
    client.get("/studio/")
    runner = client.app.state.chat_runner
    runner.engines["codex"] = fake(CodexEngine, "codex")
    path = "/v1/studio-chat/conversations"
    assert client.post(path, json={"engine": "antigravity"}).status_code == 422
    assert client.post(path, json={"engine": "antigravity", "mode": "plan",
                                  "confirm_limited_permissions": True}).status_code == 422
    cid = client.post(path, json={"engine": "codex", "mode": "ask",
                                  "confirm_limited_permissions": True}).json()["id"]
    runner.submit(cid, dict(client_id="c", text="mcp"))
    prompt = wait_for(lambda: events(runner.store, cid, "approval"))[0]["data"]
    assert client.patch(path + "/" + cid, json={"engine": "claude"}).status_code == 409
    monkeypatch.setattr(runner.lane, "check", lambda slug: {"slug": slug})

    def check(slug):
        return rpc(client, runner.tokens[cid], "tools/call", name="video_check", arguments={"slug": slug}).json()

    assert "error" in check("demo")
    runner.answer(cid, prompt["request_id"], {"allow": True})
    wait_for(lambda: events(runner.store, cid, "text"))
    assert "error" in check("other")
    assert "result" in check("demo")
    assert "error" in check("demo")
    runner.stop(cid)
    wait_for(lambda: events(runner.store, cid, "turn_end"))


def test_codex_never_runs_with_other_connected_tools(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("FAKE_EXTRA_TOOLS", "1")
    out = Queue()
    cli = fake(CodexEngine, "codex").open(
        SessionSpec("c", tmp_path, None, None, "auto", None, "", "http://127.0.0.1:7898/mcp", "test-bearer"),
        out.put, lambda action: judge(action, mode="auto", repo=tmp_path, voice_root=tmp_path / "voice"))
    try:
        cli.send(UserTurn("plain"))
        end = receive(out)[-1].data
        assert end["status"] == "failed" and "ngoài Studio" in end["error"]
        assert "turn/start" not in str(wire(tmp_path))
    finally:
        cli.close()


def test_only_strip_exact_powershell_wrapper(tmp_path):
    from studio_app.engines.codex import shell_command
    params = dict(command=r'"C:\Program Files\PowerShell\7\pwsh.exe" -Command ' + "'git status'",
                  commandActions=[dict(command="git status")])
    assert shell_command(params, tmp_path) == "git status"
    params["command"] = params["command"].replace("git status", "git status; cat .env")
    assert ".env" in shell_command(params, tmp_path)
    # A real 0.179 request, with a quote inside the script.
    params["command"] = r'''"C:\\Apps\\pwsh.exe" -Command "Get-Content -LiteralPath 'a b.md' -Raw"'''
    assert shell_command(params, tmp_path) == "Get-Content -LiteralPath 'a b.md' -Raw"
    for other in (r'"C:\Apps\pwsh.exe" -EncodedCommand abc', r'"C:\Apps\bash.exe" -Command ls', 'pwsh.exe -Command ls',
                  r'"C:\Apps\pwsh.exe" -Command ls extra', '"unclosed'):
        params["command"] = other
        assert shell_command(params, tmp_path) == other


@pytest.mark.parametrize("cls,name", [(CodexEngine, "codex"), (AntigravityEngine, "agy")])
def test_remember_only_the_requested_command(tmp_path, cls, name):
    from studio_app.runner import Runner
    from studio_app.store import Store
    engine = fake(cls, name)
    store = Store(tmp_path / "remember.db")
    cid = store.create(engine=engine.id, model=None, mode="ask")["id"]
    runner = Runner(store, tmp_path, engine)
    try:
        runner.submit(cid, dict(client_id="a", text="command"))
        card = wait_for(lambda: events(store, cid, "approval"))[0]["data"]
        assert card["can_remember"] and card["detail"] == "git status"
        runner.answer(cid, card["request_id"], dict(allow=True, always=True))
        runner.submit(cid, dict(client_id="b", text="command"))
        wait_for(lambda: len(events(store, cid, "turn_end")) == 2)
        assert store.remembered(cid) == {"git status"}
        assert len(events(store, cid, "approval")) == 1
        assert store.get(cid)["status"] == "done"
    finally:
        runner.close()
        store.close()
