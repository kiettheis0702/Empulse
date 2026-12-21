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


@needs_ffmpeg
def test_spectral_ducking_attenuates_vocal_midband_without_bass_pumping(tmp_path):
    import wave
    import struct
    import math

    # Voice active from 0.8s..2.2s, silent before & after
    voice = tmp_path / "voice_burst.wav"
    ffmpeg.run([
        "-f", "lavfi",
        "-i", "aevalsrc='if(between(t\\,0.8\\,2.2)\\,0.45*sin(2*PI*320*t)\\,0)':d=3.0:s=48000",
        "-ac", "1", str(voice),
    ])
    # Music bed: pure 95 Hz bass + pure 1800 Hz vocal-band synth
    music = tmp_path / "music_two_band.wav"
    ffmpeg.run([
        "-f", "lavfi",
        "-i", "aevalsrc='0.35*sin(2*PI*95*t)+0.35*sin(2*PI*1800*t)':d=3.0:s=48000",
        "-ac", "2", str(music),
    ])
    # Also render a music-only control (silent voice) to measure exact band ducking
    silent_voice = tmp_path / "voice_silent.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono:d=3.0", str(silent_voice)])

    ducked_out = audio.mix_master(voice, music, 0.8, None, [], total=3.0, out_wav=tmp_path / "ducked.wav")
    unducked_out = audio.mix_master(silent_voice, music, 0.8, None, [], total=3.0, out_wav=tmp_path / "unducked.wav")

    def _band_power(wav_path: Path, freq_hz: float, t0: float = 1.1, t1: float = 1.9) -> float:
        with wave.open(str(wav_path), "rb") as wf:
            sr = wf.getframerate()
            ch = wf.getnchannels()
            wf.setpos(int(t0 * sr))
            n = int((t1 - t0) * sr)
            raw = wf.readframes(n)
        vals = struct.unpack(f"<{n * ch}h", raw)
        mono = [vals[i * ch] / 32768.0 for i in range(n)]
        # Goertzel / DFT bin magnitude at exact target frequency (immune to 320Hz voice tone!)
        re_sum = sum(x * math.cos(2 * math.pi * freq_hz * k / sr) for k, x in enumerate(mono))
        im_sum = sum(x * math.sin(2 * math.pi * freq_hz * k / sr) for k, x in enumerate(mono))
        return math.hypot(re_sum, im_sum) / n

    bass_ducked = _band_power(ducked_out, 95.0)
    bass_free = _band_power(unducked_out, 95.0)
    mid_ducked = _band_power(ducked_out, 1800.0)
    mid_free = _band_power(unducked_out, 1800.0)

    # 1800 Hz vocal band must duck strongly (< 0.58x amplitude, > 4.7 dB cut), while 95 Hz bass stays steady (> 0.92x)!
    assert mid_ducked < mid_free * 0.58
    assert bass_ducked > bass_free * 0.92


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


def test_should_master_voice_skips_double_mastering_for_voice_studio(tmp_path):
    from types import SimpleNamespace
    from vidgen import spec

    data_default = {
        "title": "Probe",
        "template": "bespoke",
        "voice": {"provider": "studio", "name": "empire-nam"},
        "scenes": [{"id": "s1", "kind": "hook", "title": "x", "narration": "Xin chào các bạn."}],
    }
    proj = spec.parse_project(data_default, tmp_path)
    assert proj.voice["master"] == "auto"

    studio_res = {"s1": SimpleNamespace(model="voice_studio:voxcpm2")}
    edge_res = {"s1": SimpleNamespace(model=None)}

    # Default 'auto': skip double-mastering for voice_studio:*, run mastering for Edge/Gemini/OpenAI
    assert audio.should_master_voice(proj.voice, studio_res) is False
    assert audio.should_master_voice(proj.voice, edge_res) is True

    # Explicit boolean and string overrides must be honored
    assert audio.should_master_voice({**proj.voice, "master": True}, studio_res) is True
    assert audio.should_master_voice({**proj.voice, "master": "true"}, studio_res) is True
    assert audio.should_master_voice({**proj.voice, "master": False}, edge_res) is False
    assert audio.should_master_voice({**proj.voice, "master": "false"}, edge_res) is False

