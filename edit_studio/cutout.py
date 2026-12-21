"""AI Subject Cutout & Viral TikTok 'Text-Behind-Person' Hook Compositor (`edit_studio/cutout.py`).

Uses the local `assets/models/u2netp.onnx` (4.36 MB, Apache-2.0) via `onnxruntime` to segment
the foreground subject and sandwich giant bold Vietnamese headline text *behind* the speaker.
"""
from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from .catalog import ROOT
from .timeline import ffmpeg_bin, probe_media

MODEL_PATH = ROOT / "assets" / "models" / "u2netp.onnx"
BOLD_FONT_PATH = ROOT / "templates" / "_shared" / "fonts" / "BeVietnamPro-Black.ttf"
_SESSION = None


def have_cutout_model() -> bool:
    return MODEL_PATH.is_file()


def _get_session():
    global _SESSION
    if _SESSION is None:
        import onnxruntime as ort
        providers = [p for p in ("CUDAExecutionProvider", "CPUExecutionProvider") if p in ort.get_available_providers()]
        _SESSION = ort.InferenceSession(str(MODEL_PATH), providers=providers or ["CPUExecutionProvider"])
    return _SESSION


def predict_foreground_mask(rgb_img: Image.Image) -> Image.Image:
    """Return a soft-feathered grayscale ('L') foreground mask matching `rgb_img.size`."""
    sess = _get_session()
    inp_name = sess.get_inputs()[0].name
    small = rgb_img.convert("RGB").resize((320, 320), Image.Resampling.BILINEAR)
    arr = np.asarray(small, dtype=np.float32) / 255.0
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    norm = ((arr - mean) / std).transpose(2, 0, 1)[None, ...]
    pred = sess.run(None, {inp_name: norm})[0][0, 0]
    lo, hi = float(pred.min()), float(pred.max())
    mask_np = (pred - lo) / max(1e-6, hi - lo)
    # Sharpen silhouette slightly around 0.45 threshold while preserving anti-aliased hair edges
    mask_np = np.clip((mask_np - 0.22) / 0.58, 0.0, 1.0)
    mask_u8 = (mask_np * 255.0).astype(np.uint8)
    mask_pil = Image.fromarray(mask_u8, mode="L").resize(rgb_img.size, Image.Resampling.BILINEAR)
    return mask_pil.filter(ImageFilter.GaussianBlur(radius=2.0))


def _load_bold_font(px: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    if BOLD_FONT_PATH.is_file():
        return ImageFont.truetype(str(BOLD_FONT_PATH), px)
    return ImageFont.load_default()


def _draw_behind_headline(base_rgb: Image.Image, headline: str, progress: float = 1.0) -> Image.Image:
    """Render giant bold high-contrast headline inside the upper TikTok safe zone (`y = 14%..38%`)."""
    w, h = base_rgb.size
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)

    # Subtle top gradient scrim so white/gold text stays crisp on bright walls
    scrim_h = int(h * 0.46)
    scrim = np.zeros((scrim_h, w, 4), dtype=np.uint8)
    grad = np.linspace(115, 0, scrim_h, dtype=np.uint8)
    scrim[:, :, 3] = grad[:, None]
    layer.alpha_composite(Image.fromarray(scrim, mode="RGBA"), (0, 0))

    words = headline.strip().upper().split()
    lines: list[str] = []
    cur: list[str] = []
    for wd in words:
        if sum(len(x) for x in cur) + len(cur) + len(wd) > 13 and cur:
            lines.append(" ".join(cur))
            cur = [wd]
        else:
            cur.append(wd)
    if cur:
        lines.append(" ".join(cur))
    lines = lines[:3]

    safe_w = int(w * 0.82)
    font_px = int(w * (0.145 if max(len(ln) for ln in lines) <= 9 else 0.112))
    font = _load_bold_font(font_px)
    while font_px > 28:
        font = _load_bold_font(font_px)
        widest = max((draw.textbbox((0, 0), ln, font=font)[2] for ln in lines), default=0)
        if widest <= safe_w:
            break
        font_px -= 4

    # Smooth entrance slide-up in the first 0.25s; positioned at y=11.5% so Line 1 sits clear above crown
    # and Line 2 tucks subtly behind the upper hair for 3D depth while staying 100% legible.
    ease = min(1.0, max(0.0, progress / 0.22))
    ease = 1.0 - (1.0 - ease) ** 3
    alpha = int(round(255 * ease))
    y_cursor = int(h * 0.115 + (1.0 - ease) * (h * 0.03))

    # Outer soft glow layer
    glow_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow_layer)
    for idx, ln in enumerate(lines):
        bbox = draw.textbbox((0, 0), ln, font=font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        x = (w - tw) // 2
        is_accent = idx == len(lines) - 1 and len(lines) > 1
        glow_col = (245, 158, 11, int(alpha * 0.75)) if is_accent else (56, 189, 248, int(alpha * 0.65))
        fill_col = (253, 224, 71, alpha) if is_accent else (255, 255, 255, alpha)
        gdraw.text((x, y_cursor), ln, font=font, fill=glow_col, stroke_width=max(2, font_px // 12), stroke_fill=glow_col)
        draw.text((x, y_cursor), ln, font=font, fill=fill_col, stroke_width=max(2, font_px // 18), stroke_fill=(10, 15, 28, alpha))
        y_cursor += int(th * 1.18)

    glow_blurred = glow_layer.filter(ImageFilter.GaussianBlur(radius=max(4, font_px // 8)))
    combined = Image.alpha_composite(base_rgb.convert("RGBA"), glow_blurred)
    combined = Image.alpha_composite(combined, layer)
    return combined.convert("RGB")


def render_text_behind_person_clip(video_in: Path, out_mp4: Path, headline: str, *,
                                   hook_seconds: float = 2.4, mask_stride: int = 2) -> Path:
    """Apply 'Text-Behind-Person' effect to the opening `hook_seconds` of `video_in`, keeping the rest untouched."""
    if not headline.strip() or not have_cutout_model():
        return video_in
    info = probe_media(video_in)
    fps = info["fps"]
    dur = info["duration"]
    hook_dur = min(dur, max(0.6, hook_seconds))

    with tempfile.TemporaryDirectory() as td:
        td_p = Path(td)
        f_in = td_p / "in_%04d.png"
        f_out = td_p / "out_%04d.png"
        subprocess.run([
            ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
            "-t", f"{hook_dur:.4f}", "-i", str(video_in), str(f_in),
        ], check=True)
        frames = sorted(td_p.glob("in_*.png"))
        if not frames:
            return video_in

        cached_mask: Image.Image | None = None
        for idx, fp in enumerate(frames):
            rgb = Image.open(fp).convert("RGB")
            if cached_mask is None or idx % max(1, mask_stride) == 0:
                cached_mask = predict_foreground_mask(rgb)
            t_sec = idx / max(12.0, fps)
            with_text = _draw_behind_headline(rgb, headline, progress=t_sec)
            # Composite original foreground subject ON TOP OF the giant headline!
            comp = Image.composite(rgb, with_text, cached_mask)
            comp.save(td_p / f"out_{idx + 1:04d}.png")

        hook_mp4 = td_p / "hook_done.mp4"
        subprocess.run([
            ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
            "-framerate", f"{fps:.3f}", "-i", str(f_out),
            "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p", str(hook_mp4),
        ], check=True)

        out_mp4.parent.mkdir(parents=True, exist_ok=True)
        if dur - hook_dur <= 0.08:
            subprocess.run([ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y", "-i", str(hook_mp4), "-c", "copy", str(out_mp4)], check=True)
        else:
            tail_mp4 = td_p / "tail.mp4"
            subprocess.run([
                ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
                "-ss", f"{hook_dur:.4f}", "-i", str(video_in),
                "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p", "-an", str(tail_mp4),
            ], check=True)
            clst = td_p / "c.txt"
            clst.write_text(f"file '{hook_mp4.as_posix()}'\nfile '{tail_mp4.as_posix()}'\n", encoding="utf-8")
            subprocess.run([
                ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
                "-f", "concat", "-safe", "0", "-i", str(clst), "-c", "copy", str(out_mp4),
            ], check=True)
    return out_mp4
