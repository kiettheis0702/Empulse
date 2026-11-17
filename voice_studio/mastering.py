"""Stage 4: Natural Room-Tone Breath Assembly & 48 kHz Broadcast Mastering."""
from __future__ import annotations

import subprocess
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import soundfile as sf

from .config import TEMP_DIR
from .engines.base import ChunkSynthResult
from .enroll import VoiceProfile, find_ffmpeg


@dataclass
class ChunkSpanTiming:
    chunk_index: int
    scene_id: str | None
    raw_text: str
    normalized_text: str
    start_sec: float
    end_sec: float
    pause_after_sec: float


@dataclass
class AssembledAudio:
    wav_path: Path
    mp3_path: Path | None
    sample_rate: int
    duration_sec: float
    peak: float
    clipped_samples: int
    mastered: bool
    chunk_spans: list[ChunkSpanTiming]


def _make_room_pause(room_template: np.ndarray, length_samples: int, rng: np.random.Generator) -> np.ndarray:
    """Synthesize a seamless natural pause from the speaker's quiet room-tone floor."""
    if length_samples <= 0:
        return np.zeros(0, dtype=np.float32)
    if len(room_template) < 64:
        return np.zeros(length_samples, dtype=np.float32)

    out = np.empty(length_samples, dtype=np.float32)
    filled = 0
    tpl_len = len(room_template)
    while filled < length_samples:
        offset = int(rng.integers(0, max(1, tpl_len // 2)))
        piece = room_template[offset:]
        take_n = min(len(piece), length_samples - filled)
        out[filled:filled + take_n] = piece[:take_n]
        filled += take_n

    # Smooth micro-envelope at edges so room-tone never clicks
    fade = min(240, length_samples // 4)
    if fade > 1:
        out[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        out[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    return out * 0.45


def master_wav_broadcast(
    raw_wav: Path,
    out_wav: Path,
    *,
    sample_rate: int = 48000,
    expected_samples: int | None = None,
) -> None:
    """Apply transparent studio voice EQ + opto compression + -16 LUFS loudness normalization."""
    ffmpeg = find_ffmpeg()
    af_chain = (
        "highpass=f=65,"
        "equalizer=f=175:t=q:w=1.2:g=1.2,"
        "equalizer=f=3600:t=q:w=1.4:g=0.9,"
        "highshelf=f=10500:g=-1.2,"
        "acompressor=threshold=-19dB:ratio=1.9:attack=12:release=160,"
        "loudnorm=I=-16:TP=-1.5:LRA=10,"
        f"aresample={sample_rate}"
    )
    tmp_master = TEMP_DIR / f"master_{out_wav.stem}.wav"
    cmd = [
        ffmpeg,
        "-v", "error",
        "-y",
        "-i", str(raw_wav),
        "-af", af_chain,
        "-ac", "1",
        "-ar", str(sample_rate),
        "-c:a", "pcm_s24le",
        str(tmp_master),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0 or not tmp_master.exists():
        raise RuntimeError(f"FFmpeg mastering thất bại: {proc.stderr[:300]}")

    try:
        samples, sr = sf.read(str(tmp_master), dtype="float32")
        if samples.ndim > 1:
            samples = samples.mean(axis=1)
        # Lock exact sample count so chunk & word timestamps stay 100% sample-accurate
        if expected_samples is not None:
            if len(samples) > expected_samples:
                samples = samples[:expected_samples]
            elif len(samples) < expected_samples:
                samples = np.pad(samples, (0, expected_samples - len(samples)))
        peak = float(np.max(np.abs(samples))) if len(samples) else 0.0
        if peak > 0.96:
            samples = samples * (0.95 / peak)
        sf.write(str(out_wav), samples, sr, subtype="PCM_24")
    finally:
        tmp_master.unlink(missing_ok=True)


def export_mp3_192k(wav_path: Path, mp3_path: Path) -> None:
    ffmpeg = find_ffmpeg()
    cmd = [
        ffmpeg,
        "-v", "error",
        "-y",
        "-i", str(wav_path),
        "-ac", "1",
        "-ar", "48000",
        "-c:a", "libmp3lame",
        "-b:a", "192k",
        str(mp3_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg xuất MP3 thất bại: {proc.stderr[:300]}")


def assemble_and_master(
    chunk_results: list[ChunkSynthResult],
    profile: VoiceProfile,
    out_wav: Path,
    *,
    pause_scale: float = 1.0,
    master_audio: bool = True,
    also_mp3: bool = True,
) -> AssembledAudio:
    """Stitch chunk takes with natural room-tone pauses, master to 48kHz/24-bit, and track exact spans."""
    sr = 48000
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    room_tpl = np.zeros(sr, dtype=np.float32)
    if profile.room_tone_wav and Path(profile.room_tone_wav).exists():
        try:
            rt, rt_sr = sf.read(profile.room_tone_wav, dtype="float32")
            if rt.ndim > 1:
                rt = rt.mean(axis=1)
            if rt_sr == sr:
                room_tpl = rt.astype(np.float32)
        except Exception:
            pass

    rng = np.random.default_rng(2026)
    pieces: list[np.ndarray] = []
    spans: list[ChunkSpanTiming] = []
    cursor_samples = 0

    # Gentle 60ms lead-in room breath
    lead_in = _make_room_pause(room_tpl, int(0.06 * sr), rng)
    pieces.append(lead_in)
    cursor_samples += len(lead_in)

    for idx, item in enumerate(chunk_results):
        seg = item.selected.samples
        if item.selected.sample_rate != sr:
            import librosa

            seg = librosa.resample(seg, orig_sr=item.selected.sample_rate, target_sr=sr, res_type="soxr_vhq")
        seg = seg.astype(np.float32)

        start_s = cursor_samples / sr
        pieces.append(seg)
        cursor_samples += len(seg)
        end_s = cursor_samples / sr

        is_last = idx == len(chunk_results) - 1
        pause_sec = 0.14 if is_last else max(0.08, float(item.pause_after) * float(pause_scale))
        pause_samples = int(round(pause_sec * sr))
        pieces.append(_make_room_pause(room_tpl, pause_samples, rng))
        cursor_samples += pause_samples

        spans.append(
            ChunkSpanTiming(
                chunk_index=item.chunk_index,
                scene_id=item.scene_id,
                raw_text=item.raw_text,
                normalized_text=item.normalized_text,
                start_sec=round(start_s, 3),
                end_sec=round(end_s, 3),
                pause_after_sec=round(pause_sec, 3),
            )
        )

    full = np.concatenate(pieces) if pieces else np.zeros(int(0.5 * sr), dtype=np.float32)
    peak_raw = float(np.max(np.abs(full))) if len(full) else 0.0
    if peak_raw > 1e-6:
        gain = min(0.92 / peak_raw, 2.2)
        full = full * gain

    raw_out = TEMP_DIR / f"raw_assembled_{out_wav.stem}.wav"
    sf.write(str(raw_out), full, sr, subtype="PCM_24")

    try:
        if master_audio and len(chunk_results) > 0:
            master_wav_broadcast(raw_out, out_wav, sample_rate=sr, expected_samples=len(full))
        else:
            sf.write(str(out_wav), full, sr, subtype="PCM_24")
    finally:
        raw_out.unlink(missing_ok=True)

    final_samples, final_sr = sf.read(str(out_wav), dtype="float32")
    final_peak = float(np.max(np.abs(final_samples))) if len(final_samples) else 0.0
    clipped = int(np.sum(np.abs(final_samples) >= 0.998))

    mp3_path: Path | None = None
    if also_mp3:
        mp3_path = out_wav.with_suffix(".mp3")
        export_mp3_192k(out_wav, mp3_path)

    return AssembledAudio(
        wav_path=out_wav,
        mp3_path=mp3_path,
        sample_rate=final_sr,
        duration_sec=round(len(final_samples) / final_sr, 3),
        peak=round(final_peak, 4),
        clipped_samples=clipped,
        mastered=master_audio,
        chunk_spans=spans,
    )
