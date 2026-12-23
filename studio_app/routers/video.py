import hashlib
import subprocess
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, ConfigDict, Field

from media_common.proc import ProcessTree
from media_common.video import ffmpeg_bin

from ..projects import KINDS, check_name, read_object, scenes
from ..render_lane import calls, failure_message
from ..worker import clean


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


class Consent(Body):
    digest: str
    calls: list[dict]
    ticket: str | None = None


class Build(Body):
    preview: bool = True
    scenes: list[str] = Field(default_factory=list)
    conv_id: str | None = None
    hooks: bool = False
    consent: Consent | None = None


class Openings(Body):
    digest: str
    texts: list[str] = Field(min_length=1)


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
    for job in data["jobs"]:
        # Earlier releases stored the entire CLI output in reason.
        if job["state"] == "failed" and "log" not in job:
            job["log"] = job["reason"]
            job["reason"] = failure_message(job["step"], job["log"])
        if artifact := job.get("artifact"):
            # The chat id points at the immutable copy. The library indexes the
            # published file by its repository-relative POSIX path (library._version).
            published = "output/" + artifact["title"]
            job["artifact"] = dict(artifact, library_id=hashlib.sha256(published.encode()).hexdigest())
    return data


@router.get("/{slug}/media/{media_id}")
def media(slug: str, media_id: str, runner=Depends(service)):
    path = runner.projects.media(slug, media_id)
    kind = KINDS[path.suffix.lower()]
    return FileResponse(path, media_type="text/plain" if kind == "script" else None,
                        headers={"X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"})


@router.post("/{slug}/build", status_code=202)
def build(slug: str, body: Build, runner=Depends(service)):
    return runner.lane.submit(slug, **body.model_dump(exclude_none=True))


@router.post("/{slug}/hooks")
def openings(slug: str, body: Openings, request: Request, runner=Depends(service)):
    with runner.lock:
        path = runner.projects.project(slug)
        if runner.lane.active(slug) or hashlib.sha256(path.read_bytes()).hexdigest() != body.digest:
            raise ValueError("Kịch bản gốc đã đổi ngoài Studio.")
        obj = read_object(path)
        old = {x.get("narration"): x for x in obj.get("hook_variants", [])}
        if not all(x.strip() for x in body.texts) or len(set(body.texts)) != len(body.texts):
            raise ValueError("Cần các câu mở đầu khác nhau.")
        obj["scenes"][0]["narration"] = body.texts[0]
        obj["hook_variants"] = [old.get(text) or dict(id="v-" + uuid4().hex[:8], narration=text)
                                for text in body.texts[1:]]
        runner.projects.snapshot(slug)
        return request.app.state.worker.call("create.hooks", slug=slug, expected=body.digest, obj=obj)


@router.post("/{slug}/check")
def check(slug: str, runner=Depends(service)):
    # FastAPI runs synchronous routes on its thread pool. Never compose here (would run TTS).
    data = runner.lane.check(slug)
    if "waiting_ram" in data:
        return data
    path = runner.projects.project(slug)
    obj = read_object(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != data["digest"]:
        raise ValueError("Kịch bản gốc đã đổi ngoài Studio.")
    plan = data.pop("plan")
    data["calls"] = calls(plan, {})
    data["hook_calls"] = calls(plan, obj)
    if data["hook_calls"]:
        data["ticket"] = runner.lane.issue_ticket(slug, data["digest"], data["calls"], data["hook_calls"])
    data["external"] = any(not a["cached"] and a.get("provider") not in ("studio", "local")
                           for a in plan["actions"])
    data["edge"] = any(a.get("stage") == "tts" and a.get("provider") == "edge" for a in plan["actions"])
    data["remote_visual"] = any(a.get("stage") in ("image", "video", "stock", "website")
                                and not a["cached"] and a.get("provider") != "local" for a in plan["actions"])
    data["openings"] = [x["narration"] for x in (obj.get("scenes", [])[:1] + obj.get("hook_variants", []))
                        if x.get("narration")]
    data["scenes"] = [sid for sid, _ in scenes(obj)]
    root = runner.projects.path("work", slug, "qa")
    qa = data["qa"]
    try:
        report = read_object(runner.projects.path("work", slug, "qa", "qa-report.json"))
        if qa.get("unreadable") or report.get("slug") != slug:
            raise ValueError
        qa.update(describe_qa(slug, root, report))
    except (KeyError, TypeError, AttributeError, ValueError):
        qa.update(ok=False, unreadable=True)
    return data


ISSUES = {
    "text_overlap": "Hai dòng chữ đè lên nhau", "text_hits_shape": "Chữ đè lên hình",
    "text_hits_stroke": "Chữ đè lên nét vẽ", "text_overflows_container": "Chữ tràn khỏi khung chứa",
    "out_of_frame": "Chữ nằm ngoài khung hình", "safe_zone_top": "Chữ quá sát mép trên",
    "safe_zone_tiktok": "Chữ nằm ngoài vùng an toàn", "text_density_high": "Quá nhiều chữ trên màn hình",
    "long_text_block": "Đoạn chữ quá dài",
    "js_error": "Lỗi khi vẽ hình", "pageerror": "Lỗi khi chạy cảnh",
}


def describe_qa(slug, root, report):
    missing = []
    rows = []
    for i, sc in enumerate(report["scenes"], 1):
        for issue in sc["issues"]:
            if issue["type"] == "missing_html":
                missing.append(i)
            else:
                rows.append((i, sc["id"], issue))
    result = dict(count=report["total_frames_checked"], ok=not (rows or missing), issues=[],
                  missing=bool(missing) and not rows and len(missing) == len(report["scenes"]),
                  missing_scenes=missing)
    if not rows:
        if not missing and (not result["count"] or report.get("ok") is False):
            raise ValueError
        return result
    for number, sid, issue in rows:
        kind = issue["type"]
        label = ISSUES.get(kind, "Hình chưa đạt yêu cầu")
        texts = [f'“{issue[k]}”' for k in ("text", "a", "b") if issue.get(k)]
        message = clean(label + (" — " + " và ".join(texts) if texts else "")) + "."
        if not result["issues"]:
            result.update(scene=number, issue=message,
                          overlap=kind in ("text_hits_shape", "text_hits_stroke"))
        detail = clean(str({k: v for k, v in issue.items() if k not in ("text", "a", "b")}))
        result["issues"].append(f"Cảnh {number}: {message} {detail}")
    _, sid, issue = rows[0]
    check_name(sid)
    names = [(f"{sid}-w{w}.jpg", w) for w in (320, 360, 736)]
    if "viewport" not in issue and "t" in issue:
        names = [(f"{sid}-{issue['t']:05.2f}.jpg", None)]
    result["frames"] = [dict(url=f"/v1/videos/{slug}/qa/{name}", width=w) for name, w in names
                        if (root / "frames" / name).is_file()]
    return result


@router.get("/{slug}/qa/{name}")
def qa_frame(slug: str, name: str, runner=Depends(service)):
    check_name(name)
    check_name(slug)
    path = runner.projects.path("work", slug, "qa", "frames", name)
    if not name.endswith(".jpg") or not path.is_file():
        raise KeyError(name)
    return FileResponse(path, headers={"Cache-Control": "no-store"})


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
