"""Single adapter for queued synthesis: every job goes through the shared voice resolver."""
from ..config import VOICES_DIR
from ..engines.base import SynthesisConfig
from ..voice_config import build_synthesis_config, resolve_voice

_RESOLVER_FIELDS = (
    "engine", "style_preset", "tempo", "pause_scale", "candidates_per_chunk", "enable_asr_rerank",
)


def build_job_config(voice: str, overrides: dict) -> tuple[str, SynthesisConfig, dict]:
    """Jobs come from the web UI, which picks voices from cards: use `selection="card"`, so choosing
    `vieneu-hai-dang` in the grid behaves like typing "Hải Đăng" on the CLI. Explicit overrides still win."""
    resolved = resolve_voice(
        voice, voices_dir=VOICES_DIR, selection="card",
        overrides={k: overrides[k] for k in _RESOLVER_FIELDS if overrides.get(k) is not None},
    )
    bilingual_mode = overrides.get("bilingual_mode") or "auto_switch"
    cfg = build_synthesis_config(resolved, bilingual_mode=bilingual_mode)
    info = {**resolved.to_dict(), "bilingual_mode": bilingual_mode}
    return resolved.voice_id, cfg, info
