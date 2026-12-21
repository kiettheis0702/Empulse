"""Zero-Friction Voice Enrollment ("Input Any Audio/Video -> Ready-to-Clone Voice Profile").

Accepts any audio or video file (.wav, .mp3, .m4a, .flac, .ogg, .mp4, .mkv, .mov, .webm):
1. Extracts uncompressed 48 kHz mono/stereo audio via FFmpeg.
2. Isolates vocals via GPU HDemucs: video containers (TikTok/Reels usually carry BGM) are always
   separated; audio files are probed first and only separated when BGM/noise exceeds the threshold.
3. Applies 65 Hz rumble high-pass filter, extracts natural room-tone floor, and segments speech
   utterances to automatically pick:
   - `prompt_48k.wav` (6–11s clean utterance with verbatim transcript for Continuation/VieNeu)
   - `reference_48k.wav` (8–16s clean speech bank for VoxCPM2 speaker timbre encoder)
4. Transcript rules (VoxCPM2 continuation needs prompt_text to match prompt audio word-for-word):
   - A manual transcript is used only when the prompt IS the whole (single, <=15.5s) source file.
     For longer/multi-file sources the prompt is an auto-cut segment, so the manual text is ignored
     and the segment is transcribed by local `whisper-large-v3-turbo` instead.
   - Whisper transcribes the top-3 candidate segments; the first one whose transcript has no digits/
     symbols wins (spelled-out numbers can't be mis-expanded). If all have digits the profile is
     flagged `extra.prompt_text_review = true`.
5. Saves a reusable `VoiceProfile` under `D:\\AI\\VoiceStudio\\voices\\<voice_id>\\`.
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import subprocess
import tempfile
import time
import unicodedata
from contextlib import nullcontext
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Literal

import librosa
import numpy as np
import scipy.signal as spsig
import soundfile as sf

from voicecard.studio_voices import studio_shortcut

from .config import (
    EXISTING_EMPIRE_REF_TXT,
    EXISTING_EMPIRE_REF_WAV,
    TEMP_DIR,
    VOICES_DIR,
    check_hardware,
    release_gpu_memory,
    resolve_whisper_path,
)
from .normalizer import VietnameseTextNormalizer
from .runtime.errors import checkpoint

VIDEO_EXTS = {".mp4", ".mkv", ".mov", ".webm", ".avi", ".ts"}


def find_ffmpeg() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    winget_glob = list(
        Path.home().glob(
            "AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg*/ffmpeg-*/bin/ffmpeg.exe"
        )
    )
    if winget_glob:
        return str(winget_glob[0])
    raise FileNotFoundError("Không tìm thấy ffmpeg. Hãy cài đặt FFmpeg hoặc thêm vào PATH.")


def slugify_voice_id(name: str) -> str:
    s = unicodedata.normalize("NFKD", name.strip().lower())
    s = s.replace("đ", "d").replace("Đ", "d")
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = re.sub(r"[^a-z0-9_-]+", "-", s).strip("-")
    return s or f"voice-{int(time.time())}"


@dataclass
class VoiceProfile:
    voice_id: str
    display_name: str
    gender: str
    accent: str
    source_file: str
    created_at: str
    sample_rate: int
    prompt_wav: str
    prompt_duration_sec: float
    prompt_text: str
    raw_transcript: str
    reference_wav: str
    reference_duration_sec: float
    room_tone_wav: str
    vocal_separated: bool
    bgm_ratio: float
    snr_db: float
    lora_path: str | None = None
    notes: str = ""
    extra: dict = field(default_factory=dict)

    @property
    def dir(self) -> Path:
        return VOICES_DIR / self.voice_id

    def save(self, *, exclusive: bool = False) -> Path:
        self.dir.mkdir(parents=True, exist_ok=True)
        out = self.dir / "profile.json"
        content = json.dumps(asdict(self), ensure_ascii=False, indent=2)
        if exclusive:
            # A job publishes a complete profile exactly once; never replace a concurrent writer.
            with tempfile.TemporaryDirectory(dir=self.dir) as stage:
                temp = Path(stage) / "profile.tmp"
                temp.write_text(content, encoding="utf-8")
                out.hardlink_to(temp)
        else:
            out.write_text(content, encoding="utf-8")
        return out

    @classmethod
    def load(cls, voice_id_or_path: str | Path) -> "VoiceProfile":
        p = Path(voice_id_or_path)
        if p.is_file() and p.name == "profile.json":
            data = json.loads(p.read_text(encoding="utf-8"))
            return cls(**data)
        if p.is_dir() and (p / "profile.json").exists():
            data = json.loads((p / "profile.json").read_text(encoding="utf-8"))
            return cls(**data)
        vid = studio_shortcut(voice_id_or_path, VOICES_DIR) or slugify_voice_id(str(voice_id_or_path))
        candidate = VOICES_DIR / vid / "profile.json"
        if candidate.exists():
            data = json.loads(candidate.read_text(encoding="utf-8"))
            return cls(**data)
        raise FileNotFoundError(f"Không tìm thấy hồ sơ giọng '{voice_id_or_path}' trong {VOICES_DIR}")


def list_voice_profiles() -> list[VoiceProfile]:
    ensure_default_profiles()
    profiles: list[VoiceProfile] = []
    if not VOICES_DIR.exists():
        return profiles
    for sub in sorted(VOICES_DIR.iterdir()):
        meta = sub / "profile.json"
        if sub.is_dir() and meta.exists():
            try:
                profiles.append(VoiceProfile.load(meta))
            except Exception:
                continue
    return profiles


def _extract_audio_44k_stereo(src: Path, dst_wav: Path) -> None:
    """Decode any audio/video container to 44.1 kHz stereo float WAV (for HDemucs compatibility)."""
    ffmpeg = find_ffmpeg()
    dst_wav.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        ffmpeg,
        "-v", "error",
        "-y",
        "-i", str(src),
        "-vn",
        "-ac", "2",
        "-ar", "44100",
        "-c:a", "pcm_f32le",
        str(dst_wav),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0 or not dst_wav.exists():
        raise RuntimeError(f"FFmpeg không đọc được file '{src}': {proc.stderr[:300]}")


def _separate_vocals_hdemucs(
    stereo_44k_wav: Path,
    mode: Literal["auto", "always", "never"] = "auto",
) -> tuple[np.ndarray, int, bool, float]:
    """Run GPU HDemucs vocal separation if needed. Returns (mono_samples, sr, separated_used, bgm_ratio)."""
    samples, sr = sf.read(str(stereo_44k_wav), dtype="float32", always_2d=True)
    mono_orig = samples.mean(axis=1).astype(np.float32)

    if mode == "never":
        return mono_orig, sr, False, 0.0

    check_hardware(min_free_ram_gib=3.5)
    import torch
    import torchaudio

    device = "cuda" if torch.cuda.is_available() else "cpu"
    bundle = torchaudio.pipelines.HDEMUCS_HIGH_MUSDB_PLUS
    model = bundle.get_model().to(device).eval()

    try:
        # Probe first up to 12 seconds when mode == "auto" to see if background music/noise exists
        if mode == "auto" and len(mono_orig) > int(14 * sr):
            probe_len = min(len(samples), int(12 * sr))
            probe_mix = torch.from_numpy(samples[:probe_len].T)
            p_mono = probe_mix.mean(0)
            p_mean, p_std = p_mono.mean(), p_mono.std().clamp_min(1e-6)
            norm_p = (probe_mix - p_mean) / p_std
            vocal_idx = model.sources.index("vocals")
            with torch.inference_mode():
                sep_p = model(norm_p.unsqueeze(0).to(device))[0, vocal_idx].cpu()
            voc_p = (sep_p * p_std + p_mean).mean(0).numpy()
            bg_p = samples[:probe_len].mean(axis=1) - voc_p
            v_rms = float(np.sqrt(np.mean(voc_p ** 2)) + 1e-8)
            b_rms = float(np.sqrt(np.mean(bg_p ** 2)))
            probe_ratio = b_rms / v_rms
            if probe_ratio < 0.065:
                # Recording is already studio-clean speech; preserve raw harmonics untouched!
                return mono_orig, sr, False, round(probe_ratio, 4)

        mix = torch.from_numpy(samples.T)
        mono_t = mix.mean(0)
        mean, std = mono_t.mean(), mono_t.std().clamp_min(1e-6)
        normalized = (mix - mean) / std
        segment = int(8 * sr)
        overlap = int(2 * sr)
        step = segment - overlap
        length = mix.shape[-1]
        output = torch.zeros_like(mix)
        weights = torch.zeros(length)
        vocal_index = model.sources.index("vocals")

        with torch.inference_mode():
            for start in range(0, length, step):
                end = min(start + segment, length)
                chunk = normalized[:, start:end]
                separated = model(chunk.unsqueeze(0).to(device))[0, vocal_index].cpu()
                w = torch.ones(end - start)
                if start > 0:
                    n = min(overlap, len(w))
                    w[:n] = torch.linspace(0, 1, n)
                if end < length:
                    n = min(overlap, len(w))
                    w[-n:] = torch.linspace(1, 0, n)
                output[:, start:end] += separated * w
                weights[start:end] += w
                if end == length:
                    break

        vocals = (output / weights.clamp_min(1e-8)) * std + mean
        voice_mono = vocals.mean(0).numpy().astype(np.float32)
        bg_mono = mono_orig - voice_mono
        v_rms = float(np.sqrt(np.mean(voice_mono ** 2)) + 1e-8)
        b_rms = float(np.sqrt(np.mean(bg_mono ** 2)))
        ratio = b_rms / v_rms

        if mode == "auto" and ratio < 0.065:
            return mono_orig, sr, False, round(ratio, 4)
        return voice_mono, sr, True, round(ratio, 4)
    finally:
        del model
        release_gpu_memory()


def _highpass_and_normalize(mono: np.ndarray, sr: int, target_sr: int = 48000) -> np.ndarray:
    """Resample to 48 kHz, remove <65 Hz DC/rumble, and peak-normalize cleanly to -1.5 dBFS."""
    if sr != target_sr:
        mono = librosa.resample(mono, orig_sr=sr, target_sr=target_sr, res_type="soxr_vhq")
    sos = spsig.butter(4, 65.0, btype="highpass", fs=target_sr, output="sos")
    filtered = spsig.sosfiltfilt(sos, mono).astype(np.float32)
    peak = float(np.max(np.abs(filtered)))
    if peak > 1e-6:
        filtered = filtered * (0.84 / peak)  # ~ -1.5 dBFS headroom
    return filtered


def _segment_utterances(
    wav_48k: np.ndarray,
    sr: int = 48000,
    top_db: float = 34.0,
) -> tuple[list[tuple[int, int]], np.ndarray, float]:
    """Find contiguous speech segments, extract natural room-tone, and estimate SNR (dB)."""
    intervals = librosa.effects.split(wav_48k, top_db=top_db, frame_length=2048, hop_length=512)
    if len(intervals) == 0:
        return [(0, len(wav_48k))], np.zeros(int(0.5 * sr), dtype=np.float32), 20.0

    # Merge intervals separated by natural intra-sentence pauses (< 0.55s)
    merged: list[tuple[int, int]] = []
    max_bridge = int(0.55 * sr)
    for s, e in intervals:
        s_pad = max(0, int(s) - int(0.08 * sr))
        e_pad = min(len(wav_48k), int(e) + int(0.12 * sr))
        if merged and (s_pad - merged[-1][1]) <= max_bridge:
            merged[-1] = (merged[-1][0], e_pad)
        else:
            merged.append((s_pad, e_pad))

    # Split overly long segments (> 12.5s) at the quietest internal pause so prompt_clip fits 5.5–11.5s
    refined: list[tuple[int, int]] = []
    win = int(0.18 * sr)
    hop = int(0.05 * sr)
    for s, e in merged:
        cur = s
        while (e - cur) > int(11.8 * sr):
            # Look for lowest-RMS valley between 5.5s and 10.5s from `cur`
            search_a = cur + int(5.5 * sr)
            search_b = min(e - int(2.0 * sr), cur + int(10.5 * sr))
            if search_b <= search_a + win:
                break
            best_pos = (search_a + search_b) // 2
            best_rms = float("inf")
            for p in range(search_a, search_b - win, hop):
                r = float(np.sqrt(np.mean(wav_48k[p:p + win] ** 2)))
                if r < best_rms:
                    best_rms = r
                    best_pos = p + win // 2
            refined.append((cur, best_pos))
            cur = best_pos
        if (e - cur) >= int(1.2 * sr):
            refined.append((cur, e))

    if not refined:
        refined = merged

    # Collect non-speech silence gaps for natural room-tone & SNR estimation
    speech_mask = np.zeros(len(wav_48k), dtype=bool)
    for s, e in intervals:
        speech_mask[s:e] = True
    quiet_samples = wav_48k[~speech_mask]
    speech_samples = wav_48k[speech_mask]

    speech_rms = float(np.sqrt(np.mean(speech_samples ** 2)) + 1e-8) if len(speech_samples) else 0.05
    noise_rms = float(np.sqrt(np.mean(quiet_samples ** 2)) + 1e-8) if len(quiet_samples) > int(0.2 * sr) else speech_rms * 0.01
    snr_db = float(20.0 * np.log10(max(speech_rms / noise_rms, 1.0)))

    # Build a gentle, artifact-free 1.0s room-tone template capped at -52 dBFS
    if len(quiet_samples) >= sr:
        room = quiet_samples[:sr].copy()
    else:
        rng = np.random.default_rng(42)
        room = rng.normal(0.0, 1e-4, size=sr).astype(np.float32)
    room_rms = float(np.sqrt(np.mean(room ** 2)) + 1e-9)
    max_room_rms = 0.0022  # ~ -53 dBFS
    if room_rms > max_room_rms:
        room = room * (max_room_rms / room_rms)

    return refined, room.astype(np.float32), round(snr_db, 1)


def _score_prompt_candidate(seg: np.ndarray, sr: int, *, raw_clipped_frac: float = 0.0) -> float:
    """Score a speech segment for voice cloning prompt suitability:
    - Ideal duration: 6.0–10.5s
    - Steady conversational RMS & active voiced density
    - Rejects transient SFX spikes (TikTok pop/whoosh/ding) via short-window crest check
    - Penalizes residual BGM / hiss via spectral flatness & pre-normalization clipping
    """
    dur = len(seg) / sr
    if dur < 2.2:
        return -100.0
    if 5.5 <= dur <= 10.5:
        dur_score = 10.0 - abs(dur - 8.0) * 0.4
    elif 3.5 <= dur < 5.5:
        dur_score = 6.0 - (5.5 - dur) * 1.5
    elif 10.5 < dur <= 13.5:
        dur_score = 7.0 - (dur - 10.5) * 1.2
    else:
        dur_score = 2.0

    rms = float(np.sqrt(np.mean(seg ** 2)))
    if rms < 0.01:
        return -50.0
    clip_penalty = float(raw_clipped_frac) * 200.0

    # Active voiced ratio inside the candidate
    sub = librosa.effects.split(seg, top_db=32, frame_length=1024, hop_length=256)
    voiced_len = sum(int(b - a) for a, b in sub)
    voiced_ratio = voiced_len / max(len(seg), 1)
    density_score = voiced_ratio * 5.0

    # Transient SFX spike penalty (50ms frame RMS outliers > 3.6x median voiced RMS -> pop/ding/click)
    win = max(256, int(0.05 * sr))
    n_frames = len(seg) // win
    sfx_penalty = 0.0
    if n_frames >= 6:
        frame_rms = np.sqrt(np.mean(seg[: n_frames * win].reshape(n_frames, win) ** 2, axis=1))
        active_frames = frame_rms[frame_rms > rms * 0.25]
        if len(active_frames) >= 4:
            med_r = float(np.median(active_frames)) + 1e-8
            spike_ratio = float(np.max(active_frames)) / med_r
            if spike_ratio > 3.5:
                sfx_penalty = min(8.0, (spike_ratio - 3.5) * 2.2)

    # Spectral flatness penalty (tonal/harmonic clean speech has low flatness < 0.08; noisy BGM bleed is higher)
    flat_penalty = 0.0
    try:
        flat = float(np.mean(librosa.feature.spectral_flatness(y=seg, n_fft=2048, hop_length=512)))
        if flat > 0.12:
            flat_penalty = min(6.0, (flat - 0.12) * 30.0)
    except Exception:
        pass

    return dur_score + density_score - clip_penalty - sfx_penalty - flat_penalty


BAND_LIMITED_DB = -55.0  # full-band lecture speech: about -30 dB above 6 kHz; a 32 kbps AAC lecture: about -80 dB


def _high_band_db(y: np.ndarray, sr: int, cutoff_hz: float = 6000.0) -> float:
    """Share of speech energy above `cutoff_hz` in dB (louder half of the frames = speech)."""
    S = np.abs(librosa.stft(np.asarray(y, dtype=np.float32), n_fft=2048, hop_length=1024)) ** 2
    e = S.sum(axis=0)
    if not len(e) or float(e.max()) <= 0.0:
        return 0.0
    spec = S[:, e >= np.percentile(e, 50)].sum(axis=1)
    f = librosa.fft_frequencies(sr=sr, n_fft=2048)
    return float(10.0 * np.log10(float(spec[f > cutoff_hz].sum()) / max(float(spec.sum()), 1e-20) + 1e-12))


def _has_english_or_letters(text: str) -> bool:
    from .collector import english_tokens_in_transcript  # collector imports this module at load time

    return bool(english_tokens_in_transcript(text))


def _spell_small_numbers(text: str) -> str:
    """'có 2 phương án' -> 'có hai phương án' when every number is an unambiguous 0–20; else unchanged."""
    from .collector import verbalize_small_numbers

    return verbalize_small_numbers(text) or text


# Characters whose spoken form the normalizer has to guess ("46-2%" -> "đến"? "phẩy"?): avoid them in prompts.
_PROMPT_NEEDS_REVIEW = re.compile(r"[\d%/&@+=]")


def transcribe_segments(segments: list[np.ndarray], sr: int, language: str = "vietnamese") -> list[str]:
    """Transcribe several short clips with one local Whisper-large-v3-turbo load."""
    if not segments:
        return []
    check_hardware(min_free_ram_gib=3.5)
    import torch
    from transformers import pipeline

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    dtype = torch.float16 if device.startswith("cuda") else torch.float32
    asr = pipeline(
        "automatic-speech-recognition",
        model=resolve_whisper_path(),
        dtype=dtype,
        device=device,
    )
    try:
        texts: list[str] = []
        for seg in segments:
            out = asr(
                {"array": np.asarray(seg, dtype=np.float32), "sampling_rate": sr},
                batch_size=1,
                num_workers=0,
                return_timestamps=False,
                generate_kwargs={"language": language, "task": "transcribe", "num_beams": 5},
            )
            texts.append(str(out.get("text", "")).strip())
        return texts
    finally:
        del asr
        release_gpu_memory()


def transcribe_clip_verbatim(audio_path: Path, language: str = "vietnamese") -> str:
    """Transcribe a short reference clip using local Whisper-large-v3-turbo."""
    samples, sr = sf.read(str(audio_path), dtype="float32")
    if samples.ndim > 1:
        samples = samples.mean(axis=1)
    return transcribe_segments([samples], sr, language=language)[0]


def _apply_micro_fade(samples: np.ndarray, sr: int, ms: float = 8.0) -> np.ndarray:
    out = samples.copy()
    n = min(int(sr * ms / 1000.0), len(out) // 4)
    if n > 1:
        out[:n] *= np.linspace(0.0, 1.0, n, dtype=np.float32)
        out[-n:] *= np.linspace(1.0, 0.0, n, dtype=np.float32)
    return out


# Hard ceiling for `reference_48k.wav` (18.0s ≈ 112 latent patches @ 6.25 Hz in VoxCPM2).
# Keeps pooled multi-sentence timbre stable without drifting into overly long reference sequences.
MAX_REF_DURATION_SEC = 18.0


def _match_prompt_loudness(seg: np.ndarray, sr: int, target_voiced_rms: float = 0.145) -> np.ndarray:
    """Normalize active voiced RMS across prompt bank slots so switching slots never shifts loudness."""
    if len(seg) == 0:
        return seg
    active = seg[np.abs(seg) > 0.015]
    voiced = active if len(active) >= max(256, int(0.15 * sr)) else seg
    cur_rms = float(np.sqrt(np.mean(voiced ** 2))) if len(voiced) else 0.0
    if cur_rms < 1e-4:
        return seg
    gain = float(np.clip(target_voiced_rms / cur_rms, 0.50, 2.00))
    out = (seg * gain).astype(np.float32)
    # Soft-knee transparent ceiling above 0.82 so a single plosive spike never pulls down sentence RMS
    knee = 0.82
    over = np.abs(out) > knee
    if np.any(over):
        mag = np.abs(out[over])
        out[over] = np.sign(out[over]) * (knee + 0.10 * np.tanh((mag - knee) / 0.10))
    return _apply_micro_fade(out, sr, ms=8.0)


def _truncate_at_quiet_valley(seg: np.ndarray, max_samples: int, sr: int) -> np.ndarray:
    """Cut a segment cleanly at its lowest-RMS internal pause so `reference_48k.wav` respects the hard cap."""
    if len(seg) <= max_samples:
        return seg
    win = max(256, int(0.12 * sr))
    hop = max(128, int(0.03 * sr))
    lo = max(int(1.5 * sr), max_samples - int(2.5 * sr))
    hi = max_samples - win
    best_cut = max_samples
    if hi > lo:
        best_r = float("inf")
        for p in range(lo, hi, hop):
            r = float(np.sqrt(np.mean(seg[p:p + win] ** 2)))
            if r < best_r:
                best_r = r
                best_cut = p + win // 2
    return _apply_micro_fade(seg[:best_cut], sr, ms=8.0)


def _analyze_prompt_prosody(
    seg: np.ndarray,
    sr: int,
    raw_tx: str,
    clean_vi_tx: str,
    has_en: bool,
) -> dict:
    """Measure voiced-harmonic Semitone MAD and syllable rate calibrated on real Vietnamese speech.

    Empirical distribution on 60 real studio Vietnamese utterances (`v2-pool`):
    - `st_mad`: p10 = 1.49 st, p50 = 2.38 st, p90 = 3.66 st
    - `syl_per_sec`: p10 = 2.82, p50 = 3.64, p90 = 4.18
    Note: Vietnamese lexical tones dominate clause-final F0, so `is_question_text` relies strictly on `?`.
    """
    dur = max(len(seg) / max(sr, 1), 0.2)
    words = [w for w in clean_vi_tx.split() if w]
    syl_rate = len(words) / dur

    f0_med = 155.0
    st_mad = 2.35
    try:
        hop = 512
        f0 = librosa.yin(seg, fmin=75, fmax=360, sr=sr, frame_length=2048, hop_length=hop)
        rms = librosa.feature.rms(y=seg, frame_length=2048, hop_length=hop)[0]
        flat = librosa.feature.spectral_flatness(y=seg, n_fft=2048, hop_length=hop)[0]
        n = min(len(f0), len(rms), len(flat))
        f0, rms, flat = f0[:n], rms[:n], flat[:n]
        active_rms = rms[rms > 0.015]
        rms_thr = float(np.median(active_rms)) * 0.50 if len(active_rms) else 0.02
        voiced_mask = (rms >= rms_thr) & (flat < 0.085) & (f0 > 78.0) & (f0 < 345.0)
        vf0 = f0[voiced_mask]
        if len(vf0) >= 8:
            f0_med = float(np.median(vf0))
            semitones = 12.0 * np.log2(vf0 / max(f0_med, 1.0))
            st_mad = float(np.median(np.abs(semitones)))
    except Exception:
        pass

    clean_tail = raw_tx.rstrip().rstrip("\"'”’)")
    is_q_text = clean_tail.endswith("?")
    is_ex_text = clean_tail.endswith("!") and not is_q_text
    return {
        "duration_sec": round(dur, 3),
        "syl_per_sec": round(syl_rate, 2),
        "f0_median_hz": round(f0_med, 1),
        "st_mad": round(st_mad, 3),
        "is_question_text": is_q_text,
        "is_exclaim_text": is_ex_text,
        "has_english": bool(has_en),
    }


def _build_multi_style_prompt_bank(
    candidates: list[dict],
    *,
    primary_idx: int,
    primary_wav_path: Path,
    profile_dir: Path,
    sr: int,
    reserve_output=None,
) -> dict[str, dict]:
    """Select up to 4 prosody-matched, loudness-equalized prompt clips (`calm`, `energetic`, `question`, `bilingual`)."""
    prompts_dir = profile_dir / "prompts"
    if reserve_output is None and prompts_dir.is_dir():
        for old_w in prompts_dir.glob("*_48k.wav"):
            old_w.unlink(missing_ok=True)

    valid = [c for c in candidates if c["clean_vi_tx"].strip()]
    if not valid:
        return {}

    digit_free = [c for c in valid if not c["needs_review"]]
    pool = digit_free if digit_free else valid
    # calm / energetic / question: pure-Vietnamese transcripts first (bilingual keeps the English ones on purpose)
    vi_pool = [c for c in pool if not c["prosody"]["has_english"] and not _has_english_or_letters(c["raw_tx"])] or pool

    # 1. Calm / Explainer slot: target steady conversational Semitone MAD (~2.2 st) without '?' or '!'
    calm_cand = max(
        vi_pool,
        key=lambda c: (
            c["quality"]
            - abs(c["prosody"]["st_mad"] - 2.20) * 1.4
            - (2.2 if (c["prosody"]["is_question_text"] or c["prosody"]["is_exclaim_text"]) else 0.0)
        ),
    )
    chosen: dict[str, dict] = {"calm": calm_cand}

    # 2. Energetic / Hook slot: calibrated on real voiced Semitone MAD (p90 ≈ 3.66 st) + speaking rate + '!'
    def _energy_score(c: dict) -> float:
        pr = c["prosody"]
        return (
            c["quality"] * 0.40
            + pr["st_mad"] * 2.2
            + pr["syl_per_sec"] * 1.4
            + (3.2 if pr["is_exclaim_text"] else 0.0)
        )

    non_q_pool = [c for c in vi_pool if not c["prosody"]["is_question_text"]] or vi_pool
    energetic_ranked = sorted(non_q_pool, key=_energy_score, reverse=True)
    for cand_e in energetic_ranked:
        if cand_e["idx"] == calm_cand["idx"]:
            if cand_e["prosody"]["is_exclaim_text"] or cand_e["prosody"]["st_mad"] >= 3.15:
                chosen["energetic"] = cand_e
                break
            continue
        pr_e = cand_e["prosody"]
        pr_c = calm_cand["prosody"]
        if (
            pr_e["is_exclaim_text"]
            or pr_e["st_mad"] >= pr_c["st_mad"] + 0.30
            or pr_e["syl_per_sec"] >= pr_c["syl_per_sec"] + 0.35
        ):
            chosen["energetic"] = cand_e
            break

    # 3. Question slot: strictly requires '?' in transcript (avoids Vietnamese rising lexical tone confusion)
    q_pool = [c for c in vi_pool if c["prosody"]["is_question_text"]]
    if q_pool:
        chosen["question"] = max(q_pool, key=lambda c: c["quality"])

    # 4. Bilingual Vi-En code-switching slot
    bi_pool = [c for c in pool if c["prosody"]["has_english"]]
    if bi_pool:
        chosen["bilingual"] = max(bi_pool, key=lambda c: c["quality"])

    bank_meta: dict[str, dict] = {}
    output = reserve_output or nullcontext
    for slot, item in chosen.items():
        if item["idx"] == primary_idx:
            wav_out = primary_wav_path
        else:
            prompts_dir.mkdir(parents=True, exist_ok=True)
            wav_out = prompts_dir / f"{slot}_48k.wav"
            with output(wav_out) as out:
                sf.write(str(out), item["samples"], sr, subtype="PCM_24")
        bank_meta[slot] = {
            "wav": str(wav_out),
            "text": item["clean_vi_tx"],
            "raw_text": item["raw_tx"],
            "duration_sec": item["prosody"]["duration_sec"],
            "st_mad": item["prosody"]["st_mad"],
            "syl_per_sec": item["prosody"]["syl_per_sec"],
        }
    return bank_meta


def enroll_voice(
    media_path: str | Path | list[str | Path],
    *,
    display_name: str | None = None,
    voice_id: str | None = None,
    transcript: str | None = None,
    gender: str = "auto",
    accent: str = "Bắc",
    separate_vocals: Literal["auto", "always", "never"] = "auto",
    filter_speaker: Literal["auto", "always", "never"] = "auto",
    anchor_voice: str | Path | None = None,
    min_speaker_sim: float = 0.65,
    allow_unfiltered: bool = False,
    speaker_encoder=None,
    trusted_seed_prompt: tuple[np.ndarray, str] | None = None,
    lora_path: str | Path | None = None,
    notes: str = "",
    extra: dict | None = None,
    cancel_check=None,
    progress_event=None,
    reserve_output=None,
) -> VoiceProfile:
    """End-to-end enrollment: drop ANY audio/video file (or folder/list of clips of the same speaker)
    and get a ready-to-synthesize VoiceProfile with cloneability grading."""
    MEDIA_EXTS = {".wav", ".mp3", ".m4a", ".flac", ".ogg", ".opus", ".aac", *VIDEO_EXTS}
    raw_items = list(media_path) if isinstance(media_path, (list, tuple)) else [media_path]
    sources: list[Path] = []
    for item in raw_items:
        p_it = Path(item).resolve()
        if not p_it.exists():
            if len(raw_items) == 1:
                raise FileNotFoundError(f"Không tìm thấy file/thư mục giọng mẫu: {p_it}")
            continue
        if p_it.is_dir():
            sources.extend(sorted(f for f in p_it.rglob("*") if f.is_file() and f.suffix.lower() in MEDIA_EXTS))
        elif p_it.is_file() and p_it.suffix.lower() in MEDIA_EXTS:
            sources.append(p_it)

    if not sources:
        raise FileNotFoundError(f"Không tìm thấy file media hợp lệ trong: {media_path}")

    checkpoint(cancel_check, progress_event, "generating", 0, 5)
    primary_src = sources[0]
    name = (display_name or primary_src.stem).strip()
    vid = slugify_voice_id(voice_id or name)
    profile_dir = VOICES_DIR / vid
    profile_dir.mkdir(parents=True, exist_ok=True)
    if reserve_output is None:
        for stale_vn in profile_dir.glob("vieneu_ref*_48k.wav"):
            stale_vn.unlink(missing_ok=True)

    sr = 48000
    all_scored: list[tuple[float, np.ndarray]] = []
    room_candidates: list[np.ndarray] = []
    snr_vals: list[float] = []
    bgm_vals: list[float] = []
    used_sep_any = False
    raw_clip_vals: list[float] = []
    single_short_wav: np.ndarray | None = None
    # Segments of band-limited sources (low-bitrate lectures) are kept aside: removing the hiss band lowers
    # spectral flatness, so they would otherwise win the prompt and make every clone sound muffled.
    limited_scored: list[tuple[float, np.ndarray]] = []
    band_limited_sources: list[str] = []

    for idx, src in enumerate(sources[:16]):
        tmp_hash = hashlib.sha1(f"{src}|{src.stat().st_mtime_ns}|{idx}".encode("utf-8")).hexdigest()[:12]
        tmp_stereo = TEMP_DIR / f"enroll_{vid}_{tmp_hash}_44k.wav"
        try:
            _extract_audio_44k_stereo(src, tmp_stereo)
            checkpoint(cancel_check, progress_event, "generating", 1, 5)
            sep_mode = "always" if (separate_vocals == "auto" and src.suffix.lower() in VIDEO_EXTS) else separate_vocals
            mono_raw, raw_sr, used_sep, bgm_ratio = _separate_vocals_hdemucs(tmp_stereo, mode=sep_mode)
        finally:
            if tmp_stereo.exists():
                tmp_stereo.unlink(missing_ok=True)

        # Measure true source clipping BEFORE peak normalization scales peak to 0.84
        raw_clipped = float(np.mean(np.abs(mono_raw) >= 0.988)) if len(mono_raw) else 0.0
        raw_clip_vals.append(raw_clipped)
        used_sep_any = used_sep_any or used_sep
        bgm_vals.append(bgm_ratio)

        wav_48k = _highpass_and_normalize(mono_raw, raw_sr, target_sr=sr)
        if len(sources) == 1:
            single_short_wav = wav_48k

        segments, room_tone, snr_db = _segment_utterances(wav_48k, sr=sr)
        room_candidates.append(room_tone)
        snr_vals.append(snr_db)
        band_limited = len(sources) > 1 and _high_band_db(wav_48k, sr) < BAND_LIMITED_DB
        if band_limited:
            band_limited_sources.append(src.name)
        for s, e in segments:
            seg = wav_48k[s:e]
            sc = _score_prompt_candidate(seg, sr, raw_clipped_frac=raw_clipped)
            (limited_scored if band_limited else all_scored).append((sc, seg))

    if not all_scored:  # every source is band-limited (e.g. phone recordings): nothing better to choose from
        all_scored = limited_scored
    all_scored.sort(key=lambda x: x[0], reverse=True)

    checkpoint(cancel_check, progress_event, "checking", 2, 5)
    # Guard multi-clip / long-form Instant Cloning against contaminating secondary speakers via ECAPA-TDNN
    total_seg_sec = sum(len(seg) / sr for _, seg in all_scored)
    do_spk_filter = (
        filter_speaker == "always"
        or anchor_voice is not None
        or (filter_speaker == "auto" and (len(sources) > 1 or total_seg_sec > 45.0))
    )
    spk_kept = len(all_scored)
    spk_rejected = 0
    if do_spk_filter and len(all_scored) >= 1:
        from .speaker import get_speaker_encoder

        enc = speaker_encoder if speaker_encoder is not None else get_speaker_encoder()
        if enc is None:
            if not allow_unfiltered:
                raise RuntimeError(
                    "Không nạp được bộ mã hóa giọng nói ECAPA-TDNN để lọc người nói. "
                    "Hãy kiểm tra checkpoint ECAPA hoặc truyền allow_unfiltered=True nếu chỉ kiểm thử."
                )
        elif anchor_voice is not None or len(all_scored) >= 2:
            seg_embs = np.stack([enc.embed(seg, sr) for _, seg in all_scored], axis=0)
            seg_durs = np.asarray([len(seg) / sr for _, seg in all_scored], dtype=np.float32)
            if anchor_voice is not None:
                from .collector import _load_anchor_embedding

                anchor_emb, _ = _load_anchor_embedding(anchor_voice, enc)
            else:
                sim_m = seg_embs @ seg_embs.T
                mass = (sim_m >= min_speaker_sim).astype(np.float32) @ seg_durs
                med_i = int(np.argmax(mass))
                inl = sim_m[med_i] >= min_speaker_sim
                w = seg_durs[inl][:, None]
                c_vec = (seg_embs[inl] * w).sum(axis=0)
                anchor_emb = c_vec / max(float(np.linalg.norm(c_vec)), 1e-8)
            sims = (seg_embs @ anchor_emb).astype(np.float32)
            filtered_scored = [item for item, s_val in zip(all_scored, sims) if float(s_val) >= min_speaker_sim]
            if not filtered_scored:
                raise ValueError(
                    f"Không có đoạn âm thanh nào đạt ngưỡng tương đồng người nói ECAPA >= {min_speaker_sim:.2f} "
                    "(kiểm tra lại anchor_voice hoặc file đầu vào bị lệch người nói)."
                )
            spk_rejected = len(all_scored) - len(filtered_scored)
            all_scored = filtered_scored
            spk_kept = len(all_scored)

    room_tone_final = room_candidates[0] if room_candidates else np.zeros(sr, dtype=np.float32)
    snr_final = round(float(np.mean(snr_vals)), 1) if snr_vals else 30.0
    bgm_final = round(float(np.mean(bgm_vals)), 4) if bgm_vals else 0.0
    raw_clip_final = round(float(np.max(raw_clip_vals)), 5) if raw_clip_vals else 0.0

    checkpoint(cancel_check, progress_event, "checking", 3, 5)
    manual_tx = (transcript or "").strip()
    whole_file_is_prompt = (
        trusted_seed_prompt is None
        and single_short_wav is not None
        and (len(single_short_wav) / sr) <= 15.5
    )
    manual_transcript_ignored = bool(manual_tx) and not whole_file_is_prompt
    prompt_text_review = False
    skip_ref_idx = 0  # segment already represented by the prompt
    bank_candidates: list[dict] = []
    primary_pool_idx = 0

    if trusted_seed_prompt is not None:
        # Preserve human-verified seed prompt & transcript intact during `upgrade_voice_profile`!
        seed_wav_arr, seed_raw_tx = trusted_seed_prompt
        prompt_samples = _match_prompt_loudness(_apply_micro_fade(seed_wav_arr, sr), sr)
        raw_tx = seed_raw_tx.strip()
        prompt_text_review = bool(_PROMPT_NEEDS_REVIEW.search(raw_tx))
        skip_ref_idx = -2  # primary is external seed; all `all_scored` segments are eligible for ref & bank!
        primary_pool_idx = 0

        norm_helper = VietnameseTextNormalizer()
        nf0 = norm_helper.normalize(raw_tx, auto_en=True)
        nv0 = norm_helper.normalize(raw_tx, auto_en=False)
        c_vi0 = nv0.voxcpm_text or raw_tx
        bank_candidates.append(
            {
                "idx": 0,
                "samples": prompt_samples,
                "raw_tx": raw_tx,
                "clean_vi_tx": c_vi0,
                "quality": 15.0,  # prioritize verified human transcript when prosody matches
                "needs_review": prompt_text_review,
                "prosody": _analyze_prompt_prosody(prompt_samples, sr, raw_tx, c_vi0, nf0.has_english),
            }
        )
        pool_idx = [i for i, (sc, _) in enumerate(all_scored[:5]) if sc > 0]
        if pool_idx:
            pool = [_match_prompt_loudness(_apply_micro_fade(all_scored[i][1], sr), sr) for i in pool_idx]
            texts = [_spell_small_numbers(t) for t in transcribe_segments(pool, sr)]
            for k, (seg_k, tx_k) in enumerate(zip(pool, texts), start=1):
                tx_clean_raw = tx_k.strip()
                if not tx_clean_raw:
                    continue
                nf = norm_helper.normalize(tx_clean_raw, auto_en=True)
                nv = norm_helper.normalize(tx_clean_raw, auto_en=False)
                c_vi = nv.voxcpm_text or tx_clean_raw
                bank_candidates.append(
                    {
                        "idx": k,
                        "samples": seg_k,
                        "raw_tx": tx_clean_raw,
                        "clean_vi_tx": c_vi,
                        "quality": float(all_scored[pool_idx[k - 1]][0]),
                        "needs_review": bool(_PROMPT_NEEDS_REVIEW.search(tx_clean_raw)),
                        "prosody": _analyze_prompt_prosody(seg_k, sr, tx_clean_raw, c_vi, nf.has_english),
                    }
                )
    elif manual_tx and whole_file_is_prompt:
        # The prompt is the entire file, so the user's transcript describes it exactly.
        trimmed, _ = librosa.effects.trim(single_short_wav, top_db=36)
        prompt_samples = _apply_micro_fade(trimmed, sr)
        raw_tx = manual_tx
        prompt_text_review = bool(_PROMPT_NEEDS_REVIEW.search(raw_tx))
        skip_ref_idx = -1  # whole file is already in prompt_samples; do not re-append sub-segments!
    elif all_scored:
        # Transcribe up to top-6 clean segments in a single Whisper pass to populate both the
        # primary digit-free prompt AND the Multi-Style Prompt Bank (calm / energetic / question / bilingual).
        pool_idx = [i for i, (sc, _) in enumerate(all_scored[:6]) if sc > 0] or [0]
        raw_pool = [_apply_micro_fade(all_scored[i][1], sr) for i in pool_idx]
        texts = [_spell_small_numbers(t) for t in transcribe_segments(raw_pool, sr)]
        # Prefer a pure-Vietnamese transcript: spelled letters / code-switched English ("nhóm là UWJ") are where
        # forced-Vietnamese Whisper is least reliable, and the prompt text must match the prompt audio exactly.
        digit_free = [k for k, t in enumerate(texts) if t.strip() and not _PROMPT_NEEDS_REVIEW.search(t)]
        pick = next((k for k in digit_free if not _has_english_or_letters(texts[k])), None)
        if pick is None:
            pick = digit_free[0] if digit_free else None
        if pick is None:
            pick = 0
            prompt_text_review = True
        pool = [_match_prompt_loudness(s_arr, sr) if len(raw_pool) >= 2 else s_arr for s_arr in raw_pool]
        prompt_samples = pool[pick]
        raw_tx = texts[pick].strip()
        skip_ref_idx = pool_idx[pick]
        primary_pool_idx = pick

        norm_helper = VietnameseTextNormalizer()
        for k, (seg_k, tx_k) in enumerate(zip(pool, texts)):
            tx_clean_raw = tx_k.strip()
            if not tx_clean_raw:
                continue
            nf = norm_helper.normalize(tx_clean_raw, auto_en=True)
            nv = norm_helper.normalize(tx_clean_raw, auto_en=False)
            c_vi = nv.voxcpm_text or tx_clean_raw
            bank_candidates.append(
                {
                    "idx": k,
                    "samples": seg_k,
                    "raw_tx": tx_clean_raw,
                    "clean_vi_tx": c_vi,
                    "quality": float(all_scored[pool_idx[k]][0]),
                    "needs_review": bool(_PROMPT_NEEDS_REVIEW.search(tx_clean_raw)),
                    "prosody": _analyze_prompt_prosody(seg_k, sr, tx_clean_raw, c_vi, nf.has_english),
                }
            )
    elif single_short_wav is not None:
        prompt_samples = _apply_micro_fade(single_short_wav[: int(10.0 * sr)], sr)
        raw_tx = manual_tx or transcribe_segments([prompt_samples], sr)[0].strip()
        prompt_text_review = bool(_PROMPT_NEEDS_REVIEW.search(raw_tx))
        skip_ref_idx = -1
    else:
        raise RuntimeError("Không trích xuất được đoạn giọng nói hợp lệ.")

    checkpoint(cancel_check, progress_event, "assembling", 4, 5)
    # Build reference_timbre strictly capped at <= MAX_REF_DURATION_SEC (18.0s).
    # When skip_ref_idx == -1, prompt_samples already spans the single short file, so avoid duplicating sub-slices.
    max_ref_samples = int(MAX_REF_DURATION_SEC * sr)
    gap_samples = int(0.18 * sr)
    ref_chunks: list[np.ndarray] = [_truncate_at_quiet_valley(prompt_samples, max_ref_samples, sr)]
    total_ref_len = len(ref_chunks[0])
    if skip_ref_idx != -1:
        for j, (_, seg_raw) in enumerate(all_scored):
            if j == skip_ref_idx:
                continue
            remaining = max_ref_samples - total_ref_len - gap_samples
            if remaining < int(1.8 * sr):
                break
            if len(seg_raw) < int(1.8 * sr):
                continue
            seg = _match_prompt_loudness(_apply_micro_fade(seg_raw, sr), sr)
            if len(seg) > remaining:
                seg = _truncate_at_quiet_valley(seg, remaining, sr)
            if len(seg) < int(1.5 * sr):
                break
            gap = np.zeros(gap_samples, dtype=np.float32)
            ref_chunks.extend([gap, seg])
            total_ref_len += gap_samples + len(seg)
    ref_samples = np.concatenate(ref_chunks)[:max_ref_samples]

    prompt_wav_path = profile_dir / "prompt_48k.wav"
    ref_wav_path = profile_dir / "reference_48k.wav"
    room_wav_path = profile_dir / "room_tone_48k.wav"

    output = reserve_output or nullcontext
    for path, samples in ((prompt_wav_path, prompt_samples), (ref_wav_path, ref_samples),
                          (room_wav_path, room_tone_final)):
        with output(path) as out:
            sf.write(str(out), samples, sr, subtype="PCM_24")

    prompt_bank_meta: dict[str, dict] = {}
    if len(bank_candidates) >= 2:
        prompt_bank_meta = _build_multi_style_prompt_bank(
            bank_candidates,
            primary_idx=primary_pool_idx,
            primary_wav_path=prompt_wav_path,
            profile_dir=profile_dir,
            sr=sr,
            reserve_output=reserve_output,
        )

    # Normalize digits/symbols in prompt_text so VoxCPM2 Continuation aligns 1-to-1 with spoken syllables
    norm_full = VietnameseTextNormalizer().normalize(raw_tx, auto_en=True)
    norm_vi = VietnameseTextNormalizer().normalize(raw_tx, auto_en=False)
    clean_prompt_text = norm_vi.voxcpm_text or raw_tx
    with output(profile_dir / "prompt_text.txt") as out:
        out.write_text(clean_prompt_text, encoding="utf-8")

    # 5. Compute F0, gender, and Cloneability Grade
    med_f0 = 155.0
    std_f0 = 35.0
    try:
        f0 = librosa.yin(prompt_samples, fmin=70, fmax=360, sr=sr)
        voiced_f0 = f0[(f0 > 75) & (f0 < 340)]
        if len(voiced_f0) > 10:
            med_f0 = float(np.median(voiced_f0))
            std_f0 = float(np.std(voiced_f0))
    except Exception:
        pass

    detected_gender = gender if gender != "auto" else ("female" if med_f0 >= 172.0 else "male")
    p_dur = round(len(prompt_samples) / sr, 3)
    r_dur = round(len(ref_samples) / sr, 3)

    if snr_final >= 32.0 and 6.0 <= p_dur <= 13.5 and not used_sep_any and raw_clip_final < 0.001:
        clone_grade = "A+"
    elif snr_final >= 25.0 and p_dur >= 4.5 and raw_clip_final < 0.005:
        clone_grade = "A"
    elif snr_final >= 18.0 and p_dur >= 2.8:
        clone_grade = "B"
    else:
        clone_grade = "C"

    merged_extra: dict = dict(extra or {})
    any_bi = bool(norm_full.has_english) or ("bilingual" in prompt_bank_meta)
    merged_extra["bilingual_native"] = bool(merged_extra.get("bilingual_native") or any_bi)
    if prompt_bank_meta:
        merged_extra["prompt_bank"] = prompt_bank_meta
    else:
        merged_extra.pop("prompt_bank", None)
    if manual_transcript_ignored:
        merged_extra["manual_transcript_ignored"] = True
        notes = (notes + " · " if notes else "") + (
            "Transcript thủ công bị bỏ qua: file dài/nhiều file nên câu mẫu là đoạn tự cắt, đã chép lời lại bằng Whisper."
        )
    if prompt_text_review:
        merged_extra["prompt_text_review"] = True
    merged_extra["acoustics"] = {
        "f0_median_hz": round(med_f0, 1),
        "f0_std_hz": round(std_f0, 1),
        "raw_clipped_frac": raw_clip_final,
        "clone_grade": clone_grade,
        "sources_count": len(sources),
        "speaker_segments_kept": spk_kept,
        "speaker_segments_rejected": spk_rejected,
        "prompt_bank_styles": sorted(prompt_bank_meta.keys()),
        "band_limited_sources": band_limited_sources,
    }

    profile = VoiceProfile(
        voice_id=vid,
        display_name=name,
        gender=detected_gender,
        accent=accent,
        source_file=str(primary_src),
        created_at=time.strftime("%Y-%m-%dT%H:%M:%S"),
        sample_rate=sr,
        prompt_wav=str(prompt_wav_path),
        prompt_duration_sec=p_dur,
        prompt_text=clean_prompt_text,
        raw_transcript=raw_tx,
        reference_wav=str(ref_wav_path),
        reference_duration_sec=r_dur,
        room_tone_wav=str(room_wav_path),
        vocal_separated=used_sep_any,
        bgm_ratio=bgm_final,
        snr_db=snr_final,
        lora_path=str(Path(lora_path).resolve()) if lora_path else None,
        notes=notes,
        extra=merged_extra,
    )
    checkpoint(cancel_check, progress_event, "assembling", 4, 5)
    profile.save(exclusive=reserve_output is not None)
    return profile


def upgrade_voice_profile(
    voice_id_or_path: str | Path,
    extra_media: str | Path | list[str | Path],
    *,
    separate_vocals: Literal["auto", "always", "never"] = "auto",
    min_speaker_sim: float = 0.65,
    allow_unfiltered: bool = False,
    speaker_encoder=None,
) -> VoiceProfile:
    """Upgrade an existing VoiceProfile into a Multi-Style Instant Clone (<=18s Reference + Prompt Bank)
    while backing up the previous profile and preserving its human-verified seed transcript."""
    existing = VoiceProfile.load(voice_id_or_path)
    extra_list = [extra_media] if isinstance(extra_media, (str, Path)) else list(extra_media)
    if not extra_list:
        raise ValueError("Cần cung cấp ít nhất 1 file/thư mục audio bổ sung để nâng cấp giọng.")

    src_prompt = Path(existing.prompt_wav)
    src_ref = Path(existing.reference_wav) if Path(existing.reference_wav).is_file() else src_prompt
    if not src_prompt.is_file() or not src_ref.is_file():
        raise FileNotFoundError(f"Không tìm thấy prompt_wav/reference_wav gốc của '{existing.voice_id}'.")

    # 1. Create immutable factory backup (`backup_initial/`) once + rolling `backup_prev/` with auto-rollback
    initial_dir = existing.dir / "backup_initial"
    if not (initial_dir / "profile.json").is_file():
        initial_dir.mkdir(parents=True, exist_ok=True)
        for fname in ("profile.json", "prompt_48k.wav", "prompt_text.txt", "reference_48k.wav", "room_tone_48k.wav"):
            fp = existing.dir / fname
            if fp.is_file():
                shutil.copy2(fp, initial_dir / fname)

    backup_dir = existing.dir / "backup_prev"
    backup_dir.mkdir(parents=True, exist_ok=True)
    for fname in ("profile.json", "prompt_48k.wav", "prompt_text.txt", "reference_48k.wav", "room_tone_48k.wav"):
        fp = existing.dir / fname
        if fp.is_file():
            shutil.copy2(fp, backup_dir / fname)

    orig_prompt_samples, orig_sr = sf.read(str(src_prompt), dtype="float32")
    if orig_prompt_samples.ndim > 1:
        orig_prompt_samples = orig_prompt_samples.mean(axis=1)
    if orig_sr != 48000:
        orig_prompt_samples = librosa.resample(orig_prompt_samples, orig_sr=orig_sr, target_sr=48000, res_type="soxr_hq")
    seed_tx = (existing.raw_transcript or existing.prompt_text or "").strip()

    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    anchor_copy = TEMP_DIR / f"upgrade_anchor_{existing.voice_id}_{int(time.time() * 1000)}.wav"
    shutil.copy2(src_ref, anchor_copy)
    try:
        preserved_extra = {
            k: v
            for k, v in (existing.extra or {}).items()
            if k not in ("prompt_bank", "manual_transcript_ignored", "prompt_text_review")
        }
        preserved_extra["backup_dir"] = str(backup_dir)
        updated = enroll_voice(
            extra_list,
            display_name=existing.display_name,
            voice_id=existing.voice_id,
            gender=existing.gender,
            accent=existing.accent,
            separate_vocals=separate_vocals,
            filter_speaker="always",
            anchor_voice=anchor_copy,
            min_speaker_sim=min_speaker_sim,
            allow_unfiltered=allow_unfiltered,
            speaker_encoder=speaker_encoder,
            trusted_seed_prompt=(orig_prompt_samples, seed_tx) if seed_tx else None,
            lora_path=existing.lora_path,
            notes=existing.notes,
            extra=preserved_extra,
        )
        # Preserve original provenance source_file for license_warning continuity
        updated.source_file = existing.source_file
        updated.save()
        return updated
    except Exception:
        for fname in ("profile.json", "prompt_48k.wav", "prompt_text.txt", "reference_48k.wav", "room_tone_48k.wav"):
            bf = backup_dir / fname
            if bf.is_file():
                shutil.copy2(bf, existing.dir / fname)
        raise
    finally:
        anchor_copy.unlink(missing_ok=True)


def select_prompt_for_chunk(profile: VoiceProfile, chunk) -> tuple[str, str, str]:
    """Select `(style_slot, prompt_wav, prompt_text)` matching a `SpeechChunk`'s intent & director tags.

    Falls back to `("default", profile.prompt_wav, profile.prompt_text)` when `profile.extra["prompt_bank"]`
    is absent (preserving 100% compatibility with single-clip zero-shot profiles).
    """
    bank = (getattr(profile, "extra", None) or {}).get("prompt_bank") or {}
    if not isinstance(bank, dict) or not bank:
        return "default", profile.prompt_wav, profile.prompt_text

    hint = str(getattr(chunk, "style_hint", "") or "").lower()
    intent = str(getattr(chunk, "intent", "explain") or "explain")
    norm_obj = getattr(chunk, "normalized", None)
    has_en = bool(getattr(norm_obj, "has_english", False))

    if any(k in hint for k in ("soft intimate", "calm reflective", "deliberate unhurried")):
        order: tuple[str, ...] = ("calm",)
    elif intent == "question":
        order = ("question", "energetic", "calm")
    elif any(k in hint for k in ("upbeat", "strong emphatic", "brisk")) or intent in ("hook", "exclamation"):
        order = ("energetic", "calm")
    elif has_en:
        order = ("bilingual", "calm")
    else:
        order = ("calm",)

    if forced := getattr(chunk, "prompt_style", None):
        order = (forced,)
    for slot in order:
        entry = bank.get(slot)
        if not isinstance(entry, dict):
            continue
        wav_s = str(entry.get("wav") or "").strip()
        txt_s = str(entry.get("text") or "").strip()
        if wav_s and txt_s and Path(wav_s).is_file():
            return slot, wav_s, txt_s

    return "default", profile.prompt_wav, profile.prompt_text


def ensure_default_profiles() -> None:
    """Seed ready-to-use Vietnamese studio voices (Empire Nam + Northern/Southern presets) without GPU cost."""
    # 1. Seed official Empire Male reference if available on disk
    empire_dir = VOICES_DIR / "empire-nam"
    if not (empire_dir / "profile.json").exists() and EXISTING_EMPIRE_REF_WAV.exists():
        tx = (
            EXISTING_EMPIRE_REF_TXT.read_text(encoding="utf-8").strip()
            if EXISTING_EMPIRE_REF_TXT.exists()
            else "Mỗi điểm số đều là kết quả của hàng trăm giờ học. Mỗi thành công đều bắt đầu từ những lần tưởng chừng bỏ cuộc."
        )
        enroll_voice(
            EXISTING_EMPIRE_REF_WAV,
            display_name="Empire Host · Nam (Giọng mẫu chuẩn)",
            voice_id="empire-nam",
            transcript=tx,
            gender="male",
            accent="Nam/Bắc chuẩn",
            separate_vocals="never",
            notes="Giọng mẫu Empire đã tách nhạc nền sạch, kiểm chứng độ rõ chữ cao.",
        )

    # 2. Seed bundled clean Vietnamese studio samples from vieneu assets (zero network, zero GPU)
    try:
        import vieneu

        samples_dir = Path(vieneu.__file__).parent / "assets" / "samples"
        bundled = [
            ("tuyen-nam-bac", "Phạm Tuyên · Nam miền Bắc (Ấm, truyền cảm)", "Tuyên (nam miền Bắc).wav", "male", "Bắc"),
            ("binh-nam-bac", "Thanh Bình · Nam miền Bắc (Trẻ, tự nhiên)", "Bình (nam miền Bắc).wav", "male", "Bắc"),
            ("ly-nu-bac", "Trúc Ly · Nữ miền Bắc (Sáng, rõ chữ)", "Ly (nữ miền Bắc).wav", "female", "Bắc"),
            ("ngoc-nu-bac", "Ngọc Huyền · Nữ miền Bắc (Kể chuyện)", "Ngọc (nữ miền Bắc).wav", "female", "Bắc"),
            ("vinh-nam-nam", "Xuân Vĩnh · Nam miền Nam (Tự nhiên)", "Vĩnh (nam miền Nam).wav", "male", "Nam"),
            ("doan-nu-nam", "Thục Đoan · Nữ miền Nam (Ấm áp)", "Đoan (nữ miền Nam).wav", "female", "Nam"),
        ]
        for vid, disp, fname, gender, accent in bundled:
            if (VOICES_DIR / vid / "profile.json").exists():
                continue
            wav_p = samples_dir / fname
            txt_p = wav_p.with_suffix(".txt")
            if wav_p.exists() and txt_p.exists():
                enroll_voice(
                    wav_p,
                    display_name=disp,
                    voice_id=vid,
                    transcript=txt_p.read_text(encoding="utf-8").strip(),
                    gender=gender,
                    accent=accent,
                    separate_vocals="never",
                    notes="Giọng thu âm phòng thu chuẩn bản xứ (VieNeu-TTS sample).",
                    extra={
                        "source_type": "vieneu_v1_sample",
                        "license": "CC BY-NC 4.0 (non-commercial; credit pnnbao-ump)",
                        "repo_url": "https://huggingface.co/pnnbao-ump/VieNeu-TTS",
                    },
                )
    except Exception:
        pass
