"""Centralized configuration, disk-safe environment bootstrap, and hardware guards."""
from __future__ import annotations

import gc
import os
from dataclasses import dataclass
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent

# Primary storage root on D: drive (27+ GB free) so C: (5 GB free) is never touched.
STUDIO_DATA_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio"))

CACHE_DIR = STUDIO_DATA_ROOT / "cache"
HF_CACHE_DIR = CACHE_DIR / "huggingface"
TORCH_CACHE_DIR = CACHE_DIR / "torch"
NUMBA_CACHE_DIR = CACHE_DIR / "numba"
TEMP_DIR = STUDIO_DATA_ROOT / "temp"
MODELS_DIR = STUDIO_DATA_ROOT / "models"
VOICES_DIR = STUDIO_DATA_ROOT / "voices"
LORAS_DIR = STUDIO_DATA_ROOT / "loras"
OUTPUTS_DIR = STUDIO_DATA_ROOT / "outputs"

# Reuse already-downloaded heavy checkpoints on this workstation when available
EXISTING_VOXCPM2_DIR = Path(
    os.environ.get(
        "VOXCPM2_MODEL_DIR",
        r"C:\Users\ADMIN\Documents\Codex\2026-11-16\https-github-com-openbmb-voxcpm-git\outputs\VoxCPM\pretrained_models\VoxCPM2",
    )
)
EXISTING_WHISPER_DIR = Path(
    os.environ.get(
        "WHISPER_MODEL_DIR",
        r"D:\AI\OmniVoice\models\whisper-large-v3-turbo",
    )
)
EXISTING_TORCH_CACHE = Path(r"D:\AI\VoxCPM\cache\torch")
EXISTING_EMPIRE_REF_WAV = Path(
    r"C:\Users\ADMIN\Documents\Codex\2026-11-16\https-github-com-openbmb-voxcpm-git\outputs\empire-reference.wav"
)
EXISTING_EMPIRE_REF_TXT = Path(
    r"C:\Users\ADMIN\Documents\Codex\2026-11-16\https-github-com-openbmb-voxcpm-git\outputs\empire-reference-transcript.txt"
)


def bootstrap_env() -> None:
    """Force all ML/audio libraries to store caches and temp files on D:\\AI\\VoiceStudio."""
    for d in (
        STUDIO_DATA_ROOT,
        CACHE_DIR,
        HF_CACHE_DIR,
        TORCH_CACHE_DIR,
        NUMBA_CACHE_DIR,
        TEMP_DIR,
        MODELS_DIR,
        VOICES_DIR,
        LORAS_DIR,
        OUTPUTS_DIR,
    ):
        d.mkdir(parents=True, exist_ok=True)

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


@dataclass
class HardwareStatus:
    total_ram_gib: float
    free_ram_gib: float
    cuda_available: bool
    gpu_name: str
    total_vram_gib: float
    free_vram_gib: float
    c_drive_free_gib: float
    d_drive_free_gib: float


def check_hardware(min_free_ram_gib: float = 4.0) -> HardwareStatus:
    """Inspect system RAM, GPU VRAM, and disk headroom before loading large models."""
    import shutil
    import psutil

    vm = psutil.virtual_memory()
    total_ram = vm.total / (1024 ** 3)
    free_ram = vm.available / (1024 ** 3)

    c_free = shutil.disk_usage("C:\\").free / (1024 ** 3) if Path("C:\\").exists() else 999.0
    d_free = shutil.disk_usage(str(STUDIO_DATA_ROOT.anchor)).free / (1024 ** 3)

    cuda_ok = False
    gpu_name = "CPU"
    total_vram = 0.0
    free_vram = 0.0
    try:
        import torch

        torch.set_num_threads(2)
        if torch.cuda.is_available():
            cuda_ok = True
            gpu_name = torch.cuda.get_device_name(0)
            free_b, total_b = torch.cuda.mem_get_info(0)
            total_vram = total_b / (1024 ** 3)
            free_vram = free_b / (1024 ** 3)
    except Exception:
        pass

    if free_ram < min_free_ram_gib:
        raise RuntimeError(
            f"RAM trống hiện chỉ còn {free_ram:.2f} GiB (cần tối thiểu {min_free_ram_gib:.1f} GiB). "
            "Hãy đợi tác vụ nặng song song giải phóng bớt bộ nhớ rồi thử lại."
        )
    if c_free < 1.5:
        raise RuntimeError(f"Ổ C: còn quá ít dung lượng ({c_free:.2f} GiB). Dừng để bảo vệ hệ thống.")

    return HardwareStatus(
        total_ram_gib=round(total_ram, 2),
        free_ram_gib=round(free_ram, 2),
        cuda_available=cuda_ok,
        gpu_name=gpu_name,
        total_vram_gib=round(total_vram, 2),
        free_vram_gib=round(free_vram, 2),
        c_drive_free_gib=round(c_free, 2),
        d_drive_free_gib=round(d_free, 2),
    )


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


def resolve_voxcpm2_path() -> str:
    """Return local VoxCPM2 checkpoint path if present, else HuggingFace repo id."""
    if EXISTING_VOXCPM2_DIR.exists() and (EXISTING_VOXCPM2_DIR / "model.safetensors").exists():
        return str(EXISTING_VOXCPM2_DIR)
    local_copy = MODELS_DIR / "VoxCPM2"
    if local_copy.exists() and (local_copy / "model.safetensors").exists():
        return str(local_copy)
    return "openbmb/VoxCPM2"


def resolve_whisper_path() -> str:
    """Return local Whisper-large-v3-turbo checkpoint path if present, else HuggingFace repo id."""
    if EXISTING_WHISPER_DIR.exists() and (EXISTING_WHISPER_DIR / "model.safetensors").exists():
        return str(EXISTING_WHISPER_DIR)
    local_copy = MODELS_DIR / "whisper-large-v3-turbo"
    if local_copy.exists() and (local_copy / "model.safetensors").exists():
        return str(local_copy)
    return "openai/whisper-large-v3-turbo"
