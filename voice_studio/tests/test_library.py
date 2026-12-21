from __future__ import annotations

import json
import os
import re
import sqlite3
from contextlib import closing
import wave
from collections import Counter
from pathlib import Path

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from voice_studio.ids import asset_id, history_id
from voice_studio.library import api
from voice_studio.library.index import Library


def write(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False), encoding="utf-8")
    return path


def wav(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as f:
        f.setparams((1, 2, 48000, 0, "NONE", ""))
        f.writeframes(bytes(4800))
    return path


@pytest.fixture
def lib(tmp_path, monkeypatch):
    lib = Library(tmp_path / "data", tmp_path / "repo/projects")
    monkeypatch.setattr(api, "library", lib)
    return lib


@pytest.fixture
def client(lib):
    app = FastAPI()
    app.include_router(api.router)
    return TestClient(app)


def test_bank_samples_and_ranges(lib, client):
    root = lib.data / "voices"
    prompt = wav(root / "co-mai/custom.wav")
    reference = wav(root / "co-mai/ref.wav")
    wav(root / "co-mai-lora-d/held_out/one.wav")
    write(root / "co-mai/profile.json", {"prompt_wav": str(prompt)})
    write(root / "co-mai/card.json", {"voice_id": "co-mai", "status": "retired"})
    write(root / "co-mai-lora-d/profile.json", dict(
        display_name="Cô Mai", prompt_wav=str(prompt), reference_wav=str(reference),
        extra=dict(rights_confirmed=True)))
    write(root / "co-mai-lora-d/card.json", dict(
        voice_id="co-mai-lora-d", status="certified", tuning=dict(engine="vieneu"),
        aliases=["Hải Đăng"], rights=dict(commercial_ok=True)))
    result = client.get("/v1/library/voices")
    assert str(root) not in str(result.json())
    voice, = result.json()["voices"]
    assert voice["search_key"] == "co mai hai dang"
    assert voice["status"] == "approved" and voice["engine_default"] == "vieneu"
    assert voice["rights"] == dict(commercial_ok=True, rights_confirmed=True, license_warning=None)
    samples = client.get("/v1/voices/co-mai-lora-d/samples").json()["samples"]
    assert samples == voice["samples"]
    assert [s["kind"] for s in samples] == ["prompt", "reference", "held_out"]
    assert samples[0]["duration_sec"] == 0.05
    all_voices = client.get("/v1/library/voices?include_retired=true").json()["voices"]
    assert len(all_voices) == 2
    assert all(v["samples"][0] == samples[0] for v in all_voices)
    assert client.get("/v1/voices/none/samples").status_code == 404
    url = "/v1/assets/" + samples[0]["asset_id"]
    r = client.get(url, headers={"Range": "bytes=2-7"})
    assert r.status_code == 206 and r.content == prompt.read_bytes()[2:8]
    assert r.headers["accept-ranges"] == "bytes"
    assert r.headers["content-range"] == f"bytes 2-7/{prompt.stat().st_size}"
    assert r.headers["content-type"] == "audio/wav"
    assert client.get(url, headers={"Range": "bytes=99999-"}).status_code == 416


def test_index_pagination_filters_and_detail(lib, client):
    out = lib.outputs
    first = write(out / "a/manifest.json", dict(
        created_at="2025-05-01", engine="vieneu", voice_profile=dict(voice_id="v", display_name="Hải Đăng"),
        chunks=[dict(raw_text="Đã đọc", selected=dict(file=r"D:\private\take.wav"))],
        audio=dict(wav="speech.wav", mp3="missing.mp3"), qa_summary=dict(needs_review_chunks=[1])))
    wav(first.parent / "speech.wav")
    write(out / "a/snapshot/manifest.json", dict(text="khác", engine="khác"))
    write(out / "group/b/manifest.json", dict(
        created_at="2025-05-02", project_slug="vid", voice_id="v", script="Dự án", audio=dict(wav="gone.wav")))
    write(out / "c/manifest.json", dict(
        created_at="2025-05-03", cue_timings=[dict(script="Chào!")], chunks=2, chunk_details=[{"raw_text": "C"}],
        needs_review_chunks_1based=[1, 2], clipped_cues=[1], voice_mp3="ok.mp3"))
    (out / "c/ok.mp3").write_bytes(b"mp3")
    broken = write(out / "bad/manifest.json", {})
    broken.write_text("{")
    before = {p: p.stat().st_mtime_ns for p in out.rglob("*")}
    stats = client.post("/v1/library/reindex").json()
    assert stats["indexed"] == 4 and len(stats["errors"]) == 1
    assert client.post("/v1/library/reindex").json()["skipped"] == 4
    page = client.get("/v1/history?limit=2").json()
    assert page["total"] == 4 and page["next_cursor"]
    bad, dub = page["items"]
    assert bad["status"] == "unreadable"
    assert dub["text"] == "Chào!" and dub["kind"] == "dub"
    assert dub["needs_review_count"] == 2 and dub["clipped_cue_count"] == 1
    assert lib.detail(dub["history_id"])["chunks"] == [{"raw_text": "C"}]
    tail = client.get("/v1/history", params=dict(cursor=page["next_cursor"])).json()
    project, speak = tail["items"]
    assert tail["next_cursor"] is None
    assert project["kind"] == "project" and project["status"] == "missing_files"
    assert speak["status"] == "done" and speak["assets"]["mp3"] is None
    assert speak["duration_sec"] == 0.05 and speak["needs_review_count"] == 1
    assert speak["engine"] == "vieneu" and speak["text_preview"] == "Đã đọc"
    assert speak["history_id"] == history_id(first, out)
    assert client.get("/v1/history?voice_id=v&kind=project&project=vid").json()["items"] == [project]
    for q in ("hai dang", "da doc"):
        assert client.get("/v1/history", params=dict(q=q)).json()["items"] == [speak]
    assert client.get("/v1/history?cursor=bogus").status_code == 400
    assert client.get("/v1/history?limit=-1").status_code == 400
    assert client.get("/v1/library/voices?include_retired=bad").json() == {
        "detail": "Tham số truy vấn không hợp lệ"}
    url = "/v1/history/" + speak["history_id"]
    detail = client.get(url).json()
    assert detail["chunks"][0]["raw_text"] == "Đã đọc" and "D:" not in str(detail)
    assert client.get(url + "?debug=1").json()["debug_path"] == str(first)
    assert {p: p.stat().st_mtime_ns for p in out.rglob("*")} == before
    lib.db.unlink()
    assert client.get(url).json() == detail
    first.unlink()
    assert client.get("/v1/assets/" + speak["assets"]["wav"]).status_code == 404
    assert client.get(url).status_code == 404


def test_archive_and_incremental_updates(lib, client):
    parent = write(lib.outputs / "archive/manifest.json", dict(kind="speak"))
    child = write(parent.parent / "take/manifest.json", dict(
        audio={"wav": str(lib.data / "temp/old/voice.wav")}, text="Lần đầu"))
    audio = wav(child.parent / "voice.wav")
    row, = lib.history()["items"]
    assert row["text"] == "Lần đầu" and row["assets"]["wav"] == asset_id(audio, lib.data)
    assert row["history_id"] == history_id(parent, lib.outputs)
    old = child.stat().st_mtime_ns
    write(child, dict(text="Đã sửa"))
    os.utime(child, ns=(old, old + 1_000_000_000))
    assert client.post("/v1/library/reindex").json()["indexed"] == 1
    assert lib.detail(row["history_id"])["text"] == "Đã sửa"
    assert client.get("/v1/assets/" + row["assets"]["wav"]).status_code == 404


def test_ab_master(lib, client):
    folder = lib.outputs / "compare"
    write(folder / "manifest.json", dict(takes=[dict(raw="Đọc thử", review_file="take.wav")]))
    master = wav(folder / "01-nghe-nhanh.wav")
    wav(folder / "take.wav")
    row, = lib.history()["items"]
    assert row["kind"] == "ab" and row["text"] == "Đọc thử"
    assert row["assets"]["wav"] == asset_id(master, lib.data)
    assert client.get("/v1/assets/" + asset_id(folder / "take.wav", lib.data)).status_code == 404


def test_allowlist_and_file_changes(lib, client, tmp_path):
    outside = wav(tmp_path / "outside.wav")
    hidden = wav(lib.outputs / "secret.wav")
    vid = lib.projects / "demo/test.mp4"
    vid.parent.mkdir(parents=True)
    vid.write_bytes(b"mp4")
    write(lib.data / "voices/test/profile.json", dict(prompt_wav=str(outside)))
    assert client.get("/v1/voices/test/samples").json()["samples"] == []
    path = write(lib.outputs / "render/manifest.json", dict(
        wav=str(outside), out_mp4=str(vid), out_srt="subs.srt", review_html="review.html"))
    (path.parent / "subs.srt").write_bytes(b"subs")
    (path.parent / "review.html").write_bytes(b"review")
    row, = client.get("/v1/history").json()["items"]
    assert row["assets"]["wav"] is None
    assert row["assets"]["mp4"] == asset_id(vid, lib.projects, "repo")
    for key, mime in [("mp4", "video/mp4"), ("srt", "application/x-subrip"), ("review_html", "text/html")]:
        r = client.get("/v1/assets/" + row["assets"][key])
        assert r.headers["content-type"].startswith(mime)
    for aid in ("..%2Fsecret.wav", "..%5Csecret.wav", "a_" + "f"*20, asset_id(hidden, lib.data)):
        assert client.get("/v1/assets/" + aid).status_code == 404
    vid.unlink()
    assert client.get("/v1/assets/" + row["assets"]["mp4"]).status_code == 404
    assert lib.history()["items"][0]["status"] == "missing_files"


def test_spa(tmp_path):
    app = FastAPI()
    app.mount("/studio", api.StudioFiles(tmp_path))
    client = TestClient(app)
    assert "Giao diện mới chưa được build" in client.get("/studio").text
    (tmp_path / "index.html").write_text("Studio")
    (tmp_path / "assets").mkdir()
    (tmp_path / "assets/index-1234abcd.js").write_text("js")
    assert client.get("/studio/").text == client.get("/studio/history/h_123").text == "Studio"
    js = client.get("/studio/assets/index-1234abcd.js")
    assert js.text == "js" and "immutable" in js.headers["cache-control"]
    assert client.get("/studio/assets/missing.js").status_code == 404


@pytest.mark.parametrize("options", [[], ["--host", "localhost", "--port", "9123", "--no-browser"]])
def test_launcher(monkeypatch, options):
    import asyncio
    import uvicorn
    import webbrowser
    from voice_studio import cli, server

    calls = []
    monkeypatch.setattr(webbrowser, "open", calls.append)

    async def ready(instance, sockets=None):
        instance.started = True

    def run(instance):
        assert instance.config.app is server.app
        assert instance.config.workers == 1
        assert instance.config.port == (9123 if options else 7866)
        assert instance.config.host == ("localhost" if options else "127.0.0.1")
        asyncio.run(instance.startup())

    monkeypatch.setattr(uvicorn.Server, "startup", ready)
    monkeypatch.setattr(uvicorn.Server, "run", run)
    assert cli.main(["studio", *options]) == 0
    assert calls == ([] if options else ["http://127.0.0.1:7866/studio/"])


@pytest.mark.integration
def test_real_library(tmp_path, monkeypatch):
    data = Path(os.environ["VOICE_STUDIO_ROOT"])
    lib = Library(data, api.REPO_ROOT / "projects", tmp_path / "library.sqlite3")
    monkeypatch.setattr(api, "library", lib)
    voices = api.voices(include_retired=True)["voices"]
    assert len(voices) == 55
    assert all(v["samples"] for v in voices)
    assert api.voice_samples("co-mai-lora-d")["samples"][0]["kind"] == "prompt"
    stats = lib.sync()
    rows = lib.history(limit=10000)["items"]
    assert len(rows) >= 62
    assert {history_id(f, lib.outputs) for f in lib.outputs.glob("*/manifest.json")} <= {
        row["history_id"] for row in rows}
    assert not any(drive in str([voices, rows]) for drive in ("C:\\", "D:\\"))
    print(len(voices), stats, Counter(r["kind"] for r in rows), Counter(r["status"] for r in rows))


def test_review_only_grants_linked_media_in_this_run(lib, client):
    folder = lib.outputs / "job"
    write(folder / "manifest.json", {"audio": {"mp3": "voice_48k.mp3"}})
    (folder / "voice_48k.mp3").write_bytes(b"master")
    take = wav(folder / "takes/chunk_001.wav")
    alt = wav(folder / "takes/chunk 002.wav")
    other = wav(lib.outputs / "other/private.wav")
    unlinked = wav(folder / "unused.wav")
    nested = wav(folder / "snapshot/private.wav")
    write(nested.parent / "manifest.json", {"text": "Bản khác"})
    page = folder / "review.html"
    original = """<audio controls src="voice_48k.mp3"></audio>
        <audio src='takes/chunk_001.wav'></audio>
        <a href="takes/chunk%20002.wav" download>Nghe</a>
        <audio src="../other/private.wav"></audio>
        <audio src="%2e%2e%2fother/private.wav"></audio>
        <audio src="snapshot/private.wav"></audio>
        <audio src="missing.wav"></audio>"""
    page.write_text(original, encoding="utf-8")
    row, = client.get("/v1/history").json()["items"]
    base = "/v1/assets/"
    response = client.get(base + row["assets"]["review_html"])
    assert response.status_code == 200 and "sandbox" in response.headers["content-security-policy"]
    urls = re.findall(r"""(?:src|href)=["']([^"']+)""", response.text)
    assert urls == [base + asset_id(p, lib.data) for p in (folder / "voice_48k.mp3", take, alt)]
    for url in urls:
        assert client.get(url).status_code == 200
        assert client.get(url, headers={"Range": "bytes=1-3"}).status_code == 206
    for aid in ("..%2Fother%2Fprivate.wav", asset_id(other, lib.data), asset_id(unlinked, lib.data),
                asset_id(nested, lib.data)):
        assert client.get(base + aid).status_code == 404
    assert page.read_text(encoding="utf-8") == original
    (folder / "manifest.json").unlink()
    assert client.get(urls[1]).status_code == 404


@pytest.mark.parametrize("payload", [r'{"text":"\ud800"}', r'{"chunks":[{"raw_text":"\udfff"}]}'])
def test_invalid_unicode_isolated_per_manifest(lib, client, payload):
    write(lib.outputs / "ok/manifest.json", dict(text="Tốt 🎧", wav="voice.wav"))
    wav(lib.outputs / "ok/voice.wav")
    bad = write(lib.outputs / "bad/manifest.json", {})
    bad.write_text(payload, encoding="ascii")
    for _ in range(2):
        rows = client.get("/v1/history").json()["items"]
        assert {row["job_label"]: row["status"] for row in rows} == {"ok": "done", "bad": "unreadable"}
        for row in rows:
            assert client.get("/v1/history/" + row["history_id"]).json() == row
    assert client.get("/v1/history?q=Tốt").json()["total"] == 1


def test_refresh_legacy_unicode_cache(lib, client):
    bad = write(lib.outputs / "bad/manifest.json", {})
    bad.write_text(r'{"text":"\ud800"}', encoding="ascii")
    lib.sync()
    with closing(sqlite3.connect(lib.db)) as conn, conn:
        conn.execute("PRAGMA user_version=0")
        conn.execute("UPDATE history SET item=?", (bad.read_text(),))
    item, = client.get("/v1/history").json()["items"]
    assert item["status"] == "unreadable"


@pytest.mark.integration
def test_installed_reviews(tmp_path, monkeypatch):
    lib = Library(Path(os.environ["VOICE_STUDIO_ROOT"]), api.REPO_ROOT / "projects", tmp_path / "library.sqlite3")
    monkeypatch.setattr(api, "library", lib)
    reviews = [r["assets"]["review_html"] for r in lib.history(limit=10000)["items"] if r["assets"]["review_html"]]
    links = set()
    for review in reviews:
        page = api.asset(review).body.decode()
        for url in re.findall(r"""<(?:audio|source)\b[^>]*?\ssrc=["']([^"']+)""", page, re.I):
            assert re.fullmatch(r"/v1/assets/a_[0-9a-f]{20}", url)
            links.add(url.rsplit("/", 1)[1])
    with closing(sqlite3.connect(lib.db)) as conn:
        granted = {aid: Path(path) for aid, path in conn.execute("SELECT id,path FROM assets")}
    assert links and all(granted[aid].is_file() for aid in links)
    print(f"{len(reviews)} trang, {len(links)} tệp âm thanh")
