"""Tests for the v0.2 additions: extra kinds, media blocks, video picking, AI image URL, envelope."""
from pathlib import Path

import pytest

from vidgen import assets, ffmpeg, tts
from vidgen.spec import KINDS, SpecError, parse_project


def project(scene):
    return parse_project({"title": "T", "scenes": [scene]}, Path("."))


def test_extra_kinds_accepted():
    for kind in ("compare", "chart", "map", "website", "gallery", "formula"):
        assert kind in KINDS
        p = project({"kind": kind, "narration": "x"})
        assert p.scenes[0].kind == kind


def test_media_block_shorthand_and_validation():
    p = project({"kind": "image", "narration": "x", "image": "https://a/b.jpg", "images": ["c.png", {"query": "sea"}]})
    s = p.scenes[0]
    assert s.image == {"url": "https://a/b.jpg"}
    assert s.images == [{"path": "c.png"}, {"query": "sea"}]
    with pytest.raises(SpecError, match="needs one of"):
        project({"kind": "image", "narration": "x", "image": {"credit": "only"}})
    with pytest.raises(SpecError, match="images"):
        project({"kind": "image", "narration": "x", "images": "nope"})


def test_pick_video_file_prefers_closest_height():
    video = {"video_files": [
        {"file_type": "video/mp4", "height": 2160, "link": "4k"},
        {"file_type": "video/mp4", "height": 1080, "link": "hd"},
        {"file_type": "video/mp4", "height": 360, "link": "sd"},
        {"file_type": "video/webm", "height": 1080, "link": "webm"},
    ]}
    assert assets.pick_video_file(video, 1080)["link"] == "hd"     # exact
    assert assets.pick_video_file(video, 900)["link"] == "hd"      # smallest that still covers 900
    assert assets.pick_video_file(video, 300)["link"] == "sd"      # 360 covers 300
    assert assets.pick_video_file(video, 4000)["link"] == "4k"     # nothing covers: largest
    assert assets.pick_video_file({"video_files": []}) is None


def test_pollinations_url_encodes_prompt():
    url = assets.pollinations_url("mèo đen, tối giản", 1080, 1920, 42)
    assert url.startswith(assets.POLLINATIONS_URL)
    assert "width=1080" in url and "height=1920" in url and "nologo=true" in url and "seed=42" in url
    assert " " not in url


def test_resolve_media_gallery_and_video(tmp_path):
    PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 16

    def fetch(url, headers):
        return PNG, "image/png"

    p = parse_project({"title": "T", "scenes": [
        {"kind": "gallery", "narration": "x", "image": {"video_url": "https://v/clip.mp4"},
         "images": [{"url": "https://i/1.png", "caption": "một"}, {"url": "https://i/2.png"}]}]}, tmp_path)
    single, gallery = assets.resolve_media(p, tmp_path / "work", pexels_key="", fetch=fetch, log=lambda *_: None)
    assert single["s1"].kind == "video" and single["s1"].path.suffix == ".mp4"
    assert [g.caption for g in gallery["s1"]] == ["một", None]


@pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")
def test_envelope_from_tone(tmp_path):
    wav = tmp_path / "t.wav"
    # 1 s of silence followed by 1 s of tone -> envelope low then high, 20 samples/s
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=440:duration=2", "-af", "volume='if(lt(t,1),0,1)':eval=frame",
                "-ar", "24000", str(wav)])
    env = tts.envelope(wav)
    assert 38 <= len(env) <= 42
    assert max(env[:15]) < 0.1 and min(env[25:38]) > 0.8
