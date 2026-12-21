"""Studio jobs for the same LoRA collector and short-clone check used by the CLI."""
from __future__ import annotations

import importlib.util
import os
import shutil
import subprocess
import sys
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
from typing import Annotated, Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, model_validator

from ..config import REPO_ROOT
from ..ids import asset_id
from ..uploads import upload_path as _upload_path
from . import state_dir
from .errors import check_cancelled, checkpoint
from .kinds import JobContext, JobKind, register

Identifier = Annotated[str, Field(pattern=r"^[\w-][\w.-]{0,127}$")]
# B3 upload contract. Accept only server-issued filenames, never a local path.
UploadId = Annotated[str, Field(pattern=r"^[0-9a-f]{32}\.(wav|flac|mp3|m4a)$")]
VIDEO_HOSTS = ("youtube.com", "youtu.be", "tiktok.com", "instagram.com", "facebook.com", "fb.watch",
               "vimeo.com", "drive.google.com")


class ToolRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, allow_inf_nan=False)
    client_request_id: Identifier


class Dataset(ToolRequest):
    speaker_name: str = Field(pattern=r"^[\w][\w .-]{0,79}$")
    target_minutes: float = Field(default=15, ge=1, le=120)


class MediaRequest(Dataset):
    kind: Literal["lora_prep"]
    upload_ids: list[UploadId] = Field(default_factory=list, max_length=50)
    urls: list[str] = Field(default_factory=list, max_length=50)
    separate_vocals: Literal["auto", "always", "never"] = "auto"

    @model_validator(mode="after")
    def sources(self):
        if not self.upload_ids and not self.urls:
            raise ValueError("Chọn tệp hoặc nhập liên kết video.")
        for url in self.urls:
            try:
                parsed = urlsplit(url)
                host = parsed.hostname or ""
                port = parsed.port
            except ValueError as exc:
                raise ValueError("Liên kết video không hợp lệ.") from exc
            if (not url.startswith(("https://", "http://")) or parsed.username is not None
                    or port is not None or "\\" in url or len(url) > 2048
                    or not any(host == h or host.endswith("." + h) for h in VIDEO_HOSTS)):
                raise ValueError("Hãy dùng liên kết video công khai từ một trang được hỗ trợ.")
        return self


class PoolRequest(Dataset):
    kind: Literal["lora_pool"]
    pool_speaker_id: str = Field(pattern=r"^[\w-][\w.:-]{0,127}$")


class CloneRequest(ToolRequest):
    kind: Literal["clone_check"]
    clone_id: UploadId
    heldout_ids: list[UploadId] = Field(min_length=1, max_length=20)
    real_ids: list[UploadId] = Field(default_factory=list, max_length=20)
    other_ids: list[UploadId] = Field(default_factory=list, max_length=20)

    @model_validator(mode="after")
    def distinct(self):
        ids = [self.clone_id, *self.heldout_ids, *self.real_ids, *self.other_ids]
        if len(set(ids)) != len(ids):
            raise ValueError("Các mẫu đối chứng và bản cần kiểm phải khác nhau.")
        if any(not uid.endswith(".wav") for uid in ids):
            raise ValueError("Kiểm giọng cần tệp WAV.")
        return self


def upload_path(uid: str) -> Path:
    """An existing upload from ``POST /v1/uploads`` (id format and folder checked by ``uploads``)."""
    path = _upload_path(uid)
    if not path.is_file():
        raise ValueError("Không tìm thấy tệp tải lên hợp lệ.")
    return path


def _boundary(ctx):
    return lambda stage, done, total: checkpoint(ctx.cancelled, ctx.progress, stage, done, total)


def _fetch_python():
    """edit_studio and yt-dlp normally live in the gen-video venv, separate from ViVoice."""
    if override := os.environ.get("VIVOICE_FETCH_PYTHON"):
        return override
    if importlib.util.find_spec("yt_dlp"):
        return sys.executable
    rel = ".venv/Scripts/python.exe" if os.name == "nt" else ".venv/bin/python"
    if (REPO_ROOT / rel).is_file():
        return str(REPO_ROOT / rel)
    # Linked worktrees share the main checkout's dependencies.
    common = subprocess.check_output(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"],
                                     cwd=REPO_ROOT, text=True, timeout=3)
    return str(Path(common.strip()).parent / rel)


def run_lora(ctx: JobContext) -> dict:
    check_cancelled(ctx.cancelled)
    from ..collector import HarvestProgress, harvest_media_sources, package_pool_speaker_lora

    req = ctx.request
    root = state_dir().parent
    folder = root / "state" / "lora"
    folder.mkdir(parents=True, exist_ok=True)
    discarded = Counter()

    def discard(reason, seconds):
        discarded[reason] += seconds

    def fetch_with_progress(url, target):
        check_cancelled(ctx.cancelled)
        subprocess.run([_fetch_python(), "-B", "-m", "edit_studio", "fetch", url,
                        "--max-height", "720", "--out", str(target)],
                       cwd=REPO_ROOT, check=True, timeout=1800, env=dict(os.environ, PYTHONUTF8="1"))
        check_cancelled(ctx.cancelled)

    def source_label(source):
        # dataset_info.json travels with the ZIP. Keep upload IDs, never workstation paths.
        return source if source.startswith(("https://", "http://")) else Path(source).name

    with TemporaryDirectory(dir=folder) as tmp:
        hooks = HarvestProgress(boundary=_boundary(ctx), discard=discard,
                                fetch_with_progress=fetch_with_progress, source_label=source_label)
        opts = dict(speaker_name=req["speaker_name"], target_minutes=req["target_minutes"],
                    out_dir=Path(tmp) / "dataset", progress=hooks)
        if req["kind"] == "lora_pool":
            summary = package_pool_speaker_lora(req["pool_speaker_id"], **opts)
        else:
            inputs = [upload_path(uid) for uid in req["upload_ids"]] + req["urls"]
            summary = harvest_media_sources(inputs, separate_vocals=req["separate_vocals"], **opts)
        check_cancelled(ctx.cancelled)
        if not summary.target_clips or not summary.zip_path.stat().st_size:
            raise ValueError("Gói dữ liệu trống.")
        target = folder / (ctx.job_id + ".zip")
        aid = asset_id(target, root)
        summary.zip_path.replace(target)
        return {
            "asset_id": aid, "kept_minutes": summary.target_minutes,
            "discarded_minutes": round(sum(discarded.values()) / 60, 2),
            "reasons": [{"reason": key, "seconds": round(sec, 3)} for key, sec in discarded.most_common()],
            "target_clips": summary.target_clips, "total_minutes": summary.total_minutes,
            "english_replay_clips": summary.english_replay_clips,
        }


def run_clone(ctx: JobContext) -> dict:
    check_cancelled(ctx.cancelled)
    from ..clone_check import run_clone_check

    req = ctx.request
    with TemporaryDirectory(dir=state_dir()) as tmp:
        work = Path(tmp)
        shutil.copyfile(upload_path(req["clone_id"]), work / "voice_48k.wav")
        report = run_clone_check(
            work, heldout=[upload_path(uid) for uid in req["heldout_ids"]],
            real=[upload_path(uid) for uid in req["real_ids"]], others=[upload_path(uid) for uid in req["other_ids"]],
            out_dir=work / "check", boundary=_boundary(ctx),
        )
        check_cancelled(ctx.cancelled)
        fields = ("role", "n_windows", "window_mean", "window_min", "full_clip", "f0_median_hz")
        return {"method": report["method"], "rows": [{k: row[k] for k in fields} for row in report["rows"]]}


# The current ECAPA encoder runs on CPU. Only raw media can need Demucs and Whisper on CUDA.
register(JobKind("lora_prep", MediaRequest, run_lora, needs_gpu=True,
                 failure_message="Không thể đóng gói. Kiểm tra nguồn và cung cấp ít nhất 45 giây lời sạch."))
register(JobKind("lora_pool", PoolRequest, run_lora, needs_gpu=False,
                 failure_message="Không thể đóng gói. Kiểm tra kho, bộ lọc giọng và tối thiểu 8 đoạn hợp lệ."))
register(JobKind("clone_check", CloneRequest, run_clone, needs_gpu=False,
                 failure_message="Không thể so giọng. Kiểm tra tệp WAV và bộ đo ECAPA."))
