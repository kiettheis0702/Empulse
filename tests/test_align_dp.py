"""Pause-anchored alignment v3: sentence ends go to the long pauses, clause commas to the short ones in between."""
import pytest

from vidgen import ffmpeg, tts

needs_ffmpeg = pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")


def tone_with_gaps(path, duration, gaps):
    expr = "+".join(f"between(t,{a},{b})" for a, b in gaps)
    ffmpeg.run(["-f", "lavfi", "-i", f"sine=frequency=300:duration={duration}",
                "-af", f"volume='if({expr},0,1)':eval=frame", "-ar", "24000", str(path)])


@needs_ffmpeg
def test_comma_anchored_to_short_pause_and_sentence_to_long_pause(tmp_path):
    # speech 0-1.0 | gap .35 | 1.35-2.2 | gap .9 | 3.1-4.0
    wav = tmp_path / "v.wav"
    tone_with_gaps(wav, 4.0, [(1.0, 1.35), (2.2, 3.1)])
    words = tts.align_by_pauses("Một, hai ba. Bốn năm.".split(), wav, 4.0)
    assert words[0].t1 == pytest.approx(1.0, abs=0.1)      # "Một," ends at the short pause
    assert words[1].t0 == pytest.approx(1.35, abs=0.1)     # "hai" starts after it
    assert words[2].t1 == pytest.approx(2.2, abs=0.1)      # "ba." ends at the long pause
    assert words[3].t0 == pytest.approx(3.1, abs=0.1)


@needs_ffmpeg
def test_breath_pauses_do_not_steal_sentence_anchors(tmp_path):
    # four speech bursts but only two sentences: the two longest gaps are breaths inside sentence 1? no - the DP must
    # keep the sentence end at the pause closest to the proportional position among long pauses.
    # speech 0-1.2 | gap .3 (breath) | 1.5-2.6 | gap .8 (sentence end) | 3.4-4.4 | gap .3 (breath) | 4.7-5.6
    wav = tmp_path / "v.wav"
    tone_with_gaps(wav, 5.6, [(1.2, 1.5), (2.6, 3.4), (4.4, 4.7)])
    tokens = "Câu đầu tiên khá dài đấy. Câu hai cũng dài tương tự.".split()
    words = tts.align_by_pauses(tokens, wav, 5.6)
    assert words[5].t1 == pytest.approx(2.6, abs=0.12)     # "đấy." ends at the sentence pause
    assert words[6].t0 == pytest.approx(3.4, abs=0.12)
    assert words[-1].t1 == pytest.approx(5.6, abs=0.01)
    assert all(b.t0 >= a.t0 for a, b in zip(words, words[1:]))   # monotone


def test_dense_words_between_close_pauses_cannot_overlap_or_pass_duration(tmp_path, monkeypatch):
    # Missing speech pauses leave very little time after an anchor; no artificial minimum may extend it.
    tokens = "hinh mat tren trong day. trong mat luc nuoc phai khong day chu, luc. day hinh, tren. luc, tren, luc luc, Tau day day".split()
    duration = 6.18840339858243
    gaps = [(3.6957124799495933, 4.349460232852337), (4.408315683897472, 4.715359456016692),
            (5.216933511271422, 5.839860910460999)]
    monkeypatch.setattr(tts, "detect_silences", lambda *a: gaps)
    words = tts.align_by_pauses(tokens, tmp_path / "fake.wav", duration)
    assert [w.text for w in words] == tokens
    assert all(0 <= w.t0 <= w.t1 <= duration + .0005 for w in words)
    assert all(a.t1 <= b.t0 for a, b in zip(words, words[1:]))


def test_clause_anchor_never_crosses_previous_sentence(tmp_path, monkeypatch):
    # Sparse silences: the comma at token 30 used to steal gap 4, preceding the sentence at token 28 (gap 5).
    tokens = "mat. nuoc nuoc. tren, nhung, mat thep, tau tau. tren. vi nhung, nuoc thep vi. mat. vi tau tren noi nuoc, mat noi tau. thep mat tren nhung. tau thep, tren tren tren thep".split()
    duration = 11.154009842388508
    gaps = [(0.7028790641680497, 1.7859601589871064), (2.60003417606461, 2.8999327098345034),
            (3.0539803176431164, 3.648715219338857), (5.223130538485327, 6.498034563099855),
            (9.96241849911512, 10.36884485713827), (10.386222550584257, 10.919609055534586)]
    monkeypatch.setattr(tts, "detect_silences", lambda *a: gaps)
    words = tts.align_by_pauses(tokens, tmp_path / "fake.wav", duration)
    assert words[27].t1 == pytest.approx(gaps[5][0], abs=.001)
    assert words[28].t0 == pytest.approx(gaps[5][1], abs=.001)
    assert all(0 <= w.t0 <= w.t1 <= duration + .0005 for w in words)
    assert all(a.t1 <= b.t0 for a, b in zip(words, words[1:]))
