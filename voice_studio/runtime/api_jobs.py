"""HTTP API and worker lifetime for the local jobs queue."""
from __future__ import annotations

import asyncio
import sqlite3
from contextlib import asynccontextmanager
from typing import Literal

from fastapi import APIRouter, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute
from pydantic import BaseModel, ConfigDict, Field

from .jobs import JobStore, JobWorker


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


class JobsRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()

        async def localized(request: Request):
            try:
                return await handler(request)
            except sqlite3.Error as exc:
                raise HTTPException(503, "Chưa truy cập được kho công việc. Hãy thử lại sau.") from exc
            except RequestValidationError as exc:
                raise HTTPException(422, "Yêu cầu không hợp lệ. Kiểm tra mã yêu cầu, giọng, lời đọc và cấu hình.") from exc

        return localized


def jobs_router(pipeline) -> APIRouter:
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        store = JobStore()
        worker = JobWorker(store, pipeline)
        app.state.jobs = store
        worker.start()
        try:
            yield
        finally:
            await asyncio.to_thread(worker.stop)
            del app.state.jobs

    router = APIRouter(prefix="/v1/jobs", lifespan=lifespan, route_class=JobsRoute)

    @router.post("", status_code=202)
    def submit(request: Request, body: SpeakRequest):
        if not body.voice.strip() or body.voice.strip() in (".", ".."):
            raise HTTPException(422, "Hãy chọn giọng trong kho.")
        return request.app.state.jobs.enqueue(body.model_dump(exclude_none=True))

    @router.get("")
    def list_jobs(request: Request, active: bool = False):
        return {"jobs": request.app.state.jobs.list_jobs(active)}

    @router.get("/{job_id}")
    def get_job(request: Request, job_id: str):
        job = request.app.state.jobs.get(job_id)
        if job is None:
            raise HTTPException(404, "Không tìm thấy công việc.")
        return job

    @router.post("/{job_id}/cancel")
    def cancel(request: Request, job_id: str):
        job = request.app.state.jobs.cancel(job_id)
        if job is None:
            raise HTTPException(404, "Không tìm thấy công việc.")
        return job

    return router
