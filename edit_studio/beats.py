"""Audio onset / beat detection and visual-fatigue gap analysis using FFmpeg + NumPy."""
from __future__ import annotations

import shutil
import subprocess
from dataclasses import dataclass
from pathlib import Path

import numpy as np


@dataclass(frozen=True)
class BeatPeak:
    time: float
    strength: float


def _ffmpeg_bin() -> str:
    return shutil.which("ffmpeg") or "ffmpeg"


def decode_mono_pcm(media_path: Path, sample_rate: int = 16000) -> np.ndarray:
    """Decode any media file's audio stream into a float32 mono numpy array in [-1, 1]."""
    proc = subprocess.run(
        [
            _ffmpeg_bin(), "-hide_banner", "-v", "error", "-i", str(media_path),
            "-vn", "-ac", "1", "-ar", str(sample_rate), "-f", "s16le", "-",
        ],
        capture_output=True, check=False,
    )
    if proc.returncode != 0 or not proc.stdout:
        return np.zeros(0, dtype=np.float32)
    pcm = np.frombuffer(proc.stdout, dtype=np.int16).astype(np.float32) / 32768.0
    return pcm


def detect_audio_beats(media_path: Path, *, min_gap: float = 0.36, sensitivity: float = 1.45,
                       max_beats: int = 120) -> list[BeatPeak]:
    """Detect musical beats / speech transient peaks via positive RMS onset flux."""
    sr = 16000
    samples = decode_mono_pcm(media_path, sample_rate=sr)
    if samples.size < sr // 4:
        return []
    hop = 320  # 20ms hop
    n_frames = samples.size // hop
    if n_frames < 5:
        return []
    framed = samples[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(framed * framed, axis=1) + 1e-9)
    # Positive first-order energy difference (onset envelope)
    flux = np.maximum(0.0, np.diff(rms, prepend=rms[0]))
    if float(np.max(flux)) <= 1e-6:
        return []
    # Adaptive local threshold using 1.2s moving average (60 hops)
    win = min(61, max(5, (n_frames // 4) | 1))
    kernel = np.ones(win, dtype=np.float32) / float(win)
    local_mean = np.convolve(flux, kernel, mode="same")
    thresh = local_mean * sensitivity + 0.08 * float(np.max(flux))

    min_hop_gap = max(1, int(round(min_gap / (hop / sr))))
    peaks: list[BeatPeak] = []
    last_idx = -min_hop_gap
    max_flux = float(np.max(flux)) or 1.0
    for i in range(1, n_frames - 1):
        if flux[i] > thresh[i] and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]:
            if i - last_idx >= min_hop_gap:
                peaks.append(BeatPeak(time=round(i * hop / sr, 3), strength=round(float(flux[i] / max_flux), 3)))
                last_idx = i
            elif peaks and flux[i] / max_flux > peaks[-1].strength:
                peaks[-1] = BeatPeak(time=round(i * hop / sr, 3), strength=round(float(flux[i] / max_flux), 3))
                last_idx = i
    if len(peaks) > max_beats:
        stride = max(1, len(peaks) // max_beats)
        peaks = peaks[::stride]
    return peaks


def find_visual_fatigue_windows(total_duration: float, visual_events: list[float], *,
                                max_static_seconds: float = 4.0, broll_len: float = 2.4) -> list[tuple[float, float]]:
    """Identify timeline stretches longer than `max_static_seconds` without a cut or B-roll,
    returning suggested `(start, end)` B-roll cutaway windows."""
    if total_duration <= max_static_seconds:
        return []
    anchors = sorted({0.0, *[round(max(0.0, min(total_duration, t)), 3) for t in visual_events], round(total_duration, 3)})
    windows: list[tuple[float, float]] = []
    for a, b in zip(anchors, anchors[1:]):
        span = b - a
        if span > max_static_seconds:
            cursor = a + max_static_seconds * 0.62
            while cursor + 1.2 < b:
                w_end = min(b - 0.35, cursor + broll_len)
                if w_end - cursor >= 1.2:
                    windows.append((round(cursor, 2), round(w_end, 2)))
                cursor = round(w_end + max_static_seconds * 0.7, 2)
    return windows
