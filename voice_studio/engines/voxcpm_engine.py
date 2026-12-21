"""VoxCPM2 Studio Engine (48 kHz) with LoRA support & Auto-Bilingual Mode Switching."""
from __future__ import annotations

import json
import os
import re
import time
import warnings
from pathlib import Path
from typing import TYPE_CHECKING, Any

import librosa
import numpy as np
import torch

from ..chunker import SpeechChunk
from ..config import check_hardware, release_gpu_memory, resolve_voxcpm2_path
from ..enroll import VoiceProfile, select_prompt_for_chunk
from ..normalizer import TextSpan
from .base import CandidateTake, SynthesisConfig
from vidgen.voice_card import load_card

try:
    from voxcpm import VoxCPM
    from voxcpm.model import voxcpm2 as voxcpm2_module
    from voxcpm.model.voxcpm2 import LoRAConfig
except Exception:
    VoxCPM = None  # type: ignore[assignment,misc]
    voxcpm2_module = None  # type: ignore[assignment]
    LoRAConfig = None  # type: ignore[assignment,misc]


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


class _EstimatorReplay:
    """Replay only the fixed-shape denoiser. Noise, CFG and stopping stay in VoxCPM2."""

    def __init__(self, forward):
        self.forward = forward
        self.graph = None
        self.disabled = False
        self.calls = 0

    def _capture(self, args):
        stream = torch.cuda.Stream(device=args[0].device)
        stream.wait_stream(torch.cuda.current_stream())
        with torch.cuda.stream(stream):
            self.buffers = [x.clone() for x in args]
            for _ in range(3):
                self.forward(*self.buffers)
        torch.cuda.current_stream().wait_stream(stream)
        graph = torch.cuda.CUDAGraph()
        with torch.cuda.graph(graph, stream=stream, capture_error_mode="thread_local"):
            self.output = self.forward(*self.buffers)
        self.graph = graph

    def __call__(self, *args, **kwargs):
        if (self.disabled or kwargs or not args or not torch.is_inference_mode_enabled()
                or not all(torch.is_tensor(x) and x.is_cuda for x in args)):
            return self.forward(*args, **kwargs)
        try:
            if self.graph is None:
                self._capture(args)
            if len(args) != len(self.buffers) or any(
                a.shape != b.shape or a.dtype != b.dtype or a.device != b.device
                for a, b in zip(args, self.buffers)
            ):
                return self.forward(*args)
            for buf, value in zip(self.buffers, args):
                buf.copy_(value)
            self.graph.replay()
            if self.calls < 6:
                expected = self.forward(*args)
                if not torch.equal(self.output, expected):
                    self.disabled = True
                    self.graph = None
                    warnings.warn("VoxCPM2 CUDA graph mismatch, reverting to eager inference.")
                    return expected
            self.calls += 1
            return self.output.clone()
        except RuntimeError as exc:
            self.disabled = True
            self.graph = None
            warnings.warn(f"VoxCPM2 CUDA graph unavailable, reverting to eager inference: {exc}")
            return self.forward(*args)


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
        self.lora_report: dict | None = None  # {"path", "loaded", "skipped"} after a verified LoRA load
        self._has_lora_layers: bool = False
        self._loaded_lora_cfg_dict: dict | None = None
        self._loaded_lora_weights_path: str | None = None
        self._lora_enabled: bool = False
        self._replay: _EstimatorReplay | None = None

    @staticmethod
    def _parse_lora_config(lora_path_str: str) -> tuple[Path, Any, dict]:
        cls_lora = LoRAConfig
        if cls_lora is None:
            from voxcpm.model.voxcpm2 import LoRAConfig as cls_lora

        lp = Path(lora_path_str)
        if not lp.exists():
            raise FileNotFoundError(f"Không tìm thấy LoRA checkpoint: {lp}")
        cfg_dict = {"enable_lm": True, "enable_dit": True, "enable_proj": False, "r": 32, "alpha": 32}
        cfg_file = (lp / "lora_config.json") if lp.is_dir() else (lp.parent / "lora_config.json")
        if cfg_file.exists():
            info = json.loads(cfg_file.read_text(encoding="utf-8"))
            base_model = str(info.get("base_model") or "").strip()
            if base_model and base_model.replace("\\", "/").rstrip("/").split("/")[-1].lower() != "voxcpm2":
                raise RuntimeError(
                    f"LoRA '{lp}' được train cho base_model={base_model}, không phải openbmb/VoxCPM2."
                )
            if isinstance(info.get("lora_config"), dict):
                cfg_dict = dict(info["lora_config"])
        return lp, cls_lora(**cfg_dict), cfg_dict

    def load(self) -> None:
        if self.model is not None:
            return
        check_hardware(min_free_ram_gib=3.5)
        cls_vox = VoxCPM
        mod_v2 = voxcpm2_module
        if cls_vox is None:
            from voxcpm import VoxCPM as cls_vox
        if mod_v2 is None:
            from voxcpm.model import voxcpm2 as mod_v2
        from .voxcpm_loader import low_memory_voxcpm2_from_local

        lora_cfg = None
        lora_ckpt_str: str | None = None
        cfg_dict: dict | None = None
        if self.lora_path:
            lp, lora_cfg, cfg_dict = self._parse_lora_config(self.lora_path)
            lora_ckpt_str = str(lp)

        orig_from_local = mod_v2.VoxCPM2Model.__dict__["from_local"]
        mod_v2.VoxCPM2Model.__wrapped_from_local__ = mod_v2.VoxCPM2Model.from_local  # type: ignore[attr-defined]
        mod_v2.VoxCPM2Model.from_local = classmethod(low_memory_voxcpm2_from_local)
        try:
            is_local = Path(self.model_path).exists()
            self.model = cls_vox.from_pretrained(
                hf_model_id=self.model_path,
                load_denoiser=False,
                local_files_only=is_local,
                optimize=False,
                device=self.device,
                lora_config=lora_cfg,
                # Load the adapter ourselves below: upstream only prints loaded/skipped counts,
                # so a mismatched checkpoint would otherwise run silently as the base model.
                lora_weights_path=None,
            )
            self.sample_rate = int(self.model.tts_model.sample_rate)
        finally:
            mod_v2.VoxCPM2Model.from_local = orig_from_local

        self._has_lora_layers = lora_cfg is not None
        self._loaded_lora_cfg_dict = cfg_dict
        self._loaded_lora_weights_path = None
        self._lora_enabled = False
        self.lora_report = None
        if lora_ckpt_str:
            self._apply_lora_weights(lora_ckpt_str)

    def _apply_lora_weights(self, lora_ckpt_str: str) -> None:
        assert self.model is not None
        loaded, skipped = self.model.tts_model.load_lora_weights(lora_ckpt_str)
        if not loaded or skipped:
            self.unload()
            raise RuntimeError(
                f"LoRA '{lora_ckpt_str}' không khớp VoxCPM2: nạp {len(loaded)} tensor, bỏ qua {len(skipped)} "
                f"(ví dụ {list(skipped)[:3]}). Kiểm tra r/alpha/enable_* trong lora_config.json."
            )
        if hasattr(self.model.tts_model, "set_lora_enabled"):
            self.model.tts_model.set_lora_enabled(True)
        self._loaded_lora_weights_path = str(Path(lora_ckpt_str).resolve())
        self._lora_enabled = True
        self.lora_report = {"path": lora_ckpt_str, "loaded": len(loaded), "skipped": len(skipped)}

    def use_lora(self, target_lora_path: str | None) -> None:
        """Dynamically enable, disable, or swap Speaker LoRA per utterance in multi-speaker dialogue."""
        if self.model is None:
            self.lora_path = target_lora_path
            return
        if not target_lora_path:
            if self._has_lora_layers and self._lora_enabled:
                if hasattr(self.model.tts_model, "set_lora_enabled"):
                    self.model.tts_model.set_lora_enabled(False)
                self._lora_enabled = False
            return
        lp, _, cfg_dict = self._parse_lora_config(target_lora_path)
        resolved = str(lp.resolve())
        if not self._has_lora_layers or cfg_dict != self._loaded_lora_cfg_dict:
            # Architecture rank/alpha changed (or engine initially loaded without LoRA layers): reload once
            self.unload()
            self.lora_path = str(lp)
            self.load()
            return
        if self._loaded_lora_weights_path == resolved:
            if not self._lora_enabled:
                if hasattr(self.model.tts_model, "set_lora_enabled"):
                    self.model.tts_model.set_lora_enabled(True)
                self._lora_enabled = True
            return
        self._apply_lora_weights(str(lp))

    def unload(self) -> None:
        self._release_replay()
        self._prompt_caches.clear()
        self._has_lora_layers = False
        self._loaded_lora_cfg_dict = None
        self._loaded_lora_weights_path = None
        self._lora_enabled = False
        if self.model is not None:
            del self.model
            self.model = None
        release_gpu_memory()

    def _release_replay(self) -> None:
        if self._replay is not None:
            estimator = self.model.tts_model.feat_decoder.estimator
            if estimator.forward is self._replay:
                del estimator.forward
            self._replay = None

    def _configure_replay(self, profile: VoiceProfile) -> None:
        # Only the two tested local profiles, without adapters or custom model hooks.
        if (load_card(profile.dir.parent, profile.voice_id).tags.get("cuda_graph") is not True or self.device != "cuda" or self._has_lora_layers
                or os.getenv("VOICE_STUDIO_CUDA_GRAPH", "1") != "1"):
            self._release_replay()
            return
        if self._replay is not None:
            return
        decoder = getattr(self.model.tts_model, "feat_decoder", None)
        estimator = getattr(decoder, "estimator", None)
        if estimator is None or estimator.training or "forward" in vars(estimator):
            return
        if torch.cuda.mem_get_info()[0] < 768 * 1024**2:
            return
        self._replay = _EstimatorReplay(estimator.forward)
        estimator.forward = self._replay

    def _get_caches(
        self,
        profile: VoiceProfile,
        chunk: SpeechChunk | None = None,
    ) -> tuple[dict, dict, str]:
        """Return `(full_continuation_cache, ref_only_cache, style_slot)` for a VoiceProfile & SpeechChunk.

        All style slots share the exact same pooled `reference_48k.wav` timbre cache so speaker identity
        stays 100% locked across the video while prosodic continuation adapts to hook/question/calm clauses.
        """
        assert self.model is not None
        slot, prompt_wav_s, prompt_txt_s = (
            select_prompt_for_chunk(profile, chunk)
            if chunk is not None
            else ("default", profile.prompt_wav, profile.prompt_text)
        )
        p_path = Path(prompt_wav_s)
        if not p_path.is_file():
            p_path = Path(profile.prompt_wav)
            prompt_txt_s = profile.prompt_text
            slot = "default"
        if not p_path.is_file():
            raise FileNotFoundError(f"Không tìm thấy file câu mẫu prompt_wav: {p_path}")
        r_path = Path(profile.reference_wav)
        if not r_path.is_file():
            r_path = p_path
        cache_key = (
            f"{profile.voice_id}|{slot}|{p_path.stat().st_mtime_ns}|"
            f"{r_path.stat().st_mtime_ns}|{prompt_txt_s}"
        )
        if cache_key in self._prompt_caches:
            fc, rc = self._prompt_caches[cache_key]
            return fc, rc, slot

        # Crucial fix: ensure trailing space after prompt_text so VoxCPM2 token concatenation
        # (`prompt_text + target_text`) never merges the last word of prompt with first target word.
        p_text = prompt_txt_s.strip()
        if p_text and not p_text.endswith((".", "!", "?", ",", ";", ":")):
            p_text += "."
        p_text += " "

        full_cache = self.model.tts_model.build_prompt_cache(
            prompt_text=p_text,
            prompt_wav_path=str(p_path),
            reference_wav_path=str(r_path),
            trim_silence_vad=False,
        )
        ref_only_cache = {
            "ref_audio_feat": full_cache["ref_audio_feat"],
            "mode": "reference",
        }
        self._prompt_caches[cache_key] = (full_cache, ref_only_cache)
        return full_cache, ref_only_cache, slot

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

    _VI_UNSPLITTABLE_TAILS = {
        "cùng", "tại", "với", "của", "về", "như", "là", "trong", "cho", "đến",
        "từ", "ở", "theo", "bằng", "qua", "bởi", "gồm", "nhờ", "và", "hay",
        "hoặc", "bộ", "trúc", "đề", "cụm", "mục", "kênh", "nhóm", "đội", "câu",
    }

    @classmethod
    def _can_cleanly_split_bilingual(cls, spans: list[TextSpan]) -> bool:
        """Only splice separate Vi + En waveforms when there is an explicit syntactic/clause boundary
        (e.g. `Ví dụ ta có câu: <en>She is looking forward to hearing from you.</en>`) or a standalone
        >=4-word English clause. Never cut mid-prepositional phrase (`... quay trở lại cùng Empire Team!`),
        because single-pass synthesis preserves seamless co-articulation without a pitch drop."""
        if len(spans) != 2:
            return False
        for sp in spans:
            words = [w for w in re.split(r"\s+", sp.text.strip()) if re.search(r"[\wÀ-ỹ]", w)]
            if sp.lang == "vi" and len(words) < 3:
                return False
            if sp.lang == "en" and len(words) < 2:
                return False

        first, second = spans[0], spans[1]
        if first.lang == "vi" and second.lang == "en":
            vi_trim = first.text.strip()
            has_clause_punct = vi_trim.endswith((":", ",", ";", ".", "!", "?", "—", "–", "..."))
            en_words = [w for w in re.split(r"\s+", second.text.strip()) if re.search(r"[A-Za-z]", w)]
            last_vi_tok = re.sub(r"[^\wÀ-ỹ]", "", vi_trim.split()[-1]).lower() if vi_trim.split() else ""
            if not has_clause_punct and (last_vi_tok in cls._VI_UNSPLITTABLE_TAILS or len(en_words) < 4):
                return False
        return True

    @classmethod
    def _should_use_bilingual_ref(cls, spans: list[TextSpan], config: SynthesisConfig) -> bool:
        """Decide whether an inline code-switched clause warrants full `bilingual_ref` mode.

        Short proper nouns (1–2 English words like 'Empire Team', 'ChatGPT', 'IELTS', 'iPhone' in a
        Vietnamese sentence) stay in `continuation` mode so speaker prosody & timbre never jump mid-video.
        Dense bilingual sentences (>= `bilingual_min_en_words` or >= `bilingual_min_en_ratio`) use `bilingual_ref`.
        """
        if config.bilingual_mode == "continuation_only":
            return False
        en_words = 0
        total_words = 0
        for sp in spans:
            toks = [w for w in re.split(r"\s+", sp.text.strip()) if re.search(r"[\wÀ-ỹ]", w)]
            total_words += len(toks)
            if sp.lang == "en":
                en_words += len(toks)
        if en_words == 0:
            return False
        if config.bilingual_mode == "unified_ref":
            return True
        min_words = max(1, int(getattr(config, "bilingual_min_en_words", 3)))
        min_ratio = float(getattr(config, "bilingual_min_en_ratio", 0.30))
        return en_words >= min_words or (total_words > 0 and (en_words / total_words) >= min_ratio)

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
        """Synthesize Vi clause in Continuation mode & standalone En clause in Reference mode with smooth crossfade."""
        rendered: list[tuple[str, np.ndarray]] = []
        for idx, sp in enumerate(spans):
            txt = sp.text.strip()
            if not txt:
                continue
            if sp.lang == "vi":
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
                seg = _trim_speech_edges(raw, self.sample_rate, top_db=46.0, pad_head_ms=40.0, pad_tail_ms=55.0, fade_ms=12.0)
                rendered.append(("vi", seg))
            else:
                clean_en = txt.rstrip("!").strip()
                punct_txt = clean_en if clean_en.endswith((".", "?")) else f"{clean_en}."
                styled = f"(Calm, steady natural tone matching reference speaker pitch, clear American English) {punct_txt}"
                raw = self._gen_raw(
                    styled,
                    ref_only_cache,
                    cfg_value=min(cfg_value, 1.72),
                    timesteps=timesteps,
                    seed=seed + idx * 13,
                )
                seg = _trim_speech_edges(raw, self.sample_rate, top_db=46.0, pad_head_ms=25.0, pad_tail_ms=85.0, fade_ms=12.0)
                rendered.append(("en", seg))

        if not rendered:
            return np.zeros(int(0.2 * self.sample_rate), dtype=np.float32)

        vi_rms_vals = [_voiced_rms(seg) for lang, seg in rendered if lang == "vi" and len(seg) > 0]
        target_rms = (float(np.mean(vi_rms_vals)) * 0.93) if vi_rms_vals else _voiced_rms(rendered[0][1])

        rng = np.random.default_rng(seed)
        bridge_gap = rng.normal(0.0, 4e-5, size=int(0.028 * self.sample_rate)).astype(np.float32)
        pieces: list[np.ndarray] = []
        for i, (lang, seg) in enumerate(rendered):
            if lang == "en" and vi_rms_vals:
                cur_rms = _voiced_rms(seg)
                gain = float(np.clip(target_rms / max(cur_rms, 1e-5), 0.68, 1.40))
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
        self._configure_replay(profile)
        full_cache, ref_only_cache, slot = self._get_caches(profile, chunk)
        slot_suffix = f"[{slot}]" if slot != "default" else ""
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
            mode_used = f"voxcpm2:bilingual_splice{slot_suffix}"
        elif self._should_use_bilingual_ref(spans, config):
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
            mode_used = f"voxcpm2:continuation{slot_suffix}"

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
