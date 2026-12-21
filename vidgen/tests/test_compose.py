from pathlib import Path

import pytest

from vidgen import compose
from vidgen.assets import ImageAsset
from vidgen.spec import parse_project
from vidgen.timing import Word, scene_timeline


def make_project(template="news/light", tmp_path=Path(".")):
    data = {"title": "Bản tin thử", "template": template,
            "scenes": [{"id": "s1", "kind": "hook", "narration": "Xin chào các bạn.", "title": "Xin chào",
                        "emphasis": ["chào"]}]}
    return parse_project(data, tmp_path)


def make_timing():
    words = [Word("Xin", 0, .3), Word("chào", .3, .6), Word("các", .6, .8), Word("bạn.", .8, 1.1)]
    return scene_timeline([("s1", words, 1.1)])[0]


def test_list_templates_includes_news_light():
    names = [n for n, _ in compose.list_templates()]
    assert "news/light" in names
    assert not any(n.startswith("_") for n in names)


def test_compose_injects_data_and_runtime(tmp_path):
    p = make_project(tmp_path=tmp_path)
    img = ImageAsset(tmp_path / "a.jpg", "Ảnh: Test", "url")
    out = compose.compose_scene(p, p.scenes[0], make_timing(), img, 2.1, tmp_path / "s1.html")
    html = out.read_text(encoding="utf-8")
    assert compose.HEAD_MARKER not in html
    assert 'window.__SCENE={"id":"s1"' in html
    assert '"emphasis":["chào"]' in html
    assert "window.VG" in html and "@font-face" in html
    assert "file:///" in html and "a.jpg" in html


def test_unknown_template_lists_available(tmp_path):
    p = make_project(template="nope/none", tmp_path=tmp_path)
    with pytest.raises(compose.ComposeError, match="Available"):
        compose.compose_scene(p, p.scenes[0], make_timing(), None, 2.1, tmp_path / "x.html")


def test_creative_requires_custom_html(tmp_path):
    p = make_project(template="creative", tmp_path=tmp_path)
    with pytest.raises(compose.ComposeError, match="custom html"):
        compose.compose_scene(p, p.scenes[0], make_timing(), None, 2.1, tmp_path / "x.html",
                              custom_html=tmp_path / "missing.html")
    custom = tmp_path / "s1.custom.html"
    custom.write_text("<html><head><!--VIDGEN_HEAD--></head><body><h1>hi</h1></body></html>", encoding="utf-8")
    out = compose.compose_scene(p, p.scenes[0], make_timing(), None, 2.1, tmp_path / "x.html", custom_html=custom)
    assert "window.VG" in out.read_text(encoding="utf-8")


def test_missing_marker_raises(tmp_path):
    p = make_project(template="creative", tmp_path=tmp_path)
    custom = tmp_path / "bad.html"
    custom.write_text("<html><body>no marker</body></html>", encoding="utf-8")
    with pytest.raises(compose.ComposeError, match="VIDGEN_HEAD"):
        compose.compose_scene(p, p.scenes[0], make_timing(), None, 2.1, tmp_path / "x.html", custom_html=custom)


def test_project_token_and_timeline_are_injected(tmp_path):
    p = make_project(template="creative", tmp_path=tmp_path)
    custom = tmp_path / "s1.custom.html"
    custom.write_text('<html><head><!--VIDGEN_HEAD--></head><body><script src="{{PROJECT}}/visual.js"></script></body></html>',
                      encoding="utf-8")
    words = [Word("Một", 0, .4), Word("hai.", .4, .9)]
    timeline = scene_timeline([("s1", words, .9), ("s2", words, .9)])
    out = compose.compose_scene(p, p.scenes[0], timeline[0], None, timeline[-1].start + timeline[-1].duration,
                                tmp_path / "x.html", custom_html=custom, timeline=timeline)
    html = out.read_text(encoding="utf-8")
    assert "{{PROJECT}}" not in html
    assert tmp_path.resolve().as_uri() + "/visual.js" in html
    assert '"id":"s2","start":' in html.split("window.__TIMELINE=", 1)[1].split(";", 1)[0]
