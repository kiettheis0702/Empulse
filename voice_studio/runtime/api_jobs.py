"""HTTP API and worker lifetime for the local jobs queue."""
from __future__ import annotations

import asyncio
import sqlite3
from contextlib import asynccontextmanager

from fastapi import APIRouter, Body, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute
from pydantic import ValidationError

from .errors import JobInputError
from .jobs import JobStore, JobWorker
from .kinds import get_kind, load_kinds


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

    load_kinds()
    router = APIRouter(prefix="/v1/jobs", lifespan=lifespan, route_class=JobsRoute)

    @router.post("", status_code=202)
    def submit(request: Request, body: dict = Body(...)):
        kind = get_kind(body.get("kind") if isinstance(body, dict) else None)
        if kind is None:
            raise HTTPException(422, "Loại công việc không được hỗ trợ.")
        priority = body.pop("priority", 0)
        if type(priority) is not int or not -100 <= priority <= 100:
            raise HTTPException(422, "Ưu tiên phải là số nguyên từ -100 đến 100.")
        try:
            parsed = kind.request_model.model_validate(body)
        except ValidationError as exc:
            custom = [e["ctx"]["error"] for e in exc.errors() if e.get("type") == "value_error" and "ctx" in e]
            raise HTTPException(422, str(custom[0]) if custom else
                                "Yêu cầu không hợp lệ. Kiểm tra mã yêu cầu, giọng, lời đọc và cấu hình.") from exc
        data = parsed.model_dump(exclude_none=True)
        if priority:
            data["priority"] = priority
        try:
            return request.app.state.jobs.enqueue(data, check_submit=getattr(parsed, "check_submit", None))
        except JobInputError as exc:
            raise HTTPException(422, str(exc)) from exc

    @router.get("")
    def list_jobs(request: Request, active: bool = False, recoverable: bool = False):
        return {"jobs": request.app.state.jobs.list_jobs(active, recoverable)}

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

    @router.post("/{job_id}/pause")
    def pause(request: Request, job_id: str):
        job = request.app.state.jobs.pause(job_id)
        if job is None:
            raise HTTPException(404, "Không tìm thấy công việc.")
        return job

    @router.post("/{job_id}/resume")
    @router.post("/{job_id}/retry")
    def requeue(request: Request, job_id: str):
        expected = "paused" if request.url.path.endswith("/resume") else "interrupted"
        job = request.app.state.jobs.requeue(job_id, expected)
        if job is None:
            raise HTTPException(404, "Không tìm thấy công việc.")
        if job["state"] not in ("queued", "running"):
            raise HTTPException(409, "Công việc không ở trạng thái có thể chạy lại.")
        return job

    return router
