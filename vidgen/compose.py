"""Turn (project, scene, timing, media) + a template into a self-contained scene HTML file."""
from __future__ import annotations

import json
from dataclasses import asdict
from pathlib import Path
from typing import Any

from .assets import MediaAsset
from .spec import Project, Scene
from .timing import SceneTiming
from .voice_markup import strip_voice_markup

ROOT = Path(__file__).resolve().parent.parent
TEMPLATES_DIR = ROOT / "templates"
SHARED_DIR = TEMPLATES_DIR / "_shared"
HEAD_MARKER = "<!--VIDGEN_HEAD-->"
SHARED_TOKEN = "{{SHARED}}"
PROJECT_TOKEN = "{{PROJECT}}"   # project folder (e.g. per-video visual.js loaded by Empire format templates)
CREATIVE = "creative"


class ComposeError(RuntimeError):
    pass


def template_dir(name: str) -> Path:
    d = TEMPLATES_DIR / Path(*name.split("/"))
    if not (d / "template.html").exists():
        available = ", ".join(t for t, _ in list_templates()) or "(none)"
        raise ComposeError(f"template '{name}' not found. Available: {available}")
    return d


def load_meta(name: str) -> dict[str, Any]:
    if name == CREATIVE:
        p = TEMPLATES_DIR / CREATIVE / "template.json"
    else:
        p = template_dir(name) / "template.json"
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))
    return {}


def list_templates() -> list[tuple[str, dict[str, Any]]]:
    out = []
    for html in sorted(TEMPLATES_DIR.rglob("template.html")):
        rel = html.parent.relative_to(TEMPLATES_DIR).as_posix()
        if rel.startswith("_"):
            continue
        meta_path = html.parent / "template.json"
        meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {}
        out.append((rel, meta))
    return out


def _json_script(obj: Any) -> str:
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def timing_dict(t: SceneTiming, start: float, total: float) -> dict[str, Any]:
    return {
        "id": t.id, "start": start, "total": total, "duration": t.duration,
        "voice_offset": t.voice_offset, "voice_duration": t.voice_duration,
        "words": [asdict(w) for w in t.words],
        "cues": [{"t0": c.t0, "t1": c.t1, "words": [asdict(w) for w in c.words]} for c in t.cues],
        "envelope": t.envelope, "env_rate": 20,
    }


def media_dict(m: MediaAsset | None) -> dict[str, Any] | None:
    if m is None:
        return None
    return {"url": m.path.resolve().as_uri(), "kind": m.kind, "credit": m.credit, "source": m.source, "caption": m.caption}


def head_block(project: Project, scene: Scene, timing: SceneTiming, media: MediaAsset | None,
               total: float, gallery: list[MediaAsset] | None = None, mascot: dict[str, Path] | None = None,
               timeline: list[SceneTiming] | None = None,
               all_media: dict[str, MediaAsset | None] | None = None,
               all_gallery: dict[str, list[MediaAsset]] | None = None) -> str:
    fonts_url = (SHARED_DIR / "fonts").as_uri()
    base_css = (SHARED_DIR / "base.css").read_text(encoding="utf-8").replace("{{FONTS}}", fonts_url)
    runtime = (SHARED_DIR / "runtime.js").read_text(encoding="utf-8").replace(SHARED_TOKEN, SHARED_DIR.as_uri())
    motion_kit_path = SHARED_DIR / "motion-kit.js"
    motion_kit = ("\n" + motion_kit_path.read_text(encoding="utf-8")) if motion_kit_path.is_file() else ""
    proj = {"title": project.title, "slug": project.slug, "template": project.template, "aspect": project.aspect,
            "brand": project.brand, "scene_count": len(project.scenes),
            "stage": getattr(project, "stage", None) or {},
            "mascot": {pose: p.resolve().as_uri() for pose, p in (mascot or {}).items()},
            "scene_index": next(i for i, s in enumerate(project.scenes) if s.id == scene.id)}
    sc = {"id": scene.id, "kind": scene.kind, "narration": strip_voice_markup(scene.narration), "data": scene.data,
          "emphasis": scene.emphasis, "image": scene.image, "images": scene.images}
    m = media_dict(media)
    img = m if (m and m["kind"] == "image") else None
    render = {"width": project.width, "height": project.height, "fps": project.fps}
    # every scene sees the whole video's scene boundaries and full scene data (`__ALL_SCENES`),
    # so `bespoke` (`film.js`) can choreograph seamless cross-scene 3D cameras, UI flows & transitions
    tl_list = timeline or [timing]
    tl_map = {t.id: t for t in tl_list}
    scenes_tl = [{"id": t.id, "start": t.start, "duration": t.duration} for t in tl_list]
    all_scenes = []
    for idx, s_item in enumerate(project.scenes):
        st = tl_map.get(s_item.id)
        s_media = all_media.get(s_item.id) if all_media is not None else (media if s_item.id == scene.id else None)
        s_gal = all_gallery.get(s_item.id) if all_gallery is not None else (gallery if s_item.id == scene.id else None)
        all_scenes.append({
            "index": idx,
            "id": s_item.id,
            "kind": s_item.kind,
            "narration": strip_voice_markup(s_item.narration),
            "data": s_item.data,
            "emphasis": s_item.emphasis,
            "start": st.start if st else 0.0,
            "duration": st.duration if st else 0.0,
            "end": round((st.start + st.duration) if st else 0.0, 4),
            "voice_offset": st.voice_offset if st else 0.0,
            "voice_duration": st.voice_duration if st else 0.0,
            "words": [asdict(w) for w in st.words] if st else [],
            "media": media_dict(s_media),
            "gallery": [media_dict(g) for g in (s_gal or [])],
        })
    data = (f"<script>window.__PROJECT={_json_script(proj)};window.__SCENE={_json_script(sc)};"
            f"window.__TIMING={_json_script(timing_dict(timing, timing.start, total))};"
            f"window.__TIMELINE={_json_script(scenes_tl)};window.__ALL_SCENES={_json_script(all_scenes)};"
            f"window.__MEDIA={_json_script(m)};window.__GALLERY={_json_script([media_dict(g) for g in (gallery or [])])};"
            f"window.__IMAGE={_json_script(img)};window.__RENDER={_json_script(render)};</script>")
    return f"<style>\n{base_css}\n</style>\n{data}\n<script>\n{runtime}{motion_kit}\n</script>"


def theme_style(project: Project) -> str:
    """project.theme -> <style> injected last so it overrides template variables (brand colours, fonts)."""
    theme = getattr(project, "theme", None) or {}
    vars_ = theme.get("vars") or {}
    css = str(theme.get("css") or "")
    if not vars_ and not css:
        return ""
    root = ":root{" + ";".join(f"{k}:{v}" for k, v in vars_.items()) + "}" if vars_ else ""
    return f'<style id="vg-theme">{root}{css}</style>'


def compose_scene(project: Project, scene: Scene, timing: SceneTiming, image: MediaAsset | None,
                  total: float, out_html: Path, custom_html: Path | None = None,
                  gallery: list[MediaAsset] | None = None, warn=None, mascot: dict[str, Path] | None = None,
                  timeline: list[SceneTiming] | None = None,
                  all_media: dict[str, MediaAsset | None] | None = None,
                  all_gallery: dict[str, list[MediaAsset]] | None = None) -> Path:
    """Write the scene HTML. For template 'creative', `custom_html` (written by the agent) is required."""
    if project.template == CREATIVE:
        if custom_html is None or not custom_html.exists():
            raise ComposeError(f"creative template needs custom html for scene '{scene.id}' at {custom_html}")
        source = custom_html.read_text(encoding="utf-8")
    else:
        source = (template_dir(project.template) / "template.html").read_text(encoding="utf-8")
        meta = load_meta(project.template)
        kinds = meta.get("kinds") or []
        if kinds and not meta.get("free_kinds") and scene.kind not in kinds and warn:
            warn(f"  [{scene.id}] template {project.template} không khai báo kind '{scene.kind}'; sẽ dùng bố cục mặc định")
    if HEAD_MARKER not in source:
        raise ComposeError(f"template for scene '{scene.id}' is missing the {HEAD_MARKER} marker in <head>")
    html = source.replace(
        HEAD_MARKER,
        head_block(project, scene, timing, image, total, gallery, mascot, timeline, all_media=all_media, all_gallery=all_gallery),
        1,
    )
    film_js = project.root / "film.js"
    film_tag = f'<script src="{film_js.resolve().as_uri()}"></script>' if film_js.is_file() else ""
    html = html.replace("<!--BESPOKE_FILM_SCRIPT-->", film_tag)
    html = html.replace(SHARED_TOKEN, SHARED_DIR.as_uri()).replace(PROJECT_TOKEN, project.root.resolve().as_uri())
    theme = theme_style(project)
    if theme:
        html = html.replace("</body>", theme + "\n</body>", 1) if "</body>" in html else html + theme
    out_html.parent.mkdir(parents=True, exist_ok=True)
    out_html.write_text(html, encoding="utf-8")
    return out_html
