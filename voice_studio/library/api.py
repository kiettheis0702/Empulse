"""Same-origin endpoints for Studio v2."""
from __future__ import annotations

import html
import re
import sqlite3
from pathlib import Path
from urllib.parse import unquote

from fastapi import APIRouter, HTTPException, Query
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, HTMLResponse
from fastapi.routing import APIRoute
from starlette.exceptions import HTTPException as StarletteError
from starlette.staticfiles import StaticFiles

from ..config import REPO_ROOT, STUDIO_DATA_ROOT
from .index import Library
from .voices import list_voices, profiles, sample_files, samples


class LibraryRoute(APIRoute):
    """Keep validation and storage errors local to this router."""

    def get_route_handler(self):
        handler = super().get_route_handler()

        async def handle(request):
            try:
                return await handler(request)
            except RequestValidationError as exc:
                raise HTTPException(400, "Tham số truy vấn không hợp lệ") from exc
            except (OSError, sqlite3.Error) as exc:
                raise HTTPException(503, "Không thể truy cập thư viện giọng") from exc

        return handle


router = APIRouter(prefix="/v1", route_class=LibraryRoute)
library = Library(STUDIO_DATA_ROOT, REPO_ROOT / "projects")
MEDIA = {".wav": "audio/wav", ".mp3": "audio/mpeg", ".srt": "application/x-subrip",
         ".html": "text/html", ".mp4": "video/mp4"}


@router.get("/library/voices")
def voices(include_retired: bool = False):
    return {"voices": list_voices(library.data, include_retired)}


@router.get("/voices/{voice_id}/samples")
def voice_samples(voice_id: str):
    profile = next(profiles(library.data, voice_id), None)
    if not profile:
        raise HTTPException(404, "Không tìm thấy giọng")
    return {"samples": samples(library.data, profile)}


@router.get("/history")
def history(voice_id: str = "", project: str = "", kind: str = "", q: str = "",
            cursor: str = "", limit: int = Query(50, ge=1), debug: bool = False):
    try:
        return library.history(voice_id, project, kind, q, cursor, limit, debug)
    except ValueError as exc:
        raise HTTPException(400, "Mốc phân trang không hợp lệ") from exc


@router.get("/history/{history_id}")
def detail(history_id: str, debug: bool = False):
    row = library.detail(history_id, debug)
    if not row:
        raise HTTPException(404, "Không tìm thấy bản đọc")
    return row


@router.post("/library/reindex")
def reindex():
    return library.sync()


# Generated review pages use quoted audio/source src and download href attributes.
_REVIEW_LINK = re.compile(r"""(<(?:audio|video|source|a)\b[^<>]*?)\s+(src|href)\s*=\s*(["'])(.*?)\3""", re.I)


def _review_html(page: Path, review_id: str) -> str:
    media = {}

    def rewrite(match):
        tag, attr, _, value = match.groups()
        ref = unquote(html.unescape(value).split("#", 1)[0].split("?", 1)[0])
        item = library.review_media(page, ref)
        if not item:
            return tag
        aid, path = item
        media[aid] = path
        return f'{tag} {attr}="/v1/assets/{aid}"'

    result = _REVIEW_LINK.sub(rewrite, page.read_text(encoding="utf-8-sig", errors="replace"))
    if media:
        library.register_review_media(review_id, media)
    return result


@router.get("/assets/{asset_id}")
def asset(asset_id: str):
    path = None
    if re.fullmatch("a_[a-f0-9]{20}", asset_id):
        path = library.asset(asset_id)
        if not path:
            from ..selections import Selections
            path = Selections(library.data).asset(asset_id)
        if not path:
            path = next((file for p in profiles(library.data)
                         for aid, file, _, _ in sample_files(library.data, p) if aid == asset_id), None)
    if not path or path.suffix.lower() not in MEDIA:
        raise HTTPException(404, "Không tìm thấy tệp")
    headers = {"X-Content-Type-Options": "nosniff"}
    if path.suffix.lower() == ".html":
        headers["Content-Security-Policy"] = "sandbox allow-scripts"
        return HTMLResponse(_review_html(path, asset_id), headers=headers)
    # Starlette FileResponse handles byte ranges (including suffixes and 416).
    return FileResponse(path, media_type=MEDIA[path.suffix.lower()], headers=headers)


class StudioFiles(StaticFiles):
    def __init__(self, directory: Path):
        super().__init__(directory=directory, check_dir=False)

    async def check_config(self):
        # A separate frontend build is optional on API-only checkouts.
        pass

    async def get_response(self, path, scope):
        if not (Path(self.directory) / "index.html").is_file():
            return HTMLResponse('<html lang="vi"><meta charset="utf-8"><p>Giao diện mới chưa được build</p></html>',
                                headers={"Cache-Control": "no-store"})
        try:
            response = await super().get_response(path, scope)
        except StarletteError as exc:
            if exc.status_code != 404 or Path(path).suffix or "assets" in Path(path).parts:
                raise
            response = await super().get_response("index.html", scope)
        response.headers["Cache-Control"] = (
            "public, max-age=31536000, immutable" if re.search(r"-[\w-]{8,}\.\w+$", path)
            else "no-cache"
        )
        return response
