import base64
import hashlib
import os
import subprocess
import threading
from urllib.parse import unquote

import pytest

from media_common import video_library
from studio_app.tests.test_runner import wait_for

BASE = "/v1/videos-library"
POSTER = base64.b64encode(b"example JPEG").decode()


def make(path, data=b"0123456789"):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return path


@pytest.fixture
def library(client, monkeypatch):
    monkeypatch.setattr(video_library, "_inspect", lambda _: dict(
        duration=42, width=1080, height=1920, poster=POSTER))
    client.get("/studio/")
    return client


def ready(client):
    def read():
        result = client.get(BASE)
        assert result.status_code == 200
        data = result.json()
        return data if not data["refreshing"] else None

    return wait_for(read)


def test_library_projects_aliases_versions_and_live_jobs(library, tmp_path):
    make(tmp_path / "projects/english9-motion/project.json", b'{"aspect":"16:9"}')
    make(tmp_path / "projects/empty/project.json", b'{"title":"Empty"}')
    make(tmp_path / "projects/broken/project.json", b'{')
    make(tmp_path / "projects/hand-made/render.py")
    make(tmp_path / "output/hand-made.mp4")
    make(tmp_path / "projects/hand-made-two/render.py")
    make(tmp_path / "output/hand-made-two.mp4")
    make(tmp_path / "output/mai-motion.mp4")
    make(tmp_path / "exports/english9-motion.preview.mp4")
    make(tmp_path / "output/nhạc & phim #1.draft.mp4")
    assert library.get(BASE).json() == dict(items=[], refreshing=True, error=None)
    result = ready(library)
    assert result["error"] is None and POSTER not in str(result)
    items = {item["key"]: item for item in result["items"]}
    assert len(result["items"]) == len(items) == 6
    assert items["hand-made-two"]["slug"] == "hand-made-two"
    assert len(items["hand-made"]["versions"]) == 1
    assert items["hand-made"]["slug"] == "hand-made" and items["hand-made"]["status"] == "done"
    assert items["empty"]["status"] == items["broken"]["status"] == "todo"
    assert items["broken"]["versions"] == [] and items["empty"]["title"] == "Empty"
    draft = items["nhạc & phim #1"]
    assert draft["slug"] is None and draft["status"] == "draft"
    assert draft["aspect"] == "9:16"
    film = items["mai-motion"]
    assert film["status"] == "done" and film["slug"] == "english9-motion"
    assert film["channel"] == "Mai Tiếng Anh" and not film["building"]
    assert [v["kind"] for v in film["versions"]] == ["Video", "Bản thử"]
    assert film["versions"][0]["srt"] is None
    runner = library.app.state.chat_runner
    runner.lane.jobs["job"] = {"slug": "english9-motion", "state": "running"}
    runner.lane.jobs["waiting"] = {"slug": "empty", "state": "approval"}
    try:
        assert [i["key"] for i in ready(library)["items"] if i["building"]] == ["mai-motion"]
    finally:
        runner.lane.jobs.clear()


def test_single_background_refresh_keeps_last_result_on_failure(library, tmp_path, monkeypatch):
    make(tmp_path / "output/a.mp4")
    first = ready(library)
    entered, release = threading.Event(), threading.Event()
    calls = []

    def fail(*args, **kwargs):
        calls.append(1)
        entered.set()
        assert release.wait(5)
        raise FileExistsError(183, "scan failed", str(tmp_path / "work"))

    monkeypatch.setattr(video_library, "scan", fail)
    try:
        assert library.post(BASE + "/refresh").status_code == 202
        assert entered.wait(2)
        assert library.post(BASE + "/refresh").status_code == 202
        assert library.get(BASE).json() == dict(first, refreshing=True)
    finally:
        release.set()
    result = ready(library)
    assert result["items"] == first["items"] 
    assert "Kho video chưa quét được" in result["error"] and str(tmp_path) not in result["error"]
    assert calls == [1]


def test_rendered_trial_is_not_also_todo_and_uses_shared_subtitles(library, tmp_path):
    make(tmp_path / "projects/film/project.json", b"{}")
    make(tmp_path / "projects/film-test/project.json", b"{}")
    make(tmp_path / "output/film-test.preview.mp4")
    make(tmp_path / "output/film-test.srt", b"shared")
    jobs = library.app.state.chat_runner.lane.jobs
    jobs["job"] = {"slug": "film-test", "state": "running"}
    try:
        item, = ready(library)["items"]
        assert item["slug"] == "film" and item["building"] and item["status"] == "draft"
        assert library.get(item["versions"][0]["srt"]).content == b"shared"
    finally:
        jobs.clear()


def test_close_while_waiting_for_refresh_lock(library, tmp_path, monkeypatch):
    service = library.app.state.video_library
    waiting = threading.Event()
    wait = service._stop.wait

    def notify(timeout):
        waiting.set()
        return wait(timeout)

    monkeypatch.setattr(service._stop, "wait", notify)
    work = tmp_path / "work/video-library"
    with video_library._lock(work):
        assert library.get(BASE).json()["refreshing"]
        assert waiting.wait(2)
        worker = service._worker
        service.close()
        assert not worker.is_alive()
    assert not (work / "cache.json").exists()


def test_reject_changed_video_until_scanned_again(library, tmp_path):
    path = make(tmp_path / "output/movie.mp4")
    video = ready(library)["items"][0]["versions"][0]
    path.write_bytes(b"partial")
    assert library.get(video["url"]).status_code == 404
    assert library.get(video["poster"]).status_code == 404
    path.write_bytes(b"replacement")
    assert library.post(BASE + "/refresh").status_code == 202
    assert ready(library)["error"] is None
    assert library.get(video["url"]).content == b"replacement"


def test_stream_download_sidecars_reveal_and_missing(library, tmp_path, monkeypatch):
    root = video_library.extended_path(tmp_path)
    folder = root / "exports" / ("x" * 110)
    path = make(folder / ("Bài 1 & 2 #3 " + "y" * 70 + ".mp4"))
    sub = make(path.with_suffix(".srt"), b"captions")
    item, = ready(library)["items"]
    video, = item["versions"]
    key = hashlib.sha256(path.relative_to(root).as_posix().encode()).hexdigest()
    url = BASE + "/media/" + key
    assert video == dict(id=key, name=path.name, kind="Video", duration=42, width=1080, height=1920,
                         size_mb=0.0, updated=pytest.approx(path.stat().st_mtime, abs=.00001),
                         url=url, poster=url + "/poster", srt=video["srt"])
    assert video["srt"].startswith(url + "/srt?v=")
    response = library.get(url, headers={"range": "bytes=2-4"})
    assert response.status_code == 206 and response.content == b"234"
    assert response.headers["content-range"] == "bytes 2-4/10"
    download = library.get(url + "?download=1")
    assert path.name in unquote(download.headers["content-disposition"])
    assert download.content == path.read_bytes()
    assert library.get(video["poster"]).content == b"example JPEG"
    assert library.get(video["srt"]).content == sub.read_bytes()
    calls = []
    monkeypatch.setattr(subprocess, "Popen", lambda args, **opts: calls.append((args, opts)))
    assert library.post(url + "/reveal", headers={"origin": "http://evil.test"}).status_code == 403
    cookies = dict(library.cookies)
    library.cookies.clear()
    assert library.post(url + "/reveal").status_code == 403
    assert library.get(BASE).status_code == 403
    library.cookies.update(cookies)
    assert library.post(url + "/reveal").is_success
    assert len(calls) == 1
    args, opts = calls[0]
    assert isinstance(args, list) and "/select," in args and path.samefile(args[-1]) and not opts.get("shell")
    assert library.get(BASE + "/media/" + "a" * 64).status_code == 404
    make(tmp_path / "output/unindexed.mp4")
    unknown = hashlib.sha256(b"output/unindexed.mp4").hexdigest()
    assert library.get(BASE + "/media/" + unknown).status_code == 404
    path.unlink()
    assert library.get(url).status_code == 404
    assert library.get(video["srt"]).content == b"captions"
    old = sub.stat()
    make(sub, b"replaced")
    os.utime(sub, ns=(old.st_atime_ns, old.st_mtime_ns + 1_000_000))
    assert library.get(video["srt"]).status_code == 404
    sub.unlink()
    for endpoint in (url, video["poster"], video["srt"], url + "/reveal"):
        response = library.request("POST" if endpoint.endswith("/reveal") else "GET", endpoint)
        assert response.status_code == 404 and "Không còn tệp" in response.json()["detail"]
    assert len(calls) == 1


def test_reject_replaced_directory_even_inside_output(library, tmp_path):
    folder = tmp_path / "output" / "folder"
    make(folder / "movie.mp4")
    make(folder / "movie.srt")
    video = ready(library)["items"][0]["versions"][0]
    target = folder.rename(folder.with_name("elsewhere"))
    if os.name == "nt":
        subprocess.run(["cmd", "/c", "mklink", "/J", str(folder), str(target)], check=True)
    else:
        folder.symlink_to(target, target_is_directory=True)
    for field in ("url", "srt", "poster"):
        assert library.get(video[field]).status_code == 404
    assert library.post(video["url"] + "/reveal").status_code == 404
