"""Small real-browser smoke: catches renderer API mismatches that Python mocks cannot."""
import shutil
from pathlib import Path
from types import SimpleNamespace

import pytest

from vidgen import build, ffmpeg, remotion
from vidgen.spec import parse_project
from vidgen.timing import Word, scene_timeline

pytestmark = pytest.mark.integration


@pytest.mark.skipif(
    not shutil.which("node") or not (remotion.ENGINE / "node_modules/@remotion/renderer").is_dir()
    or not ffmpeg.have_ffmpeg() or remotion.browser_path() is None,
    reason="optional Remotion, FFmpeg and an installed browser are required",
)
def test_remotion_writes_still_and_half_size_preview(tmp_path: Path):
    project = parse_project({
        "title": "Kiểm tra Remotion", "renderer": "remotion",
        "scenes": [{"id": "sample", "narration": "Xin chào.", "title": "Tiếng Việt",
                    "points": ["Chữ có dấu", "Một luồng render"]}],
    }, tmp_path)
    timeline = scene_timeline([("sample", [Word("Xin", 0, .25), Word("chào.", .25, .6)], .6)])
    build._frame_align(timeline, project.fps)
    prep = SimpleNamespace(project=project, timeline=timeline, work=tmp_path, media={}, gallery={})
    payload = remotion.write_payload(prep)
    still, preview = tmp_path / "still.png", tmp_path / "preview.mp4"
    remotion.run_engine(payload, still, mode="still", frame=15, log=lambda _: None)
    remotion.run_engine(payload, preview, preview=True, log=lambda _: None)
    assert ffmpeg.probe_video_size(still) == (1080, 1920)
    assert ffmpeg.probe_video_size(preview) == (540, 960)
    assert abs(ffmpeg.probe_duration(preview) - timeline[0].duration) < .1
