"""Codex app-server v2, one stdio connection per conversation."""
import json
from pathlib import Path
import re
import threading
from uuid import uuid4

from ..policy import Action
from .claude import STUDIO, describe
from .rpc import LocalEngine, RpcSession, blocks, environment

INIT = dict(clientInfo=dict(name="studio", version="1"), capabilities=dict(experimentalApi=True))
TOKEN_VAR = "STUDIO_MCP_TOKEN"


class CodexEngine(LocalEngine):
    id = binary = "codex"
    label = "Codex"
    question = ("Khi cần lựa chọn, dùng request_user_input. Nếu không có, dùng công cụ MCP ask_user "
                "rồi kết thúc lượt.")
    files = ("Tạo và sửa tệp bằng apply_patch. Không dùng mã Python trong lệnh để sửa tệp. "
             "Không đọc khóa, tệp .env hay dữ liệu đăng nhập. Chỉ chạy lệnh khi cần.")

    def command(self):
        return self.cli() + ["app-server", "-c", "mcp_servers={}"]

    def discover(self, info):
        done = threading.Event()
        rpc = RpcSession(self.command(), None, None, None, environment())

        def models(result):
            info["models"].extend(m["id"] for m in result["data"] if not m.get("hidden"))
            if result.get("nextCursor"):
                rpc.call("model/list", {"cursor": result["nextCursor"]}, models)
            else:
                done.set()

        def account(result):
            info["signed_in"] = bool(result.get("account")) and result["account"].get("type") != "apiKey"
            if info["signed_in"]:
                rpc.call("model/list", {}, models)
            else:
                done.set()

        def initialized(_):
            rpc.notify("initialized", {})
            rpc.call("account/read", {"refreshToken": False}, account)

        try:
            rpc.call("initialize", INIT, initialized)
            done.wait(15)
        finally:
            rpc.close()

    def open(self, spec, emit, decide):
        env = environment()
        if spec.mcp_token:
            env[TOKEN_VAR] = spec.mcp_token
        return CodexSession(self.command(), spec, emit, decide, env)


def changed_files(item):
    paths = []
    kind = "write"
    for change in item.get("changes", []):
        paths.append(change["path"])
        op = change["kind"]
        if op["type"] == "delete" or op.get("move_path") or op.get("movePath"):
            kind = "delete"
            if target := op.get("move_path") or op.get("movePath"):
                paths.append(target)
    return Action(kind, tuple(paths), tool="apply_patch")


def shell_command(params, cwd):
    """Unwrap only an exact single command mirrored by the CLI, never a parsed subcommand."""
    command = params.get("command") or ""
    actions = params.get("commandActions") or []
    if len(actions) == 1:
        prefix = r'"[^"]*\\(?:pwsh|powershell)\.exe" -Command '
        match = re.fullmatch(prefix + "'([^']+)'", command, re.I)
        if match and match[1] == actions[0].get("command"):
            command = match[1]
    if command and Path(params.get("cwd") or cwd) != cwd:
        command = f"cd {params['cwd']}\n{command}"
    return command


def tool_info(item):
    kind = item["type"]
    if kind == "commandExecution":
        return "Chạy lệnh", item.get("command", "")
    if kind == "fileChange":
        return "Sửa tệp", json.dumps(item.get("changes", []), ensure_ascii=False)
    if kind == "imageView":
        return "Xem ảnh", item["path"]
    if kind == "webSearch":
        return "Tra web", item.get("query") or ""
    if kind == "mcpToolCall":
        name = (STUDIO if item["server"] == "studio" else "") + item["tool"]
        return describe(name, item.get("arguments") or {})
    return None


class CodexSession(RpcSession):
    label = "Codex"
    login = "codex login"
    editor = "apply_patch"
    turn_id = None

    def connect(self):
        self.call("initialize", INIT, self._initialized)

    def _initialized(self, _):
        self.notify("initialized", {})
        self.call("account/read", dict(refreshToken=False), self._start)

    def _start(self, result):
        if not result.get("account") or result["account"].get("type") == "apiKey":
            self.end("failed", "Chưa đăng nhập. Chạy codex login.")
            return
        spec = self.spec
        servers = {}
        if spec.mcp_url and spec.mcp_token:
            servers["studio"] = dict(url=spec.mcp_url, bearer_token_env_var=TOKEN_VAR)
        # workspace-write/on-request lets the CLI edit the repo without a Studio decision.
        config = dict(mcp_servers=servers, shell_environment_policy=dict(exclude=[TOKEN_VAR]),
                      features=dict(multi_agent=False, image_generation=False, default_mode_request_user_input=True))
        params = dict(cwd=str(spec.cwd), config=config, approvalPolicy="untrusted", approvalsReviewer="user",
                      sandbox="read-only", developerInstructions=spec.system_append)
        if spec.model:
            params["model"] = spec.model
        if self.native_id:
            params["threadId"] = self.native_id
        self.call("thread/resume" if self.native_id else "thread/start", params, self._opened)

    def _opened(self, result):
        if result.get("approvalPolicy") != "untrusted" or result.get("sandbox", {}).get("type") != "readOnly":
            self.end("failed", "Codex không áp dụng được giới hạn quyền của Studio.")
            return
        self.native_id = result["thread"]["id"]
        self.ready = True
        self.prompt()

    def prompt(self):
        self.items = {}
        self.reasons = {}
        self.mcp_approvals = []
        self.turn_id = None
        params = dict(threadId=self.native_id, input=blocks(self.turn))
        if self.spec.model:
            params["model"] = self.spec.model
        if self.spec.effort:
            params["effort"] = self.spec.effort
        self.call("turn/start", params, self._started)

    def _started(self, result):
        self.turn_id = result["turn"]["id"]
        if self.interrupted:
            self.call("turn/interrupt", dict(threadId=self.native_id, turnId=self.turn_id))

    def consume_mcp_approval(self, name, inputs):
        with self.lock:
            entry = name, inputs
            if not self.active or self.interrupted or entry not in self.mcp_approvals:
                return False
            self.mcp_approvals.remove(entry)
            return True

    def interrupt(self):
        with self.lock:
            if not self.active:
                return
            self.interrupted = True
            self.pending.clear()
            if not self.ready:
                self.end("stopped")
            elif self.turn_id:
                self.call("turn/interrupt", dict(threadId=self.native_id, turnId=self.turn_id))

    def _request(self, method, params, rid):
        item = self.items.get(params.get("itemId"), {})
        mcp = method == "mcpServer/elicitation/request"
        if method == "item/commandExecution/requestApproval":
            command = shell_command(params, self.spec.cwd)
            if not command or params.get("kind", "command") != "command" or params.get("additionalPermissions"):
                self.reply(rid, dict(decision="decline"))
                return
            action = Action("command", command=command, tool="exec_command")
            title, detail = "Chạy lệnh", command
        elif method == "item/fileChange/requestApproval":
            if not item.get("changes") or params.get("grantRoot"):
                self.reply(rid, dict(decision="decline"))
                return
            action = changed_files(item)
            title, detail = tool_info(item)
        elif mcp:
            meta = params.get("_meta") or {}
            if meta.get("codex_approval_kind") != "mcp_tool_call" or params.get("serverName") != "studio":
                self.reply(rid, dict(action="decline"))
                return
            action = Action("mcp", tool=meta["tool_name"])
            title, _ = describe(STUDIO + action.tool, meta.get("tool_params") or {})
            detail = json.dumps(meta.get("tool_params"), ensure_ascii=False)
        elif method == "item/tool/requestUserInput":
            questions = params["questions"]
            key = uuid4().hex

            def answer(values, _):
                self.reply(rid, dict(answers={q["id"]: dict(answers=[values[q["question"]]])
                                              for q in questions} if values else {}))

            self.pending[key] = answer, "", {q["question"] for q in questions}
            self.event("question", request_id=key, questions=[
                dict(question=q["question"], options=q.get("options") or []) for q in questions])
            return
        else:
            self.unsupported(rid)
            return

        def respond(allow, reason):
            # Approval responses have no reason field. Give policy guidance in the same turn.
            if not allow and reason and self.turn_id:
                self.reasons[params.get("itemId")] = reason
                self.call("turn/steer", dict(threadId=self.native_id, expectedTurnId=self.turn_id,
                          input=[dict(type="text", text="Studio từ chối. " + reason)]))
            decision = "accept" if allow else "decline"
            if mcp and allow and self.spec.mode == "ask":
                self.mcp_approvals.append((action.tool, meta.get("tool_params") or {}))
            self.reply(rid, dict(action=decision, content={} if allow else None) if mcp else
                       dict(decision=decision))

        self.permission(action, title, detail, respond)

    def handle(self, method, params, rid):
        if rid is not None:
            self._request(method, params, rid)
        elif method == "item/agentMessage/delta":
            self.text(params["itemId"], params["delta"])
        elif method in ("item/started", "item/completed"):
            item = params["item"]
            key = item["id"]
            if method == "item/started":
                if info := tool_info(item):
                    self.items[key] = item
                    self.event("tool_start", tool_id=key, label=info[0], detail=info[1][:2000])
            elif item["type"] == "agentMessage":
                self.text(key, item["text"], True)
            elif self.items.pop(key, None):
                self.event("tool_end", tool_id=key, ok=item.get("status", "completed") == "completed",
                           summary=self.reasons.pop(key, ""))
        elif method == "turn/completed":
            turn = params["turn"]
            if turn["status"] == "failed":
                self.failure(method, turn.get("error") or {})
            else:
                self.end("done" if turn["status"] == "completed" else "stopped")
