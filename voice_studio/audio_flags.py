"""Read-only listening cues on the original take's time axis."""
from __future__ import annotations

import numpy as np


def _runs(mask: np.ndarray):
    """Yield half-open runs of True, including runs touching either edge."""
    edges = np.flatnonzero(np.diff(mask, prepend=False, append=False))
    return zip(edges[::2], edges[1::2])


def detect_flags(samples: np.ndarray, sr: int) -> list[dict]:
    """Inspect normalized mono or (frames, channels) float audio, without modifying it."""
    if sr <= 0:
        raise ValueError("Tần số lấy mẫu phải dương")
    y = np.asarray(samples, dtype=np.float64)
    if not y.size:
        return []
    if y.ndim == 1:
        y = y[:, None]
    flags = []

    def flag(code, start, end, detail):
        flags.append(dict(code=code, start_sec=int(start) / sr, end_sec=int(end) / sr, detail=detail))

    invalid = ~np.isfinite(y)
    if invalid.any():
        for a, b in _runs(invalid.any(axis=1)):
            flag("invalid_samples", a, b, "Có mẫu NaN hoặc vô cực")
        y = np.where(invalid, 0.0, y)

    # Consecutive peaks must share a channel. Count simultaneous stereo peaks once.
    peaks = np.abs(y) >= 10 ** (-0.1 / 20)
    for a, b in _runs((peaks[:-1] & peaks[1:]).any(axis=1)):
        flag("clipping", a, b + 1, f"{b + 1 - a} mẫu liên tiếp từ −0,1 dBFS")

    hop = max(1, sr // 100)
    frames = y[:len(y) // hop * hop].reshape(-1, hop, y.shape[1])
    rms = np.sqrt(np.mean(frames ** 2, axis=1)).max(axis=1)
    if rms.size and rms.max() > 0:
        db = 20 * np.log10(np.maximum(1e-8, rms / rms.max()))
        active = np.flatnonzero(db >= -36)
        # Match the research protocol: only the first gap of at least 100 ms.
        for n, i in enumerate(np.flatnonzero(np.diff(active) >= 11)):
            start, end = active[i] + 1, active[i + 1]
            gap_ms = (end - start) * 10
            if n == 0 and start <= 20:
                level = float(db[:start].max())
                if level <= -10:
                    flag("detached_onset", active[0] * hop, start * hop,
                         f"Cụm đầu {level:.1f} dB so với đỉnh RMS, sau đó nghỉ {gap_ms} ms")
            if gap_ms > 900:
                flag("long_internal_silence", start * hop, end * hop, f"Nghỉ giữa lời {gap_ms} ms")

    return sorted(flags, key=lambda item: item["start_sec"])
