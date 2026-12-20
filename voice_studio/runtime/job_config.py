"""Single adapter for queued synthesis, matching /v1/studio/synthesize defaults."""
from vidgen.studio_voices import default_pause_scale, settings, shortcut_engine, studio_shortcut

from ..config import VOICES_DIR
from ..engines.base import SynthesisConfig


def build_job_config(voice: str, overrides: dict) -> tuple[str, SynthesisConfig, dict]:
    voice = studio_shortcut(voice, VOICES_DIR) or voice
    engine = overrides.get("engine") or shortcut_engine(voice, VOICES_DIR)
    tuning = settings(voice, engine, VOICES_DIR)
    preset = overrides.get("style_preset", "studio")
    resolved = dict(
        engine=engine, style_preset=preset, tempo=overrides.get("tempo", 1.0),
        pause_scale=overrides.get("pause_scale", default_pause_scale(voice, engine, preset, VOICES_DIR)),
        candidates_per_chunk=overrides.get("candidates_per_chunk", tuning.candidates),
        enable_asr_rerank=overrides.get("enable_asr_rerank", True),
        bilingual_mode=overrides.get("bilingual_mode", "auto_switch"),
    )
    cfg = SynthesisConfig(
        **resolved, cfg_scale=tuning.cfg_scale, inference_timesteps=tuning.steps,
        temperature=tuning.temperature, top_k=tuning.top_k, prompt_style=tuning.prompt_style,
    )
    return voice, cfg, {"voice_id": voice, **resolved}
