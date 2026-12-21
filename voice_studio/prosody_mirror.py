"""Compare speech with the speaker's own prompt. Never edit text or pitch."""
from __future__ import annotations

import hashlib
from pathlib import Path
from types import SimpleNamespace

import numpy as np
from scipy.signal import resample_poly
import soundfile as sf

from .duration_planner import count_units
from .enroll import select_prompt_for_chunk
from .library.voices import profiles, public, sample_files


def _pitches(voiced):
    # FFT autocorrelation, normalized for the amount of overlap at each lag.
    centered = voiced - voiced.mean(axis=1, keepdims=True)
    spectrum = np.fft.rfft(centered, n=640)
    ac = np.fft.irfft(abs(spectrum) ** 2)[:, :136]
    ac /= np.maximum(ac[:, :1], 1e-10) * (1 - np.arange(136) / 320)
    peaks = (ac[:, 1:-1] > ac[:, :-2]) & (ac[:, 1:-1] >= ac[:, 2:])
    scores = np.where(peaks, ac[:, 1:-1], 0)[:, 15:]
    # Prefer the first strong peak over its integer multiples.
    strong = scores >= np.maximum(.55, .92 * scores.max(axis=1, keepdims=True))
    return 8000 / (16 + np.argmax(strong[strong.any(axis=1)], axis=1))


def measure(samples, sr, text):
    """Mean F0 and robust spread from voiced 40 ms frames, 10 ms hop."""
    if samples.ndim > 1:
        samples = samples[:, np.argmax(np.mean(samples ** 2, axis=0))]
    y = resample_poly(samples, 8000, sr)
    if len(y) < 320:
        return None
    frames = np.lib.stride_tricks.sliding_window_view(y, 320)[::80]
    power = np.einsum("ij,ij->i", frames, frames) / 320
    voiced = np.flatnonzero(power > max(1e-8, power.max() * .001))
    if not len(voiced):
        return None
    hz = np.concatenate([_pitches(frames[voiced[i:i+512]]) for i in range(0, len(voiced), 512)])
    if not len(hz):
        return None
    low, high = np.percentile(hz, [5, 95])
    return dict(f0_mean_hz=round(float(hz.mean()), 1),
                f0_range_st=round(float(12 * np.log2(high / low)), 2),
                energy_db=round(float(10 * np.log10(power[voiced].mean())), 1),
                syl_per_sec=round(count_units(text)[0] * sr / len(samples), 2))


def baseline(data, voice_id, engine):
    profile = next(profiles(data, voice_id), None) if voice_id else None
    if not profile or not getattr(profile, "prompt_text", None):
        return None, []
    sample = next((path for _, path, kind, _ in sample_files(data, profile) if kind == "prompt"), None)
    if not sample:
        return None, []
    styles = []
    for name in ("calm", "energetic", "question"):
        slot, wav, _ = select_prompt_for_chunk(profile, SimpleNamespace(prompt_style=name))
        if slot == name and Path(wav).resolve().is_relative_to(data / "voices"):
            styles.append(name)
    # The native VieNeu path bypasses the prompt bank.
    if engine == "vieneu" and profile.extra.get("vieneu_preset"):
        styles = []
    return measure(*sf.read(sample, dtype="float32"), profile.prompt_text), styles


def recommend(ref, current, text, styles):
    if not ref or not current:
        return "Thiếu mẫu có lời hoặc không đo được cao độ", None
    pitch = current["f0_mean_hz"] / ref["f0_mean_hz"]
    delta = current["energy_db"] - ref["energy_db"]
    if ref["syl_per_sec"] and current["syl_per_sec"] > ref["syl_per_sec"] * 1.18:
        label, style = "Chậm lại", "calm"
    elif delta > 4 or pitch > 1.22:
        label, style = "Dịu lại", "calm"
    elif delta < -4 or pitch < .82 or ref["f0_range_st"] - current["f0_range_st"] > 3:
        label = "Nhấn rõ hơn"
        style = "question" if text.rstrip().endswith("?") and "question" in styles else "energetic"
    else:
        return "Gần với mẫu thường", None
    if style not in styles:
        return label + " · thiếu mẫu phù hợp", None
    return label, style


def spans(doc, item, duration):
    lines = doc.get("chunk_spans") or [
        dict(raw_text=cue["script"], start_sec=cue["actual"][0], end_sec=cue["actual"][1])
        for cue in doc.get("cue_timings", [])
    ]
    if not lines and item.get("text") and len(item.get("chunks") or []) <= 1:
        lines = [dict(raw_text=item["text"], start_sec=0, end_sec=duration)]
    for i, line in enumerate(lines):
        text = public(line.get("raw_text"))
        voice_id = public(line.get("voice_id")) or item["voice_id"]
        start, end = line["start_sec"], line["end_sec"]
        if text and 0 <= start < end <= duration + .01:
            yield i, text, voice_id, start, end, line.get("normalized_text") or text


def suggestions(data, doc, item, wav, only=None):
    refs = {}
    with sf.SoundFile(wav) as f:
        sr = f.samplerate
        for i, text, voice_id, start, end, normalized in spans(doc, item, len(f) / sr):
            if only is not None and only != i:
                continue
            if voice_id not in refs:
                refs[voice_id] = baseline(data, voice_id, item["engine"])
            ref, styles = refs[voice_id]
            f.seek(round(start * sr))
            audio = f.read(round(end * sr) - f.tell(), dtype="float32", always_2d=True)
            current = measure(audio, sr, normalized) if ref else None
            label, style = recommend(ref, current, text, styles)
            fingerprint = hashlib.sha256((str(voice_id) + "\0" + text).encode())
            fingerprint.update(audio.tobytes())
            row = dict(index=i, text=text, voice_id=voice_id, reference=ref, current=current,
                       reason=label, style=style, version=fingerprint.hexdigest())
            yield row, audio, sr
