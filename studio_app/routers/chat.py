import asyncio
import json
import re
from pathlib import Path
from typing import Annotated, Literal
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict, Field

from ..engines.base import Effort
from ..guard import PREFIX

REPO = Path(__file__).resolve().parents[2]
MAX_UPLOAD = 4 * 1024**3
EXTENSIONS = set("mp4 mov webm mp3 wav m4a png jpg webp srt txt md pdf docx".split())
router = APIRouter(prefix=PREFIX)
Model = Annotated[str, Field(pattern=r"^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$")]
Mode = Literal["auto", "ask", "plan"]
EngineId = Literal["claude", "codex", "antigravity"]


class Create(BaseModel):
    model_config = ConfigDict(extra="forbid")
    engine: EngineId = "claude"
    confirm_limited_permissions: bool = Field(default=False, strict=True)
    model: Model | None = None
    effort: Effort | None = None
    mode: Mode = "auto"


class Patch(BaseModel):
    model_config = ConfigDict(extra="forbid")
    engine: EngineId = "claude"
    confirm_limited_permissions: bool = Field(default=False, strict=True)
    mode: Mode = "auto"
    model: Model | None = None
    effort: Effort | None = None
    title: str = Field(default="Trò chuyện mới", min_length=1, max_length=200)


class Message(BaseModel):
    model_config = ConfigDict(extra="forbid")
    client_id: str = Field(min_length=1, max_length=128)
    text: str = Field(max_length=200_000)
    attachments: list[str] = Field(default_factory=list, max_length=32)
    context: dict | None = None


def checked(request, cid):
    db = request.app.state.chat_store
    try:
        db.get(cid)
    except KeyError:
        raise HTTPException(404, "Không tìm thấy hội thoại.") from None
    return db


@router.get("/conversations")
def conversations(request: Request):
    return request.app.state.chat_store.conversations()


@router.get("/engines/{engine}")
def probe(request: Request, engine: EngineId):
    return request.app.state.chat_runner.engines[engine].probe()


def settings(request, body, current=None):
    fields = body.model_dump(exclude_unset=current is not None)
    confirmed = fields.pop("confirm_limited_permissions", False)
    current = current or {}
    name = fields.get("engine", current.get("engine"))
    engine = request.app.state.chat_runner.engines[name]
    if name != current.get("engine") and not engine.asks_permission and not confirmed:
        raise HTTPException(422, "Hãy xác nhận giới hạn kiểm soát quyền của trợ lý.")
    if name == "antigravity" and fields.get("mode", current.get("mode")) != "auto":
        raise HTTPException(422, "Antigravity chỉ hỗ trợ Tự làm.")
    return fields


@router.post("/conversations")
def create(request: Request, body: Create):
    return request.app.state.chat_store.create(**settings(request, body))


@router.patch("/conversations/{cid}")
def patch(cid: str, request: Request, body: Patch):
    runner = request.app.state.chat_runner
    with runner.lock:
        current = checked(request, cid).get(cid)
        try:
            return runner.configure(cid, settings(request, body, current))
        except RuntimeError as exc:
            raise HTTPException(409, str(exc)) from None


@router.delete("/conversations/{cid}")
def delete(cid: str, request: Request):
    checked(request, cid)
    if not request.app.state.chat_runner.delete(cid):
        raise HTTPException(409, "Hội thoại đang chạy.")
    return {"ok": True}


def upload_dir(cid):
    folder = REPO / "input/studio" / cid
    if folder.resolve() != folder:
        raise HTTPException(403, "Thư mục tệp không hợp lệ.")
    return folder


def attachment(cid, name):
    if not re.fullmatch(r"[0-9a-f]{32}-[\w.-]{1,100}", name) or name.split(".")[-1] not in EXTENSIONS:
        raise HTTPException(422, "Tên tệp không hợp lệ.")
    path = upload_dir(cid) / name
    if not path.is_file() or path.resolve() != path:
        raise HTTPException(422, "Không tìm thấy tệp.")
    return path


@router.post("/conversations/{cid}/messages", status_code=202)
def send(cid: str, request: Request, body: Message):
    checked(request, cid)
    if not body.text.strip() and not body.attachments:
        raise HTTPException(422, "Tin nhắn trống.")
    for name in body.attachments:
        attachment(cid, name)
    tid, fresh = request.app.state.chat_runner.submit(cid, body.model_dump())
    return {"turn_id": tid, "duplicate": not fresh}


@router.post("/conversations/{cid}/stop")
def stop(cid: str, request: Request):
    checked(request, cid)
    return {"stopped": request.app.state.chat_runner.stop(cid)}


@router.post("/conversations/{cid}/answers/{request_id}")
def answer(cid: str, request_id: str, request: Request, body: dict):
    checked(request, cid)
    try:
        request.app.state.chat_runner.answer(cid, request_id, body)
    except KeyError:
        raise HTTPException(409, "Yêu cầu đã hết hiệu lực.") from None
    except ValueError:
        raise HTTPException(422, "Câu trả lời không hợp lệ.") from None
    return {"ok": True}


async def stream(db, cid, after):
    previous = None
    heartbeat = 0
    while True:
        try:
            rows = db.snapshot(cid, after)
        except KeyError:
            return
        for row in rows:
            prefix = ""
            if row["seq"] is not None:
                after = row["seq"]
                prefix = f"id: {after}\n"
            elif row is previous:
                continue
            previous = row
            yield prefix + "data: " + json.dumps(row, ensure_ascii=False) + "\n\n"
        await asyncio.sleep(.05)
        heartbeat += 1
        if heartbeat == 300:
            yield ": ping\n\n"
            heartbeat = 0


@router.get("/conversations/{cid}/events")
async def events(cid: str, request: Request, after: int = Query(0, ge=0, le=2**63-1)):
    cursor = request.headers.get("last-event-id", "")
    if re.fullmatch("[0-9]{1,18}", cursor):
        after = max(after, int(cursor))
    return StreamingResponse(stream(checked(request, cid), cid, after), media_type="text/event-stream",
                             headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"})


@router.post("/uploads")
async def upload(request: Request, conv_id: str, filename: str):
    """Raw file body. Use the returned id in messages.attachments."""
    checked(request, conv_id)
    leaf = filename.replace("\\", "/").split("/")[-1]
    stem, dot, ext = leaf.rpartition(".")
    ext = ext.lower()
    if not dot or ext not in EXTENSIONS:
        raise HTTPException(415, "Loại tệp không hỗ trợ.")
    name = re.sub(r"[^\w.-]", "_", stem)[:80].strip(".") or "file"
    folder = upload_dir(conv_id)
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / f"{uuid4().hex}-{name}.{ext}"
    partial = target.with_suffix(".part")
    size = 0
    try:
        with partial.open("xb") as dest:
            async for chunk in request.stream():
                size += len(chunk)
                if size > MAX_UPLOAD:
                    raise HTTPException(413, "Tệp vượt quá 4 GB.")
                await asyncio.to_thread(dest.write, chunk)
        partial.rename(target)
    finally:
        partial.unlink(missing_ok=True)
    return {"id": target.name, "filename": f"{name}.{ext}", "size": size}
