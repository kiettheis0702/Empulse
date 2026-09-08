from pathlib import Path

import pytest

from vidgen import compose, ffmpeg, render
from vidgen.spec import parse_project
from vidgen.timing import Word, scene_timeline

pytestmark = pytest.mark.integration


@pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")
def test_render_one_second_scene(tmp_path: Path):
    data = {"title": "Render test", "template": "tech/dark",
            "scenes": [{"id": "s1", "kind": "stat", "narration": "Hai mươi lần.", "value": "20 lần", "label": "thử render"}]}
    project = parse_project(data, tmp_path)
    words = [Word("Hai", 0, .3), Word("mươi", .3, .6), Word("lần.", .6, .9)]
    timing = scene_timeline([("s1", words, 0.9)], lead_in=0.1, tail=0.0, min_duration=1.0)[0]
    html = compose.compose_scene(project, project.scenes[0], timing, None, timing.duration, tmp_path / "s1.html")
    with render.Renderer(1080, 1920, 30, preview=True) as r:
        out = r.render_scene(html, tmp_path / "s1.mp4", timing.duration)
        png = r.snapshot(html, 0.8, tmp_path / "s1.png")
    assert out.exists() and png.exists()
    assert abs(ffmpeg.probe_duration(out) - timing.duration) < 0.15
    assert ffmpeg.probe_video_size(out) == (540, 960)
    # second call hits the cache (hash stamp written next to the mp4)
    assert (tmp_path / "s1.hash").exists()
