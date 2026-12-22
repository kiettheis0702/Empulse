"""Offline stream-json peer. Test cases select a transcript by the first text block."""
import json
import os
from pathlib import Path
import subprocess
import sys

FIXTURES = Path(__file__).parent / "fixtures/claude"
sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
sys.stdin.reconfigure(encoding="utf-8")


def read():
    line = sys.stdin.readline()
    if not line:
        sys.exit(0)
    obj = json.loads(line)
    with Path("wire.jsonl").open("a", encoding="utf-8") as f:
        print(json.dumps(obj), file=f)
    return obj


if "--version" in sys.argv:
    print("2.1.test")
    sys.exit()
if "auth" in sys.argv:
    print(json.dumps({"loggedIn": not os.environ.get("FAKE_LOGGED_OUT")}))
    sys.exit()
assert [k for k in os.environ if k.upper().startswith(("CLAUDE", "ANTHROPIC"))] == [
    "CLAUDE_CODE_DISABLE_BACKGROUND_TASKS"]
with Path("launch.jsonl").open("a", encoding="utf-8") as f:
    print(json.dumps(sys.argv[1:]), file=f)
while True:
    message = read()
    assert message["type"] == "user"
    text = next(c["text"] for c in message["message"]["content"] if c["type"] == "text")
    case = text.splitlines()[0]
    if os.environ.get("FAKE_LOGGED_OUT"):
        print('{"type":"result","is_error":true,"result":"Not logged in"}')
        continue
    if "Tin mới:\n" in text:
        case = text.split("Tin mới:\n")[-1].splitlines()[0]
    if case == "crash":
        sys.exit(2)
    if case == "hung":
        import time
        print('{"type":"stream_event","event":{"delta":{"type":"text_delta","text":"waiting"}}}')
        time.sleep(30)
        sys.exit(2)
    if case == "tree":
        child = subprocess.Popen([sys.executable, "-c", "import time; time.sleep(60)"])
        Path("tree.json").write_text(json.dumps([os.getpid(), child.pid]))
        case = "interrupt"
    if case == "plain":
        print("not json")
    assert case in {"plain", "approval", "question", "interrupt", "limit", "command", "lost"}
    for i, line in enumerate((FIXTURES / f"{case}.jsonl").read_text(encoding="utf-8").splitlines()):
        print(line)
        if case == "interrupt" and i == 0:
            assert read()["request"] == {"subtype": "interrupt"}
        if json.loads(line)["type"] == "control_request":
            response = read()
            if response["type"] == "control_request":
                print('{"type":"result","terminal_reason":"aborted_streaming","is_error":true}')
                break
            assert response["type"] == "control_response"
            assert response["response"]["request_id"] == "req"
