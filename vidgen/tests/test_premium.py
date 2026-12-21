"""Director-mode additions: project theme, image defaults, OpenAI image provider, whisper alignment."""
import base64
import io
import json
from pathlib import Path

import pytest

from vidgen import assets, compose, tts
from vidgen.spec import SpecError, parse_project
from vidgen.timing import Word, scene_timeline

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 16


def test_theme_and_images_defaults_parse():
    p = parse_project({"title": "T", "theme": {"vars": {"--red": "#ff0000"}, "css": ".x{color:red}"},
                       "images": {"provider": "free", "style": "watercolor"},
                       "scenes": [{"kind": "hook", "narration": "x"}]}, Path("."))
    assert p.theme["vars"]["--red"] == "#ff0000"
    assert p.images["provider"] == "free" and p.images["style"] == "watercolor" and p.images["quality"] == "medium"
    with pytest.raises(SpecError, match="theme"):
        parse_project({"title": "T", "theme": "red", "scenes": [{"kind": "hook", "narration": "x"}]}, Path("."))


def test_theme_injected_last(tmp_path):
    p = parse_project({"title": "T", "theme": {"vars": {"--red": "#ff0000"}, "css": ".headline{font-size:9rem}"},
                       "scenes": [{"id": "s1", "kind": "hook", "narration": "Xin chào"}]}, tmp_path)
    timing = scene_timeline([("s1", [Word("Xin", 0, .3), Word("chào", .3, .6)], 0.6)])[0]
    html = compose.compose_scene(p, p.scenes[0], timing, None, 2.0, tmp_path / "s1.html").read_text(encoding="utf-8")
    assert '<style id="vg-theme">:root{--red:#ff0000}.headline{font-size:9rem}</style>' in html
    assert html.rstrip().endswith("</html>") and html.index("vg-theme") > html.index("window.VG")


def test_openai_image_provider(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    calls = []

    def fake_get(url, headers=None, timeout=120, data=None):
        calls.append((url, json.loads(data)))
        return json.dumps({"data": [{"b64_json": base64.b64encode(PNG).decode()}]}).encode(), "application/json"

    monkeypatch.setattr(assets, "_http_get", fake_get)
    path, src = assets.generate_image("a cat", 1080, 1920, tmp_path, style="line art", provider="auto", quality="high", log=lambda *_: None)
    assert src == "openai" and path.read_bytes() == PNG
    url, body = calls[0]
    assert url.endswith("/v1/images/generations")
    assert body["size"] == "1024x1536" and body["quality"] == "high" and body["prompt"] == "a cat, line art"
    # cached second call
    assets.generate_image("a cat", 1080, 1920, tmp_path, style="line art", provider="openai", quality="high", log=lambda *_: None)
    assert len(calls) == 1


def test_free_provider_never_calls_openai(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    fetched = []

    def fetch(url, headers):
        fetched.append(url)
        return PNG, "image/jpeg"

    path, src = assets.generate_image("a dog", 1080, 1920, tmp_path, provider="free", fetch=fetch, log=lambda *_: None)
    assert src == "pollinations" and fetched and fetched[0].startswith(assets.POLLINATIONS_URL)


def test_project_image_defaults_flow_into_blocks(tmp_path, monkeypatch):
    seen = {}

    def fake_generate(prompt, w, h, dest, style=None, provider="auto", fetch=None, log=None, quality="medium", seed=None):
        seen.update(prompt=prompt, style=style, provider=provider, quality=quality, seed=seed)
        f = dest / "x.png"
        dest.mkdir(parents=True, exist_ok=True)
        f.write_bytes(PNG)
        return f, provider

    monkeypatch.setattr(assets, "generate_image", fake_generate)
    p = parse_project({"title": "T", "images": {"provider": "gemini", "style": "editorial photo", "quality": "high", "seed": 7},
                       "scenes": [{"kind": "hook", "narration": "x", "image": {"prompt": "sunrise"}}]}, tmp_path)
    media, _ = assets.resolve_media(p, tmp_path / "work", pexels_key="", log=lambda *_: None)
    assert media["s1"].source == "gemini"
    assert seen == {"prompt": "sunrise", "style": "editorial photo", "provider": "gemini", "quality": "high", "seed": 7}


def test_whisper_alignment_parses_words(monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    captured = {}

    class FakeResp(io.BytesIO):
        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

    def fake_urlopen(req, timeout=120):
        captured["ctype"] = req.headers.get("Content-type")
        captured["body"] = req.data
        return FakeResp(json.dumps({"words": [{"word": "Xin", "start": 0.1, "end": 0.4}, {"word": "chào", "start": 0.4, "end": 0.8}]}).encode())

    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    words = tts.whisper_words(b"ID3fake", ".mp3")
    assert [w.text for w in words] == ["Xin", "chào"] and words[1].t1 == 0.8
    assert captured["ctype"].startswith("multipart/form-data; boundary=")
    assert b'name="model"\r\n\r\nwhisper-1' in captured["body"] and b"timestamp_granularities[]" in captured["body"]
    aligned = tts.align_words("Xin chào!".split(), words, 1.0)
    assert [w.text for w in aligned] == ["Xin", "chào!"] and aligned[0].t0 == 0.1


def test_whisper_without_key_is_noop(monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    assert tts.whisper_words(b"x", ".mp3") == []
