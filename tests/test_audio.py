from pathlib import Path

import pytest

from vidgen import audio, ffmpeg
from vidgen.timing import SceneTiming

needs_ffmpeg = pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")


def tone(path: Path, seconds: float, freq: int = 440) -> Path:
    ffmpeg.run(["-f", "lavfi", "-i", f"sine=frequency={freq}:duration={seconds}", "-ar", "24000", "-ac", "1", str(path)])
    return path


@needs_ffmpeg
def test_whoosh_generated(tmp_path):
    out = audio.make_whoosh(tmp_path / "whoosh.wav", duration=0.6)
    assert out.exists()
    assert abs(ffmpeg.probe_duration(out) - 0.6) < 0.05


@needs_ffmpeg
def test_voice_track_has_total_duration(tmp_path):
    a = tone(tmp_path / "a.wav", 1.0)
    b = tone(tmp_path / "b.wav", 1.5, 660)
    timeline = [SceneTiming("s1", 0.0, 2.0, 0.4, 1.0), SceneTiming("s2", 2.0, 2.5, 0.4, 1.5)]
    out = audio.build_voice_track(timeline, {"s1": a, "s2": b}, total=4.5, out_wav=tmp_path / "voice.wav")
    assert abs(ffmpeg.probe_duration(out) - 4.5) < 0.1


@needs_ffmpeg
def test_mix_master_with_music_and_sfx(tmp_path):
    voice = tone(tmp_path / "voice.wav", 3.0)
    music = tone(tmp_path / "music.wav", 1.0, 220)   # shorter than total: must loop
    sfx = audio.make_whoosh(tmp_path / "whoosh.wav")
    out = audio.mix_master(voice, music, 0.2, sfx, [0.0, 1.5], total=3.0, out_wav=tmp_path / "master.wav")
    assert abs(ffmpeg.probe_duration(out) - 3.0) < 0.1


@needs_ffmpeg
def test_mix_master_voice_only(tmp_path):
    voice = tone(tmp_path / "voice.wav", 2.0)
    out = audio.mix_master(voice, None, 0.0, None, [], total=2.0, out_wav=tmp_path / "master.wav")
    assert abs(ffmpeg.probe_duration(out) - 2.0) < 0.1


def test_duck_filter_uses_sidechain():
    assert audio.duck_filter().startswith("sidechaincompress=")


def test_pick_music(tmp_path):
    (tmp_path / "calm-piano.mp3").write_bytes(b"x")
    (tmp_path / "upbeat-tech.mp3").write_bytes(b"x")
    (tmp_path / "notes.txt").write_bytes(b"x")
    assert audio.pick_music(tmp_path, "none", None, "seed") is None
    assert audio.pick_music(tmp_path, "auto", "tech", "seed").name == "upbeat-tech.mp3"
    assert audio.pick_music(tmp_path, "auto", None, "seed") in audio.list_music(tmp_path)
    assert audio.pick_music(tmp_path, "calm-piano.mp3", None, "seed").name == "calm-piano.mp3"
    assert audio.pick_music(tmp_path, "missing.mp3", None, "seed") is None
    assert audio.pick_music(tmp_path / "nope", "auto", None, "seed") is None
