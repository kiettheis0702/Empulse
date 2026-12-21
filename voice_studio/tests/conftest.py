"""Shared pytest setup for voice_studio tests."""
from __future__ import annotations

import os
from pathlib import Path

# Numbered, lock-protected per-run temp dirs on D: (<root>/pytest-of-<user>/pytest-N) instead of one fixed
# --basetemp: two sessions running these tests at the same time used to wipe each other's temp files.
# An explicit --basetemp on the command line still wins.
_TEMP_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio")) / "temp" / "pytest-runs"
try:
    _TEMP_ROOT.mkdir(parents=True, exist_ok=True)
    os.environ.setdefault("PYTEST_DEBUG_TEMPROOT", str(_TEMP_ROOT))
except OSError:
    pass  # D: unavailable: fall back to pytest's default temp location


import pytest


@pytest.fixture(autouse=True)
def isolated_runtime(request, tmp_path, monkeypatch):
    """CLI/HTTP tests must never take the live GPU lock or process real queued jobs.

    Opt-in `integration` tests read the real data root (read-only), so only temp files are redirected there."""
    from voice_studio import config, dubbing, enroll, mastering

    if request.node.get_closest_marker("integration") is None:
        monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
        monkeypatch.setenv("VIVOICE_GPU_LOCK", str(tmp_path / "state/gpu.lock"))
        from voice_studio.runtime import gpu_lock, jobs
        monkeypatch.setattr(gpu_lock, "_model_handle", None)
        monkeypatch.setattr(jobs, "_available_memory", lambda gpu: (16, 12))
    monkeypatch.delenv("VOICE_STUDIO_TAKES_CACHE", raising=False)
    for module in (config, dubbing, enroll, mastering):
        monkeypatch.setattr(module, "TEMP_DIR", tmp_path)


@pytest.fixture
def offline_dub(tmp_path, monkeypatch):
    """Keep audio intermediates, CLI locks and alignment local to the fake dub."""
    from voice_studio import config, dubbing, mastering
    from voice_studio.align import ChunkForcedAligner

    for module in (config, dubbing, mastering):
        monkeypatch.setattr(module, "TEMP_DIR", tmp_path)
    monkeypatch.setattr(dubbing, "release_gpu_memory", lambda: None)
    align = ChunkForcedAligner.align_assembled

    def interpolate(self, wav, spans, **kwargs):
        return align(self, wav, spans, use_whisper_words=False, use_ctc=False)

    monkeypatch.setattr(ChunkForcedAligner, "align_assembled", interpolate)


@pytest.fixture
def named_cards(tmp_path, monkeypatch):
    from vidgen.voice_card import Tuning, VoiceCard, save_card

    monkeypatch.setattr("voice_studio.enroll.VOICES_DIR", tmp_path)
    for vid, alias, scale in [
        ("vbee-quoc-huy-pro", "Quốc Huy Pro", 0.35),
        ("vbee-thanh-long-beta", "Thanh Long Beta", 0.45),
        ("vieneu-adam-bua", "Adam bựa", 0.45),
        ("vieneu-hai-dang", "Hải Đăng", 0.45),
    ]:
        tuning = Tuning(engine="vieneu" if vid.startswith("vieneu") else "voxcpm2",
                        pause_scale_studio=scale, room_tone=False)
        save_card(tmp_path, VoiceCard(vid, aliases=[alias], tuning=tuning, tags={"cuda_graph": vid.startswith("vbee")}))
