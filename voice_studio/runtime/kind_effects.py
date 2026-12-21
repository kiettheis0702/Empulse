"""Applying effects never synthesizes. Only confirmed single-line jobs need the GPU."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from .. import ids
from ..effects.audio import match
from ..effects.renders import comparison, render, source
from ..library import api
from ..prosody_mirror import suggestions
from .errors import check_cancelled
from .job_config import build_job_config
from .kinds import JobKind, register


class EffectsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    client_request_id: str = Field(pattern=r"^[\w-]{1,100}$")
    history_id: str = Field(pattern=r"^h_[0-9a-f]{16}$")
    kind: Literal["effects"]
    chain_id: str = Field(pattern=r"^fx_[0-9a-f]{20}$")


class ProsodyRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    client_request_id: str = Field(pattern=r"^[\w-]{1,100}$")
    history_id: str = Field(pattern=r"^h_[0-9a-f]{16}$")
    kind: Literal["prosody"]
    index: int = Field(ge=0)
    version: str = Field(pattern=r"^[0-9a-f]{64}$")
    style: Literal["calm", "energetic", "question"]
    confirmed: Literal[True]


def resynthesize(ctx):
    import soundfile as sf

    check_cancelled(ctx.cancelled)
    r = ctx.request
    item, doc, wav, _ = source(r["history_id"])
    line, original, sr = next(suggestions(api.library.data, doc, item, wav, only=r["index"]))
    if line["version"] != r["version"] or line["style"] != r["style"]:
        raise ValueError("Câu hoặc sắc thái đã thay đổi. Hãy xem lại đề xuất.")
    overrides = {"engine": item["engine"]} if item["engine"] in ("vieneu", "voxcpm2") else {}
    voice, config, resolved = build_job_config(line["voice_id"], overrides)
    config.prompt_style = line["style"]
    ctx.configure(dict(resolved, prompt_style=config.prompt_style))
    check_cancelled(ctx.cancelled)
    res = ctx.pipeline.synthesize(
        voice=voice, text=line["text"], config=config, job_name=f"prosody-{ctx.job_id}",
        cancel_check=ctx.cancelled, progress_event=ctx.progress,
    )
    check_cancelled(ctx.cancelled)
    b, rate = sf.read(res.wav_path, always_2d=True, dtype="float32")
    ab = comparison(res.job_dir, match(res.job_dir, original, sr, b, rate))
    return dict(history_id=ids.history_id(res.job_dir / "manifest.json", api.library.outputs),
                index=line["index"], comparison=ab, needs_review_count=len(res.needs_review))


register(JobKind("effects", EffectsRequest, render, needs_gpu=False,
                 failure_message="Không xử lý được bản đọc. Kiểm tra WAV, độ lớn và bộ hiệu ứng."))
register(JobKind("prosody", ProsodyRequest, resynthesize, needs_gpu=True,
                 failure_message="Không tạo lại được câu. Kiểm tra mẫu giọng và tải lại đề xuất."))
