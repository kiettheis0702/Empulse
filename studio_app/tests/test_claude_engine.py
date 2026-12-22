import json
from queue import Queue

import pytest


@pytest.fixture
def session(engine, tmp_path, monkeypatch):
    from studio_app.engines.base import SessionSpec
    for name in ["CLAUDECODE", "CLAUDE_X", "ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"]:
        monkeypatch.setenv(name, "dummy")
    spec = SessionSpec("c", tmp_path, "haiku", "medium", "ask", None, "Xin chào", None, None)
    out = Queue()
    cli = engine.open(spec, out.put, lambda action: "ask")
    try:
        yield cli, out
    finally:
        cli.close()


def receive(out, until="turn_end"):
    events = []
    while True:
        event = out.get(timeout=5)
        events.append(event)
        if event.type == until:
            return events


def wire(tmp_path):
    return [json.loads(s) for s in (tmp_path / "wire.jsonl").read_text(encoding="utf-8").splitlines()]


def test_partial_final_image_and_environment(session, tmp_path, caplog):
    from studio_app.engines.base import UserTurn
    cli, out = session
    png = tmp_path / "file.png"
    png.write_bytes(b"abc")
    cli.send(UserTurn("plain", images=(png,), files=(tmp_path / "in.wav",)))
    events = receive(out)
    assert [e.type for e in events] == ["text", "text", "text", "turn_end"]
    assert [e.data["text"] for e in events[:-1]] == ["Xin ", "Xin chào", "Xin chào"]
    assert events[-2].data["final"] and events[-1].data == {"status": "done"}
    assert len({e.data["message_id"] for e in events[:-1]}) == 1
    assert "JSON" in caplog.text
    blocks = wire(tmp_path)[0]["message"]["content"]
    assert next(b for b in blocks if b["type"] == "image")["source"] == {
        "type": "base64", "media_type": "image/png", "data": "YWJj"}
    assert any("in.wav" in b.get("text", "") for b in blocks)


@pytest.mark.parametrize("case,answer", [
    ("approval", {"allow": True}), ("approval", {"allow": False}),
    ("question", {"answers": {"Màu?": "Xanh"}})])
def test_permission_protocol(session, tmp_path, case, answer):
    from studio_app.engines.base import UserTurn
    cli, out = session
    cli.send(UserTurn(case))
    start, prompt = receive(out, case)
    assert start.type == "tool_start"
    assert prompt.data["request_id"] == "req"
    with pytest.raises(ValueError):
        cli.answer("req", {"allow": "false"})
    cli.answer("req", answer)
    events = receive(out)
    assert [e.type for e in events] == ["answered", "tool_end", "text", "turn_end"]
    response = wire(tmp_path)[1]["response"]["response"]
    if case == "question":
        assert response["updatedInput"]["answers"] == answer["answers"]
        assert response["updatedInput"]["questions"] == prompt.data["questions"]
    elif answer["allow"]:
        assert response["updatedInput"]["content"] == "hi"
    else:
        assert response["behavior"] == "deny" and response["message"]


def test_interrupt_then_continue(session):
    from studio_app.engines.base import UserTurn
    cli, out = session
    cli.send(UserTurn("interrupt"))
    receive(out, "text")
    cli.interrupt()
    assert receive(out)[-1].data["status"] == "stopped"
    cli.send(UserTurn("plain"))
    assert receive(out)[-1].data["status"] == "done"


@pytest.mark.parametrize("case", ["crash", "limit"])
def test_retryable_failure(session, case):
    from studio_app.engines.base import UserTurn
    cli, out = session
    cli.send(UserTurn(case))
    events = receive(out)
    assert events[-1].data["status"] == "failed"
    assert events[-1].data["retryable"] and events[-1].data["error"]
    if case == "limit":
        assert events[0].data["resets_at"] == 2000000000


def test_probe(engine):
    info = engine.probe()
    assert info["installed"] and info["signed_in"] and info["asks_permission"]
    assert info["version"] == "2.1.test"


def test_question_cannot_override_request_id(session):
    from studio_app.engines.base import UserTurn
    cli, out = session
    cli.send(UserTurn("question"))
    receive(out, "question")
    with pytest.raises(ValueError):
        cli.answer("req", {"answers": {"Màu?": "Đỏ"}, "request_id": "wrong"})
