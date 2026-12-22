"""Synthetic local transports. Record only sanitized requests for assertions."""
import json
import os
from pathlib import Path
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)
sys.stdin.reconfigure(encoding="utf-8")
assert "OPENAI_API_KEY" not in os.environ and "GEMINI_API_KEY" not in os.environ
assert "test-bearer" not in str(sys.argv)
if "--version" in sys.argv:
    print("test")
    sys.exit()
signed_in = not os.environ.get("FAKE_LOGGED_OUT")


def read():
    line = sys.stdin.readline()
    if not line:
        sys.exit()
    msg = json.loads(line)
    if msg.get("method") not in ("initialize", "initialized", "account/read", "model/list"):
        record = json.loads(line)
        for server in record.get("params", {}).get("mcpServers", []):
            for header in server["headers"]:
                assert header["value"].startswith("Bearer ")
                header["value"] = "[hidden]"
        with Path("wire.jsonl").open("a", encoding="utf-8") as out:
            print(json.dumps(record), file=out)
    return msg


def result(msg, **data):
    print(json.dumps(dict(jsonrpc="2.0", id=msg["id"], result=data)))


def lost(msg, message):
    print(json.dumps(dict(jsonrpc="2.0", id=msg["id"], error=dict(code=-32600, message=message))))


def replay(engine, msg, blocks):
    text = blocks[0]["text"].split("Tin nhắn của người dùng:\n")[-1]
    case = text.splitlines()[0]
    if case == "crash":
        sys.exit(2)
    if case == "tree":
        child = subprocess.Popen([sys.executable, "-c", "import time;time.sleep(60)"])
        Path("tree.json").write_text(json.dumps([os.getpid(), child.pid]))
        case = "interrupt"
    if case not in {"interrupt", "approval", "secret", "question", "command", "mcp"}:
        case = "plain"
    path = Path(__file__).parent / "fixtures" / engine / f"{case}.jsonl"
    for line in path.read_text(encoding="utf-8").splitlines():
        frame = json.loads(line)
        if "method" not in frame:
            frame["id"] = msg["id"]
        print(json.dumps(frame))
        if "method" in frame and "id" in frame:
            reply = read()
            if reply.get("method") == "turn/steer":
                result(reply, turnId="turn")
                reply = read()
            assert reply["id"] == frame["id"]
        if case in ("interrupt", "mcp") and "delta" in line:
            stop = read()
            assert stop["method"] in ("session/cancel", "turn/interrupt")
            if engine == "codex":
                result(stop)
