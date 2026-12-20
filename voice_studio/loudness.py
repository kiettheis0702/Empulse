"""Integrated BS.1770 loudness for non-destructive auditioning."""
from __future__ import annotations

import re
import subprocess
from functools import lru_cache
from pathlib import Path

from .enroll import find_ffmpeg


def measure(asset_id: str, path: Path) -> tuple[float, float]:
    """Return integrated LUFS and decoded seconds. Never cache failed measurements."""
    return _measure(asset_id, path, path.stat().st_mtime_ns)


@lru_cache(maxsize=512)
def _measure(asset_id: str, path: Path, mtime_ns: int) -> tuple[float, float]:
    # Suppress per-frame logs. The final summary uses both absolute and relative gates.
    result = subprocess.run(
        [find_ffmpeg(), "-nostdin", "-hide_banner", "-nostats", "-progress", "pipe:1",
         "-protocol_whitelist", "file", "-f", path.suffix[1:].lower(), "-i", str(path),
         "-map", "0:a:0", "-af", "ebur128=framelog=verbose", "-f", "null", "-"],
        capture_output=True, timeout=90, check=True,
    )
    value = re.findall(rb"\bI:\s*(-?\d+(?:\.\d+)?) LUFS", result.stderr)
    elapsed = re.findall(rb"out_time_us=(\d+)", result.stdout)
    if not value or float(value[-1]) <= -70 or not elapsed or not int(elapsed[-1]):
        raise ValueError("Bản đọc quá ngắn hoặc quá nhỏ để đo độ lớn.")
    return float(value[-1]), int(elapsed[-1]) / 1_000_000
