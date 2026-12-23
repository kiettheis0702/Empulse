"""The web client addresses media by handle, never by filesystem path."""
import re
from pathlib import Path
from uuid import uuid4
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, Field

from ..sources import kind, poster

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


def source_title(state, ref):
    if ref.startswith("video:"):
        for row in state.video_library.listing([])["items"]:
            if any(v["id"] == ref[6:] for v in row["versions"]):
                return row["title"], row["key"]
        raise HTTPException(404, "Không tìm thấy video trong kho.")
    return Path(state.sources.get(ref)["name"]).stem, None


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
    title, key = source_title(state, refs[0])
    if len(refs) > 1:
        title += f" và {len(refs) - 1} clip khác"
    origin = {"ref": refs[0], "key": key if body.source else None}
    session = state.worker.call("edit.reserve", title=title,
                                origin=origin, kind="chinh" if body.source else "ghep",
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
    params = dict(session=session, version=version, format=format)
    if render:
        params["request"] = uuid4().hex
        meta = state.worker.call("edit.info", session=session)
        ref = meta.get("ref") or ""
        if meta["kind"] == "chinh" and ref.startswith("video:"):
            params["library_key"] = meta.get("key") or source_title(state, ref)[1]
    return state.work_lane.submit("edit-render" if render else "edit-export", params,
                                  owner="edit:" + session, cost="heavy",
                                  title="Đang dựng video" if render else "Đang xuất bản dựng",
                                  key=f"edit:{session}:{version}:{format}")


@router.post("/sessions/{session}/captions")
def captions(request: Request, session: str, body: Revision):
    state = request.app.state
    version = state.worker.call("edit.snapshot", session=session, base=body.base)
    return state.work_lane.submit("edit-captions", dict(session=session, version=version),
                                  owner="edit:" + session, title="Đang chép lời trên máy",
                                  cost="gpu", key="edit-captions:" + session)


@router.get("/sessions/{session}/transcript/{token}")
def transcript(request: Request, session: str, token: str):
    return request.app.state.worker.call("edit.transcript", session=session, token=token)


@router.post("/sessions/{session}/render")
def render(request: Request, session: str, body: Revision):
    return submit(request, session, body.base, "mp4")


@router.post("/sessions/{session}/export")
def export(request: Request, session: str, body: Export):
    return submit(request, session, body.base, body.format)


@router.get("/sessions/{session}/poster/{token}")
def frame(request: Request, session: str, token: str):
    path = request.app.state.worker.call("edit.poster", session=session, token=token)
    return Response(poster(Path(path)), media_type="image/jpeg")


@router.get("/sessions/{session}/media/{token}")
def media(request: Request, session: str, token: str):
    if re.fullmatch("edit-[a-f0-9]{16}", session) and re.fullmatch("[a-f0-9]{24}", token):
        for ext in [".mp4", ".jpg", ".m4a"]:
            try:
                path = request.app.state.sources.projects.path("work", "edits", session, "proxy", token + ext)
                if path.is_file() and path.resolve() == path:
                    return FileResponse(path)
            except (ValueError, OSError):
                break
    raise HTTPException(404, "Không còn bản xem thử.")


@router.get("/sessions/{session}/files/{name}")
def download(request: Request, session: str, name: str):
    if re.fullmatch("edit-[a-f0-9]{16}", session) and re.fullmatch(
            re.escape(session) + r"\.[a-f0-9]{10}\.(xml|fcpxml|srt)", name):
        path = request.app.state.sources.projects.path("exports", session, name)
        if path.is_file() and path.resolve() == path:
            title = request.app.state.worker.call("edit.info", session=session)["title"]
            safe = re.sub(r'[<>:"/\\|?*\x00-\x1f]', "_", title).strip(" .") or "Bản dựng"
            return FileResponse(path, filename=safe[:150] + path.suffix)
    raise HTTPException(404, "Không tìm thấy tệp xuất.")
