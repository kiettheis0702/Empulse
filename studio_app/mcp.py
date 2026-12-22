"""Stateless JSON responses for the Streamable HTTP MCP transport."""
import json
import secrets
from time import monotonic, sleep
from typing import Annotated
from uuid import uuid4

from fastapi import APIRouter, Request, Response
from fastapi.responses import JSONResponse
from pydantic import ConfigDict, Field, ValidationError, create_model
from starlette.concurrency import run_in_threadpool

from voice_studio import bank
from voice_studio.library.api import voices
from voice_studio.library.voices import search_key
from voice_studio.runtime.kind_speak import SpeakRequest

from .events import Event
from .policy import Action, judge

router = APIRouter()
String = Annotated[str, Field(min_length=1)]
Seconds = Annotated[float, Field(ge=0)]
CHAT_ONLY = {"show", "ask_user"}
TOOLS = {}


def tool(name, description, **fields):
    schema = create_model(name, __config__=ConfigDict(extra="forbid", strict=True, allow_inf_nan=False),
                          **{k: v if isinstance(v, tuple) else (v, ...) for k, v in fields.items()})
    TOOLS[name] = (schema, dict(name=name, description=description, inputSchema=schema.model_json_schema()))


tool("video_list", "Liệt kê dự án video.")
tool("video_open", "Mở dự án cho hội thoại này. Khi đang bận chỉ được đọc.", slug=String)
tool("video_check", "Kiểm tra kế hoạch chi phí và bố cục cảnh đã dựng.", slug=String)
tool("video_build", "Xếp hàng dựng, trả job_id. Gọi xong thì kết thúc lượt, Studio sẽ báo khi dựng xong hoặc hỏng. "
     "Máy chủ hỏi riêng nếu phát sinh phí.",
     slug=String, preview=bool, scenes=(list[String], []))
tool("job_status", "Xem tiến độ dựng hoặc đọc, chờ tối đa 45 giây.",
     job_id=String, wait_sec=(Annotated[int, Field(ge=0, le=45)], 0))
tool("voice_search", "Tìm giọng theo tên, mã hoặc bí danh và xem quyền dùng.",
     query=str, status=(str, ""))
tool("voice_check", "Soát lời đọc, điền đúng một trong text hoặc project (mã dự án).",
     voice=String, text=(String, None), project=(String, None))
tool("voice_speak", "Xếp hàng tạo giọng cục bộ, trả job_id.", voice=String, text=String)
tool("show", "Hiện ảnh, video, âm thanh hoặc kịch bản trong repo.",
     path=String, title=String, at_sec=(Seconds, None))
tool("ask_user", "Đưa lựa chọn cho người dùng rồi kết thúc lượt.",
     question=String, options=Annotated[list[String], Field(min_length=1)])


def external_token(root):
    path = root / "mcp-token"
    if not path.exists():
        path.write_text(secrets.token_urlsafe(32), encoding="ascii")
    token = path.read_text(encoding="ascii").strip()
    if not token:
        raise ValueError("Thiếu mã xác thực MCP.")
    return token


def status(state, job_id, wait_sec):
    deadline = monotonic() + wait_sec
    while True:
        try:
            job = state.chat_runner.lane.get(job_id)
        except KeyError:
            job = state.jobs.get(job_id)
            if not job:
                raise KeyError(job_id) from None
        if job["state"] not in ("running", "queued") or monotonic() >= deadline:
            return job
        sleep(.2)


def call(state, cid, name, args):
    runner = state.chat_runner
    db, projects = runner.store, runner.projects
    conv = db.get(cid) if cid else {}
    if name == "video_list":
        return projects.list()
    if name == "video_open":
        return runner.open_project(cid, **args)
    if name == "video_build":
        return runner.lane.submit(conv_id=cid, **args)
    if name == "video_check":
        if runner.busy(args["slug"], cid) or runner.lane.active(args["slug"]):
            raise ValueError("Dự án đang bận.")
        return runner.lane.check(**args)
    if name == "job_status":
        return status(state, **args)
    if name == "voice_search":
        q = search_key(args["query"])
        return [v for v in voices(args["status"] == "retired")["voices"]
                if (not args["status"] or v["status"] == args["status"])
                and q in search_key(v["voice_id"] + " " + v["search_key"])]
    if name == "voice_check":
        if bool(args.get("text")) == bool(args.get("project")):
            raise ValueError("Chọn lời đọc hoặc dự án.")
        text = args.get("text") or "\n".join(str(s["narration"] or "")
                                             for s in projects.detail(args["project"])["scenes"])
        req = SpeakRequest(kind="speak", client_request_id=uuid4().hex, voice=args["voice"], text=text)
        return dict(warnings=bank.lint_script(req.voice, req.text))
    if name == "voice_speak":
        req = SpeakRequest(kind="speak", client_request_id=uuid4().hex, **args)
        return state.jobs.enqueue(req.model_dump(exclude_none=True))
    if name == "show":
        artifact = projects.artifact(conv["project_slug"] or cid, **args)
        db.append(cid, None, Event("artifact", artifact))
        return artifact
    if name == "ask_user":
        question = dict(question=args["question"], options=[dict(label=x) for x in args["options"]])
        db.append(cid, None, Event("question", dict(request_id=uuid4().hex, questions=[question], next_message=True)))
        return "Đã hỏi, hãy kết thúc lượt. Câu trả lời sẽ đến trong tin nhắn kế tiếp."


def dispatch(state, cid, method, params):
    if method == "initialize":
        version = params.get("protocolVersion")
        if version not in ("2025-03-26", "2025-06-18", "2025-11-25"):
            version = "2025-11-25"
        return dict(protocolVersion=version, capabilities={"tools": {}}, serverInfo=dict(name="studio", version="1"))
    if method == "ping":
        return {}
    tools = {k: v for k, v in TOOLS.items() if cid or k not in CHAT_ONLY}
    if method == "tools/list":
        return dict(tools=[info for _, info in tools.values()])
    if method != "tools/call":
        raise NotImplementedError
    name = params.get("name")
    if not isinstance(name, str) or name not in tools:
        raise ValueError("Công cụ không hợp lệ.")
    inputs = params.get("arguments", {})
    args = tools[name][0].model_validate(inputs).model_dump(exclude_none=True)
    if cid:
        runner = state.chat_runner
        conv = runner.store.get(cid)
        verdict = judge(Action("mcp", tool=name), mode=conv["mode"], repo=runner.repo,
                        voice_root=runner.store.root.parent.parent)
        if verdict.decision == "deny":
            raise ValueError(verdict.reason)
        # A saved app-server allow rule must not bypass Hỏi trước.
        if verdict.decision == "ask" and conv["engine"] == "codex":
            with runner.lock:
                chat = runner.chats.get(cid)
                if not chat or not chat.session or not chat.session.consume_mcp_approval(name, inputs):
                    raise ValueError(verdict.reason)
    result = call(state, cid, name, args)
    text = result if isinstance(result, str) else json.dumps(result, ensure_ascii=False)
    return dict(content=[dict(type="text", text=text)])


@router.post("/mcp")
async def mcp(request: Request):
    state = request.app.state
    auth = request.headers.getlist("authorization")
    if len(auth) != 1 or not auth[0].startswith("Bearer "):
        return Response(status_code=401)
    token = auth[0][7:].encode()
    cid = None
    if not secrets.compare_digest(token, state.mcp_token.encode()):
        cid = next((c for c, t in state.chat_runner.tokens.copy().items()
                    if secrets.compare_digest(token, t.encode())), None)
        if not cid:
            return Response(status_code=401)

    rid = None

    def error(code, message):
        return JSONResponse(dict(jsonrpc="2.0", id=rid, error=dict(code=code, message=message)))

    try:
        msg = await request.json()
    except ValueError:
        return error(-32700, "JSON không hợp lệ.")
    if (not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0" or not isinstance(msg.get("method"), str)
            or "id" in msg and type(msg["id"]) not in (int, str)):
        return error(-32600, "Yêu cầu không hợp lệ.")
    if "id" not in msg:
        return Response(status_code=202)
    rid = msg["id"]
    params = msg.get("params", {})
    if not isinstance(params, dict):
        return error(-32602, "Tham số không hợp lệ.")
    try:
        result = await run_in_threadpool(dispatch, state, cid, msg["method"], params)
        return dict(jsonrpc="2.0", id=rid, result=result)
    except NotImplementedError:
        return error(-32601, "Phương thức không hỗ trợ.")
    except (KeyError, ValidationError):
        return error(-32602, "Tham số hoặc mã không hợp lệ.")
    except ValueError as exc:
        return error(-32602, str(exc))
    except Exception:
        return error(-32603, "Không chạy được công cụ.")
