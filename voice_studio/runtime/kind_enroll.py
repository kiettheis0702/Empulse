"""Store a new, uniquely named voice using the existing GPU enrollment pipeline."""
from __future__ import annotations

import re
import shutil
from pathlib import Path
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

from vidgen.voice_card import VoiceCard, save_card, valid_id
from .. import enroll
from ..library.voices import public
from ..uploads import upload_path
from .errors import check_cancelled
from .kinds import JobContext, JobKind, register


class EnrollRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    client_request_id: str = Field(min_length=1, max_length=128)
    kind: Literal["enroll"]
    voice_id: str = Field(max_length=80)
    display_name: str = Field(min_length=1, max_length=160)
    upload_id: str
    transcript: str | None = Field(None, max_length=10000)
    accent: str = Field("Chưa rõ vùng", max_length=60)

    @field_validator("voice_id")
    @classmethod
    def valid_name(cls, value):
        if (not valid_id(value) or not re.search("[a-z0-9]", value)
                or enroll.slugify_voice_id(value) != value or Path(value).is_reserved()):
            raise ValueError("Mã giọng cần có chữ thường không dấu hoặc số, có thể dùng dấu - và _.")
        return value

    @field_validator("client_request_id", "display_name", "transcript", "accent")
    @classmethod
    def no_paths(cls, value):
        if value and public(value) is None:
            raise ValueError("Không nhập đường dẫn vào thông tin giọng.")
        return value

    @field_validator("upload_id")
    @classmethod
    def valid_upload(cls, value):
        upload_path(value)
        return value

    @staticmethod
    def check_reservation(db, request):
        vid = request["voice_id"]
        busy = db.execute("""
            SELECT 1 FROM jobs WHERE state IN ('queued','running','paused') AND client_request_id != ?
            AND json_extract(request,'$.kind')='enroll' AND json_extract(request,'$.voice_id')=?
        """, (request["client_request_id"], vid)).fetchone()
        if busy or (enroll.VOICES_DIR / vid).exists():
            raise HTTPException(409, "Mã giọng đã có trong kho hoặc đang được thêm. Hãy chọn mã khác.")
        if not upload_path(request["upload_id"]).is_file():
            raise HTTPException(404, "Không tìm thấy mẫu. Hãy tải tệp lên lại.")


def run_enroll(ctx: JobContext) -> dict:
    req = ctx.request
    vid = req["voice_id"]
    target = enroll.VOICES_DIR / vid
    check_cancelled(ctx.cancelled)
    target.mkdir(parents=True, exist_ok=False)
    try:
        # Make the draft card available before profile.json makes the voice visible.
        save_card(enroll.VOICES_DIR, VoiceCard(vid))
        profile = enroll.enroll_voice(
            upload_path(req["upload_id"]), voice_id=vid, display_name=req["display_name"],
            transcript=req.get("transcript"), accent=req["accent"],
            cancel_check=ctx.cancelled, progress_event=ctx.progress,
        )
        if profile.voice_id != vid or not (target / "profile.json").is_file():
            raise ValueError("Chưa lưu được hồ sơ.")
    except Exception:
        # Only the directory created exclusively above belongs to this attempt.
        shutil.rmtree(target)
        raise
    return {"voice_id": vid, "manual_transcript_ignored": bool(profile.extra.get("manual_transcript_ignored"))}


ENROLL = register(JobKind(
    name="enroll", request_model=EnrollRequest, run=run_enroll, needs_gpu=True,
    failure_message="Không lưu được giọng. Kiểm tra độ rõ của mẫu và thử lại.",
))
