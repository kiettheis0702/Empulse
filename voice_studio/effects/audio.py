"""Frame-preserving float processing. Playback copies never replace delivered audio."""
from __future__ import annotations

import re
import subprocess

import numpy as np
from scipy.signal import fftconvolve, resample_poly
import soundfile as sf

from ..audio_flags import detect_flags
from ..enroll import find_ffmpeg


def ffmpeg(x, sr, filters, *, meter=False):
    result = subprocess.run([
        find_ffmpeg(), "-nostdin", "-hide_banner", "-loglevel", "info" if meter else "error",
        "-filter_threads", "1", "-f", "f32le", "-ar", str(sr), "-ac", str(x.shape[1]),
        "-i", "pipe:0", "-af", filters, "-f", "null" if meter else "f32le", "pipe:1",
    ], input=x.astype("<f4", copy=False).tobytes(), capture_output=True, check=True)
    if meter:
        value = float(re.findall(rb"I:\s*(-?[\d.]+) LUFS", result.stderr)[-1])
        if value <= -70:
            raise ValueError("Bản đọc quá nhỏ để cân độ lớn.")
        return value
    return np.frombuffer(result.stdout, dtype="<f4").reshape(-1, x.shape[1])


def lufs(x, sr):
    # A 400 ms integration window is required even for a single short word.
    if len(x) < sr * .4:
        x = np.pad(x, ((0, sr - len(x)), (0, 0)))
    return ffmpeg(x, sr, "ebur128=framelog=verbose", meter=True)


def amplify(x, db):
    return x * (10 ** (db / 20))


def process(x, sr, step):
    kind, p = step["type"], step["params"]
    if kind == "gain":
        return amplify(x, p["db"])
    if kind == "loudness_normalize":
        return amplify(x, p["lufs"] - lufs(x, sr))
    if kind == "reverb":
        # A short, deterministic diffuse room response with 18 ms pre-delay.
        t = np.arange(round(.38 * sr)) / sr
        ir = np.random.default_rng(17).normal(size=len(t)) * np.exp(-17 * t)
        ir[t < .018] = 0
        wet = fftconvolve(x, (ir / np.linalg.norm(ir))[:, None], axes=0)[:len(x)]
        return x + wet * (p["mix"] / 100)
    if kind == "eq":
        filters = f"equalizer=f={min(sr * .47, p['hz'])}:t=q:w=1:g={p['db']}"
    elif kind == "compressor":
        filters = f"acompressor=threshold={10 ** (p['threshold'] / 20)}:ratio={p['ratio']}"
    elif kind == "deesser":
        filters = f"deesser=i={p['amount'] / 100}:m=0.6"
    elif kind == "limiter":
        filters = f"alimiter=limit={10 ** (p['db'] / 20)}:level=false:latency=true"
    elif kind == "denoise":
        # afftdn has two 12.5 ms frames of latency. Flush and remove them.
        delay = 2 * (sr // 80)
        padded = np.pad(x, ((0, delay + sr // 20), (0, 0)))
        return ffmpeg(padded, sr, f"afftdn=nr={p['db']}")[delay:delay + len(x)]
    else:
        raise ValueError("Hiệu ứng không hỗ trợ.")
    return ffmpeg(x, sr, filters)[:len(x)]


def match(folder, a, sr_a, b, sr_b):
    levels = [lufs(a, sr_a), lufs(b, sr_b)]
    target = min(levels)
    measured = []
    for name, x, sr, level in zip(("a", "b"), (a, b), (sr_a, sr_b), levels):
        path = folder / f"listen-{name}.wav"
        sf.write(path, amplify(x, target - level), sr, subtype="PCM_24")
        measured.append(lufs(*sf.read(path, always_2d=True, dtype="float32")))
    if abs(measured[0] - measured[1]) > .5:
        raise ValueError("Không cân được độ lớn của hai bản.")
    return measured


def inspect(y, sr, music=None):
    flags = detect_flags(y, sr)
    # W5 reports sustained clipping. Also warn on a solitary full-scale peak.
    if not any(flag["code"] == "clipping" for flag in flags):
        peaks = np.flatnonzero((np.abs(y) >= 1 - 2**-23).any(axis=1))
        if peaks.size:
            start = int(peaks[0])
            flags.append(dict(code="clipping", start_sec=start / sr, end_sec=(start+1) / sr,
                              detail=f"{len(peaks)} đỉnh đơn chạm 0 dBFS"))
    gap = None
    if music is not None:
        bed, rate = music
        if rate != sr:
            bed = resample_poly(bed, sr, rate, axis=0)
        n = min(len(y), len(bed))
        hop = max(1, sr // 50)
        def power(track):
            return np.sum(track[:n // hop * hop] ** 2, axis=1).reshape(-1, hop).mean(axis=1)
        voice_power, music_power = power(y), power(bed)
        active = voice_power > max(1e-8, voice_power.max(initial=0) * .001)
        if active.any() and music_power[active].mean() > 0:
            gap = round(float(10 * np.log10(voice_power[active].mean() / music_power[active].mean())), 1)
            if gap < 6:
                flags.append(dict(code="music_high", start_sec=0, end_sec=n / sr,
                                  detail="Nhạc cách giọng dưới 6 dB trong đoạn có lời."))
    return dict(needs_review=bool(flags), mismatches=[], audio_flags=flags, voice_over_music_db=gap)
