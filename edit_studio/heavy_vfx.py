"""Viral 2026 Heavy-Edit VFX & Local Katana Rhythm-Clone Engine (`edit_studio/heavy_vfx.py`).

Implements the signature programmatic & AI heavy-edit effects trending on TikTok / Reels / Shorts
(Claude Code + Remotion + Higgsfield Katana workflows), running 100% locally & deterministically:
  1. `freeze_cutout` — Y2K Paparazzi / Comic Sticker Pop-Out Freeze-Frame + Clone Echoes + Halftone BG
  2. `hud_track`     — AI Subject-Tracked (`u2netp.onnx`) Sci-Fi Reticle + Leader Line + Live Telemetry
  3. `counter_card`  — Iman Gadzhi / Devin Jatho Frosted-Glass Animated Number Counter + Sparkline
  4. `impact_shake`  — Bass-Drop Damped Camera Shake + Radial Flash Punch
  5. `rgb_glitch`    — Chromatic Aberration RGB Channel Split + Digital Slice Displacement
  6. `scrapbook`     — Mixed-Media Polaroid / Torn-Paper Zine Frame Generator
  7. `katana`        — Reference-Video Cut/Beat Extractor & Shot-for-Shot Pacing Cloner (0đ local)
"""
from __future__ import annotations

import math
import re
import subprocess
import tempfile
from pathlib import Path
from typing import TYPE_CHECKING

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont

from . import beats, cutout
from .catalog import ROOT, AssetCatalog

if TYPE_CHECKING:
    from .timeline import EditProject, VfxCue

FONTS_DIR = ROOT / "templates" / "_shared" / "fonts"
_NUM_PATTERN = re.compile(r"^([^\d+-]*?)([+-]?)(\d[\d,.]*)(.*)$")
_PTS_TIME_RE = re.compile(r"pts_time:([0-9]+(?:\.[0-9]+)?)")

ACCENT_RGB: dict[str, tuple[int, int, int]] = {
    "cyan": (56, 189, 248),
    "amber": (251, 191, 36),
    "gold": (250, 204, 21),
    "crimson": (244, 63, 94),
    "emerald": (52, 211, 153),
    "violet": (167, 139, 250),
}


def _font(weight: str, px: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    mapping = {
        "black": "BeVietnamPro-Black.ttf",
        "bold": "BeVietnamPro-Bold.ttf",
        "semi": "BeVietnamPro-SemiBold.ttf",
    }
    fp = FONTS_DIR / mapping.get(weight, "BeVietnamPro-Bold.ttf")
    if fp.is_file():
        return ImageFont.truetype(str(fp), max(12, int(px)))
    return ImageFont.load_default()


def _ease_out_back(t: float) -> float:
    t = max(0.0, min(1.0, t))
    c1 = 1.70158
    c3 = c1 + 1.0
    return 1.0 + c3 * ((t - 1.0) ** 3) + c1 * ((t - 1.0) ** 2)


def _ease_out_cubic(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return 1.0 - (1.0 - t) ** 3


def _format_animated_number(raw_str: str, progress: float) -> str:
    """Interpolate the first numeric token inside `raw_str` from 0 -> target while preserving $, +, %, commas, and units."""
    s = raw_str.strip()
    m = _NUM_PATTERN.match(s)
    if not m:
        return s
    prefix, sign, num_body, suffix = m.groups()
    has_comma = "," in num_body
    clean_num = num_body.replace(",", "")
    try:
        target = float(clean_num)
    except ValueError:
        return s
    p = _ease_out_cubic(progress)
    cur = target * p
    if "." in clean_num:
        decimals = len(clean_num.split(".")[1])
        formatted = f"{cur:,.{decimals}f}" if has_comma else f"{cur:.{decimals}f}"
    else:
        iv = int(round(cur))
        formatted = f"{iv:,}" if has_comma else str(iv)
    return f"{prefix}{sign}{formatted}{suffix}"


def _subject_bbox_and_center(rgb: Image.Image) -> tuple[float, float, float, float, Image.Image | None]:
    """Return `(cx, cy, box_w, box_h, mask_pil)` in pixel coordinates using `u2netp.onnx` if available."""
    w, h = rgb.size
    if not cutout.have_cutout_model():
        return w * 0.5, h * 0.44, w * 0.42, h * 0.46, None
    mask = cutout.predict_foreground_mask(rgb)
    arr = np.asarray(mask, dtype=np.float32)
    ys, xs = np.where(arr > 88.0)
    if len(xs) < 60:
        return w * 0.5, h * 0.44, w * 0.42, h * 0.46, mask
    x0, x1 = float(np.percentile(xs, 4)), float(np.percentile(xs, 96))
    y0, y1 = float(np.percentile(ys, 3)), float(np.percentile(ys, 92))
    bw = max(w * 0.22, min(w * 0.72, x1 - x0))
    bh = max(h * 0.18, min(h * 0.68, y1 - y0))
    cx = max(bw * 0.52, min(w - bw * 0.52, 0.5 * (x0 + x1)))
    cy = max(bh * 0.52, min(h - bh * 0.52, 0.5 * (y0 + y1)))
    return cx, cy, bw, bh, mask


def _halftone_backdrop(rgb: Image.Image, dim: float = 0.44) -> Image.Image:
    """Convert live background frame into a dark, high-contrast Y2K magazine halftone backdrop."""
    w, h = rgb.size
    gray = rgb.convert("L")
    arr = np.asarray(gray, dtype=np.float32) * dim
    # Subtle 12px dot-matrix screen modulation
    yy, xx = np.ogrid[:h, :w]
    dots = 0.88 + 0.12 * (np.sin(xx * (2.0 * math.pi / 12.0)) * np.sin(yy * (2.0 * math.pi / 12.0)))
    toned = np.clip(arr * dots, 0, 255).astype(np.uint8)
    # Cool slate-indigo tint
    out = np.stack([
        np.clip(toned * 0.85, 0, 255).astype(np.uint8),
        np.clip(toned * 0.92, 0, 255).astype(np.uint8),
        np.clip(toned * 1.15 + 10, 0, 255).astype(np.uint8),
    ], axis=-1)
    return Image.fromarray(out, mode="RGB")


def render_freeze_cutout_frames(frames: list[Image.Image], cue: "VfxCue") -> list[Image.Image]:
    """Y2K Paparazzi / Comic Sticker Pop-Out: frozen AI-cutout subject + white border + neon clone echoes over live halftone BG."""
    if not frames:
        return []
    hero = frames[0].convert("RGB")
    w, h = hero.size
    scale_u = min(w, h) / 1080.0
    cx, cy, _, _, mask = _subject_bbox_and_center(hero)
    if mask is None:
        # Fallback elliptical center mask when ONNX model isn't present in minimal CI
        mask = Image.new("L", (w, h), 0)
        md = ImageDraw.Draw(mask)
        md.ellipse([int(w * 0.2), int(h * 0.15), int(w * 0.8), int(h * 0.85)], fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(radius=6))

    # Crisp binary-feathered sticker stroke mask (dilated silhouette)
    stroke_px = max(5, int(round(13 * scale_u))) | 1
    dilated = mask.filter(ImageFilter.MaxFilter(size=stroke_px))
    dilated = dilated.filter(ImageFilter.GaussianBlur(radius=1.5))

    # Pre-build RGBA sticker (white paper border + crisp color hero subject)
    sticker = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    white_sil = Image.new("RGBA", (w, h), (255, 255, 255, 255))
    sticker.paste(white_sil, (0, 0), dilated)
    hero_rgba = hero.copy().convert("RGBA")
    hero_rgba.putalpha(mask)
    sticker = Image.alpha_composite(sticker, hero_rgba)

    # Pre-build cyan & crimson clone silhouettes
    acc_rgb = ACCENT_RGB.get(cue.accent, ACCENT_RGB["cyan"])
    clone_a = Image.new("RGBA", (w, h), (*acc_rgb, 0))
    clone_b = Image.new("RGBA", (w, h), (244, 63, 94, 0))
    mask_arr = (np.asarray(mask, dtype=np.float32) * 0.55).astype(np.uint8)
    half_mask = Image.fromarray(mask_arr, mode="L")
    clone_a.putalpha(half_mask)
    clone_b.putalpha(half_mask)

    n = len(frames)
    out_frames: list[Image.Image] = []
    f_title = _font("black", int(round(42 * scale_u)))
    f_sub = _font("semi", int(round(25 * scale_u)))

    for i, bg_src in enumerate(frames):
        p = i / max(1, n - 1)
        pop_t = min(1.0, i / max(1.0, min(7.0, n * 0.28)))
        pop_scale = 1.0 + 0.065 * _ease_out_back(pop_t)
        echo_spread = int(round(38 * scale_u * _ease_out_cubic(min(1.0, p * 2.4))))

        base = _halftone_backdrop(bg_src.convert("RGB"), dim=0.42).convert("RGBA")

        # Offset neon clone echoes behind sticker
        if echo_spread > 2:
            base.alpha_composite(clone_a, (-echo_spread, -int(echo_spread * 0.25)))
            base.alpha_composite(clone_b, (echo_spread, int(echo_spread * 0.25)))

        # Pop-scaled sticker centered around subject
        sw, sh = int(round(w * pop_scale)), int(round(h * pop_scale))
        scaled_sticker = sticker.resize((sw, sh), Image.Resampling.BILINEAR)
        ox = int(round(cx - cx * pop_scale))
        oy = int(round(cy - cy * pop_scale))
        temp_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        temp_layer.paste(scaled_sticker, (ox, oy))
        base = Image.alpha_composite(base, temp_layer)

        # Optional tilted Magazine Stamp Badge inside upper safe zone
        if cue.title.strip():
            badge = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            bd = ImageDraw.Draw(badge)
            t_txt = cue.title.strip().upper()
            tb = bd.textbbox((0, 0), t_txt, font=f_title)
            tw_b, th_b = tb[2] - tb[0], tb[3] - tb[1]
            sub_txt = cue.subtitle.strip()
            sb = bd.textbbox((0, 0), sub_txt, font=f_sub) if sub_txt else (0, 0, 0, 0)
            sw_b, sh_b = sb[2] - sb[0], sb[3] - sb[1]
            pad_x, pad_y = int(round(28 * scale_u)), int(round(16 * scale_u))
            cw_b = max(tw_b, sw_b) + pad_x * 2
            ch_b = th_b + (sh_b + int(round(8 * scale_u)) if sub_txt else 0) + pad_y * 2
            bx0 = max(int(w * 0.08), min(int(w * 0.84) - cw_b, int(w * 0.10)))
            by0 = int(h * 0.125)
            bd.rounded_rectangle([bx0 + 6, by0 + 8, bx0 + cw_b + 6, by0 + ch_b + 8], radius=int(16 * scale_u), fill=(0, 0, 0, 175))
            bd.rounded_rectangle([bx0, by0, bx0 + cw_b, by0 + ch_b], radius=int(16 * scale_u), fill=(250, 204, 21, 250), outline=(255, 255, 255, 255), width=max(2, int(3 * scale_u)))
            bd.text((bx0 + pad_x - tb[0], by0 + pad_y - tb[1]), t_txt, font=f_title, fill=(10, 15, 28, 255))
            if sub_txt:
                bd.text((bx0 + pad_x - sb[0], by0 + pad_y + th_b + int(round(8 * scale_u)) - sb[1]), sub_txt, font=f_sub, fill=(30, 41, 59, 255))
            badge = badge.rotate(2.5, resample=Image.Resampling.BILINEAR, center=(bx0 + cw_b // 2, by0 + ch_b // 2))
            base = Image.alpha_composite(base, badge)

        # Opening paparazzi camera flash burst (frames 0..3)
        if i < 4:
            flash_alpha = int(round(210 * ((1.0 - i / 4.0) ** 2)))
            flash = Image.new("RGBA", (w, h), (255, 255, 255, flash_alpha))
            base = Image.alpha_composite(base, flash)

        out_frames.append(base.convert("RGB"))
    return out_frames


def render_hud_track_frames(frames: list[Image.Image], cue: "VfxCue") -> list[Image.Image]:
    """AI Motion-Tracked Sci-Fi / Vision-Pro HUD Reticle + Leader Line + Live Telemetry Counter."""
    if not frames:
        return []
    w, h = frames[0].size
    scale_u = min(w, h) / 1080.0
    acc = ACCENT_RGB.get(cue.accent, ACCENT_RGB["cyan"])

    # Compute & EMA-smooth subject trajectory (sampled every 3 frames for speed)
    ema_cx, ema_cy, ema_bw, ema_bh = w * 0.5, h * 0.45, w * 0.40, h * 0.42
    track: list[tuple[float, float, float, float]] = []
    for idx, frm in enumerate(frames):
        if idx == 0 or idx % 3 == 0:
            rcx, rcy, rbw, rbh, _ = _subject_bbox_and_center(frm)
            if idx == 0:
                ema_cx, ema_cy, ema_bw, ema_bh = rcx, rcy, rbw, rbh
            else:
                a = 0.34
                ema_cx = (1 - a) * ema_cx + a * rcx
                ema_cy = (1 - a) * ema_cy + a * rcy
                ema_bw = (1 - a) * ema_bw + a * rbw
                ema_bh = (1 - a) * ema_bh + a * rbh
        track.append((ema_cx, ema_cy, ema_bw, ema_bh))

    f_hdr = _font("bold", int(round(22 * scale_u)))
    f_val = _font("black", int(round(44 * scale_u)))
    f_meta = _font("semi", int(round(19 * scale_u)))
    n = len(frames)
    out: list[Image.Image] = []

    for idx, frm in enumerate(frames):
        p = idx / max(1, n - 1)
        fade_in = min(1.0, idx / 4.0)
        fade_out = min(1.0, (n - 1 - idx) / 4.0) if n > 8 else 1.0
        alpha_m = min(fade_in, fade_out)
        a_hi = int(round(245 * alpha_m))
        a_mid = int(round(165 * alpha_m))
        a_bg = int(round(205 * alpha_m))

        cx, cy, bw, bh = track[idx]
        rx0 = int(round(cx - bw * 0.48))
        ry0 = int(round(cy - bh * 0.48))
        rx1 = int(round(cx + bw * 0.48))
        ry1 = int(round(cy + bh * 0.48))

        base = frm.convert("RGBA")
        ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        dr = ImageDraw.Draw(ov)

        # 1. 4-Corner Cyberpunk L-Brackets + subtle laser scanline inside reticle
        arm = max(16, int(round(36 * scale_u)))
        lw = max(2, int(round(4 * scale_u)))
        col_hi = (*acc, a_hi)
        col_dim = (*acc, int(round(65 * alpha_m)))
        dr.rectangle([rx0, ry0, rx1, ry1], outline=col_dim, width=max(1, lw // 2))
        for (px, py, sx, sy) in ((rx0, ry0, 1, 1), (rx1, ry0, -1, 1), (rx0, ry1, 1, -1), (rx1, ry1, -1, -1)):
            dr.line([(px, py), (px + sx * arm, py)], fill=col_hi, width=lw)
            dr.line([(px, py), (px, py + sy * arm)], fill=col_hi, width=lw)

        # Sweeping horizontal scanline inside reticle
        scan_y = int(round(ry0 + ((p * 1.8) % 1.0) * max(10, ry1 - ry0)))
        dr.line([(rx0 + 4, scan_y), (rx1 - 4, scan_y)], fill=(*acc, int(round(120 * alpha_m))), width=max(2, lw - 1))

        # Center micro-crosshair
        ch_r = max(6, int(round(12 * scale_u)))
        icx, icy = int(round(cx)), int(round(cy))
        dr.line([(icx - ch_r, icy), (icx + ch_r, icy)], fill=col_hi, width=max(1, lw // 2))
        dr.line([(icx, icy - ch_r), (icx, icy + ch_r)], fill=col_hi, width=max(1, lw // 2))

        # 2. Telemetry HUD Card inside upper safe zone + diagonal leader line
        hdr_txt = f"● {cue.title.strip().upper() or 'AI TRACK LOCK'}"
        val_txt = _format_animated_number(cue.subtitle.strip() or "99.4% SYNC", min(1.0, p / 0.62))
        meta_txt = f"X:{icx:04d}  Y:{icy:04d}  //  LOCKED"

        b_hdr = dr.textbbox((0, 0), hdr_txt, font=f_hdr)
        b_val = dr.textbbox((0, 0), val_txt, font=f_val)
        b_met = dr.textbbox((0, 0), meta_txt, font=f_meta)
        pad_x, pad_y = int(round(24 * scale_u)), int(round(18 * scale_u))
        card_w = max(b_hdr[2] - b_hdr[0], b_val[2] - b_val[0], b_met[2] - b_met[0]) + pad_x * 2
        card_h = (b_hdr[3] - b_hdr[1]) + (b_val[3] - b_val[1]) + (b_met[3] - b_met[1]) + int(round(36 * scale_u)) + pad_y * 2

        # Place card inside upper safe zone (`x in [72 .. w - 150 - card_w]`, `y = 13.2%`)
        cx0 = max(int(w * 0.07), min(int(w * 0.85) - card_w, int(round(cx - card_w * 0.5))))
        cy0 = int(h * 0.132)

        # Leader line from reticle top-center to HUD card bottom-center
        anchor_top = (icx, max(cy0 + card_h + 4, ry0))
        card_bot = (cx0 + card_w // 2, cy0 + card_h)
        if anchor_top[1] > card_bot[1] + 6:
            mid_y = (anchor_top[1] + card_bot[1]) // 2
            dr.line([anchor_top, (anchor_top[0], mid_y), (card_bot[0], mid_y), card_bot], fill=(*acc, a_mid), width=max(2, lw - 1))
            dr.ellipse([anchor_top[0] - 5, anchor_top[1] - 5, anchor_top[0] + 5, anchor_top[1] + 5], fill=col_hi)

        # Frosted dark glass card
        dr.rounded_rectangle([cx0, cy0, cx0 + card_w, cy0 + card_h], radius=int(round(20 * scale_u)),
                             fill=(8, 14, 26, a_bg), outline=col_hi, width=max(2, int(round(2.5 * scale_u))))
        ty = cy0 + pad_y
        dr.text((cx0 + pad_x - b_hdr[0], ty - b_hdr[1]), hdr_txt, font=f_hdr, fill=col_hi)
        ty += (b_hdr[3] - b_hdr[1]) + int(round(8 * scale_u))
        dr.text((cx0 + pad_x - b_val[0], ty - b_val[1]), val_txt, font=f_val, fill=(255, 255, 255, a_hi))
        ty += (b_val[3] - b_val[1]) + int(round(12 * scale_u))

        # Segmented power bar
        n_segs = 12
        active_segs = max(1, int(round(n_segs * min(1.0, 0.25 + 0.75 * p))))
        seg_w = max(6, (card_w - pad_x * 2 - (n_segs - 1) * 4) // n_segs)
        bar_h = max(5, int(round(8 * scale_u)))
        for s_i in range(n_segs):
            sx0 = cx0 + pad_x + s_i * (seg_w + 4)
            scol = (*acc, a_hi) if s_i < active_segs else (51, 65, 85, a_mid)
            dr.rectangle([sx0, ty, sx0 + seg_w, ty + bar_h], fill=scol)
        ty += bar_h + int(round(8 * scale_u))
        dr.text((cx0 + pad_x - b_met[0], ty - b_met[1]), meta_txt, font=f_meta, fill=(148, 163, 184, a_mid))

        out.append(Image.alpha_composite(base, ov).convert("RGB"))
    return out


def render_counter_card_frames(frames: list[Image.Image], cue: "VfxCue") -> list[Image.Image]:
    """Iman Gadzhi / Devin Jatho Frosted-Glass Animated Number Counter + Rising Sparkline Graph."""
    if not frames:
        return []
    w, h = frames[0].size
    scale_u = min(w, h) / 1080.0
    acc = ACCENT_RGB.get(cue.accent, ACCENT_RGB["emerald"])

    f_lbl = _font("semi", int(round(24 * scale_u)))
    f_num = _font("black", int(round(58 * scale_u)))
    n = len(frames)
    out: list[Image.Image] = []

    card_w = min(int(w * 0.80), int(round(760 * scale_u)))
    card_h = int(round(196 * scale_u))
    cx0 = max(int(w * 0.07), (w - int(w * 0.07) - card_w) // 2)
    target_y0 = int(h * 0.135)

    for idx, frm in enumerate(frames):
        p = idx / max(1, n - 1)
        enter = _ease_out_cubic(min(1.0, idx / max(1.0, min(8.0, n * 0.25))))
        exit_a = min(1.0, (n - 1 - idx) / 4.0) if n > 8 else 1.0
        alpha_m = min(enter, exit_a)
        cy0 = int(round(target_y0 - (1.0 - enter) * 34 * scale_u))

        rgb = frm.convert("RGB")
        # Real frosted-glass backdrop blur sampled directly from underlying video pixels!
        bx0, by0 = max(0, cx0), max(0, cy0)
        bx1, by1 = min(w, cx0 + card_w), min(h, cy0 + card_h)
        patch = rgb.crop((bx0, by0, bx1, by1)).filter(ImageFilter.GaussianBlur(radius=max(6, int(16 * scale_u))))
        patch = ImageEnhance.Brightness(patch).enhance(0.34)

        base = rgb.convert("RGBA")
        mask_rr = Image.new("L", (bx1 - bx0, by1 - by0), 0)
        ImageDraw.Draw(mask_rr).rounded_rectangle(
            [0, 0, bx1 - bx0 - 1, by1 - by0 - 1],
            radius=int(round(28 * scale_u)),
            fill=int(round(242 * alpha_m)),
        )
        patch_rgba = patch.convert("RGBA")
        patch_rgba.putalpha(mask_rr)

        # Drop shadow
        ov = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        sd = ImageDraw.Draw(ov)
        sd.rounded_rectangle(
            [bx0, by0 + int(10 * scale_u), bx1, by1 + int(10 * scale_u)],
            radius=int(round(28 * scale_u)),
            fill=(0, 0, 0, int(round(125 * alpha_m))),
        )
        ov = ov.filter(ImageFilter.GaussianBlur(radius=max(4, int(10 * scale_u))))
        base = Image.alpha_composite(base, ov)
        base.paste(patch_rgba, (bx0, by0), mask_rr)

        dr = ImageDraw.Draw(base)
        a_hi = int(round(255 * alpha_m))
        dr.rounded_rectangle(
            [bx0, by0, bx1, by1],
            radius=int(round(28 * scale_u)),
            outline=(*acc, int(round(220 * alpha_m))),
            width=max(2, int(round(3 * scale_u))),
        )

        pad_x = int(round(32 * scale_u))
        pad_y = int(round(26 * scale_u))
        lbl_txt = cue.title.strip().upper() or "CHỈ SỐ TĂNG TRƯỞNG"
        num_txt = _format_animated_number(cue.subtitle.strip() or "+340%", min(1.0, p / 0.68))

        bl = dr.textbbox((0, 0), lbl_txt, font=f_lbl)
        bn = dr.textbbox((0, 0), num_txt, font=f_num)
        dr.text((bx0 + pad_x - bl[0], by0 + pad_y - bl[1]), lbl_txt, font=f_lbl, fill=(*acc, a_hi))
        dr.text(
            (bx0 + pad_x - bn[0], by0 + pad_y + (bl[3] - bl[1]) + int(round(12 * scale_u)) - bn[1]),
            num_txt,
            font=f_num,
            fill=(255, 255, 255, a_hi),
        )

        # Rising animated sparkline on the right 30% of the card
        gx0 = bx1 - int(round(card_w * 0.32))
        gx1 = bx1 - pad_x
        gy0 = by0 + int(round(38 * scale_u))
        gy1 = by1 - int(round(36 * scale_u))
        if gx1 - gx0 > 30:
            curve_pts = [0.82, 0.76, 0.79, 0.62, 0.54, 0.58, 0.36, 0.22, 0.10]
            vis_p = min(1.0, p / 0.72)
            n_vis = max(2, int(round(len(curve_pts) * vis_p)))
            pts = []
            for k in range(n_vis):
                px = int(round(gx0 + (gx1 - gx0) * (k / (len(curve_pts) - 1))))
                py = int(round(gy0 + (gy1 - gy0) * curve_pts[k]))
                pts.append((px, py))
            if len(pts) >= 2:
                dr.line(pts, fill=(*acc, a_hi), width=max(3, int(round(5 * scale_u))))
                ex, ey = pts[-1]
                r_dot = max(4, int(round(7 * scale_u)))
                dr.ellipse([ex - r_dot, ey - r_dot, ex + r_dot, ey + r_dot], fill=(255, 255, 255, a_hi), outline=(*acc, a_hi), width=2)

        out.append(base.convert("RGB"))
    return out


def render_impact_shake_frames(frames: list[Image.Image], cue: "VfxCue") -> list[Image.Image]:
    """Bass-Drop Damped Camera Shake + Zoom Punch + Opening Flash Burst."""
    if not frames:
        return []
    w, h = frames[0].size
    strength = max(0.3, min(2.0, float(cue.intensity or 1.0)))
    n = len(frames)
    out: list[Image.Image] = []
    for idx, frm in enumerate(frames):
        p = idx / max(1, n - 1)
        decay = (1.0 - p) ** 2.1
        zoom = 1.0 + 0.095 * strength * decay
        sw, sh = int(round(w * zoom)), int(round(h * zoom))
        big = frm.convert("RGB").resize((sw, sh), Image.Resampling.BILINEAR)
        max_dx = max(1, (sw - w) // 2)
        max_dy = max(1, (sh - h) // 2)
        dx = int(round(math.sin(idx * 2.35) * max_dx * 0.88))
        dy = int(round(math.cos(idx * 3.10) * max_dy * 0.88))
        cx = (sw - w) // 2 + max(-max_dx, min(max_dx, dx))
        cy = (sh - h) // 2 + max(-max_dy, min(max_dy, dy))
        cropped = big.crop((cx, cy, cx + w, cy + h))
        if idx < 3:
            cropped = ImageEnhance.Brightness(cropped).enhance(1.0 + 0.42 * strength * (1.0 - idx / 3.0))
            cropped = ImageEnhance.Contrast(cropped).enhance(1.12)
        out.append(cropped)
    return out


def render_rgb_glitch_frames(frames: list[Image.Image], cue: "VfxCue") -> list[Image.Image]:
    """Cyberpunk Chromatic Aberration RGB Split + Horizontal Digital Displacement Slices."""
    if not frames:
        return []
    w, h = frames[0].size
    strength = max(0.3, min(2.0, float(cue.intensity or 1.0)))
    n = len(frames)
    rng = np.random.default_rng(42)
    out: list[Image.Image] = []
    for idx, frm in enumerate(frames):
        p = idx / max(1, n - 1)
        env = math.sin(p * math.pi) * strength
        shift = int(round((14 + 10 * math.sin(idx * 1.9)) * env * (min(w, h) / 1080.0)))
        r, g, b = frm.convert("RGB").split()
        r_s = ImageChops.offset(r, shift, 0)
        b_s = ImageChops.offset(b, -shift, int(round(shift * 0.25)))
        merged = Image.merge("RGB", (r_s, g, b_s))
        arr = np.asarray(merged).copy()
        # 4 horizontal slice displacements
        for _ in range(4):
            y0 = int(rng.integers(0, max(1, h - 40)))
            bh = int(rng.integers(10, max(14, int(h * 0.045))))
            dx = int(rng.integers(-max(4, abs(shift) * 2 + 4), max(5, abs(shift) * 2 + 5)))
            arr[y0 : min(h, y0 + bh)] = np.roll(arr[y0 : min(h, y0 + bh)], dx, axis=1)
        out.append(Image.fromarray(arr, mode="RGB"))
    return out


def apply_vfx_cues(
    video_in: Path,
    project: "EditProject",
    out_mp4: Path,
    work_dir: Path,
    fps: float,
    enc: list[str],
    ffmpeg_runner,
) -> Path:
    """Render all `project.vfx_cues` windows and composite them frame-accurately onto `video_in`."""
    cues = getattr(project, "vfx_cues", None) or []
    if not cues:
        return video_in

    vfx_dir = work_dir / "vfx_cues"
    vfx_dir.mkdir(parents=True, exist_ok=True)
    in_args: list[str] = ["-i", str(video_in)]
    filters: list[str] = []
    cur_lbl = "[0:v]"
    inp_idx = 1

    for idx, cue in enumerate(cues):
        t0 = max(0.0, float(cue.time))
        dur = max(0.20, float(cue.duration))
        t1 = t0 + dur
        seg_mp4 = vfx_dir / f"vfx_{idx:02d}_{cue.effect}.mp4"

        with tempfile.TemporaryDirectory() as td:
            td_p = Path(td)
            ffmpeg_runner([
                "-ss", f"{t0:.4f}", "-t", f"{dur:.4f}", "-i", str(video_in),
                "-vf", f"fps={fps:.3f}", str(td_p / "in_%04d.png"),
            ])
            raw_paths = sorted(td_p.glob("in_*.png"))
            if not raw_paths:
                continue
            src_imgs = [Image.open(p).convert("RGB") for p in raw_paths]
            if cue.effect == "freeze_cutout":
                out_imgs = render_freeze_cutout_frames(src_imgs, cue)
            elif cue.effect == "hud_track":
                out_imgs = render_hud_track_frames(src_imgs, cue)
            elif cue.effect == "counter_card":
                out_imgs = render_counter_card_frames(src_imgs, cue)
            elif cue.effect == "impact_shake":
                out_imgs = render_impact_shake_frames(src_imgs, cue)
            else:
                out_imgs = render_rgb_glitch_frames(src_imgs, cue)

            for f_i, im in enumerate(out_imgs, 1):
                im.save(td_p / f"out_{f_i:04d}.png")
            ffmpeg_runner([
                "-framerate", f"{fps:.3f}", "-i", str(td_p / "out_%04d.png"),
                *enc, "-pix_fmt", "yuv420p", str(seg_mp4),
            ])

        in_args += ["-i", str(seg_mp4)]
        vlbl = f"[vx{idx}]"
        olbl = f"[vfxo{idx}]"
        filters.append(f"[{inp_idx}:v]fps={fps:.3f},setpts=PTS-STARTPTS+{t0:.4f}/TB{vlbl}")
        filters.append(f"{cur_lbl}{vlbl}overlay=0:0:eof_action=pass:enable='between(t,{t0:.3f},{t1:.3f})'{olbl}")
        cur_lbl = olbl
        inp_idx += 1

    if not filters:
        return video_in
    ffmpeg_runner([*in_args, "-filter_complex", ";".join(filters), "-map", cur_lbl, *enc, "-pix_fmt", "yuv420p", str(out_mp4)])
    return out_mp4


def build_scrapbook_frame_png(tw: int, th: int, out_png: Path, title: str = "") -> tuple[Path, tuple[int, int, int, int]]:
    """Build an RGBA Scrapbook / Polaroid Zine frame with transparent video window `(vx, vy, vw, vh)`."""
    scale_u = min(tw, th) / 1080.0
    canvas = Image.new("RGBA", (tw, th), (244, 239, 230, 255))
    dr = ImageDraw.Draw(canvas)

    # Subtle dot-matrix craft paper grid
    step = max(16, int(round(36 * scale_u)))
    for y in range(step // 2, th, step):
        for x in range(step // 2, tw, step):
            dr.ellipse([x - 1, y - 1, x + 2, y + 2], fill=(203, 195, 181, 180))

    # Polaroid outer card + inner cutout window
    vw = int(round(tw * 0.80)) - (int(round(tw * 0.80)) % 2)
    vh = int(round(th * 0.54)) - (int(round(th * 0.54)) % 2)
    vx = (tw - vw) // 2
    vy = int(round(th * 0.165))
    pad = int(round(26 * scale_u))
    bot_pad = int(round(92 * scale_u))

    # Card drop shadow
    shd = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ImageDraw.Draw(shd).rounded_rectangle(
        [vx - pad + 8, vy - pad + 14, vx + vw + pad + 8, vy + vh + bot_pad + 14],
        radius=int(round(18 * scale_u)),
        fill=(15, 23, 42, 75),
    )
    canvas = Image.alpha_composite(canvas, shd.filter(ImageFilter.GaussianBlur(radius=max(4, int(12 * scale_u)))))
    dr = ImageDraw.Draw(canvas)

    # Crisp white Polaroid paper mount
    dr.rounded_rectangle(
        [vx - pad, vy - pad, vx + vw + pad, vy + vh + bot_pad],
        radius=int(round(16 * scale_u)),
        fill=(255, 255, 255, 255),
        outline=(226, 220, 210, 255),
        width=max(2, int(round(2 * scale_u))),
    )

    # Punch transparent video hole `(vx, vy, vx + vw, vy + vh)`
    dr.rectangle([vx, vy, vx + vw - 1, vy + vh - 1], fill=(0, 0, 0, 0))

    # Top translucent Washi masking tape strip
    tape_w, tape_h = int(round(210 * scale_u)), int(round(44 * scale_u))
    tx0, ty0 = (tw - tape_w) // 2, vy - pad - tape_h // 2
    dr.rounded_rectangle([tx0, ty0, tx0 + tape_w, ty0 + tape_h], radius=int(6 * scale_u), fill=(250, 204, 21, 215))

    # Bottom Polaroid editorial caption bar + top archival stamp
    f_cap = _font("black", int(round(28 * scale_u)))
    f_tag = _font("semi", int(round(20 * scale_u)))
    cap_txt = (title.strip() or "VISUAL ARCHIVE // 2026")[:34].upper()
    cb = dr.textbbox((0, 0), cap_txt, font=f_cap)
    dr.text((vx + 6 - cb[0], vy + vh + int(round(28 * scale_u)) - cb[1]), cap_txt, font=f_cap, fill=(24, 24, 27, 255))
    rec_txt = "● ZINE CUT"
    rb = dr.textbbox((0, 0), rec_txt, font=f_tag)
    dr.text((vx + vw - (rb[2] - rb[0]) - 6, vy + vh + int(round(32 * scale_u)) - rb[1]), rec_txt, font=f_tag, fill=(225, 29, 72, 255))

    out_png.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_png)
    return out_png, (vx, vy, vw, vh)


def detect_scene_cuts(video_path: Path, threshold: float = 0.24) -> list[float]:
    """Detect visual scene-cut timestamps (`seconds`) in a reference viral edit via FFmpeg scene score."""
    from .timeline import ffmpeg_bin
    proc = subprocess.run(
        [
            ffmpeg_bin(), "-hide_banner", "-i", str(video_path),
            "-vf", f"select='gt(scene,{threshold:.2f})',showinfo",
            "-an", "-f", "null", "-",
        ],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    cuts: list[float] = []
    for ln in proc.stderr.splitlines():
        if "pts_time:" in ln:
            m = _PTS_TIME_RE.search(ln)
            if m:
                t = round(float(m.group(1)), 3)
                if not cuts or t - cuts[-1] >= 0.32:
                    cuts.append(t)
    return cuts


def clone_katana_reference_edit(
    reference_video: Path,
    raw_clips: list[Path],
    *,
    profile: str = "katana-velocity",
    aspect: str = "9:16",
    music_path: str = "",
    max_duration: float = 0.0,
    catalog: AssetCatalog | None = None,
) -> "EditProject":
    """Local 0đ Higgsfield Katana Style-Transfer:
    Extracts exact cut cadence + beat drops from `reference_video` and maps `raw_clips` onto that exact blueprint."""
    from .timeline import ASPECT_SIZES, ClipSegment, EditProject, VfxCue, choreograph_sfx, detect_subject_focus_x, probe_media

    if not raw_clips:
        raise ValueError("Cần ít nhất 1 clip nguồn để clone nhịp dựng Katana")
    ref_p = Path(reference_video).resolve()
    cat = catalog or AssetCatalog(ROOT)
    prof = cat.get_profile(profile)
    ref_meta = probe_media(ref_p)
    target_dur = round(min(ref_meta["duration"], max_duration) if max_duration > 0.5 else ref_meta["duration"], 3)

    # 1. Extract reference cut points; fall back to reference audio beats if reference is a single continuous shot
    cuts = [t for t in detect_scene_cuts(ref_p, threshold=0.23) if 0.45 <= t <= target_dur - 0.40]
    ref_beats = [b for b in beats.detect_audio_beats(ref_p, min_gap=0.48) if 0.45 <= b.time <= target_dur - 0.40]
    if len(cuts) < 3:
        beat_cuts = [b.time for b in ref_beats if b.strength >= 0.32]
        merged_pts = sorted({*cuts, *beat_cuts})
        filtered: list[float] = []
        for t in merged_pts:
            if not filtered or t - filtered[-1] >= 0.65:
                filtered.append(t)
        cuts = filtered
    if len(cuts) < 2:
        step = max(1.1, round(target_dur / max(4, min(10, int(target_dur / 1.6))), 2))
        cuts = [round(i * step, 3) for i in range(1, int(target_dur // step))]
        cuts = [t for t in cuts if t < target_dur - 0.4]

    boundaries = [0.0, *cuts, target_dur]
    shot_durs = [round(b - a, 3) for a, b in zip(boundaries, boundaries[1:]) if b - a >= 0.30]

    # 2. Map user's raw clips across the extracted shot blueprint
    clip_metas = [(Path(c).resolve(), probe_media(Path(c).resolve())) for c in raw_clips]
    cursors = [0.0] * len(clip_metas)
    tw, th = ASPECT_SIZES.get(aspect, (1080, 1920))
    punch_z = float(prof.get("punch_zoom", 1.12))

    segments: list[ClipSegment] = []
    for idx, sdur in enumerate(shot_durs):
        c_idx = idx % len(clip_metas)
        cpath, cmeta = clip_metas[c_idx]
        cdur = cmeta["duration"]
        # Use velocity speed-ramp (`fast_in_slow`) on dramatic longer shots (>= 1.85s) when source has enough room
        use_ramp = sdur >= 1.85 and cdur >= sdur * 1.15 and idx % 3 == 1
        raw_needed = round(sdur / 1.1875, 3) if use_ramp else sdur
        st = cursors[c_idx]
        if st + raw_needed > cdur - 0.05:
            st = max(0.0, (idx * 1.37) % max(0.1, cdur - raw_needed))
        en = round(min(cdur, st + raw_needed), 3)
        if en - st < 0.25:
            st, en = 0.0, round(min(cdur, max(0.3, raw_needed)), 3)
            use_ramp = False
        cursors[c_idx] = en
        fx = detect_subject_focus_x(cpath, 0.5 * (st + en), default=0.5) if cmeta["width"] > cmeta["height"] else 0.5
        segments.append(ClipSegment(
            index=idx,
            start=round(st, 3),
            end=en,
            source=str(cpath),
            role="hook" if idx == 0 else ("reveal" if idx == len(shot_durs) // 2 else "body"),
            zoom=round(punch_z if idx % 2 == 1 else 1.02, 3),
            motion="push_in" if (not use_ramp and sdur >= 1.5 and idx % 2 == 0) else "none",
            transition="cut",
            transition_duration=0.0,
            focus_x=fx,
            speed=1.0,
            speed_ramp="fast_in_slow" if use_ramp else "none",
        ))

    # 3. Auto-inject Heavy-Edit VFX cues on top beat drops & transitions
    vfx_cues: list[VfxCue] = []
    from .timeline import VfxCue as _VC
    strong_beats = sorted(ref_beats, key=lambda b: b.strength, reverse=True)
    if target_dur >= 3.0:
        t_freeze = round(min(target_dur - 1.2, max(0.55, boundaries[min(1, len(boundaries) - 2)] + 0.15)), 2)
        vfx_cues.append(_VC(index=0, effect="freeze_cutout", time=t_freeze, duration=0.95, title="KATANA CUT", subtitle="AI STYLE CLONE", accent="cyan"))
    used_times = [c.time for c in vfx_cues]
    for b in strong_beats[:4]:
        if all(abs(b.time - ut) >= 1.4 for ut in used_times) and b.time + 0.45 < target_dur:
            eff = "impact_shake" if len(used_times) % 2 == 1 else "rgb_glitch"
            vfx_cues.append(_VC(index=len(vfx_cues), effect=eff, time=round(b.time, 2), duration=0.42, intensity=1.1))
            used_times.append(b.time)
    vfx_cues.sort(key=lambda c: c.time)

    proj = EditProject(
        title=f"Katana Clone {ref_p.stem}",
        source=str(clip_metas[0][0]),
        profile=profile,
        aspect=aspect,
        reframe=str(prof.get("reframe", "cover")),
        width=tw,
        height=th,
        fps=min(30.0, max(24.0, ref_meta["fps"])),
        has_audio=bool(music_path) or clip_metas[0][1]["has_audio"],
        original_duration=sum(m["duration"] for _, m in clip_metas),
        lut=str(prof.get("lut", "cinema-teal-orange")),
        vignette=bool(prof.get("vignette", True)),
        film_grain=float(prof.get("film_grain", 0.06)),
        progress_bar=False,
        caption_style=str(prof.get("caption_style", "hormozi")),
        target_lufs=float(prof.get("target_lufs", -14.0)),
        music_path=music_path,
        segments=segments,
        vfx_cues=vfx_cues,
    )
    proj.sfx_cues = choreograph_sfx(proj, catalog=cat)
    return proj
