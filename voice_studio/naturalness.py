"""Predicted MOS, only a relative measure within one voice. Training is mostly English/Japanese."""
from __future__ import annotations

import importlib.util
import random
import warnings
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf

from .config import MODELS_DIR

UTMOS = MODELS_DIR / "utmosv2" / "fold0_s42_best_model.pth"
DNSMOS = MODELS_DIR / "dnsmos" / "sig_bak_ovr.onnx"


class NaturalnessScorer:
    def __init__(self, backend="none"):
        self.backend = backend
        self.model = None

    def score(self, samples: np.ndarray, sr: int) -> float | None:
        if self.backend == "none" or not samples.size:
            return None
        y = np.asarray(samples, dtype=np.float32)
        if y.ndim > 1:
            y = y.mean(axis=1)
        if self.backend == "utmosv2":
            import torch
            import utmosv2
            # Keep the GPU free for TTS. Loading the model must not reseed synthesis.
            state = np.random.get_state()
            py_state = random.getstate()
            try:
                with torch.random.fork_rng(devices=[]), torch.inference_mode():
                    if self.model is None:
                        self.model = utmosv2.create_model(checkpoint_path=UTMOS, device="cpu").eval()
                    # UTMOS crops its input randomly even at inference. Paired
                    # configurations must be compared with identical crop draws.
                    np.random.seed(42)
                    random.seed(42)
                    torch.random.default_generator.manual_seed(42)
                    value = self.model.predict(data=y, sr=sr, device="cpu", num_workers=0, verbose=False)
            finally:
                np.random.set_state(state)
                random.setstate(py_state)
        elif self.backend == "dnsmos":
            import librosa
            import onnxruntime as ort
            if self.model is None:
                opts = ort.SessionOptions()
                opts.intra_op_num_threads = 2
                self.model = ort.InferenceSession(str(DNSMOS), opts, providers=["CPUExecutionProvider"])
            audio = librosa.resample(y, orig_sr=sr, target_sr=16000)
            size = 144160
            if len(audio) < size:
                audio = np.resize(audio, size)
            windows = np.stack([audio[i:i + size] for i in range(0, len(audio)-size+1, 16000)])
            pred = self.model.run(None, {self.model.get_inputs()[0].name: windows})[0]
            value = np.mean(np.polyval([-0.06766283, 1.11546468, 0.04602535], pred[:, 2]))
        else:
            raise ValueError(self.backend)
        value = float(np.asarray(value).mean())
        return float(np.clip(value, 1, 5)) if np.isfinite(value) else None

    def score_files(self, paths: list[Path]) -> list[float | None]:
        return [self.score(*sf.read(path, dtype="float32")) for path in paths]

    def unload(self) -> None:
        self.model = None


@lru_cache(maxsize=1)
def get_scorer() -> NaturalnessScorer:
    if UTMOS.is_file() and importlib.util.find_spec("utmosv2"):
        return NaturalnessScorer("utmosv2")
    if DNSMOS.is_file() and importlib.util.find_spec("onnxruntime"):
        return NaturalnessScorer("dnsmos")
    warnings.warn("Không có mô hình MOS, bỏ thành phần độ tự nhiên.")
    return NaturalnessScorer()
