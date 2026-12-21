"""Stage 6: Automated Dataset Builder for VoxCPM2 Vietnamese Speaker LoRA (Colab Ready).

Unified wrapper around `voice_studio.collector.harvest_media_sources` so CLI `prepare-lora`,
CLI `collect-lora`, and Gradio Studio Tab 4 share the exact same single-speaker purity gate
(ECAPA >= 0.65, fail-closed), Whisper anti-hallucination filter (`language="vietnamese"`),
optional script-guided transcripts (`script_path`: train on the exact text the speaker read),
disjoint train/val reference splitting, 15% English replay regularization, QA-approved
warm-start provenance check, clip conditioning and the official VoxCPM LoRA recipe with a
one-checkpoint-per-epoch sweep (see `voice_studio.collector`).
"""
from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Literal

import numpy as np

from .collector import SUPPORTED_MEDIA_EXTS as MEDIA_EXTS
from .collector import harvest_media_sources
from .speaker import SpeakerEncoder

__all__ = ["MEDIA_EXTS", "LoRADatasetSummary", "build_lora_dataset"]


@dataclass
class LoRADatasetSummary:
    speaker_id: str
    dataset_dir: Path
    zip_path: Path
    total_clips: int
    train_clips: int
    val_clips: int
    total_minutes: float
    recommended_steps: int


def build_lora_dataset(
    inputs: str | Path | list[str | Path],
    *,
    speaker_name: str,
    separate_vocals: Literal["auto", "always", "never"] = "auto",
    anchor_voice: str | Path | None = None,
    min_speaker_sim: float = 0.65,
    auto_cluster_speaker: bool = True,
    allow_unfiltered: bool = False,
    english_replay_ratio: float = 0.15,
    warm_start_lora: str | Path | None = None,
    allow_short_debug: bool = False,
    out_dir: Path | None = None,
    encoder: SpeakerEncoder | None = None,
    transcribe_fn: Callable[[np.ndarray, int], str] | None = None,
    progress_cb: Callable[[str], None] | None = None,
    script_path: str | Path | None = None,
    english_clips: Literal["drop", "keep"] = "drop",
) -> LoRADatasetSummary:
    raw_list = [inputs] if isinstance(inputs, (str, Path)) else list(inputs)
    effective_allow_unfiltered = allow_unfiltered or (not auto_cluster_speaker and anchor_voice is None)
    harvested = harvest_media_sources(
        raw_list,
        speaker_name=speaker_name,
        target_minutes=999.0,
        anchor_voice=anchor_voice,
        min_speaker_sim=min_speaker_sim,
        allow_unfiltered=effective_allow_unfiltered,
        separate_vocals=separate_vocals,
        english_replay_ratio=english_replay_ratio,
        allow_short_debug=allow_short_debug,
        warm_start_lora=warm_start_lora,
        out_dir=out_dir,
        encoder=encoder,
        transcribe_fn=transcribe_fn,
        progress_cb=progress_cb,
        script_path=script_path,
        english_clips=english_clips,
    )
    return LoRADatasetSummary(
        speaker_id=harvested.speaker_id,
        dataset_dir=harvested.dataset_dir,
        zip_path=harvested.zip_path,
        total_clips=harvested.target_clips + harvested.english_replay_clips,
        train_clips=harvested.train_clips,
        val_clips=harvested.val_clips,
        total_minutes=harvested.total_minutes,
        recommended_steps=harvested.recommended_steps,
    )
