"""Pause compression on whole-script audio."""
import pytest

from vidgen import ffmpeg, tts
from vidgen.timing import Word

needs_ffmpeg = pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")


@needs_ffmpeg
def test_long_pauses_are_shortened_and_words_shifted(tmp_path):
    # tone 0-1s, silence 1-2.2s (1.2s), tone 2.2-3.2s, silence 3.2-3.5 (0.3s, kept), tone 3.5-4.5s
    wav = tmp_path / "in.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=4.5",
                "-af", "volume='if(between(t,1,2.2)+between(t,3.2,3.5),0,1)':eval=frame", "-ar", "24000", str(wav)])
    words = [Word("a", 0.0, 0.5), Word("b", 0.5, 1.0), Word("c", 2.2, 2.7), Word("d", 2.7, 3.2), Word("e", 3.5, 4.5)]
    out, new_words, dur = tts.compress_pauses(wav, words, 4.5, tmp_path / "tight.wav", keep=0.4)
    assert out.exists()
    assert dur == pytest.approx(4.5 - (1.2 - 0.4), abs=0.08)
    assert [w.text for w in new_words] == ["a", "b", "c", "d", "e"]
    assert new_words[2].t0 == pytest.approx(2.2 - 0.8, abs=0.06)   # shifted by the removed 0.8 s
    assert new_words[4].t0 == pytest.approx(3.5 - 0.8, abs=0.06)   # short pause untouched
    assert new_words[1].t1 == pytest.approx(1.0, abs=0.01)


@needs_ffmpeg
def test_no_long_pause_returns_original(tmp_path):
    wav = tmp_path / "in.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=1", "-ar", "24000", str(wav)])
    out, words, dur = tts.compress_pauses(wav, [Word("a", 0, 1)], 1.0, tmp_path / "tight.wav", keep=0.4)
    assert out == wav and dur == 1.0 and words[0].t1 == 1
