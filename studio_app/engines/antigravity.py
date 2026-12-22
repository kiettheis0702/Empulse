"""Antigravity ACP. In 1.6.1 even 'default' can write without request_permission."""
import json
from uuid import uuid4

from ..policy import Action
from .claude import STUDIO, describe
from .rpc import LocalEngine, RpcSession, blocks, environment


class AntigravityEngine(LocalEngine):
    id = "antigravity"
    binary = "agy"
    label = "Antigravity"
    files = ("Đọc bằng read_file, ghi bằng write_file. Chỉ sửa trong thư mục dự án video đang làm. "
             "Không đọc khóa, tệp .env hay dữ liệu đăng nhập. Chỉ chạy lệnh khi cần.")

    def discover(self, info):
        status = json.loads(self.output("usage", "--json"))
        if status.get("status") == "SUCCESS":
            info["signed_in"] = True
        elif any(x in str(status).lower() for x in ("login", "sign in", "unauthenticated", "not logged")):
            info["signed_in"] = False
        info["models"] = [line.split("\t")[0] for line in self.output("models").splitlines() if "\t" in line]

    def open(self, spec, emit, decide):
        return AntigravitySession(self.cli() + ["acp", "--disable-telemetry"], spec, emit, decide, environment())


def tool_info(tool):
    name = tool.get("name", "")
    args = tool.get("rawInput") or tool.get("args") or {}
    kind = tool.get("kind")
    title = tool.get("title") or name
    path = args.get("Path") or args.get("TargetFile") or args.get("AbsolutePath")
    paths = (path,) if path else tuple(loc["path"] for loc in tool.get("locations", []))
    if name == "call_mcp_tool" and args.get("ServerName") == "studio":
        action = Action("mcp", tool=args["ToolName"])
        title, _ = describe(STUDIO + action.tool, args.get("Arguments") or {})
    elif name == "run_command" and args.get("CommandLine"):
        command = args["CommandLine"]
        if args.get("Cwd"):
            command = f"cd {args['Cwd']}\n{command}"
        return Action("command", command=command, tool=name), "Chạy lệnh", command
    elif kind in ("edit", "delete", "read"):
        action = Action("write" if kind == "edit" else kind, paths, tool=name)
        title = {"edit": "Sửa tệp", "delete": "Xóa tệp", "read": "Đọc tệp"}[kind]
    else:
        action = Action("other", paths, tool=name)
    return action, title, json.dumps(args, ensure_ascii=False)


class AntigravitySession(RpcSession):
    label = "Antigravity"
    login = "agy login"
    editor = "write_file"
    feedback = ""

    def connect(self):
        self.call("initialize", dict(protocolVersion=1, clientCapabilities={}), self._initialized)

    def _initialized(self, result):
        servers = []
        if self.spec.mcp_url and self.spec.mcp_token:
            servers.append(dict(name="studio", type="http", url=self.spec.mcp_url,
                                headers=[dict(name="Authorization", value="Bearer " + self.spec.mcp_token)]))
        params = dict(cwd=str(self.spec.cwd), mcpServers=servers)
        if self.native_id:
            params["sessionId"] = self.native_id
        self.call("session/resume" if self.native_id else "session/new", params, self._opened)

    def _opened(self, result):
        self.native_id = result["sessionId"]
        self.call("session/set_mode", dict(sessionId=self.native_id, modeId="default"), self._mode)

    def _mode(self, _):
        if self.spec.model:
            self.call("session/set_model", dict(sessionId=self.native_id, modelId=self.spec.model), self._ready)
        else:
            self._ready(None)

    def _ready(self, _):
        self.ready = True
        self.prompt()

    def prompt(self):
        self.message = uuid4().hex
        self.tools = set()
        self.reasons = {}
        # ACP has no developerInstructions. Keep the Studio guidance distinct from user content.
        prefix = self.spec.system_append + self.feedback + "\nTin nhắn của người dùng:\n"
        self.feedback = ""
        self.call("session/prompt", dict(sessionId=self.native_id,
                  prompt=blocks(self.turn, acp=True, prefix=prefix)), self._result)

    def _result(self, result):
        reason = result["stopReason"]
        if reason in ("end_turn", "cancelled"):
            self.end("done" if reason == "end_turn" else "stopped")
        else:
            self.end("failed", "Antigravity đã ngắt câu trả lời. Hãy gửi lại.")

    def interrupt(self):
        with self.lock:
            if not self.active:
                return
            self.interrupted = True
            self.pending.clear()
            if self.ready:
                self.notify("session/cancel", dict(sessionId=self.native_id))
            else:
                self.end("stopped")

    def _permission(self, rid, params):
        options = {o["kind"]: o["optionId"] for o in params["options"]}

        def respond(allow, reason):
            option = options.get("allow_once" if allow else "reject_once")
            outcome = dict(outcome="selected", optionId=option) if option else dict(outcome="cancelled")
            # ACP only defines option IDs. Keep a fallback for clients ignoring _meta.
            if not allow:
                self.feedback += "\nStudio từ chối. " + reason
                self.reasons[params["toolCall"]["toolCallId"]] = reason
                outcome["_meta"] = {"reason": reason}
            self.reply(rid, dict(outcome=outcome))

        self.permission(*tool_info(params["toolCall"]), respond)

    def handle(self, method, params, rid):
        if method == "session/request_permission":
            self._permission(rid, params)
        elif rid is not None:
            self.unsupported(rid)
        elif method == "session/update":
            update = params["update"]
            kind = update["sessionUpdate"]
            if kind == "agent_message_chunk" and update["content"]["type"] == "text":
                self.text(update.get("messageId") or self.message, update["content"]["text"])
            elif kind in ("tool_call", "tool_call_update"):
                key = update["toolCallId"]
                if key not in self.tools:
                    self.tools.add(key)
                    _, title, detail = tool_info(update)
                    self.event("tool_start", tool_id=key, label=title, detail=detail[:2000])
                if update.get("status") in ("completed", "failed"):
                    self.event("tool_end", tool_id=key, ok=update["status"] == "completed",
                               summary=self.reasons.pop(key, ""))
