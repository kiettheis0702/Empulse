"""The build pipeline: project.json -> output/<slug>.mp4 (+ .srt)."""
from __future__ import annotations

import json
import math
import time
from dataclasses import dataclass, field, replace
from pathlib import Path

from media_common.video_library import after_render

from . import assets, audio, compose, render, studio_check, tts
from .spec import DEFAULT_VOICE, Project, load_project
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
    casio_lesson = project.template == "bespoke" and any(s.kind == "casio" for s in project.scenes)
    if casio_lesson:
        from .casio import prepare_lesson, schedule_lesson
        prepare_lesson(project)
    if project.renderer == "remotion":
        from . import remotion
        remotion.validate_project(project)
        meta = remotion.META
    else:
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

    v_user = getattr(project, "voice_user", None) or {}

    def run_provider(prov: str, vname: str) -> dict[str, tts.TTSResult]:
        is_studio = prov in tts.STUDIO_PROVIDERS
        if is_studio:
            eff_rate = str(v_user["rate"]) if "rate" in v_user else "+0%"
            eff_pitch = "+0Hz"
            eff_pause = v_user["pause"] if "pause" in v_user else None
        else:
            orig_is_studio = str(v.get("provider") or "").strip().lower() in tts.STUDIO_PROVIDERS
            eff_rate = str(v_user.get("rate", DEFAULT_VOICE["rate"] if orig_is_studio else v.get("rate", "+0%")))
            eff_pitch = str(v_user.get("pitch", DEFAULT_VOICE["pitch"] if orig_is_studio else v.get("pitch", "+0Hz")))
            eff_pause = v_user.get("pause", DEFAULT_VOICE["pause"] if orig_is_studio else v.get("pause", 0.7))
        kwargs = dict(rate=eff_rate, pitch=eff_pitch, log=log, provider=prov,
                      style=v.get("style"), model=v.get("model"), align=bool(v.get("align", True)))
        if is_studio:
            kwargs.update(studio_check.readings(project))
        if is_studio and (batch := studio_check.scene_batch(project)):
            log("  chế độ theo cảnh ViVoice Studio (hỗ trợ scenes[].voice & scenes[].target_duration)")
            return tts.synthesize_studio_scenes(
                batch,
                vname,
                WORK_ROOT / "_tts-cache",
                rate=eff_rate,
                style=v.get("style"),
                model=v.get("model"),
                provider=prov,
                log=log,
                **studio_check.readings(project),
            )
        out: dict[str, tts.TTSResult] = {}
        if bool(v.get("continuous", True)) and len(project.scenes) > 1:
            # one pass for the whole script: natural intonation across scenes, one API request per video
            out = tts.synthesize_script([(s.id, s.narration) for s in project.scenes], vname, WORK_ROOT / "_tts-cache",
                                        pause=float(eff_pause) if eff_pause else None, **kwargs)
            log("  đọc liền mạch cả kịch bản rồi cắt theo cảnh")
        for scene in project.scenes:
            if scene.id not in out:
                out[scene.id] = tts.synthesize(scene.narration, vname, WORK_ROOT / "_tts-cache", **kwargs)
        return out

    continuous = bool(v.get("continuous", True)) and len(project.scenes) > 1
    studio_check.preflight(project, name, provider, WORK_ROOT / "_tts-cache", warn)
    try:
        voice = run_provider(provider, name)
    except tts.TTSError as exc:
        if provider == "edge" or (provider in tts.STUDIO_PROVIDERS and v.get("fallback") != "edge"):
            raise
        warn(f"  giọng {provider} lỗi ({str(exc)[:160]}); dùng giọng Edge miễn phí thay thế")
        provider, name = "edge", tts.DEFAULT_NAMES["edge"]
        voice = run_provider(provider, name)
    tts.publish_studio_review(voice, work, log)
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
    if any(getattr(s, "target_duration", None) for s in project.scenes):
        cur_start = 0.0
        for sc_obj, t_obj in zip(project.scenes, timeline):
            t_obj.start = round(cur_start, 4)
            td_val = getattr(sc_obj, "target_duration", None)
            if td_val is not None:
                shift = t_obj.voice_offset
                for w_obj in t_obj.words:
                    w_obj.t0 = round(max(0.0, w_obj.t0 - shift), 3)
                    w_obj.t1 = round(max(0.01, w_obj.t1 - shift), 3)
                for c_obj in t_obj.cues:
                    c_obj.t0 = round(max(0.0, c_obj.t0 - shift), 3)
                    c_obj.t1 = round(max(0.01, c_obj.t1 - shift), 3)
                t_obj.voice_offset = 0.0
                t_obj.duration = round(max(float(td_val), t_obj.voice_duration), 4)
            cur_start += t_obj.duration
    # scenes[].min_duration: hold a scene (e.g. a formula sheet to read/screenshot) without changing the voice;
    # the extra time is silence after the narration, music keeps playing
    if any(s.data.get("min_duration") for s in project.scenes):
        cur_start = 0.0
        for sc_obj, t_obj in zip(project.scenes, timeline):
            t_obj.start = round(cur_start, 4)
            md = sc_obj.data.get("min_duration")
            if md and t_obj.duration < float(md):
                t_obj.duration = round(float(md), 4)
            cur_start += t_obj.duration
    if casio_lesson:
        schedule_lesson(project, timeline)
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

    log(f"[4/6] Chuẩn bị cảnh {project.renderer} (template {project.template})")
    scene_htmls: dict[str, Path] = {}
    for scene, timing in zip(project.scenes, timeline) if project.renderer == "html" else []:
        custom = project.root / "custom" / f"{scene.id}.html"
        scene_htmls[scene.id] = compose.compose_scene(
            project, scene, timing, media.get(scene.id), total, work / "scenes" / f"{scene.id}.html",
            custom_html=custom if project.template == compose.CREATIVE else None,
            gallery=gallery.get(scene.id), warn=warn, mascot=mascot, timeline=timeline,
            all_media=media, all_gallery=gallery)
        log(f"  {scene_htmls[scene.id]}")
    prepared = Prepared(project, meta, work, timeline, total, voice, media, gallery, scene_htmls, warnings)
    if project.renderer == "remotion":
        from . import remotion
        remotion.write_payload(prepared)
    return prepared


def build(project_path: Path, preview: bool = False, force: bool = False, log=print,
          *, only_scenes: set[str] | None = None) -> BuildResult:
    t_all = time.time()
    # Catch an uninstalled optional backend before generating voice or downloading media.
    loaded = load_project(project_path)
    if loaded.renderer == "remotion":
        from . import remotion
        remotion.check_install()
    if only_scenes:
        known = {s.id for s in loaded.scenes}
        missing = set(only_scenes) - known
        if missing:
            from .spec import SpecError
            raise SpecError(f"scene id không tồn tại trong project: {', '.join(sorted(missing))} (có: {', '.join(s.id for s in loaded.scenes)})")
        if loaded.renderer == "remotion":
            from .spec import SpecError
            raise SpecError("--scene hiện chỉ hỗ trợ renderer 'html'")
    prep = prepare(project_path, log=log)
    project, timeline, total, work, meta = prep.project, prep.timeline, prep.total, prep.work, prep.meta
    warnings = prep.warnings

    def warn(msg: str) -> None:
        warnings.append(msg)
        log(msg)

    selected_pairs = [(s, t) for s, t in zip(project.scenes, timeline) if not only_scenes or s.id in only_scenes]
    log(f"[5/6] Render {'preview ' if preview else ''}{project.width}x{project.height}@{project.fps}"
        + (f" (chỉ cảnh: {', '.join(s.id for s, _ in selected_pairs)})" if only_scenes else ""))
    parts: list[Path] = []
    video_dir = work / ("video-preview" if preview else "video")
    if project.renderer == "remotion":
        from . import remotion
        silent = remotion.render_prepared(prep, preview=preview, force=force, log=log)
    else:
        with render.Renderer(project.width, project.height, project.fps, preview=preview, log=log) as renderer:
            for scene, timing in selected_pairs:
                parts.append(renderer.render_scene(prep.scene_htmls[scene.id], video_dir / f"{scene.id}.mp4",
                                                   timing.duration, force=force))
        concat_name = f"sub-{'-'.join(s.id for s, _ in selected_pairs)}.mp4" if only_scenes else "all.mp4"
        silent = parts[0] if len(parts) == 1 else render.concat_videos(parts, video_dir / concat_name)

    if only_scenes:
        # Re-base selected scenes onto a compact local timeline so single-scene preview has matching voice & SRT
        sub_tl: list[SceneTiming] = []
        cursor = 0.0
        for _, orig_t in selected_pairs:
            shifted_cues = [type(c)(round(c.t0, 3), round(c.t1, 3), c.words) for c in orig_t.cues]
            sub_t = SceneTiming(orig_t.id, round(cursor, 4), orig_t.duration, orig_t.voice_offset,
                                orig_t.voice_duration, orig_t.words, shifted_cues, orig_t.envelope)
            sub_tl.append(sub_t)
            cursor = round(cursor + orig_t.duration, 4)
        active_tl = sub_tl
        active_total = cursor
    else:
        active_tl = timeline
        active_total = total

    log("[6/6] Âm thanh: voice + nhạc + SFX")
    adir = work / "audio"
    voice_name = f"voice-{'-'.join(t.id for t in active_tl)}.wav" if only_scenes else "voice.wav"
    do_voice_master = audio.should_master_voice(project.voice, prep.voice)
    voice_wav = audio.build_voice_track(active_tl, {sid: r.audio for sid, r in prep.voice.items()}, active_total,
                                        adir / voice_name, master=do_voice_master)
    casio_output = project.template == "bespoke" and any(s.kind == "casio" for s in project.scenes)
    if only_scenes and casio_output:
        subset = replace(project, scenes=[s for s, _ in selected_pairs])
        sfx_events = audio.resolve_sfx_events(subset, active_tl, adir)
    elif only_scenes:
        sfx_events = []
    else:
        sfx_events = audio.resolve_sfx_events(project, active_tl, adir)
    music_choice = project.music.get("file", "auto")
    music = audio.pick_music(MUSIC_DIR, music_choice, project.music.get("mood") or meta.get("music_mood"), project.slug)
    if music_choice not in (None, "none", "off") and music is None:
        warn(f"  không có nhạc nền (chạy `python -m vidgen music` để tạo nhạc mẫu, bỏ mp3 vào {MUSIC_DIR}, hoặc đặt music.file = 'none')")
    else:
        log(f"  nhạc nền: {music.name if music else 'không'}")
    master_name = f"master-{'-'.join(t.id for t in active_tl)}.wav" if only_scenes else "master.wav"
    master = audio.mix_master(voice_wav, music, float(project.music.get("volume", 0.3)), None, [], active_total,
                              adir / master_name, sfx_events=sfx_events)

    OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
    scene_tag = f".scene-{'-'.join(t.id for t in active_tl)}" if only_scenes else ""
    out_mp4 = OUTPUT_ROOT / f"{project.slug}{scene_tag}{'.preview' if preview else ''}.mp4"
    out_srt = OUTPUT_ROOT / f"{project.slug}{scene_tag}.srt"
    subtitle_tl = active_tl
    if casio_output:
        from .casio import caption_timeline
        breaks = {s.id: (s.data["quiz_start"], s.data["quiz_reveal"])
                  for s, _ in selected_pairs if "quiz_reveal" in s.data}
        subtitle_tl = caption_timeline(active_tl, project.raw.get("casio_labels") or {}, breaks)
    out_srt.write_text(to_srt(subtitle_tl), encoding="utf-8")
    if casio_output and not preview:
        # -shortest can discard the last B frames. The master already matches the full timeline.
        from .ffmpeg import run
        run(["-i", str(silent), "-i", str(master), "-i", str(out_srt),
             "-map", "0:v:0", "-map", "1:a:0", "-map", "2:s:0",
             "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-c:s", "mov_text",
             "-metadata:s:s:0", "language=vie", "-disposition:s:0", "0", "-movflags", "+faststart", str(out_mp4)])
    else:
        render.mux(silent, master, out_mp4)
    if not only_scenes:
        (work / "build.json").write_text(json.dumps({
            "slug": project.slug, "template": project.template, "renderer": project.renderer,
            "total": total, "preview": preview, "music": str(music) if music else None,
            "voice_requested": project.voice,
            "scenes": [{"id": t.id, "start": t.start, "duration": t.duration, "voice": t.voice_duration, "cues": len(t.cues),
                        "tts": {"provider": prep.voice[t.id].provider, "voice": prep.voice[t.id].voice,
                                "model": prep.voice[t.id].model, "alignment": prep.voice[t.id].alignment,
                                "cached": prep.voice[t.id].cached},
                        "media": str(prep.media[t.id].path) if prep.media.get(t.id) else None} for t in timeline],
            "warnings": warnings,
        }, ensure_ascii=False, indent=1), encoding="utf-8")
    after_render(out_mp4, log)
    log(f"Xong trong {time.time() - t_all:.0f}s -> {out_mp4}")
    return BuildResult(out_mp4, out_srt, active_total, len(active_tl), warnings)
