"""Speaker-similarity embeddings (ECAPA-TDNN, VoxCeleb) without installing SpeechBrain.

The old MFCC mean/std cosine scored different people at ~0.9 (male vs female included), so it could
never flag a drifting clone. This module ports the *inference path* of SpeechBrain's ECAPA-TDNN
(`speechbrain/spkrec-ecapa-voxceleb`, Apache-2.0, https://github.com/speechbrain/speechbrain) to plain
torch and loads the cached `embedding_model.ckpt` directly with `strict=True`.

Measured on this workstation's voice bank (Nov 2026): different speakers average ~0.28 cosine,
good VoxCPM2 clones score 0.8–0.9 against their reference on full takes.
"""
from __future__ import annotations

import math
import os
import threading
from pathlib import Path

import numpy as np
import torch
from torch import nn
from torch.nn import functional as F

ECAPA_REPO = "speechbrain/spkrec-ecapa-voxceleb"
ECAPA_SR = 16000
_MIN_SECONDS = 0.5


# ------------------------------------------------------------------------------------------------
# Features: 80-band log-mel filterbank identical to speechbrain.lobes.features.Fbank(n_mels=80)
# ------------------------------------------------------------------------------------------------

class _Fbank(nn.Module):
    def __init__(self, sample_rate: int = ECAPA_SR, n_fft: int = 400, n_mels: int = 80) -> None:
        super().__init__()
        self.n_fft = n_fft
        self.win_length = int(round(sample_rate / 1000.0 * 25))
        self.hop_length = int(round(sample_rate / 1000.0 * 10))
        self.register_buffer("window", torch.hamming_window(self.win_length), persistent=False)

        def to_mel(hz: float) -> float:
            return 2595 * math.log10(1 + hz / 700)

        mel = torch.linspace(to_mel(0.0), to_mel(sample_rate / 2), n_mels + 2)
        hz = 700 * (10 ** (mel / 2595) - 1)
        band = (hz[1:] - hz[:-1])[:-1]
        f_central = hz[1:-1]
        all_freqs = torch.linspace(0, sample_rate // 2, n_fft // 2 + 1)
        slope = (all_freqs.unsqueeze(0) - f_central.unsqueeze(1)) / band.unsqueeze(1)
        fbank = torch.clamp(torch.minimum(slope + 1.0, -slope + 1.0), min=0.0).transpose(0, 1)
        self.register_buffer("fbank_matrix", fbank, persistent=False)

    def forward(self, wav: torch.Tensor) -> torch.Tensor:  # [B, T] -> [B, frames, n_mels]
        spec = torch.stft(
            wav, self.n_fft, self.hop_length, self.win_length, self.window,
            center=True, pad_mode="constant", normalized=False, onesided=True, return_complex=True,
        )
        power = torch.view_as_real(spec).pow(2).sum(-1).transpose(1, 2)
        fb = torch.matmul(power, self.fbank_matrix)
        x_db = 10.0 * torch.log10(torch.clamp(fb, min=1e-10))
        floor = x_db.amax(dim=(-2, -1)) - 80.0
        return torch.maximum(x_db, floor.view(-1, 1, 1))


# ------------------------------------------------------------------------------------------------
# ECAPA-TDNN (state_dict keys match SpeechBrain's checkpoint exactly)
# ------------------------------------------------------------------------------------------------

class _Conv1d(nn.Module):
    """SpeechBrain Conv1d with 'same' reflect padding (skip_transpose=True layout [B, C, L])."""

    def __init__(self, in_channels: int, out_channels: int, kernel_size: int, dilation: int = 1, groups: int = 1) -> None:
        super().__init__()
        self.pad = dilation * (kernel_size - 1) // 2
        self.conv = nn.Conv1d(in_channels, out_channels, kernel_size, dilation=dilation, groups=groups)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        if self.pad:
            x = F.pad(x, (self.pad, self.pad), mode="reflect")
        return self.conv(x)


class _BatchNorm1d(nn.Module):
    def __init__(self, channels: int) -> None:
        super().__init__()
        self.norm = nn.BatchNorm1d(channels)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.norm(x)


class _TDNNBlock(nn.Module):
    def __init__(self, in_ch: int, out_ch: int, kernel_size: int, dilation: int) -> None:
        super().__init__()
        self.conv = _Conv1d(in_ch, out_ch, kernel_size, dilation)
        self.activation = nn.ReLU()
        self.norm = _BatchNorm1d(out_ch)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.norm(self.activation(self.conv(x)))


class _Res2NetBlock(nn.Module):
    def __init__(self, channels: int, scale: int, kernel_size: int, dilation: int) -> None:
        super().__init__()
        hidden = channels // scale
        self.blocks = nn.ModuleList([_TDNNBlock(hidden, hidden, kernel_size, dilation) for _ in range(scale - 1)])
        self.scale = scale

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        ys = []
        y_i = None
        for i, x_i in enumerate(torch.chunk(x, self.scale, dim=1)):
            if i == 0:
                y_i = x_i
            elif i == 1:
                y_i = self.blocks[0](x_i)
            else:
                y_i = self.blocks[i - 1](x_i + y_i)
            ys.append(y_i)
        return torch.cat(ys, dim=1)


class _SEBlock(nn.Module):
    def __init__(self, channels: int, se_channels: int) -> None:
        super().__init__()
        self.conv1 = _Conv1d(channels, se_channels, 1)
        self.conv2 = _Conv1d(se_channels, channels, 1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        s = x.mean(dim=2, keepdim=True)
        s = torch.sigmoid(self.conv2(F.relu(self.conv1(s))))
        return s * x


class _SERes2NetBlock(nn.Module):
    def __init__(self, channels: int, kernel_size: int, dilation: int, scale: int = 8, se_channels: int = 128) -> None:
        super().__init__()
        self.tdnn1 = _TDNNBlock(channels, channels, 1, 1)
        self.res2net_block = _Res2NetBlock(channels, scale, kernel_size, dilation)
        self.tdnn2 = _TDNNBlock(channels, channels, 1, 1)
        self.se_block = _SEBlock(channels, se_channels)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.se_block(self.tdnn2(self.res2net_block(self.tdnn1(x)))) + x


class _AttentiveStatsPool(nn.Module):
    def __init__(self, channels: int, attention_channels: int = 128) -> None:
        super().__init__()
        self.tdnn = _TDNNBlock(channels * 3, attention_channels, 1, 1)
        self.conv = _Conv1d(attention_channels, channels, 1)

    @staticmethod
    def _stats(x: torch.Tensor, w: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        mean = (w * x).sum(dim=2)
        std = torch.sqrt((w * (x - mean.unsqueeze(2)).pow(2)).sum(dim=2).clamp(1e-12))
        return mean, std

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        length = x.shape[-1]
        uniform = torch.full_like(x[:, :1, :], 1.0 / length)
        mean, std = self._stats(x, uniform)
        ctx = torch.cat([x, mean.unsqueeze(2).expand(-1, -1, length), std.unsqueeze(2).expand(-1, -1, length)], dim=1)
        attn = F.softmax(self.conv(torch.tanh(self.tdnn(ctx))), dim=2)
        mean, std = self._stats(x, attn)
        return torch.cat((mean, std), dim=1).unsqueeze(2)


class _ECAPA(nn.Module):
    def __init__(self, n_mels: int = 80, lin_neurons: int = 192) -> None:
        super().__init__()
        channels = [1024, 1024, 1024, 1024, 3072]
        kernels = [5, 3, 3, 3, 1]
        dilations = [1, 2, 3, 4, 1]
        self.blocks = nn.ModuleList([_TDNNBlock(n_mels, channels[0], kernels[0], dilations[0])])
        for i in range(1, 4):
            self.blocks.append(_SERes2NetBlock(channels[i], kernels[i], dilations[i]))
        self.mfa = _TDNNBlock(channels[1] * 3, channels[-1], kernels[-1], dilations[-1])
        self.asp = _AttentiveStatsPool(channels[-1])
        self.asp_bn = _BatchNorm1d(channels[-1] * 2)
        self.fc = _Conv1d(channels[-1] * 2, lin_neurons, 1)

    def forward(self, feats: torch.Tensor) -> torch.Tensor:  # [B, frames, n_mels] -> [B, lin_neurons]
        x = feats.transpose(1, 2)
        outs = []
        for layer in self.blocks:
            x = layer(x)
            outs.append(x)
        x = self.mfa(torch.cat(outs[1:], dim=1))
        x = self.fc(self.asp_bn(self.asp(x)))
        return x.squeeze(2)


# ------------------------------------------------------------------------------------------------
# Public API
# ------------------------------------------------------------------------------------------------

class SpeakerEncoder:
    """L2-normalized 192-d speaker embeddings; cosine (dot product) ≈ same-speaker likelihood."""

    def __init__(self, checkpoint: str | Path, device: str = "cpu") -> None:
        self.device = torch.device(device)
        self.fbank = _Fbank().to(self.device)
        self.model = _ECAPA().to(self.device)
        state = torch.load(str(checkpoint), map_location="cpu", weights_only=True)
        self.model.load_state_dict(state, strict=True)
        self.model.eval()

    @torch.inference_mode()
    def embed(self, samples: np.ndarray, sr: int) -> np.ndarray:
        y = np.asarray(samples, dtype=np.float32)
        if y.ndim > 1:
            y = y.mean(axis=1)
        if sr != ECAPA_SR:
            import librosa

            y = librosa.resample(y, orig_sr=sr, target_sr=ECAPA_SR, res_type="soxr_hq")
        if len(y) < int(_MIN_SECONDS * ECAPA_SR):
            y = np.pad(y, (0, int(_MIN_SECONDS * ECAPA_SR) - len(y)))
        wav = torch.from_numpy(np.ascontiguousarray(y)).unsqueeze(0).to(self.device)
        feats = self.fbank(wav)
        feats = feats - feats.mean(dim=1, keepdim=True)  # InputNormalization(norm_type="sentence", std_norm=False)
        emb = self.model(feats)[0]
        return F.normalize(emb, dim=0).cpu().numpy().astype(np.float32)


def _cached_snapshot_checkpoint() -> Path | None:
    """Find the checkpoint in any HF hub cache snapshot, even when `refs/main` was never written."""
    roots: list[Path] = []
    for var in ("HUGGINGFACE_HUB_CACHE", "HF_HUB_CACHE"):
        if os.environ.get(var):
            roots.append(Path(os.environ[var]))
    if os.environ.get("HF_HOME"):
        roots.append(Path(os.environ["HF_HOME"]) / "hub")
    try:
        from .config import HF_CACHE_DIR

        roots.append(HF_CACHE_DIR / "hub")
    except Exception:
        pass
    folder = "models--" + ECAPA_REPO.replace("/", "--")
    for root in roots:
        hits = sorted((root / folder / "snapshots").glob("*/embedding_model.ckpt"))
        if hits:
            return hits[-1]
    return None


def resolve_ecapa_checkpoint() -> Path | None:
    """Locate `embedding_model.ckpt`: $ECAPA_CKPT, the local HF cache, then a one-time hub download."""
    env_path = os.environ.get("ECAPA_CKPT")
    if env_path and Path(env_path).is_file():
        return Path(env_path)
    cached = _cached_snapshot_checkpoint()
    if cached is not None:
        return cached
    try:
        from huggingface_hub import hf_hub_download

        try:
            return Path(hf_hub_download(ECAPA_REPO, "embedding_model.ckpt", local_files_only=True))
        except Exception:
            if os.environ.get("HF_HUB_OFFLINE") == "1":
                return None
            return Path(hf_hub_download(ECAPA_REPO, "embedding_model.ckpt"))
    except Exception:
        return None


_ENCODER: SpeakerEncoder | None = None
_ENCODER_ERROR: str | None = None
_LOCK = threading.Lock()


def get_speaker_encoder() -> SpeakerEncoder | None:
    """Cached CPU encoder (≈20M params, keeps VRAM for TTS/Whisper). None when the checkpoint is unavailable."""
    global _ENCODER, _ENCODER_ERROR
    with _LOCK:
        if _ENCODER is not None or _ENCODER_ERROR is not None:
            return _ENCODER
        ckpt = resolve_ecapa_checkpoint()
        if ckpt is None:
            _ENCODER_ERROR = f"Không tìm thấy checkpoint ECAPA ({ECAPA_REPO}/embedding_model.ckpt)"
            return None
        try:
            _ENCODER = SpeakerEncoder(ckpt)
        except Exception as exc:  # corrupted/incompatible checkpoint
            _ENCODER_ERROR = f"Không nạp được ECAPA: {exc}"
        return _ENCODER


def speaker_encoder_status() -> str:
    enc = get_speaker_encoder()
    return "ecapa-voxceleb (cpu)" if enc is not None else (_ENCODER_ERROR or "unavailable")
