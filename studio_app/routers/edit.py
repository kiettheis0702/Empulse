"""The web client addresses media by handle, never by filesystem path."""
import re
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from ..sources import kind

router = APIRouter(prefix="/v1/edit")


class Start(BaseModel):
    source: str | None = None
    sources: list[str] = []
    cut_silence: bool = True
    captions: bool = True
    sfx: bool = True
    profile: str = Field(default="empire-edu", pattern=r"^[a-z0-9-]+$")
    aspect: Literal["9:16", "16:9", "1:1"] = "9:16"
    mode: Literal["nhac", "mau", "chinh", "music", "reference"] = "nhac"
    music: str = ""
    reference: str = ""
    length: float = Field(default=12, ge=1, le=5400)


class Revision(BaseModel):
    base: str


class Changes(Revision):
    project: dict
    refs: list[str] = []


class Export(Revision):
    format: Literal["capcut", "xml", "fcpxml", "srt"]


@router.get("/sessions")
def sessions(request: Request, source: str | None = None):
    return request.app.state.worker.call("edit.list", source=source)


@router.post("/sessions")
def start(request: Request, body: Start):
    state = request.app.state
    refs = [body.source] if body.source else body.sources
    if not refs or (body.source and body.sources):
        raise HTTPException(422, "Chọn video nguồn.")
    paths = {ref: state.sources.resolve(ref) for ref in refs}
    if any(kind(path) != "video" for path in paths.values()):
        raise HTTPException(422, "Chọn tệp video.")
    if not body.source:
        if body.mode in ("mau", "reference"):
            body.mode = "mau"
            paths[body.reference] = state.sources.resolve(body.reference)
            if kind(paths[body.reference]) != "video":
                raise HTTPException(422, "Chọn video mẫu.")
        elif body.music.startswith(("tep:", "clip:")):
            paths[body.music] = state.sources.resolve(body.music)
            if kind(paths[body.music]) != "audio":
                raise HTTPException(422, "Chọn nhạc nền.")
        elif not body.music:
            raise HTTPException(422, "Chọn nhạc nền.")
    session = state.worker.call("edit.reserve", title=paths[refs[0]].stem,
                                origin={"ref": body.source}, kind="chinh" if body.source else "ghep",
                                files={ref: str(path) for ref, path in paths.items()})
    job = state.work_lane.submit("edit-prepare", dict(session=session, refs=refs, options=body.model_dump()),
                                 owner="edit:" + session, title="Đang chuẩn bị video",
                                 cost="gpu" if body.source and body.captions else "heavy")
    return dict(id=session, job=job)


@router.get("/sessions/{session}")
def get(request: Request, session: str, known: str | None = None):
    return request.app.state.worker.call("edit.get", session=session, known=known)


@router.post("/sessions/{session}/proxy")
def proxies(request: Request, session: str):
    state = request.app.state
    data = state.worker.call("edit.get", session=session)
    refs = data.get("pending")
    if not refs:
        return {}
    return state.work_lane.submit("edit-proxy", dict(session=session, refs=refs),
                                  owner="edit:" + session, title="Đang chuẩn bị video",
                                  cost="heavy", key="proxy:" + session + ":" + ",".join(refs))


@router.put("/sessions/{session}")
def save(request: Request, session: str, body: Changes):
    state = request.app.state
    return state.worker.call("edit.save", session=session, base=body.base, project=body.project,
                             files={ref: str(state.sources.resolve(ref)) for ref in set(body.refs)})


@router.get("/sessions/{session}/focus")
def focus(request: Request, session: str, ref: str, at: float):
    return request.app.state.worker.call("edit.focus", session=session, ref=ref, at=at)


def submit(request, session, base, format):
    state = request.app.state
    version = state.worker.call("edit.snapshot", session=session, base=base)
    render = format == "mp4"
    return state.work_lane.submit("edit-render" if render else "edit-export",
                                  dict(session=session, version=version, format=format),
                                  owner="edit:" + session, cost="heavy",
                                  title="Đang dựng video" if render else "Đang xuất bản dựng",
                                  key=f"edit:{session}:{version}:{format}")


@router.post("/sessions/{session}/render")
def render(request: Request, session: str, body: Revision):
    return submit(request, session, body.base, "mp4")


@router.post("/sessions/{session}/export")
def export(request: Request, session: str, body: Export):
    return submit(request, session, body.base, body.format)


@router.get("/sessions/{session}/media/{token}")
def media(request: Request, session: str, token: str):
    if re.fullmatch("edit-[a-f0-9]{16}", session) and re.fullmatch("[a-f0-9]{24}", token):
        for ext in [".mp4", ".jpg", ".m4a"]:
            path = request.app.state.sources.projects.path("work", "edits", session, "proxy", token + ext)
            if path.is_file() and path.resolve() == path:
                return FileResponse(path)
    raise HTTPException(404, "Không còn tệp gốc.")


@router.get("/sessions/{session}/files/{name}")
def download(request: Request, session: str, name: str):
    if re.fullmatch("edit-[a-f0-9]{16}", session) and re.fullmatch(
            re.escape(session) + r"\.[a-f0-9]{10}\.(xml|fcpxml|srt)", name):
        path = request.app.state.sources.projects.path("exports", session, name)
        if path.is_file() and path.resolve() == path:
            return FileResponse(path, filename=name)
    raise HTTPException(404, "Không tìm thấy tệp xuất.")
