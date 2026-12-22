"""Shared data structures for multi-engine synthesis and candidate reranking."""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Literal

import numpy as np


@dataclass
class SynthesisConfig:
    engine: Literal["voxcpm2", "vieneu"] = "voxcpm2"
    prompt_style: str | None = None
    # VoxCPM2 controls
    cloning_mode: Literal["auto", "continuation", "controllable"] = "auto"
    bilingual_mode: Literal["auto_switch", "unified_ref", "continuation_only"] = "auto_switch"
    bilingual_min_en_words: int = 3         # Minimum English words before switching whole clause to bilingual_ref
    bilingual_min_en_ratio: float = 0.30    # Or minimum English word ratio (0..1) for bilingual_ref switch
    cfg_scale: float | None = None          # None -> use chunk's intent-recommended CFG
    inference_timesteps: int = 24           # 20–30 gives studio clarity on RTX 5070
    style_instruction: str = ""             # Optional global style instruction (for controllable mode)
    # VieNeu v3 Turbo controls
    temperature: float = 0.78
    top_k: int = 25
    top_p: float = 0.95
    # Quality, Style Preset & Reranking controls
    style_preset: Literal["studio", "tiktok-viral", "edu-clear", "story-podcast"] = "studio"
    tempo: float = 1.0                      # Pitch-preserving speaking speed multiplier (0.85..1.25)
    candidates_per_chunk: int = 2           # Best-of-N candidates generated & scored per chunk
    enable_asr_rerank: bool = True          # Verify pronunciation via Whisper-large-v3-turbo
    naturalness_rerank: bool = False
    base_seed: int = 42
    pause_scale: float = 1.0                # Multiplier on natural inter-clause pauses
    target_duration_sec: float | None = None  # Optional exact target duration (elastic pauses + bounded atempo)
    strict_duration: bool = False             # Fail instead of overflowing/underflowing target_duration
    level_chunks: bool = True               # Equalize voiced RMS across chunks (±0.4 dB) before mastering
    master_audio: bool = True               # Apply EQ/compressor/LUFS mastering
    watermark: bool = True                  # Keep VieNeu's inaudible provenance watermark (needs resemble-perth)


@dataclass(frozen=True)
class EnglishSpan:
    text: str
    heard: str
    start: float
    end: float
    verdict: Literal["ok", "suspect", "unmeasured"]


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
    cer_score: float = 0.0                  # Character error rate vs script (display only; lower is better)
    syllable_errors: float = 0.0            # Weighted wrong/missing/extra syllables (tone errors count 1.0)
    en_near_miss: int = 0                   # Count of English words with phonetic near-miss ('phrasal' -> 'freso')
    timbre_similarity: float | None = None  # ECAPA speaker cosine vs reference; None = not measured
    acoustic_penalty: float = 0.0           # Penalty for clipping, runaway duration, or truncation
    total_score: float = 100.0              # Higher is better
    naturalness: float | None = None
    needs_review: bool = False
    word_times: list[tuple[float, float]] = field(default_factory=list)
    qa_notes: list[str] = field(default_factory=list)
    english_spans: list[EnglishSpan] = field(default_factory=list)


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
    voice_id: str | None = None
    speaker_label: str | None = None
    tempo_mul: float = 1.0
    gain_db: float = 0.0
    lead_pause_sec: float = 0.0
    explicit_pause_after: bool = False
    overlap_prev_sec: float = 0.0
    cfg_max: float | None = None
