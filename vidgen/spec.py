"""Load and validate project.json into a Project dataclass with defaults filled in."""
from __future__ import annotations

import json
import re
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from voicecard.terms import TermError, load_terms

ASPECTS = {"9:16": (1080, 1920), "16:9": (1920, 1080), "1:1": (1080, 1080)}

# Scene kinds. Every template implements the core six; the rest are optional and a template
# should render a sensible generic layout (its `default` case) for kinds it does not style.
CORE_KINDS = ("hook", "points", "stat", "quote", "image", "outro")
EXTRA_KINDS = ("compare", "timeline", "chart", "table", "checklist", "score", "ranking", "gallery",
               "map", "formula", "website", "alert", "profile", "specs", "steps", "cards",
               # explainer beats used by Empire formats (other templates fall back to their default layout)
               "predict", "explain", "answer")
KINDS = CORE_KINDS + EXTRA_KINDS

# Whole-script narration with pause compression and voice mastering.
# provider "auto": Gemini Aoede when GEMINI_API_KEY exists, otherwise Edge HoaiMy.
# Reference-inspired defaults do not identify the voice used in third-party videos.
# name "auto" resolves per provider; rate/pitch support is provider-specific (see tts.py).
DEFAULT_VOICE = {"provider": "auto", "name": "auto", "rate": "+4%", "pitch": "-5Hz",
                 "continuous": True, "pause": 0.7, "master": "auto"}
STUDIO_VOICE_PROVIDERS = ("studio", "voxcpm2", "vieneu")
DEFAULT_MUSIC = {"file": "auto", "volume": 0.32, "mood": None}   # gain applied to a bed normalised to -18 LUFS (~-22 dB under voice)
DEFAULT_IMAGES = {"provider": "auto", "style": None, "quality": "medium", "seed": None}   # defaults for image.prompt blocks
DEFAULT_VIDEOS = {"provider": None, "model": None, "style": None, "camera": None, "optics": None,
                  "aperture": None, "style_preset": None, "duration": 5, "seed": None}    # defaults for image.video_prompt blocks
MEDIA_KEYS = ("url", "path", "query", "video_query", "video_url", "prompt", "video_prompt", "website")


class SpecError(ValueError):
    """Raised when project.json is invalid; message names the offending field."""


@dataclass
class Scene:
    id: str
    kind: str
    narration: str
    data: dict[str, Any] = field(default_factory=dict)
    image: dict[str, Any] | None = None          # single media block (image / video / website / prompt / video_prompt)
    images: list[dict[str, Any]] = field(default_factory=list)   # gallery media blocks
    emphasis: list[str] = field(default_factory=list)
    sfx_cues: list[dict[str, Any]] = field(default_factory=list)
    voice: str | None = None
    target_duration: float | None = None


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
    sfx: bool | str
    brand: dict[str, Any]
    scenes: list[Scene]
    root: Path
    raw: dict[str, Any] = field(default_factory=dict)
    theme: dict[str, Any] = field(default_factory=dict)   # {"vars": {"--red": "#c00"}, "css": "..."} injected last
    images: dict[str, Any] = field(default_factory=dict)  # provider / style / quality / seed defaults for AI images
    videos: dict[str, Any] = field(default_factory=dict)  # provider / model / camera / optics defaults for AI videos
    stage: dict[str, Any] = field(default_factory=dict)   # fixed elements shared by every scene (e.g. compare sides)
    mascot: dict[str, Any] = field(default_factory=dict)  # {"poses": {pose: path|url}} or {"prompt": ..., "provider": ...}
    hook_variants: list[dict[str, Any]] = field(default_factory=list)  # alternative opening scenes for A/B hook testing
    renderer: str = "html"
    voice_user: dict[str, Any] = field(default_factory=dict)           # raw user-declared voice fields before defaults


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


def _parse_scene(item: Any, index: int, *, allow_free_kinds: bool = False) -> Scene:
    where = f"scenes[{index}]"
    if not isinstance(item, dict):
        raise SpecError(f"{where}: must be an object")
    scene_id = str(item.get("id") or f"s{index + 1}")
    kind = str(item.get("kind") or "points").strip()
    if not kind:
        raise SpecError(f"{where}: 'kind' must be a non-empty string")
    if not allow_free_kinds and kind not in KINDS:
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
    sfx_cues_raw = item.get("sfx_cues") or []
    if not isinstance(sfx_cues_raw, list) or any(not isinstance(c, dict) or not c.get("type") for c in sfx_cues_raw):
        raise SpecError(f"{where}: 'sfx_cues' must be a list of objects with 'type' (e.g. {{\"type\": \"ding\", \"at\": \"...\"}})")
    sc_voice_raw = item.get("voice")
    if sc_voice_raw is not None and (not isinstance(sc_voice_raw, str) or not sc_voice_raw.strip()):
        raise SpecError(f"{where}: 'voice' must be a non-empty string when provided")
    sc_voice = sc_voice_raw.strip() if isinstance(sc_voice_raw, str) else None
    td_raw = item.get("target_duration")
    sc_target_dur: float | None = None
    if td_raw is not None:
        if isinstance(td_raw, bool) or not isinstance(td_raw, (int, float)) or float(td_raw) <= 0:
            raise SpecError(f"{where}: 'target_duration' must be a positive number (seconds)")
        sc_target_dur = float(td_raw)
    reserved = {"id", "kind", "narration", "image", "images", "emphasis", "sfx_cues", "voice", "target_duration"}
    data = {k: v for k, v in item.items() if k not in reserved}
    return Scene(id=scene_id, kind=kind, narration=narration, data=data, image=image, images=images,
                 emphasis=[str(e) for e in emphasis], sfx_cues=[dict(c) for c in sfx_cues_raw],
                 voice=sc_voice, target_duration=sc_target_dur)


def parse_project(data: dict[str, Any], root: Path) -> Project:
    if not isinstance(data, dict):
        raise SpecError("project: top level must be an object")
    title = _require_str(data, "title", "project")
    renderer = data.get("renderer", "html")
    if renderer not in ("html", "remotion"):
        raise SpecError("project: renderer must be 'html' or 'remotion'")
    aspect = str(data.get("aspect") or "9:16")
    if aspect not in ASPECTS:
        raise SpecError(f"project: aspect '{aspect}' not in {list(ASPECTS)}")
    width, height = ASPECTS[aspect]
    fps = int(data.get("fps") or 30)
    if fps < 1 or fps > 60:
        raise SpecError("project: fps must be between 1 and 60")
    voice_user = dict(data.get("voice") or {})
    voice = {**DEFAULT_VOICE, **voice_user}
    if str(voice.get("provider") or "").strip().lower() in STUDIO_VOICE_PROVIDERS:
        if voice.setdefault("check", "strict") not in ("strict", "warn", "off"):
            raise SpecError("voice.check phải là strict, warn hoặc off.")
        if "fallback" in voice and voice["fallback"] != "edge":
            raise SpecError("voice.fallback chỉ nhận edge. Bỏ trường này để dừng khi có lỗi.")
        try:
            load_terms(voice.get("terms"), voice.get("packs", []))
        except TermError as exc:
            raise SpecError(f"voice.terms / voice.packs: {exc}") from exc
        if voice.get("engine") in ("voxcpm2", "vieneu"):
            voice["model"] = voice["engine"]
        if "rate" not in voice_user:
            voice["rate"] = "+0%"
        if "pitch" not in voice_user:
            voice["pitch"] = "+0Hz"
        if "pause" not in voice_user:
            voice["pause"] = None
    music = {**DEFAULT_MUSIC, **(data.get("music") or {})}
    images = {**DEFAULT_IMAGES, **(data.get("images") or {})}
    videos = {**DEFAULT_VIDEOS, **(data.get("videos") or {})}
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
    hook_variants = data.get("hook_variants") or []
    if not isinstance(hook_variants, list) or any(not isinstance(hv, dict) for hv in hook_variants):
        raise SpecError("project: 'hook_variants' must be a list of scene objects")
    template = str(data.get("template") or ("empire/remotion" if renderer == "remotion" else "news/light"))
    free_kinds = template in ("bespoke", "creative")
    scenes_raw = data.get("scenes")
    if not isinstance(scenes_raw, list) or not scenes_raw:
        raise SpecError("project: 'scenes' must be a non-empty list")
    scenes = [_parse_scene(item, i, allow_free_kinds=free_kinds) for i, item in enumerate(scenes_raw)]
    ids = [s.id for s in scenes]
    if len(set(ids)) != len(ids):
        raise SpecError("project: scene ids must be unique")
    sfx_raw = data.get("sfx", True)
    if isinstance(sfx_raw, bool):
        sfx_val: bool | str = sfx_raw
    elif isinstance(sfx_raw, str):
        sfx_str = sfx_raw.strip().lower()
        sfx_val = False if sfx_str in ("false", "none", "off", "0", "") else (
            sfx_str if sfx_str in ("rich", "studio") else True
        )
    else:
        sfx_val = bool(sfx_raw)
    return Project(
        title=title,
        slug=str(data.get("slug") or slugify(title)),
        template=template,
        aspect=aspect, width=width, height=height, fps=fps,
        voice=voice, music=music, sfx=sfx_val,
        brand=dict(data.get("brand") or {}),
        scenes=scenes, root=root, raw=data, theme=theme, images=images, videos=videos,
        stage=stage, mascot=mascot, hook_variants=[dict(hv) for hv in hook_variants], renderer=renderer,
        voice_user=voice_user,
    )


def load_project(path: str | Path) -> Project:
    path = Path(path)
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SpecError(f"{path}: invalid JSON at line {exc.lineno}: {exc.msg}") from exc
    return parse_project(data, root=path.parent)
