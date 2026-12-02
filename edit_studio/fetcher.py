"""Social / Web Video Fetcher (`fetch`) & Side-by-Side A/B Comparison Builder (`compare`) for `edit_studio`."""
from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageFont

from .catalog import ROOT
from .timeline import ffmpeg_bin, probe_media

BOLD_FONT_PATH = ROOT / "templates" / "_shared" / "fonts" / "BeVietnamPro-Bold.ttf"


def fetch_video(
    url: str,
    out_mp4: Path,
    *,
    start: float | None = None,
    duration: float | None = None,
    max_height: int = 1080,
) -> tuple[Path, dict[str, Any]]:
    """Download a video from TikTok / YouTube / Shorts / web URL to an H.264+AAC `.mp4` (with optional `[start, start+duration]` slice)."""
    import yt_dlp

    out_mp4 = Path(out_mp4).resolve()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as td:
        td_p = Path(td)
        raw_tpl = str(td_p / "dl.%(ext)s")
        opts: dict[str, Any] = {
            "quiet": True,
            "no_warnings": True,
            "outtmpl": raw_tpl,
            "format": f"bestvideo[height<={max_height}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<={max_height}]+bestaudio/best[height<={max_height}]/best",
            "merge_output_format": "mp4",
        }
        if shutil.which("node"):
            opts["js_runtimes"] = {"node": {}}

        # Always use yt-dlp's native chunked downloader (25-35 MiB/s; avoids YouTube's 50KB/s throttling on ffmpeg `download_ranges`),
        # then slice `-ss` / `-t` locally on SSD in <1s!
        opts["format"] = (
            f"bestvideo[height<={max_height}][ext=mp4]+bestaudio[ext=m4a]/"
            f"bestvideo[height<={max_height}]+bestaudio/best[height<={max_height}]/best"
        )
        with yt_dlp.YoutubeDL(opts) as ydl:
            info = ydl.extract_info(url, download=True)

        candidates = [p for p in td_p.glob("dl.*") if p.suffix.lower() in (".mp4", ".mkv", ".webm", ".mov")]
        if not candidates:
            raise RuntimeError(f"Không tải được file video từ URL: {url}")
        dl_file = max(candidates, key=lambda p: p.stat().st_size)
        seek_args: list[str] = []
        if start is not None and float(start) > 0:
            seek_args += ["-ss", f"{float(start):.3f}"]
        trim_args = ["-t", f"{float(duration):.3f}"] if duration is not None else []
        cmd = [
            ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
            *seek_args, "-i", str(dl_file), *trim_args,
            "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-ar", "48000", "-ac", "2", "-b:a", "192k",
            "-movflags", "+faststart", str(out_mp4),
        ]
        subprocess.run(cmd, check=True)

    probe = probe_media(out_mp4)
    meta = {
        "url": url,
        "id": info.get("id"),
        "title": info.get("title"),
        "uploader": info.get("uploader") or info.get("channel"),
        "source_duration": info.get("duration"),
        "slice_start": start,
        "slice_duration": duration,
        "output": str(out_mp4),
        **probe,
    }
    out_mp4.with_suffix(".meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    return out_mp4, meta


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
) -> Path:
    """Render a `1920x1080` side-by-side comparison MP4 putting `left_mp4` vs `right_mp4` on one canvas."""
    left_mp4 = Path(left_mp4).resolve()
    right_mp4 = Path(right_mp4).resolve()
    out_mp4 = Path(out_mp4).resolve()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    l_meta = probe_media(left_mp4)
    r_meta = probe_media(right_mp4)
    dur = min(l_meta["duration"], r_meta["duration"])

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
            str(out_mp4),
        ]
        subprocess.run(cmd, check=True)
    return out_mp4
