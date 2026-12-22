"""100% Offline Local Animatic Builder for Studio Hub Preproduction (`studio_hub.animatic`).

Design guarantees:
- Zero outbound network or paid API calls even when API keys (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `HF_KEY`, etc.) exist.
- Explicit validation of local media & audio files so corrupted assets surface clear Vietnamese errors instead of silent garbage.
- Progressive per-cue visual frames + stitched 48kHz audio + `.srt` + `contact-sheet.jpg`, verified via `ffprobe`.
- Respects brand boundaries: default `bespoke` dark studio stage; applies compact Empire vector crown ONLY when `brand_mode == "empire"`.
"""
from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import textwrap
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageFont

from vidgen import ffmpeg
from vidgen.spec import ASPECTS
from vidgen.subtitles import to_srt
from vidgen.timing import Cue, SceneTiming, Word, build_cues, fallback_words

REPO_ROOT = Path(__file__).resolve().parent.parent
FONTS_DIR = REPO_ROOT / "templates" / "_shared" / "fonts"

IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}
VIDEO_EXTS = {".mp4", ".mov", ".webm", ".mkv", ".m4v"}
AUDIO_EXTS = {".wav", ".mp3", ".m4a", ".ogg", ".flac", ".aac"}

ANIMATIC_FPS = 20
SAMPLE_RATE = 48000

_STRIPPED_API_ENV_KEYS = (
    "OPENAI_API_KEY",
    "GEMINI_API_KEY",
    "GOOGLE_API_KEY",
    "FPT_API_KEY",
    "PEXELS_API_KEY",
    "PIXABAY_API_KEY",
    "HF_KEY",
    "HF_API_KEY",
    "HF_API_SECRET",
    "HF_TOKEN",
    "FAL_KEY",
)


class AnimaticMediaError(RuntimeError):
    """Raised when an explicitly attached local visual or audio file is missing or corrupted."""

    def __init__(self, scene_id: str, path: str, reason: str) -> None:
        super().__init__(f"Cảnh '{scene_id}': file media bị hỏng hoặc không đọc được ({path}) — {reason}")
        self.scene_id = scene_id
        self.path = path
        self.reason = reason


def _offline_env() -> dict[str, str]:
    """Subprocess environment stripped of all external API keys and proxy-blocked against accidental network I/O."""
    env = {k: v for k, v in os.environ.items() if k not in _STRIPPED_API_ENV_KEYS}
    env["PYTHONIOENCODING"] = "utf-8"
    env["HTTP_PROXY"] = "http://127.0.0.1:9"
    env["HTTPS_PROXY"] = "http://127.0.0.1:9"
    env["NO_PROXY"] = ""
    return env


def _run_ff(args: list[str], *, check: bool = True) -> subprocess.CompletedProcess[str]:
    cmd = [ffmpeg.ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y", *args]
    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=_offline_env(),
    )
    if check and proc.returncode != 0:
        tail = "\n".join(proc.stderr.strip().splitlines()[-10:])
        raise RuntimeError(f"FFmpeg lỗi: {tail or 'unknown error'}")
    return proc


def _probe_json(path: Path) -> dict[str, Any]:
    cmd = [
        ffmpeg.ffprobe_bin(),
        "-v", "error",
        "-show_streams",
        "-show_format",
        "-of", "json",
        str(path),
    ]
    proc = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        env=_offline_env(),
    )
    if proc.returncode != 0:
        raise ValueError(proc.stderr.strip() or "ffprobe không đọc được container")
    return json.loads(proc.stdout or "{}")


def resolve_local_path(
    raw_path: str | Path | None,
    project_dir: Path | None = None,
    workspace_root: Path | None = None,
) -> Path | None:
    if not raw_path:
        return None
    s = str(raw_path).strip()
    if not s or s.startswith(("http://", "https://")):
        return None
    p = Path(s)
    if p.is_absolute():
        return p.resolve()
    if ".." in p.parts:
        return None

    allowed_roots: list[Path] = []
    if project_dir is not None:
        allowed_roots.append(project_dir.resolve())
    if workspace_root is not None:
        allowed_roots.append(workspace_root.resolve())
    allowed_roots.append(REPO_ROOT.resolve())

    def _within_allowed(cand: Path) -> bool:
        return any(cand == root or cand.is_relative_to(root) for root in allowed_roots)

    if project_dir is not None:
        cand_proj = (project_dir / p).resolve()
        if _within_allowed(cand_proj) and cand_proj.exists():
            return cand_proj
    if workspace_root is not None:
        cand_ws = (workspace_root / p).resolve()
        if _within_allowed(cand_ws) and cand_ws.exists():
            return cand_ws
    cand_repo = (REPO_ROOT / p).resolve()
    if not _within_allowed(cand_repo):
        return None
    return cand_repo


def validate_local_media_file(path: Path | None, expected_kind: str = "any") -> dict[str, Any]:
    """Inspect a local image, video, or audio file and detect missing / 0-byte / corrupted bytes."""
    if path is None:
        return {"ok": False, "code": "missing_file", "error": "Đường dẫn trống hoặc không phải file nội bộ"}
    try:
        if not path.exists() or not path.is_file():
            return {"ok": False, "code": "missing_file", "error": f"Không tìm thấy file: {path}"}
        if path.stat().st_size == 0:
            return {"ok": False, "code": "corrupted_media", "error": f"File rỗng (0 byte): {path.name}"}
    except OSError as exc:
        return {"ok": False, "code": "corrupted_media", "error": str(exc)}

    ext = path.suffix.lower()
    if expected_kind == "audio" or (expected_kind == "any" and ext in AUDIO_EXTS):
        if ext not in AUDIO_EXTS:
            return {"ok": False, "code": "corrupted_media", "error": f"Định dạng âm thanh không hỗ trợ: {ext}"}
        try:
            info = _probe_json(path)
            streams = info.get("streams") or []
            a_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)
            dur = float((info.get("format") or {}).get("duration") or (a_stream or {}).get("duration") or 0.0)
            if not a_stream or dur <= 0.02:
                return {"ok": False, "code": "corrupted_media", "error": f"Không có luồng âm thanh hợp lệ trong {path.name}"}
            dec = _run_ff(["-t", "1.0", "-i", str(path), "-f", "null", "-"], check=False)
            if dec.returncode != 0 or dec.stderr.strip():
                return {"ok": False, "code": "corrupted_media", "error": f"Giải mã âm thanh lỗi: {dec.stderr.strip()[:140]}"}
            return {"ok": True, "kind": "audio", "duration_sec": round(dur, 3), "path": str(path)}
        except Exception as exc:  # noqa: BLE001
            return {"ok": False, "code": "corrupted_media", "error": f"File âm thanh hỏng ({path.name}): {exc}"}

    if expected_kind == "image" or (expected_kind == "any" and ext in IMAGE_EXTS):
        if ext in IMAGE_EXTS:
            try:
                with Image.open(path) as im:
                    im.verify()
                with Image.open(path) as im2:
                    im2.load()
                    w, h = im2.size
                if w < 2 or h < 2:
                    return {"ok": False, "code": "corrupted_media", "error": f"Kích thước ảnh không hợp lệ ({w}×{h})"}
                return {"ok": True, "kind": "image", "width": w, "height": h, "path": str(path)}
            except Exception as exc:  # noqa: BLE001
                return {"ok": False, "code": "corrupted_media", "error": f"File ảnh bị hỏng ({path.name}): {exc}"}

    if expected_kind in ("video", "visual", "any") and ext in VIDEO_EXTS:
        try:
            info = _probe_json(path)
            streams = info.get("streams") or []
            v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
            dur = float((info.get("format") or {}).get("duration") or (v_stream or {}).get("duration") or 0.0)
            w = int((v_stream or {}).get("width") or 0)
            h = int((v_stream or {}).get("height") or 0)
            if not v_stream or w < 2 or h < 2 or dur <= 0.02:
                return {"ok": False, "code": "corrupted_media", "error": f"Luồng video không hợp lệ trong {path.name}"}
            dec = _run_ff(["-i", str(path), "-frames:v", "1", "-f", "null", "-"], check=False)
            if dec.returncode != 0:
                return {"ok": False, "code": "corrupted_media", "error": f"Không giải mã được khung hình video ({path.name})"}
            return {"ok": True, "kind": "video", "width": w, "height": h, "duration_sec": round(dur, 3), "path": str(path)}
        except Exception as exc:  # noqa: BLE001
            return {"ok": False, "code": "corrupted_media", "error": f"File video bị hỏng ({path.name}): {exc}"}

    if expected_kind == "visual" and ext in IMAGE_EXTS:
        return validate_local_media_file(path, expected_kind="image")

    return {"ok": False, "code": "corrupted_media", "error": f"Định dạng file không hỗ trợ ({path.name})"}


def _load_font(filename: str, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    fp = FONTS_DIR / filename
    if fp.is_file():
        try:
            return ImageFont.truetype(str(fp), size=size)
        except Exception:  # noqa: BLE001
            pass
    return ImageFont.load_default()


def _draw_empire_crown(draw: ImageDraw.ImageDraw, x: int, y: int, box_w: int, box_h: int, color: tuple[int, int, int]) -> None:
    """Draw the exact vector crown from `templates/empire/_kit/kit.js` (`viewBox='102 765 294 246'`)."""
    vx, vy, vw, vh = 102.0, 765.0, 294.0, 246.0

    def pt(px: float, py: float) -> tuple[float, float]:
        return (x + (px - vx) / vw * box_w, y + (py - vy) / vh * box_h)

    body = [
        pt(127.3, 880),
        pt(150.5, 962),
        pt(346.5, 962),
        pt(369.7, 880),
        pt(353.0, 865.6),
        pt(299.5, 887),
        pt(258.5, 805),
        pt(238.5, 805),
        pt(197.5, 887),
        pt(144.0, 865.6),
    ]
    draw.polygon(body, fill=color)
    b0 = pt(150.5, 973)
    b1 = pt(346.5, 1008)
    draw.rounded_rectangle([b0[0], b0[1], b1[0], b1[1]], radius=max(2, int(box_h * 0.08)), fill=color)
    for cx, cy, r_outer in ((126.5, 839.5, 22.0), (370.5, 839.5, 22.0), (248.5, 765.5, 23.0)):
        c = pt(cx, cy)
        rx = r_outer / vw * box_w
        ry = r_outer / vh * box_h
        draw.ellipse([c[0] - rx, c[1] - ry, c[0] + rx, c[1] + ry], outline=color, width=max(2, int(box_w * 0.07)))


def _wrap_lines(draw: ImageDraw.ImageDraw, text: str, font: Any, max_w: int, max_lines: int = 4) -> list[str]:
    clean = " ".join((text or "").replace("\n", " ").split())
    if not clean:
        return []
    words = clean.split(" ")
    lines: list[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), cand, font=font)
        if (bbox[2] - bbox[0]) <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
            if len(lines) >= max_lines - 1:
                break
    if cur:
        used_words = sum(len(ln.split(" ")) for ln in lines)
        rest = " ".join(words[used_words:])
        while rest and (draw.textbbox((0, 0), rest, font=font)[2] > max_w) and len(rest) > 8:
            rest = rest.rsplit(" ", 1)[0] + "…"
        lines.append(rest)
    return lines[:max_lines]


def estimate_narration_seconds(text: str) -> float:
    words = len((text or "").split())
    if words == 0:
        return 3.0
    # Natural Vietnamese educational/storytelling pace ~ 2.7 - 2.9 syllables/sec + breath pad
    return round(max(2.5, words / 2.75 + 0.55), 2)


def _animatic_dimensions(aspect: str) -> tuple[int, int]:
    base_w, base_h = ASPECTS.get(aspect, (1080, 1920))
    # Half-HD (540x960 for 9:16) keeps diagrams & Vietnamese typography crisp while rendering 40s in ~2 seconds
    return (base_w // 2, base_h // 2)


def render_animatic_panel(
    out_png: Path,
    *,
    width: int,
    height: int,
    brand_mode: str,
    revision_id: str,
    scene_index: int,
    scene_total: int,
    scene_id: str,
    scene_title: str,
    visual_note: str,
    continuity_note: str,
    visual_kind: str,
    image_path: Path | None,
    cue_index: int,
    cue_total: int,
    cue_text: str,
    full_narration: str,
    scene_progress: float,
    has_audio: bool,
    production_status: str,
) -> Path:
    """Render a single clean, non-overlapping storyboard/animatic frame using Pillow + Be Vietnam Pro."""
    is_empire = brand_mode == "empire"
    if is_empire:
        bg_col = (255, 250, 242)       # #FFFAF2 Empire cream
        grid_col = (234, 226, 212)
        ink_col = (1, 25, 61)          # #01193D Empire navy
        muted_col = (91, 107, 130)
        accent_col = (249, 166, 25)    # #F9A619 Empire amber
        stage_bg = (245, 239, 228)
        stage_border = (203, 191, 170)
        sub_bg = (1, 25, 61)
        sub_fg = (255, 250, 242)
        sub_hi = (252, 211, 77)
    else:
        bg_col = (8, 13, 25)           # #080d19 Bespoke midnight stage
        grid_col = (18, 28, 48)
        ink_col = (241, 245, 249)
        muted_col = (148, 163, 184)
        accent_col = (45, 212, 191)    # #2dd4bf Studio cyan
        stage_bg = (14, 22, 40)
        stage_border = (38, 56, 89)
        sub_bg = (15, 23, 42)
        sub_fg = (248, 250, 252)
        sub_hi = (56, 189, 248)

    im = Image.new("RGB", (width, height), bg_col)
    draw = ImageDraw.Draw(im)

    # Subtle background grid
    step = max(24, width // 18)
    for gx in range(0, width, step):
        draw.line([(gx, 0), (gx, height)], fill=grid_col, width=1)
    for gy in range(0, height, step):
        draw.line([(0, gy), (width, gy)], fill=grid_col, width=1)

    pad_x = int(width * 0.055)
    is_portrait = height > width

    f_badge = _load_font("BeVietnamPro-Bold.ttf", max(11, int(width * (0.025 if is_portrait else 0.017))))
    f_title = _load_font("BeVietnamPro-ExtraBold.ttf", max(16, int(width * (0.040 if is_portrait else 0.026))))
    f_body = _load_font("BeVietnamPro-Medium.ttf", max(13, int(width * (0.029 if is_portrait else 0.019))))
    f_sketch = _load_font("PatrickHand-Regular.ttf", max(15, int(width * (0.034 if is_portrait else 0.022))))
    f_sub = _load_font("BeVietnamPro-Bold.ttf", max(14, int(width * (0.033 if is_portrait else 0.021))))
    f_small = _load_font("BeVietnamPro-SemiBold.ttf", max(11, int(width * (0.022 if is_portrait else 0.015))))

    # 1. Top Header Zone (strictly separated from Visual Stage)
    top_y = int(height * (0.055 if is_portrait else 0.05))
    cursor_x = pad_x
    if is_empire:
        crown_w = max(20, int(width * 0.048))
        crown_h = max(17, int(crown_w * 0.84))
        _draw_empire_crown(draw, cursor_x, top_y, crown_w, crown_h, accent_col)
        cursor_x += crown_w + 8
        draw.text((cursor_x, top_y + 2), "EMPIRE", font=f_badge, fill=ink_col)
        cursor_x += draw.textbbox((0, 0), "EMPIRE", font=f_badge)[2] + 12

    meta_lbl = f"CẢNH {scene_index}/{scene_total} · {scene_id} · {revision_id.upper()}"
    draw.text((cursor_x, top_y + 2), meta_lbl, font=f_badge, fill=muted_col)

    # Audio / Asset Status Pill on top right (pure TTF-supported glyphs)
    status_tag = "CHƯA THU AUDIO" if not has_audio else (
        "CHỜ AI VIDEO" if production_status == "needs_ai_gen" else (
            "CHỜ QUAY" if production_status == "needs_shoot" else (
                "PHÁC THẢO" if visual_kind in ("sketch", "placeholder") else "TÀI SẢN LOCAL"
            )
        )
    )
    st_w = draw.textbbox((0, 0), status_tag, font=f_small)[2] + 16
    st_x0 = width - pad_x - st_w
    if st_x0 > cursor_x + 90:
        pill_fill = (254, 243, 199) if is_empire else (30, 41, 59)
        pill_txt = (146, 64, 14) if not has_audio or visual_kind != "image" else (21, 128, 61 if is_empire else 134)
        if not is_empire and has_audio and visual_kind == "image":
            pill_txt = (134, 239, 172)
        elif not is_empire:
            pill_txt = (252, 211, 77)
        draw.rounded_rectangle([st_x0, top_y - 1, width - pad_x, top_y + 21], radius=7, fill=pill_fill)
        draw.text((st_x0 + 8, top_y + 3), status_tag, font=f_small, fill=pill_txt)

    # Title Zone
    title_y = top_y + 28
    title_lines = _wrap_lines(draw, scene_title or scene_id, f_title, width - pad_x * 2, max_lines=2)
    for ln in title_lines:
        draw.text((pad_x, title_y), ln, font=f_title, fill=ink_col)
        title_y += int(f_title.size * 1.28)

    # 2. Dedicated Central Visual Stage (never overlaps title above or subtitle band below)
    stage_top = max(title_y + 12, int(height * (0.165 if is_portrait else 0.20)))
    stage_bottom = int(height * (0.725 if is_portrait else 0.72))
    stage_w = width - pad_x * 2
    stage_h = max(120, stage_bottom - stage_top)
    stage_box = [pad_x, stage_top, pad_x + stage_w, stage_top + stage_h]

    draw.rounded_rectangle(stage_box, radius=16, fill=stage_bg, outline=stage_border, width=2)

    rendered_img = False
    if image_path is not None and image_path.is_file():
        try:
            with Image.open(image_path) as src_im:
                rgb = src_im.convert("RGB")
                inner_pad = 12
                avail_w = max(40, stage_w - inner_pad * 2)
                avail_h = max(40, stage_h - inner_pad * 2 - (30 if continuity_note else 0))
                scale = min(avail_w / max(1, rgb.width), avail_h / max(1, rgb.height))
                nw = max(1, int(round(rgb.width * scale)))
                nh = max(1, int(round(rgb.height * scale)))
                resized = rgb.resize((nw, nh), Image.Resampling.LANCZOS)
                ix = pad_x + (stage_w - nw) // 2
                iy = stage_top + inner_pad + (avail_h - nh) // 2
                im.paste(resized, (ix, iy))
                rendered_img = True
        except Exception:  # noqa: BLE001
            rendered_img = False

    if not rendered_img:
        # Draw clean Storyboard Wireframe / Sketch Card inside stage_box
        in_x0 = pad_x + 20
        in_y0 = stage_top + 18
        in_w = stage_w - 40
        # Dashed blueprint corner frame
        draw.rounded_rectangle(
            [in_x0, in_y0, in_x0 + in_w, stage_top + stage_h - 18],
            radius=12,
            outline=accent_col,
            width=2,
        )
        hdr = "PHÁC THẢO HÌNH MINH HỌA (STORYBOARD SKETCH)"
        draw.text((in_x0 + 16, in_y0 + 14), hdr, font=f_small, fill=accent_col)
        sketch_body = visual_note.strip() if visual_note.strip() else f"Minh họa trực quan cho ý: {full_narration[:140]}"
        sk_lines = _wrap_lines(draw, sketch_body, f_sketch, in_w - 32, max_lines=6)
        sy = in_y0 + 42
        for sl in sk_lines:
            draw.text((in_x0 + 16, sy), sl, font=f_sketch, fill=ink_col)
            sy += int(f_sketch.size * 1.32)

        hint_txt = "Bổ sung sơ đồ / ảnh chụp / clip thật trước khi dựng bản cuối"
        draw.text((in_x0 + 16, stage_top + stage_h - 44), hint_txt, font=f_small, fill=muted_col)

    if continuity_note:
        cn_lines = _wrap_lines(draw, f"Giữ nhất quán: {continuity_note}", f_small, stage_w - 28, max_lines=1)
        if cn_lines:
            draw.text((pad_x + 14, stage_top + stage_h - 26), cn_lines[0], font=f_small, fill=accent_col)

    # 3. Bottom Narration & Cue Progress Band (inside TikTok vertical safe zone)
    sub_top = stage_bottom + 14
    sub_h = int(height * (0.19 if is_portrait else 0.21))
    sub_box = [pad_x, sub_top, width - pad_x, min(height - 18, sub_top + sub_h)]
    draw.rounded_rectangle(sub_box, radius=14, fill=sub_bg, outline=accent_col, width=2)

    beat_hdr = f"LỜI ĐỌC TẠM · NHỊP {cue_index + 1}/{max(1, cue_total)}"
    draw.text((pad_x + 16, sub_top + 12), beat_hdr, font=f_small, fill=sub_hi)

    active_txt = cue_text.strip() or full_narration.strip() or "(Chưa nhập lời đọc cho cảnh này)"
    cue_lines = _wrap_lines(draw, f"“{active_txt}”", f_sub, stage_w - 32, max_lines=4)
    cy = sub_top + 36
    for cl in cue_lines:
        draw.text((pad_x + 16, cy), cl, font=f_sub, fill=sub_fg)
        cy += int(f_sub.size * 1.30)

    # Scene progress bar along bottom of subtitle card
    bar_y = sub_box[3] - 12
    bar_x0 = pad_x + 16
    bar_w = max(40, stage_w - 32)
    draw.rounded_rectangle([bar_x0, bar_y, bar_x0 + bar_w, bar_y + 5], radius=3, fill=(51, 65, 85))
    fill_w = max(6, int(round(bar_w * max(0.04, min(1.0, scene_progress)))))
    draw.rounded_rectangle([bar_x0, bar_y, bar_x0 + fill_w, bar_y + 5], radius=3, fill=accent_col)

    out_png.parent.mkdir(parents=True, exist_ok=True)
    im.save(out_png, format="PNG")
    return out_png


def _build_scene_video_from_panels(
    panel_specs: list[tuple[Path, float]],
    out_mp4: Path,
    fps: int = ANIMATIC_FPS,
) -> Path:
    """Encode timed PNG sub-beat panels into an exact-duration H.264 MP4 clip with dense keyframes."""
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    total_dur = round(sum(d for _, d in panel_specs), 4)
    if len(panel_specs) == 1:
        img_p, dur = panel_specs[0]
        _run_ff([
            "-loop", "1",
            "-t", f"{dur:.4f}",
            "-i", str(img_p),
            "-r", str(fps),
            "-c:v", "libx264",
            "-preset", "ultrafast",
            "-crf", "23",
            "-g", "10",
            "-pix_fmt", "yuv420p",
            "-an",
            str(out_mp4),
        ])
        return out_mp4

    concat_txt = out_mp4.with_suffix(".concat.txt")
    lines: list[str] = []
    for img_p, dur in panel_specs:
        safe_p = str(img_p.resolve()).replace("\\", "/").replace("'", "'\\''")
        lines.append(f"file '{safe_p}'")
        lines.append(f"duration {max(0.08, dur):.4f}")
    # Repeat final image per FFmpeg concat demuxer requirement
    last_p = str(panel_specs[-1][0].resolve()).replace("\\", "/").replace("'", "'\\''")
    lines.append(f"file '{last_p}'")
    concat_txt.write_text("\n".join(lines) + "\n", encoding="utf-8")

    _run_ff([
        "-f", "concat",
        "-safe", "0",
        "-i", str(concat_txt),
        "-t", f"{total_dur:.4f}",
        "-vf", f"fps={fps},format=yuv420p",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "23",
        "-g", "10",
        "-an",
        str(out_mp4),
    ])
    return out_mp4


def _build_scene_video_from_clip(
    clip_path: Path,
    overlay_frame_png: Path,
    duration_sec: float,
    width: int,
    height: int,
    out_mp4: Path,
    *,
    has_continuity_note: bool = False,
    fps: int = ANIMATIC_FPS,
) -> Path:
    """Composite a local B-roll/clip inside the central visual stage of the animatic card."""
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    pad_x = int(width * 0.055)
    is_portrait = height > width
    top_y = int(height * (0.055 if is_portrait else 0.05))
    title_font_sz = max(16, int(width * (0.040 if is_portrait else 0.026)))
    # Reserve space for up to 2 wrapped title lines so video clip never touches header
    min_after_2_lines = top_y + 28 + 2 * int(title_font_sz * 1.28) + 12
    stage_top = max(min_after_2_lines, int(height * (0.165 if is_portrait else 0.20)))
    stage_bottom = int(height * (0.725 if is_portrait else 0.72)) - (28 if has_continuity_note else 0)
    box_w = max(64, (width - pad_x * 2 - 24) // 2 * 2)
    box_h = max(64, (stage_bottom - stage_top - 24) // 2 * 2)
    ox = pad_x + (width - pad_x * 2 - box_w) // 2
    oy = stage_top + 12

    fg = (
        f"[1:v]scale={box_w}:{box_h}:force_original_aspect_ratio=decrease,"
        f"pad={box_w}:{box_h}:(ow-iw)/2:(oh-ih)/2:color=black,fps={fps}[vid];"
        f"[0:v][vid]overlay={ox}:{oy}:shortest=1,fps={fps},format=yuv420p[outv]"
    )
    _run_ff([
        "-loop", "1",
        "-t", f"{duration_sec:.4f}",
        "-i", str(overlay_frame_png),
        "-stream_loop", "-1",
        "-t", f"{duration_sec:.4f}",
        "-i", str(clip_path),
        "-filter_complex", fg,
        "-map", "[outv]",
        "-t", f"{duration_sec:.4f}",
        "-c:v", "libx264",
        "-preset", "ultrafast",
        "-crf", "23",
        "-g", "10",
        "-an",
        str(out_mp4),
    ])
    return out_mp4


def _slice_audio_segment(src_audio: Path, start_sec: float, end_sec: float, out_wav: Path) -> float:
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    dur = max(0.15, end_sec - start_sec)
    _run_ff([
        "-ss", f"{max(0.0, start_sec):.3f}",
        "-t", f"{dur:.3f}",
        "-i", str(src_audio),
        "-ar", str(SAMPLE_RATE),
        "-ac", "2",
        "-c:a", "pcm_s16le",
        str(out_wav),
    ])
    info = validate_local_media_file(out_wav, expected_kind="audio")
    return float(info.get("duration_sec") or dur)


def _normalize_scene_audio(src_audio: Path, out_wav: Path) -> float:
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    _run_ff([
        "-i", str(src_audio),
        "-ar", str(SAMPLE_RATE),
        "-ac", "2",
        "-c:a", "pcm_s16le",
        str(out_wav),
    ])
    info = validate_local_media_file(out_wav, expected_kind="audio")
    if not info.get("ok"):
        raise ValueError(str(info.get("error") or "Không chuẩn hoá được audio"))
    return float(info["duration_sec"])


def _make_silent_wav(duration_sec: float, out_wav: Path) -> Path:
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    _run_ff([
        "-f", "lavfi",
        "-i", f"anullsrc=r={SAMPLE_RATE}:cl=stereo:d={max(0.1, duration_sec):.4f}",
        "-c:a", "pcm_s16le",
        str(out_wav),
    ])
    return out_wav


def _stitch_scene_audios(
    scene_Specs: list[tuple[Path | None, float, float]],
    total_duration: float,
    out_wav: Path,
) -> Path:
    """Place each scene's normalized WAV at `(scene_start + voice_offset)` over a continuous stereo bed."""
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    voice_items = [(p, st + off) for p, st, off in scene_Specs if p is not None and p.is_file()]
    if not voice_items:
        return _make_silent_wav(total_duration, out_wav)

    args: list[str] = ["-f", "lavfi", "-i", f"anullsrc=r={SAMPLE_RATE}:cl=stereo:d={total_duration:.4f}"]
    labels = ["[0:a]"]
    filters: list[str] = []
    for idx, (wav_p, start_t) in enumerate(voice_items, start=1):
        args.extend(["-i", str(wav_p)])
        delay_ms = max(0, int(round(start_t * 1000)))
        filters.append(
            f"[{idx}:a]aresample={SAMPLE_RATE},aformat=channel_layouts=stereo,adelay={delay_ms}|{delay_ms}[v{idx}]"
        )
        labels.append(f"[v{idx}]")

    filters.append(
        f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:dropout_transition=0,"
        f"atrim=0:{total_duration:.4f},alimiter=limit=0.96[outa]"
    )
    _run_ff([
        *args,
        "-filter_complex", ";".join(filters),
        "-map", "[outa]",
        "-ar", str(SAMPLE_RATE),
        "-ac", "2",
        "-c:a", "pcm_s16le",
        str(out_wav),
    ])
    return out_wav


def _concat_mp4_parts(parts: list[Path], out_mp4: Path) -> Path:
    if len(parts) == 1:
        shutil.copyfile(parts[0], out_mp4)
        return out_mp4
    lst = out_mp4.with_suffix(".parts.txt")
    lines = [f"file '{str(p.resolve()).replace(chr(92), '/')}'" for p in parts]
    lst.write_text("\n".join(lines) + "\n", encoding="utf-8")
    _run_ff([
        "-f", "concat",
        "-safe", "0",
        "-i", str(lst),
        "-c", "copy",
        str(out_mp4),
    ])
    return out_mp4


def _build_contact_sheet(thumbs: list[tuple[str, Path]], out_jpg: Path, width: int, height: int) -> Path | None:
    if not thumbs:
        return None
    cols = min(4, len(thumbs))
    tw = 240
    th = max(135, int(round(tw * height / max(1, width))))
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (tw * cols, (th + 28) * rows), (15, 23, 42))
    draw = ImageDraw.Draw(sheet)
    f_lbl = _load_font("BeVietnamPro-SemiBold.ttf", 13)
    for i, (label, img_p) in enumerate(thumbs):
        if not img_p.is_file():
            continue
        x = (i % cols) * tw
        y = (i // cols) * (th + 28)
        with Image.open(img_p) as tile:
            sheet.paste(tile.convert("RGB").resize((tw, th), Image.Resampling.LANCZOS), (x, y + 28))
        draw.text((x + 8, y + 6), label[:34], font=f_lbl, fill=(241, 245, 249))
    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_jpg, quality=86)
    return out_jpg


@dataclass
class AnimaticBuildResult:
    revision_id: str
    mp4_path: Path
    srt_path: Path
    sheet_path: Path | None
    total_duration_sec: float
    scenes: list[dict[str, Any]]
    missing_audio_scenes: list[str] = field(default_factory=list)
    placeholder_visual_scenes: list[str] = field(default_factory=list)
    overrun_warnings: list[dict[str, Any]] = field(default_factory=list)
    full_track_markers: list[dict[str, Any]] = field(default_factory=list)


def build_animatic_revision(
    *,
    slug: str,
    revision_id: str,
    aspect: str,
    brand_mode: str,
    scenes_snapshot: list[dict[str, Any]],
    shared_assets: list[dict[str, Any]],
    voice_config: dict[str, Any],
    project_dir: Path,
    rev_dir: Path,
    workspace_root: Path | None = None,
    log=print,
) -> AnimaticBuildResult:
    """Render a complete, frame-accurate local animatic MP4 + SRT from a frozen scene snapshot."""
    if not scenes_snapshot:
        raise ValueError("Storyboard chưa có cảnh nào để tạo bản nháp.")

    ws_root = workspace_root.resolve() if workspace_root is not None else project_dir.parent.parent.resolve()
    rev_dir.mkdir(parents=True, exist_ok=True)
    panels_dir = rev_dir / "panels"
    clips_dir = rev_dir / "clips"
    audio_dir = rev_dir / "audio"
    panels_dir.mkdir(exist_ok=True)
    clips_dir.mkdir(exist_ok=True)
    audio_dir.mkdir(exist_ok=True)

    width, height = _animatic_dimensions(aspect)
    shared_by_id = {str(a.get("id")): a for a in (shared_assets or []) if a.get("id")}

    # 1. Check full-track audio if configured
    voice_mode = str(voice_config.get("mode") or "uploaded_per_scene")
    full_track_path: Path | None = None
    full_track_dur: float = 0.0
    marker_map: dict[str, tuple[float, float]] = {}
    resolved_markers: list[dict[str, Any]] = []

    if voice_mode == "uploaded_full_track" and voice_config.get("full_track_path"):
        full_track_path = resolve_local_path(voice_config.get("full_track_path"), project_dir, ws_root)
        chk = validate_local_media_file(full_track_path, expected_kind="audio")
        if not chk.get("ok"):
            raise AnimaticMediaError("full-track", str(voice_config.get("full_track_path")), str(chk.get("error")))
        full_track_dur = float(chk["duration_sec"])
        raw_markers = voice_config.get("full_track_markers") or []
        for mk in raw_markers:
            sid = str(mk.get("scene_id") or "").strip()
            if sid and mk.get("end_sec") is not None:
                s0 = max(0.0, float(mk.get("start_sec") or 0.0))
                s1 = min(full_track_dur, float(mk.get("end_sec") or 0.0))
                if s1 > s0 + 0.05:
                    marker_map[sid] = (round(s0, 3), round(s1, 3))

        # Auto-distribute proportional markers if user didn't specify every scene's marker yet
        if len(marker_map) < len(scenes_snapshot):
            weights = [max(1, len(str(sc.get("narration") or "").split())) for sc in scenes_snapshot]
            w_sum = float(sum(weights))
            cursor = 0.0
            marker_map.clear()
            for idx, (sc, w) in enumerate(zip(scenes_snapshot, weights)):
                sid = str(sc["id"])
                s0 = round(cursor, 3)
                s1 = round(full_track_dur if idx == len(scenes_snapshot) - 1 else cursor + full_track_dur * (w / w_sum), 3)
                marker_map[sid] = (s0, max(s0 + 0.15, s1))
                cursor = s1

        for sid, (s0, s1) in marker_map.items():
            resolved_markers.append({"scene_id": sid, "start_sec": s0, "end_sec": s1})

    lead_in = 0.18
    tail = 0.22
    cursor_global = 0.0

    scene_records: list[dict[str, Any]] = []
    timings_for_srt: list[SceneTiming] = []
    audio_placements: list[tuple[Path | None, float, float]] = []
    scene_mp4s: list[Path] = []
    sheet_thumbs: list[tuple[str, Path]] = []
    missing_audio_scenes: list[str] = []
    placeholder_visual_scenes: list[str] = []
    overrun_warnings: list[dict[str, Any]] = []

    log(f"[Animatic {revision_id}] Bắt đầu dựng {len(scenes_snapshot)} cảnh ({width}×{height} @ {ANIMATIC_FPS}fps, 100% local)...")

    for idx, sc in enumerate(scenes_snapshot):
        sid = str(sc.get("id") or f"s{idx + 1}")
        narration = str(sc.get("narration") or "").strip()
        expected_dur = float(sc.get("expected_duration_sec") or 0.0)
        vis_src = dict(sc.get("visual_source") or {})
        aud_src = dict(sc.get("audio_source") or {})
        vis_mode = str(vis_src.get("mode") or "sketch_auto")
        prod_status = str(vis_src.get("production_status") or "sketch_placeholder")

        # --- A. Resolve & strictly validate local visual ---
        visual_kind = "sketch"
        resolved_visual_path: Path | None = None
        continuity_note = str(vis_src.get("continuity_override") or "").strip()

        if vis_mode == "shared_asset" and vis_src.get("shared_asset_id"):
            sh = shared_by_id.get(str(vis_src["shared_asset_id"]))
            if sh:
                if not continuity_note:
                    continuity_note = str(sh.get("continuity_note") or "").strip()
                raw_vp = sh.get("path")
                resolved_visual_path = resolve_local_path(raw_vp, project_dir, ws_root)
                vchk = validate_local_media_file(resolved_visual_path, expected_kind="visual")
                if not vchk.get("ok"):
                    raise AnimaticMediaError(sid, str(raw_vp), str(vchk.get("error")))
                visual_kind = str(vchk["kind"])
            else:
                placeholder_visual_scenes.append(sid)
        elif vis_mode == "local_asset" and vis_src.get("path"):
            raw_vp = vis_src.get("path")
            resolved_visual_path = resolve_local_path(raw_vp, project_dir, ws_root)
            vchk = validate_local_media_file(resolved_visual_path, expected_kind="visual")
            if not vchk.get("ok"):
                raise AnimaticMediaError(sid, str(raw_vp), str(vchk.get("error")))
            visual_kind = str(vchk["kind"])
        else:
            visual_kind = "placeholder" if vis_mode in ("placeholder_pending", "ai_video_pending") else "sketch"
            placeholder_visual_scenes.append(sid)

        # --- B. Resolve & strictly validate local audio ---
        norm_wav: Path | None = None
        audio_dur: float | None = None
        has_audio = False

        if voice_mode == "uploaded_full_track" and full_track_path is not None and sid in marker_map:
            m0, m1 = marker_map[sid]
            norm_wav = audio_dir / f"{idx + 1:02d}_{sid}.wav"
            audio_dur = _slice_audio_segment(full_track_path, m0, m1, norm_wav)
            has_audio = True
        elif aud_src.get("mode") in ("scene_file", "voice_studio_scene") and aud_src.get("path"):
            raw_ap = aud_src.get("path")
            ap = resolve_local_path(raw_ap, project_dir, ws_root)
            achk = validate_local_media_file(ap, expected_kind="audio")
            if not achk.get("ok"):
                raise AnimaticMediaError(sid, str(raw_ap), str(achk.get("error")))
            norm_wav = audio_dir / f"{idx + 1:02d}_{sid}.wav"
            audio_dur = _normalize_scene_audio(ap, norm_wav)  # type: ignore[arg-type]
            has_audio = True
        else:
            missing_audio_scenes.append(sid)

        # --- C. Compute exact scene duration (never clip voice; honor intentional hold) ---
        if has_audio and audio_dur is not None:
            min_voice_span = round(lead_in + audio_dur + tail, 3)
            if expected_dur > 0 and min_voice_span > expected_dur + 0.25:
                raw_scene_dur = min_voice_span
                overrun_warnings.append({
                    "scene_id": sid,
                    "expected_sec": round(expected_dur, 2),
                    "actual_sec": round(raw_scene_dur, 2),
                    "audio_sec": round(audio_dur, 2),
                    "message": (
                        f"Cảnh '{sid}': lời đọc thực tế ({audio_dur:.1f}s) dài hơn mức dự kiến ({expected_dur:.1f}s) — "
                        f"đã tự tăng thời lượng cảnh lên {raw_scene_dur:.1f}s để nghe đủ câu (hoặc bạn có thể rút lời)."
                    ),
                })
            elif expected_dur > min_voice_span:
                raw_scene_dur = expected_dur
            else:
                raw_scene_dur = max(1.8, min_voice_span)
            voice_span = audio_dur
        else:
            raw_scene_dur = expected_dur if expected_dur >= 1.2 else estimate_narration_seconds(narration)
            voice_span = max(0.8, raw_scene_dur - lead_in - tail)

        # Frame-align to exact multiple of 1 / ANIMATIC_FPS
        frames_n = max(ANIMATIC_FPS, int(math.ceil(raw_scene_dur * ANIMATIC_FPS - 1e-6)))
        scene_dur = round(frames_n / ANIMATIC_FPS, 4)
        scene_start = round(cursor_global, 4)

        # --- D. Build word/cue timeline for progressive animatic panels & SRT ---
        local_words = fallback_words(narration, voice_span)
        shifted_words = [Word(w.text, round(w.t0 + lead_in, 3), round(w.t1 + lead_in, 3)) for w in local_words]
        cues: list[Cue] = build_cues(shifted_words, max_chars=48) if shifted_words else []
        timings_for_srt.append(
            SceneTiming(
                id=sid,
                start=scene_start,
                duration=scene_dur,
                voice_offset=lead_in,
                voice_duration=round(voice_span, 3),
                words=shifted_words,
                cues=cues,
            )
        )

        # --- E. Render visual panels / video clip for this scene ---
        sc_mp4 = clips_dir / f"{idx + 1:02d}_{sid}.mp4"
        if visual_kind == "video" and resolved_visual_path is not None:
            frame_png = panels_dir / f"{idx + 1:02d}_{sid}_frame.png"
            render_animatic_panel(
                frame_png,
                width=width,
                height=height,
                brand_mode=brand_mode,
                revision_id=revision_id,
                scene_index=idx + 1,
                scene_total=len(scenes_snapshot),
                scene_id=sid,
                scene_title=str(sc.get("title") or sid),
                visual_note=str(sc.get("visual_note") or ""),
                continuity_note=continuity_note,
                visual_kind="image",
                image_path=None,
                cue_index=0,
                cue_total=1,
                cue_text=narration,
                full_narration=narration,
                scene_progress=1.0,
                has_audio=has_audio,
                production_status=prod_status,
            )
            _build_scene_video_from_clip(
                resolved_visual_path,
                frame_png,
                scene_dur,
                width,
                height,
                sc_mp4,
                has_continuity_note=bool(continuity_note),
            )
            thumb_png = panels_dir / f"{idx + 1:02d}_{sid}_thumb.jpg"
            _run_ff(["-ss", f"{min(0.4, scene_dur * 0.3):.2f}", "-i", str(sc_mp4), "-frames:v", "1", "-q:v", "3", str(thumb_png)], check=False)
            sheet_thumbs.append((f"#{idx + 1} {sid} ({scene_start:.1f}-{scene_start + scene_dur:.1f}s)", thumb_png if thumb_png.is_file() else frame_png))
        else:
            beat_specs: list[tuple[str, float]] = []
            if len(cues) <= 1:
                beat_specs.append((narration, scene_dur))
            else:
                # Partition exact `scene_dur` across cues so beat durations sum to `scene_dur`
                allocated = 0.0
                for ci, cue in enumerate(cues):
                    if ci == len(cues) - 1:
                        bdur = round(max(0.2, scene_dur - allocated), 4)
                    else:
                        next_t0 = cues[ci + 1].t0
                        target_end = min(scene_dur - 0.2 * (len(cues) - 1 - ci), max(cue.t1, next_t0))
                        bdur = round(max(0.25, target_end - allocated), 4)
                    beat_specs.append((cue.text, bdur))
                    allocated = round(allocated + bdur, 4)

            panel_files: list[tuple[Path, float]] = []
            elapsed_in_scene = 0.0
            for bi, (btxt, bdur) in enumerate(beat_specs):
                elapsed_in_scene += bdur
                p_png = panels_dir / f"{idx + 1:02d}_{sid}_b{bi + 1}.png"
                render_animatic_panel(
                    p_png,
                    width=width,
                    height=height,
                    brand_mode=brand_mode,
                    revision_id=revision_id,
                    scene_index=idx + 1,
                    scene_total=len(scenes_snapshot),
                    scene_id=sid,
                    scene_title=str(sc.get("title") or sid),
                    visual_note=str(sc.get("visual_note") or ""),
                    continuity_note=continuity_note,
                    visual_kind=visual_kind,
                    image_path=resolved_visual_path if visual_kind == "image" else None,
                    cue_index=bi,
                    cue_total=len(beat_specs),
                    cue_text=btxt,
                    full_narration=narration,
                    scene_progress=elapsed_in_scene / max(0.1, scene_dur),
                    has_audio=has_audio,
                    production_status=prod_status,
                )
                panel_files.append((p_png, bdur))

            _build_scene_video_from_panels(panel_files, sc_mp4)
            sheet_thumbs.append((f"#{idx + 1} {sid} ({scene_start:.1f}-{scene_start + scene_dur:.1f}s)", panel_files[0][0]))

        scene_mp4s.append(sc_mp4)
        audio_placements.append((norm_wav, scene_start, lead_in))
        scene_records.append({
            "scene_id": sid,
            "order_index": idx,
            "title": str(sc.get("title") or sid),
            "kind": str(sc.get("kind") or "points"),
            "narration": narration,
            "visual_note": str(sc.get("visual_note") or ""),
            "content_hash": str(sc.get("content_hash") or ""),
            "start_sec": round(scene_start, 3),
            "duration_sec": round(scene_dur, 3),
            "end_sec": round(scene_start + scene_dur, 3),
            "audio_duration_sec": round(audio_dur, 3) if audio_dur is not None else None,
            "has_audio": has_audio,
            "visual_kind": visual_kind,
            "visual_path": vis_src.get("path") or None,
            "production_status": prod_status,
        })
        log(f"  + {sid:18s} {scene_start:6.2f}s -> {scene_start + scene_dur:6.2f}s ({scene_dur:5.2f}s) | hình={visual_kind} | tiếng={'có' if has_audio else 'tạm im lặng'}")
        cursor_global = round(cursor_global + scene_dur, 4)

    total_dur = round(cursor_global, 3)
    silent_concat = rev_dir / "video_silent.mp4"
    _concat_mp4_parts(scene_mp4s, silent_concat)

    master_wav = rev_dir / "audio_master.wav"
    _stitch_scene_audios(audio_placements, total_dur, master_wav)

    out_mp4 = rev_dir / f"animatic-{revision_id}.mp4"
    _run_ff([
        "-i", str(silent_concat),
        "-i", str(master_wav),
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "160k",
        "-ar", str(SAMPLE_RATE),
        "-ac", "2",
        "-movflags", "+faststart",
        "-shortest",
        str(out_mp4),
    ])

    # Verify the rendered MP4 stream integrity with ffprobe
    probe = _probe_json(out_mp4)
    v_ok = any(s.get("codec_type") == "video" for s in (probe.get("streams") or []))
    a_ok = any(s.get("codec_type") == "audio" for s in (probe.get("streams") or []))
    if not (v_ok and a_ok):
        raise RuntimeError(f"MP4 đầu ra thiếu luồng video hoặc audio: {out_mp4}")

    out_srt = rev_dir / f"animatic-{revision_id}.srt"
    out_srt.write_text(to_srt(timings_for_srt), encoding="utf-8")

    sheet_jpg = _build_contact_sheet(sheet_thumbs, rev_dir / "contact-sheet.jpg", width, height)
    log(f"[Animatic {revision_id}] Hoàn tất: {out_mp4} ({total_dur:.2f}s)")

    return AnimaticBuildResult(
        revision_id=revision_id,
        mp4_path=out_mp4,
        srt_path=out_srt,
        sheet_path=sheet_jpg,
        total_duration_sec=total_dur,
        scenes=scene_records,
        missing_audio_scenes=missing_audio_scenes,
        placeholder_visual_scenes=placeholder_visual_scenes,
        overrun_warnings=overrun_warnings,
        full_track_markers=resolved_markers,
    )
