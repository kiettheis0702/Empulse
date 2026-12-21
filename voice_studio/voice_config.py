"""Resolve a Studio voice without importing an engine or loading a model."""
from __future__ import annotations

import warnings
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import TYPE_CHECKING, Literal, Mapping

from vidgen.studio_voices import studio_shortcut
from vidgen.voice_card import Tuning, has_card, load_card

if TYPE_CHECKING:
    from .engines.base import SynthesisConfig

Source = Literal["override", "card", "default"]
# Default speed for timed dubs, for IDs and nicknames alike. Engine and pause still come from the card.
DUB_TEMPO = 1.15
Selection = Literal["auto", "card"]


@dataclass(frozen=True)
class ResolvedVoice:
    voice_id: str
    engine: str
    pause_scale: float
    style_preset: str
    candidates_per_chunk: int
    enable_asr_rerank: bool
    tempo: float
    cfg_scale: float | None
    inference_timesteps: int
    temperature: float
    top_k: int
    prompt_style: str | None
    base_tempo_dub: float
    source: dict[str, Source]

    def to_dict(self) -> dict:
        return asdict(self)

    @property
    def dub_preset(self) -> str:
        # Dub keeps its TikTok mastering unless the caller names a preset. This also keeps old dub cache keys.
        if self.source.get("style_preset") == "default":
            return "tiktok-viral"
        return self.style_preset


def resolve_voice(
    name_or_id: str | Path, *, voices_dir: Path, overrides: Mapping | None = None,
    selection: Selection = "auto",
) -> ResolvedVoice:
    """Both selection spellings use the card for IDs and aliases. Explicit overrides win."""
    if selection not in ("auto", "card"):
        raise ValueError("Chế độ chọn giọng phải là auto hoặc card.")
    overrides = overrides or {}
    shortcut = studio_shortcut(name_or_id, voices_dir)
    voice_id = shortcut or str(name_or_id)
    source: dict[str, Source] = {"voice_id": "card" if shortcut else "default"}

    def pick(field, default, origin: Source = "default"):
        if overrides.get(field) is not None:
            source[field] = "override"
            return overrides[field]
        source[field] = origin
        return default

    use_card = has_card(voices_dir, voice_id)
    try:
        tuning = load_card(voices_dir, voice_id, strict=True).tuning if use_card else Tuning()
    except (OSError, TypeError, ValueError, OverflowError):
        warnings.warn(f"Thẻ giọng {voice_id} lỗi. Dùng mặc định.", stacklevel=2)
        use_card, tuning = False, Tuning()
    engine = pick("engine", tuning.engine, "card" if use_card else "default")
    if engine != tuning.engine:
        tuning = Tuning()
        use_card = False

    def tuned(field, value):
        return pick(field, value, "card" if use_card and value is not None else "default")

    preset = pick("style_preset", "studio")
    pause = tuning.pause_scale_studio if preset == "studio" else None
    return ResolvedVoice(
        voice_id=voice_id, engine=engine, style_preset=preset,
        pause_scale=pick("pause_scale", 1.0) if pause is None else tuned("pause_scale", pause),
        candidates_per_chunk=tuned("candidates_per_chunk", tuning.candidates),
        enable_asr_rerank=pick("enable_asr_rerank", True),
        tempo=pick("tempo", 1.0),
        cfg_scale=tuned("cfg_scale", tuning.cfg_scale),
        inference_timesteps=tuned("inference_timesteps", tuning.steps),
        temperature=tuned("temperature", tuning.temperature),
        top_k=tuned("top_k", tuning.top_k),
        prompt_style=tuned("prompt_style", tuning.prompt_style),
        base_tempo_dub=pick("base_tempo_dub", DUB_TEMPO),
        source=source,
    )


def build_synthesis_config(resolved: ResolvedVoice, **extra) -> SynthesisConfig:
    """Add operation-specific controls such as duration, seed and bilingual mode."""
    from .engines.base import SynthesisConfig

    values = resolved.to_dict()
    for key in ("voice_id", "source", "base_tempo_dub"):
        del values[key]
    return SynthesisConfig(**{**values, **extra})
