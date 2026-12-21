"""Tests for multi-SFX synthesis (`vidgen/audio.py`) and scene-cue resolution."""
from __future__ import annotations

from pathlib import Path

import pytest

from vidgen import audio, ffmpeg
from vidgen.spec import parse_project
from vidgen.timing import SceneTiming, Word

needs_ffmpeg = pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")


@needs_ffmpeg
def test_all_procedural_sfx_types_synthesize_and_mix(tmp_path: Path):
    sfx_dir = tmp_path / "sfx"
    for kind in audio.SFX_TYPES:
        wav = audio.make_sfx(kind, sfx_dir)
        assert wav.is_file()
        assert ffmpeg.probe_duration(wav) > 0.03

    proj = parse_project({
        "title": "Rich SFX test",
        "sfx": "rich",
        "scenes": [
            {"id": "s1", "kind": "hook", "narration": "Bất ngờ lớn hôm nay.",
             "sfx_cues": [{"type": "ding", "at": "hôm nay", "volume": 0.4}]},
            {"id": "s2", "kind": "answer", "takeaway": "Chốt ý", "narration": "Đáp án chính xác."},
        ],
    }, tmp_path)
    tl = [
        SceneTiming("s1", 0.0, 2.0, 0.1, 1.5, [Word("Bất", 0.1, 0.4), Word("ngờ", 0.4, 0.7), Word("lớn", 0.7, 1.0), Word("hôm", 1.0, 1.3), Word("nay.", 1.3, 1.6)]),
        SceneTiming("s2", 2.0, 2.0, 0.1, 1.5, [Word("Đáp", 0.1, 0.5), Word("án", 0.5, 0.9)]),
    ]
    events = audio.resolve_sfx_events(proj, tl, sfx_dir)
    # Expect: 1 scene whoosh + 1 hook impact + 1 answer ding + 1 explicit cue ding @ 1.0s
    assert len(events) == 4
    assert any(abs(ts - 1.0) < 0.02 for _, ts, _ in events)
