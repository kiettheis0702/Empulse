"""Optional Remotion renderer; narration, timestamps and the final audio mix stay in Python."""
from __future__ import annotations

import hashlib
import json
import math
import os
import re
import shutil
import subprocess
from dataclasses import asdict
from pathlib import Path
from typing import TYPE_CHECKING

from .render import RenderError
from .spec import Project, SpecError
from .voice_markup import strip_voice_markup

if TYPE_CHECKING:
    from .build import Prepared

ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / "remotion"
META = {"title": "Empire Remotion", "lead_in": 0.4, "tail": 0.5,
        "subtitle_max_chars": 35, "music_mood": "calm"}
VISUALS = {"percent": 6, "buoyancy": 6, "buoyancy-film": 6, "mass-weight": 6, "generic": 1}
FILM_CUES = (
    ("sink", "arrive"), ("cutaway", "volume", "density"), ("water", "lift"),
    ("balance", "cargo"), ("flood", "sink"), (),
)


def validate_project(project: Project) -> None:
    if project.template != "empire/remotion":
        raise SpecError("remotion: supported template is 'empire/remotion'")
    if project.aspect != "9:16":
        raise SpecError("empire/remotion: currently supports aspect '9:16'")
    if project.theme or project.mascot or project.stage:
        raise SpecError("empire/remotion: HTML theme, mascot and stage options are not supported; use brand and scene data")
    for scene in project.scenes:
        visual = scene.data.get("visual", "generic")
        if not isinstance(visual, str) or visual not in VISUALS:
            raise SpecError(f"remotion: scene {scene.id}: unknown visual '{visual}'")
        step = scene.data.get("step", 0)
        if type(step) is not int or not 0 <= step < VISUALS[visual]:
            raise SpecError(f"remotion: scene {scene.id}: step must be 0..{VISUALS[visual] - 1}")
        if scene.images:
            raise SpecError(f"remotion: scene {scene.id}: gallery is not supported; use one image with visual='generic'")
        if scene.image and visual != "generic":
            raise SpecError(f"remotion: scene {scene.id}: image requires visual='generic'")
        for field in ("title", "subtitle", "takeaway", "label"):
            if field in scene.data and not isinstance(scene.data[field], str):
                raise SpecError(f"remotion: scene {scene.id}: {field} must be a string")
        points = scene.data.get("points", [])
        if not isinstance(points, list) or any(not isinstance(v, str) for v in points):
            raise SpecError(f"remotion: scene {scene.id}: points must be a list of strings")
    if any(s.data.get("visual") == "buoyancy-film" for s in project.scenes):
        if (len(project.scenes) != 6 or
                any(s.data.get("visual") != "buoyancy-film" or s.data.get("step") != i
                    for i, s in enumerate(project.scenes))):
            raise SpecError("buoyancy-film: requires six consecutive steps 0..5, without mixing other visuals")
        for scene, required in zip(project.scenes, FILM_CUES):
            cues = scene.data.get("motionCues", {})
            if not isinstance(cues, dict):
                raise SpecError(f"buoyancy-film: {scene.id}: motionCues must be an object")
            narration = " ".join(re.findall(r"\w+", strip_voice_markup(scene.narration).casefold()))
            for key in required:
                phrase = cues.get(key)
                if not isinstance(phrase, str) or not phrase.strip():
                    raise SpecError(f"buoyancy-film: {scene.id}: missing motion cue '{key}'")
                phrase_words = " ".join(re.findall(r"\w+", phrase.casefold()))
                if not phrase_words or f" {phrase_words} " not in f" {narration} ":
                    raise SpecError(f"buoyancy-film: {scene.id}: cue '{key}' is absent from narration")
    logo = project.brand.get("logo")
    if logo and (not isinstance(logo, str) or not (project.root / logo).is_file()):
        raise SpecError(f"remotion: brand.logo file not found: {logo}")
    box = project.brand.get("logo_box")
    if box is not None:
        if (not isinstance(box, list) or len(box) != 6 or
                any(type(v) not in (int, float) or not math.isfinite(v) for v in box)):
            raise SpecError("remotion: brand.logo_box must contain six finite numbers")
        x, y, w, h, iw, ih = box
        if min(x, y) < 0 or min(w, h, iw, ih) <= 0 or x + w > iw or y + h > ih:
            raise SpecError("remotion: brand.logo_box must be a positive crop inside the image")


def check_install() -> None:
    if not shutil.which("node") or not (ENGINE / "node_modules" / "@remotion" / "renderer").is_dir():
        raise RenderError("Remotion chưa được cài. Chạy `npm ci --prefix remotion` (cần Node.js), rồi build lại.")


def digest_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def stage_asset(path: Path, public: Path) -> str:
    if not path.is_file():
        raise RenderError(f"Remotion asset missing: {path}")
    name = f"assets/{digest_file(path)[:24]}{path.suffix.lower()}"
    dest = public / name
    dest.parent.mkdir(parents=True, exist_ok=True)
    # Verify cached copies too: a truncated asset must not survive a rerun.
    if not dest.exists() or digest_file(dest) != digest_file(path):
        shutil.copyfile(path, dest)
    return name


def write_payload(prep: Prepared) -> Path:
    """Stage local assets under a per-project HTTP public dir; no file:// or remote fonts."""
    project = prep.project
    folder = prep.work / "remotion"
    public = folder / "public"
    public.mkdir(parents=True, exist_ok=True)
    fonts = {
        str(weight): stage_asset(ROOT / "templates" / "_shared" / "fonts" / f"BeVietnamPro-{name}.ttf", public)
        for weight, name in ((400, "Regular"), (500, "Medium"), (600, "SemiBold"), (700, "Bold"), (800, "ExtraBold"), (900, "Black"))
    }
    custom_logo = project.brand.get("logo")
    logo_path = project.root / custom_logo if custom_logo else ROOT / "assets" / "brand" / "empire" / "logo-original.png"
    logo = stage_asset(logo_path, public)
    # The original Empire artwork has transparent padding. Crop in layout, never alter the source pixels.
    logo_box = project.brand.get("logo_box", [102, 765, 1653, 246, 1875, 1875]) if not custom_logo else project.brand.get("logo_box")
    scenes = []
    start_frame = 0
    for scene, timing in zip(project.scenes, prep.timeline):
        frames = max(1, round(timing.duration * project.fps))
        media = prep.media.get(scene.id)
        scenes.append({
            "id": scene.id, "kind": scene.kind, "narration": strip_voice_markup(scene.narration), "data": scene.data,
            "emphasis": scene.emphasis, "from": start_frame, "durationInFrames": frames,
            "timing": asdict(timing),
            "media": {"src": stage_asset(media.path, public), "kind": media.kind} if media else None,
            "gallery": [{"src": stage_asset(m.path, public), "kind": m.kind} for m in prep.gallery.get(scene.id, [])],
        })
        if scene.data.get("visual") == "buoyancy-film":
            speech = prep.voice[scene.id].audio
            scenes[-1]["narrationSrc"] = stage_asset(speech, public)
        start_frame += frames
    payload = {
        "schemaVersion": 1, "title": project.title, "slug": project.slug,
        "width": project.width, "height": project.height, "fps": project.fps,
        "durationInFrames": start_frame, "brand": project.brand,
        "assets": {"fonts": fonts, "logo": logo, "logoBox": logo_box},
        "scenes": scenes,
    }
    path = folder / "props.json"
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def render_fingerprint(payload: Path, preview: bool) -> str:
    payload = payload.resolve()
    h = hashlib.sha256(payload.read_bytes())
    h.update(f"remotion-v1:preview={preview}".encode())
    paths = list((ENGINE / "src").rglob("*"))
    paths += [ENGINE / "render.mjs", ENGINE / "package.json", ENGINE / "package-lock.json", ENGINE / "tsconfig.json"]
    paths += list((payload.parent / "public").rglob("*"))
    for path in sorted(p for p in paths if p.is_file()):
        h.update(str(path.relative_to(ROOT) if path.is_relative_to(ROOT) else path.name).encode())
        h.update(digest_file(path).encode())
    return h.hexdigest()


def browser_path() -> str | None:
    override = os.environ.get("VIDGEN_REMOTION_BROWSER")
    if override:
        if not Path(override).is_file():
            raise RenderError(f"VIDGEN_REMOTION_BROWSER not found: {override}")
        return override
    for base in ("PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"):
        for suffix in ("Google/Chrome/Application/chrome.exe", "Microsoft/Edge/Application/msedge.exe"):
            candidate = Path(os.environ.get(base, "")) / suffix
            if candidate.is_file():
                return str(candidate.resolve())
    return None


def run_engine(payload: Path, output: Path, *, mode: str = "render", preview: bool = False,
               frame: int = 0, log=print) -> None:
    check_install()
    output.parent.mkdir(parents=True, exist_ok=True)
    command = [shutil.which("node"), str(ENGINE / "render.mjs"), mode,
               "--props", str(payload.resolve()), "--output", str(output.resolve()),
               "--frame", str(frame)]
    if preview:
        command.append("--preview")
    browser = browser_path()
    if browser:
        command += ["--browser", browser]
    env = {**os.environ, "REMOTION_CONCURRENCY": "1", "GOMAXPROCS": "1"}
    # No shell interpolation: paths with spaces and Vietnamese characters remain intact.
    with subprocess.Popen(command, cwd=ENGINE, env=env, stdout=subprocess.PIPE,
                          stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace") as proc:
        tail: list[str] = []
        for line in proc.stdout:
            text = line.rstrip()
            tail.append(text)
            tail = tail[-18:]
            log(text)
        code = proc.wait()
    if code or not output.is_file() or output.stat().st_size == 0:
        raise RenderError(f"Remotion failed ({code}):\n" + "\n".join(tail))


def render_prepared(prep: Prepared, *, preview: bool = False, force: bool = False, log=print) -> Path:
    payload = write_payload(prep)
    folder = payload.parent
    output = folder / ("silent.preview.mp4" if preview else "silent.mp4")
    stamp = output.with_suffix(".cache.json")
    key = render_fingerprint(payload, preview)
    try:
        cached = json.loads(stamp.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        cached = {}
    if not force and cached.get("key") == key and output.is_file() and cached.get("sha256") == digest_file(output):
        log("  Remotion: cache verified")
        return output
    temporary = output.with_name(output.stem + ".partial.mp4")
    run_engine(payload, temporary, preview=preview, log=log)
    temporary.replace(output)
    stamp.write_text(json.dumps({"key": key, "sha256": digest_file(output)}), encoding="utf-8")
    return output
