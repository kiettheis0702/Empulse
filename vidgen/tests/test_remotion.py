import json
from pathlib import Path
from types import SimpleNamespace

import pytest

from vidgen import build, remotion
from vidgen.render import RenderError
from vidgen.spec import SpecError, parse_project
from vidgen.timing import Word, scene_timeline


def project(tmp_path, **extra):
    data = {"title": "Empire", "renderer": "remotion",
            "scenes": [{"id": "a", "kind": "hook", "narration": "Xin chào.", "visual": "percent", "step": 0},
                       {"id": "b", "kind": "outro", "narration": "Tạm biệt."}]}
    data.update(extra)
    return parse_project(data, tmp_path)


def test_renderer_is_opt_in(tmp_path):
    assert project(tmp_path).template == "empire/remotion"
    legacy = project(tmp_path, renderer="html")
    assert legacy.renderer == "html" and legacy.template == "news/light"
    with pytest.raises(SpecError, match="renderer"):
        project(tmp_path, renderer="typo")


@pytest.mark.parametrize("extra,match", [
    ({"template": "news/light"}, "supported template"),
    ({"aspect": "16:9"}, "9:16"),
    ({"theme": {"vars": {"--red": "red"}}}, "theme"),
    ({"brand": {"logo": "missing.png"}}, "brand.logo"),
    ({"scenes": [{"narration": "A", "visual": "unknown"}]}, "unknown visual"),
    ({"scenes": [{"narration": "A", "visual": "percent", "step": -1}]}, "step"),
    ({"scenes": [{"narration": "A", "visual": "percent", "step": True}]}, "step"),
    ({"brand": {"logo_box": [0, 0, 0, 20, 100, 100]}}, "logo_box"),
    ({"brand": {"logo_box": [0, 0, 100, 100, 20, 20]}}, "logo_box"),
    ({"scenes": [{"narration": "A", "images": ["a.png"]}]}, "gallery"),
    ({"scenes": [{"narration": "A", "visual": "percent", "image": "a.png"}]}, "image requires"),
    ({"scenes": [{"narration": "A", "points": [{"label": "A"}]}]}, "points"),
])
def test_invalid_backend_inputs_fail_early(tmp_path, extra, match):
    with pytest.raises(SpecError, match=match):
        remotion.validate_project(project(tmp_path, **extra))


def test_missing_install_does_not_call_tts_or_prepare(tmp_path, monkeypatch):
    path = tmp_path / "project.json"
    path.write_text(json.dumps(project(tmp_path).raw), encoding="utf-8")
    monkeypatch.setattr(remotion, "ENGINE", tmp_path / "not-installed")
    monkeypatch.setattr(build, "prepare", lambda *_a, **_k: pytest.fail("TTS must not run"))
    with pytest.raises(RenderError, match="npm ci"):
        build.build(path)


def prepared(tmp_path):
    p = project(tmp_path)
    timeline = scene_timeline([("a", [Word("Xin", 0, .2), Word("chào.", .2, .6)], .6),
                               ("b", [Word("Tạm", 0, .2), Word("biệt.", .2, .5)], .5)])
    build._frame_align(timeline, p.fps)
    return SimpleNamespace(project=p, work=tmp_path / "work", timeline=timeline,
                           media={}, gallery={})


def test_payload_preserves_words_and_exact_frame_boundaries(tmp_path):
    prep = prepared(tmp_path)
    path = remotion.write_payload(prep)
    payload = json.loads(path.read_text(encoding="utf-8"))
    assert payload["scenes"][0]["timing"]["words"][0]["text"] == "Xin"
    assert payload["scenes"][0]["timing"]["words"][0]["t0"] == prep.timeline[0].words[0].t0
    a, b = payload["scenes"]
    assert b["from"] == a["durationInFrames"]
    assert payload["durationInFrames"] == b["from"] + b["durationInFrames"]
    assert len(payload["assets"]["fonts"]) == 6
    assert (path.parent / "public" / payload["assets"]["logo"]).is_file()


def test_staged_asset_corruption_is_repaired(tmp_path):
    src = tmp_path / "ảnh gốc.png"
    src.write_bytes(b"original")
    public = tmp_path / "public"
    name = remotion.stage_asset(src, public)
    (public / name).write_bytes(b"broken")
    assert remotion.stage_asset(src, public) == name
    assert (public / name).read_bytes() == b"original"


def test_cache_fingerprint_is_independent_of_relative_path(tmp_path, monkeypatch):
    payload = remotion.write_payload(prepared(tmp_path))
    expected = remotion.render_fingerprint(payload, False)
    monkeypatch.chdir(tmp_path)
    assert remotion.render_fingerprint(payload.relative_to(tmp_path), False) == expected


def test_cache_reused_but_changed_source_or_output_rerenders(tmp_path, monkeypatch):
    prep = prepared(tmp_path)
    engine = tmp_path / "engine"
    (engine / "src").mkdir(parents=True)
    source = engine / "src" / "video.tsx"
    source.write_text("v1")
    for name in ("package.json", "package-lock.json", "render.mjs"):
        (engine / name).write_text(name)
    monkeypatch.setattr(remotion, "ENGINE", engine)
    calls = []

    def render(_props, out, **_kwargs):
        calls.append(out)
        out.write_bytes(b"rendered-video")
    monkeypatch.setattr(remotion, "run_engine", render)
    out = remotion.render_prepared(prep, log=lambda _: None)
    assert len(calls) == 1
    remotion.render_prepared(prep, log=lambda _: None)
    assert len(calls) == 1
    source.write_text("v2")
    remotion.render_prepared(prep, log=lambda _: None)
    assert len(calls) == 2
    out.write_bytes(b"truncated")
    remotion.render_prepared(prep, log=lambda _: None)
    assert len(calls) == 3
    remotion.render_prepared(prep, preview=True, log=lambda _: None)
    assert len(calls) == 4


def test_failed_render_keeps_previous_complete_output(tmp_path, monkeypatch):
    prep = prepared(tmp_path)
    out = prep.work / "remotion" / "silent.mp4"
    out.parent.mkdir(parents=True)
    out.write_bytes(b"previous complete video")

    def failure(_props, dest, **_kwargs):
        dest.write_bytes(b"partial")
        raise RenderError("intentional renderer failure")
    monkeypatch.setattr(remotion, "run_engine", failure)
    with pytest.raises(RenderError, match="intentional"):
        remotion.render_prepared(prep, force=True, log=lambda _: None)
    assert out.read_bytes() == b"previous complete video"


def test_remotion_prepare_does_not_call_html_composer(tmp_path, monkeypatch):
    """The actual prepare -> payload handoff must work without an HTML template."""
    from vidgen import tts
    p = project(tmp_path, voice={"continuous": False}, sfx=False)
    path = tmp_path / "project.json"
    path.write_text(json.dumps(p.raw), encoding="utf-8")
    result = SimpleNamespace(duration=.6, words=[Word("Xin", 0, .6)], envelope=[],
                             boundaries=True, cached=True)
    monkeypatch.setattr(tts, "synthesize", lambda *_a, **_k: result)
    monkeypatch.setattr(tts, "pick_provider", lambda _: "edge")
    monkeypatch.setattr(build, "WORK_ROOT", tmp_path / "work")
    monkeypatch.setattr(build.assets, "resolve_media", lambda *_a, **_k: ({}, {}))
    monkeypatch.setattr(build.assets, "resolve_mascot", lambda *_a, **_k: None)
    monkeypatch.setattr(build.compose, "compose_scene", lambda *_a, **_k: pytest.fail("HTML backend called"))
    prep = build.prepare(path, log=lambda _: None)
    assert prep.scene_htmls == {}
    assert (prep.work / "remotion" / "props.json").is_file()


@pytest.mark.parametrize("mutation,match", [
    ("missing-cue", "missing motion cue"),
    ("wrong-phrase", "absent from narration"),
    ("mixed-visual", "six consecutive steps"),
    ("wrong-order", "six consecutive steps"),
])
def test_continuous_film_rejects_broken_storyboard_before_tts(tmp_path, monkeypatch, mutation, match):
    source = remotion.ROOT / "projects/empire-buoyancy-continuous/project.json"
    data = json.loads(source.read_text(encoding="utf-8"))
    if mutation == "missing-cue":
        del data["scenes"][3]["motionCues"]["cargo"]
    elif mutation == "wrong-phrase":
        data["scenes"][3]["motionCues"]["cargo"] = "một cụm từ không có"
    elif mutation == "mixed-visual":
        data["scenes"][3]["visual"] = "buoyancy"
    else:
        data["scenes"][3]["step"] = 2
    path = tmp_path / "project.json"
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    monkeypatch.setattr(build.tts, "pick_provider", lambda *_a: pytest.fail("Must fail before TTS"))
    with pytest.raises(SpecError, match=match):
        build.prepare(path)


def test_continuous_film_keeps_controlled_comparison_script_and_sound():
    original = json.loads((remotion.ROOT / "projects/empire-remotion-buoyancy/project.json").read_text(encoding="utf-8"))
    film = json.loads((remotion.ROOT / "projects/empire-buoyancy-continuous/project.json").read_text(encoding="utf-8"))
    for field in ("voice", "music", "sfx", "fps", "aspect"):
        assert film[field] == original[field]
    assert [(s["id"], s["narration"]) for s in film["scenes"]] == [(s["id"], s["narration"]) for s in original["scenes"]]
    remotion.validate_project(parse_project(film, remotion.ROOT / "projects/empire-buoyancy-continuous"))
