import json
from pathlib import Path

from vidgen import assets
from vidgen.spec import parse_project

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 16


def test_pixabay_photo_fallback_when_no_pexels(tmp_path, monkeypatch):
    monkeypatch.setenv("PIXABAY_API_KEY", "PIX")

    def fetch(url, headers):
        if url.startswith(assets.PIXABAY_PHOTO_URL):
            assert "orientation=vertical" in url and "key=PIX" in url
            return json.dumps({"hits": [{"largeImageURL": "https://px/1.jpg", "user": "Lan", "imageWidth": 1000, "imageHeight": 1500}]}).encode(), "application/json"
        return PNG, "image/jpeg"

    p = parse_project({"title": "T", "scenes": [{"kind": "image", "narration": "x", "image": {"query": "river"}}]}, tmp_path)
    media, _ = assets.resolve_media(p, tmp_path / "w", pexels_key="", fetch=fetch, log=lambda *_: None)
    assert media["s1"].source == "pixabay" and media["s1"].credit == "Ảnh: Lan / Pixabay"


def test_pixabay_video_orientation_filter():
    hits = {"hits": [
        {"user": "A", "videos": {"large": {"url": "https://px/land.mp4", "width": 1920, "height": 1080}}},
        {"user": "B", "videos": {"medium": {"url": "https://px/port.mp4", "width": 1080, "height": 1920},
                                 "small": {"url": "https://px/port-s.mp4", "width": 540, "height": 960}}},
    ]}
    out = assets.pixabay_video_search("sea", "PIX", "portrait", fetch=lambda u, h: (json.dumps(hits).encode(), "application/json"))
    assert [v["url"] for v in out] == ["https://px/port.mp4"]


def test_no_keys_skips_query(tmp_path, monkeypatch):
    monkeypatch.delenv("PIXABAY_API_KEY", raising=False)
    p = parse_project({"title": "T", "scenes": [{"kind": "image", "narration": "x", "image": {"query": "river"}}]}, tmp_path)
    logs = []
    media, _ = assets.resolve_media(p, tmp_path / "w", pexels_key="", log=logs.append)
    assert media["s1"] is None and any("PIXABAY" in m for m in logs)
