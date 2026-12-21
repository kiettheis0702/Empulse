"""Continuous narration: one synthesis for the whole script, cut per scene at pauses."""
from pathlib import Path

import pytest

from vidgen import ffmpeg, tts
from vidgen.timing import Word

needs_ffmpeg = pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")


@needs_ffmpeg
def test_script_is_cut_at_pauses(tmp_path, monkeypatch):
    # fake whole-script synthesis: 6 s tone, words for "Xin chào." (0-1.0s) and "Tạm biệt nhé." (2.0-3.5s), "Hết." (5.0-5.5)
    wav = tmp_path / "whole.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=6", "-ar", "24000", "-ac", "1", str(wav)])
    words = [Word("Xin", 0.0, 0.5), Word("chào.", 0.5, 1.0),
             Word("Tạm", 2.0, 2.5), Word("biệt", 2.5, 3.0), Word("nhé.", 3.0, 3.5),
             Word("Hết.", 5.0, 5.5)]
    calls = []

    def fake_synth(text, voice, out_dir, rate="+0%", pitch="+0Hz", **kw):
        calls.append(text)
        return tts.TTSResult(wav, 6.0, words, cached=False, boundaries=True)

    monkeypatch.setattr(tts, "synthesize", fake_synth)
    res = tts.synthesize_script([("a", "Xin chào."), ("b", "Tạm biệt nhé."), ("c", "Hết.")], "hoaimy", tmp_path)
    assert calls == ["Xin chào. Tạm biệt nhé. Hết."]
    a, b, c = res["a"], res["b"], res["c"]
    assert a.duration == pytest.approx(1.5, abs=0.01)         # cut halfway in the 1.0-2.0 pause
    assert b.duration == pytest.approx(4.25 - 1.5, abs=0.01)  # 1.5 .. 4.25
    assert c.duration == pytest.approx(6.0 - 4.25, abs=0.01)
    assert [w.text for w in b.words] == ["Tạm", "biệt", "nhé."]
    assert b.words[0].t0 == pytest.approx(0.5, abs=0.001)     # 2.0 - 1.5
    assert abs(ffmpeg.probe_duration(b.audio) - b.duration) < 0.05
    assert len(b.envelope) > 0


def test_token_mismatch_raises(tmp_path, monkeypatch):
    monkeypatch.setattr(tts, "synthesize", lambda *a, **k: tts.TTSResult(Path("x.wav"), 1.0, [Word("a", 0, 1)], False, True))
    with pytest.raises(tts.TTSError, match="continuous"):
        tts.synthesize_script([("a", "một hai"), ("b", "ba")], "hoaimy", tmp_path)


@needs_ffmpeg
def test_pause_changes_audio_but_identical_request_reuses_it(tmp_path, monkeypatch):
    wav = tmp_path / "whole.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=4",
                "-af", "volume='if(between(t,1,2.5),0,1)':eval=frame", "-ar", "24000", str(wav)])
    words = [Word("Một.", 0, 1), Word("Hai.", 2.5, 4)]
    monkeypatch.setattr(tts, "synthesize", lambda *a, **k: tts.TTSResult(wav, 4, words, True, True))
    items = [("a", "Một."), ("b", "Hai.")]
    short = tts.synthesize_script(items, "hoaimy", tmp_path, pause=0.3)
    long = tts.synthesize_script(items, "hoaimy", tmp_path, pause=1.0)
    assert sum(r.duration for r in long.values()) - sum(r.duration for r in short.values()) == pytest.approx(.7, abs=.02)
    assert long["a"].audio != short["a"].audio
    for result in [*short.values(), *long.values()]:
        assert ffmpeg.probe_duration(result.audio) == pytest.approx(result.duration, abs=.01)
    timestamp = long["a"].audio.stat().st_mtime_ns
    again = tts.synthesize_script(items, "hoaimy", tmp_path, pause=1.0)
    assert again["a"].audio == long["a"].audio
    assert again["a"].audio.stat().st_mtime_ns == timestamp


@needs_ffmpeg
def test_repartitioning_same_script_recuts_audio(tmp_path, monkeypatch):
    wav = tmp_path / "whole.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=6", "-ar", "24000", str(wav)])
    words = [Word("Một.", 0, 1), Word("Hai.", 2, 3), Word("Ba.", 4, 5)]
    monkeypatch.setattr(tts, "synthesize", lambda *a, **k: tts.TTSResult(wav, 6, words, True, True))
    first = tts.synthesize_script([("a", "Một."), ("b", "Hai. Ba.")], "hoaimy", tmp_path, pause=None)
    second = tts.synthesize_script([("a", "Một. Hai."), ("b", "Ba.")], "hoaimy", tmp_path, pause=None)
    assert second["a"].audio != first["a"].audio
    assert ffmpeg.probe_duration(second["a"].audio) == pytest.approx(3.5, abs=.01)
    assert ffmpeg.probe_duration(second["b"].audio) == pytest.approx(2.5, abs=.01)


@needs_ffmpeg
def test_new_alignment_is_not_overridden_by_compressed_cache(tmp_path, monkeypatch):
    wav = tmp_path / "whole.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=4",
                "-af", "volume='if(between(t,1,2.5),0,1)':eval=frame", "-ar", "24000", str(wav)])
    words = [Word("Một.", 0, .8), Word("Hai.", 2.7, 4)]
    monkeypatch.setattr(tts, "synthesize", lambda *a, **k: tts.TTSResult(wav, 4, words, True, False))
    items = [("a", "Một."), ("b", "Hai.")]
    old = tts.synthesize_script(items, "Aoede", tmp_path, pause=.3)
    words[:] = [Word("Một.", 0, 1), Word("Hai.", 2.5, 4)]
    new = tts.synthesize_script(items, "Aoede", tmp_path, pause=.3)
    assert old["a"].words[-1].t1 == .8
    assert new["a"].words[-1].t1 == 1
    assert new["a"].audio != old["a"].audio
