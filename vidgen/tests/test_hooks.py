"""Integration test for `vidgen hooks` (A/B opening hook generator) and `vidgen build --scene`."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from vidgen import build as build_mod, ffmpeg, hooks, tts
from vidgen.timing import Word

pytestmark = pytest.mark.integration


@pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")
def test_single_scene_build_and_hook_variants_reuse_body(tmp_path: Path, monkeypatch):
    # Offline synthetic TTS so zero network or paid API calls occur
    def fake_synth(text, voice, cache_dir, **kwargs):
        cache_dir.mkdir(parents=True, exist_ok=True)
        wav = cache_dir / f"{ abs(hash(text)) }.wav"
        if not wav.exists():
            ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=0.9", "-ar", "24000", "-ac", "1", str(wav)])
        toks = text.split()
        step = 0.9 / max(1, len(toks))
        words = [Word(t, round(i * step, 3), round((i + 1) * step, 3)) for i, t in enumerate(toks)]
        return tts.TTSResult(wav, 0.9, words, True, True, [0.5] * 18, provider="edge", voice="vi-VN-HoaiMyNeural", alignment="engine")

    def fake_script(scenes, voice, cache_dir, **kwargs):
        return {sid: fake_synth(txt, voice, cache_dir) for sid, txt in scenes}

    monkeypatch.setattr(tts, "synthesize", fake_synth)
    monkeypatch.setattr(tts, "synthesize_script", fake_script)
    monkeypatch.setattr(build_mod, "WORK_ROOT", tmp_path / "work")
    monkeypatch.setattr(build_mod, "OUTPUT_ROOT", tmp_path / "out")

    proj_dir = tmp_path / "proj"
    proj_dir.mkdir()
    pfile = proj_dir / "project.json"
    pfile.write_text(json.dumps({
        "title": "Test Hooks Studio",
        "slug": "test-hooks",
        "template": "kinetic/dan-koe",
        "music": {"file": "none"},
        "sfx": "rich",
        "hook_variants": [
            {"id": "shock", "title": "90% người mới mắc lỗi này", "narration": "Chín mươi phần trăm người mới mắc lỗi này."},
        ],
        "scenes": [
            {"id": "hook", "kind": "hook", "title": "Bí quyết hệ thống", "narration": "Đây là bí quyết đầu tiên."},
            {"id": "body", "kind": "points", "title": "Hai bước chính", "points": ["Bước một", "Bước hai"], "narration": "Bước một rõ ràng. Bước hai thực thi."},
        ],
    }, ensure_ascii=False), encoding="utf-8")

    # 1. Single-scene fast build (`--scene hook`)
    sub_res = build_mod.build(pfile, preview=True, only_scenes={"hook"}, log=lambda *_: None)
    assert sub_res.mp4.is_file() and ".scene-hook" in sub_res.mp4.name
    assert sub_res.scenes == 1

    # 2. Hook variants build (base + 1 variant = 2 MP4s)
    results = hooks.build_hook_variants(pfile, preview=True, log=lambda *_: None)
    assert len(results) == 2
    assert results[0].mp4.name == "test-hooks.preview.mp4"
    assert results[1].mp4.name == "test-hooks-hook-shock.preview.mp4"
    assert all(r.mp4.is_file() and r.srt.is_file() for r in results)
