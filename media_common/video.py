"""Video download, FFmpeg executable lookup and stream metadata."""
from __future__ import annotations

import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Any


STRIPPED_API_ENV_KEYS = (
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


def ffmpeg_bin() -> str:
    return shutil.which("ffmpeg") or "ffmpeg"


def ffprobe_bin() -> str:
    return shutil.which("ffprobe") or "ffprobe"


def probe_media(path: Path) -> dict[str, Any]:
    proc = subprocess.run(
        [ffprobe_bin(), "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    )
    info = json.loads(proc.stdout)
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in info.get("streams", []) if s.get("codec_type") == "audio"), None)
    if v is None:
        raise RuntimeError(f"Không tìm thấy luồng video trong {path}")
    fps_raw = v.get("avg_frame_rate") or v.get("r_frame_rate") or "30/1"
    num, _, den = fps_raw.partition("/")
    fps = float(num) / max(1.0, float(den or 1)) if num else 30.0
    fps = min(60.0, max(12.0, round(fps, 3)))
    dur = float(info.get("format", {}).get("duration") or v.get("duration") or 0.0)
    return {
        "width": int(v["width"]),
        "height": int(v["height"]),
        "fps": fps,
        "duration": round(max(0.05, dur), 4),
        "has_audio": a is not None,
    }


def fetch_video(
    url: str,
    out_mp4: Path,
    *,
    start: float | None = None,
    duration: float | None = None,
    max_height: int = 1080,
    progress_hook=None,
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
        if progress_hook:
            # Studio permits only native HTTP downloads. External downloaders
            # would bypass the isolated fetch job's socket policy.
            opts.update(progress_hooks=[progress_hook], noplaylist=True, proxy="",
                        js_runtimes={}, cachedir=False, fixup="never",
                        format="bestvideo[protocol^=http][height<=%s]+bestaudio[protocol^=http]/"
                               "best[protocol^=http]" % max_height)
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
            *seek_args, "-protocol_whitelist", "file,pipe", "-i", str(dl_file), *trim_args,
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
