import asyncio
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel

from media_common.public_url import check_url
from ..sources import Sources, poster
from ..work_lane import WorkLane
from ..worker import Worker
from .library import HEADERS


@asynccontextmanager
async def lifespan(app):
    state = app.state
    runner = state.chat_runner
    state.worker = Worker(runner.repo)
    state.work_lane = WorkLane(runner.store, runner.repo)
    state.sources = Sources(runner, state.video_library)
    try:
        yield
    finally:
        await asyncio.to_thread(state.work_lane.close)
        await asyncio.to_thread(state.worker.close)
        del state.worker, state.work_lane, state.sources


router = APIRouter(prefix="/v1/work", lifespan=lifespan)


@router.get("/jobs")
def jobs(request: Request, owner: str | None = None, active: bool = False):
    return request.app.state.work_lane.list(owner, active)


@router.get("/jobs/{id}")
def job(request: Request, id: str):
    return request.app.state.work_lane.get(id)


@router.post("/jobs/{id}/cancel")
def cancel(request: Request, id: str):
    return request.app.state.work_lane.cancel(id)


@router.post("/jobs/{id}/retry")
def retry(request: Request, id: str):
    return request.app.state.work_lane.retry(id)


@router.post("/sources")
async def upload(request: Request, name: str):
    return await request.app.state.sources.upload(request, name)


class Link(BaseModel):
    url: str


@router.post("/sources/link")
def link(request: Request, body: Link):
    state = request.app.state
    url = body.url.strip().strip('"')  # Explorer's "Copy as path" adds quotes.
    if Path(url).is_absolute():
        return state.sources.register(Path(url))
    try:
        check_url(url)
    except (ValueError, OSError, UnicodeError):
        raise HTTPException(422, "Link video không hợp lệ.") from None
    ref, path = state.sources.reserve("video.mp4")
    state.sources.remember(ref, path)
    title = "Đang tải video"
    if "youtube.com/" in url or "youtu.be/" in url:
        title = "Đang tải video từ YouTube"
    return state.work_lane.submit("fetch", dict(url=url, ref=ref), owner="fetch:" + ref,
                                  title=title, cost="heavy", key=ref)


@router.get("/sources/{ref}")
def source(request: Request, ref: str):
    return request.app.state.sources.get(ref)


@router.get("/sources/{ref}/media")
def media(request: Request, ref: str):
    return FileResponse(request.app.state.sources.resolve(ref), headers=HEADERS)


@router.get("/sources/{ref}/poster")
def frame(request: Request, ref: str):
    return Response(poster(request.app.state.sources.resolve(ref)), media_type="image/jpeg", headers=HEADERS)
