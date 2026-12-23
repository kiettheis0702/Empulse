"""Shelf HTTP boundary. Paths stay private except for the selected clip directory."""
import asyncio
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager
import json
import os
from pathlib import Path
import re
from threading import Lock
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from voice_studio import config
from voice_studio.runtime.gpu_lock import gpu_lock
from .library import HEADERS
from ..sources import kind
from ..worker import CODE


@asynccontextmanager
async def lifespan(app):
    machine = app.state.machine = Machine(app.state.worker)
    try:
        yield
    finally:
        await asyncio.to_thread(machine.pool.shutdown)
        del app.state.machine


router = APIRouter(prefix="/v1/shelf", lifespan=lifespan)


@router.get("")
def shelf(request: Request):
    return request.app.state.worker.call("shelf")


@router.get("/media/{id:path}")
def media(request: Request, id: str):
    path = Path(request.app.state.worker.call("shelf.media", id=id))
    if not path.is_file() or path.resolve() != path:
        raise HTTPException(404, "Không còn tệp âm thanh.")
    return FileResponse(path, headers=HEADERS)


@router.post("/music")
async def music(request: Request, name: str):
    if kind(Path(name)) != "audio":
        raise HTTPException(422, "Chọn một tệp nhạc.")
    sources = request.app.state.sources
    upload = await sources.upload(request, name)
    ref = upload["ref"]
    path = sources.resolve(ref)
    try:
        if not upload["duration"]:
            raise HTTPException(422, "Không đọc được thời lượng nhạc.")
        target = sources.projects.path("input", "studio", "music", name)
        target.parent.mkdir(parents=True, exist_ok=True)
        # The editing timeline identifies music by filename, with built-ins first.
        if any(p.name.casefold() == name.casefold()
               for folder in (CODE / "assets/music", target.parent) for p in folder.glob("*")):
            raise FileExistsError
        # Same volume. Link atomically without overwriting another import.
        os.link(path, target)
        return dict(id=target.relative_to(sources.projects.repo).as_posix())
    except FileExistsError:
        raise HTTPException(409, "Đã có tệp nhạc trùng tên. Đổi tên rồi thử lại.") from None
    except (ValueError, OSError):
        raise HTTPException(422, "Không lưu được tệp nhạc.") from None
    finally:
        sources.query("DELETE FROM work_sources WHERE ref=?", ref)
        path.unlink(missing_ok=True)
        path.parent.rmdir()


@router.post("/folder")
def select_folder(request: Request):
    return request.app.state.worker.call("shelf.picker", start=True)


@router.get("/folder")
def selection(request: Request):
    return request.app.state.worker.call("shelf.picker")


class Folder(BaseModel):
    folder: str


@router.post("/clips")
def scan(request: Request, body: Folder):
    path = Path(body.folder)
    if (not path.is_absolute() or ".." in path.parts or body.folder.startswith(("//", "\\\\"))
            or any(":" in part for part in path.parts[1:])):
        raise HTTPException(422, "Chọn thư mục trên máy này.")
    return request.app.state.work_lane.submit("broll-index", dict(folder=str(path)), owner="shelf:clips",
                                              key="shelf:clips", cost="heavy", title="Đọc clip minh họa")


@router.get("/clips")
def clips(request: Request):
    state = request.app.state
    data = state.worker.call("shelf.clips")
    rows = data["items"]
    if rows:
        # Register the measured sources in one transaction. Do not re-probe thousands of files.
        state.sources.query("""
            INSERT INTO work_sources(ref,path,data)
            SELECT json_extract(value,'$.source.ref'),json_extract(value,'$.path'),json_extract(value,'$.source')
            FROM json_each(?) WHERE 1
            ON CONFLICT(ref) DO UPDATE SET data=excluded.data
            WHERE work_sources.path=excluded.path AND work_sources.data!=excluded.data
        """, json.dumps(rows))
    return dict(folder=data["folder"], indexed_at=data["indexed_at"], items=[x["source"] for x in rows])


def diagnose(worker):
    hw = config.check_hardware(min_free_ram_gib=1.0)
    checks = worker.call("shelf.machine")
    rows = []
    if hw.cuda_available:
        # Never forward device strings or tool output verbatim.
        model = re.search(r"\b(?:RTX|GTX) \d{3,4}(?: Ti)?\b", hw.gpu_name)
        label = model[0] if model else "GPU"
        free = f"{hw.free_vram_gib:.1f}".replace(".", ",")
        encoder = "Dựng video bằng card đồ họa." if checks["hardware"] else "Dựng video bằng CPU."
        rows.append((True, "Card đồ họa", f"{label}, còn trống {free} GB. {encoder}"))
    else:
        rows.append((False, "Card đồ họa", "Dựng video bằng CPU."))
    disks = {}
    if Path("C:\\").exists():
        disks["C"] = hw.c_drive_free_gib
    drive = config.STUDIO_DATA_ROOT.drive
    if re.fullmatch("[A-Za-z]:", drive):
        disks[drive[0].upper()] = hw.d_drive_free_gib
    if disks:
        rows.append((min(disks.values()) >= 5, "Ổ đĩa", ", ".join(f"{d} còn {n:.0f} GB" for d, n in disks.items())))
    rows.append((checks["whisper"], "Chép lời thành phụ đề",
                 "Chạy trên máy, không tốn phí" if checks["whisper"] else "Chưa cài"))
    version = checks["version"]
    capcut = "Đã cài" + (" bản " + version if version else "") if checks["capcut"] else "Chưa cài"
    rows.append((checks["capcut"], "CapCut", capcut))
    pexels = checks["pexels"] or bool(os.getenv("PEXELS_API_KEY"))
    rows.append((pexels, "Kho ảnh Pexels", "Đã có khóa." if pexels else
                 "Chưa có khóa. Chỉ cần khi muốn tự tìm ảnh nền trên mạng."))
    ready = hw.cuda_available and checks["whisper"] and checks["ffmpeg"] and all(r[0] for r in rows[:-2])
    return dict(rows=rows, ready=ready)


class Machine:
    def __init__(self, worker):
        self.worker = worker
        self.pool = ThreadPoolExecutor(max_workers=1)
        self.lock = Lock()
        self.task = None
        self.last = None
        self.error = None

    def status(self, refresh=False):
        with self.lock:
            if self.task and self.task.done():
                try:
                    self.last = self.task.result()
                except Exception:
                    self.error = "Chưa kiểm tra được máy. Hãy thử lại."
                self.task = None
            if not self.task and (refresh or not (self.last or self.error)):
                self.error = None
                self.task = self.pool.submit(diagnose, self.worker)
            return dict(checking=bool(self.task), result=self.last, error=self.error)


@router.get("/machine")
def machine(request: Request):
    return request.app.state.machine.status()


@router.post("/machine")
def check(request: Request):
    return request.app.state.machine.status(refresh=True)


def cache_report(days, expected=None):
    try:
        if expected is None:
            data = config.prune_takes_cache(older_than_days=days, dry_run=True)
        else:
            with gpu_lock("Dọn bộ nhớ đệm giọng đọc", wait=False):
                data = config.prune_takes_cache(older_than_days=days, expected_bytes=expected)
    except BlockingIOError:
        raise HTTPException(409, "Đang tạo giọng. Chờ tạo xong rồi dọn lại.") from None
    except (OSError, ValueError):
        raise HTTPException(409, "Bộ nhớ đệm đã thay đổi. Kiểm tra lại dung lượng trước khi dọn.") from None
    return {k: data[k] for k in ("total_takes", "total_bytes", "freed_bytes", "removed_takes")}


@router.get("/cache")
def cache(days: Literal["0", "30", "90"] = "30"):
    return cache_report(int(days))


class Prune(BaseModel):
    days: Literal[0, 30, 90]
    expected_bytes: int = Field(gt=0)


@router.post("/cache")
def prune(body: Prune):
    return cache_report(body.days, body.expected_bytes)
