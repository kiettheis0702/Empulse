"""Load and validate project.json into a Project dataclass with defaults filled in."""
from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

ASPECTS = {"9:16": (1080, 1920), "16:9": (1920, 1080), "1:1": (1080, 1080)}

# Scene kinds. Every template implements the core six; the rest are optional and a template
# should render a sensible generic layout (its `default` case) for kinds it does not style.
CORE_KINDS = ("hook", "points", "stat", "quote", "image", "outro")
EXTRA_KINDS = ("compare", "timeline", "chart", "table", "checklist", "score", "ranking", "gallery",
               "map", "formula", "website", "alert", "profile", "specs", "steps", "cards")
KINDS = CORE_KINDS + EXTRA_KINDS

# Whole-script narration with pause compression and voice mastering.
# provider "auto": Gemini Aoede when GEMINI_API_KEY exists, otherwise Edge HoaiMy.
# Reference-inspired defaults do not identify the voice used in third-party videos.
# name "auto" resolves per provider; rate/pitch support is provider-specific (see tts.py).
DEFAULT_VOICE = {"provider": "auto", "name": "auto", "rate": "+4%", "pitch": "-5Hz",
                 "continuous": True, "pause": 0.7, "master": True}
DEFAULT_MUSIC = {"file": "auto", "volume": 0.32, "mood": None}   # gain applied to a bed normalised to -18 LUFS (~-22 dB under voice)
DEFAULT_IMAGES = {"provider": "auto", "style": None, "quality": "medium", "seed": None}   # defaults for image.prompt blocks
MEDIA_KEYS = ("url", "path", "query", "video_query", "video_url", "prompt", "website")


class SpecError(ValueError):
    """Raised when project.json is invalid; message names the offending field."""


@dataclass
class Scene:
    id: str
    kind: str
    narration: str
    data: dict[str, Any] = field(default_factory=dict)
    image: dict[str, Any] | None = None          # single media block (image / video / website / prompt)
    images: list[dict[str, Any]] = field(default_factory=list)   # gallery media blocks
    emphasis: list[str] = field(default_factory=list)


@dataclass
class Project:
    title: str
    slug: str
    template: str
    aspect: str
    width: int
    height: int
    fps: int
    voice: dict[str, Any]
    music: dict[str, Any]
    sfx: bool
    brand: dict[str, Any]
    scenes: list[Scene]
    root: Path
    raw: dict[str, Any] = field(default_factory=dict)
    theme: dict[str, Any] = field(default_factory=dict)   # {"vars": {"--red": "#c00"}, "css": "..."} injected last
    images: dict[str, Any] = field(default_factory=dict)  # provider / style / quality / seed defaults for AI images
    stage: dict[str, Any] = field(default_factory=dict)   # fixed elements shared by every scene (e.g. compare sides)
    mascot: dict[str, Any] = field(default_factory=dict)  # {"poses": {pose: path|url}} or {"prompt": ..., "provider": ...}


def slugify(text: str, max_len: int = 60) -> str:
    """ASCII slug from Vietnamese text, e.g. 'Tuoi 24 cua Hoa hau' with diacritics removed."""
    text = text.replace("đ", "d").replace("Đ", "D")
    text = unicodedata.normalize("NFD", text)
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    text = re.sub(r"[^A-Za-z0-9]+", "-", text).strip("-").lower()
    text = re.sub(r"-{2,}", "-", text)
    return text[:max_len].strip("-") or "video"


def _require_str(data: dict, key: str, where: str) -> str:
    value = data.get(key)
    if not isinstance(value, str) or not value.strip():
        raise SpecError(f"{where}: '{key}' must be a non-empty string")
    return value.strip()


def _media_block(value: Any, where: str) -> dict[str, Any]:
    if isinstance(value, str):
        value = {"url": value} if value.startswith(("http://", "https://")) else {"path": value}
    if not isinstance(value, dict):
        raise SpecError(f"{where}: must be an object with one of {', '.join(MEDIA_KEYS)} (+ optional credit, caption)")
    if not any(value.get(k) for k in MEDIA_KEYS):
        raise SpecError(f"{where}: needs one of {', '.join(MEDIA_KEYS)}")
    return value


def _parse_scene(item: Any, index: int) -> Scene:
    where = f"scenes[{index}]"
    if not isinstance(item, dict):
        raise SpecError(f"{where}: must be an object")
    scene_id = str(item.get("id") or f"s{index + 1}")
    kind = str(item.get("kind") or "points")
    if kind not in KINDS:
        raise SpecError(f"{where}: unknown kind '{kind}', allowed: {', '.join(KINDS)}")
    narration = _require_str(item, "narration", where)
    image = item.get("image")
    if image is not None:
        image = _media_block(image, f"{where}.image")
    images_raw = item.get("images") or []
    if not isinstance(images_raw, list):
        raise SpecError(f"{where}: 'images' must be a list")
    images = [_media_block(v, f"{where}.images[{i}]") for i, v in enumerate(images_raw)]
    emphasis = item.get("emphasis") or []
    if not isinstance(emphasis, list):
        raise SpecError(f"{where}: 'emphasis' must be a list of strings")
    reserved = {"id", "kind", "narration", "image", "images", "emphasis"}
    data = {k: v for k, v in item.items() if k not in reserved}
    return Scene(id=scene_id, kind=kind, narration=narration, data=data, image=image, images=images,
                 emphasis=[str(e) for e in emphasis])


def parse_project(data: dict[str, Any], root: Path) -> Project:
    if not isinstance(data, dict):
        raise SpecError("project: top level must be an object")
    title = _require_str(data, "title", "project")
    aspect = str(data.get("aspect") or "9:16")
    if aspect not in ASPECTS:
        raise SpecError(f"project: aspect '{aspect}' not in {list(ASPECTS)}")
    width, height = ASPECTS[aspect]
    fps = int(data.get("fps") or 30)
    if fps < 1 or fps > 60:
        raise SpecError("project: fps must be between 1 and 60")
    voice = {**DEFAULT_VOICE, **(data.get("voice") or {})}
    music = {**DEFAULT_MUSIC, **(data.get("music") or {})}
    images = {**DEFAULT_IMAGES, **(data.get("images") or {})}
    theme = data.get("theme") or {}
    if not isinstance(theme, dict) or not isinstance(theme.get("vars", {}), dict):
        raise SpecError("project: 'theme' must be an object like {\"vars\": {\"--red\": \"#c00\"}, \"css\": \"...\"}")
    stage = data.get("stage") or {}
    if not isinstance(stage, dict):
        raise SpecError("project: 'stage' must be an object, e.g. {\"left\": {\"name\": \"iPhone\"}, \"right\": {\"name\": \"Android\"}}")
    mascot = data.get("mascot") or {}
    if not isinstance(mascot, dict) or (mascot and not (mascot.get("poses") or mascot.get("prompt"))):
        raise SpecError("project: 'mascot' must be {\"poses\": {\"neutral\": \"file.png\", ...}} or {\"prompt\": \"...\"}")
    if not isinstance(mascot.get("poses", {}), dict):
        raise SpecError("project: mascot.poses must map pose name -> image path/url")
    scenes_raw = data.get("scenes")
    if not isinstance(scenes_raw, list) or not scenes_raw:
        raise SpecError("project: 'scenes' must be a non-empty list")
    scenes = [_parse_scene(item, i) for i, item in enumerate(scenes_raw)]
    ids = [s.id for s in scenes]
    if len(set(ids)) != len(ids):
        raise SpecError("project: scene ids must be unique")
    return Project(
        title=title,
        slug=str(data.get("slug") or slugify(title)),
        template=str(data.get("template") or "news/light"),
        aspect=aspect, width=width, height=height, fps=fps,
        voice=voice, music=music, sfx=bool(data.get("sfx", True)),
        brand=dict(data.get("brand") or {}),
        scenes=scenes, root=root, raw=data, theme=theme, images=images, stage=stage, mascot=mascot,
    )


def load_project(path: str | Path) -> Project:
    path = Path(path)
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SpecError(f"{path}: invalid JSON at line {exc.lineno}: {exc.msg}") from exc
    return parse_project(data, root=path.parent)
