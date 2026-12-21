"""Store a new, uniquely named voice using the existing GPU enrollment pipeline."""
from __future__ import annotations

import hashlib
import json
import os
import re
import secrets
import tempfile
from contextlib import contextmanager
from pathlib import Path
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, field_validator

from vidgen.voice_card import VoiceCard, atomic_json, load_card, save_card, valid_id
from .. import enroll
from ..library.voices import public
from ..uploads import upload_path
from .errors import check_cancelled
from .kinds import JobContext, JobKind, register

_PENDING = ".enroll-pending.json"
_RETRY = ("interrupted", "failed", "cancelled")
_OUTPUTS = {
    "card.json", "prompt_text.txt", "prompt_48k.wav", "reference_48k.wav", "room_tone_48k.wav",
    *(f"prompts/{style}_48k.wav" for style in ("calm", "energetic", "question", "bilingual")),
}


def _identity(path: Path) -> dict:
    with path.open("rb") as stream:
        return {"inode": os.fstat(stream.fileno()).st_ino,
                "sha256": hashlib.file_digest(stream, "sha256").hexdigest()}


def _draft_digest(draft: dict) -> str:
    # Bind the random token to the exact file identities without exposing it in the jobs API.
    return hashlib.sha256(json.dumps(draft, sort_keys=True).encode()).hexdigest()


def _pending(target):
    """Fail closed on a complete voice, links, unknown drafts or malformed ownership data."""
    try:
        marker = target / _PENDING
        if (target.resolve() != target.parent.resolve() / target.name
                or os.path.lexists(target / "profile.json") or marker.is_symlink()):
            return None
        data = json.loads(marker.read_text(encoding="utf-8"))
        if (isinstance(data, dict) and isinstance(data.get("job_id"), str)
                and isinstance(data.get("token"), str) and re.fullmatch("[0-9a-f]{32}", data["token"])
                and isinstance(data.get("files"), dict) and data["files"].keys() <= _OUTPUTS
                and all(isinstance(info, dict) and type(info.get("inode")) is int and info["inode"] > 0
                        and isinstance(info.get("sha256"), str) and re.fullmatch("[0-9a-f]{64}", info["sha256"])
                        for info in data["files"].values())):
            return data
    except (OSError, ValueError, RuntimeError):
        pass
    return None


def _check_outputs(target, draft):
    # Called both before queueing and by the worker. A valid card belongs to the
    # user across retries, even when an editor saved it via an atomic rename.
    root = target.resolve()
    for name in sorted(_OUTPUTS):
        path = target / name
        try:
            if path.resolve() != root / name:
                raise ValueError("link")
            if not os.path.lexists(path):
                continue  # crash before link(), or an earlier cleanup
            if not path.is_file():
                raise ValueError("file")
            if name == "card.json":
                load_card(target.parent, target.name, strict=True)
            elif _identity(path) != draft["files"].get(name):
                raise ValueError("changed")
        except (OSError, RuntimeError, TypeError, ValueError, OverflowError):
            if name == "card.json":
                raise HTTPException(409, "Thẻ giọng nháp đã bị sửa và không đọc được. Hãy kiểm tra card.json.")
            raise HTTPException(409, f"Tệp {name} đã bị thay đổi hoặc không đọc được. "
                                     "Hãy di chuyển tệp này ra khỏi thư mục giọng hoặc chọn mã khác.")


def _clean(target, draft, *, recovering=False):
    # Only delete from the exact snapshot verified by the worker or written by this run.
    if _pending(target) != draft:
        raise FileExistsError(target)
    for name, info in draft["files"].items():
        if recovering and name == "card.json":
            continue
        path = target / name
        if path.resolve() != target.resolve() / name:
            raise FileExistsError(path)
        if path.is_file() and _identity(path) == info:
            path.unlink()
    prompts = target / "prompts"
    if (any(name.startswith("prompts/") for name in draft["files"])
            and prompts.is_dir() and not any(prompts.iterdir())):
        prompts.rmdir()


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
        if busy:
            raise HTTPException(409, "Đang có việc tạo giọng khác dùng mã này.")
        target = enroll.VOICES_DIR / vid
        draft = None
        if os.path.lexists(target):
            draft = _pending(target)
            row = draft and db.execute("""
                SELECT state, client_request_id FROM jobs WHERE job_id=?
                AND json_extract(request,'$.kind')='enroll' AND json_extract(request,'$.voice_id')=?
                AND started_at IS NOT NULL
                AND ? IN (json_extract(resolved_config,'$.enroll_draft'),
                          json_extract(resolved_config,'$.previous_draft'))
            """, (draft["job_id"], vid, _draft_digest(draft))).fetchone()
            same_attempt = (row and row["state"] in ("paused", "running")
                            and row["client_request_id"] == request["client_request_id"])
            if not row or (row["state"] not in _RETRY and not same_attempt):
                if (target.is_dir() and target.resolve() == target.parent.resolve() / vid
                        and not os.path.lexists(target / "profile.json")):
                    raise HTTPException(409, f"Thư mục giọng {vid} là bản nháp dở từ lần tạo trước. "
                                             "Hãy sao lưu trước khi xóa thư mục này trong kho giọng hoặc chọn mã khác.")
                raise HTTPException(409, "Mã giọng đã có trong kho. Hãy chọn mã khác.")
            _check_outputs(target, draft)
        if not upload_path(request["upload_id"]).is_file():
            raise HTTPException(404, "Không tìm thấy mẫu. Hãy tải tệp lên lại.")
        return draft


def run_enroll(ctx: JobContext) -> dict:
    req = ctx.request
    vid = req["voice_id"]
    target = enroll.VOICES_DIR / vid
    check_cancelled(ctx.cancelled)
    if ctx.reservation:
        _clean(target, ctx.reservation, recovering=True)
    draft = {"job_id": ctx.job_id, "token": secrets.token_hex(16), "files": {}}
    marker = target / _PENDING

    def save_marker(previous, *, create=False):
        # SQLite and the atomic rename cannot commit together. A crash between the
        # two writes can leave the previous marker on disk, still safe to recover.
        ctx.configure({"enroll_draft": _draft_digest(draft), "previous_draft": previous})
        if create:
            target.mkdir(parents=True, exist_ok=False)
        atomic_json(marker, draft)

    previous = ctx.reservation if ctx.reservation and ctx.reservation["job_id"] == ctx.job_id else None
    save_marker(_draft_digest(previous) if previous else None, create=ctx.reservation is None)

    def publish(source, path):
        # Record the file identity *before* making its name visible. link() never replaces a file.
        relative = path.relative_to(target)
        if path.resolve() != target.resolve() / relative or relative.as_posix() not in _OUTPUTS:
            raise FileExistsError(path)
        previous = _draft_digest(draft)
        draft["files"][relative.as_posix()] = _identity(source)
        save_marker(previous)
        os.link(source, path)

    @contextmanager
    def reserve_output(path):
        # Hash the finished file, never an empty placeholder. Keep the suffix for libsndfile.
        with tempfile.NamedTemporaryFile(dir=target, suffix=path.suffix, delete=False) as f:
            temp = Path(f.name)
        try:
            yield temp
            publish(temp, path)
        finally:
            temp.unlink(missing_ok=True)

    try:
        # Make the draft card available before profile.json makes the voice visible.
        if not ctx.reservation or not (target / "card.json").is_file():
            with tempfile.TemporaryDirectory(dir=target) as stage:
                publish(save_card(Path(stage), VoiceCard(vid)), target / "card.json")
        profile = enroll.enroll_voice(
            upload_path(req["upload_id"]), voice_id=vid, display_name=req["display_name"],
            transcript=req.get("transcript"), accent=req["accent"],
            cancel_check=ctx.cancelled, progress_event=ctx.progress, reserve_output=reserve_output,
        )
        if profile.voice_id != vid or not (target / "profile.json").is_file():
            raise ValueError("Chưa lưu được hồ sơ.")
    except Exception:
        if _pending(target) == draft:
            _clean(target, draft)
            if set(target.iterdir()) == {marker}:
                marker.unlink()
                target.rmdir()
        raise
    marker.unlink()
    return {"voice_id": vid, "manual_transcript_ignored": bool(profile.extra.get("manual_transcript_ignored"))}


ENROLL = register(JobKind(
    name="enroll", request_model=EnrollRequest, run=run_enroll, needs_gpu=True, retry_states=_RETRY,
    failure_message="Không lưu được giọng. Kiểm tra độ rõ của mẫu và thử lại.",
))
