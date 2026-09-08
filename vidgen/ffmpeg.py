"""Thin wrappers around the ffmpeg / ffprobe binaries."""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path


class FFmpegError(RuntimeError):
    pass


def ffmpeg_bin() -> str:
    return shutil.which("ffmpeg") or "ffmpeg"


def ffprobe_bin() -> str:
    return shutil.which("ffprobe") or "ffprobe"


def have_ffmpeg() -> bool:
    return shutil.which("ffmpeg") is not None and shutil.which("ffprobe") is not None


def run(args: list[str], *, stdin: bytes | None = None, timeout: int | None = None) -> subprocess.CompletedProcess:
    """Run ffmpeg with the given args (without the leading 'ffmpeg'). Raises FFmpegError with the log tail."""
    cmd = [ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y", *args]
    proc = subprocess.run(cmd, input=stdin, capture_output=True, timeout=timeout)
    if proc.returncode != 0:
        tail = proc.stderr.decode("utf-8", "replace").strip().splitlines()[-12:]
        raise FFmpegError("ffmpeg failed: " + " ".join(cmd) + "\n" + "\n".join(tail))
    return proc


def probe_duration(path: str | Path) -> float:
    cmd = [ffprobe_bin(), "-v", "error", "-show_entries", "format=duration",
           "-of", "default=noprint_wrappers=1:nokey=1", str(path)]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise FFmpegError(f"ffprobe failed for {path}: {proc.stderr.strip()}")
    try:
        return float(proc.stdout.strip())
    except ValueError as exc:
        raise FFmpegError(f"ffprobe returned no duration for {path}") from exc


def probe_video_size(path: str | Path) -> tuple[int, int]:
    cmd = [ffprobe_bin(), "-v", "error", "-select_streams", "v:0", "-show_entries",
           "stream=width,height", "-of", "csv=p=0", str(path)]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise FFmpegError(f"ffprobe failed for {path}: {proc.stderr.strip()}")
    w, h = proc.stdout.strip().split(",")[:2]
    return int(w), int(h)
