"""Pitch and silence measurements with a 10 ms hop."""
from dataclasses import dataclass

import librosa
import numpy as np


@dataclass
class ProsodyStats:
    f0_median_hz: float
    f0_range_st: float
    final_fall_st: float
    syl_per_sec: float
    pause_ratio: float
    lead_silence_s: float
    tail_silence_s: float


def _activity(y, sr):
    hop = max(1, round(sr * .01))
    frames = np.pad(y, (0, -len(y) % hop)).reshape(-1, hop)
    peak = np.max(np.abs(frames), axis=1)
    return peak > peak.max(initial=0) * .01


def prosody_stats(samples, sr, *, syllables):
    y = np.asarray(samples, dtype=np.float32)
    if y.ndim > 1:
        y = y.mean(axis=1)
    mask = _activity(y, sr)
    indices = np.flatnonzero(mask)
    duration = len(y) / sr
    if not indices.size:
        return ProsodyStats(0, 0, 0, 0, 0, duration, 0)
    start, end = indices[0], indices[-1] + 1
    # Downsample for pYIN. 16 kHz comfortably covers F0 through 500 Hz.
    if sr != 16000:
        y = librosa.resample(y, orig_sr=sr, target_sr=16000)
    f0, voiced, _ = librosa.pyin(y, fmin=60, fmax=500, sr=16000, hop_length=160, frame_length=1024)
    pitches = f0[voiced & np.isfinite(f0)]
    tail = f0[int(len(f0) * .70):]
    tail = tail[np.isfinite(tail)]
    median = spread = fall = 0.
    if pitches.size:
        median = float(np.median(pitches))
        lo, hi = np.percentile(pitches, (5, 95))
        spread = float(12*np.log2(hi / lo))
    if tail.size:
        fall = float(12*np.log2(np.median(tail[:30]) / np.median(tail[-30:])))
    return ProsodyStats(median, spread, fall, syllables / duration,
                        float(np.sum(~mask[start:end]) / len(mask)),
                        float(start * .01), max(0., float(duration - end * .01)))


def inter_sentence_pauses(wav, sr, spans):
    bounds = []
    for a, b in spans:
        y = wav[round(a*sr):round(b*sr)]
        active = np.flatnonzero(_activity(y, sr))
        if active.size:
            bounds.append((a + active[0]*.01, min(b, a + (active[-1]+1)*.01)))
    return [max(0., float(nxt[0] - prev[1])) for prev, nxt in zip(bounds, bounds[1:])]
