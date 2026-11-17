import base64
import json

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


def test_legacy_gemini_cache_realigns_without_claiming_engine_timestamps(tmp_path, monkeypatch):
    text = "Xin chào."
    key = tts.cache_key(text, "Aoede", "+0%", "+0Hz", "gemini", "|")
    (tmp_path / f"{key}.wav").write_bytes(b"existing-provider-audio")
    metadata = {"file": f"{key}.wav", "duration": 2, "boundaries": True, "whisper": False,
                "words": [{"text": "Xin", "t0": 0, "t1": .1}, {"text": "chào.", "t0": .1, "t1": .2}],
                "envelope": [1]}
    (tmp_path / f"{key}.json").write_text(json.dumps(metadata), encoding="utf-8")
    fresh = [Word("Xin", .1, .6), Word("chào.", .7, 1.8)]
    monkeypatch.setattr(tts, "align_by_pauses", lambda *a: fresh)
    monkeypatch.setattr(tts, "_gemini", lambda *a: pytest.fail("raw cache must avoid API calls"))
    result = tts.synthesize(text, "Aoede", tmp_path, provider="gemini")
    assert result.cached and result.words == fresh and not result.boundaries
    assert result.provider == "gemini" and result.voice == "Aoede"
    assert result.model is None and result.alignment == "pause_estimate"
    unaligned = tts.synthesize(text, "Aoede", tmp_path, provider="gemini", align=False)
    assert unaligned.alignment == "proportional_estimate"
    assert unaligned.words[-1].t1 == 2


def test_new_gemini_cache_preserves_actual_fallback_model(tmp_path, monkeypatch):
    monkeypatch.setattr(tts, "_gemini", lambda *a: (b"audio", ".wav", [], tts.GEMINI_TTS_FALLBACK))
    monkeypatch.setattr(tts.ffmpeg, "probe_duration", lambda *a: 2.0)
    monkeypatch.setattr(tts, "envelope", lambda *a: [1])
    result = tts.synthesize("Xin chào.", "Aoede", tmp_path, provider="gemini", align=False)
    assert result.model == tts.GEMINI_TTS_FALLBACK
    assert result.alignment == "proportional_estimate" and not result.boundaries
    monkeypatch.setattr(tts, "_gemini", lambda *a: pytest.fail("must use cache"))
    cached = tts.synthesize("Xin chào.", "Aoede", tmp_path, provider="gemini", align=False)
    assert cached.cached and cached.model == tts.GEMINI_TTS_FALLBACK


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


def test_gemini_38_library_voice_uses_interactions_api(monkeypatch):
    """vi-vn-* / voice_* ids go to the 3.8 Interactions API: verbatim text, style as speech_metadata, WAV parsed."""
    sent = {}

    def fake_post(url, headers, body, timeout=120):
        sent.update(url=url, body=body)
        wav = base64.b64encode(b"RIFF....WAVEfmt ").decode()
        return json.dumps({"status": "completed", "model": "gemini-3.8-flash-tts",
                           "steps": [{"type": "model_output", "content": [{"type": "audio", "mime_type": "audio/wav", "data": wav}]}]}).encode()

    monkeypatch.setattr(tts.env, "get", lambda name: "k" if name == "GEMINI_API_KEY" else None)
    monkeypatch.setattr(tts, "_post_json", fake_post)
    blob, ext, words, model = tts._gemini("Cạch! Nồi cơm.", "vi-vn-tutor-1", "hào hứng", None)
    assert sent["url"].endswith("/v1beta/interactions") and model == "gemini-3.8-flash-tts"
    part = sent["body"]["input"][0]["content"][0]
    assert part["text"] == "Cạch! Nồi cơm." and part["annotations"] == [{"type": "speech_metadata", "style": "hào hứng"}]
    assert sent["body"]["generation_config"]["speech_config"] == [{"voice": "vi-vn-tutor-1"}]
    assert blob.startswith(b"RIFF") and ext == ".wav" and words == []
    assert tts._gemini_library_voice("voice_w456lqj5k2e9") and not tts._gemini_library_voice("Aoede")
