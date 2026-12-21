"""So A/B. Back up state/compare.sqlite3 with SQLite's .backup, independently of the index."""
from __future__ import annotations

import json
import secrets
import sqlite3
import subprocess
from contextlib import closing, contextmanager
from pathlib import Path
from typing import Literal

import httpx
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from starlette.concurrency import run_in_threadpool

from ..library import api
from ..library.voices import public
from ..loudness import measure

router = APIRouter(prefix="/v1/compare", route_class=api.LibraryRoute)


class Scope(BaseModel):
    project_id: str = Field(min_length=1)
    scene_id: str = Field(min_length=1)
    line_id: str = Field(min_length=1)


class Comparison(BaseModel):
    history_ids: tuple[str, str] | None = None
    take_ids: tuple[str, str] | None = None
    voices: tuple[str, str] | None = None
    text: str = ""
    blind: bool = True
    scope: Scope | None = None


class Choice(BaseModel):
    winner: Literal["A", "B"]
    reason: str = Field(default="", max_length=2000)


class Visibility(BaseModel):
    blind: bool


@contextmanager
def database():
    path = api.library.data / "state" / "compare.sqlite3"
    path.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("""CREATE TABLE IF NOT EXISTS sessions (
            id TEXT PRIMARY KEY, items TEXT NOT NULL, scope TEXT, blind INTEGER, choice TEXT)""")
        yield db


def load(sid):
    with database() as db:
        row = db.execute("SELECT items, scope, blind, choice FROM sessions WHERE id=?", (sid,)).fetchone()
    if not row:
        raise HTTPException(404, "Không tìm thấy phiên so A/B.")
    items, scope, blind, choice = row
    return dict(session_id=sid, items=json.loads(items), scope=json.loads(scope),
                blind=bool(blind), choice=json.loads(choice) if choice else None)


@router.get("/{session_id}")
def session(session_id: str):
    result = load(session_id)
    for item in result["items"]:
        item.pop("take_id")
        if result["blind"]:
            item["voice_name"] = None
    return public(result)


@router.post("/{session_id}/visibility")
def visibility(session_id: str, body: Visibility):
    with database() as db:
        db.execute("UPDATE sessions SET blind=? WHERE id=?", (body.blind, session_id))
    return session(session_id)


async def selection_api(request, method, path, **kwargs):
    # Stay in-process, using the same routes and validation as the project editor.
    transport = httpx.ASGITransport(app=request.app, raise_app_exceptions=False)
    async with httpx.AsyncClient(transport=transport, base_url="http://localhost") as client:
        response = await client.request(method, "/v1/" + path, **kwargs)
    if response.status_code in (404, 405):
        raise HTTPException(503, "Dịch vụ bản đọc và ghim câu chưa sẵn sàng hoặc bản đã bị xóa.")
    if not response.is_success:
        raise HTTPException(409, "Không thể đọc hoặc ghim bản này. Hãy kiểm tra lại câu và bản đọc.")
    try:
        result = response.json()
    except ValueError:
        result = None
    if not isinstance(result, dict):
        raise HTTPException(502, "Dịch vụ ghim trả về dữ liệu không hợp lệ.")
    return result


@router.post("/{session_id}/choice")
async def choose(request: Request, session_id: str, body: Choice):
    data = load(session_id)
    if data["scope"]:
        winner = next(i for i in data["items"] if i["label"] == body.winner)
        pin = await selection_api(request, "PUT", "pins", json={
            **data["scope"], "take_id": winner["take_id"], "reason": body.reason,
        })
        if pin.get("take_id") != winner["take_id"] or pin.get("scope") != data["scope"]:
            raise HTTPException(502, "Chưa xác nhận được bản ghim đúng câu.")
    with database() as db:
        db.execute("UPDATE sessions SET choice=? WHERE id=?", (body.model_dump_json(), session_id))
    return session(session_id)


def audio(row):
    return row["assets"].get("wav") or row["assets"].get("mp3")


def existing(body):
    if body.history_ids:
        rows = [api.detail(hid) for hid in body.history_ids]
    else:
        text = " ".join(body.text.split())
        if not text or not all(v.strip() and public(v) for v in body.voices):
            raise HTTPException(400, "Cần lời đọc và hai giọng để so.")
        history = api.library.history(kind="speak", limit=2**31)["items"]
        rows = []
        used = set()
        for voice in body.voices:
            match = next((row for row in history if row["voice_id"] == voice
                          and " ".join((row["text"] or "").split()) == text
                          and audio(row) and audio(row) not in used), None)
            rows.append(match)
            if match:
                used.add(audio(match))
        if not all(rows):
            return {"needs_creation": True, "history_ids": [r and r["history_id"] for r in rows]}
    return rows


def save(rows, scope, blind):
    if not all(audio(r) for r in rows):
        raise HTTPException(404, "Không tìm thấy tệp WAV hoặc MP3 của bản đọc.")
    if audio(rows[0]) == audio(rows[1]):
        raise HTTPException(400, "Hãy chọn hai bản đọc khác nhau.")
    if secrets.randbelow(2):
        rows.reverse()
    items = []
    for label, row in zip("AB", rows):
        aid = audio(row)
        # Resolve through the exact same allow-list as playback, including take assets.
        path = Path(api.asset(aid).path)
        if path.suffix.lower() not in {".wav", ".mp3"}:
            raise HTTPException(404, "Tệp âm thanh không còn trong thư viện.")
        try:
            lufs, duration = measure(aid, path)
        except (OSError, ValueError, subprocess.SubprocessError) as exc:
            raise HTTPException(422, "Không đo được độ lớn. Kiểm tra FFmpeg và tệp âm thanh "
                                     "(cần ít nhất 0,4 giây có tiếng).") from exc
        items.append(dict(label=label, asset_id=aid, lufs=lufs, duration_sec=duration,
                          voice_name=row.get("voice_name") or row.get("voice_id") or "Chưa rõ giọng",
                          take_id=row.get("take_id")))
    # Only attenuate: no extra clipping, no time stretch or dynamics processing.
    target = min(i["lufs"] for i in items)
    for item in items:
        item["gain_db"] = round(target - item["lufs"], 2)
    sid = secrets.token_hex(16)
    with database() as db:
        db.execute("INSERT INTO sessions VALUES (?,?,?,?,NULL)",
                   (sid, json.dumps(items), json.dumps(scope), blind))
    return session(sid)


@router.post("")
async def create(request: Request, body: Comparison):
    if sum(bool(v) for v in (body.history_ids, body.take_ids, body.voices)) != 1:
        raise HTTPException(400, "Chọn một cặp bản đọc hoặc một cặp giọng.")
    scope = body.scope.model_dump() if body.scope else None
    if body.take_ids:
        result = await selection_api(request, "GET", "takes", params=scope)
        takes = {t["take_id"]: t for t in result.get("takes", [])}
        if not all(tid in takes for tid in body.take_ids):
            raise HTTPException(404, "Không tìm thấy đủ hai bản đọc.")
        rows = [takes[tid] for tid in body.take_ids]
        if rows[0].get("scope") == rows[1].get("scope"):
            scope = scope or rows[0].get("scope")
        if scope and any(r.get("scope") != scope for r in rows):
            raise HTTPException(409, "Hai bản phải thuộc cùng câu để ghim.")
    else:
        rows = await run_in_threadpool(existing, body)
        if isinstance(rows, dict):
            return rows
        if scope:
            for row in rows:
                res = await selection_api(request, "GET", "takes", params={
                    **scope, "history_id": row["history_id"]})
                matches = [t for t in res.get("takes", []) if t.get("scope") == scope
                           and audio(row) and audio(row) in t["assets"].values()]
                if len(matches) != 1:
                    raise HTTPException(409, "Không xác định được bản để ghim cho câu này.")
                row["take_id"] = matches[0]["take_id"]
    return await run_in_threadpool(save, rows, scope, body.blind)
