import subprocess
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, Field

from media_common.proc import ProcessTree
from media_common.video import ffmpeg_bin

from ..projects import KINDS


def service(request: Request):
    try:
        yield request.app.state.chat_runner
    except (KeyError, FileNotFoundError):
        raise HTTPException(404, "Không tìm thấy dự án hoặc tệp.") from None
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from None


router = APIRouter(prefix="/v1/videos")


class Body(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)


class Build(Body):
    preview: bool = True
    scenes: list[str] = Field(default_factory=list)
    conv_id: str | None = None


class Frame(Body):
    at_sec: float = Field(ge=0)
    media_id: str | None = None


class Pin(Body):
    pinned: bool


@router.get("")
def videos(runner=Depends(service)):
    return runner.projects.list()


@router.get("/{slug}")
def detail(slug: str, runner=Depends(service)):
    data = runner.projects.detail(slug)
    with runner.lock:
        data["jobs"] = [j.copy() for j in runner.lane.jobs.values() if j["slug"] == slug]
    return data


@router.get("/{slug}/media/{media_id}")
def media(slug: str, media_id: str, runner=Depends(service)):
    path = runner.projects.media(slug, media_id)
    kind = KINDS[path.suffix.lower()]
    return FileResponse(path, media_type="text/plain" if kind == "script" else None,
                        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"})


@router.post("/{slug}/build", status_code=202)
def build(slug: str, body: Build, runner=Depends(service)):
    return runner.lane.submit(slug, **body.model_dump())


@router.post("/{slug}/jobs/{job_id}/{action}")
def change_job(slug: str, job_id: str, action: str, runner=Depends(service)):
    if runner.lane.get(job_id)["slug"] != slug:
        raise KeyError(job_id)
    return {"retry": runner.lane.retry, "cancel": runner.lane.cancel}[action](job_id)


@router.post("/{slug}/pin/{version_id}")
def pin(slug: str, version_id: str, body: Pin, runner=Depends(service)):
    with runner.lock:
        return runner.projects.pin(slug, version_id, body.pinned)


@router.post("/{slug}/restore/{version_id}")
def restore(slug: str, version_id: str, runner=Depends(service)):
    with runner.lock:
        if runner.busy(slug) or runner.lane.active(slug):
            raise ValueError("Dự án đang bận.")
        return runner.projects.restore(slug, version_id)


@router.post("/{slug}/frame")
def frame(slug: str, body: Frame, runner=Depends(service)):
    projects = runner.projects
    mid = body.media_id
    if mid is None:
        videos = [m for m in projects.detail(slug)["media"] if m["kind"] == "video"]
        if not videos:
            raise KeyError(slug)
        mid = max(videos, key=lambda m: projects.media(slug, m["id"]).stat().st_mtime)["id"]
    video = projects.media(slug, mid)
    if KINDS[video.suffix.lower()] != "video":
        raise KeyError(mid)
    target = projects.path("work", slug, "frames", uuid4().hex + ".jpg")
    target.parent.mkdir(parents=True, exist_ok=True)
    tree = ProcessTree([ffmpeg_bin(), "-nostdin", "-v", "error", "-ss", str(body.at_sec),
                        "-protocol_whitelist", "file", "-i", str(video), "-frames:v", "1", str(target)])
    try:
        if tree.child.wait(timeout=20) or not target.is_file():
            raise ValueError("Không lấy được khung hình tại mốc này.")
    except subprocess.TimeoutExpired:
        raise HTTPException(504, "Hết thời gian lấy khung hình.") from None
    finally:
        tree.close()
    artifact = projects.artifact(slug, target, at_sec=body.at_sec)
    return dict(frame_id=artifact["id"], **artifact)
