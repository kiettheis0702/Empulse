"""Shared JSON-lines transport for two local agent protocols. No raw RPC or stderr in logs."""
import base64
import json
import os
from queue import SimpleQueue
import shutil
import subprocess
import threading
from uuid import uuid4

from media_common.proc import ProcessTree

from ..events import Event
from .claude import IMAGES


def environment():
    # Only use an existing CLI login. Do not pick up provider API keys from Studio.
    return {k: v for k, v in os.environ.items() if not k.upper().startswith(
        ("OPENAI", "CODEX_", "GEMINI", "GOOGLE_", "ANTHROPIC", "CLAUDE", "AGY_", "ANTIGRAVITY_"))
        and not k.upper().endswith(("_API_KEY", "_TOKEN", "_SECRET"))}


def blocks(turn, *, acp=False, prefix=""):
    text = prefix + turn.text
    if turn.files:
        text += "\nTệp đính kèm:\n" + "\n".join(map(str, turn.files))
    result = [dict(type="text", text=text)] if text else []
    for path in turn.images:
        mime = IMAGES[path.suffix.lower()]
        data = base64.b64encode(path.read_bytes()).decode("ascii")
        result.append(dict(type="image", data=data, mimeType=mime) if acp else
                      dict(type="image", url=f"data:{mime};base64,{data}"))
    return result


class LocalEngine:
    asks_permission = False
    question = "Khi cần lựa chọn, dùng công cụ MCP ask_user rồi kết thúc lượt."

    def __init__(self, executable=None):
        self.executable = executable

    def cli(self):
        if self.executable:
            return self.executable
        path = shutil.which(self.binary)
        if not path:
            raise FileNotFoundError(f"Chưa cài {self.label}.")
        return [path]

    def output(self, *args):
        tree = ProcessTree(self.cli() + list(args), env=environment(), stdin=subprocess.DEVNULL,
                           stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        try:
            return tree.child.communicate(timeout=12)[0].decode("utf-8").strip()
        finally:
            tree.close()

    def probe(self):
        info = dict(installed=False, signed_in=None, version=None, models=[], efforts={"": []},
                    asks_permission=self.asks_permission)
        try:
            info.update(installed=True, version=self.output("--version"))
            self.discover(info)
        except (OSError, ValueError, KeyError, TypeError, subprocess.TimeoutExpired):
            pass
        return info


class RpcSession:
    def __init__(self, cmd, spec, emit, decide, env):
        self.spec, self.emit, self.decide = spec, emit, decide
        self.native_id = spec.native_id if spec else None
        self.lock = threading.RLock()
        self.closed = self.active = self.ready = self.interrupted = False
        self.serial = 0
        self.calls = {}
        self.pending = {}
        self.partial = {}
        self.outbox = SimpleQueue()
        self.tree = ProcessTree(cmd, cwd=spec.cwd if spec else None, env=env, stdin=subprocess.PIPE,
                                stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True,
                                encoding="utf-8", errors="replace")
        self.writer = threading.Thread(target=self._write, daemon=True)
        self.reader = threading.Thread(target=self._read, daemon=True)
        self.writer.start()
        self.reader.start()

    def call(self, method, params, callback=None):
        self.serial += 1
        self.calls[self.serial] = method, callback
        self.outbox.put(dict(id=self.serial, method=method, params=params))

    def notify(self, method, params):
        self.outbox.put(dict(method=method, params=params))

    def reply(self, rid, result):
        self.outbox.put(dict(id=rid, result=result))

    def _write(self):
        try:
            pipe = self.tree.child.stdin
            while (msg := self.outbox.get()) is not None:
                pipe.write(json.dumps({"jsonrpc": "2.0", **msg}, ensure_ascii=False) + "\n")
                pipe.flush()
        except (OSError, ValueError):
            self._lost()

    def _read(self):
        try:
            for line in self.tree.child.stdout:
                try:
                    msg = json.loads(line)
                except ValueError:
                    continue
                if not isinstance(msg, dict):
                    continue
                with self.lock:
                    if self.closed:
                        return
                    if "method" in msg:
                        if self.active and (not self.interrupted or "id" not in msg):
                            self.handle(msg["method"], msg.get("params", {}), msg.get("id"))
                        elif "id" in msg:
                            self.unsupported(msg["id"])
                    elif pair := self.calls.pop(msg.get("id"), None):
                        method, callback = pair
                        if "error" in msg:
                            self.failure(method, msg["error"])
                        elif callback:
                            callback(msg["result"])
        except (KeyError, TypeError, ValueError, AttributeError, OSError):
            pass  # Malformed frames must not expose credentials via exception messages.
        finally:
            self._lost()

    def unsupported(self, rid):
        self.outbox.put(dict(id=rid, error=dict(code=-32601, message="Studio không hỗ trợ thao tác này.")))

    def _lost(self):
        with self.lock:
            if self.active and not self.closed:
                self.end("failed", f"Mất kết nối với {self.label}. Hãy gửi lại.")

    def send(self, turn):
        with self.lock:
            if self.closed or self.active or self.tree.child.poll() is not None:
                raise RuntimeError("Phiên không sẵn sàng.")
            self.active = True
            self.interrupted = False
            self.turn = turn
            if self.ready:
                self.prompt()
            else:
                self.connect()

    def failure(self, method, error):
        if not self.active:
            return
        message = str(error.get("message", "")).lower()
        if method.endswith("/resume") and any(x in message for x in (
                "not found", "no rollout", "failed to read session", "does not exist", "unknown session")):
            self.end("failed", f"{self.label} không còn giữ hội thoại này. Gửi lại để bắt đầu phiên mới.",
                     session_lost=True)
        elif (error.get("code") == -32000 and "auth" in message) or any(
                x in message for x in ("not logged", "unauthorized", "sign in", "authentication required")):
            self.end("failed", f"Chưa đăng nhập. Chạy {self.login}.")
        else:
            if any(x in message for x in ("quota", "rate limit", "usage limit", "resource_exhausted")):
                self.event("notice", kind="rate_limit", resets_at=None)
            self.end("failed", f"{self.label} không thực hiện được yêu cầu. Hãy kiểm tra mô hình và gửi lại.")

    def event(self, kind, **data):
        if self.spec.mcp_token:
            data = json.loads(json.dumps(data).replace(self.spec.mcp_token, "[ẩn]"))
        self.emit(Event(kind, data))

    def text(self, key, value, final=False):
        if final:
            self.partial.pop(key, None)
        else:
            value = self.partial[key] = self.partial.get(key, "") + value
        self.event("text", message_id=key, text=value, final=final)

    def end(self, status, error=None, **extra):
        if not self.active:
            return
        for key, value in list(self.partial.items()):
            self.text(key, value, True)
        self.pending.clear()
        self.calls.clear()
        self.active = False
        if self.interrupted:
            status, extra = "stopped", {}
        elif error:
            extra.update(error=error, retryable=True)
        self.event("turn_end", status=status, **extra)

    def permission(self, action, title, detail, respond):
        verdict = self.decide(action)
        if verdict.decision == "ask":
            key = uuid4().hex
            remember = action.command if verdict.risk == "low" else ""
            self.pending[key] = respond, remember, None
            self.event("approval", request_id=key, title=title, detail=detail, reason=verdict.reason,
                       risk=verdict.risk, can_remember=bool(remember))
        else:
            reason = verdict.reason.replace("Edit hoặc Write", self.editor)
            respond(verdict.decision == "allow", reason)

    def answer(self, request_id, answer):
        with self.lock:
            respond, remember, questions = self.pending[request_id]
            if answer.keys() == {"allow"} and answer["allow"] is False:
                respond(False, "Người dùng từ chối.")
            elif questions and answer.keys() == {"answers"} and isinstance(answer["answers"], dict):
                values = answer["answers"]
                if set(values) != questions or not all(isinstance(v, str) for v in values.values()):
                    raise ValueError("Câu trả lời không hợp lệ.")
                respond(values, "")
            elif not questions and answer.keys() == {"allow"} and answer["allow"] is True:
                respond(True, "")
            elif remember and answer.keys() == {"allow", "always"} and (
                    answer["allow"] is True and answer["always"] is True):
                respond(True, "")
                answer = dict(answer, command=remember)
            else:
                raise ValueError("Câu trả lời không hợp lệ.")
            del self.pending[request_id]
            self.event("answered", request_id=request_id, **answer)

    def close(self):
        with self.lock:
            if self.closed:
                return
            self.closed = True
            self.outbox.put(None)
        self.tree.close()
        self.writer.join(timeout=3)
        self.reader.join(timeout=3)
        self.tree.child.stdin.close()
        self.tree.child.stdout.close()
