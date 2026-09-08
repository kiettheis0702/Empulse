import pytest

from vidgen import tts
from vidgen.timing import Word


def test_cache_key_stable_and_distinct():
    a = tts.cache_key("xin chào", "vi-VN-HoaiMyNeural", "+0%", "+0Hz")
    b = tts.cache_key("xin chào", "vi-VN-HoaiMyNeural", "+0%", "+0Hz")
    c = tts.cache_key("xin chào", "vi-VN-NamMinhNeural", "+0%", "+0Hz")
    assert a == b and a != c and len(a) == 16


def test_resolve_voice_alias():
    assert tts.resolve_voice("namminh") == "vi-VN-NamMinhNeural"
    assert tts.resolve_voice("vi-VN-HoaiMyNeural") == "vi-VN-HoaiMyNeural"


def test_align_keeps_punctuation():
    tokens = "Xin chào, các bạn.".split()
    bounds = [Word("Xin", 0.0, 0.2), Word("chào", 0.2, 0.5), Word("các", 0.6, 0.8), Word("bạn", 0.8, 1.1)]
    words = tts.align_words(tokens, bounds, 1.3)
    assert [w.text for w in words] == ["Xin", "chào,", "các", "bạn."]
    assert words[1].t0 == 0.2 and words[3].t1 == 1.1


def test_align_interpolates_unmatched_tokens():
    tokens = "cách biển 300 m thôi".split()
    # engine spoke "ba trăm mét" for "300 m": boundaries do not match those tokens
    bounds = [Word("cách", 0.0, 0.2), Word("biển", 0.2, 0.5), Word("ba", 0.5, 0.7),
              Word("trăm", 0.7, 0.9), Word("mét", 0.9, 1.2), Word("thôi", 1.3, 1.6)]
    words = tts.align_words(tokens, bounds, 1.8)
    assert [w.text for w in words] == tokens
    assert words[2].t0 >= 0.5 and words[3].t1 <= 1.3
    assert words[4].t0 == 1.3
    for a, b in zip(words, words[1:]):
        assert a.t1 <= b.t0 + 1e-6


def test_align_without_boundaries_falls_back():
    words = tts.align_words("một hai ba".split(), [], 3.0)
    assert len(words) == 3 and words[-1].t1 == 3.0


@pytest.mark.integration
def test_edge_synthesis_vietnamese(tmp_path):
    result = tts.synthesize("Xin chào các bạn, hôm nay trời đẹp.", "hoaimy", tmp_path, rate="+5%")
    assert result.mp3.exists()
    assert 1.0 < result.duration < 6.0
    assert result.boundaries is True
    assert [w.text for w in result.words] == "Xin chào các bạn, hôm nay trời đẹp.".split()
    assert result.words[-1].t1 <= result.duration + 0.05
    again = tts.synthesize("Xin chào các bạn, hôm nay trời đẹp.", "hoaimy", tmp_path, rate="+5%")
    assert again.cached is True
