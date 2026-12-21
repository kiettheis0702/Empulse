"""Project-level `stage` (fixed elements) and `mascot` (pose PNGs) plumbing: spec -> assets -> compose."""
import json
from pathlib import Path

import pytest

from vidgen import assets, compose
from vidgen.spec import SpecError, parse_project
from vidgen.timing import Word, scene_timeline

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 16


def project(tmp_path, **over):
    data = {"title": "iPhone hay Android", "template": "compare/duo-dark",
            "scenes": [{"id": "s1", "kind": "hook", "narration": "iPhone hay Android, bạn chọn gì?"}]}
    data.update(over)
    return parse_project(data, tmp_path)


def test_stage_and_mascot_parsed(tmp_path):
    p = project(tmp_path, stage={"left": {"name": "iPhone"}, "right": {"name": "Android"}},
                mascot={"poses": {"neutral": "m/neutral.png"}})
    assert p.stage["left"]["name"] == "iPhone"
    assert p.mascot["poses"]["neutral"] == "m/neutral.png"
    assert project(tmp_path).stage == {} and project(tmp_path).mascot == {}


def test_stage_and_mascot_validation(tmp_path):
    with pytest.raises(SpecError, match="stage"):
        project(tmp_path, stage="iPhone vs Android")
    with pytest.raises(SpecError, match="mascot"):
        project(tmp_path, mascot={"style": "chibi"})
    with pytest.raises(SpecError, match="poses"):
        project(tmp_path, mascot={"poses": ["a.png"]})


def test_resolve_mascot_from_paths_and_urls(tmp_path):
    (tmp_path / "m").mkdir()
    (tmp_path / "m" / "neutral.png").write_bytes(PNG)
    calls = []

    def fetch(url, headers):
        calls.append(url)
        return PNG, "image/png"

    p = project(tmp_path, mascot={"poses": {"neutral": "m/neutral.png", "point": "https://x/point.png", "idea": "m/missing.png"}})
    logs = []
    poses = assets.resolve_mascot(p, tmp_path / "work", fetch=fetch, log=logs.append)
    assert set(poses) == {"neutral", "point"}
    assert poses["neutral"].exists() and poses["point"].exists() and calls == ["https://x/point.png"]
    assert any("mascot.idea" in m for m in logs)


def test_resolve_mascot_prompt_without_openai_warns(tmp_path, monkeypatch):
    monkeypatch.delenv("OPENAI_API_KEY", raising=False)
    p = project(tmp_path, mascot={"prompt": "chibi boy in black jacket"})
    logs = []
    assert assets.resolve_mascot(p, tmp_path / "work", log=logs.append) == {}
    assert any("OPENAI_API_KEY" in m for m in logs)


def test_resolve_mascot_prompt_with_openai_uses_transparent_png(tmp_path, monkeypatch):
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    bodies = []

    def fake_http_get(url, headers=None, timeout=120, data=None):
        bodies.append(json.loads(data.decode("utf-8")))
        return json.dumps({"data": [{"b64_json": "iVBORw0KGgo="}]}).encode(), "application/json"

    monkeypatch.setattr(assets, "_http_get", fake_http_get)
    p = project(tmp_path, mascot={"prompt": "chibi boy", "pose_list": ["neutral", "point"]})
    poses = assets.resolve_mascot(p, tmp_path / "work", log=lambda *_: None)
    assert set(poses) == {"neutral", "point"} and all(path.suffix == ".png" for path in poses.values())
    assert all(b["background"] == "transparent" and b["output_format"] == "png" for b in bodies)
    assert "hand on the chin" not in bodies[0]["prompt"] and "smiling at the viewer" in bodies[0]["prompt"]


def test_compose_exposes_stage_and_mascot(tmp_path):
    p = project(tmp_path, stage={"left": {"name": "iPhone"}, "right": {"name": "Android"}})
    words = [Word("iPhone", 0, .4), Word("hay", .4, .6), Word("Android", .6, 1.1)]
    timing = scene_timeline([("s1", words, 1.1)])[0]
    png = tmp_path / "neutral.png"
    png.write_bytes(PNG)
    html = compose.compose_scene(p, p.scenes[0], timing, None, 1.5, tmp_path / "s1.html", mascot={"neutral": png}).read_text(encoding="utf-8")
    assert '"stage":{"left":{"name":"iPhone"},"right":{"name":"Android"}}' in html
    assert '"mascot":{"neutral":"file:///' in html and "neutral.png" in html
    assert "VG.mascot = function" in html
