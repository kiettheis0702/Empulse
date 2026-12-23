"""Local launch preference and live service information."""
import json
import os
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ConfigDict

from ..runtime import state_dir
from ..runtime.gpu_lock import current_holder
from ..runtime.preferences import read_settings, ui_mode

router = APIRouter(prefix="/v1/settings")


class Preference(BaseModel):
    model_config = ConfigDict(extra="forbid")
    ui: Literal["next", "gradio"]


@router.get("")
def settings(request: Request):
    try:
        saved = read_settings().get("ui")
    except (ValueError, OSError) as exc:
        raise HTTPException(503, "Không đọc được tệp cài đặt. Hãy kiểm tra bản sao lưu.") from exc
    jobs = getattr(request.app.state, "jobs", None)
    mode = ui_mode()
    return {
        "ui": mode, "saved_ui": "next" if saved == "next" else "gradio",
        "environment": os.getenv("VIVOICE_UI") in ("next", "gradio"),
        "port": request.scope["server"][1],
        "ports": {"ui": 8010 if mode == "next" else 7865, "studio": 8010, "serve": 8010},
        "data_root": state_dir().parent.name, "gpu_holder": current_holder(),
        "service": "online" if jobs is not None else "starting",
        "queue_length": jobs.queue_length() if jobs is not None else None,
    }


@router.post("")
async def change(request: Request):
    try:
        preference = Preference.model_validate(await request.json())
    except ValueError as exc:
        raise HTTPException(422, "Hãy chọn giao diện ViVoice hoặc Gradio.") from exc
    folder = state_dir()
    tmp = folder / f"settings-{uuid4().hex}.tmp"
    try:
        folder.mkdir(parents=True, exist_ok=True)
        data = {**read_settings(), "ui": preference.ui}
        tmp.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        tmp.replace(folder / "settings.json")
    except (OSError, ValueError) as exc:
        raise HTTPException(503, "Không lưu được cài đặt. Hãy kiểm tra quyền ghi và tệp cấu hình.") from exc
    finally:
        tmp.unlink(missing_ok=True)
    return settings(request)
