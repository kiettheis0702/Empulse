"""Centralized configuration, disk-safe environment bootstrap, and hardware guards."""
from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from media_common.ml_env import (
    CACHE_DIR, EXISTING_TORCH_CACHE, EXISTING_WHISPER_DIR, HF_CACHE_DIR, LORAS_DIR,
    MODELS_DIR, NUMBA_CACHE_DIR, OUTPUTS_DIR, STUDIO_DATA_ROOT, TAKES_CACHE_DIR,
    TEMP_DIR, TORCH_CACHE_DIR, VOICES_DIR, bootstrap_env, release_gpu_memory, resolve_whisper_path,
)

REPO_ROOT = Path(__file__).resolve().parent.parent

MMS_TORCH_HUB_DIR = MODELS_DIR / "torch_hub"
SOURCES_DIR = STUDIO_DATA_ROOT / "sources"
WHEELS_DIR = STUDIO_DATA_ROOT / "wheels"

# All model, torch hub, and reference defaults live strictly under STUDIO_DATA_ROOT (env-overridable).
EXISTING_VOXCPM2_DIR = Path(
    os.environ.get("VOXCPM2_MODEL_DIR", str(MODELS_DIR / "VoxCPM2"))
)
EXISTING_EMPIRE_REF_WAV = Path(
    os.environ.get("EMPIRE_REF_WAV", str(SOURCES_DIR / "empire" / "empire-reference.wav"))
)
EXISTING_EMPIRE_REF_TXT = Path(
    os.environ.get("EMPIRE_REF_TXT", str(SOURCES_DIR / "empire" / "empire-reference-transcript.txt"))
)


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


def resolve_voxcpm2_path() -> str:
    """Return local VoxCPM2 checkpoint path if present, else HuggingFace repo id."""
    if EXISTING_VOXCPM2_DIR.exists() and (EXISTING_VOXCPM2_DIR / "model.safetensors").exists():
        return str(EXISTING_VOXCPM2_DIR)
    local_copy = MODELS_DIR / "VoxCPM2"
    if local_copy.exists() and (local_copy / "model.safetensors").exists():
        return str(local_copy)
    return "openbmb/VoxCPM2"


def _is_inside(child: Path, parent: Path) -> bool:
    try:
        child.resolve().relative_to(parent.resolve())
        return True
    except Exception:
        return False


def audit_external_dependencies(root: Path | None = None) -> list[str]:
    """Return warnings for any models, caches, or editable packages living outside `STUDIO_DATA_ROOT`."""
    import importlib.metadata
    import json
    from urllib.parse import unquote, urlparse

    base = (root or Path(os.environ.get("VOICE_STUDIO_ROOT", str(STUDIO_DATA_ROOT)))).resolve()
    warnings: list[str] = []

    vox_p = resolve_voxcpm2_path()
    if "/" in vox_p and not Path(vox_p).exists():
        warnings.append(f"Model VoxCPM2 chưa có bản local trong '{base / 'models' / 'VoxCPM2'}' (đang trỏ '{vox_p}').")
    elif not _is_inside(Path(vox_p), base):
        warnings.append(f"Model VoxCPM2 nằm ngoài STUDIO_DATA_ROOT: {vox_p}")

    wh_p = resolve_whisper_path()
    if "/" in wh_p and not Path(wh_p).exists():
        warnings.append(
            f"Model Whisper chưa có bản local trong '{base / 'models' / 'whisper-large-v3-turbo'}' (đang trỏ '{wh_p}')."
        )
    elif not _is_inside(Path(wh_p), base):
        warnings.append(f"Model Whisper nằm ngoài STUDIO_DATA_ROOT: {wh_p}")

    torch_home = Path(os.environ.get("TORCH_HOME") or str(EXISTING_TORCH_CACHE))
    if not _is_inside(torch_home, base):
        warnings.append(f"TORCH_HOME (cache HDemucs) nằm ngoài STUDIO_DATA_ROOT: {torch_home}")

    if EXISTING_EMPIRE_REF_WAV.exists() and not _is_inside(EXISTING_EMPIRE_REF_WAV, base):
        warnings.append(f"Giọng mẫu Empire nằm ngoài STUDIO_DATA_ROOT: {EXISTING_EMPIRE_REF_WAV}")

    for pkg_name in ("voxcpm", "vieneu"):
        try:
            dist = importlib.metadata.distribution(pkg_name)
        except importlib.metadata.PackageNotFoundError:
            continue
        raw_du = dist.read_text("direct_url.json")
        if raw_du:
            try:
                du = json.loads(raw_du)
                url_s = str(du.get("url") or "")
                editable = bool((du.get("dir_info") or {}).get("editable"))
                if url_s.startswith("file:"):
                    parsed = urlparse(url_s)
                    local_str = unquote(parsed.path or "").lstrip("/")
                    if len(local_str) >= 2 and local_str[1] != ":" and parsed.netloc:
                        local_str = f"{parsed.netloc}/{local_str}"
                    pkg_src = Path(local_str)
                    if editable and not _is_inside(pkg_src, base) and not _is_inside(pkg_src, REPO_ROOT):
                        warnings.append(f"Gói '{pkg_name}' đang cài editable ngoài STUDIO_DATA_ROOT: {pkg_src}")
                    elif not _is_inside(pkg_src, base) and not _is_inside(pkg_src, REPO_ROOT):
                        warnings.append(f"Gói '{pkg_name}' cài từ đường dẫn ngoài STUDIO_DATA_ROOT: {pkg_src}")
            except Exception:
                pass
    return warnings


def clean_temp_dir(older_than_hours: float = 24.0, temp_dir: Path | None = None) -> dict:
    """Remove transient `pytest*`, `vidgen_tts_*`, `vidgen_sc_*`, `upload_*`, `vieneu_ref_*` items older than cutoff."""
    import shutil
    import time

    tdir = temp_dir or Path(os.environ.get("VOICE_STUDIO_ROOT", str(STUDIO_DATA_ROOT))) / "temp"
    if not tdir.exists():
        return {"temp_dir": str(tdir), "removed_entries": 0, "kept_pinned": 0, "freed_mb": 0.0}

    from .selections.retention import protected
    pins, active = protected()
    kept_pinned = 0
    cutoff = time.time() - (older_than_hours * 3600.0)
    prefixes = ("pytest", "vidgen_tts_", "vidgen_sc_", "upload_", "vieneu_ref_")
    removed = 0
    freed_bytes = 0
    for entry in list(tdir.iterdir()):
        if not entry.name.startswith(prefixes):
            continue
        try:
            st = entry.stat()
            if older_than_hours > 0 and st.st_mtime > cutoff:
                continue
            resolved = entry.resolve()
            if any(p.is_relative_to(resolved) for p in pins):
                kept_pinned += 1
                continue
            if any(p.is_relative_to(resolved) for p in active):
                continue
            if entry.is_dir():
                size = sum(f.stat().st_size for f in entry.rglob("*") if f.is_file())
                shutil.rmtree(entry, ignore_errors=False)
            else:
                size = st.st_size
                entry.unlink()
            removed += 1
            freed_bytes += size
        except OSError:
            continue
    return {
        "temp_dir": str(tdir),
        "removed_entries": removed,
        "kept_pinned": kept_pinned,
        "freed_mb": round(freed_bytes / (1024 ** 2), 2),
    }


def prune_takes_cache(
    *,
    older_than_days: float = 30.0,
    dry_run: bool = False,
    cache_dir: Path | None = None,
    expected_bytes: int | None = None,
) -> dict:
    """Inspect or prune per-sentence synthesized takes in `D:\\AI\\VoiceStudio\\cache\\takes`."""
    import time

    cdir = cache_dir or (
        Path(os.environ.get("VOICE_STUDIO_TAKES_CACHE") or (Path(os.environ.get("VOICE_STUDIO_ROOT", str(STUDIO_DATA_ROOT))) / "cache" / "takes"))
    )
    if not cdir.exists():
        return {"cache_dir": str(cdir), "total_takes": 0, "kept_pinned": 0, "kept_referenced": 0,
                "total_bytes": 0, "freed_bytes": 0, "total_mb": 0.0, "removed_takes": 0, "freed_mb": 0.0}

    from .selections.retention import protected
    pins, active = protected(cdir)
    kept_pinned = kept_referenced = 0
    cutoff = time.time() - (older_than_days * 86400.0)
    wavs = sorted(cdir.glob("*.wav"))
    total_bytes = sum(f.stat().st_size for f in cdir.glob("*") if f.is_file())
    candidates = []
    freed = 0
    for w in wavs:
        try:
            st = w.stat()
        except OSError:
            continue
        if older_than_days > 0 and st.st_mtime > cutoff:
            continue
        resolved = w.resolve()
        if resolved in pins:
            kept_pinned += 1
            continue
        if resolved in active:
            kept_referenced += 1
            continue
        meta = w.with_suffix(".json")
        if not w.is_file() or w.is_symlink() or meta.is_symlink() or (meta.exists() and not meta.is_file()):
            continue
        pair_bytes = st.st_size + (meta.stat().st_size if meta.exists() else 0)
        candidates.append((w, meta))
        freed += pair_bytes
    if not dry_run:
        if expected_bytes is not None and expected_bytes != freed:
            raise ValueError("Bộ nhớ đệm đã thay đổi. Kiểm tra lại dung lượng trước khi dọn.")
        for w, meta in candidates:
            w.unlink()
            meta.unlink(missing_ok=True)
    return {
        "cache_dir": str(cdir),
        "total_takes": len(wavs),
        "total_mb": round(total_bytes / (1024 ** 2), 2),
        "total_bytes": total_bytes,
        "freed_bytes": freed,
        "removed_takes": len(candidates),
        "kept_pinned": kept_pinned,
        "kept_referenced": kept_referenced,
        "freed_mb": round(freed / (1024 ** 2), 2),
        "dry_run": dry_run,
    }


def studio_gpu_lock():
    """Coordinate local CLI and HTTP synthesis even across separate Python processes."""
    from filelock import FileLock
    return FileLock(str(TEMP_DIR / "synthesis.lock"))
