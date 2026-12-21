"""Selections are local to the configured data root, independent of the history index."""
import re
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from ..library import api
from ..library.voices import public
from ..selections import Selections, data_root

router = APIRouter(prefix="/v1", route_class=api.LibraryRoute)
Identifier = Annotated[str, Field(pattern=r"^[\w][\w.-]*$", max_length=256)]


class Scope(BaseModel):
    model_config = ConfigDict(extra="forbid")
    project_id: Identifier
    scene_id: Identifier
    line_id: Identifier


class Pin(Scope):
    take_id: Identifier
    reason: str | None = Field(None, max_length=2000)


@router.get("/takes")
def takes(project_id: str = "", scene_id: str = "", line_id: str = "", history_id: str = ""):
    rows = Selections(data_root()).takes(project_id=project_id, scene_id=scene_id,
                                         line_id=line_id, history_id=history_id)
    return {"takes": public(rows)}


@router.get("/pins")
def pins(project_id: Identifier):
    return {"pins": public(Selections(data_root()).pins(project_id))}


@router.put("/pins")
def pin(body: Pin):
    try:
        scope = body.model_dump(exclude={"take_id", "reason"})
        return public(Selections(data_root()).change(scope, body.take_id, body.reason))
    except FileNotFoundError as exc:
        raise HTTPException(404, "Không tìm thấy tệp của bản đọc.") from exc
    except ValueError as exc:
        raise HTTPException(409, "Bản đọc không thuộc câu này.") from exc


@router.post("/pins/undo")
def undo(body: Scope):
    return public(Selections(data_root()).change(body.model_dump(), undo=True))


@router.delete("/pins")
def remove(scope: Annotated[Scope, Query()]):
    return Selections(data_root()).change(scope.model_dump())


@router.get("/favorites")
def favorites():
    return {"history_ids": Selections(data_root()).favorites()}


@router.put("/favorites/{history_id}")
def favorite(history_id: str):
    if not re.fullmatch(r"h_[a-f0-9]{16}", history_id) or not api.library.detail(history_id):
        raise HTTPException(404, "Không tìm thấy bản đọc trong lịch sử.")
    return {"history_ids": Selections(data_root()).favorites(history_id, True)}


@router.delete("/favorites/{history_id}")
def unfavorite(history_id: Identifier):
    return {"history_ids": Selections(data_root()).favorites(history_id, False)}
