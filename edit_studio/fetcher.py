"""Social / Web Video Fetcher (`fetch`) & Side-by-Side A/B Comparison Builder (`compare`) for `edit_studio`."""
from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from media_common.video import fetch_video, ffmpeg_bin, probe_media
from media_common.video_library import after_render

from .catalog import ROOT

BOLD_FONT_PATH = ROOT / "templates" / "_shared" / "fonts" / "BeVietnamPro-Bold.ttf"


def _make_header_banner(width: int, height: int, left_label: str, right_label: str) -> Image.Image:
    """Create a transparent RGBA overlay with top badges & center divider line for A/B comparison."""
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    mid = width // 2
    draw.line([(mid, 0), (mid, height)], fill=(255, 255, 255, 95), width=3)

    font = ImageFont.truetype(str(BOLD_FONT_PATH), 28) if BOLD_FONT_PATH.is_file() else ImageFont.load_default()
    for idx, (lbl, accent) in enumerate(((left_label, (148, 163, 184, 235)), (right_label, (56, 189, 248, 245)))):
        cx = width // 4 if idx == 0 else (3 * width) // 4
        bbox = draw.textbbox((0, 0), lbl, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        pw, ph = tw + 44, th + 24
        x0, y0 = cx - pw // 2, 24
        draw.rounded_rectangle([x0, y0, x0 + pw, y0 + ph], radius=18, fill=(9, 13, 24, 215), outline=accent, width=3)
        draw.text((cx - tw // 2, y0 + 10), lbl, font=font, fill=(248, 250, 252, 255))
    return img


def render_ab_comparison(
    left_mp4: Path,
    right_mp4: Path,
    out_mp4: Path,
    *,
    left_label: str = "BẢN GỐC / CREATOR",
    right_label: str = "EDIT STUDIO AI",
    audio_from: str = "right",
    full_length: bool = False,
    progress=None,
) -> Path:
    """Render a `1920x1080` side-by-side comparison MP4 putting `left_mp4` vs `right_mp4` on one canvas."""
    left_mp4 = Path(left_mp4).resolve()
    right_mp4 = Path(right_mp4).resolve()
    out_mp4 = Path(out_mp4).resolve()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    l_meta = probe_media(left_mp4)
    r_meta = probe_media(right_mp4)
    dur = (max if full_length else min)(l_meta["duration"], r_meta["duration"])

    with tempfile.TemporaryDirectory() as td:
        banner_png = Path(td) / "banner.png"
        _make_header_banner(1920, 1080, left_label, right_label).save(banner_png)

        fc = (
            f"[0:v]fps=30,scale=960:1080:force_original_aspect_ratio=decrease,"
            f"pad=960:1080:(ow-iw)/2:(oh-ih)/2:color=#070b14,setsar=1[vl];"
            f"[1:v]fps=30,scale=960:1080:force_original_aspect_ratio=decrease,"
            f"pad=960:1080:(ow-iw)/2:(oh-ih)/2:color=#070b14,setsar=1[vr];"
            f"[vl][vr]hstack=inputs=2[vh];"
            f"[vh][2:v]overlay=0:0,format=yuv420p[vout]"
        )
        aud_map = "1:a" if audio_from == "right" else "0:a"
        cmd = [
            ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
            "-t", f"{dur:.3f}", "-i", str(left_mp4),
            "-t", f"{dur:.3f}", "-i", str(right_mp4),
            "-i", str(banner_png),
            "-filter_complex", fc,
            "-map", "[vout]", "-map", f"{aud_map}?",
            "-c:v", "libx264", "-preset", "fast", "-crf", "19",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
            *(["-f", "mp4"] if full_length else []), str(out_mp4),
        ]
        if progress is None:
            subprocess.run(cmd, check=True)
        else:
            cmd[1:1] = ["-progress", "pipe:1", "-nostats", "-stats_period", "0.25"]
            with subprocess.Popen(cmd, stdout=subprocess.PIPE, text=True, encoding="utf8") as proc:
                try:
                    for line in proc.stdout:
                        name, _, value = line.partition("=")
                        if name == "out_time_us" and value.strip().isdigit():
                            progress(int(value) / 1_000_000, dur)
                except BaseException:
                    proc.kill()
                    raise
                if proc.wait():
                    raise subprocess.CalledProcessError(proc.returncode, cmd)
    after_render(out_mp4, trial=True)
    return out_mp4
