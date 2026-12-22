"""``speak``: read one text with one voice (the composer's Tạo giọng)."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from voicecard.terms import load_terms

from ..config import OUTPUTS_DIR
from ..ids import history_id
from .errors import check_cancelled
from .job_config import build_job_config
from .kinds import JobContext, JobKind, register


class Overrides(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    engine: Literal["voxcpm2", "vieneu"] | None = None
    style_preset: Literal["studio", "tiktok-viral", "edu-clear", "story-podcast"] | None = None
    tempo: float | None = Field(default=None, gt=0)
    pause_scale: float | None = Field(default=None, ge=0)
    candidates_per_chunk: int | None = Field(default=None, ge=1)
    enable_asr_rerank: bool | None = None
    bilingual_mode: Literal["auto_switch", "unified_ref", "continuation_only"] | None = None


class SpeakRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    client_request_id: str = Field(pattern=r"\S")
    kind: Literal["speak"]
    voice: str = Field(pattern=r"^[^/\\:]+$")
    text: str = Field(pattern=r"\S")
    overrides: Overrides = Field(default_factory=Overrides)
    terms: dict | None = None
    packs: list[str] = Field(default_factory=list)

    @model_validator(mode="after")
    def _validate_readings(self):
        load_terms(self.terms, self.packs)
        return self

    @field_validator("voice")
    @classmethod
    def _real_voice(cls, value: str) -> str:
        if not value.strip() or value.strip() in (".", ".."):
            raise ValueError("Hãy chọn giọng trong kho.")
        return value


def run_speak(ctx: JobContext) -> dict:
    request = ctx.request
    voice, config, resolved = build_job_config(request["voice"], request.get("overrides") or {})
    ctx.configure(resolved)
    check_cancelled(ctx.cancelled)
    terms = load_terms(request.get("terms"), request.get("packs", ()))
    res = ctx.pipeline.synthesize(
        voice=voice, text=request["text"], config=config, job_name=f"speak-{ctx.job_id}",
        cancel_check=ctx.cancelled, progress_event=ctx.progress,
        terms=terms,
    )
    return {
        "history_id": history_id(res.job_dir / "manifest.json", OUTPUTS_DIR),
        "duration_sec": res.duration_sec,
        "needs_review_count": len(res.needs_review),
    }


SPEAK = register(JobKind(
    name="speak", request_model=SpeakRequest, run=run_speak, needs_gpu=True,
    failure_message="Không thể tạo giọng. Kiểm tra hồ sơ giọng và nhật ký máy chủ.",
))
