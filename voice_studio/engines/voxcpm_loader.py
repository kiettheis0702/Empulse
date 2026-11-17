"""Memory-safe VoxCPM2 loader supporting BOTH base checkpoints and LoRA adapters.

Loads `model.safetensors` + `audiovae.pth` via `init_empty_weights` + `pread` + `assign=True`
so host physical RAM never duplicates the 2B parameter tensors, while cleanly initializing
any injected `LoRALinear` adapter parameters (`lora_A`, `lora_B`) on the target device.
"""
from __future__ import annotations

import gc
import os
from pathlib import Path

import torch
from accelerate import init_empty_weights
from safetensors.torch import load_file
from transformers import LlamaTokenizerFast
from voxcpm.model.utils import get_dtype
from voxcpm.model.voxcpm2 import LoRAConfig, VoxCPM2Model, VoxCPMConfig
from voxcpm.modules.audiovae import AudioVAEV2


def low_memory_voxcpm2_from_local(
    cls: type[VoxCPM2Model],
    path: str | os.PathLike[str],
    optimize: bool = False,
    training: bool = False,
    device: str | None = None,
    lora_config: LoRAConfig | None = None,
) -> VoxCPM2Model:
    if training:
        # Delegate training initialization to upstream implementation
        return VoxCPM2Model.__wrapped_from_local__(  # type: ignore[attr-defined]
            path, optimize=optimize, training=training, device=device, lora_config=lora_config
        )

    ckpt_dir = Path(path)
    config = VoxCPMConfig.model_validate_json((ckpt_dir / "config.json").read_text(encoding="utf-8"))
    tokenizer = LlamaTokenizerFast.from_pretrained(str(ckpt_dir), local_files_only=True)
    audio_vae = AudioVAEV2(config=config.audio_vae_config) if config.audio_vae_config else AudioVAEV2()

    with init_empty_weights(include_buffers=False):
        model = cls(config, tokenizer, audio_vae, lora_config=lora_config, device=device)

    target_dtype = get_dtype(model.config.dtype)
    model = model.to(dtype=target_dtype)
    model.audio_vae = model.audio_vae.to(torch.float32)

    expected = model.state_dict()
    safetensors_path = ckpt_dir / "model.safetensors"
    if not safetensors_path.exists():
        raise FileNotFoundError(f"Không tìm thấy {safetensors_path}")

    try:
        state = load_file(str(safetensors_path), device="cpu", backend="pread")
    except TypeError:
        state = load_file(str(safetensors_path), device="cpu")

    vae_st = ckpt_dir / "audiovae.safetensors"
    vae_pth = ckpt_dir / "audiovae.pth"
    if vae_st.exists():
        vae_state = load_file(str(vae_st), device="cpu")
    elif vae_pth.exists():
        ckpt = torch.load(vae_pth, map_location="cpu", weights_only=True)
        vae_state = ckpt.get("state_dict", ckpt)
    else:
        raise FileNotFoundError(f"Không tìm thấy AudioVAE trong {ckpt_dir}")

    state.update({f"audio_vae.{name}": tensor for name, tensor in vae_state.items()})
    for name in list(state):
        if name in expected and state[name].dtype != expected[name].dtype:
            state[name] = state[name].to(dtype=expected[name].dtype)

    # When LoRA is enabled, lora_A / lora_B are absent from base checkpoint -> strict=False
    strict_load = lora_config is None
    model.load_state_dict(state, strict=strict_load, assign=True)
    del state, vae_state, expected
    gc.collect()

    # Materialize any remaining meta LoRA tensors cleanly before moving to CUDA
    if lora_config is not None:
        for mod in model._iter_lora_modules():
            if getattr(mod, "lora_A", None) is not None and mod.lora_A.is_meta:
                mod.lora_A = torch.nn.Parameter(
                    torch.empty_like(mod.lora_A, device="cpu", dtype=target_dtype)
                )
            if getattr(mod, "lora_B", None) is not None and mod.lora_B.is_meta:
                mod.lora_B = torch.nn.Parameter(
                    torch.empty_like(mod.lora_B, device="cpu", dtype=target_dtype)
                )
            mod.reset_lora_parameters()

    leftover_meta = [n for n, p in model.named_parameters() if p.is_meta]
    if leftover_meta:
        raise RuntimeError(f"Còn tham số meta chưa được nạp: {leftover_meta[:5]}")

    model = model.to(model.device).eval().optimize(disable=not optimize)
    return model
