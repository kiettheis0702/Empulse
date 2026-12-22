"""Hook Variant Studio (`vidgen hooks`): generate multiple opening-hook A/B MP4s while reusing body scenes."""
from __future__ import annotations

import copy
import json
import math
from pathlib import Path

from media_common.video_library import after_render

from . import assets, audio, build as build_mod, compose, render, studio_check, tts
from .spec import SpecError, load_project, parse_project, slugify
from .subtitles import to_srt
from .timing import SceneTiming, scene_timeline, total_duration


def _frame_align(timeline: list[SceneTiming], fps: int) -> None:
    start = 0.0
    for t in timeline:
        t.duration = round(math.ceil(t.duration * fps - 1e-6) / fps, 4)
        t.start = round(start, 4)
        start += t.duration


def build_hook_variants(project_path: Path, preview: bool = False, force: bool = False,
                        log=print) -> list[build_mod.BuildResult]:
    """Build base video + one MP4/SRT per entry in `project.hook_variants`, reusing body voice & rendered MP4s."""
    project_path = Path(project_path)
    raw = json.loads(project_path.read_text(encoding="utf-8"))
    base_project = parse_project(raw, project_path.parent)
    if not base_project.hook_variants:
        raise SpecError(f"{project_path}: chưa khai báo 'hook_variants' (mảng các phương án mở đầu cần thử A/B)")
    if base_project.renderer != "html":
        raise SpecError("hook_variants hiện chỉ hỗ trợ renderer 'html'")

    log(f"=== [Hook Studio] Dựng bản gốc '{base_project.slug}' + {len(base_project.hook_variants)} biến thể mở đầu ===")
    provider = tts.pick_provider(base_project.voice.get("provider"))
    if provider in tts.STUDIO_PROVIDERS:
        name = base_project.scenes[0].voice or base_project.voice.get("name") or "auto"
        if name in ("auto", "default") or name.startswith("vi-VN-"):
            name = tts.DEFAULT_NAMES[provider]
        studio_check.preflight(base_project, name, provider, build_mod.WORK_ROOT / "_tts-cache", log, hooks=True)
    prep = build_mod.prepare(project_path, log=log)
    base_res = build_mod.build(project_path, preview=preview, force=force, log=log)
    results = [base_res]

    work = prep.work
    video_dir = work / ("video-preview" if preview else "video")
    has_continuous_visual = (base_project.root / "visual.js").is_file()

    # Resolve voice provider/name matching prepare()
    v = dict(base_project.voice)
    v_user = getattr(base_project, "voice_user", None) or {}
    prov = prep.voice[base_project.scenes[0].id].provider or tts.pick_provider(v.get("provider"))
    is_studio = prov in tts.STUDIO_PROVIDERS
    vname = prep.voice[base_project.scenes[0].id].voice or tts.DEFAULT_NAMES.get(prov, "vi-VN-HoaiMyNeural")
    eff_rate = str(v_user["rate"]) if (is_studio and "rate" in v_user) else ("+0%" if is_studio else str(v.get("rate", "+0%")))
    eff_pitch = "+0Hz" if is_studio else str(v.get("pitch", "+0Hz"))
    tts_kwargs = dict(rate=eff_rate, pitch=eff_pitch, log=log, provider=prov,
                      style=v.get("style"), model=v.get("model"), align=bool(v.get("align", True)))

    if is_studio:
        tts_kwargs.update(studio_check.readings(base_project))

    meta = prep.meta
    lead_in, tail = float(meta.get("lead_in", 0.5)), float(meta.get("tail", 0.7))
    if bool(v.get("continuous", True)) and len(base_project.scenes) > 1:
        lead_in, tail = max(0.1, lead_in * 0.2), max(0.1, tail * 0.2)
    max_chars = int(meta.get("subtitle_max_chars", 30))
    mascot = assets.resolve_mascot(base_project, work, log=lambda *_: None)

    for idx, hv in enumerate(base_project.hook_variants, 1):
        hv_id = slugify(str(hv.get("id") or f"v{idx}"), max_len=24)
        var_slug = f"{base_project.slug}-hook-{hv_id}"
        log(f"\n--- [Hook Variant {idx}/{len(base_project.hook_variants)}] {var_slug} ---")

        merged_hook = {**copy.deepcopy(raw["scenes"][0]), **copy.deepcopy(hv)}
        merged_hook["id"] = f"hook_{hv_id}"
        merged_hook.setdefault("kind", "hook")

        var_raw = copy.deepcopy(raw)
        var_raw["slug"] = var_slug
        var_raw["scenes"][0] = merged_hook
        var_project = parse_project(var_raw, base_project.root)
        hook_scene = var_project.scenes[0]

        hook_voice = tts.synthesize(hook_scene.narration, vname, build_mod.WORK_ROOT / "_tts-cache", **tts_kwargs)
        voice_map = {hook_scene.id: hook_voice, **{s.id: prep.voice[s.id] for s in base_project.scenes[1:]}}

        tl_inputs = [(s.id, voice_map[s.id].words, voice_map[s.id].duration, voice_map[s.id].envelope)
                     for s in var_project.scenes]
        var_tl = scene_timeline(tl_inputs, lead_in=lead_in, tail=tail, max_chars=max_chars)
        _frame_align(var_tl, var_project.fps)
        var_total = total_duration(var_tl)

        # Resolve media only for the new hook scene; body scenes reuse prep.media / prep.gallery
        hook_only_proj = copy.copy(var_project)
        hook_only_proj.scenes = [hook_scene]
        h_media, h_gallery = assets.resolve_media(hook_only_proj, work, log=log)
        media_map = {hook_scene.id: h_media.get(hook_scene.id), **{s.id: prep.media.get(s.id) for s in base_project.scenes[1:]}}
        gallery_map = {hook_scene.id: h_gallery.get(hook_scene.id, []), **{s.id: prep.gallery.get(s.id, []) for s in base_project.scenes[1:]}}

        var_dir = work / "variants" / hv_id
        scenes_to_render = var_project.scenes if has_continuous_visual else [hook_scene]
        timings_to_render = var_tl if has_continuous_visual else [var_tl[0]]

        html_paths: dict[str, Path] = {}
        for sc, tm in zip(scenes_to_render, timings_to_render):
            custom = var_project.root / "custom" / f"{sc.id}.html"
            html_paths[sc.id] = compose.compose_scene(
                var_project, sc, tm, media_map.get(sc.id), var_total, var_dir / "scenes" / f"{sc.id}.html",
                custom_html=custom if var_project.template == compose.CREATIVE else None,
                gallery=gallery_map.get(sc.id), mascot=mascot, timeline=var_tl,
            )

        with render.Renderer(var_project.width, var_project.height, var_project.fps, preview=preview, log=log) as renderer:
            rendered_map: dict[str, Path] = {}
            for sc, tm in zip(scenes_to_render, timings_to_render):
                rendered_map[sc.id] = renderer.render_scene(html_paths[sc.id], var_dir / "video" / f"{sc.id}.mp4",
                                                            tm.duration, force=force)

        parts = [rendered_map[sc.id] if sc.id in rendered_map else (video_dir / f"{sc.id}.mp4")
                 for sc in var_project.scenes]
        silent = render.concat_videos(parts, var_dir / "video" / "all.mp4")

        adir = var_dir / "audio"
        do_voice_master = audio.should_master_voice(var_project.voice, voice_map)
        voice_wav = audio.build_voice_track(var_tl, {sid: r.audio for sid, r in voice_map.items()}, var_total,
                                            adir / "voice.wav", master=do_voice_master)
        sfx_events = audio.resolve_sfx_events(var_project, var_tl, adir)
        music_choice = var_project.music.get("file", "auto")
        music = audio.pick_music(build_mod.MUSIC_DIR, music_choice,
                                 var_project.music.get("mood") or meta.get("music_mood"), base_project.slug)
        master = audio.mix_master(voice_wav, music, float(var_project.music.get("volume", 0.3)), None, [],
                                  var_total, adir / "master.wav", sfx_events=sfx_events)

        build_mod.OUTPUT_ROOT.mkdir(parents=True, exist_ok=True)
        out_mp4 = build_mod.OUTPUT_ROOT / f"{var_slug}{'.preview' if preview else ''}.mp4"
        render.mux(silent, master, out_mp4)
        out_srt = build_mod.OUTPUT_ROOT / f"{var_slug}.srt"
        out_srt.write_text(to_srt(var_tl), encoding="utf-8")
        log(f"  -> {out_mp4} ({var_total:.1f}s)")
        results.append(build_mod.BuildResult(out_mp4, out_srt, var_total, len(var_tl), []))

    if results:
        after_render(results[-1].mp4, log)
    return results
