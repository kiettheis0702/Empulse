"""Local Vidempire projects, dry-run planning and explicit writes."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse
from fastapi.routing import APIRoute
from pydantic import BaseModel, ConfigDict, Field

from voicecard.terms import TermError
from .. import project_plan as pp


class ProjectRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()

        async def localized(request):
            try:
                return await handler(request)
            except TermError as exc:
                raise HTTPException(422, str(exc)) from exc
            except FileNotFoundError as exc:
                raise HTTPException(404, "Không tìm thấy dự án hoặc tệp.") from exc
            except (RequestValidationError, ValueError, TypeError, KeyError, AttributeError) as exc:
                raise HTTPException(422, "Kiểm tra lại dự án, lời, giọng và các mốc của cảnh.") from exc
            except OSError as exc:
                raise HTTPException(503, "Không thể truy cập dữ liệu dự án.") from exc
        return localized


router = APIRouter(prefix="/v1/projects", route_class=ProjectRoute)


class Edit(BaseModel):
    model_config = ConfigDict(extra="forbid")
    narration: str | None = Field(None, pattern=r"\S")
    subtitle: str | None = None


class Changes(BaseModel):
    model_config = ConfigDict(extra="forbid")
    edits: dict[str, Edit] = Field(default_factory=dict)
    locked: bool = False
    voice: str | None = None
    revision: str | None = None


@router.get("")
def projects():
    items = []
    for path in sorted(pp.PROJECTS.glob("*/project.json")):
        slug = path.parent.name
        try:
            doc = pp.read(pp.project_path(slug))
            items.append(dict(slug=slug, title=pp.public(doc.get("title") or slug),
                              scene_count=len(pp.scene_map(doc))))
        except (OSError, ValueError, KeyError, AttributeError, TypeError):
            continue
    return {"projects": items}


@router.get("/{slug}")
def detail(slug: str):
    return pp.plan(slug, locked=None).view


@router.post("/{slug}/plan")
def preview(slug: str, changes: Changes):
    return pp.plan(slug, **changes.model_dump(exclude_none=True, exclude={"revision"})).view


@router.post("/{slug}/save")
def save(slug: str, changes: Changes):
    with pp.WRITE_LOCK:
        path = pp.project_path(slug)
        result = pp.plan(slug, **changes.model_dump(exclude_none=True, exclude={"revision"}))
        raw = path.read_bytes()
        if changes.revision != result.view["revision"] or pp.digest(raw) != changes.revision:
            raise HTTPException(409, "Dự án đã thay đổi. Mở lại trước khi lưu.")
        if not changes.edits:
            raise HTTPException(422, "Chưa có lời sửa để lưu.")
        pp.atomic(path.with_suffix(".json.bak"), raw)
        pp.atomic(path, pp.encode(result.doc))
        store = pp.selections()
        if store and store.db.exists():
            store.update_lines(slug, result.scope_rows())
        return pp.plan(slug, locked=changes.locked, voice=changes.voice).view


class Mark(BaseModel):
    line_id: str = Field(pattern=r"^l_[a-f0-9]{16}$")
    marked: bool


@router.post("/{slug}/review")
def review(slug: str, mark: Mark):
    with pp.WRITE_LOCK:
        pp.project_path(slug)
        path = pp.root() / "state" / "project-review" / f"{slug}.json"
        marks = pp.read(path)
        path.parent.mkdir(parents=True, exist_ok=True)
        if mark.marked:
            marks[mark.line_id] = True
        else:
            marks.pop(mark.line_id, None)
        if path.exists():
            pp.atomic(path.with_suffix(".json.bak"), path.read_bytes())
        pp.atomic(path, pp.encode(marks))
        return mark


@router.get("/{slug}/assets/{asset_id}")
def media(slug: str, asset_id: str):
    pp.project_path(slug)
    path, aid = pp.video(slug)
    if path and aid == asset_id:
        return FileResponse(path, media_type="video/mp4")
    for wav, _, _ in pp.plan(slug).sources:
        if wav and pp.ids.asset_id(wav, pp.root()) == asset_id:
            return FileResponse(wav, media_type="audio/wav")
    raise HTTPException(404, "Không tìm thấy tệp dự án.")
