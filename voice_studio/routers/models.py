"""Read-only preflight for the synthesis engines advertised by /health."""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

import psutil
from fastapi import APIRouter

from .. import config

router = APIRouter(prefix="/v1")

# Scheduling estimates for local CUDA inference, not promises about peak allocations.
# The RAM floor is the workstation's 8 GiB start rule.
ENGINES = {
    "voxcpm2": {
        "label": "VoxCPM2", "languages": ["vi", "en"], "supports_instructions": True,
        "vram_required_gb": 6, "ram_required_gb": 8,
        "voice_conditions": "Cần mẫu giọng. Chỉ dẫn áp dụng ở chế độ điều khiển. Chỉ dùng LoRA đã qua kiểm tra.",
    },
    "vieneu": {
        "label": "VieNeu v3 Turbo", "languages": ["vi", "en"], "supports_instructions": False,
        "vram_required_gb": 2, "ram_required_gb": 8,
        "voice_conditions": "Dùng mẫu tham chiếu hoặc giọng có sẵn. Hỗ trợ thẻ như [cười]. Kiểm tra giấy phép từng mẫu.",
    },
}
IMPORTS = {
    "voxcpm2": ("from voxcpm import VoxCPM; from voxcpm.model.voxcpm2 import LoRAConfig; "
                "from accelerate import init_empty_weights; from safetensors.torch import load_file"),
    "vieneu": "from vieneu import Vieneu; from vieneu.v3turbo import V3TurboVieNeuTTS",
}


def _resources():
    vm = psutil.virtual_memory()
    free = total = None
    try:
        result = subprocess.run(
            ["nvidia-smi", "--id=0", "--query-gpu=memory.free,memory.total", "--format=csv,noheader,nounits"],
            capture_output=True, timeout=2, check=True, text=True,
        )
        free, total = [round(int(n) / 1024, 2) for n in result.stdout.strip().split(",")]
    except (OSError, ValueError, subprocess.SubprocessError):
        pass
    return {"ram_free_gb": round(vm.available / 2**30, 2), "ram_total_gb": round(vm.total / 2**30, 2),
            "vram_free_gb": free, "vram_total_gb": total}


def _files(engine: str) -> tuple[bool, bool]:
    def complete(base, *names):
        return all((base / n).is_file() and (base / n).stat().st_size > 0 for n in names)

    try:
        if engine == "voxcpm2":
            path = Path(config.resolve_voxcpm2_path())
            configured = bool(os.environ.get("VOXCPM2_MODEL_DIR", str(config.EXISTING_VOXCPM2_DIR)))
            files = complete(path, "config.json", "model.safetensors", "tokenizer.json") and (
                complete(path, "audiovae.pth") or complete(path, "audiovae.safetensors"))
            return configured, files
        cache = os.environ.get("HF_HUB_CACHE", os.environ.get(
            "HUGGINGFACE_HUB_CACHE", str(config.HF_CACHE_DIR / "hub")))
        if not cache:
            return False, False
        repo = Path(cache) / "models--pnnbao-ump--VieNeu-TTS-v3-Turbo"
        revision = (repo / "refs/main").read_text(encoding="utf-8").strip()
        return True, complete(repo / "snapshots" / revision, "config.json", "speaker_encoder.onnx",
                              "denoiser.onnx", "update/model.safetensors", "update/config.json",
                              "update/tokenizer.json")
    except (OSError, ValueError):
        return True, False


def _probe(engine):
    # Isolate optional dependencies (including torch) from the server. No constructor or download.
    env = dict(os.environ, CUDA_VISIBLE_DEVICES="", HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1")
    try:
        result = subprocess.run([sys.executable, "-B", "-c", IMPORTS[engine]], env=env, timeout=5,
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return "unknown", "Chưa kiểm tra được thư viện trong thời gian cho phép."
    if result.returncode:
        return "no", "Không mở được thư viện. Kiểm tra gói cài đặt và phiên bản."
    return "yes", "Đủ tệp và mở được thư viện. Chưa thử nạp trọng số."


@router.get("/models")
def models():
    resources = _resources()
    items = []
    for engine, spec in ENGINES.items():
        configured, present = _files(engine)
        pipeline = getattr(sys.modules.get("voice_studio.server"), "_pipeline", None)
        if getattr(pipeline, "loaded_engine", None) == engine:
            status, reason = "loaded", "Máy chủ đang dùng mô hình này."
        elif not configured:
            status, reason = "no", "Chưa cấu hình nơi lưu mô hình."
        elif not present:
            status, reason = "no", "Thiếu tệp mô hình trên máy."
        else:
            status, reason = _probe(engine)
        vram = resources["vram_free_gb"]
        ok = resources["ram_free_gb"] >= spec["ram_required_gb"] and (
            None if vram is None else vram >= spec["vram_required_gb"])
        items.append(dict(spec, id=engine, configured=configured, files_present=present,
                          loadable=status, reason=reason, resources_ok=ok))
    return {"models": items, "resources": resources,
            "rights_notice": "Chỉ đăng kênh khi đã xác nhận quyền dùng giọng và giấy phép phù hợp."}
