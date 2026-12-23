"""One bidirectional stream-json process per active Claude conversation."""
import base64
import json
import logging
import os
from pathlib import Path
from queue import SimpleQueue
import shutil
import subprocess
import tempfile
import threading
from uuid import uuid4

from media_common.proc import ProcessTree

from ..events import Event
from ..policy import Action
from .base import EFFORTS, Decide, SessionSpec, UserTurn

LOG = logging.getLogger(__name__)
IMAGES = {".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp"}


# Verified on 2.1.354: "manual" mode alone still runs Read, Grep and `cat .env` without asking.
# An ask rule outranks every allow rule, so each call reaches the Studio policy. The deny rules
# also keep Grep from returning lines of a secret file found under an ordinary folder.
SETTINGS = {"permissions": {
    "ask": ["Bash", "PowerShell", "Read", "Glob", "Grep", "Edit", "Write", "NotebookEdit", "Skill"],
    "deny": [f"Read(**/{name})" for name in (
        ".env", ".env.*", "*.pem", "*.key", "credentials.json", ".git-credentials", ".ssh/**")]}}
DISCUSS = ("\nHội thoại đang ở chế độ Chỉ bàn: chỉ đọc, tra cứu và đề xuất ngay trong tin nhắn. "
           "Không ghi tệp, không chạy lệnh. Muốn làm thật thì mời người dùng đổi chế độ.")
# These reach other sessions, schedule work or leave the repo without a visible step in the chat.
UNAVAILABLE = ("CronCreate,CronDelete,CronList,RemoteTrigger,EnterWorktree,ExitWorktree,ListAgents,"
               "SendMessage,SendToProject,SendToProjectContext,SavePlugin,PushNotification,"
               "ScheduleWakeup,Monitor,Workflow,ReportFindings,EnterPlanMode")


def child_env():
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith(("ANTHROPIC", "CLAUDE"))}
    # Work left running after a turn would be invisible to the user. Long builds use MCP jobs.
    env["CLAUDE_CODE_DISABLE_BACKGROUND_TASKS"] = "1"
    return env


def command(spec, sid, config='{"mcpServers":{}}'):
    args = ["-p", "--input-format", "stream-json", "--output-format", "stream-json", "--verbose",
            "--include-partial-messages", "--permission-prompt-tool", "stdio",
            # The CLI's own plan mode insists on writing a plan file, which "Chỉ bàn" refuses.
            "--permission-mode", "manual", "--setting-sources", "project",
            "--settings", json.dumps(SETTINGS), "--disallowedTools", UNAVAILABLE,
            "--strict-mcp-config", "--mcp-config", config,
            "--append-system-prompt", spec.system_append + (DISCUSS if spec.mode == "plan" else ""),
            "--resume" if spec.native_id else "--session-id", sid]
    if spec.model:
        args.extend(["--model", spec.model])
    if spec.effort:
        args.extend(["--effort", spec.effort])
    return args


class ClaudeEngine:
    id = "claude"
    label = "Claude Code"
    asks_permission = True
    files = ("Đọc và tìm tệp bằng công cụ Read, Grep, Glob. Tạo và sửa tệp bằng Write, Edit, không sửa bằng mã "
             "Python trong lệnh. Mỗi lần chạy lệnh ngoài việc xem tệp, người dùng có thể phải duyệt, nên chỉ chạy khi thật cần.")
    question = ("Khi cần lựa chọn, dùng AskUserQuestion, mỗi phương án có mô tả ngắn. Không có công cụ đó thì "
                "dùng ask_user rồi kết thúc lượt.")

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
        info = dict(installed=False, version=None, signed_in=None, models=[], asks_permission=True,
                    efforts={"": list(EFFORTS)})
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


# tool: (kind, input field shown to the user, label)
TOOLS = {
    "Read": ("read", "file_path", "Đọc tệp"),
    "Glob": ("read", "pattern", "Tìm tệp"),
    "Grep": ("read", "pattern", "Tìm trong tệp"),
    "Skill": ("read", "skill", "Dùng kỹ năng"),
    "Write": ("write", "file_path", "Ghi tệp"),
    "Edit": ("write", "file_path", "Sửa tệp"),
    "NotebookEdit": ("write", "notebook_path", "Sửa sổ tay"),
    "Bash": ("command", "command", "Chạy lệnh"),
    "PowerShell": ("command", "command", "Chạy lệnh PowerShell"),
    "WebSearch": ("web", "query", "Tra web"),
    "WebFetch": ("web", "url", "Đọc trang web"),
    "AskUserQuestion": ("other", "", "Hỏi bạn"),
    "ToolSearch": ("other", "query", "Chuẩn bị công cụ"),
    "Task": ("other", "description", "Giao việc phụ"),
}
STUDIO = "mcp__studio__"
TOOLS |= {STUDIO + name: ("mcp", field, label) for name, field, label in (
    ("video_list", "", "Tìm video"), ("video_open", "slug", "Mở video"),
    ("video_check", "slug", "Kiểm tra video"), ("video_build", "slug", "Dựng video"),
    ("job_status", "", "Xem tiến độ"), ("voice_search", "query", "Tìm giọng"),
    ("voice_check", "voice", "Soát lời đọc"), ("voice_speak", "text", "Tạo giọng"),
    ("show", "title", "Đưa lên màn hình"), ("ask_user", "question", "Hỏi bạn"))}


def action_for(tool, inputs):
    if tool.startswith("mcp__"):
        return Action("mcp", tool=tool.removeprefix(STUDIO))
    kind, _, _ = TOOLS.get(tool, ("other", "", ""))
    if kind == "command":
        return Action(kind, command=inputs.get("command", ""), tool=tool)
    path = inputs.get("file_path") or inputs.get("notebook_path") or inputs.get("path")
    # Glob, Grep and Skill work from the project folder when no path is given.
    paths = (path,) if path else (".",) if kind == "read" and tool != "Read" else ()
    return Action(kind, paths, tool=tool)


def describe(tool, inputs):
    """Plain label and the one detail that matters. Consent always shows the whole input."""
    _, field, label = TOOLS.get(tool, ("", "", tool.removeprefix(STUDIO)))
    detail = inputs.get(field) if field else None
    return label, str(detail) if detail else json.dumps(inputs, ensure_ascii=False)


class ClaudeSession:
    def __init__(self, cli, spec, emit, decide):
        self.native_id = spec.native_id or str(uuid4())
        self.emit = emit
        self.decide = decide
        self.lock = threading.RLock()
        self.pending = {}
        self.active = False
        self.interrupted = False
        self.closed = False
        # --mcp-config accepts a path. Never put a live bearer credential in a process listing.
        self.config = tempfile.TemporaryDirectory(prefix="studio-mcp-")
        file = Path(self.config.name) / "credentials.json"
        servers = {}
        if spec.mcp_url and spec.mcp_token:
            servers["studio"] = {"type": "http", "url": spec.mcp_url,
                                 "headers": {"Authorization": f"Bearer {spec.mcp_token}"}}
        file.write_text(json.dumps({"mcpServers": servers}), encoding="utf-8")
        self.tree = ProcessTree(cli + command(spec, self.native_id, str(file)), cwd=spec.cwd, env=child_env(),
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
            self.interrupted = False
            self.partial = ""
            self.message_id = uuid4().hex
            self.has_text = False
            self._write(message)

    def interrupt(self):
        with self.lock:
            if self.active:
                self.interrupted = True
                self.pending.clear()
                self._write({"type": "control_request", "request_id": str(uuid4()),
                             "request": {"subtype": "interrupt"}})

    def answer(self, request_id, answer):
        with self.lock:
            tool, inputs, remember = self.pending[request_id]
            question = tool == "AskUserQuestion"
            if question and answer.keys() == {"answers"} and isinstance(answer["answers"], dict):
                answers = answer["answers"]
                keys = {item["question"] for item in inputs["questions"]}
                if answers.keys() != keys or not all(isinstance(v, str) for v in answers.values()):
                    raise ValueError("Câu trả lời không hợp lệ.")
                self._respond(request_id, updatedInput={**inputs, "answers": answers})
            elif answer.keys() == {"allow"} and answer["allow"] is False:
                self._respond(request_id, message="Người dùng từ chối.")
            elif not question and answer.keys() == {"allow"} and answer["allow"] is True:
                self._respond(request_id, updatedInput=inputs)
            elif remember and answer == {"allow": True, "always": True} and answer["always"] is True:
                self._respond(request_id, updatedInput=inputs)
                answer = {**answer, "command": remember}
            else:
                raise ValueError("Câu trả lời không hợp lệ.")
            del self.pending[request_id]
            self.emit(Event("answered", {"request_id": request_id, **answer}))

    def _respond(self, request_id, **response):
        response["behavior"] = "allow" if "updatedInput" in response else "deny"
        self._write({"type": "control_response", "response": {"subtype": "success",
                     "request_id": request_id, "response": response}})

    def _permission(self, msg):
        req = msg["request"]
        rid = msg["request_id"]
        if req["subtype"] != "can_use_tool":
            self._write({"type": "control_response", "response": {"subtype": "error",
                         "request_id": rid, "error": "Unsupported control request"}})
            return
        tool, inputs = req["tool_name"], req["input"]
        if tool == "AskUserQuestion":
            self.pending[rid] = tool, inputs, None
            self.emit(Event("question", {"request_id": rid, "questions": inputs["questions"]}))
            return
        action = action_for(tool, inputs)
        verdict = self.decide(action)
        # Policy answers are not user answers. A refusal reaches the chat as a failed step.
        if verdict.decision == "allow":
            self._respond(rid, updatedInput=inputs)
        elif verdict.decision == "deny":
            self._respond(rid, message=verdict.reason)
        else:
            # Only exact low-risk commands can be remembered by the policy.
            remember = action.command if verdict.risk == "low" else None
            self.pending[rid] = tool, inputs, remember
            label, detail = describe(tool, inputs)
            if action.kind != "command":
                detail = json.dumps(inputs, ensure_ascii=False)
            self.emit(Event("approval", {"request_id": rid, "title": label, "detail": detail,
                      "reason": verdict.reason, "risk": verdict.risk, "can_remember": bool(remember)}))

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
                label, detail = describe(block["name"], block["input"])
                self.emit(Event("tool_start", {"tool_id": block["id"], "label": label, "detail": detail[:2000]}))
            elif block["type"] == "tool_result":
                content = block.get("content") or ""
                if isinstance(content, list):  # MCP results and pictures come as blocks
                    content = "\n".join(part["text"] for part in content if part.get("type") == "text")
                self.emit(Event("tool_end", {"tool_id": block["tool_use_id"],
                          "ok": not block.get("is_error"), "summary": str(content)[:500]}))

    def _end(self, status, error=None, **extra):
        if self.partial:
            self._text(self.partial, True)
        self.pending.clear()
        self.active = False
        data = {"status": status, **extra}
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
            if msg.get("is_error") and self.interrupted:
                self._end("stopped")
            elif msg.get("startup_failure_reason") == "resume_target_not_found":
                self._end("failed", "Claude không còn giữ hội thoại này. Gửi lại để bắt đầu phiên mới.",
                          session_lost=True)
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
        self.config.cleanup()
        self.writer.join(timeout=3)
        self.reader.join(timeout=3)
        self.tree.child.stdout.close()
        self.tree.child.stdin.close()
