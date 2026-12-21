"""VieNeu-TTS v3 Turbo Engine (48 kHz) — Native 10,000h Vietnamese-English Bilingual TTS."""
from __future__ import annotations

import os
import tempfile
import time
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
import torch

from voicecard.studio_voices import native_vieneu_preset

from ..chunker import SpeechChunk
from ..config import TEMP_DIR, check_hardware, release_gpu_memory
from ..enroll import VoiceProfile, select_prompt_for_chunk
from .base import CandidateTake, SynthesisConfig


def vieneu_watermark_status() -> str:
    """Return real runtime status of Resemble Perth 48 kHz watermarking inside VieNeu."""
    import warnings

    try:
        with warnings.catch_warnings():
            warnings.filterwarnings("ignore", message="pkg_resources is deprecated", category=UserWarning)
            import perth
    except ImportError:
        return "unavailable (resemble-perth not installed)"
    if getattr(perth, "PerthImplicitWatermarker", None) is None:
        return "unavailable (perth lacks PerthImplicitWatermarker — pin setuptools<81)"
    return "resemble-perth (active)"


def _safe_preclean_on_d_drive(
    ref_audio: str | Path,
    *,
    top_db: int = 30,
    out_path: str | Path | None = None,
) -> str:
    """Override VieNeu's default `~/.cache/vieneu/tmp` precleaner so temp files stay strictly on D:\\."""
    src = Path(ref_audio)
    if not src.exists():
        return str(src)
    wav, sr = sf.read(str(src), dtype="float32", always_2d=False)
    if getattr(wav, "ndim", 1) > 1:
        wav = wav.mean(axis=1)
    wav = np.asarray(wav, dtype=np.float32)
    wav_trimmed, _ = librosa.effects.trim(wav, top_db=top_db)

    if out_path is None:
        TEMP_DIR.mkdir(parents=True, exist_ok=True)
        fd, tmp_p = tempfile.mkstemp(prefix="vieneu_ref_", suffix=".wav", dir=str(TEMP_DIR))
        os.close(fd)
        out_path = Path(tmp_p)
    sf.write(str(out_path), wav_trimmed, sr)
    return str(out_path)


class VieNeuV3TurboEngine:
    """Wrapper around `pnnbao-ump/VieNeu-TTS-v3-Turbo` (48 kHz) with zero-shot cloning & GPU support."""

    def __init__(self, device: str = "auto") -> None:
        self.device = device
        self.tts = None
        self.sample_rate: int = 48000
        self._enrolled_ids: set[str] = set()

    def load(self) -> None:
        if self.tts is not None:
            return
        check_hardware(min_free_ram_gib=3.0)
        from vieneu import Vieneu
        from vieneu.v3turbo import V3TurboVieNeuTTS

        # Redirect temp reference precleaning to D:\AI\VoiceStudio\temp
        V3TurboVieNeuTTS._preclean_reference_audio = staticmethod(_safe_preclean_on_d_drive)

        dev = self.device
        if dev == "auto":
            dev = "cuda" if torch.cuda.is_available() else "cpu"
        # Offline CPU runs can reuse the existing PyTorch weights when ONNX is not cached.
        opts = {}
        if dev == "cpu" and os.getenv("VOICE_STUDIO_VIENEU_CPU_BACKEND") == "pytorch":
            opts["backend"] = "pytorch"
        self.tts = Vieneu(mode="v3turbo", device=dev, **opts)
        self.sample_rate = int(getattr(self.tts, "sample_rate", 48000))

    def unload(self) -> None:
        self._enrolled_ids.clear()
        if self.tts is not None:
            try:
                if getattr(self.tts, "_stream_sched", None) is not None:
                    self.tts._stream_sched = None
                if getattr(self.tts, "_batch_engine", None) is not None:
                    self.tts._batch_engine = None
            except Exception:
                pass
            del self.tts
            self.tts = None
        release_gpu_memory()

    def list_builtin_presets(self) -> list[dict[str, str]]:
        self.load()
        assert self.tts is not None
        presets = getattr(self.tts, "_preset_voices", {})
        return [
            {
                "name": name,
                "gender": info.get("gender", ""),
                "description": info.get("description", ""),
            }
            for name, info in presets.items()
        ]

    def _prepare_optimal_vieneu_ref(self, profile: VoiceProfile, src_wav: Path, slot: str = "default") -> Path:
        """Keep VieNeu v3 Turbo reference strictly in its 4.5–7.2s sweet spot with compact pauses."""
        suffix = "" if slot == "default" else f"_{slot}"
        cached_ref = profile.dir / f"vieneu_ref{suffix}_48k.wav"
        if cached_ref.exists():
            return cached_ref

        wav, sr = sf.read(str(src_wav), dtype="float32")
        if wav.ndim > 1:
            wav = wav.mean(axis=1)
        if len(wav) / sr <= 7.5:
            return src_wav

        # Compact internal silences > 0.25s down to 0.18s and take the cleanest ~6.5s window
        intervals = librosa.effects.split(wav, top_db=34, frame_length=2048, hop_length=512)
        pieces: list[np.ndarray] = []
        acc = 0
        gap = np.zeros(int(0.18 * sr), dtype=np.float32)
        for s, e in intervals:
            seg = wav[max(0, s - int(0.03 * sr)): min(len(wav), e + int(0.05 * sr))]
            if pieces:
                pieces.append(gap)
                acc += len(gap)
            pieces.append(seg)
            acc += len(seg)
            if acc >= int(6.8 * sr):
                break
        compact = np.concatenate(pieces) if pieces else wav[: int(6.8 * sr)]
        fade = min(int(0.008 * sr), len(compact) // 4)
        if fade > 1:
            compact[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
            compact[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
        sf.write(str(cached_ref), compact, sr, subtype="PCM_24")
        return cached_ref

    def _ensure_enrolled(self, profile: VoiceProfile, chunk: SpeechChunk | None = None) -> tuple[str, str]:
        assert self.tts is not None
        # Native fast-path: if profile maps to one of VieNeu v3 Turbo's 25 curated studio presets,
        # use its exact built-in 48kHz speaker_emb + codec tokens without re-encoding loss!
        native_preset = (profile.extra or {}).get("vieneu_preset")
        presets = getattr(self.tts, "_preset_voices", {}) or {}
        expected = native_vieneu_preset(profile.voice_id, profile.dir.parent)
        if expected and (native_preset != expected or expected not in presets):
            raise ValueError(
                f"Cần đúng preset VieNeu '{expected}' cho {profile.voice_id}. "
                "Kiểm tra extra.vieneu_preset và phiên bản vieneu trong requirements-lock.txt."
            )
        if native_preset and native_preset in presets:
            return str(native_preset), "default"

        slot, p_wav, _ = (
            select_prompt_for_chunk(profile, chunk)
            if chunk is not None
            else ("default", profile.prompt_wav, profile.prompt_text)
        )
        reg_name = f"clone_{profile.voice_id}" if slot == "default" else f"clone_{profile.voice_id}_{slot}"
        if reg_name not in self._enrolled_ids:
            opt_ref = self._prepare_optimal_vieneu_ref(profile, Path(p_wav), slot=slot)
            self.tts.add_voice(
                reg_name,
                opt_ref,
                denoise=False,
                use_ref_codes=True,
                description=f"{profile.display_name} ({slot})",
                gender=profile.gender,
                save=False,
            )
            self._enrolled_ids.add(reg_name)
        return reg_name, slot

    def synthesize_take(
        self,
        chunk: SpeechChunk,
        profile: VoiceProfile,
        config: SynthesisConfig,
        *,
        seed: int,
        temp_override: float | None = None,
    ) -> CandidateTake:
        self.load()
        assert self.tts is not None
        reg_name, slot = self._ensure_enrolled(profile, chunk)

        torch.manual_seed(int(seed))
        if torch.cuda.is_available():
            torch.cuda.manual_seed_all(int(seed))
        np.random.seed(int(seed) % (2 ** 31 - 1))

        temp = float(temp_override if temp_override is not None else config.temperature)
        t0 = time.perf_counter()
        # Note: pass chunk.raw_text (after abbreviation/STEM expansion via vieneu_text? Wait:
        # vieneu_text already normalized numbers to words & preserved <en>...</en> and [cười]!).
        wav = self.tts.infer(
            text=chunk.normalized.vieneu_text,
            voice=reg_name,
            denoise=False,
            use_ref_codes=True,
            temperature=temp,
            top_k=int(config.top_k),
            top_p=float(config.top_p),
            apply_watermark=bool(config.watermark),
            batch_size=1,
        )
        samples = np.asarray(wav, dtype=np.float32).reshape(-1)
        if len(samples) > 0:
            _, (s, e) = librosa.effects.trim(samples, top_db=48, frame_length=1024, hop_length=256)
            s = max(0, int(s) - int(0.06 * self.sample_rate))
            e = min(len(samples), int(e) + int(0.16 * self.sample_rate))
            samples = samples[s:e].copy()
            fade = min(int(0.008 * self.sample_rate), len(samples) // 4)
            if fade > 1:
                samples[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
                samples[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

        elapsed = time.perf_counter() - t0
        mode_s = "vieneu:v3turbo" if slot == "default" else f"vieneu:v3turbo[{slot}]"
        return CandidateTake(
            seed=seed,
            cfg_value=round(temp, 2),
            samples=samples,
            sample_rate=self.sample_rate,
            duration_sec=round(len(samples) / self.sample_rate, 3),
            generation_sec=round(elapsed, 3),
            mode_used=mode_s,
        )
