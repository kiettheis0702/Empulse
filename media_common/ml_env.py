"""Shared model cache paths, environment bootstrap and Whisper GPU utilities."""
from __future__ import annotations

import gc
import os
from pathlib import Path

# Primary storage root on D: drive (27+ GB free) so C: (5 GB free) is never touched.
STUDIO_DATA_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio"))

CACHE_DIR = STUDIO_DATA_ROOT / "cache"
TAKES_CACHE_DIR = CACHE_DIR / "takes"
HF_CACHE_DIR = CACHE_DIR / "huggingface"
TORCH_CACHE_DIR = CACHE_DIR / "torch"
NUMBA_CACHE_DIR = CACHE_DIR / "numba"
TEMP_DIR = STUDIO_DATA_ROOT / "temp"
MODELS_DIR = STUDIO_DATA_ROOT / "models"
VOICES_DIR = STUDIO_DATA_ROOT / "voices"
LORAS_DIR = STUDIO_DATA_ROOT / "loras"
OUTPUTS_DIR = STUDIO_DATA_ROOT / "outputs"

EXISTING_WHISPER_DIR = Path(
    os.environ.get("WHISPER_MODEL_DIR", str(MODELS_DIR / "whisper-large-v3-turbo"))
)
EXISTING_TORCH_CACHE = Path(
    os.environ.get("VOICE_STUDIO_TORCH_CACHE", str(TORCH_CACHE_DIR))
)


def bootstrap_env() -> None:
    """Force all ML/audio libraries to store caches and temp files on D:\\AI\\VoiceStudio."""
    for d in (
        STUDIO_DATA_ROOT,
        CACHE_DIR,
        TAKES_CACHE_DIR,
        HF_CACHE_DIR,
        TORCH_CACHE_DIR,
        NUMBA_CACHE_DIR,
        TEMP_DIR,
        MODELS_DIR,
        VOICES_DIR,
        LORAS_DIR,
        OUTPUTS_DIR,
    ):
        try:
            d.mkdir(parents=True, exist_ok=True)
        except OSError:
            pass

    # Prefer the existing torch hub cache if it already has HDemucs downloaded
    torch_home = EXISTING_TORCH_CACHE if EXISTING_TORCH_CACHE.exists() else TORCH_CACHE_DIR

    defaults = {
        "HF_HOME": str(HF_CACHE_DIR),
        "HUGGINGFACE_HUB_CACHE": str(HF_CACHE_DIR / "hub"),
        "TORCH_HOME": str(torch_home),
        "NUMBA_CACHE_DIR": str(NUMBA_CACHE_DIR),
        "TEMP": str(TEMP_DIR),
        "TMP": str(TEMP_DIR),
        "TMPDIR": str(TEMP_DIR),
        "HF_HUB_DISABLE_TELEMETRY": "1",
        "TOKENIZERS_PARALLELISM": "false",
        # Keep CPU threads polite so parallel Chrome/Remotion video renders do not starve
        "OMP_NUM_THREADS": "2",
        "MKL_NUM_THREADS": "2",
        "OPENBLAS_NUM_THREADS": "2",
        "NUMBA_NUM_THREADS": "2",
    }
    for key, val in defaults.items():
        os.environ.setdefault(key, val)


def release_gpu_memory() -> None:
    """Deterministically free Python & CUDA cached allocations between model stages."""
    gc.collect()
    try:
        import torch

        if torch.cuda.is_available():
            torch.cuda.synchronize()
            torch.cuda.empty_cache()
            torch.cuda.ipc_collect()
    except Exception:
        pass


def resolve_whisper_path() -> str:
    """Return local Whisper-large-v3-turbo checkpoint path if present, else HuggingFace repo id."""
    if EXISTING_WHISPER_DIR.exists() and (EXISTING_WHISPER_DIR / "model.safetensors").exists():
        return str(EXISTING_WHISPER_DIR)
    local_copy = MODELS_DIR / "whisper-large-v3-turbo"
    if local_copy.exists() and (local_copy / "model.safetensors").exists():
        return str(local_copy)
    return "openai/whisper-large-v3-turbo"
