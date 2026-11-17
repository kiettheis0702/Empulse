"""Shared data structures for multi-engine synthesis and candidate reranking."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

import numpy as np


@dataclass
class SynthesisConfig:
    engine: Literal["voxcpm2", "vieneu"] = "voxcpm2"
    # VoxCPM2 controls
    cloning_mode: Literal["auto", "continuation", "controllable"] = "auto"
    bilingual_mode: Literal["auto_switch", "unified_ref", "continuation_only"] = "auto_switch"
    cfg_scale: float | None = None          # None -> use chunk's intent-recommended CFG
    inference_timesteps: int = 24           # 20–30 gives studio clarity on RTX 5070
    style_instruction: str = ""             # Optional global style instruction (for controllable mode)
    # VieNeu v3 Turbo controls
    temperature: float = 0.78
    top_k: int = 25
    top_p: float = 0.95
    # Quality & Reranking controls
    candidates_per_chunk: int = 2           # Best-of-N candidates generated & scored per chunk
    enable_asr_rerank: bool = True          # Verify pronunciation via Whisper-large-v3-turbo
    base_seed: int = 42
    pause_scale: float = 1.0                # Multiplier on natural inter-clause pauses
    master_audio: bool = True               # Apply broadcast EQ/compressor/-16 LUFS mastering


@dataclass
class CandidateTake:
    seed: int
    cfg_value: float
    samples: np.ndarray
    sample_rate: int
    duration_sec: float
    generation_sec: float
    mode_used: str
    # Populated during Stage 3 QA/Reranking
    asr_text: str = ""
    cer_score: float = 0.0                  # Lower is better (0.0 = exact match)
    acoustic_penalty: float = 0.0           # Penalty for clipping, runaway duration, or truncation
    total_score: float = 100.0              # Higher is better
    qa_notes: list[str] = field(default_factory=list)


@dataclass
class ChunkSynthResult:
    chunk_index: int
    scene_id: str | None
    raw_text: str
    normalized_text: str
    intent: str
    pause_after: float
    selected: CandidateTake
    alternatives: list[CandidateTake] = field(default_factory=list)
