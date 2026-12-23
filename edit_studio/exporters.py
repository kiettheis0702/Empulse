"""Multi-NLE editable timeline exporters:
- CapCut Desktop v8/v9 (`draft_content.json` + `draft_meta_info.json`, microsecond timeline + multi-lane SFX)
- Final Cut Pro / DaVinci Resolve FCPXML v1.9 (`.fcpxml`)
- Adobe Premiere Pro / Kdenlive XMEML v4 (`.xml`)
"""
from __future__ import annotations

import json
import os
import shutil
import time
import uuid
import xml.etree.ElementTree as ET
from fractions import Fraction
from pathlib import Path
from typing import Any

from .catalog import ROOT, AssetCatalog
from .timeline import EditProject, probe_media

US = 1_000_000  # 1 second = 1,000,000 microseconds in CapCut


def _us(seconds: float) -> int:
    return max(0, int(round(seconds * US)))


def _uid() -> str:
    return str(uuid.uuid4()).upper()


def detect_capcut_drafts_dir() -> Path | None:
    local_app = os.environ.get("LOCALAPPDATA")
    if not local_app:
        return None
    cand = Path(local_app) / "CapCut" / "User Data" / "Projects" / "com.lveditor.draft"
    try:
        return cand if cand.is_dir() else None
    except OSError:
        return None


def detect_capcut_app_version() -> str:
    local_app = os.environ.get("LOCALAPPDATA")
    if local_app:
        apps_dir = Path(local_app) / "CapCut" / "Apps"
        try:
            if apps_dir.is_dir():
                vers = sorted([d.name for d in apps_dir.iterdir() if d.is_dir() and d.name[0].isdigit()])
                if vers:
                    parts = vers[-1].split(".")
                    return ".".join(parts[:3]) if len(parts) >= 3 else vers[-1]
        except OSError:
            pass
    return "8.0.0"


def _file_uri(path: Path) -> str:
    return path.resolve().as_uri()


def export_capcut_draft(
    project: EditProject,
    out_draft_dir: Path,
    *,
    draft_name: str | None = None,
    install_to_capcut: bool = False,
    catalog: AssetCatalog | None = None,
) -> Path:
    """Export an `EditProject` into a CapCut Desktop v8/v9 plaintext draft folder."""
    cat = catalog or AssetCatalog(ROOT)
    name = draft_name or f"vidgen-{project.title}"
    out_draft_dir = Path(out_draft_dir).resolve()
    out_draft_dir.mkdir(parents=True, exist_ok=True)

    now_us = int(time.time() * US)
    app_ver = detect_capcut_app_version()
    total_us = _us(project.edited_duration)

    videos_mat: list[dict[str, Any]] = []
    audios_mat: list[dict[str, Any]] = []
    speeds_mat: list[dict[str, Any]] = []
    texts_mat: list[dict[str, Any]] = []
    meta_files: list[dict[str, Any]] = []
    seen_meta_paths: set[str] = set()

    def register_meta(fpath: Path, mtype: str, dur_us: int, w: int = 0, h: int = 0) -> None:
        norm_p = str(fpath.resolve())
        if norm_p in seen_meta_paths:
            return
        seen_meta_paths.add(norm_p)
        meta_files.append({
            "create_time": int(time.time()),
            "duration": dur_us,
            "extra_info": fpath.name,
            "file_Path": norm_p,
            "height": h,
            "id": _uid(),
            "import_time": int(time.time()),
            "import_time_ms": int(time.time() * 1000),
            "item_source": 1,
            "md5": "",
            "metetype": mtype,
            "roughcut_time_range": {"duration": dur_us, "start": 0},
            "sub_time_range": {"duration": -1, "start": -1},
            "type": 0,
            "width": w,
        })

    def add_video_material(fpath: Path) -> tuple[str, int]:
        fpath = fpath.resolve()
        is_photo = fpath.suffix.lower() in {".png", ".jpg", ".jpeg", ".webp"}
        if is_photo:
            dur_us = 10 * US
            w, h = project.width, project.height
        else:
            info = probe_media(fpath)
            dur_us = _us(info["duration"])
            w, h = info["width"], info["height"]
        mid = _uid()
        videos_mat.append({
            "audio_fade": None,
            "Category_id": "",
            "category_name": "local",
            "check_flag": 63487,
            "crop": {
                "lower_left_x": 0.0, "lower_left_y": 1.0,
                "lower_right_x": 1.0, "lower_right_y": 1.0,
                "upper_left_x": 0.0, "upper_left_y": 0.0,
                "upper_right_x": 1.0, "upper_right_y": 0.0,
            },
            "crop_ratio": "free",
            "crop_scale": 1.0,
            "duration": dur_us,
            "height": h,
            "id": mid,
            "local_material_id": "",
            "material_id": mid,
            "material_name": fpath.name,
            "media_path": "",
            "path": str(fpath),
            "type": "photo" if is_photo else "video",
            "width": w,
        })
        register_meta(fpath, "photo" if is_photo else "video", dur_us, w, h)
        return mid, dur_us

    def add_audio_material(fpath: Path, dur_sec: float) -> str:
        fpath = fpath.resolve()
        dur_us = _us(dur_sec)
        mid = _uid()
        audios_mat.append({
            "app_id": 0,
            "category_id": "",
            "category_name": "local",
            "check_flag": 1,
            "duration": dur_us,
            "effect_id": "",
            "formula_id": "",
            "id": mid,
            "local_material_id": mid,
            "music_id": "",
            "name": fpath.name,
            "path": str(fpath),
            "source_platform": 0,
            "type": "extract_music",
            "wave_points": [],
        })
        register_meta(fpath, "music", dur_us)
        return mid

    def add_speed(speed_val: float = 1.0) -> str:
        sid = _uid()
        speeds_mat.append({
            "curve_speed": None,
            "id": sid,
            "mode": 0,
            "speed": speed_val,
            "type": "speed",
        })
        return sid

    # 1. Main Video Track (V1)
    default_src = Path(project.source).resolve()
    mat_cache: dict[str, tuple[str, int]] = {}
    v1_segments: list[dict[str, Any]] = []
    starts = project.segment_timeline_starts()
    for i, seg in enumerate(project.segments):
        sp = Path(seg.source).resolve() if seg.source else default_src
        key = str(sp)
        if key not in mat_cache:
            mat_cache[key] = add_video_material(sp)
        mid, _ = mat_cache[key]
        spd_id = add_speed(1.0)
        eff_dur = seg.duration - project.effective_overlap(i)
        v1_segments.append({
            "cartoon": False,
            "clip": {
                "alpha": 1.0,
                "flip": {"horizontal": False, "vertical": False},
                "rotation": 0.0,
                "scale": {"x": round(seg.zoom, 3), "y": round(seg.zoom, 3)},
                "transform": {"x": 0.0, "y": 0.0},
            },
            "common_keyframes": [],
            "enable_adjust": True,
            "enable_color_curves": True,
            "enable_color_wheels": True,
            "enable_lut": True,
            "enable_smart_color_adjust": False,
            "extra_material_refs": [spd_id],
            "group_id": "",
            "hdr_settings": {"intensity": 1.0, "mode": 1, "nits": 1000},
            "id": _uid(),
            "intensifies_audio": False,
            "is_placeholder": False,
            "is_tone_modify": False,
            "keyframe_refs": [],
            "last_nonzero_volume": 1.0,
            "material_id": mid,
            "render_index": 0,
            "reverse": False,
            "source_timerange": {"duration": _us(eff_dur), "start": _us(seg.start)},
            "speed": 1.0,
            "target_timerange": {"duration": _us(eff_dur), "start": _us(starts[i])},
            "template_id": "",
            "template_scene": "default",
            "track_attribute": 0,
            "track_render_index": 0,
            "uniform_scale": {"on": True, "value": 1.0},
            "visible": True,
            "volume": 1.0,
        })

    tracks: list[dict[str, Any]] = [{
        "attribute": 0,
        "flag": 0,
        "id": _uid(),
        "is_default_name": True,
        "name": "",
        "segments": v1_segments,
        "type": "video",
    }]

    # 2. B-Roll Overlay Track (V2)
    if project.brolls:
        v2_segs: list[dict[str, Any]] = []
        for br in project.brolls:
            bp = Path(br.path)
            if not bp.is_absolute():
                bp = (default_src.parent / bp).resolve()
            if not bp.is_file():
                continue
            bkey = str(bp)
            if bkey not in mat_cache:
                mat_cache[bkey] = add_video_material(bp)
            mid, _ = mat_cache[bkey]
            spd_id = add_speed(1.0)
            scale_xy = 0.78 if br.mode == "pip_card" else 1.04
            pos_y = 0.36 if br.mode == "pip_card" else 0.0
            v2_segs.append({
                "cartoon": False,
                "clip": {
                    "alpha": 1.0,
                    "flip": {"horizontal": False, "vertical": False},
                    "rotation": 0.0,
                    "scale": {"x": scale_xy, "y": scale_xy},
                    "transform": {"x": 0.0, "y": pos_y},
                },
                "common_keyframes": [],
                "enable_adjust": True,
                "extra_material_refs": [spd_id],
                "id": _uid(),
                "material_id": mid,
                "render_index": 1,
                "reverse": False,
                "source_timerange": {"duration": _us(br.duration), "start": _us(float(getattr(br, "in_point", 0.0) or 0.0))},
                "speed": 1.0,
                "target_timerange": {"duration": _us(br.duration), "start": _us(br.timeline_start)},
                "track_render_index": 1,
                "uniform_scale": {"on": True, "value": 1.0},
                "visible": True,
                "volume": 0.0,
            })
        if v2_segs:
            tracks.append({"attribute": 0, "flag": 0, "id": _uid(), "is_default_name": True, "name": "B-Roll", "segments": v2_segs, "type": "video"})

    # 3. Subtitle / Text Track (T1)
    active_caps = getattr(project, "_nle_captions", None) or project.captions
    if active_caps:
        t_segs: list[dict[str, Any]] = []
        for cap in active_caps:
            tid = _uid()
            content_obj = {
                "styles": [{
                    "fill": {"content": {"render_type": "solid", "solid": {"alpha": 1.0, "color": [1.0, 1.0, 1.0]}}},
                    "font": {"id": "", "path": ""},
                    "range": [0, len(cap.text)],
                    "size": 8.0,
                    "bold": True,
                    "strokes": [{"content": {"render_type": "solid", "solid": {"alpha": 1.0, "color": [0.0, 0.0, 0.0]}}, "width": 0.08}],
                }],
                "text": cap.text,
            }
            texts_mat.append({
                "add_type": 0,
                "alignment": 1,
                "background_alpha": 1.0,
                "background_color": "",
                "background_style": 0,
                "bold_width": 0.0,
                "check_flag": 7,
                "content": json.dumps(content_obj, ensure_ascii=False),
                "font_size": 8.0,
                "global_alpha": 1.0,
                "id": tid,
                "Recognize_text": cap.text,
                "text_color": "#FFFFFF",
                "text_size": 30,
                "type": "subtitle",
            })
            t_segs.append({
                "clip": {
                    "alpha": 1.0,
                    "flip": {"horizontal": False, "vertical": False},
                    "rotation": 0.0,
                    "scale": {"x": 1.0, "y": 1.0},
                    "transform": {"x": 0.0, "y": -0.52},
                },
                "extra_material_refs": [],
                "id": _uid(),
                "material_id": tid,
                "render_index": 14000,
                "source_timerange": None,
                "speed": 1.0,
                "target_timerange": {"duration": _us(max(0.1, cap.t1 - cap.t0)), "start": _us(cap.t0)},
                "track_render_index": 2,
                "visible": True,
                "volume": 1.0,
            })
        tracks.append({"attribute": 0, "flag": 0, "id": _uid(), "is_default_name": True, "name": "Subtitles", "segments": t_segs, "type": "text"})

    # 4. Multi-lane SFX Audio Tracks (avoid any microsecond overlap on the same lane)
    lanes: list[list[tuple[int, int, dict[str, Any]]]] = []
    for cue in sorted(project.sfx_cues, key=lambda c: c.time):
        entry = cat.get_sfx(cue.sfx_id)
        sp = Path(cue.path) if cue.path and Path(cue.path).is_file() else (entry.path if entry else None)
        if not sp or not sp.is_file():
            continue
        dur_s = entry.duration if entry else 0.8
        aid = add_audio_material(sp, dur_s)
        spd = add_speed(1.0)
        st_us = _us(cue.time)
        du_us = _us(min(cue.duration or dur_s, dur_s, max(0.1, project.edited_duration - cue.time)))
        seg_obj = {
            "clip": None,
            "enable_adjust": False,
            "extra_material_refs": [spd],
            "id": _uid(),
            "material_id": aid,
            "reverse": False,
            "source_timerange": {"duration": du_us, "start": 0},
            "speed": 1.0,
            "target_timerange": {"duration": du_us, "start": st_us},
            "visible": True,
            "volume": round(cue.gain, 3),
        }
        placed = False
        for lane in lanes:
            if lane[-1][1] <= st_us:
                lane.append((st_us, st_us + du_us, seg_obj))
                placed = True
                break
        if not placed:
            lanes.append([(st_us, st_us + du_us, seg_obj)])

    for li, lane in enumerate(lanes, 1):
        tracks.append({
            "attribute": 0, "flag": 0, "id": _uid(), "is_default_name": True,
            "name": f"SFX-{li}", "segments": [item[2] for item in lane], "type": "audio",
        })

    # 5. Optional Background Music Track
    if project.music_path:
        mp = Path(project.music_path)
        if not mp.is_absolute():
            cand = ROOT / "assets" / "music" / mp
            mp = cand if cand.is_file() else mp
        if mp.is_file():
            mid = add_audio_material(mp, project.edited_duration)
            music_us = _us(project.music_duration or project.edited_duration)
            spd = add_speed(1.0)
            tracks.append({
                "attribute": 0, "flag": 0, "id": _uid(), "is_default_name": True,
                "name": "Music",
                "segments": [{
                    "clip": None,
                    "enable_adjust": False,
                    "extra_material_refs": [spd],
                    "id": _uid(),
                    "material_id": mid,
                    "reverse": False,
                    "source_timerange": {"duration": music_us, "start": 0},
                    "speed": 1.0,
                    "target_timerange": {"duration": music_us, "start": _us(project.music_start)},
                    "visible": True,
                    "volume": round(project.music_volume, 3),
                }],
                "type": "audio",
            })

    draft_id = _uid()
    draft_content = {
        "canvas_config": {"height": project.height, "ratio": "original", "width": project.width},
        "color_space": 0,
        "config": {"adjust_max_index": 1, "attachment_info": [], "combination_max_index": 1, "export_range": None,
                   "extract_audio_last_index": 1, "lyrics_recognition_id": "", "lyrics_sync": True,
                   "maintrack_adsorb": True, "material_save_mode": 0, "multi_language_current": "none",
                   "multi_language_list": [], "multi_language_main": "none", "multi_language_mode": "none",
                   "original_sound_last_index": 1, "record_audio_last_index": 1, "sticker_max_index": 1,
                   "subtitle_keywords_config": None, "subtitle_recognition_id": "", "subtitle_sync": True,
                   "system_font_list": [], "video_mute": False, "zoom_info_params": None},
        "cover": None,
        "create_time": now_us,
        "duration": total_us,
        "extra_info": None,
        "fps": float(project.fps),
        "free_render_index_mode_on": False,
        "group_container": None,
        "id": draft_id,
        "keyframe_graph_list": [],
        "keyframes": {"adjusts": [], "audios": [], "effects": [], "filters": [], "handwrites": [],
                      "stickers": [], "texts": [], "videos": []},
        "last_modified_platform": {"app_id": 359289, "app_source": "cc", "app_version": app_ver,
                                   "os": "windows", "os_version": "10.0"},
        "materials": {
            "ai_translates": [], "audio_balances": [], "audio_effects": [], "audio_fades": [],
            "audio_track_indexes": [], "audios": audios_mat, "beats": [], "canvases": [],
            "chromas": [], "color_curves": [], "digital_humans": [], "drafts": [], "effects": [],
            "flowers": [], "green_screens": [], "handwrites": [], "hsl": [], "images": [],
            "log_color_wheels": [], "loudnesses": [], "manual_deformations": [], "masks": [],
            "material_animations": [], "material_colors": [], "multi_language_refs": [],
            "placeholders": [], "plugin_effects": [], "primary_color_wheels": [], "realtime_denoises": [],
            "shapes": [], "smart_crops": [], "smart_relights": [], "sound_channel_mappings": [],
            "speeds": speeds_mat, "stickers": [], "tail_leaders": [], "text_templates": [],
            "texts": texts_mat, "time_marks": [], "transitions": [], "video_effects": [],
            "video_trackings": [], "videos": videos_mat, "vocal_beautifys": [], "vocal_separations": [],
        },
        "mutable_config": None,
        "name": name,
        "new_version": "110.0.0",
        "platform": {"app_id": 359289, "app_source": "cc", "app_version": app_ver, "os": "windows", "os_version": "10.0"},
        "relationships": [],
        "render_index_track_mode_on": True,
        "retouch_cover": None,
        "source": "default",
        "static_cover_image_path": "",
        "time_marks": None,
        "tracks": tracks,
        "update_time": now_us,
        "version": 360000,
    }

    draft_meta = {
        "cloud_package_completed_time": "",
        "draft_cloud_capcut_purchase_info": "",
        "draft_cloud_last_action_download": False,
        "draft_cloud_materials": [],
        "draft_cloud_purchase_info": "",
        "draft_cloud_template_id": "",
        "draft_cloud_tutorial_info": "",
        "draft_cloud_videocut_purchase_info": "",
        "draft_cover": "",
        "draft_deeplink_url": "",
        "draft_enterprise_info": {"draft_enterprise_extra": "", "draft_enterprise_id": "", "draft_enterprise_name": ""},
        "draft_fold_path": str(out_draft_dir).replace("\\", "/"),
        "draft_id": draft_id,
        "draft_is_ai_packaging_used": False,
        "draft_is_ai_shorts": False,
        "draft_is_invisible": False,
        "draft_materials": [
            {"type": 0, "value": meta_files},
            {"type": 1, "value": []},
            {"type": 2, "value": []},
            {"type": 3, "value": []},
            {"type": 6, "value": []},
            {"type": 7, "value": []},
            {"type": 8, "value": []},
        ],
        "draft_materials_copied_info": [],
        "draft_name": name,
        "draft_new_version": "",
        "draft_removable_storage_device": "",
        "draft_root_path": str(out_draft_dir.parent).replace("\\", "/"),
        "draft_segment_extra_info": [],
        "draft_timeline_materials_size_": 0,
        "draft_type": "",
        "tm_draft_cloud_completed": "",
        "tm_draft_cloud_modified": 0,
        "tm_draft_create": now_us,
        "tm_draft_modified": now_us,
        "tm_draft_removed": 0,
        "tm_duration": total_us,
    }

    (out_draft_dir / "draft_content.json").write_text(json.dumps(draft_content, ensure_ascii=False, indent=2), encoding="utf-8")
    (out_draft_dir / "draft_meta_info.json").write_text(json.dumps(draft_meta, ensure_ascii=False, indent=2), encoding="utf-8")

    if install_to_capcut:
        cc_root = detect_capcut_drafts_dir()
        if cc_root is None:
            raise RuntimeError("Không tìm thấy thư mục CapCut Desktop trên máy")
        safe_folder = "".join(c if c.isalnum() or c in "-_ " else "_" for c in name).strip() or "vidgen-draft"
        target = cc_root / safe_folder
        if target.exists():
            target = cc_root / f"{safe_folder}-{int(time.time())}"
        shutil.copytree(out_draft_dir, target)
        # Update draft_fold_path inside the installed copy
        draft_meta["draft_fold_path"] = str(target).replace("\\", "/")
        draft_meta["draft_root_path"] = str(cc_root).replace("\\", "/")
        (target / "draft_meta_info.json").write_text(json.dumps(draft_meta, ensure_ascii=False, indent=2), encoding="utf-8")
        return target
    return out_draft_dir


def _rational_sec(sec: float, fps: int = 30) -> str:
    frames = max(0, int(round(sec * fps)))
    frac = Fraction(frames, fps)
    return f"{frac.numerator}/{frac.denominator}s"


def export_fcpxml(project: EditProject, out_file: Path, *, catalog: AssetCatalog | None = None) -> Path:
    """Export Final Cut Pro XML v1.9 (`.fcpxml`) compatible with DaVinci Resolve, Final Cut Pro, and CapCut."""
    cat = catalog or AssetCatalog(ROOT)
    out_file = Path(out_file).resolve()
    out_file.parent.mkdir(parents=True, exist_ok=True)
    fps_i = max(15, min(60, int(round(project.fps))))

    fcpxml = ET.Element("fcpxml", version="1.9")
    resources = ET.SubElement(fcpxml, "resources")
    ET.SubElement(
        resources, "format",
        id="r1", name=f"FFVideoFormat{project.height}p{fps_i}",
        frameDuration=f"1/{fps_i}s", width=str(project.width), height=str(project.height),
    )

    asset_map: dict[str, str] = {}
    res_counter = 2

    def reg_asset(p: Path, dur_s: float, has_v: bool = True, has_a: bool = True) -> str:
        nonlocal res_counter
        rp = str(p.resolve())
        if rp in asset_map:
            return asset_map[rp]
        rid = f"r{res_counter}"
        res_counter += 1
        ast = ET.SubElement(
            resources, "asset",
            id=rid, name=p.name, start="0s", duration=_rational_sec(max(dur_s, 1.0), fps_i),
            hasVideo="1" if has_v else "0", hasAudio="1" if has_a else "0", format="r1",
        )
        ET.SubElement(ast, "media-rep", kind="original-media", src=_file_uri(p))
        asset_map[rp] = rid
        return rid

    default_src = Path(project.source).resolve()
    reg_asset(default_src, max(project.original_duration, project.edited_duration), True, project.has_audio)

    lib = ET.SubElement(fcpxml, "library")
    ev = ET.SubElement(lib, "event", name="EditStudio")
    proj_el = ET.SubElement(ev, "project", name=project.title)
    seq = ET.SubElement(
        proj_el, "sequence", format="r1",
        duration=_rational_sec(project.edited_duration, fps_i), tcStart="0s", tcFormat="NDF",
    )
    spine = ET.SubElement(seq, "spine")

    starts = project.segment_timeline_starts()
    first_clip_el: ET.Element | None = None
    for i, seg in enumerate(project.segments):
        sp = Path(seg.source).resolve() if seg.source else default_src
        rid = reg_asset(sp, max(project.original_duration, seg.end + 1.0), True, project.has_audio)
        eff_dur = max(0.05, seg.duration - project.effective_overlap(i))
        ac = ET.SubElement(
            spine, "asset-clip",
            name=f"Seg-{seg.index}", ref=rid,
            offset=_rational_sec(starts[i], fps_i),
            start=_rational_sec(seg.start, fps_i),
            duration=_rational_sec(eff_dur, fps_i),
        )
        if first_clip_el is None:
            first_clip_el = ac

    # Attach B-rolls & SFX cues to first spine clip as connected lane items so NLEs preserve exact global offsets
    if first_clip_el is not None:
        first_src_start = project.segments[0].start if project.segments else 0.0
        for br in project.brolls:
            bp = Path(br.path)
            if not bp.is_absolute():
                bp = (default_src.parent / bp).resolve()
            if not bp.is_file():
                continue
            brid = reg_asset(bp, br.duration + 1.0, True, False)
            ET.SubElement(
                first_clip_el, "asset-clip",
                name=f"Broll-{br.index}", lane="1", ref=brid,
                offset=_rational_sec(first_src_start + br.timeline_start, fps_i),
                start=_rational_sec(float(getattr(br, "in_point", 0.0) or 0.0), fps_i), duration=_rational_sec(br.duration, fps_i),
            )
        for idx, cue in enumerate(project.sfx_cues, 1):
            entry = cat.get_sfx(cue.sfx_id)
            sp = Path(cue.path) if cue.path and Path(cue.path).is_file() else (entry.path if entry else None)
            if not sp or not sp.is_file():
                continue
            s_dur = entry.duration if entry else 0.8
            srid = reg_asset(sp, s_dur, False, True)
            ET.SubElement(
                first_clip_el, "asset-clip",
                name=cue.sfx_id, lane=str(-1 - (idx % 2)), ref=srid,
                offset=_rational_sec(first_src_start + cue.time, fps_i),
                start="0s", duration=_rational_sec(min(s_dur, cue.duration or s_dur), fps_i), role="effects",
            )

    ET.indent(fcpxml, space="  ")
    xml_body = ET.tostring(fcpxml, encoding="unicode")
    out_file.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE fcpxml>\n' + xml_body + "\n", encoding="utf-8")
    return out_file


def export_premiere_xml(project: EditProject, out_file: Path, *, catalog: AssetCatalog | None = None) -> Path:
    """Export XMEML v4 (`.xml`) compatible with Adobe Premiere Pro, DaVinci Resolve, and Kdenlive."""
    cat = catalog or AssetCatalog(ROOT)
    out_file = Path(out_file).resolve()
    out_file.parent.mkdir(parents=True, exist_ok=True)
    fps_i = max(15, min(60, int(round(project.fps))))

    def fnum(sec: float) -> str:
        return str(max(0, int(round(sec * fps_i))))

    root = ET.Element("xmeml", version="4")
    seq = ET.SubElement(root, "sequence", id="seq-1")
    ET.SubElement(seq, "name").text = project.title
    ET.SubElement(seq, "duration").text = fnum(project.edited_duration)
    rate = ET.SubElement(seq, "rate")
    ET.SubElement(rate, "timebase").text = str(fps_i)
    ET.SubElement(rate, "ntsc").text = "FALSE"

    media = ET.SubElement(seq, "media")
    video = ET.SubElement(media, "video")
    vfmt = ET.SubElement(video, "format")
    sc = ET.SubElement(vfmt, "samplecharacteristics")
    ET.SubElement(sc, "width").text = str(project.width)
    ET.SubElement(sc, "height").text = str(project.height)
    r2 = ET.SubElement(sc, "rate")
    ET.SubElement(r2, "timebase").text = str(fps_i)
    ET.SubElement(r2, "ntsc").text = "FALSE"

    vtrack = ET.SubElement(video, "track")
    default_src = Path(project.source).resolve()
    starts = project.segment_timeline_starts()
    for i, seg in enumerate(project.segments):
        sp = Path(seg.source).resolve() if seg.source else default_src
        eff_dur = max(0.05, seg.duration - project.effective_overlap(i))
        ci = ET.SubElement(vtrack, "clipitem", id=f"vclip-{i + 1}")
        ET.SubElement(ci, "name").text = sp.name
        ET.SubElement(ci, "start").text = fnum(starts[i])
        ET.SubElement(ci, "end").text = fnum(starts[i] + eff_dur)
        ET.SubElement(ci, "in").text = fnum(seg.start)
        ET.SubElement(ci, "out").text = fnum(seg.start + eff_dur)
        fl = ET.SubElement(ci, "file", id=f"file-v-{i + 1}")
        ET.SubElement(fl, "name").text = sp.name
        ET.SubElement(fl, "pathurl").text = _file_uri(sp)

    audio_el = ET.SubElement(media, "audio")
    sfx_track = ET.SubElement(audio_el, "track")
    for idx, cue in enumerate(project.sfx_cues, 1):
        entry = cat.get_sfx(cue.sfx_id)
        sp = Path(cue.path) if cue.path and Path(cue.path).is_file() else (entry.path if entry else None)
        if not sp or not sp.is_file():
            continue
        sdur = entry.duration if entry else 0.8
        sdur = min(sdur, cue.duration or sdur)
        aci = ET.SubElement(sfx_track, "clipitem", id=f"sfx-{idx}")
        ET.SubElement(aci, "name").text = cue.sfx_id
        ET.SubElement(aci, "start").text = fnum(cue.time)
        ET.SubElement(aci, "end").text = fnum(cue.time + sdur)
        ET.SubElement(aci, "in").text = "0"
        ET.SubElement(aci, "out").text = fnum(sdur)
        afl = ET.SubElement(aci, "file", id=f"file-sfx-{idx}")
        ET.SubElement(afl, "name").text = sp.name
        ET.SubElement(afl, "pathurl").text = _file_uri(sp)

    ET.indent(root, space="  ")
    out_file.write_text('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n' + ET.tostring(root, encoding="unicode") + "\n", encoding="utf-8")
    return out_file
