"""Only server-resolved sources and library handles cross into the render worker."""
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from .library import HEADERS

router = APIRouter(prefix="/v1/edit/shorts")


class Start(BaseModel):
    source: str
    topic: str = Field("", max_length=500)
    length: Literal[15, 30, 60] = 30
    count: Literal[3, 5, 8] = 5


def video(state, ref):
    src = state.sources.get(ref)
    if src["kind"] != "video" or src["missing"]:
        raise HTTPException(422, "Hãy chọn tệp video.")
    return src, str(state.sources.resolve(ref))


@router.post("")
def start(request: Request, body: Start):
    state = request.app.state
    src, path = video(state, body.source)
    session = "shorts-" + uuid4().hex[:16]
    args = dict(session=session, path=path, width=src["width"], height=src["height"], **body.model_dump())
    return state.work_lane.submit("shorts-ingest", args, owner="shorts:" + session, cost="gpu",
                                  title="Tìm đoạn hay", key="shorts-ingest:" + body.source)


class Comparison(BaseModel):
    key: str
    left: str
    right: str
    audio: Literal["left", "right"]


@router.post("/compare")
def compare(request: Request, body: Comparison):
    state = request.app.state
    items = state.video_library.listing([])["items"]
    versions = {v["id"] for item in items if item["key"] == body.key for v in item["versions"]}
    if not {body.left, body.right} <= versions:
        raise HTTPException(404, "Không tìm thấy phiên bản.")
    args = dict(key=body.key, left=str(state.sources.resolve("video:" + body.left)),
                right=str(state.sources.resolve("video:" + body.right)), audio=body.audio)
    owner = "compare:" + body.key
    return state.work_lane.submit("compare", args, owner=owner, title="Lưu thành video", cost="heavy", key=owner)


@router.get("/{session}")
def read(request: Request, session: str, base: str | None = None):
    return request.app.state.worker.call("shorts.read", session=session, base=base)


@router.get("/{session}/proxy")
def proxy(request: Request, session: str):
    projects = request.app.state.sources.projects
    try:
        path = projects.path("work", "shorts", session, "proxy.mp4")
        if path.is_file() and path.parent.parent == projects.repo / "work/shorts":
            return FileResponse(path, headers=HEADERS)
    except (ValueError, OSError):
        pass
    raise HTTPException(404, "Không còn bản xem thử.")


@router.get("/{session}/focus")
def focus(request: Request, session: str, start: float, end: float):
    if not 0 <= start < end:
        raise HTTPException(422, "Khoảng cắt không hợp lệ.")
    return {"focus": request.app.state.worker.call("shorts.focus", session=session, start=start, end=end)}


class Revision(BaseModel):
    base: str


class Clip(BaseModel):
    id: str
    title: str = Field(max_length=500)
    start: float = Field(ge=0, allow_inf_nan=False)
    end: float = Field(gt=0, allow_inf_nan=False)
    focus_x: float = Field(ge=0, le=1)
    framing_mode: Literal["auto_focus", "manual_focus", "keep_board_blur", "split_board"]
    caption_style: str = Field(pattern=r"^[a-zA-Z0-9_-]{1,64}$")
    lut: str = Field(pattern=r"^[a-zA-Z0-9_-]{1,64}$")
    selected: bool


class Edits(Revision):
    patches: list[Clip] = Field(min_length=1, max_length=256)


class Search(Revision):
    topic: str = Field(max_length=500)


class Add(Revision):
    start: float
    end: float


class Replace(Revision):
    source: str


def change(request, session, action, body, **extra):
    return request.app.state.worker.call("shorts.change", session=session, action=action, **body.model_dump(), **extra)


@router.patch("/{session}")
def edit(request: Request, session: str, body: Edits):
    return change(request, session, "edit", body)


@router.post("/{session}/search")
def search(request: Request, session: str, body: Search):
    return change(request, session, "search", body)


@router.post("/{session}/add")
def add(request: Request, session: str, body: Add):
    return change(request, session, "add", body)


@router.post("/{session}/replace")
def replace(request: Request, session: str, body: Replace):
    _, path = video(request.app.state, body.source)
    return change(request, session, "replace", body, path=path)


class Selection(Revision):
    ids: list[str] = Field(min_length=1, max_length=256)


@router.post("/{session}/export")
def export(request: Request, session: str, body: Selection):
    state = request.app.state
    snaps = state.worker.call("shorts.prepare", session=session, **body.model_dump())
    owner = "shorts:" + session
    return state.work_lane.submit("shorts-export", dict(session=session, snaps=snaps),
                                  owner=owner, title=f"Xuất {len(snaps)} đoạn", cost="heavy", key=owner)


@router.post("/{session}/bench/{clip}")
def bench(request: Request, session: str, clip: str, body: Revision):
    state = request.app.state
    snap, = state.worker.call("shorts.prepare", session=session, ids=[clip], base=body.base)
    return state.work_lane.submit("shorts-bench", dict(session=session, snap=snap), owner="shorts:" + session,
                                  title="Mở trong Bàn dựng", cost="heavy", key="shorts-bench:" + session)
