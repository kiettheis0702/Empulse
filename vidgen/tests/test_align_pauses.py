"""Sentence-level alignment from silences (for voices without word timestamps)."""
import pytest

from vidgen import ffmpeg, tts

needs_ffmpeg = pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")


@needs_ffmpeg
def test_sentences_map_to_speech_segments(tmp_path):
    # three tone bursts: 0-1.2, 1.7-3.0, 3.5-4.2  (gaps 0.5 s)
    wav = tmp_path / "v.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=300:duration=4.2",
                "-af", "volume='if(between(t,1.2,1.7)+between(t,3.0,3.5),0,1)':eval=frame", "-ar", "24000", str(wav)])
    tokens = "Câu một dài hơn. Câu hai. Xong!".split()
    words = tts.align_by_pauses(tokens, wav, 4.2)
    assert [w.text for w in words] == tokens
    assert words[0].t0 == pytest.approx(0.0, abs=0.05) and words[3].t1 == pytest.approx(1.2, abs=0.1)
    assert words[4].t0 == pytest.approx(1.7, abs=0.1) and words[5].t1 == pytest.approx(3.0, abs=0.1)
    assert words[6].t0 == pytest.approx(3.5, abs=0.1)


@needs_ffmpeg
def test_extra_short_pauses_are_ignored(tmp_path):
    # bursts: 0-1.0 | gap 0.3 | 1.3-2.0 | gap 0.9 | 2.9-4.0  -> two sentences; the long gap is the boundary
    wav = tmp_path / "v.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=300:duration=4",
                "-af", "volume='if(between(t,1.0,1.3)+between(t,2.0,2.9),0,1)':eval=frame", "-ar", "24000", str(wav)])
    words = tts.align_by_pauses("Một, hai ba. Bốn năm.".split(), wav, 4.0)
    assert words[2].t1 == pytest.approx(2.0, abs=0.1)     # "ba." ends before the long gap
    assert words[3].t0 == pytest.approx(2.9, abs=0.1)     # "Bốn" starts after it


@needs_ffmpeg
def test_mismatch_falls_back_to_proportional(tmp_path):
    wav = tmp_path / "v.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=300:duration=2", "-ar", "24000", str(wav)])
    words = tts.align_by_pauses("Một. Hai. Ba.".split(), wav, 2.0)   # 3 sentences, 1 segment
    assert len(words) == 3 and words[-1].t1 == 2.0


def test_pick_provider(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    assert tts.pick_provider("auto") == "edge"
    monkeypatch.setenv("GEMINI_API_KEY", "x")
    assert tts.pick_provider("auto") == "gemini"
    assert tts.pick_provider("edge") == "edge"
