"""The build pipeline: project.json -> output/<slug>.mp4 (+ .srt)."""
from __future__ import annotations

import json
import math
import time
from dataclasses import dataclass, field
from pathlib import Path

from . import assets, audio, compose, render, tts
from .spec import Project, load_project
from .subtitles import to_srt
from .timing import SceneTiming, scene_timeline, total_duration

ROOT = Path(__file__).resolve().parent.parent
WORK_ROOT = ROOT / "work"
OUTPUT_ROOT = ROOT / "output"
MUSIC_DIR = ROOT / "assets" / "music"


@dataclass
class Prepared:
    project: Project
    meta: dict
    work: Path
    timeline: list[SceneTiming]
    total: float
    voice: dict[str, tts.TTSResult]
    media: dict[str, assets.MediaAsset | None]
    gallery: dict[str, list[assets.MediaAsset]]
    scene_htmls: dict[str, Path]
    warnings: list[str] = field(default_factory=list)


@dataclass
class BuildResult:
    mp4: Path
    srt: Path
    duration: float
    scenes: int
    warnings: list[str]


def _frame_align(timeline: list[SceneTiming], fps: int) -> None:
    """Round every scene to a whole number of frames so video and audio timelines agree exactly."""
    start = 0.0
    for t in timeline:
        t.duration = round(math.ceil(t.duration * fps - 1e-6) / fps, 4)
        t.start = round(start, 4)
        start += t.duration


def prepare(project_path: Path, log=print) -> Prepared:
    """Steps 1-4: voice, timeline, media, scene HTML. Cheap to re-run (everything is cached)."""
    project: Project = load_project(project_path)
    meta = compose.load_meta(project.template)
    if project.template != compose.CREATIVE:
        compose.template_dir(project.template)  # fail early with the list of templates
    work = WORK_ROOT / project.slug
    work.mkdir(parents=True, exist_ok=True)
    warnings: list[str] = []

    def warn(msg: str) -> None:
        warnings.append(msg)
        log(msg)

    v = dict(project.voice)
    provider = tts.pick_provider(v.get("provider"))
    name = v.get("name") or "auto"
    if name in ("auto", "default") or (provider != "edge" and name.startswith("vi-VN-")) or (provider == "edge" and name in tts.DEFAULT_NAMES.values() and not name.startswith("vi-VN-")):
        name = tts.DEFAULT_NAMES[provider]
    log(f"[1/6] Giọng đọc ({provider}: {name}) cho {len(project.scenes)} cảnh")
    voice: dict[str, tts.TTSResult] = {}

    def run_provider(prov: str, vname: str) -> dict[str, tts.TTSResult]:
        kwargs = dict(rate=str(v.get("rate", "+0%")), pitch=str(v.get("pitch", "+0Hz")), log=log, provider=prov,
                      style=v.get("style"), model=v.get("model"), align=bool(v.get("align", True)))
        out: dict[str, tts.TTSResult] = {}
        if bool(v.get("continuous", True)) and len(project.scenes) > 1:
            # one pass for the whole script: natural intonation across scenes, one API request per video
            pause = v.get("pause", 0.7)
            out = tts.synthesize_script([(s.id, s.narration) for s in project.scenes], vname, WORK_ROOT / "_tts-cache",
                                        pause=float(pause) if pause else None, **kwargs)
            log("  đọc liền mạch cả kịch bản rồi cắt theo cảnh")
        for scene in project.scenes:
            if scene.id not in out:
                out[scene.id] = tts.synthesize(scene.narration, vname, WORK_ROOT / "_tts-cache", **kwargs)
        return out

    continuous = bool(v.get("continuous", True)) and len(project.scenes) > 1
    try:
        voice = run_provider(provider, name)
    except tts.TTSError as exc:
        if provider == "edge":
            raise
        warn(f"  giọng {provider} lỗi ({str(exc)[:160]}); dùng giọng Edge miễn phí thay thế")
        provider, name = "edge", tts.DEFAULT_NAMES["edge"]
        voice = run_provider(provider, name)
    for scene in project.scenes:
        r = voice[scene.id]
        log(f"  {scene.id}: {r.duration:.2f}s{' (cache)' if r.cached else ''}{'' if r.boundaries else ' (ước lượng mốc từ)'}")

    lead_in, tail = float(meta.get("lead_in", 0.5)), float(meta.get("tail", 0.7))
    if continuous:
        # the cut audio already carries the natural pause on both sides; tramai.net videos pause ~0.4-0.5 s between
        # sentences, so add only a short entrance/exit beat per scene
        lead_in, tail = max(0.1, lead_in * 0.2), max(0.1, tail * 0.2)
    timeline = scene_timeline([(s.id, voice[s.id].words, voice[s.id].duration, voice[s.id].envelope) for s in project.scenes],
                              lead_in=lead_in, tail=tail, max_chars=int(meta.get("subtitle_max_chars", 30)))
    _frame_align(timeline, project.fps)
    total = total_duration(timeline)
    log(f"[2/6] Timeline: {total:.2f}s")

    log("[3/6] Ảnh / video / nguồn")
    media, gallery = assets.resolve_media(project, work, log=warn)
    for sid, m in media.items():
        if m:
            log(f"  {sid}: {m.kind} ({m.source})" + (f" + {len(gallery[sid])} ảnh gallery" if gallery.get(sid) else ""))
        elif gallery.get(sid):
            log(f"  {sid}: {len(gallery[sid])} ảnh gallery")

    mascot = assets.resolve_mascot(project, work, log=warn)
    if mascot:
        log(f"  mascot: {len(mascot)} tư thế ({', '.join(mascot)})")

    log(f"[4/6] Dựng cảnh HTML (template {project.template})")
    scene_htmls: dict[str, Path] = {}
    for scene, timing in zip(project.scenes, timeline):
        custom = project.root / "custom" / f"{scene.id}.html"
        scene_htmls[scene.id] = compose.compose_scene(
            project, scene, timing, media.get(scene.id), total, work / "scenes" / f"{scene.id}.html",
            custom_html=custom if project.template == compose.CREATIVE else None,
            gallery=gallery.get(scene.id), warn=warn, mascot=mascot)
        log(f"  {scene_htmls[scene.id]}")
    return Prepared(project, meta, work, timeline, total, voice, media, gallery, scene_htmls, warnings)


def build(project_path: Path, preview: bool = False, force: bool = False, log=print) -> BuildResult:
    t_all = time.time()
    prep = prepare(project_path, log=log)
    project, timeline, total, work, meta = prep.project, prep.timeline, prep.total, prep.work, prep.meta
    warnings = prep.warnings

    def warn(msg: str) -> None:
        warnings.append(msg)
        log(msg)

    log(f"[5/6] Render {'preview ' if preview else ''}{project.width}x{project.height}@{project.fps}")
    parts: list[Path] = []
    video_dir = work / ("video-preview" if preview else "video")
    with render.Renderer(project.width, project.height, project.fps, preview=preview, log=log) as renderer:
        for scene, timing in zip(project.scenes, timeline):
            parts.append(renderer.render_scene(prep.scene_htmls[scene.id], video_dir / f"{scene.id}.mp4",
                                               timing.duration, force=force))
    silent = render.concat_videos(parts, video_dir / "all.mp4")

    log("[6/6] Âm thanh: voice + nhạc + SFX")
    adir = work / "audio"
    voice_wav = audio.build_voice_track(timeline, {sid: r.audio for sid, r in prep.voice.items()}, total, adir / "voice.wav",
                                        master=bool(project.voice.get("master", True)))
    sfx_wav = audio.make_whoosh(adir / "whoosh.wav") if project.sfx else None
    sfx_times = [t.start for t in timeline[1:]] if project.sfx else []
    music_choice = project.music.get("file", "auto")
    music = audio.pick_music(MUSIC_DIR, music_choice, project.music.get("mood") or meta.get("music_mood"), project.slug)
    if music_choice not in (None, "none", "off") and music is None:
        warn(f"  không có nhạc nền (chạy `python -m vidgen music` để tạo nhạc mẫu, bỏ mp3 vào {MUSIC_DIR}, hoặc đặt music.file = 'none')")
    else:
        log(f"  nhạc nền: {music.name if music else 'không'}")
    master = audio.mix_master(voice_wav, music, float(project.music.get("volume", 0.3)), sfx_wav, sfx_times, total,
                              adir / "master.wav")

    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    out_mp4 = OUTPUT_ROOT / f"{project.slug}{'.preview' if preview else ''}.mp4"
    render.mux(silent, master, out_mp4)
    out_srt = OUTPUT_ROOT / f"{project.slug}.srt"
    out_srt.write_text(to_srt(timeline), encoding="utf-8")
    (work / "build.json").write_text(json.dumps({
        "slug": project.slug, "template": project.template, "total": total, "preview": preview, "music": str(music) if music else None,
        "voice_requested": project.voice,
        "scenes": [{"id": t.id, "start": t.start, "duration": t.duration, "voice": t.voice_duration, "cues": len(t.cues),
                    "tts": {"provider": prep.voice[t.id].provider, "voice": prep.voice[t.id].voice,
                            "model": prep.voice[t.id].model, "alignment": prep.voice[t.id].alignment,
                            "cached": prep.voice[t.id].cached},
                    "media": str(prep.media[t.id].path) if prep.media.get(t.id) else None} for t in timeline],
        "warnings": warnings,
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    log(f"Xong trong {time.time() - t_all:.0f}s -> {out_mp4}")
    return BuildResult(out_mp4, out_srt, total, len(project.scenes), warnings)
