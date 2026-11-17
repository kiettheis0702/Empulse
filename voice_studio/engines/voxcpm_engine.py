"""VoxCPM2 Studio Engine (48 kHz) with LoRA support & Auto-Bilingual Mode Switching."""
from __future__ import annotations

import json
import re
import time
from pathlib import Path

import librosa
import numpy as np
import torch
from voxcpm import VoxCPM
from voxcpm.model import voxcpm2 as voxcpm2_module
from voxcpm.model.voxcpm2 import LoRAConfig

from ..chunker import SpeechChunk
from ..config import check_hardware, release_gpu_memory, resolve_voxcpm2_path
from ..enroll import VoiceProfile
from ..normalizer import TextSpan
from .base import CandidateTake, SynthesisConfig
from .voxcpm_loader import low_memory_voxcpm2_from_local


def _voiced_rms(samples: np.ndarray, top_db: float = 34.0) -> float:
    if len(samples) == 0:
        return 1e-4
    intervals = librosa.effects.split(samples, top_db=top_db, frame_length=1024, hop_length=256)
    if len(intervals) == 0:
        return float(np.sqrt(np.mean(samples ** 2)) + 1e-6)
    voiced = np.concatenate([samples[s:e] for s, e in intervals])
    if len(voiced) == 0:
        return float(np.sqrt(np.mean(samples ** 2)) + 1e-6)
    return float(np.sqrt(np.mean(voiced ** 2)) + 1e-6)


def _trim_speech_edges(
    samples: np.ndarray,
    sr: int,
    *,
    top_db: float = 48.0,
    pad_head_ms: float = 70.0,
    pad_tail_ms: float = 175.0,
    fade_ms: float = 10.0,
) -> np.ndarray:
    if len(samples) == 0:
        return samples
    _, (s, e) = librosa.effects.trim(samples, top_db=top_db, frame_length=1024, hop_length=256)
    head = max(0, int(s) - int(sr * pad_head_ms / 1000.0))
    tail = min(len(samples), int(e) + int(sr * pad_tail_ms / 1000.0))
    out = samples[head:tail].astype(np.float32, copy=True)
    fade_n = min(int(sr * fade_ms / 1000.0), len(out) // 4)
    if fade_n > 1:
        out[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
        out[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    return out


class VoxCPM2StudioEngine:
    """High-fidelity 48 kHz VoxCPM2 engine tailored for Vietnamese & Bilingual Speech."""

    def __init__(
        self,
        model_path: str | None = None,
        lora_path: str | None = None,
        device: str = "cuda",
    ) -> None:
        self.model_path = model_path or resolve_voxcpm2_path()
        self.lora_path = lora_path
        self.device = device if (device != "cuda" or torch.cuda.is_available()) else "cpu"
        self.model: VoxCPM | None = None
        self.sample_rate: int = 48000
        self._prompt_caches: dict[str, tuple[dict, dict]] = {}

    def load(self) -> None:
        if self.model is not None:
            return
        check_hardware(min_free_ram_gib=3.5)

        lora_cfg: LoRAConfig | None = None
        lora_ckpt_str: str | None = None
        if self.lora_path:
            lp = Path(self.lora_path)
            if not lp.exists():
                raise FileNotFoundError(f"Không tìm thấy LoRA checkpoint: {lp}")
            lora_ckpt_str = str(lp)
            cfg_file = (lp / "lora_config.json") if lp.is_dir() else (lp.parent / "lora_config.json")
            if cfg_file.exists():
                info = json.loads(cfg_file.read_text(encoding="utf-8"))
                if "lora_config" in info:
                    lora_cfg = LoRAConfig(**info["lora_config"])
            if lora_cfg is None:
                lora_cfg = LoRAConfig(enable_lm=True, enable_dit=True, enable_proj=False, r=32, alpha=32)

        orig_from_local = voxcpm2_module.VoxCPM2Model.__dict__["from_local"]
        voxcpm2_module.VoxCPM2Model.__wrapped_from_local__ = voxcpm2_module.VoxCPM2Model.from_local  # type: ignore[attr-defined]
        voxcpm2_module.VoxCPM2Model.from_local = classmethod(low_memory_voxcpm2_from_local)
        try:
            is_local = Path(self.model_path).exists()
            self.model = VoxCPM.from_pretrained(
                hf_model_id=self.model_path,
                load_denoiser=False,
                local_files_only=is_local,
                optimize=False,
                device=self.device,
                lora_config=lora_cfg,
                lora_weights_path=lora_ckpt_str,
            )
            self.sample_rate = int(self.model.tts_model.sample_rate)
        finally:
            voxcpm2_module.VoxCPM2Model.from_local = orig_from_local

    def unload(self) -> None:
        self._prompt_caches.clear()
        if self.model is not None:
            del self.model
            self.model = None
        release_gpu_memory()

    def _get_caches(self, profile: VoiceProfile) -> tuple[dict, dict]:
        """Return (full_continuation_cache, ref_only_cache) for a VoiceProfile."""
        assert self.model is not None
        cache_key = f"{profile.voice_id}|{Path(profile.prompt_wav).stat().st_mtime_ns}|{profile.prompt_text}"
        if cache_key in self._prompt_caches:
            return self._prompt_caches[cache_key]

        # Crucial fix: ensure trailing space after prompt_text so VoxCPM2 token concatenation
        # (`prompt_text + target_text`) never merges the last word of prompt with first target word.
        p_text = profile.prompt_text.strip()
        if p_text and not p_text.endswith((".", "!", "?", ",", ";", ":")):
            p_text += "."
        p_text += " "

        full_cache = self.model.tts_model.build_prompt_cache(
            prompt_text=p_text,
            prompt_wav_path=str(profile.prompt_wav),
            reference_wav_path=str(profile.reference_wav),
            trim_silence_vad=False,
        )
        ref_only_cache = {
            "ref_audio_feat": full_cache["ref_audio_feat"],
            "mode": "reference",
        }
        self._prompt_caches[cache_key] = (full_cache, ref_only_cache)
        return full_cache, ref_only_cache

    def _gen_raw(
        self,
        target_text: str,
        prompt_cache: dict,
        *,
        cfg_value: float,
        timesteps: int,
        seed: int,
    ) -> np.ndarray:
        assert self.model is not None
        word_count = max(1, len(target_text.split()))
        # Cap max_len proportionally to prevent runaway babbling while allowing natural expressive pauses
        max_len = min(max(120, word_count * 24 + 60), 900)
        wav_t, _, _ = self.model.tts_model.generate_with_prompt_cache(
            target_text=target_text,
            prompt_cache=prompt_cache,
            cfg_value=float(cfg_value),
            inference_timesteps=int(timesteps),
            seed=int(seed),
            max_len=max_len,
            retry_badcase=True,
            retry_badcase_max_times=2,
            retry_badcase_ratio_threshold=5.8,
        )
        samples = wav_t.squeeze(0).detach().cpu().numpy().astype(np.float32)
        if not np.isfinite(samples).all():
            samples = np.nan_to_num(samples, nan=0.0, posinf=0.0, neginf=0.0)
        return samples

    @staticmethod
    def _can_cleanly_split_bilingual(spans: list[TextSpan]) -> bool:
        """Only splice waveforms when there are exactly 2 clauses (e.g. Vietnamese lead-in + >=2-word
        English phrase at the end/start like `... tại Empire Team!`). Never cut around a single mid-sentence
        word (`vi -> en -> vi`), because single-pass `bilingual_ref` preserves natural co-articulation."""
        if len(spans) != 2:
            return False
        for sp in spans:
            words = [w for w in re.split(r"\s+", sp.text.strip()) if re.search(r"[\wÀ-ỹ]", w)]
            if sp.lang == "vi" and len(words) < 3:
                return False
            if sp.lang == "en" and len(words) < 2:
                return False
        return True

    def _synthesize_bilingual_spliced(
        self,
        spans: list[TextSpan],
        full_cache: dict,
        ref_only_cache: dict,
        *,
        cfg_value: float,
        timesteps: int,
        seed: int,
        en_style_hint: str,
    ) -> np.ndarray:
        """Synthesize Vi spans in Continuation mode & En spans in Reference American English mode, then RMS-match & splice."""
        rendered: list[tuple[str, np.ndarray]] = []
        for idx, sp in enumerate(spans):
            txt = sp.text.strip()
            if not txt:
                continue
            if sp.lang == "vi":
                # Ensure clean terminal clause cadence so VoxCPM2 doesn't cut off abruptly before splice
                if not txt.endswith((".", "!", "?", ",", ";", ":", "...")):
                    txt_gen = txt + ","
                else:
                    txt_gen = txt
                raw = self._gen_raw(
                    txt_gen,
                    full_cache,
                    cfg_value=cfg_value,
                    timesteps=timesteps,
                    seed=seed + idx * 7,
                )
                seg = _trim_speech_edges(raw, self.sample_rate, top_db=46.0, pad_head_ms=45.0, pad_tail_ms=80.0, fade_ms=10.0)
                rendered.append(("vi", seg))
            else:
                # Strip exclamation marks on spliced inline English phrases so pitch stays calm & matched to surrounding Vietnamese
                clean_en = txt.rstrip("!").strip()
                punct_txt = clean_en if clean_en.endswith((".", "?")) else f"{clean_en}."
                styled = f"(Calm, steady natural tone matching reference speaker pitch, clear American English) {punct_txt}"
                raw = self._gen_raw(
                    styled,
                    ref_only_cache,
                    cfg_value=min(cfg_value, 1.68),
                    timesteps=timesteps,
                    seed=seed + idx * 13,
                )
                seg = _trim_speech_edges(raw, self.sample_rate, top_db=46.0, pad_head_ms=35.0, pad_tail_ms=95.0, fade_ms=10.0)
                rendered.append(("en", seg))

        if not rendered:
            return np.zeros(int(0.2 * self.sample_rate), dtype=np.float32)

        # Match English span RMS slightly (-0.8 dB) to adjacent Vietnamese so inline English never pops louder
        vi_rms_vals = [_voiced_rms(seg) for lang, seg in rendered if lang == "vi" and len(seg) > 0]
        target_rms = (float(np.mean(vi_rms_vals)) * 0.91) if vi_rms_vals else _voiced_rms(rendered[0][1])

        bridge_gap = np.zeros(int(0.042 * self.sample_rate), dtype=np.float32)  # 42ms natural articulatory gap
        pieces: list[np.ndarray] = []
        for i, (lang, seg) in enumerate(rendered):
            if lang == "en" and vi_rms_vals:
                cur_rms = _voiced_rms(seg)
                gain = float(np.clip(target_rms / max(cur_rms, 1e-5), 0.65, 1.45))
                seg = seg * gain
            if i > 0:
                pieces.append(bridge_gap)
            pieces.append(seg)

        return np.concatenate(pieces).astype(np.float32)

    def synthesize_take(
        self,
        chunk: SpeechChunk,
        profile: VoiceProfile,
        config: SynthesisConfig,
        *,
        seed: int,
        cfg_override: float | None = None,
    ) -> CandidateTake:
        self.load()
        full_cache, ref_only_cache = self._get_caches(profile)
        cfg = float(cfg_override if cfg_override is not None else (config.cfg_scale or chunk.recommended_cfg))
        steps = int(config.inference_timesteps)

        t0 = time.perf_counter()
        spans = chunk.normalized.spans
        all_en = bool(spans) and all(s.lang == "en" for s in spans)
        has_en = chunk.normalized.has_english

        # Select optimal synthesis strategy
        if all_en:
            en_txt = chunk.normalized.voxcpm_text
            styled = f"(Native American English pronunciation, {chunk.style_hint}) {en_txt}"
            raw = self._gen_raw(styled, ref_only_cache, cfg_value=cfg, timesteps=steps, seed=seed)
            samples = _trim_speech_edges(raw, self.sample_rate)
            mode_used = "voxcpm2:reference_en"
        elif (
            has_en
            and config.bilingual_mode == "auto_switch"
            and self._can_cleanly_split_bilingual(spans)
        ):
            samples = self._synthesize_bilingual_spliced(
                spans,
                full_cache,
                ref_only_cache,
                cfg_value=cfg,
                timesteps=steps,
                seed=seed,
                en_style_hint=chunk.style_hint,
            )
            mode_used = "voxcpm2:bilingual_splice"
        elif has_en and config.bilingual_mode != "continuation_only":
            # Dense multi-term bilingual clause (e.g. multiple inline English grammar terms):
            # Reference-only mode preserves speaker timbre while avoiding Vietnamese prompt-text pull on English words.
            styled = (
                f"(Clear natural Vietnamese speech with accurate American English pronunciation on English words, steady pace) "
                f"{chunk.normalized.voxcpm_text}"
            )
            raw = self._gen_raw(styled, ref_only_cache, cfg_value=min(cfg, 1.85), timesteps=steps, seed=seed)
            samples = _trim_speech_edges(raw, self.sample_rate)
            mode_used = "voxcpm2:bilingual_ref"
        elif config.cloning_mode == "controllable":
            instr = config.style_instruction.strip() or chunk.style_hint
            styled = f"({instr}) {chunk.normalized.voxcpm_text}" if instr else chunk.normalized.voxcpm_text
            raw = self._gen_raw(styled, ref_only_cache, cfg_value=cfg, timesteps=steps, seed=seed)
            samples = _trim_speech_edges(raw, self.sample_rate)
            mode_used = "voxcpm2:controllable_ref"
        else:
            raw = self._gen_raw(
                chunk.normalized.voxcpm_text,
                full_cache,
                cfg_value=cfg,
                timesteps=steps,
                seed=seed,
            )
            samples = _trim_speech_edges(raw, self.sample_rate)
            mode_used = "voxcpm2:continuation"

        elapsed = time.perf_counter() - t0
        return CandidateTake(
            seed=seed,
            cfg_value=cfg,
            samples=samples,
            sample_rate=self.sample_rate,
            duration_sec=round(len(samples) / self.sample_rate, 3),
            generation_sec=round(elapsed, 3),
            mode_used=mode_used,
        )
