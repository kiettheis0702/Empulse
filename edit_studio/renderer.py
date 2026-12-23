"""FFmpeg 8 multi-track video & audio renderer for `edit_studio`."""
from __future__ import annotations

import os
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from media_common.video_library import after_render

from .catalog import ROOT, AssetCatalog
from .timeline import CaptionCue, ClipSegment, EditProject, ffmpeg_bin, ffprobe_bin, probe_media

SAMPLE_RATE = 48000
FONTS_DIR = ROOT / "templates" / "_shared" / "fonts"
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}


class RenderEditError(RuntimeError):
    pass


def _run_ffmpeg(args: list[str]) -> None:
    cmd = [ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y", *args]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if proc.returncode != 0:
        raise RenderEditError(f"FFmpeg lỗi ({proc.returncode}): {proc.stderr.strip()[:600]}")


def probe_duration(path: Path) -> float:
    proc = subprocess.run(
        [ffprobe_bin(), "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    )
    return float(proc.stdout.strip() or 0.0)


def _esc_filter_path(path: Path) -> str:
    s = path.resolve().as_posix()
    return s.replace("\\", "/").replace(":", r"\:").replace("'", r"\'")


_NVENC_AVAILABLE: bool | None = None


def _pick_encoder(preview: bool = False) -> list[str]:
    global _NVENC_AVAILABLE
    cpu_only = os.getenv("STUDIO_CPU_ONLY") == "1"
    if _NVENC_AVAILABLE is None and not cpu_only:
        try:
            probe = subprocess.run(
                [ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.1",
                 "-c:v", "h264_nvenc", "-f", "null", "-"],
                capture_output=True, timeout=15,
            )
            _NVENC_AVAILABLE = probe.returncode == 0
        except Exception:  # noqa: BLE001
            _NVENC_AVAILABLE = False
    if _NVENC_AVAILABLE and not cpu_only:
        return ["-c:v", "h264_nvenc", "-preset", "p3" if preview else "p5", "-rc", "vbr", "-cq", "27" if preview else "19", "-b:v", "0"]
    if preview:
        return ["-c:v", "libx264", "-preset", "ultrafast", "-crf", "26"]
    return ["-c:v", "libx264", "-preset", "fast", "-crf", "19"]


def _ass_ts(sec: float) -> str:
    cs = int(round(max(0.0, sec) * 100))
    h, rem = divmod(cs, 360000)
    m, rem = divmod(rem, 6000)
    s, c = divmod(rem, 100)
    return f"{h}:{m:02d}:{s:02d}.{c:02d}"


def _ass_esc(txt: str) -> str:
    return txt.replace("\\", r"\\").replace("{", r"\{").replace("}", r"\}")


def build_ass_captions(
    captions: list[CaptionCue],
    width: int,
    height: int,
    style: str = "tiktok-pop",
    split_top_windows: list[tuple[float, float]] | None = None,
) -> str:
    scale = min(width, height) / 1080.0
    is_vert = height > width
    margin_v = int(round((470 if is_vert else 92) * scale))
    split_margin_v = int(round(835 * scale)) if is_vert else margin_v
    margin_l = int(round(76 * scale))
    margin_r = int(round((148 if is_vert else 76) * scale))

    if style == "hormozi":
        fsize, prim, sec, out_c, back_c, bstyle, out_w, shd = (
            int(round(78 * scale)), "&H00FFFFFF", "&H0000E5FF", "&H00000000", "&H80000000", 1, round(6 * scale, 1), round(3 * scale, 1)
        )
    elif style == "dan-koe":
        fsize, prim, sec, out_c, back_c, bstyle, out_w, shd = (
            int(round(62 * scale)), "&H00F8FAFC", "&H00F59E0B", "&H0009090B", "&H90000000", 1, round(3 * scale, 1), round(4 * scale, 1)
        )
    elif style == "box-pill":
        fsize, prim, sec, out_c, back_c, bstyle, out_w, shd = (
            int(round(60 * scale)), "&H00FFFFFF", "&H0038BDF8", "&H3814100E", "&H3814100E", 3, round(16 * scale, 1), 0
        )
    elif style == "empire-clean":
        fsize, prim, sec, out_c, back_c, bstyle, out_w, shd = (
            int(round(66 * scale)), "&H00FFFFFF", "&H0026B9FF", "&H001E1B18", "&H78000000", 1, round(4.5 * scale, 1), round(2 * scale, 1)
        )
    elif style == "karaoke":
        fsize, prim, sec, out_c, back_c, bstyle, out_w, shd = (
            int(round(68 * scale)), "&H0038BDF8", "&H00FFFFFF", "&H00000000", "&H70000000", 1, round(4.5 * scale, 1), round(2 * scale, 1)
        )
    elif style == "neon-glow":
        fsize, prim, sec, out_c, back_c, bstyle, out_w, shd = (
            int(round(72 * scale)), "&H00FFFFFF", "&H00F8BD38", "&H000A0F1C", "&H00000000", 1, round(3.0 * scale, 1), 0
        )
    else:  # tiktok-pop
        fsize, prim, sec, out_c, back_c, bstyle, out_w, shd = (
            int(round(70 * scale)), "&H0058D5FF", "&H00FFFFFF", "&H00000000", "&H78000000", 1, round(5 * scale, 1), round(2.5 * scale, 1)
        )

    header = [
        "[Script Info]",
        "ScriptType: v4.00+",
        f"PlayResX: {width}",
        f"PlayResY: {height}",
        "WrapStyle: 0",
        "ScaledBorderAndShadow: yes",
        "",
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, "
        "Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        f"Style: Default,Be Vietnam Pro,{fsize},{prim},{sec},{out_c},{back_c},-1,0,0,0,100,100,0,0,"
        f"{bstyle},{out_w},{shd},2,{margin_l},{margin_r},{margin_v},1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
    ]
    events: list[str] = []
    for cue in captions:
        if not cue.words:
            continue
        t0s, t1s = _ass_ts(cue.t0), _ass_ts(cue.t1)
        mid_t = 0.5 * (cue.t0 + cue.t1)
        in_split = bool(
            is_vert
            and split_top_windows
            and any(w0 - 0.05 <= mid_t <= w1 + 0.05 for (w0, w1) in split_top_windows)
        )
        eff_mv = split_margin_v if in_split else margin_v
        mv_col = str(eff_mv) if in_split else "0"
        if style == "hormozi":
            parts = []
            for i, w in enumerate(cue.words):
                cs = max(5, int(round((w.t1 - w.t0) * 100)))
                col = r"{\c&H0000E5FF&}" if (i == len(cue.words) - 1 or any(ch.isdigit() for ch in w.text)) else r"{\c&H00FFFFFF&}"
                parts.append(f"{{\\k{cs}}}{col}{_ass_esc(w.text.upper())}")
            anim = r"{\fscx85\fscy85\t(0,80,\fscx106\fscy106)\t(80,135,\fscx100\fscy100)}"
            events.append(f"Dialogue: 0,{t0s},{t1s},Default,,0,0,{mv_col},,{anim}{' '.join(parts)}")
        elif style in ("dan-koe", "empire-clean"):
            hi_tag = r"{\c&H0026B9FF&}" if style == "empire-clean" else r"{\c&H0058D5FF&}"
            base_tag = r"{\c&H00FFFFFF&}"
            rendered = []
            for i, w in enumerate(cue.words):
                wt = _ass_esc(w.text)
                if i == len(cue.words) - 1 and len(cue.words) > 1 or any(ch.isdigit() for ch in w.text):
                    rendered.append(f"{hi_tag}{wt}{base_tag}")
                else:
                    rendered.append(wt)
            anim = r"{\fad(75,55)\fscx95\fscy95\t(0,100,\fscx100\fscy100)}"
            events.append(f"Dialogue: 0,{t0s},{t1s},Default,,0,0,{mv_col},,{anim}{' '.join(rendered)}")
        elif style == "neon-glow":
            # Dual-layer CapCut-style outer Neon Halo (Layer 0 blurred border) + razor-sharp core (Layer 1)
            # Explicit \an2\pos(cx,cy) prevents LibASS collision-stacking Layer 1 above Layer 0!
            txt_plain = " ".join(_ass_esc(w.text) for w in cue.words)
            pos_x = (width + margin_l - margin_r) // 2 if is_vert else width // 2
            pos_y = height - eff_mv
            glow_bord = max(6, int(round(12 * scale)))
            glow_blur = max(4, int(round(8 * scale)))
            glow_tag = rf"{{\an2\pos({pos_x},{pos_y})\fad(65,50)\bord{glow_bord}\blur{glow_blur}\3c&H00F8BD38&\1a&HFF&\3a&H38&}}"
            core_parts = []
            for idx, w in enumerate(cue.words):
                wt = _ass_esc(w.text)
                if idx == len(cue.words) - 1 or any(ch.isdigit() for ch in w.text):
                    core_parts.append(r"{\c&H0066E0FF&}" + wt + r"{\c&H00FFFFFF&}")
                else:
                    core_parts.append(wt)
            core_anim = rf"{{\an2\pos({pos_x},{pos_y})\fad(65,50)\fscx92\fscy92\t(0,95,\fscx103\fscy103)\t(95,145,\fscx100\fscy100)}}"
            events.append(f"Dialogue: 0,{t0s},{t1s},Default,,0,0,0,,{glow_tag}{txt_plain}")
            events.append(f"Dialogue: 1,{t0s},{t1s},Default,,0,0,0,,{core_anim}{' '.join(core_parts)}")
        elif style in ("tiktok-pop", "karaoke"):
            parts = []
            for w in cue.words:
                cs = max(5, int(round((w.t1 - w.t0) * 100)))
                ktag = "\\kf" if style == "karaoke" else "\\k"
                parts.append(f"{{{ktag}{cs}}}{_ass_esc(w.text)}")
            anim = r"{\fscx88\fscy88\t(0,85,\fscx103\fscy103)\t(85,140,\fscx100\fscy100)}" if style == "tiktok-pop" else r"{\fad(60,50)}"
            events.append(f"Dialogue: 0,{t0s},{t1s},Default,,0,0,{mv_col},,{anim}{' '.join(parts)}")
        else:
            txt = " ".join(_ass_esc(w.text) for w in cue.words)
            events.append(f"Dialogue: 0,{t0s},{t1s},Default,,0,0,{mv_col},,{{\\fad(70,50)}}{txt}")
    return "\n".join(header + events) + "\n"


def _atempo_filter(spd: float) -> str:
    spd = max(0.25, min(4.0, float(spd)))
    parts: list[str] = []
    rem = spd
    while rem > 2.0:
        parts.append("atempo=2.0")
        rem /= 2.0
    while rem < 0.5:
        parts.append("atempo=0.5")
        rem /= 0.5
    if abs(rem - 1.0) > 0.005 or not parts:
        parts.append(f"atempo={rem:.4f}")
    return ",".join(parts)


def _render_single_segment_video(seg: ClipSegment, default_src: Path, out_mp4: Path,
                                 tw: int, th: int, fps: float, reframe: str, enc: list[str]) -> None:
    src = Path(seg.source).resolve() if seg.source else default_src
    raw_dur = seg.raw_duration
    dur = seg.duration
    is_img = src.suffix.lower() in IMAGE_EXTS
    z_base = max(1.0, seg.zoom)
    zw = int(round(tw * (z_base * 1.05 if seg.motion in ("push_in", "pull_out") else z_base)))
    zh = int(round(th * (z_base * 1.05 if seg.motion in ("push_in", "pull_out") else z_base)))
    zw += zw % 2
    zh += zh % 2

    fx = max(0.0, min(1.0, float(getattr(seg, "focus_x", 0.5))))
    ramp = getattr(seg, "speed_ramp", "none") or "none"
    spd = max(0.25, min(4.0, float(getattr(seg, "speed", 1.0) or 1.0)))

    if not is_img and ramp in ("fast_in_slow", "slow_in_fast") and raw_dur >= 0.4:
        frac_a, spd_a, spd_b = (0.45, 2.4, 0.55) if ramp == "fast_in_slow" else (0.50, 0.60, 2.50)
        t_split = round(raw_dur * frac_a, 4)
        z_b = int(round(tw * z_base * 1.06)) + (int(round(tw * z_base * 1.06)) % 2)
        zh_b = int(round(th * z_base * 1.06)) + (int(round(th * z_base * 1.06)) % 2)
        blur_a = ",tblend=all_mode=average" if spd_a > 1.5 else ""
        blur_b = ",tblend=all_mode=average" if spd_b > 1.5 else ""
        vf = (
            f"[0:v]split=2[va0][vb0];"
            f"[va0]trim=0:{t_split:.4f},setpts=(PTS-STARTPTS)/{spd_a:.3f},fps={fps:.3f},"
            f"scale={zw}:{zh}:force_original_aspect_ratio=increase,crop={tw}:{th}:(iw-{tw})*{fx:.3f}:(ih-{th})/2{blur_a},setsar=1,format=yuv420p[va];"
            f"[vb0]trim={t_split:.4f}:{raw_dur:.4f},setpts=(PTS-STARTPTS)/{spd_b:.3f},fps={fps:.3f},"
            f"scale={z_b}:{zh_b}:force_original_aspect_ratio=increase,crop={tw}:{th}:(iw-{tw})*{fx:.3f}:(ih-{th})/2{blur_b},setsar=1,format=yuv420p[vb];"
            f"[va][vb]concat=n=2:v=1:a=0[vout]"
        )
        _run_ffmpeg(["-ss", f"{seg.start:.4f}", "-t", f"{raw_dur:.4f}", "-i", str(src),
                     "-filter_complex", vf, "-map", "[vout]", *enc, "-an", str(out_mp4)])
        return

    pts_prefix = f"setpts=(PTS-STARTPTS)/{spd:.4f}," if (not is_img and abs(spd - 1.0) > 0.01) else ""
    shutter_blur = ",tblend=all_mode=average" if (not is_img and spd >= 1.85) else ""

    if seg.motion in ("push_in", "pull_out") and reframe != "blur":
        z0 = max(1.0, seg.zoom)
        sw = int(round(tw * z0 * 1.07)) + (int(round(tw * z0 * 1.07)) % 2)
        sh = int(round(th * z0 * 1.07)) + (int(round(th * z0 * 1.07)) % 2)
        n_frames = max(2, int(round(dur * fps)))
        z_expr = f"1.0+0.065*on/{n_frames}" if seg.motion == "push_in" else f"1.065-0.065*on/{n_frames}"
        vf = (
            f"{pts_prefix}fps={fps:.3f},scale={sw}:{sh}:force_original_aspect_ratio=increase,"
            f"crop={sw}:{sh}:(iw-{sw})*{fx:.3f}:(ih-{sh})/2,"
            f"zoompan=z='{z_expr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={tw}x{th}:fps={fps:.3f}"
            f"{shutter_blur},setsar=1,format=yuv420p"
        )
        is_complex = False
    elif reframe == "blur":
        vf = (
            f"[0:v]{pts_prefix}fps={fps:.3f},split=2[bg][fg];"
            f"[bg]scale={tw}:{th}:force_original_aspect_ratio=increase,crop={tw}:{th},boxblur=24:4,eq=brightness=-0.12[bg2];"
            f"[fg]scale={zw}:-2:force_original_aspect_ratio=decrease[fg2];"
            f"[bg2][fg2]overlay=(W-w)/2:(H-h)/2,crop={tw}:{th}{shutter_blur},setsar=1,format=yuv420p[vout]"
        )
        is_complex = True
    else:
        vf = (
            f"{pts_prefix}fps={fps:.3f},scale={zw}:{zh}:force_original_aspect_ratio=increase,"
            f"crop={tw}:{th}:(iw-{tw})*{fx:.3f}:(ih-{th})/2{shutter_blur},setsar=1,format=yuv420p"
        )
        is_complex = False

    in_args = ["-loop", "1", "-t", f"{dur:.4f}", "-i", str(src)] if is_img else ["-ss", f"{seg.start:.4f}", "-t", f"{raw_dur:.4f}", "-i", str(src)]
    if is_complex:
        _run_ffmpeg([*in_args, "-filter_complex", vf, "-map", "[vout]", *enc, "-an", str(out_mp4)])
    else:
        _run_ffmpeg([*in_args, "-vf", vf, *enc, "-an", str(out_mp4)])


def _assemble_video_spine(project: EditProject, seg_videos: list[Path], out_mp4: Path,
                          fps: float, enc: list[str]) -> None:
    if len(seg_videos) == 1:
        _run_ffmpeg(["-i", str(seg_videos[0]), "-c", "copy", str(out_mp4)])
        return
    has_xfade = any(project.effective_overlap(i) > 0.0 for i in range(len(project.segments) - 1))
    if not has_xfade:
        lst = out_mp4.with_suffix(".concat.txt")
        lst.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in seg_videos), encoding="utf-8")
        _run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out_mp4)])
        return

    # Chain xfade across segments (using `fade` of 0.02s fallback only if mixed with `cut`, or chunking by cut)
    # Better: group contiguous xfade runs and concat between hard cuts so arbitrarily many segments scale cleanly!
    groups: list[list[int]] = [[0]]
    for i in range(len(seg_videos) - 1):
        if project.effective_overlap(i) > 0.0:
            groups[-1].append(i + 1)
        else:
            groups.append([i + 1])

    group_files: list[Path] = []
    for g_idx, idxs in enumerate(groups):
        if len(idxs) == 1:
            group_files.append(seg_videos[idxs[0]])
            continue
        g_out = out_mp4.parent / f"xfade_group_{g_idx:03d}.mp4"
        in_args: list[str] = []
        for k in idxs:
            in_args += ["-i", str(seg_videos[k])]
        filters: list[str] = [f"[{j}:v]fps={fps:.3f},settb=AVTB[v{j}]" for j in range(len(idxs))]
        cum_dur = probe_duration(seg_videos[idxs[0]])
        prev_lbl = "[v0]"
        for step, seg_k in enumerate(idxs[:-1], 1):
            ov = project.effective_overlap(seg_k)
            tr_name = project.segments[seg_k].transition
            offset = max(0.02, round(cum_dur - ov, 4))
            out_lbl = f"[vx{step}]"
            filters.append(f"{prev_lbl}[v{step}]xfade=transition={tr_name}:duration={ov:.4f}:offset={offset:.4f}{out_lbl}")
            nxt_dur = probe_duration(seg_videos[idxs[step]])
            cum_dur = offset + nxt_dur
            prev_lbl = out_lbl
        _run_ffmpeg([*in_args, "-filter_complex", ";".join(filters), "-map", prev_lbl, *enc, "-pix_fmt", "yuv420p", str(g_out)])
        group_files.append(g_out)

    if len(group_files) == 1:
        _run_ffmpeg(["-i", str(group_files[0]), "-c", "copy", str(out_mp4)])
    else:
        lst = out_mp4.with_suffix(".concat.txt")
        lst.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in group_files), encoding="utf-8")
        _run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out_mp4)])


def _overlay_brolls(spine_mp4: Path, project: EditProject, out_mp4: Path,
                    tw: int, th: int, fps: float, enc: list[str], catalog: AssetCatalog) -> Path:
    if not project.brolls:
        return spine_mp4
    in_args: list[str] = ["-i", str(spine_mp4)]
    filters: list[str] = []
    cur_lbl = "[0:v]"
    inp_idx = 1

    leak_asset = catalog.resolve_overlay("light-leak-warm-flash.mp4")

    for b_i, br in enumerate(project.brolls):
        bpath = Path(br.path)
        if not bpath.is_absolute():
            bpath = (Path(project.source).parent / bpath).resolve()
        if not bpath.is_file():
            continue
        t0 = max(0.0, br.timeline_start)
        t1 = t0 + max(0.2, br.duration)
        in_pt = max(0.0, float(getattr(br, "in_point", 0.0) or 0.0))
        is_img = bpath.suffix.lower() in IMAGE_EXTS
        if is_img:
            in_args += ["-loop", "1", "-t", f"{br.duration:.4f}", "-i", str(bpath)]
        elif in_pt > 0.01:
            in_args += ["-ss", f"{in_pt:.4f}", "-stream_loop", "-1", "-t", f"{br.duration:.4f}", "-i", str(bpath)]
        else:
            in_args += ["-stream_loop", "-1", "-t", f"{br.duration:.4f}", "-i", str(bpath)]

        blbl = f"[br{b_i}]"
        out_lbl = f"[vo{b_i}]"
        if br.mode == "pip_card":
            cw = int(round(tw * 0.78)) - (int(round(tw * 0.78)) % 2)
            ch = int(round(cw * 9 / 16)) - (int(round(cw * 9 / 16)) % 2)
            py = int(round(th * 0.14))
            filters.append(
                f"[{inp_idx}:v]fps={fps:.3f},scale={cw}:{ch}:force_original_aspect_ratio=increase,"
                f"crop={cw}:{ch},pad={cw + 12}:{ch + 12}:6:6:color=white@0.95,setpts=PTS-STARTPTS+{t0:.4f}/TB{blbl}"
            )
            filters.append(
                f"{cur_lbl}{blbl}overlay=(W-w)/2:{py}:eof_action=pass:enable='between(t,{t0:.3f},{t1:.3f})'{out_lbl}"
            )
        elif br.mode == "split_top":
            sh_top = (th // 2) - ((th // 2) % 2)
            sh_bot = th - sh_top
            spk_y0 = max(0, min(th - sh_bot, int(round(th * 0.13))))
            filters.append(
                f"{cur_lbl}split=2[sp_bg{b_i}][sp_src{b_i}];"
                f"[sp_src{b_i}]crop={tw}:{sh_bot}:0:{spk_y0}[sp_bot{b_i}];"
                f"[sp_bg{b_i}][sp_bot{b_i}]overlay=0:{sh_top}:eof_action=pass:enable='between(t,{t0:.3f},{t1:.3f})'[sp_reframed{b_i}]"
            )
            filters.append(
                f"[{inp_idx}:v]fps={fps:.3f},scale={tw}:{sh_top}:force_original_aspect_ratio=increase,"
                f"crop={tw}:{sh_top},pad={tw}:{sh_top + 6}:0:0:color=white@0.95,setpts=PTS-STARTPTS+{t0:.4f}/TB{blbl}"
            )
            filters.append(
                f"[sp_reframed{b_i}]{blbl}overlay=0:0:eof_action=pass:enable='between(t,{t0:.3f},{t1:.3f})'{out_lbl}"
            )
        else:  # fullscreen
            filters.append(
                f"[{inp_idx}:v]fps={fps:.3f},scale={int(tw*1.04)}:{int(th*1.04)}:force_original_aspect_ratio=increase,"
                f"crop={tw}:{th},setsar=1,setpts=PTS-STARTPTS+{t0:.4f}/TB{blbl}"
            )
            filters.append(
                f"{cur_lbl}{blbl}overlay=0:0:eof_action=pass:enable='between(t,{t0:.3f},{t1:.3f})'{out_lbl}"
            )
        cur_lbl = out_lbl
        inp_idx += 1

        if br.flash_in and leak_asset is not None:
            ft0 = max(0.0, t0 - 0.18)
            ft1 = ft0 + 0.55
            in_args += ["-i", str(leak_asset)]
            flbl = f"[fl{b_i}]"
            fout = f"[vf{b_i}]"
            filters.append(f"[{inp_idx}:v]fps={fps:.3f},scale={tw}:{th},setpts=PTS-STARTPTS+{ft0:.4f}/TB{flbl}")
            filters.append(
                f"{cur_lbl}{flbl}blend=all_mode=screen:all_opacity=0.65:enable='between(t,{ft0:.3f},{ft1:.3f})'{fout}"
            )
            cur_lbl = fout
            inp_idx += 1

    if not filters:
        return spine_mp4
    _run_ffmpeg([*in_args, "-filter_complex", ";".join(filters), "-map", cur_lbl, *enc, "-pix_fmt", "yuv420p", str(out_mp4)])
    return out_mp4


def _render_callout_png(co, tw: int, th: int, out_png: Path) -> Path:
    """Render a crisp anti-aliased RGBA Callout / Chapter / Alert card inside the TikTok safe zone."""
    scale = min(tw, th) / 1080.0
    canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)

    palettes = {
        "glass-gold": ((11, 17, 32, 228), (250, 204, 21, 255), (255, 255, 255, 255), (253, 224, 71, 255)),
        "alert-red": ((28, 10, 16, 236), (244, 63, 94, 255), (255, 255, 255, 255), (253, 164, 175, 255)),
        "emerald-win": ((8, 28, 22, 232), (52, 211, 153, 255), (255, 255, 255, 255), (167, 243, 208, 255)),
        "clean-pill": ((15, 23, 42, 224), (56, 189, 248, 255), (248, 250, 252, 255), (186, 230, 253, 255)),
    }
    bg_c, acc_c, title_c, sub_c = palettes.get(co.style, palettes["glass-gold"])

    f_bold_p = FONTS_DIR / "BeVietnamPro-Black.ttf"
    f_sub_p = FONTS_DIR / "BeVietnamPro-SemiBold.ttf"
    f_title = ImageFont.truetype(str(f_bold_p), max(18, int(round(38 * scale)))) if f_bold_p.is_file() else ImageFont.load_default()
    f_sub = ImageFont.truetype(str(f_sub_p), max(14, int(round(26 * scale)))) if f_sub_p.is_file() else ImageFont.load_default()

    tb = draw.textbbox((0, 0), co.title, font=f_title)
    t_w, t_h = tb[2] - tb[0], tb[3] - tb[1]
    s_w, s_h = (0, 0)
    if co.subtitle:
        sb = draw.textbbox((0, 0), co.subtitle, font=f_sub)
        s_w, s_h = sb[2] - sb[0], sb[3] - sb[1]

    pad_x = int(round(36 * scale))
    pad_y = int(round(22 * scale))
    bar_w = max(6, int(round(10 * scale)))
    card_w = min(int(tw * 0.80), max(t_w, s_w) + pad_x * 2 + bar_w)
    card_h = t_h + (s_h + int(round(10 * scale)) if co.subtitle else 0) + pad_y * 2

    x0 = int(tw * 0.07) if co.position == "upper-left" else (tw - card_w) // 2
    y0 = int(th * 0.135)

    # Soft drop shadow
    shd = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shd)
    sdraw.rounded_rectangle([x0, y0 + int(8 * scale), x0 + card_w, y0 + card_h + int(8 * scale)],
                            radius=int(round(24 * scale)), fill=(0, 0, 0, 125))
    canvas = Image.alpha_composite(canvas, shd.filter(ImageFilter.GaussianBlur(radius=max(3, int(10 * scale)))))
    draw = ImageDraw.Draw(canvas)

    draw.rounded_rectangle([x0, y0, x0 + card_w, y0 + card_h], radius=int(round(24 * scale)),
                           fill=bg_c, outline=acc_c, width=max(2, int(round(3 * scale))))
    draw.rounded_rectangle([x0 + int(round(14 * scale)), y0 + int(round(16 * scale)),
                            x0 + int(round(14 * scale)) + bar_w, y0 + card_h - int(round(16 * scale))],
                           radius=bar_w // 2, fill=acc_c)

    tx = x0 + int(round(28 * scale)) + bar_w
    ty = y0 + pad_y
    draw.text((tx - tb[0], ty - tb[1]), co.title, font=f_title, fill=title_c)
    if co.subtitle:
        sb = draw.textbbox((0, 0), co.subtitle, font=f_sub)
        draw.text((tx - sb[0], ty + t_h + int(round(12 * scale)) - sb[1]), co.subtitle, font=f_sub, fill=sub_c)

    out_png.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_png)
    return out_png


def _overlay_callouts(video_in: Path, project: EditProject, out_mp4: Path,
                      work_dir: Path, tw: int, th: int, fps: float, enc: list[str]) -> Path:
    callouts = getattr(project, "callouts", None) or []
    if not callouts:
        return video_in
    in_args: list[str] = ["-i", str(video_in)]
    filters: list[str] = []
    cur_lbl = "[0:v]"
    co_dir = work_dir / "callouts"
    for idx, co in enumerate(callouts):
        if not co.title.strip():
            continue
        png = _render_callout_png(co, tw, th, co_dir / f"co_{idx:02d}.png")
        t0 = max(0.0, co.timeline_start)
        dur = max(0.4, co.duration)
        t1 = t0 + dur
        in_args += ["-loop", "1", "-t", f"{dur:.4f}", "-i", str(png)]
        inp_i = idx + 1
        clbl = f"[co{idx}]"
        olbl = f"[vco{idx}]"
        fade_out_st = max(0.1, dur - 0.22)
        filters.append(
            f"[{inp_i}:v]fps={fps:.3f},format=rgba,"
            f"fade=t=in:st=0:d=0.18:alpha=1,fade=t=out:st={fade_out_st:.3f}:d=0.22:alpha=1,"
            f"setpts=PTS-STARTPTS+{t0:.4f}/TB{clbl}"
        )
        filters.append(f"{cur_lbl}{clbl}overlay=0:0:eof_action=pass:enable='between(t,{t0:.3f},{t1:.3f})'{olbl}")
        cur_lbl = olbl
    if not filters:
        return video_in
    _run_ffmpeg([*in_args, "-filter_complex", ";".join(filters), "-map", cur_lbl, *enc, "-pix_fmt", "yuv420p", str(out_mp4)])
    return out_mp4


def _apply_polish_and_captions(video_in: Path, project: EditProject, total_dur: float,
                               out_mp4: Path, work_dir: Path, tw: int, th: int,
                               enc: list[str], catalog: AssetCatalog) -> Path:
    vf_chain: list[str] = []
    lut_file = catalog.resolve_lut(project.lut)
    if lut_file is not None:
        vf_chain.append(f"lut3d=file='{_esc_filter_path(lut_file)}'")
    if project.film_grain > 0.005:
        strength = max(2, min(28, int(round(project.film_grain * 110))))
        vf_chain.append(f"noise=alls={strength}:allf=t+u")
    if project.vignette:
        vf_chain.append("vignette=angle=PI/5.5")
    if project.progress_bar and total_dur > 0.2:
        bar_h = max(6, int(round(th * 0.0045)))
        vf_chain.append(f"drawbox=x=0:y=0:w='iw*min(1,t/{total_dur:.3f})':h={bar_h}:color=0x38bdf8@0.92:t=fill")
    if project.captions:
        split_wins = [
            (float(b.timeline_start), float(b.timeline_start + b.duration))
            for b in (project.brolls or [])
            if getattr(b, "mode", "") == "split_top"
        ]
        ass_file = work_dir / "captions.ass"
        ass_file.write_text(
            build_ass_captions(
                project.captions, tw, th, style=project.caption_style, split_top_windows=split_wins
            ),
            encoding="utf-8",
        )
        if FONTS_DIR.is_dir():
            vf_chain.append(f"ass='{_esc_filter_path(ass_file)}':fontsdir='{_esc_filter_path(FONTS_DIR)}'")
        else:
            vf_chain.append(f"ass='{_esc_filter_path(ass_file)}'")

    if not vf_chain:
        return video_in
    _run_ffmpeg([
        "-i", str(video_in), "-vf", ",".join(vf_chain),
        *enc, "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out_mp4),
    ])
    return out_mp4


def _assemble_audio_master(project: EditProject, seg_audios: list[Path], total_dur: float,
                           out_wav: Path, work_dir: Path, catalog: AssetCatalog) -> Path:
    voice_wav = work_dir / "voice_mastered.wav"
    if seg_audios and project.has_audio:
        has_xfade = any(project.effective_overlap(i) > 0.0 for i in range(len(project.segments) - 1))
        concat_raw = work_dir / "voice_concat.wav"
        if not has_xfade or len(seg_audios) == 1:
            alst = work_dir / "audio_concat.txt"
            alst.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in seg_audios), encoding="utf-8")
            _run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(alst), "-c:a", "pcm_s16le", str(concat_raw)])
        else:
            # Mirror exact video xfade overlaps with acrossfade
            groups: list[list[int]] = [[0]]
            for i in range(len(seg_audios) - 1):
                if project.effective_overlap(i) > 0.0:
                    groups[-1].append(i + 1)
                else:
                    groups.append([i + 1])
            g_wavs: list[Path] = []
            for gi, idxs in enumerate(groups):
                if len(idxs) == 1:
                    g_wavs.append(seg_audios[idxs[0]])
                    continue
                gw = work_dir / f"axfade_{gi:03d}.wav"
                in_args: list[str] = []
                for k in idxs:
                    in_args += ["-i", str(seg_audios[k])]
                filters: list[str] = []
                prev = "[0:a]"
                for step, seg_k in enumerate(idxs[:-1], 1):
                    ov = project.effective_overlap(seg_k)
                    out_l = f"[ax{step}]"
                    filters.append(f"{prev}[{step}:a]acrossfade=d={ov:.4f}:c1=tri:c2=tri{out_l}")
                    prev = out_l
                _run_ffmpeg([*in_args, "-filter_complex", ";".join(filters), "-map", prev, "-c:a", "pcm_s16le", str(gw)])
                g_wavs.append(gw)
            if len(g_wavs) == 1:
                concat_raw = g_wavs[0]
            else:
                alst = work_dir / "audio_concat.txt"
                alst.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in g_wavs), encoding="utf-8")
                _run_ffmpeg(["-f", "concat", "-safe", "0", "-i", str(alst), "-c:a", "pcm_s16le", str(concat_raw)])

        voice_af = (
            f"highpass=f=75,lowshelf=f=190:g=1.5,highshelf=f=9200:g=-1.8,"
            f"acompressor=threshold=-20dB:ratio=1.9:attack=10:release=140,"
            f"loudnorm=I={project.target_lufs:.1f}:TP=-1.5:LRA=11"
        )
        _run_ffmpeg(["-i", str(concat_raw), "-af", voice_af, "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le", str(voice_wav)])
    else:
        _run_ffmpeg([
            "-f", "lavfi", "-i", f"anullsrc=r={SAMPLE_RATE}:cl=stereo:d={total_dur:.3f}",
            "-c:a", "pcm_s16le", str(voice_wav),
        ])

    # Final mix: Voice + Ducked Music (with optional pre-reveal drop) + Stereo CC0 SFX
    in_args: list[str] = ["-i", str(voice_wav)]
    filters: list[str] = ["[0:a]asplit=2[voice][sc]"]
    mix_labels: list[str] = ["[voice]"]
    inp_idx = 1

    mpath = Path(project.music_path) if project.music_path else None
    if mpath and not mpath.is_absolute():
        cand = ROOT / "assets" / "music" / mpath
        mpath = cand if cand.is_file() else mpath
    if mpath and mpath.is_file() and project.music_volume > 0.0:
        in_args += ["-stream_loop", "-1", "-i", str(mpath)]
        drop_expr = ""
        if project.music_drop_window is not None:
            d0, d1 = project.music_drop_window
            drop_expr = f",volume=0.12:enable='between(t,{d0:.2f},{d1:.2f})'"
        length = project.music_duration or total_dur
        delay = round(project.music_start * 1000)
        offset = f",adelay={delay}|{delay}" if delay else ""
        filters.append(
            f"[{inp_idx}:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,atrim=0:{length:.3f},"
            f"loudnorm=I=-18:TP=-2:LRA=11,volume={project.music_volume:.3f}{drop_expr},"
            f"afade=t=in:d=0.8,afade=t=out:st={max(0.0, length - 1.4):.3f}:d=1.4{offset}[mus]"
        )
        filters.append("[mus][sc]sidechaincompress=threshold=0.05:ratio=4.2:attack=55:release=420[ducked]")
        mix_labels.append("[ducked]")
        inp_idx += 1
    else:
        filters.append("[sc]anullsink")

    for cue in project.sfx_cues:
        spath = Path(cue.path) if cue.path else None
        if not spath or not spath.is_file():
            entry = catalog.get_sfx(cue.sfx_id)
            spath = entry.path if entry else None
        if not spath or not spath.is_file():
            continue
        in_args += ["-i", str(spath)]
        delay_ms = int(round(max(0.0, cue.time) * 1000))
        lbl = f"[sfx{inp_idx}]"
        trim = f"atrim=0:{cue.duration:.4f}," if cue.duration else ""
        filters.append(
            f"[{inp_idx}:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,"
            f"{trim}volume={cue.gain:.3f},adelay={delay_ms}|{delay_ms}{lbl}"
        )
        mix_labels.append(lbl)
        inp_idx += 1

    if len(mix_labels) == 1:
        filters.append(f"[voice]atrim=0:{total_dur:.3f},alimiter=limit=0.94[aout]")
    else:
        filters.append(
            f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:normalize=0:dropout_transition=0,"
            f"atrim=0:{total_dur:.3f},alimiter=limit=0.94[aout]"
        )
    _run_ffmpeg([
        *in_args, "-filter_complex", ";".join(filters), "-map", "[aout]",
        "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le", str(out_wav),
    ])
    return out_wav


def render_safezone_sheet(mp4_path: Path, out_jpg: Path, catalog: AssetCatalog | None = None, samples: int = 6) -> Path:
    """Decode sampled frames from `mp4_path`, overlay TikTok Safe-Zone guide, and write a QA contact sheet."""
    cat = catalog or AssetCatalog(ROOT)
    dur = max(0.2, probe_duration(mp4_path))
    guide_p = cat.resolve_overlay("tiktok-safe-zone-1080x1920.png")
    guide_img = Image.open(guide_p).convert("RGBA") if guide_p else None

    thumbs: list[tuple[str, Image.Image]] = []
    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = out_jpg.parent / "_qa_frames"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    for i in range(samples):
        ts = round(min(dur - 0.05, (i + 0.4) * dur / samples), 2)
        fp = tmp_dir / f"qa_{i:02d}.png"
        _run_ffmpeg(["-ss", f"{ts}", "-i", str(mp4_path), "-frames:v", "1", str(fp)])
        if not fp.is_file():
            continue
        im = Image.open(fp).convert("RGBA")
        if guide_img is not None and im.height > im.width:
            g_resized = guide_img.resize(im.size, Image.Resampling.BILINEAR)
            im = Image.alpha_composite(im, g_resized)
        thumbs.append((f"t={ts:.2f}s", im.convert("RGB")))

    cols = min(3, max(1, len(thumbs)))
    rows = (len(thumbs) + cols - 1) // cols
    tw = 300
    th = int(round(tw * (thumbs[0][1].height / max(1, thumbs[0][1].width)))) if thumbs else 533
    sheet = Image.new("RGB", (tw * cols, (th + 28) * rows), (15, 23, 42))
    dr = ImageDraw.Draw(sheet)
    for idx, (lbl, img) in enumerate(thumbs):
        x = (idx % cols) * tw
        y = (idx // cols) * (th + 28)
        sheet.paste(img.resize((tw, th), Image.Resampling.BILINEAR), (x, y + 28))
        dr.text((x + 8, y + 7), lbl, fill=(241, 245, 249))
    sheet.save(out_jpg, quality=88)
    return out_jpg


def render_project(project: EditProject, out_mp4: Path, work_dir: Path, *,
                   preview: bool = False, qa_sheet: bool = False,
                   catalog: AssetCatalog | None = None, log=print, progress=None) -> tuple[Path, Path | None]:
    """Render an `EditProject` to finished MP4 (+ optional QA Safe-Zone Contact Sheet)."""
    cat = catalog or AssetCatalog(ROOT)
    default_src = Path(project.source).resolve()
    if not project.segments:
        raise RenderEditError("EditProject không có đoạn cắt nào")

    work_dir.mkdir(parents=True, exist_ok=True)
    seg_dir = work_dir / "segments"
    seg_dir.mkdir(parents=True, exist_ok=True)

    tw, th = project.width, project.height
    if preview:
        tw = (tw // 2) - (tw // 2) % 2
        th = (th // 2) - (th // 2) % 2
    fps = min(project.fps, 15.0) if preview else project.fps
    enc = _pick_encoder(preview=preview)

    if progress:
        progress(1, 0)
    log(f"[1/4] Cắt & dựng {len(project.segments)} đoạn video ({project.original_duration:.1f}s -> {project.edited_duration:.1f}s, profile={project.profile})")
    seg_v: list[Path] = []
    seg_a: list[Path] = []
    for seg in project.segments:
        if seg.duration <= 0.02:
            continue
        vp = seg_dir / f"v_{seg.index:04d}.mp4"
        _render_single_segment_video(seg, default_src, vp, tw, th, fps, project.reframe, enc)
        seg_v.append(vp)
        src_p = Path(seg.source).resolve() if seg.source else default_src
        if project.has_audio and src_p.suffix.lower() not in IMAGE_EXTS:
            ap = seg_dir / f"a_{seg.index:04d}.wav"
            src_has_aud = probe_media(src_p).get("has_audio", False)
            fd = min(0.025, seg.duration * 0.20)
            fade_af = f"afade=t=in:st=0:d={fd:.4f},afade=t=out:st={max(0.0, seg.duration - fd):.4f}:d={fd:.4f}"
            ramp = getattr(seg, "speed_ramp", "none") or "none"
            spd = max(0.25, min(4.0, float(getattr(seg, "speed", 1.0) or 1.0)))
            if not src_has_aud:
                _run_ffmpeg([
                    "-f", "lavfi", "-i", f"anullsrc=r={SAMPLE_RATE}:cl=stereo",
                    "-t", f"{seg.duration:.4f}", "-c:a", "pcm_s16le", str(ap),
                ])
            elif ramp in ("fast_in_slow", "slow_in_fast") and seg.raw_duration >= 0.4:
                frac_a, spd_a, spd_b = (0.45, 2.4, 0.55) if ramp == "fast_in_slow" else (0.50, 0.60, 2.50)
                t_split = round(seg.raw_duration * frac_a, 4)
                af_cplx = (
                    f"[0:a]asplit=2[aa0][ab0];"
                    f"[aa0]atrim=0:{t_split:.4f},asetpts=PTS-STARTPTS,{_atempo_filter(spd_a)}[aa];"
                    f"[ab0]atrim={t_split:.4f}:{seg.raw_duration:.4f},asetpts=PTS-STARTPTS,{_atempo_filter(spd_b)}[ab];"
                    f"[aa][ab]concat=n=2:v=0:a=1,{fade_af}[aout]"
                )
                _run_ffmpeg([
                    "-ss", f"{seg.start:.4f}", "-t", f"{seg.raw_duration:.4f}", "-i", str(src_p),
                    "-filter_complex", af_cplx, "-map", "[aout]",
                    "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le", str(ap),
                ])
            else:
                spd_af = f"{_atempo_filter(spd)}," if abs(spd - 1.0) > 0.01 else ""
                _run_ffmpeg([
                    "-ss", f"{seg.start:.4f}", "-t", f"{seg.raw_duration:.4f}", "-i", str(src_p),
                    "-vn", "-af", f"{spd_af}{fade_af}", "-ar", str(SAMPLE_RATE), "-ac", "2", "-c:a", "pcm_s16le", str(ap),
                ])
            seg_a.append(ap)
        if progress:
            progress(1, len(seg_v))

    spine_mp4 = work_dir / "spine.mp4"
    _assemble_video_spine(project, seg_v, spine_mp4, fps, enc)
    actual_dur = round(max(0.1, probe_duration(spine_mp4)), 4)

    if project.hook_behind_text and project.hook_behind_text.strip():
        from . import cutout
        log(f"      AI Cutout 'Chữ Sau Lưng Người Nói': '{project.hook_behind_text}'")
        spine_mp4 = cutout.render_text_behind_person_clip(
            spine_mp4, work_dir / "spine_behind.mp4", project.hook_behind_text,
            hook_seconds=min(2.4, actual_dur), mask_stride=4 if preview else 2,
        )

    vfx_list = getattr(project, "vfx_cues", None) or []
    if progress:
        progress(2, 0)
    log(f"[2/4] Chèn {len(project.brolls)} B-Roll, {len(vfx_list)} Heavy-VFX, {len(getattr(project, 'callouts', []))} Callout & LUT ({project.lut})")
    broll_mp4 = _overlay_brolls(spine_mp4, project, work_dir / "with_broll.mp4", tw, th, fps, enc, cat)

    if vfx_list:
        from . import heavy_vfx
        broll_mp4 = heavy_vfx.apply_vfx_cues(broll_mp4, project, work_dir / "with_vfx.mp4", work_dir, fps, enc, _run_ffmpeg)

    if project.reframe == "scrapbook":
        from . import heavy_vfx
        sb_png, (vx, vy, vw, vh) = heavy_vfx.build_scrapbook_frame_png(tw, th, work_dir / "scrapbook_frame.png", title=project.title)
        sb_mp4 = work_dir / "with_scrapbook.mp4"
        _run_ffmpeg([
            "-i", str(broll_mp4), "-loop", "1", "-t", f"{actual_dur:.4f}", "-i", str(sb_png),
            "-filter_complex",
            f"[0:v]scale={vw}:{vh}:force_original_aspect_ratio=increase,crop={vw}:{vh},pad={tw}:{th}:{vx}:{vy}:color=0xF4EFE6[vpad];"
            f"[vpad][1:v]overlay=0:0:shortest=1,format=yuv420p[vout]",
            "-map", "[vout]", *enc, str(sb_mp4),
        ])
        broll_mp4 = sb_mp4

    callout_mp4 = _overlay_callouts(broll_mp4, project, work_dir / "with_callouts.mp4", work_dir, tw, th, fps, enc)
    polished_mp4 = _apply_polish_and_captions(callout_mp4, project, actual_dur, work_dir / "polished.mp4", work_dir, tw, th, enc, cat)

    if progress:
        progress(3, 0)
    log(f"[3/4] Mastering âm thanh ({project.target_lufs} LUFS) + trộn {len(project.sfx_cues)} SFX Stereo 48kHz")
    master_wav = _assemble_audio_master(project, seg_a, actual_dur, work_dir / "master.wav", work_dir, cat)

    if progress:
        progress(4, 0)
    log(f"[4/4] Đóng gói MP4 hoàn chỉnh -> {out_mp4}")
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    _run_ffmpeg([
        "-i", str(polished_mp4), "-i", str(master_wav),
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", str(out_mp4),
    ])

    from . import review_ui
    review_html = review_ui.write_interactive_review_html(project, out_mp4)
    log(f"      Interactive Review UI -> {review_html}")

    qa_path: Path | None = None
    if qa_sheet:
        qa_path = render_safezone_sheet(out_mp4, out_mp4.with_suffix(".safezone.jpg"), catalog=cat)
        log(f"      QA Safe-Zone Sheet -> {qa_path}")
    after_render(out_mp4, log, trial=preview)
    return out_mp4, qa_path
