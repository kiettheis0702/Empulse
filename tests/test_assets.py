import json
from pathlib import Path

from vidgen import assets
from vidgen.spec import parse_project

PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 16


def project_with(image, tmp_path):
    data = {"title": "T", "scenes": [{"kind": "image", "narration": "x", "image": image}]}
    return parse_project(data, tmp_path)


def test_local_path_copied(tmp_path):
    src = tmp_path / "pic.png"
    src.write_bytes(PNG)
    p = project_with({"path": "pic.png", "credit": "Ảnh: VnExpress"}, tmp_path)
    out = assets.resolve_images(p, tmp_path / "work", pexels_key="", log=lambda *_: None)
    asset = out["s1"]
    assert asset.source == "path" and asset.path.exists() and asset.credit == "Ảnh: VnExpress"


def test_local_media_same_filename_updates_content_and_reuses_unchanged_copy(tmp_path):
    src = tmp_path / "pic.png"
    src.write_bytes(PNG)
    project = project_with({"path": "pic.png"}, tmp_path)
    resolve = lambda: assets.resolve_images(project, tmp_path / "work", pexels_key="", log=lambda *_: None)["s1"]
    first = resolve()
    timestamp = first.path.stat().st_mtime_ns
    again = resolve()
    assert again.path == first.path and again.path.stat().st_mtime_ns == timestamp
    replacement = PNG[:-1] + b"1"  # same file size: an mtime/size-only key is insufficient
    src.write_bytes(replacement)
    changed = resolve()
    assert changed.path != first.path
    assert changed.path.read_bytes() == replacement
    assert first.path.read_bytes() == PNG


def test_url_downloaded_and_cached(tmp_path):
    calls = []

    def fetch(url, headers):
        calls.append(url)
        return PNG, "image/png"

    p = project_with({"url": "https://example.com/a.png"}, tmp_path)
    out = assets.resolve_images(p, tmp_path / "work", pexels_key="", fetch=fetch, log=lambda *_: None)
    assert out["s1"].path.suffix == ".png"
    assets.resolve_images(p, tmp_path / "work", pexels_key="", fetch=fetch, log=lambda *_: None)
    assert calls == ["https://example.com/a.png"]


def test_query_without_key_warns(tmp_path):
    logs = []
    p = project_with({"query": "beach"}, tmp_path)
    out = assets.resolve_images(p, tmp_path / "work", pexels_key="", log=logs.append)
    assert out["s1"] is None and any("PEXELS_API_KEY" in m for m in logs)


def test_pexels_search_and_download(tmp_path):
    def fetch(url, headers):
        if url.startswith(assets.PEXELS_PHOTO_URL):
            assert headers == {"Authorization": "KEY"}
            assert "orientation=portrait" in url
            body = {"photos": [{"photographer": "An Nguyen",
                                "src": {"large2x": "https://img/1.jpeg", "original": "https://img/o.jpeg"}}]}
            return json.dumps(body).encode(), "application/json"
        return PNG, "image/jpeg"

    p = project_with({"query": "Da Nang skyline"}, tmp_path)
    out = assets.resolve_images(p, tmp_path / "work", pexels_key="KEY", fetch=fetch, log=lambda *_: None)
    asset = out["s1"]
    assert asset.source == "pexels" and asset.credit == "Ảnh: An Nguyen / Pexels"
    assert asset.path.suffix == ".jpeg"


def test_fetch_error_does_not_fail_build(tmp_path):
    def fetch(url, headers):
        raise OSError("network down")

    p = project_with({"url": "https://example.com/a.png"}, tmp_path)
    logs = []
    out = assets.resolve_images(p, tmp_path / "work", pexels_key="", fetch=fetch, log=logs.append)
    assert out["s1"] is None and any("fallback" in m for m in logs)
