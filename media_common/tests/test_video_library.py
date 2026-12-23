import json
import os
import re

import pytest

from media_common import video_library as library


@pytest.fixture
def output(tmp_path, monkeypatch):
    monkeypatch.setattr(library, "ROOT", tmp_path)
    monkeypatch.setattr(library, "_inspect", lambda p: dict(duration=12, width=540, height=960, poster=""))
    folder = tmp_path / "output"
    folder.mkdir()
    return folder


def _make(path, time):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(path.name.encode())
    os.utime(path, (time, time))
    return path


def _data(page):
    html = page.read_text(encoding="utf-8")
    return json.loads(re.search(r'id="data">(.*?)</script>', html)[1])


def test_scan_only_updates_cache_and_shares_it_with_refresh(output, monkeypatch):
    source = _make(output / "phim & nhạc #1.mp4", 100)
    _make(output.parent / "exports/phim & nhạc #1.preview.mp4", 200)
    original = list(output.iterdir())
    items = library.scan(output.parent)
    assert list(output.iterdir()) == original
    assert len(items) == 1 and len(items[0]["versions"]) == 2
    monkeypatch.setattr(library, "_inspect", lambda _: pytest.fail("cache miss"))
    page = library.refresh(output.parent, trial=source)
    before = {p: p.stat().st_mtime_ns for p in output.rglob("*")}
    assert library.scan(output.parent) == _data(page)
    assert {p: p.stat().st_mtime_ns for p in output.rglob("*")} == before


def test_scan_external_cache_and_incomplete_files(output, monkeypatch):
    _make(output / "broken.mp4", 100)
    _make(output / "moving.mp4", 100)
    _make(output / "ok.mp4", 100)

    def inspect(path):
        if path.stem == "broken":
            raise RuntimeError("not ready")
        if path.stem == "moving":
            path.unlink()
        return dict(duration=5, width=320, height=240, poster="")

    monkeypatch.setattr(library, "_inspect", inspect)
    cache = output.parent / "cache"
    item, = library.scan(output.parent, cache_dir=cache)
    assert item["key"] == "ok"
    assert not (output.parent / "work").exists()
    assert (cache / "refresh.lock").is_file() and (cache / "cache.json").is_file()


def test_latest_skips_trials_reuses_metadata_and_keeps_versions(output, monkeypatch):
    first = _make(output / "mai-qkht.mp4", 100)
    cut = _make(output / "mai-qkht-kurz-video4.mp4", 200)
    sub = _make(cut.with_suffix(".srt"), 250)
    for i, name in enumerate(("mai-qkht.preview", "mai-qkht-test10", "mai-qkht.scene-abc",
                              "mai-qkht-hook-alt", "mai-qkht.truoc-sua-had", "mai-qkht-draft")):
        _make(output / (name + ".mp4"), 300 + i)
    for exclude in ("reference/source.mp4", "bench-fake.mp4", "qa/recording.webm", "pytest-out/test.mp4"):
        _make(output / exclude, 700)
    page = library.refresh(output.parent)
    item, = _data(page)
    assert item["channel"] == "Mai Tiếng Anh" and len(item["versions"]) == 8
    assert item["versions"][0]["file"] == "output/" + cut.name
    latest, = (page.parent / library.LATEST).glob("*.mp4")
    assert latest.samefile(cut)
    assert next((page.parent / library.PROJECTS).rglob("*.srt")).samefile(sub)
    assert first.exists()
    monkeypatch.setattr(library, "_inspect", lambda _: pytest.fail("cache miss"))
    assert _data(library.refresh(output.parent)) == [item]


def test_automatic_refresh_picks_new_renders_and_handles_replacement(output):
    first = _make(output / "film.mp4", 100)
    library.after_render(first)
    latest, = (output / library.LIBRARY / library.LATEST).glob("*.mp4")
    other = _make(output / "final" / "film.v2.mp4", 200)
    library.after_render(other)
    assert latest.samefile(other)
    _make(output / "updated.tmp", 300).replace(first)
    library.after_render(first)
    assert latest.samefile(first)
    assert other.read_bytes() == b"film.v2.mp4"
    preview = _make(output / "film.my-test.mp4", 400)
    library.after_render(preview, trial=True)
    page = library.refresh(output.parent)
    assert latest.samefile(first)
    assert _data(page)[0]["versions"][-1]["kind"] == "Bản thử"


def test_srt_and_same_named_export_keep_their_own_links(output):
    original = _make(output / "film.mp4", 100)
    exported = _make(output.parent / "exports" / "film" / original.name, 200)
    page = library.refresh(output.parent)
    files = list((page.parent / library.PROJECTS).rglob("*.mp4"))
    assert len(files) == 2
    assert all(any(f.samefile(src) for f in files) for src in [original, exported])
    assert _data(page)[0]["versions"][0]["file"] == "exports/film/film.mp4"


@pytest.mark.skipif(os.name != "nt", reason="Windows Explorer path limits")
def test_deep_checkout_keeps_long_similar_versions_and_subtitles(output):
    # Source names fit, but adding the channel, title and sidecar folder exceeds MAX_PATH.
    prefix = "mai-qkht-".ljust(222 - len(str(output)), "x")
    sources = []
    for i in (1, 2):
        movie = _make(output / f"{prefix}.v{i}.mp4", 100 + i)
        sources.extend([movie, _make(movie.with_suffix(".srt"), 100 + i)])
    for _ in range(2):
        page = library.refresh(output.parent)
        files = [f for f in (page.parent / library.PROJECTS).rglob("*") if f.is_file()]
        assert len(files) == len(sources)
        assert all(any(f.samefile(src) for f in files) for src in sources)
        assert all(len(str(f).encode("utf-16-le")) < 520 for f in files)
        assert len(_data(page)[0]["versions"]) == 2


def test_title_is_data_and_unmanaged_files_are_never_replaced(output):
    movie = _make(output / "film.mp4", 100)
    config = output.parent / "projects" / "film" / "project.json"
    config.parent.mkdir(parents=True)
    title = 'Cảnh 1 </script><script>bad()</script> " / ?'
    config.write_text(json.dumps(dict(title=title)), encoding="utf-8")
    page = library.refresh(output.parent)
    assert _data(page)[0]["title"] == title
    assert "<script>bad()" not in page.read_text(encoding="utf-8")
    link, = (page.parent / library.LATEST).glob("*.mp4")
    _make(output / "personal.tmp", 500).replace(link)
    _make(output / "film.v2.mp4", 600)
    library.refresh(output.parent)
    assert link.read_bytes() == b"personal.tmp"
    assert movie.read_bytes() == b"film.mp4"


def test_ignores_external_work_and_does_not_fail_render_on_index_error(output, monkeypatch):
    log = []
    def fail(*args, **kwargs):
        raise OSError("locked")
    monkeypatch.setattr(library, "refresh", fail)
    library.after_render(_make(output.parent / "work" / "temp.mp4", 100), log.append)
    assert not log
    library.after_render(_make(output / "film.mp4", 100), log.append)
    assert len(log) == 1 and "locked" in log[0]


def test_studio_titles_and_broken_metadata(output):
    folder = output / "phien"
    _make(folder / "phien.mp4", 100)
    _make(folder / "phien.ban-2.mp4", 200)
    _make(folder / "phien.so-sanh.mp4", 300)
    original = library.scan(output.parent)
    metadata = folder / "studio.json"
    for broken in ("{", "[]", '{"titles":[]}', '{"titles":{"phien":123}}'):
        metadata.write_text(broken, encoding="utf8")
        assert library.scan(output.parent) == original
    metadata.write_text('{"titles":{"phien":"Toán lớp chín"}}', encoding="utf8")
    item, = library.scan(output.parent)
    assert item["title"] == "Toán lớp chín"
    assert [v["kind"] for v in item["versions"]] == ["Video", "Video", "So sánh"]
