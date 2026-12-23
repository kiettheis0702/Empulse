from pathlib import Path
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from media_common.public_url import check_url
from ..projects import check_name
from ..sources import kind

router = APIRouter(prefix="/v1/create")


class New(BaseModel):
    title: str = Field(default="Video mới", min_length=1, max_length=200)
    topic: str = ""
    aspect: Literal["9:16", "16:9", "1:1"] = "9:16"
    duration: float = Field(default=45, ge=0)
    template: str = Field(default="bespoke", pattern=r"^[\w-]+(/[\w-]+)*$")
    voice: str = ""
    sample: str | None = None


class Scene(BaseModel):
    id: str
    title: str
    text: str
    note: str
    review: Literal["approved", "needs_work", "pending"]
    emphasis: str = ""
    mode: Literal["tep", "ve", "web", "ai"] = "ve"
    ref: str | None = None
    link: str = ""


class Edit(BaseModel):
    base: str
    title: str
    scenes: list[Scene]
    brief: dict
    voice: str


class Reimport(BaseModel):
    base: str
    source: str


class Command(BaseModel):
    base: str
    source: str | None = None
    revision: str
    text: str = ""
    at: float = 0
    done: bool = False
    scene: str = ""
    note: str = ""


class Sample(BaseModel):
    ref: str


class Shot(BaseModel):
    url: str
    scene: str


def checked(state, slug):
    try:
        check_name(slug)
        for name in ("project.json", "preprod.json", "media", "film.js", "visual.js", "STORYBOARD.md"):
            state.chat_runner.projects.path("projects", slug, name)
        state.chat_runner.projects.path("work", "preprod", slug)
    except ValueError:
        raise HTTPException(422, "Mã dự án không hợp lệ.") from None
    return state


def public_scene(slug, scene):
    if scene["ref"]:
        scene["src"] = "/v1/work/sources/" + scene["ref"] + "/poster"
    elif scene["name"]:
        scene["src"] = f"/v1/create/sessions/{slug}/picture/{scene['id']}"


def public(state, data):
    slug = data["slug"]
    data["busy"] = state.chat_runner.busy(slug)
    # The library hard-links published files. Only check existence here, never serve that path.
    output = state.chat_runner.repo / "output"
    final = (output / (slug + ".mp4")).is_file()
    data["trial"] = not final and ((output / (slug + ".preview.mp4")).is_file()
                                    or any(p.is_file() for p in output.glob(slug + ".scene-*.mp4")))
    data["built"] = final or data["trial"]
    for sc in data["scenes"]:
        public_scene(slug, sc)
    for r in data["revisions"]:
        r["url"] = f"/v1/create/sessions/{slug}/preview/{r['id']}"
    return data


@router.get("/sessions")
def recent(request: Request):
    rows = request.app.state.worker.call("create.list")
    for row in rows:
        if thumb := row.pop("thumb"):
            public_scene(row["slug"], thumb)
            row["src"] = thumb.get("src")
    return rows


@router.post("/sessions")
def create(request: Request, body: New):
    state = request.app.state
    data = body.model_dump()
    if body.sample:
        job = state.work_lane.get(body.sample)
        if job["state"] != "done" or job["kind"] != "dissect":
            raise HTTPException(422, "Chưa đo xong nhịp dựng.")
        path = state.sources.resolve(job["owner"].removeprefix("sample:"))
        data["sample"] = dict(path=str(path), beats=[b["seconds"] for b in job["result"]["beats"]])
        data["duration"] = job["result"]["duration"]
    return public(state, state.worker.call("create.new", **data))


@router.get("/sessions/{slug}")
def session(request: Request, slug: str):
    state = checked(request.app.state, slug)
    return public(state, state.worker.call("create.get", slug=slug))


@router.post("/sessions/{slug}/reimport")
def reimport(request: Request, slug: str, body: Reimport):
    state = checked(request.app.state, slug)
    runner = state.chat_runner
    with runner.lock:
        if runner.lane.active(slug):
            raise HTTPException(409, "Dự án đang dựng.")
        sid = runner.projects.snapshot(slug)
        data = state.worker.call("create.reimport", slug=slug, expected=body.base, source=body.source)
        return dict(public(state, data), snapshot=sid)


@router.patch("/sessions/{slug}")
def save(request: Request, slug: str, body: Edit):
    state = checked(request.app.state, slug)
    paths = {}
    for sc in body.scenes:
        if sc.ref:
            path = state.sources.resolve(sc.ref)
            if kind(path) == "audio":
                raise HTTPException(422, "Hãy chọn hình hoặc video.")
            paths[sc.ref] = str(path)
    return public(state, state.worker.call("create.save", slug=slug, paths=paths, expected=body.base,
                                           form=body.model_dump(exclude={"base"})))


@router.post("/sessions/{slug}/actions/{op}")
def action(request: Request, slug: str, op: Literal["view", "note", "resolve", "approve"], body: Command):
    state = checked(request.app.state, slug)
    runner = state.chat_runner
    args = dict(slug=slug, expected=body.base, **body.model_dump(exclude={"base"}))
    if op != "approve":
        return public(state, state.worker.call("create.action", op=op, **args))
    with runner.lock:
        if runner.lane.active(slug):
            raise HTTPException(409, "Dự án đang dựng.")
        approved = state.worker.call("create.action", op="approve", **args)
        sid = runner.projects.snapshot(slug)
        args["expected"] = approved["base"]
        result = state.worker.call("create.action", op="export", **args)
        return dict(public(state, result), snapshot=sid)


@router.get("/sessions/{slug}/preview/{revision}")
def preview(request: Request, slug: str, revision: str):
    state = checked(request.app.state, slug)
    if not revision.startswith("v") or not revision[1:].isdigit():
        raise HTTPException(404)
    path = state.chat_runner.projects.path("work", "preprod", slug, "revisions", revision, f"animatic-{revision}.mp4")
    if not path.is_file():
        raise HTTPException(404)
    return FileResponse(path)


@router.get("/sessions/{slug}/picture/{sid}")
def picture(request: Request, slug: str, sid: str):
    state = checked(request.app.state, slug)
    name = state.worker.call("create.picture", slug=slug, sid=sid)
    if name and not Path(name).anchor and ".." not in Path(name).parts:
        path = state.chat_runner.projects.path("projects", slug, name)
        if path.is_file() and kind(path) == "image":
            return FileResponse(path)
    raise HTTPException(404)


@router.post("/sessions/{slug}/animatic")
def animatic(request: Request, slug: str):
    state = checked(request.app.state, slug)
    data = state.worker.call("create.get", slug=slug)
    return state.work_lane.submit("animatic", dict(slug=slug), owner="create:" + slug,
                                  title=f"Đang dựng bản nháp {len(data['revisions']) + 1}",
                                  cost="heavy", key="animatic:" + slug)


@router.post("/sessions/{slug}/shot")
def shot(request: Request, slug: str, body: Shot):
    state = checked(request.app.state, slug)
    try:
        check_url(body.url)
    except (ValueError, OSError):
        raise HTTPException(422, "Link trang web không hợp lệ.") from None
    ref, path = state.sources.reserve("trang.png")
    state.sources.remember(ref, path)
    return state.work_lane.submit("shot", dict(path=str(path), ref=ref, **body.model_dump()),
                                  owner="create:" + slug, title="Chụp trang", cost="heavy",
                                  key=f"shot:{slug}:{body.scene}")


@router.post("/dissect")
def dissect(request: Request, body: Sample):
    state = request.app.state
    path = state.sources.resolve(body.ref)
    if kind(path) != "video":
        raise HTTPException(422, "Hãy chọn video.")
    owner = "sample:" + body.ref
    return state.work_lane.submit("dissect", dict(path=str(path), key=uuid4().hex),
                                  owner=owner, title="Đang đo nhịp dựng", cost="heavy", key=owner)


@router.get("/beats/{key}/{name}")
def beat(request: Request, key: str, name: str):
    try:
        check_name(key)
        check_name(name)
        path = request.app.state.chat_runner.projects.path("work", "rhythm", key, "frames", name)
        if path.is_file() and kind(path) == "image":
            return FileResponse(path)
    except ValueError:
        pass
    raise HTTPException(404)
