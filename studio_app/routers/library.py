import asyncio
import base64
from contextlib import asynccontextmanager
import os
import subprocess

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import FileResponse, Response

from ..library import Library


@asynccontextmanager
async def lifespan(app):
    library = app.state.video_library = Library(app.state.chat_runner.repo)
    try:
        yield
    finally:
        await asyncio.to_thread(library.close)
        del app.state.video_library


router = APIRouter(prefix="/v1/videos-library", lifespan=lifespan)
HEADERS = {"X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"}


def _listing(request, refresh=False):
    state = request.app.state
    active = {job["slug"].casefold() for job in state.chat_runner.lane.active() if job["state"] == "running"}
    return state.video_library.listing(active, refresh=refresh)


@router.get("")
def videos(request: Request):
    return _listing(request)


@router.post("/refresh", status_code=202)
def refresh(request: Request):
    return _listing(request, refresh=True)


def _media(request: Request, id: str):
    try:
        entry = request.app.state.video_library.media(id)
        entry.check()
        return entry
    except (KeyError, OSError, RuntimeError):
        raise HTTPException(404, "Không còn tệp") from None


@router.get("/media/{id}")
def media(download: bool = False, entry=Depends(_media)):
    return FileResponse(entry.path, headers=HEADERS, filename=entry.path.name if download else None)


@router.get("/media/{id}/poster")
def poster(entry=Depends(_media)):
    if not entry.poster:
        raise HTTPException(404, "Không còn tệp")
    return Response(base64.b64decode(entry.poster), media_type="image/jpeg", headers=HEADERS)


@router.get("/media/{id}/srt")
def subtitles(request: Request, id: str):
    try:
        path = request.app.state.video_library.media(id).check(subtitle=True)
    except (KeyError, OSError, RuntimeError):
        raise HTTPException(404, "Không còn tệp") from None
    return FileResponse(path, headers=HEADERS, media_type="application/x-subrip", filename=path.name)


def _explorer_path(path):
    # Explorer does not consistently understand extended Win32 paths. Prefer a
    # normal path, falling back to a short alias on volumes that support it.
    if os.name != "nt":
        return str(path)
    import ctypes
    normal = str(path).removeprefix("\\\\?\\")
    if normal.startswith("UNC\\"):
        normal = "\\\\" + normal[4:]
    if len(normal.encode("utf-16-le")) < 520:
        return normal
    buf = ctypes.create_unicode_buffer(32768)
    if ctypes.windll.kernel32.GetShortPathNameW(str(path), buf, len(buf)):
        return buf.value.removeprefix("\\\\?\\")
    return normal


@router.post("/media/{id}/reveal")
def reveal(entry=Depends(_media)):
    try:
        subprocess.Popen(["explorer.exe", "/select,", _explorer_path(entry.path)], shell=False)
    except OSError:
        raise HTTPException(503, "Không mở được File Explorer.") from None
    return {"ok": True}
