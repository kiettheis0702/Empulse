from vidgen.timing import Word, build_cues, fallback_words, scene_timeline, total_duration
from vidgen.subtitles import to_srt


def test_fallback_words_cover_duration():
    words = fallback_words("Xin chào các bạn thân mến", 2.5)
    assert len(words) == 6
    assert words[0].t0 == 0.0
    assert words[-1].t1 == 2.5
    for a, b in zip(words, words[1:]):
        assert a.t1 == b.t0


def test_fallback_words_empty():
    assert fallback_words("", 2.0) == []


def _words(text, step=0.3):
    out, t = [], 0.0
    for tok in text.split():
        out.append(Word(tok, round(t, 3), round(t + step, 3)))
        t += step
    return out


def test_cues_respect_max_chars():
    words = _words("một hai ba bốn năm sáu bảy tám chín mười mười-một mười-hai")
    cues = build_cues(words, max_chars=14)
    assert len(cues) > 1
    for cue in cues:
        assert len(cue.text) <= 14 or len(cue.words) == 1


def test_cues_break_after_sentence():
    words = _words("Câu một kết thúc. Câu hai bắt đầu")
    cues = build_cues(words, max_chars=80)
    assert [c.text for c in cues] == ["Câu một kết thúc.", "Câu hai bắt đầu"]


def test_cues_break_on_long_gap():
    words = [Word("a", 0, 0.3), Word("b", 0.3, 0.6), Word("c", 2.0, 2.3)]
    cues = build_cues(words, max_chars=80, max_gap=0.8)
    assert [c.text for c in cues] == ["a b", "c"]


def test_cue_hold_never_overlaps_next():
    words = [Word("a", 0, 0.3), Word("b", 0.35, 0.6), Word("c", 3.0, 3.3)]
    cues = build_cues(words, max_chars=3, hold=0.5)
    assert cues[0].t1 <= cues[1].t0
    assert cues[-1].t1 == 3.8


def test_scene_timeline_shifts_and_accumulates():
    tl = scene_timeline([("s1", _words("xin chào"), 0.6), ("s2", _words("tạm biệt"), 0.6)],
                        lead_in=0.4, tail=0.6, min_duration=2.0)
    assert tl[0].start == 0.0 and tl[0].duration == 2.0   # min_duration wins over 1.6
    assert tl[0].words[0].t0 == 0.4
    assert tl[1].start == 2.0
    assert total_duration(tl) == 4.0


def test_srt_format():
    tl = scene_timeline([("s1", _words("xin chào các bạn"), 1.2)], lead_in=0.4, tail=0.6)
    srt = to_srt(tl)
    assert srt.startswith("1\n00:00:00,400 --> ")
    assert "xin chào các bạn" in srt
