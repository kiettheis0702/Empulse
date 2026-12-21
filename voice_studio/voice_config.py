"""Adapt portable voice settings to Studio's synthesis engines."""
from __future__ import annotations

from typing import TYPE_CHECKING

from voicecard.card import Tuning, has_card, load_card
from voicecard.resolve import DUB_TEMPO, ResolvedVoice, Selection, Source, resolve_voice
from voicecard.studio_voices import studio_shortcut

if TYPE_CHECKING:
    from .engines.base import SynthesisConfig


def build_synthesis_config(resolved: ResolvedVoice, **extra) -> SynthesisConfig:
    """Add operation-specific controls such as duration, seed and bilingual mode."""
    from .engines.base import SynthesisConfig

    values = resolved.to_dict()
    for key in ("voice_id", "source", "base_tempo_dub"):
        del values[key]
    return SynthesisConfig(**{**values, **extra})
