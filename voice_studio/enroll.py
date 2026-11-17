"""Zero-Friction Voice Enrollment ("Input Any Audio/Video -> Ready-to-Clone Voice Profile").

Accepts any audio or video file (.wav, .mp3, .m4a, .flac, .ogg, .mp4, .mkv, .mov, .webm):
1. Extracts uncompressed 48 kHz mono/stereo audio via FFmpeg.
2. Automatically probes for background music/noise and isolates clean vocals via GPU HDemucs
   ONLY when BGM/noise exceeds threshold (preserving pristine studio harmonics when already clean).
3. Applies 65 Hz rumble high-pass filter, extracts natural room-tone floor, and segments speech
   utterances to automatically pick:
   - `prompt_clip.wav` (6–11s clean utterance with verified verbatim transcript for Continuation/VieNeu)
   - `reference_timbre.wav` (8–16s clean speech bank for VoxCPM2 speaker timbre encoder)
4. Transcribes `prompt_clip.wav` offline using local `whisper-large-v3-turbo` (if transcript not supplied).
5. Saves a reusable `VoiceProfile` under `D:\\AI\\VoiceStudio\\voices\\<voice_id>\\`.
"""
from __future__ import annotations

import hashlib
import json
import re
import shutil
import subprocess
import time
import unicodedata
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Literal

import librosa
import numpy as np
import scipy.signal as spsig
import soundfile as sf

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

    def save(self) -> Path:
        self.dir.mkdir(parents=True, exist_ok=True)
        out = self.dir / "profile.json"
        out.write_text(json.dumps(asdict(self), ensure_ascii=False, indent=2), encoding="utf-8")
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
        vid = slugify_voice_id(str(voice_id_or_path))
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


def _score_prompt_candidate(seg: np.ndarray, sr: int) -> float:
    """Score a speech segment for voice cloning prompt suitability (ideal: 6.0–10.5s, steady RMS, zero clip)."""
    dur = len(seg) / sr
    if dur < 2.2:
        return -100.0
    # Bell-curve preference centered around 8.0 seconds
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
    clipped_frac = float(np.mean(np.abs(seg) >= 0.985))
    clip_penalty = clipped_frac * 200.0

    # Active voiced ratio inside the candidate
    sub = librosa.effects.split(seg, top_db=32, frame_length=1024, hop_length=256)
    voiced_len = sum(int(b - a) for a, b in sub)
    voiced_ratio = voiced_len / max(len(seg), 1)
    density_score = voiced_ratio * 5.0

    return dur_score + density_score - clip_penalty


def transcribe_clip_verbatim(audio_path: Path, language: str = "vietnamese") -> str:
    """Transcribe a short reference clip using local Whisper-large-v3-turbo."""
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
        samples, sr = sf.read(str(audio_path), dtype="float32")
        if samples.ndim > 1:
            samples = samples.mean(axis=1)
        out = asr(
            {"array": samples, "sampling_rate": sr},
            batch_size=1,
            num_workers=0,
            return_timestamps=False,
            generate_kwargs={"language": language, "task": "transcribe", "num_beams": 5},
        )
        return str(out.get("text", "")).strip()
    finally:
        del asr
        release_gpu_memory()


def _apply_micro_fade(samples: np.ndarray, sr: int, ms: float = 8.0) -> np.ndarray:
    out = samples.copy()
    n = min(int(sr * ms / 1000.0), len(out) // 4)
    if n > 1:
        out[:n] *= np.linspace(0.0, 1.0, n, dtype=np.float32)
        out[-n:] *= np.linspace(1.0, 0.0, n, dtype=np.float32)
    return out


def enroll_voice(
    media_path: str | Path,
    *,
    display_name: str | None = None,
    voice_id: str | None = None,
    transcript: str | None = None,
    gender: str = "auto",
    accent: str = "Bắc",
    separate_vocals: Literal["auto", "always", "never"] = "auto",
    lora_path: str | Path | None = None,
    notes: str = "",
) -> VoiceProfile:
    """End-to-end enrollment: drop ANY audio/video file and get a ready-to-synthesize VoiceProfile."""
    src = Path(media_path).resolve()
    if not src.exists():
        raise FileNotFoundError(f"Không tìm thấy file giọng mẫu: {src}")

    name = (display_name or src.stem).strip()
    vid = slugify_voice_id(voice_id or name)
    profile_dir = VOICES_DIR / vid
    profile_dir.mkdir(parents=True, exist_ok=True)

    # 1. Decode input media to temporary 44.1 kHz stereo WAV on D:
    tmp_hash = hashlib.sha1(f"{src}|{src.stat().st_mtime_ns}".encode("utf-8")).hexdigest()[:12]
    tmp_stereo = TEMP_DIR / f"enroll_{vid}_{tmp_hash}_44k.wav"
    try:
        _extract_audio_44k_stereo(src, tmp_stereo)
        sep_mode = "always" if (separate_vocals == "auto" and src.suffix.lower() in VIDEO_EXTS) else separate_vocals
        mono_raw, raw_sr, used_sep, bgm_ratio = _separate_vocals_hdemucs(tmp_stereo, mode=sep_mode)
    finally:
        if tmp_stereo.exists():
            tmp_stereo.unlink(missing_ok=True)

    # 2. High-pass & resample to 48 kHz studio mono
    wav_48k = _highpass_and_normalize(mono_raw, raw_sr, target_sr=48000)
    sr = 48000

    # 3. Segment utterances, pick best prompt_clip (6–11s) & reference_timbre (up to 16s)
    segments, room_tone, snr_db = _segment_utterances(wav_48k, sr=sr)
    scored = sorted(
        [( _score_prompt_candidate(wav_48k[s:e], sr), s, e) for s, e in segments],
        key=lambda x: x[0],
        reverse=True,
    )
    if not scored:
        best_s, best_e = 0, min(len(wav_48k), int(10.0 * sr))
    else:
        _, best_s, best_e = scored[0]

    # If user supplied exact transcript and the whole file is already short (<= 15s), keep the whole trimmed clip!
    total_dur = len(wav_48k) / sr
    if transcript and total_dur <= 15.5:
        trimmed, _ = librosa.effects.trim(wav_48k, top_db=36)
        prompt_samples = _apply_micro_fade(trimmed, sr)
    else:
        prompt_samples = _apply_micro_fade(wav_48k[best_s:best_e], sr)

    # Build reference_timbre (up to ~15s of top clean speech segments for rich timbre encoding)
    ref_chunks: list[np.ndarray] = [prompt_samples]
    acc_len = len(prompt_samples)
    for _, s, e in scored[1:]:
        if acc_len >= int(14.5 * sr):
            break
        seg = _apply_micro_fade(wav_48k[s:e], sr)
        ref_chunks.extend([np.zeros(int(0.18 * sr), dtype=np.float32), seg])
        acc_len += len(seg)
    ref_samples = np.concatenate(ref_chunks)

    prompt_wav_path = profile_dir / "prompt_48k.wav"
    ref_wav_path = profile_dir / "reference_48k.wav"
    room_wav_path = profile_dir / "room_tone_48k.wav"

    sf.write(str(prompt_wav_path), prompt_samples, sr, subtype="PCM_24")
    sf.write(str(ref_wav_path), ref_samples, sr, subtype="PCM_24")
    sf.write(str(room_wav_path), room_tone, sr, subtype="PCM_24")

    # 4. Transcribe prompt_clip verbatim if transcript not manually provided
    raw_tx = (transcript or "").strip()
    if not raw_tx:
        raw_tx = transcribe_clip_verbatim(prompt_wav_path)

    # Normalize digits/symbols in prompt_text so VoxCPM2 Continuation aligns 1-to-1 with spoken syllables
    norm = VietnameseTextNormalizer().normalize(raw_tx, auto_en=False)
    clean_prompt_text = norm.voxcpm_text or raw_tx
    (profile_dir / "prompt_text.txt").write_text(clean_prompt_text, encoding="utf-8")

    # Auto-estimate gender by median F0 if "auto"
    detected_gender = gender
    if gender == "auto":
        try:
            f0 = librosa.yin(prompt_samples, fmin=70, fmax=360, sr=sr)
            voiced_f0 = f0[(f0 > 75) & (f0 < 340)]
            med_f0 = float(np.median(voiced_f0)) if len(voiced_f0) > 10 else 140.0
            detected_gender = "female" if med_f0 >= 172.0 else "male"
        except Exception:
            detected_gender = "male"

    profile = VoiceProfile(
        voice_id=vid,
        display_name=name,
        gender=detected_gender,
        accent=accent,
        source_file=str(src),
        created_at=time.strftime("%Y-%m-%dT%H:%M:%S"),
        sample_rate=sr,
        prompt_wav=str(prompt_wav_path),
        prompt_duration_sec=round(len(prompt_samples) / sr, 3),
        prompt_text=clean_prompt_text,
        raw_transcript=raw_tx,
        reference_wav=str(ref_wav_path),
        reference_duration_sec=round(len(ref_samples) / sr, 3),
        room_tone_wav=str(room_wav_path),
        vocal_separated=used_sep,
        bgm_ratio=bgm_ratio,
        snr_db=snr_db,
        lora_path=str(Path(lora_path).resolve()) if lora_path else None,
        notes=notes,
    )
    profile.save()
    return profile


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
                    notes="Giọng thu âm phòng thu chuẩn bản xứ.",
                )
    except Exception:
        pass
