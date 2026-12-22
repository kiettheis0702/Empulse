"""One bidirectional stream-json process per active Claude conversation."""
import base64
import json
import logging
import os
from queue import SimpleQueue
import shutil
import subprocess
import threading
from types import SimpleNamespace
from uuid import uuid4

from media_common.proc import ProcessTree

from ..events import Event
from .base import Decide, SessionSpec, UserTurn

LOG = logging.getLogger(__name__)
IMAGES = {".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp"}


def child_env():
    return {k: v for k, v in os.environ.items() if not k.upper().startswith(("ANTHROPIC", "CLAUDE"))}


def command(spec, sid):
    servers = {}
    if spec.mcp_url and spec.mcp_token:
        servers["studio"] = {"type": "http", "url": spec.mcp_url,
                             "headers": {"Authorization": f"Bearer {spec.mcp_token}"}}
    args = ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
            "--include-partial-messages", "--permission-prompt-tool", "stdio", "--permission-mode",
            "plan" if spec.mode == "plan" else "manual", "--setting-sources", "project",
            "--strict-mcp-config", "--mcp-config", json.dumps({"mcpServers": servers}),
            "--append-system-prompt", spec.system_append,
            "--resume" if spec.native_id else "--session-id", sid]
    if spec.model:
        args.extend(["--model", spec.model])
    if spec.effort:
        args.extend(["--effort", spec.effort])
    return args


class ClaudeEngine:
    id = "claude"
    label = "Claude Code"

    def __init__(self, executable=None):
        self.executable = executable

    def _cli(self):
        if self.executable:
            return self.executable
        path = shutil.which("claude")
        if not path:
            raise FileNotFoundError("Chưa cài Claude Code.")
        return [path]

    def probe(self):
        info = dict(installed=False, version=None, signed_in=None, models=[], asks_permission=True)
        try:
            cli = self._cli()
            info["installed"] = True
            for args in (["--version"], ["auth", "status", "--json"]):
                tree = ProcessTree(cli + args, env=child_env(), stdin=subprocess.DEVNULL,
                                   stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
                try:
                    output, _ = tree.child.communicate(timeout=10)
                    if args[0] == "--version":
                        info["version"] = output.decode().strip()
                    else:
                        info["signed_in"] = json.loads(output)["loggedIn"]
                finally:
                    tree.close()
        except (OSError, ValueError, KeyError, subprocess.TimeoutExpired):
            pass
        return info

    def open(self, spec: SessionSpec, emit, decide: Decide):
        return ClaudeSession(self._cli(), spec, emit, decide)


def user_message(turn: UserTurn):
    text = turn.text
    if turn.files:
        text += "\nTệp đính kèm:\n" + "\n".join(map(str, turn.files))
    blocks = [{"type": "text", "text": text}] if text else []
    for path in turn.images:
        data = base64.b64encode(path.read_bytes()).decode("ascii")
        blocks.append({"type": "image", "source": {"type": "base64",
                       "media_type": IMAGES[path.suffix.lower()], "data": data}})
    return {"type": "user", "message": {"role": "user", "content": blocks}}


def action_for(tool, inputs):
    kind = {"Read": "read", "Write": "write", "Edit": "write", "Bash": "command",
            "WebSearch": "web", "WebFetch": "web"}.get(tool, "mcp" if tool.startswith("mcp__") else "other")
    path = inputs.get("file_path")
    return SimpleNamespace(kind=kind, paths=(path,) if path else (),
                           command=inputs.get("command", ""), tool=tool)


class ClaudeSession:
    def __init__(self, cli, spec, emit, decide):
        self.native_id = spec.native_id or str(uuid4())
        self.emit = emit
        self.decide = decide
        self.lock = threading.RLock()
        self.pending = {}
        self.active = False
        self.closed = False
        self.tree = ProcessTree(cli + command(spec, self.native_id), cwd=spec.cwd, env=child_env(),
                                stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                text=True, encoding="utf-8", errors="replace")
        self.outbox = SimpleQueue()
        self.writer = threading.Thread(target=self._write_loop, daemon=True, name="claude-stdin")
        self.reader = threading.Thread(target=self._read, daemon=True, name="claude-jsonl")
        self.writer.start()
        self.reader.start()

    def _write(self, data):
        # A stalled CLI (or a large image) must never block stop/close on the pipe.
        self.outbox.put(data)

    def _write_loop(self):
        pipe = self.tree.child.stdin
        try:
            while (data := self.outbox.get()) is not None:
                pipe.write(json.dumps(data, ensure_ascii=False) + "\n")
                pipe.flush()
        except (OSError, ValueError):
            with self.lock:
                if self.active and not self.closed:
                    self._end("failed", "Mất kết nối với Claude. Hãy thử gửi lại.")

    def send(self, turn: UserTurn):
        message = user_message(turn)
        with self.lock:
            if self.active or self.closed or self.tree.child.poll() is not None:
                raise RuntimeError("Phiên Claude không sẵn sàng.")
            self.active = True
            self.partial = ""
            self.message_id = uuid4().hex
            self.has_text = False
            self._write(message)

    def interrupt(self):
        with self.lock:
            if self.active:
                self.pending.clear()
                self._write({"type": "control_request", "request_id": str(uuid4()),
                             "request": {"subtype": "interrupt"}})

    def answer(self, request_id, answer):
        with self.lock:
            request = self.pending[request_id]
            inputs = request["input"]
            question = request["tool_name"] == "AskUserQuestion"
            if question and answer.keys() == {"answers"} and isinstance(answer["answers"], dict):
                answers = answer["answers"]
                keys = {item["question"] for item in inputs["questions"]}
                if answers.keys() != keys or not all(isinstance(v, str) for v in answers.values()):
                    raise ValueError("Câu trả lời không hợp lệ.")
                response = {"behavior": "allow", "updatedInput": {**inputs, "answers": answers}}
            elif answer.keys() == {"allow"} and answer["allow"] is False:
                response = {"behavior": "deny", "message": "Người dùng từ chối."}
            elif not question and answer.keys() == {"allow"} and answer["allow"] is True:
                response = {"behavior": "allow", "updatedInput": inputs}
            else:
                raise ValueError("Câu trả lời không hợp lệ.")
            self._write({"type": "control_response", "response": {"subtype": "success",
                         "request_id": request_id, "response": response}})
            del self.pending[request_id]
            self.emit(Event("answered", {"request_id": request_id, **answer}))

    def _permission(self, msg):
        req = msg["request"]
        if req["subtype"] != "can_use_tool":
            self._write({"type": "control_response", "response": {"subtype": "error",
                         "request_id": msg["request_id"], "error": "Unsupported control request"}})
            return
        rid = msg["request_id"]
        tool, inputs = req["tool_name"], req["input"]
        self.pending[rid] = req
        if tool == "AskUserQuestion":
            self.emit(Event("question", {"request_id": rid, "questions": inputs["questions"]}))
            return
        decision = self.decide(action_for(tool, inputs))
        if decision in ("allow", "deny"):
            self.answer(rid, {"allow": decision == "allow"})
        else:
            self.emit(Event("approval", {"request_id": rid, "title": tool,
                      "detail": json.dumps(inputs, ensure_ascii=False), "risk": "high"}))

    def _text(self, text, final):
        self.emit(Event("text", {"message_id": self.message_id, "text": text, "final": final}))
        if final:
            self.has_text = True
            self.partial = ""
            self.message_id = uuid4().hex

    def _message(self, msg):
        blocks = msg["message"]["content"]
        if not isinstance(blocks, list):
            return
        for block in blocks:
            if block["type"] == "text" and msg["type"] == "assistant":
                self._text(block["text"], True)
            elif block["type"] == "tool_use":
                self.emit(Event("tool_start", {"tool_id": block["id"], "label": block["name"],
                          "detail": json.dumps(block["input"], ensure_ascii=False)}))
            elif block["type"] == "tool_result":
                self.emit(Event("tool_end", {"tool_id": block["tool_use_id"],
                          "ok": not block.get("is_error"), "summary": str(block.get("content", ""))[:500]}))

    def _end(self, status, error=None):
        if self.partial:
            self._text(self.partial, True)
        self.pending.clear()
        self.active = False
        data = {"status": status}
        if error:
            data.update(error=error, retryable=True)
        self.emit(Event("turn_end", data))

    def _handle(self, msg):
        kind = msg.get("type")
        if kind == "stream_event":
            delta = msg["event"].get("delta", {})
            if delta.get("type") == "text_delta":
                self.partial += delta["text"]
                self._text(self.partial, False)
        elif kind in ("assistant", "user"):
            self._message(msg)
        elif kind == "control_request":
            self._permission(msg)
        elif kind == "control_cancel_request":
            self.pending.pop(msg["request_id"], None)
        elif kind == "rate_limit_event":
            info = msg["rate_limit_info"]
            if info.get("status") == "rejected":
                self.emit(Event("notice", {"kind": "rate_limit", "resets_at": info.get("resetsAt")}))
        elif kind == "result":
            if msg.get("terminal_reason") == "aborted_streaming":
                self._end("stopped")
            elif msg.get("is_error") or msg.get("subtype") != "success":
                error = msg.get("result") or "Claude gặp lỗi. Hãy thử gửi lại."
                if "not logged in" in error.lower():
                    error = "Chưa đăng nhập. Chạy claude auth login."
                self._end("failed", error)
            else:
                if not self.has_text and msg.get("result"):
                    self._text(msg["result"], True)
                self._end("done")

    def _read(self):
        try:
            for line in self.tree.child.stdout:
                try:
                    msg = json.loads(line)
                except ValueError:
                    LOG.warning("Ignored invalid Claude JSON line")
                    continue
                with self.lock:
                    if self.active and not self.closed and isinstance(msg, dict):
                        self._handle(msg)
        except Exception:
            LOG.exception("Claude stream failed")
        finally:
            with self.lock:
                if self.active and not self.closed:
                    self._end("failed", "Claude đã thoát. Hãy thử gửi lại.")

    def close(self):
        if self.closed:
            return
        self.closed = True
        self.outbox.put(None)
        self.tree.close()
        self.writer.join(timeout=3)
        self.reader.join(timeout=3)
        self.tree.child.stdout.close()
        self.tree.child.stdin.close()
