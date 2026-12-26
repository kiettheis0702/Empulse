"""Download the models ViVoice needs. Run with the voice venv; finished files are skipped."""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from media_common.ml_env import bootstrap_env

bootstrap_env()

import torch
import torchaudio
from huggingface_hub import snapshot_download
from voice_studio.config import MMS_TORCH_HUB_DIR, MODELS_DIR

print("VoxCPM2 (4,7 GB)", flush=True)
snapshot_download("openbmb/VoxCPM2", local_dir=MODELS_DIR / "VoxCPM2",
                  allow_patterns=["*.json", "*.py", "*.pth", "*.safetensors", "README.md"])
print("Whisper large-v3-turbo (1,6 GB)", flush=True)
snapshot_download("openai/whisper-large-v3-turbo", local_dir=MODELS_DIR / "whisper-large-v3-turbo",
                  allow_patterns=["*.json", "*.txt", "model.safetensors", "README.md"])
# voice_studio/align.py only uses this aligner when the checkpoint is already on disk.
print("MMS forced aligner (1,2 GB)", flush=True)
MMS_TORCH_HUB_DIR.mkdir(parents=True, exist_ok=True)
torch.hub.set_dir(str(MMS_TORCH_HUB_DIR))
torchaudio.pipelines.MMS_FA.get_model(with_star=False)
print("Xong. VieNeu và ECAPA tự tải ở lần đọc đầu tiên.")
