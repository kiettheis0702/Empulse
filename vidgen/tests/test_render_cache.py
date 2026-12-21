"""Fingerprint tests need no browser, ffmpeg process, or network."""
import os

import pytest

from vidgen.render import Renderer, frame_count


@pytest.mark.parametrize("fps", [24, 25, 30, 50, 60])
def test_frame_counts_survive_serialized_timeline(fps):
    for n in range(1, fps * 15):
        assert frame_count(round(n / fps, 4), fps) == n
    assert frame_count(0, fps) == 1
    assert frame_count(1.0002, fps) == fps + 1


def renderer():
    return Renderer(1080, 1920, 30)


@pytest.mark.parametrize("extension, markup", [
    (".png", '<img src="{url}">'),
    (".js", '<script src="{url}"></script>'),
    (".ttf", "<style>@font-face{{src:url('{url}')}}</style>"),
    (".mp4", '<video src="{url}"></video>'),
])
def test_file_asset_bytes_invalidate_render_even_if_size_and_mtime_stay_same(tmp_path, extension, markup):
    asset = tmp_path / ("ảnh với dấu [bold]" + extension)
    asset.write_bytes(b"old content")
    timestamp = asset.stat()
    html = tmp_path / "scene.html"
    html.write_text(markup.format(url=asset.as_uri()), encoding="utf-8")
    before = renderer().cache_key(html, 2)
    assert renderer().cache_key(html, 2) == before
    asset.write_bytes(b"new content")
    os.utime(asset, ns=(timestamp.st_atime_ns, timestamp.st_mtime_ns))
    assert renderer().cache_key(html, 2) != before


def test_inline_script_change_invalidates_but_unrelated_asset_does_not(tmp_path):
    html = tmp_path / "scene.html"
    html.write_text("<script>window.version=1</script>", encoding="utf-8")
    before = renderer().cache_key(html, 2)
    (tmp_path / "unused.png").write_bytes(b"not referenced")
    assert renderer().cache_key(html, 2) == before
    html.write_text("<script>window.version=2</script>", encoding="utf-8")
    assert renderer().cache_key(html, 2) != before


def test_missing_asset_becomes_available_and_fragment_url_is_resolved(tmp_path):
    icon = tmp_path / "icons.svg"
    html = tmp_path / "scene.html"
    html.write_text(f'<svg><use href="{icon.as_uri()}#star"/></svg>', encoding="utf-8")
    missing = renderer().cache_key(html, 2)
    icon.write_bytes(b"icon v1")
    available = renderer().cache_key(html, 2)
    assert available != missing
    icon.write_bytes(b"icon v2")
    assert renderer().cache_key(html, 2) != available


def test_local_asset_referenced_in_external_css_and_escaped_json(tmp_path):
    font = tmp_path / "font.ttf"
    font.write_bytes(b"font v1")
    css = tmp_path / "base.css"
    css.write_text(f"@font-face{{src:url('{font.as_uri()}')}}", encoding="utf-8")
    html = tmp_path / "scene.html"
    html.write_text(f'<link rel="stylesheet" href="{css.as_uri()}">', encoding="utf-8")
    before = renderer().cache_key(html, 2)
    font.write_bytes(b"font v2")
    assert renderer().cache_key(html, 2) != before
    html.write_text('<script>window.asset="' + font.as_uri().replace("/", r"\/") + '"</script>', encoding="utf-8")
    before = renderer().cache_key(html, 2)
    font.write_bytes(b"font v3")
    assert renderer().cache_key(html, 2) != before
