"""Voice inspector, explicit card edits and local sample uploads."""
from __future__ import annotations

import json
import math
import shutil
import subprocess
from collections import Counter
from dataclasses import asdict
from datetime import datetime
from pathlib import Path
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel, ConfigDict, Field, StrictBool

from vidgen.voice_card import CARD_FILE, atomic_json, load_card, normalize_alias
from .. import bank
from ..enroll import find_ffmpeg
from ..library import api
from ..library.voices import duration, profiles, public, sample_files
from ..rights import license_warning
from ..uploads import DUB_FORMATS, FORMATS, upload_path
from ..voice_config import resolve_voice

router = APIRouter(prefix="/v1", route_class=api.LibraryRoute)
MAX_BYTES = 100 * 1024**2


def _profile(voice_id):
    p = next(profiles(api.library.data, voice_id), None)
    if not p or p.dir.resolve() != p.dir or (p.dir / CARD_FILE).resolve().parent != p.dir:
        raise HTTPException(404, "Không tìm thấy giọng.")
    return p


def _projects(card):
    aliases = set(map(normalize_alias, card.aliases))
    for path in sorted(api.library.projects.glob("*/project.json")):
        if not path.resolve().is_relative_to(api.library.projects):
            continue
        try:
            doc = json.loads(path.read_text(encoding="utf-8-sig"))
            name = doc["voice"]["name"]
        except (OSError, ValueError, KeyError, TypeError):
            continue
        if not isinstance(name, str):
            continue
        if name == card.voice_id or (
            normalize_alias(name) in aliases and
            resolve_voice(name, voices_dir=api.library.data / "voices").voice_id == card.voice_id
        ):
            yield path.parent.name


def _mistakes(voice_id):
    counts = Counter()
    for chunk in api.library.voice_chunks(voice_id):
        if not isinstance(chunk, dict):
            continue
        selected = chunk.get("selected") or chunk.get("qa") or chunk
        errors = selected.get("mismatches") if isinstance(selected, dict) else None
        for error in errors if isinstance(errors, list) else ():
            if not isinstance(error, dict) or error.get("severity") != "critical":
                continue
            expected, heard = error.get("expected"), error.get("heard")
            if isinstance(expected, str) and isinstance(heard, (str, type(None))) and (expected or heard):
                counts[expected, heard or ""] += 1
    return [dict(expected=e, heard=h, count=n) for (e, h), n in counts.most_common()]


def _card(p):
    try:
        return load_card(p.dir.parent, p.voice_id, strict=True)
    except (ValueError, TypeError, OverflowError) as exc:
        raise HTTPException(409, "Thẻ giọng bị lỗi. Kiểm tra thẻ trước khi sửa.") from exc


def _settings(p, card):
    rights = card.rights
    return public(dict(
        voice_id=p.voice_id, status="approved" if card.status == "certified" else card.status,
        tuning=asdict(card.tuning),
        rights=dict(license=rights.license, note=rights.note, commercial_ok=rights.commercial_ok,
                    internal_only=rights.internal_only, rights_confirmed=p.extra.get("rights_confirmed") is True,
                    license_warning=license_warning(p)),
    ))


@router.get("/voices/{voice_id}")
def detail(voice_id: str):
    p = _profile(voice_id)
    card = _card(p)
    samples = []
    for aid, path, kind, label in sample_files(api.library.data, p):
        owner = path.relative_to(p.dir.parent).parts[0]
        samples.append(dict(asset_id=aid, kind=kind, label=label, duration_sec=duration(path),
                            shared_from=owner if owner != voice_id else None))
    return public(dict(
        **_settings(p, card), samples=samples,
        verdicts=[{k: row[k] for k in ("date", "verdict", "picked", "note") if isinstance(row.get(k), str)}
                  for row in card.human],
        mistakes=_mistakes(voice_id), projects=list(_projects(card)),
        prompt_text=getattr(p, "prompt_text", None), known_issues=card.known_issues,
    ))


class RightsPatch(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    commercial_ok: bool | None = None
    internal_only: bool | None = None
    license: str | None = Field(None, min_length=1, max_length=200)
    note: str | None = Field(None, max_length=2000)


class CardPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")
    confirm: StrictBool = False
    status: Literal["draft", "tested", "approved", "retired"] | None = None
    rights: RightsPatch | None = None


@router.patch("/voices/{voice_id}")
def patch(voice_id: str, body: CardPatch):
    if not body.confirm:
        raise HTTPException(400, "Cần xác nhận trước khi thay đổi thẻ giọng.")
    changes = body.rights.model_dump(exclude_none=True) if body.rights else {}
    if not (body.status or changes) or public(changes) != changes:
        raise HTTPException(400, "Chưa có thay đổi hợp lệ.")
    with bank.CARD_LOCK:
        p = _profile(voice_id)
        card = _card(p)
        path = p.dir / CARD_FILE
        raw = json.loads(path.read_text(encoding="utf-8-sig")) if path.exists() else asdict(card)
        if body.status:
            raw["status"] = "certified" if body.status == "approved" else body.status
        if changes:
            rights = raw.setdefault("rights", {})
            rights.update(changes)
            if rights.get("commercial_ok") and rights.get("internal_only"):
                raise HTTPException(400, "Giọng chỉ dùng nội bộ không thể dùng thương mại.")
        raw["updated_at"] = datetime.now().astimezone().isoformat()
        atomic_json(path, raw)
        return _settings(p, _card(p))


def _probe(path: Path):
    try:
        probe = shutil.which("ffprobe") or Path(find_ffmpeg()).with_name("ffprobe.exe")
        result = subprocess.run([
            str(probe), "-v", "error", "-protocol_whitelist", "file", "-format_whitelist",
            "wav,mp3,flac,mov,mp4,m4a,3gp,3g2,mj2", "-show_entries",
            "format=format_name,duration:stream=codec_type:stream_disposition=attached_pic",
            "-of", "json", str(path),
        ], capture_output=True, check=True, timeout=15)
        doc = json.loads(result.stdout)
        info = doc["format"]
        seconds = float(info["duration"])
        streams = {s["codec_type"] for s in doc["streams"] if not s.get("disposition", {}).get("attached_pic")}
        if path.suffix == ".mp4":
            if ("mp4" not in info["format_name"].split(",") or "video" not in streams
                    or not math.isfinite(seconds) or seconds <= 0):
                raise ValueError
            return seconds
        if (FORMATS[path.suffix] not in info["format_name"].split(",") or streams != {"audio"}
                or not math.isfinite(seconds) or seconds <= 0):
            raise ValueError
        return seconds
    except FileNotFoundError as exc:
        raise HTTPException(503, "Không tìm thấy FFprobe để kiểm tra tệp.") from exc
    except (ValueError, KeyError, TypeError, subprocess.SubprocessError) as exc:
        if path.suffix == ".mp4":
            raise HTTPException(415, "Không đọc được hình trong tệp MP4.") from exc
        raise HTTPException(400, "Không đọc được âm thanh. Kiểm tra nội dung và đuôi tệp.") from exc


@router.post("/uploads")
def upload(file: UploadFile = File(...)):
    if file.size is not None and file.size > MAX_BYTES:
        raise HTTPException(413, "Tệp vượt quá giới hạn 100 MiB.")
    suffix = Path(file.filename or "").suffix.lower()
    formats = FORMATS.keys() | DUB_FORMATS
    if suffix not in formats:
        raise HTTPException(415, "Chỉ nhận tệp WAV, MP3, M4A, FLAC, JSON, SRT hoặc MP4.")
    path = upload_path(uuid4().hex + suffix, formats=formats)
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".part" + suffix)
    try:
        with tmp.open("xb") as out:
            while block := file.file.read(1024**2):
                if out.tell() + len(block) > MAX_BYTES:
                    raise HTTPException(413, "Tệp vượt quá giới hạn 100 MiB.")
                out.write(block)
        seconds = None if suffix in {".json", ".srt"} else _probe(tmp)
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)
    return {"upload_id": path.name, "duration_sec": seconds}
