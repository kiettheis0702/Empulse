import json
from pathlib import Path

import pytest

from vidgen.spec import SpecError, load_project, parse_project, slugify


def minimal(**over):
    data = {"title": "Tuổi 24 của Hoa hậu Thanh Thủy",
            "scenes": [{"kind": "hook", "narration": "Xin chào."}]}
    data.update(over)
    return data


def test_slugify_vietnamese():
    assert slugify("Tuổi 24 của Hoa hậu Thanh Thủy") == "tuoi-24-cua-hoa-hau-thanh-thuy"
    assert slugify("Đường thẳng vs. Vòng lặp!!") == "duong-thang-vs-vong-lap"


def test_defaults_filled():
    p = parse_project(minimal(), Path("."))
    assert p.slug == "tuoi-24-cua-hoa-hau-thanh-thuy"
    assert (p.width, p.height, p.fps) == (1080, 1920, 30)
    assert p.voice["provider"] == "auto" and p.voice["name"] == "auto"
    assert p.voice["continuous"] is True and p.voice["master"] == "auto" and p.voice["pause"] == 0.7
    assert p.template == "news/light"
    assert p.scenes[0].id == "s1"
    assert p.sfx is True


def test_aspect_16_9():
    p = parse_project(minimal(aspect="16:9"), Path("."))
    assert (p.width, p.height) == (1920, 1080)


def test_missing_narration_raises():
    with pytest.raises(SpecError, match=r"scenes\[0\].*narration"):
        parse_project(minimal(scenes=[{"kind": "hook"}]), Path("."))


def test_unknown_kind_raises():
    with pytest.raises(SpecError, match="unknown kind"):
        parse_project(minimal(scenes=[{"kind": "dance", "narration": "x"}]), Path("."))


def test_duplicate_ids_raise():
    scenes = [{"id": "a", "kind": "hook", "narration": "x"},
              {"id": "a", "kind": "outro", "narration": "y"}]
    with pytest.raises(SpecError, match="unique"):
        parse_project(minimal(scenes=scenes), Path("."))


def test_scene_extra_fields_go_to_data():
    scenes = [{"kind": "stat", "narration": "x", "value": "300 m", "label": "cách biển",
               "image": {"query": "beach"}, "emphasis": ["300 m"]}]
    p = parse_project(minimal(scenes=scenes), Path("."))
    s = p.scenes[0]
    assert s.data == {"value": "300 m", "label": "cách biển"}
    assert s.image == {"query": "beach"}
    assert s.emphasis == ["300 m"]


def test_load_project_bad_json(tmp_path):
    f = tmp_path / "project.json"
    f.write_text("{bad json}", encoding="utf-8")
    with pytest.raises(SpecError, match="invalid JSON"):
        load_project(f)


def test_load_project_ok(tmp_path):
    f = tmp_path / "project.json"
    f.write_text(json.dumps(minimal(), ensure_ascii=False), encoding="utf-8")
    p = load_project(f)
    assert p.root == tmp_path


def test_studio_voice_defaults_do_not_inherit_edge_rate_or_pause():
    p_default = parse_project(minimal(voice={"provider": "studio"}), Path("."))
    assert p_default.voice_user == {"provider": "studio"}
    assert p_default.voice["rate"] == "+0%"
    assert p_default.voice["pitch"] == "+0Hz"
    assert p_default.voice["pause"] is None

    p_custom = parse_project(minimal(voice={"provider": "studio", "rate": "+10%", "pause": 0.8}), Path("."))
    assert p_custom.voice["rate"] == "+10%"
    assert p_custom.voice["pause"] == 0.8
