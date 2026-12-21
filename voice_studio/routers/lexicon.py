"""Local pronunciation dictionary and read-only project impact preview."""
from __future__ import annotations

import json

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from vidgen.voice_card import normalize_alias, valid_id

from ..api_voice_config import TextRoute, check_text
from ..chunker import ProsodicChunker
from ..config import REPO_ROOT, VOICES_DIR
from ..lexicon import Entry, Lexicon, WRITE_LOCK, load
from ..normalizer import VietnameseTextNormalizer
from ..voice_config import resolve_voice

router = APIRouter(prefix="/v1/lexicon", route_class=TextRoute)


@router.get("")
@router.get("/export")
def export() -> Lexicon:
    return load()


@router.post("/import")
def restore(data: Lexicon) -> Lexicon:
    with WRITE_LOCK:
        data.save()
    return data


@router.post("", status_code=201)
def create(entry: Entry) -> Entry:
    with WRITE_LOCK:
        data = load()
        if data.find(entry.id):
            raise HTTPException(409, "Mã mục từ đã tồn tại.")
        updated = data.change(entry.id, entry)
        updated.save()
        return updated.find(entry.id)


def _require(data: Lexicon, entry_id: str) -> Entry:
    entry = data.find(entry_id)
    if not entry:
        raise HTTPException(404, "Không tìm thấy mục từ.")
    return entry


@router.get("/{entry_id}")
def read(entry_id: str) -> Entry:
    return _require(load(), entry_id)


@router.put("/{entry_id}")
def update(entry_id: str, entry: Entry) -> Entry:
    with WRITE_LOCK:
        data = load()
        _require(data, entry_id)
        updated = data.change(entry_id, entry)
        updated.save()
        return updated.find(entry_id)


@router.delete("/{entry_id}")
def delete(entry_id: str) -> dict:
    with WRITE_LOCK:
        data = load()
        _require(data, entry_id)
        data.change(entry_id, None).save()
    return {"id": entry_id}


class Impact(BaseModel):
    project: str = Field(pattern=r"^[\w-]{1,128}$")
    entry: Entry
    remove: bool = False


def _project(slug: str):
    root = (REPO_ROOT / "projects").resolve()
    path = (root / slug / "project.json").resolve()
    if path.parent.parent != root or path.parent.name != slug or not path.is_file():
        raise HTTPException(404, "Không tìm thấy dự án.")
    try:
        project = json.loads(path.read_text(encoding="utf-8-sig"))
        scenes = project["scenes"]
        if not isinstance(scenes, list) or not all(isinstance(s, dict) for s in scenes):
            raise ValueError
    except (ValueError, KeyError, TypeError) as exc:
        raise HTTPException(422, "Không đọc được danh sách cảnh của dự án.") from exc
    voice = project.get("voice")
    name = voice.get("name") if isinstance(voice, dict) else voice
    if not isinstance(name, str) or not valid_id(normalize_alias(name)):
        name = "empire-nam"
    voice_id = resolve_voice(name, voices_dir=VOICES_DIR).voice_id
    pairs = [(str(s.get("id") or f"s{i}"), str(s["narration"]), s.get("voice"))
             for i, s in enumerate(scenes, 1) if s.get("narration")]
    if not pairs or any(v is not None and not isinstance(v, str) for _, _, v in pairs):
        raise HTTPException(422, "Kiểm tra lời đọc và giọng trong các cảnh của dự án.")
    return voice_id, pairs


@router.post("/impact")
def impact(req: Impact) -> dict:
    voice, scenes = _project(req.project)
    current = load()
    if req.remove:
        _require(current, req.entry.id)
    proposed = current.change(req.entry.id, None if req.remove else req.entry)

    def normalizer(rules):
        norm = VietnameseTextNormalizer(project=req.project, rules=rules)
        path = VOICES_DIR / voice / "lexicon.json"
        if valid_id(voice) and path.resolve().is_relative_to(VOICES_DIR.resolve()):
            norm.set_voice_lexicon(path)
        return norm

    chunks = ProsodicChunker(normalizer=normalizer(current), merge_short=False).chunk_scenes(scenes)
    future = normalizer(proposed)
    affected = []
    for chunk in chunks:
        before = chunk.normalized
        after = future.normalize(chunk.raw_text, voice_id=chunk.voice_id)
        if (before.voxcpm_text, before.vieneu_text) != (after.voxcpm_text, after.vieneu_text):
            check_text(chunk.scene_id, chunk.raw_text, before.voxcpm_text, after.voxcpm_text)
            affected.append(dict(scene_id=chunk.scene_id, index=chunk.index, raw_text=chunk.raw_text,
                                 before=before.voxcpm_text, after=after.voxcpm_text))
    return {"project": req.project, "total": len(chunks), "affected": affected}
