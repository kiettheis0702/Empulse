"""Voice bank HTTP contracts. No real voice generation, no live queue."""
import hashlib
import json
import os
import subprocess
import sys
import threading
import time
import wave
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from voice_studio import enroll, server
from voice_studio.library import api
from voice_studio.library.index import Library
from voice_studio.runtime.errors import JobCancelled, checkpoint
from voice_studio.runtime.gpu_lock import current_holder
from voice_studio.runtime.jobs import JobStore
from voice_studio.uploads import upload_path


def write(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj), encoding="utf-8")
    return path


def wav(path):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as f:
        f.setparams((1, 2, 48000, 0, "NONE", ""))
        f.writeframes(bytes(96000))
    return path


@pytest.fixture
def lib(tmp_path, monkeypatch):
    lib = Library(tmp_path, tmp_path / "projects")
    monkeypatch.setattr(api, "library", lib)
    for mod in (server, enroll):
        monkeypatch.setattr(mod, "VOICES_DIR", tmp_path / "voices")
    return lib


def test_shared_styles_verdict_alias_index_and_range(lib, monkeypatch):
    v = lib.data / "voices/mai-d"
    prompt = wav(v.parent / "mai/test.wav")
    wav(v / "held_out/one.wav")
    wav(v / "prompts/soft.wav")
    write(v / "profile.json", dict(prompt_wav=str(prompt), reference_wav=str(prompt),
                                   extra=dict(prompt_bank=dict(calm=dict(wav="prompts/soft.wav")))))
    write(v / "card.json", dict(voice_id="mai-d", aliases=["Cô Mai"],
                                human=[dict(verdict="dat", note="rõ", choice=dict(hidden=True))]))
    for slug, name in (("a", "mai-d"), ("b", "co mai"), ("c", "khác")):
        write(lib.projects / slug / "project.json", dict(voice=dict(name=name)))
        mismatches = [dict(severity="critical", expected="trừ", heard="cộng"),
                      dict(severity="soft", expected="cô", heard="cò")]
        write(lib.outputs / slug / "manifest.json", dict(voice_id="mai-d" if slug != "c" else "mai",
                                                         chunks=[dict(selected=dict(mismatches=mismatches))]))
    lib.sync()
    monkeypatch.setattr(lib, "sync", lambda: pytest.fail("quét lại thư viện"))
    client = TestClient(server.app)
    result = client.get("/v1/voices/mai-d").json()
    assert result["verdicts"] == [dict(verdict="dat", note="rõ")]
    assert result["projects"] == ["a", "b"]
    assert result["mistakes"] == [dict(expected="trừ", heard="cộng", count=2)]
    assert result["samples"][0]["shared_from"] == "mai"
    assert [s["kind"] for s in result["samples"]] == ["prompt", "reference", "held_out", "style"]
    assert str(lib.data) not in str(result)
    assert client.get("/v1/voices/missing").status_code == 404
    for s in result["samples"]:
        assert client.get("/v1/assets/" + s["asset_id"], headers={"Range": "bytes=0-4"}).status_code == 206


def test_confirm_patch_round_trip_preserves_unknown_fields(lib):
    folder = lib.data / "voices/new"
    profile = write(folder / "profile.json", dict(extra=dict(rights_confirmed=False)))
    card = write(folder / "card.json", dict(voice_id="new", extension=1, tuning=dict(custom=5),
                                           rights=dict(unknown=True, consent_file=r"D:\private\consent.txt")))
    before = card.read_bytes()
    url = "/v1/voices/new"
    client = TestClient(server.app)
    for confirm in (False, 1, "true", None):
        assert client.patch(url, json=dict(confirm=confirm, status="approved")).status_code == 400
    assert client.patch(url, json=dict(confirm=True, rights=dict(commercial_ok=True, internal_only=True))).status_code == 400
    assert card.read_bytes() == before
    for status in ("approved", "retired", "draft", "tested"):
        r = client.patch(url, json=dict(status=status, confirm=True, rights=dict(commercial_ok=True)))
        assert r.status_code == 200 and "private" not in r.text
        assert TestClient(server.app).get(url).json()["status"] == status
        raw = json.loads(card.read_text(encoding="utf-8"))
        assert raw["status"] == ("certified" if status == "approved" else status)
        assert raw["rights"]["commercial_ok"] and raw["rights"]["unknown"]
        assert raw["extension"] == 1 and raw["tuning"]["custom"] == 5
    assert json.loads(profile.read_text())["extra"]["rights_confirmed"] is False


def test_patch_storage_error_keeps_original_card(lib, monkeypatch):
    folder = lib.data / "voices/new"
    write(folder / "profile.json", {})
    card = write(folder / "card.json", dict(voice_id="new", status="tested"))
    before = card.read_bytes()

    def fail_replace(*args):
        raise OSError("D:/private")

    monkeypatch.setattr(os, "replace", fail_replace)
    r = TestClient(server.app).patch("/v1/voices/new", json=dict(confirm=True, status="retired"))
    assert r.status_code == 503 and "private" not in r.text
    assert card.read_bytes() == before and len(list(folder.iterdir())) == 2


@pytest.mark.parametrize("ext", ["wav", "m4a", "flac", "mp3"])
def test_upload_audio_formats(lib, ext):
    path = wav(lib.data / "sample.wav")
    if ext != "wav":
        subprocess.run([enroll.find_ffmpeg(), "-loglevel", "error", "-i", str(path), str(path.with_suffix("." + ext))],
                       check=True)
        path = path.with_suffix("." + ext)
    res = TestClient(server.app).post("/v1/uploads", files={"file": (path.name, path.read_bytes())})
    assert res.status_code == 200, res.text
    assert res.json()["duration_sec"] == pytest.approx(1, abs=0.1)
    assert (lib.data / "temp/uploads" / res.json()["upload_id"]).read_bytes() == path.read_bytes()


def test_upload_limits(lib, monkeypatch):
    client = TestClient(server.app)
    monkeypatch.setattr("voice_studio.routers.voices.MAX_BYTES", 5)
    for name, data, code in [("a.wav", b"123456", 413), ("a.mp4", b"1", 415), ("a.wav", b"xyz", 400)]:
        assert client.post("/v1/uploads", files={"file": (name, data)}).status_code == code
    assert not list((lib.data / "temp/uploads").iterdir())


def wait(client, url, state):
    until = time.monotonic() + 6
    while time.monotonic() < until:
        job = client.get(url).json()
        if job["state"] == state:
            return job
        time.sleep(0.04)
    raise AssertionError(job)


def test_enroll_job_retry_conflict_progress_cancel(lib, monkeypatch):
    started = threading.Event()

    def fake(source, *, voice_id, transcript, cancel_check, progress_event, **kwargs):
        assert source.is_file() and current_holder() and transcript == "Xin chào"
        checkpoint(cancel_check, progress_event, "checking", 2, 5)
        if voice_id == "cancel":
            started.set()
            until = time.monotonic() + 5
            while not cancel_check() and time.monotonic() < until:
                time.sleep(0.03)
            checkpoint(cancel_check, progress_event, "assembling", 4, 5)
        write(enroll.VOICES_DIR / voice_id / "profile.json", dict(voice_id=voice_id))
        return SimpleNamespace(voice_id=voice_id, extra={})

    monkeypatch.setattr(enroll, "enroll_voice", fake)
    with TestClient(server.app) as client:
        upload = client.post("/v1/uploads", files={"file": ("sample.wav", wav(lib.data / "s.wav").read_bytes())})
        req = dict(kind="enroll", client_request_id="first", voice_id="cancel", display_name="Giọng",
                   transcript="Xin chào", upload_id=upload.json()["upload_id"])
        def post(**changes):
            return client.post("/v1/jobs", json={**req, **changes})

        assert post(voice_id="../x").status_code == 422
        assert post(upload_id="../x.wav").status_code == 422
        assert post(upload_id="0"*32+".wav").status_code == 404
        assert post(display_name=r"D:\private").status_code == 422
        first = post()
        assert first.status_code == 202, first.text
        url = "/v1/jobs/" + first.json()["job_id"]
        assert started.wait(6)
        assert client.get(url).json()["progress"] == {"done": 2, "total": 5}
        busy = post(client_request_id="dup1")
        assert busy.status_code == 409 and "Đang có việc tạo giọng khác dùng mã này" in busy.text
        client.post(url + "/cancel")
        wait(client, url, "cancelled")
        assert not (enroll.VOICES_DIR / "cancel").exists()
        req.update(voice_id="new", client_request_id="second")
        jid = post().json()["job_id"]
        assert wait(client, "/v1/jobs/" + jid, "done")["result"]["voice_id"] == "new"
        assert client.get("/v1/voices/new").json()["status"] == "draft"
        assert post().json()["job_id"] == jid
        taken = post(client_request_id="dup2")
        assert taken.status_code == 409 and "Mã giọng đã có" in taken.text


@pytest.fixture
def draft(lib, monkeypatch):
    uid = "a" * 32 + ".wav"
    wav(upload_path(uid))
    req = dict(kind="enroll", client_request_id="draft", voice_id="mai", display_name="Mai",
               upload_id=uid, accent="Bắc")
    folder = lib.data / "voices/mai"

    def finish(source, *, voice_id, **kwargs):
        assert source.is_file() and current_holder()
        assert not (folder / "prompt_48k.wav").exists()
        with kwargs["reserve_output"](folder / "prompt_48k.wav") as out:
            wav(out)
        write(folder / "profile.json", dict(voice_id=voice_id))
        return SimpleNamespace(voice_id=voice_id, extra={})

    monkeypatch.setattr(enroll, "enroll_voice", finish)
    return req, folder


@pytest.fixture
def crashed_enroll(draft, request):
    req, folder = draft
    store = JobStore()
    jid = store.enqueue(req)["job_id"]
    script = """
import os, sys
from voice_studio import enroll
from voice_studio.runtime.jobs import JobStore, JobWorker
from voice_studio.runtime.gpu_lock import gpu_lock
from voice_studio.runtime.kinds import get_kind

def crash(*args, **kwargs):
    if sys.argv[2]:
        path = enroll.VOICES_DIR / "mai" / sys.argv[2]
        path.parent.mkdir(exist_ok=True)
        with kwargs["reserve_output"](path) as out:
            out.write_bytes(b"original")
    os._exit(17)

enroll.enroll_voice = crash
store = JobStore()
jid = sys.argv[1]
with gpu_lock("enroll:" + jid):
    assert store.claim(jid)
    JobWorker(store, None)._execute(jid, get_kind("enroll"))
"""
    audio = getattr(request, "param", "")
    assert subprocess.run([sys.executable, "-c", script, jid, audio], timeout=60).returncode == 17
    assert (folder / "card.json").is_file() and not (folder / "profile.json").exists()
    assert store.get(jid)["state"] == "interrupted"
    marker = json.loads((folder / ".enroll-pending.json").read_bytes())
    assert marker["token"] not in json.dumps(store.get(jid))
    assert set(marker["files"]) == ({"card.json", audio} if audio else {"card.json"})
    for name, identity in marker["files"].items():
        path = folder / name
        assert identity == dict(inode=path.stat().st_ino, sha256=hashlib.sha256(path.read_bytes()).hexdigest())
    return req, folder, jid


@pytest.mark.parametrize("action", ["retry", "new", "pause_retry", "cancel_retry"])
def test_enroll_after_worker_exit(crashed_enroll, action):
    req, folder, jid = crashed_enroll
    note = write(folder / "notes.json", {"keep": True})
    if action in ("pause_retry", "cancel_retry"):
        store = JobStore()
        assert store.requeue(jid, "interrupted")["state"] == "queued"
        if action == "pause_retry":
            assert store.pause(jid)["state"] == "paused"
        else:
            assert store.cancel(jid)["state"] == "cancelled"
    with TestClient(server.app) as client:
        if action in ("retry", "pause_retry"):
            route = "resume" if action == "pause_retry" else "retry"
            res = client.post(f"/v1/jobs/{jid}/{route}")
            assert res.status_code == 200 and res.json()["job_id"] == jid, res.text
        else:
            res = client.post("/v1/jobs", json=dict(req, client_request_id="new"))
            assert res.status_code == 202 and res.json()["job_id"] != jid, res.text
        wait(client, "/v1/jobs/" + res.json()["job_id"], "done")
        assert (folder / "profile.json").is_file() and (folder / "card.json").is_file()
        assert not (folder / ".enroll-pending.json").exists()
        assert json.loads(note.read_text()) == {"keep": True}


@pytest.mark.parametrize("action", ["retry", "new", "replace"])
def test_enroll_preserves_edited_card(crashed_enroll, action):
    req, folder, jid = crashed_enroll
    card = folder / "card.json"
    original = card.stat().st_ino
    data = dict(json.loads(card.read_bytes()), aliases=["Tên tự đặt"], custom=True)
    if action == "replace":
        write(folder / "edited.json", data).replace(card)
    else:
        write(card, data)
        assert card.stat().st_ino == original
    before = card.read_bytes(), card.stat().st_ino
    with TestClient(server.app) as client:
        if action == "new":
            res = client.post("/v1/jobs", json=dict(req, client_request_id="new"))
            assert res.status_code == 202
        else:
            res = client.post(f"/v1/jobs/{jid}/retry")
            assert res.status_code == 200
        wait(client, "/v1/jobs/" + res.json()["job_id"], "done")
        assert (folder / "profile.json").is_file()
        assert (folder / "prompt_48k.wav").read_bytes().startswith(b"RIFF")
        assert json.loads(card.read_bytes())["aliases"] == ["Tên tự đặt"]
        assert (card.read_bytes(), card.stat().st_ino) == before


@pytest.mark.parametrize("bad", [b"{", b'{"voice_id":"other"}', b'{"voice_id":"mai","aliases":123}'])
def test_enroll_rejects_invalid_edited_card(crashed_enroll, bad):
    req, folder, jid = crashed_enroll
    card = folder / "card.json"
    card.write_bytes(bad)
    with TestClient(server.app) as client:
        for res in (client.post(f"/v1/jobs/{jid}/retry"),
                    client.post("/v1/jobs", json=dict(req, client_request_id="new"))):
            assert res.status_code == 409 and "thẻ giọng nháp đã bị sửa và không đọc được" in res.text.lower()
    assert card.read_bytes() == bad


@pytest.mark.parametrize("crashed_enroll", ["prompt_48k.wav", "prompts/calm_48k.wav"], indirect=True)
def test_enroll_rejects_edited_audio(crashed_enroll):
    req, folder, jid = crashed_enroll
    path, = folder.rglob("*.wav")
    name = path.relative_to(folder).as_posix()
    inode = path.stat().st_ino
    path.write_bytes(b"modified")
    assert path.stat().st_ino == inode
    with TestClient(server.app) as client:
        for res in (client.post(f"/v1/jobs/{jid}/retry"),
                    client.post("/v1/jobs", json=dict(req, client_request_id="new"))):
            assert res.status_code == 409 and name in res.text and str(folder) not in res.text
    assert path.read_bytes() == b"modified"


def test_enroll_never_started_cannot_claim_card(draft):
    req, folder = draft
    store = JobStore()
    jid = store.enqueue(req)["job_id"]
    cancelled = store.cancel(jid)
    assert cancelled["state"] == "cancelled" and cancelled["started_at"] is None
    assert not folder.exists()
    card = write(folder / "card.json", {"keep": "user"})
    marker = write(folder / ".enroll-pending.json", {"job_id": jid, "files": {"card.json": card.stat().st_ino}})
    before = card.read_bytes(), marker.read_bytes()
    with TestClient(server.app) as client:
        res = client.post("/v1/jobs", json=dict(req, client_request_id="new"))
        if res.status_code == 202:
            wait(client, "/v1/jobs/" + res.json()["job_id"], "done")
        assert (res.status_code, card.read_bytes()) == (409, before[0])
        assert "bản nháp dở" in res.text
        assert client.post(f"/v1/jobs/{jid}/retry").status_code == 409
    assert (card.read_bytes(), marker.read_bytes()) == before


@pytest.mark.parametrize("variant", [
    "wrong_token", "missing_token", "no_start_time", "after_queue", "changed_inode", "changed_hash", "legacy_inode",
])
def test_enroll_untrusted_marker(crashed_enroll, variant):
    req, folder, jid = crashed_enroll
    card = folder / "card.json"
    marker = folder / ".enroll-pending.json"
    data = json.loads(marker.read_bytes())
    store = JobStore()
    if variant == "after_queue":
        assert store.requeue(jid, "interrupted")["state"] == "queued"
    if variant == "missing_token":
        data.pop("token", None)
    elif variant == "no_start_time":
        # Isolate the started_at check even if the stored token matches.
        with store._db() as db:
            db.execute("UPDATE jobs SET started_at=NULL WHERE job_id=?", (jid,))
    elif variant == "changed_inode":
        # Copying the genuine token must not let a marker claim a replacement file.
        write(folder / "new.json", {"keep": "user"}).replace(card)
        data["files"]["card.json"]["inode"] = card.stat().st_ino
    elif variant == "changed_hash":
        data["files"]["card.json"]["sha256"] = "0" * 64
    elif variant == "legacy_inode":
        data["files"]["card.json"] = card.stat().st_ino
    else:
        data["token"] = "0" * 32 if data.get("token") != "0" * 32 else "1" * 32
    write(marker, data)
    before = card.read_bytes(), marker.read_bytes()
    with TestClient(server.app) as client:
        if variant == "after_queue":
            wait(client, f"/v1/jobs/{jid}", "failed")
        else:
            assert client.post(f"/v1/jobs/{jid}/retry").status_code == 409
            assert client.post("/v1/jobs", json=dict(req, client_request_id="new")).status_code == 409
    assert (card.read_bytes(), marker.read_bytes()) == before


def test_enroll_retry_after_marker_write_failure(draft, monkeypatch):
    from voice_studio.runtime import kind_enroll

    req, folder = draft
    original = kind_enroll.atomic_json

    def fail_before_rename(path, data):
        if "card.json" in data["files"]:
            raise OSError("marker write failed")
        return original(path, data)

    with TestClient(server.app) as client:
        with monkeypatch.context() as patch:
            patch.setattr(kind_enroll, "atomic_json", fail_before_rename)
            url = "/v1/jobs/" + client.post("/v1/jobs", json=req).json()["job_id"]
            wait(client, url, "failed")
        assert (folder / ".enroll-pending.json").is_file() and not (folder / "card.json").exists()
        assert client.post(url + "/retry").status_code == 200
        wait(client, url, "done")


@pytest.mark.parametrize("state", ["failed", "cancelled"])
def test_enroll_retry_after_stop(draft, monkeypatch, state):
    req, folder = draft
    with TestClient(server.app) as client:
        def stop(*args, **kwargs):
            with kwargs["reserve_output"](folder / "prompt_48k.wav") as out:
                wav(out)
            (folder / "prompts").mkdir()
            with kwargs["reserve_output"](folder / "prompts/calm_48k.wav") as out:
                wav(out)
            replaced = folder / "prompts/question_48k.wav"
            with kwargs["reserve_output"](replaced) as out:
                wav(out)
            # Another writer replaces a generated filename with its own file.
            replacement = folder / "outside.wav"
            replacement.write_bytes(b"keep")
            replacement.replace(replaced)
            write(folder / "notes.json", {"keep": True})
            if state == "cancelled":
                server.app.state.jobs.cancel(server.app.state.jobs.list_jobs()[0]["job_id"])
                raise JobCancelled()
            raise ValueError("Mẫu lỗi")

        with monkeypatch.context() as patch:
            patch.setattr(enroll, "enroll_voice", stop)
            jid = client.post("/v1/jobs", json=req).json()["job_id"]
            url = "/v1/jobs/" + jid
            wait(client, url, state)
        assert not (folder / "prompts/calm_48k.wav").exists()
        replaced = folder / "prompts/question_48k.wav"
        conflict = client.post(url + "/retry")
        assert conflict.status_code == 409 and "prompts/question_48k.wav" in conflict.text
        assert replaced.read_bytes() == b"keep"
        replaced.rename(folder / "outside.wav")
        res = client.post(url + "/retry")
        assert res.status_code == 200 and res.json()["job_id"] == jid, res.text
        wait(client, url, "done")
        assert json.loads((folder / "notes.json").read_text()) == {"keep": True}
        assert (folder / "outside.wav").read_bytes() == b"keep"
        assert (folder / "profile.json").is_file()


def test_enroll_failure_after_profile_never_removes_voice(draft, monkeypatch):
    req, folder = draft

    def late_failure(*args, **kwargs):
        write(folder / "profile.json", {"voice_id": "mai"})
        raise ValueError("Lỗi sau khi lưu")

    monkeypatch.setattr(enroll, "enroll_voice", late_failure)
    with TestClient(server.app) as client:
        jid = client.post("/v1/jobs", json=req).json()["job_id"]
        url = "/v1/jobs/" + jid
        wait(client, url, "failed")
        assert client.post(url + "/retry").status_code == 409
        assert client.post("/v1/jobs", json=dict(req, client_request_id="again")).status_code == 409
        assert json.loads((folder / "profile.json").read_text()) == {"voice_id": "mai"}
        assert (folder / "card.json").is_file()


@pytest.mark.parametrize("owner", ["unknown", "other-voice"])
def test_enroll_marker_must_match_store(draft, owner):
    req, folder = draft
    if owner == "other-voice":
        store = JobStore()
        owner = store.enqueue(dict(req, client_request_id="old", voice_id="other"))["job_id"]
        store.cancel(owner)
    write(folder / ".enroll-pending.json", {"job_id": owner, "files": {}})
    with TestClient(server.app) as client:
        assert client.post("/v1/jobs", json=req).status_code == 409


@pytest.mark.parametrize("file", ["notes.json", "card.json", "profile.json"])
def test_enroll_preserves_existing_files(draft, file):
    req, folder = draft
    original = write(folder / file, {"keep": True})
    with TestClient(server.app) as client:
        res = client.post("/v1/jobs", json=req)
        assert res.status_code == 409 and str(folder) not in res.text
        if file == "profile.json":
            assert "Mã giọng đã có trong kho" in res.text
        else:
            assert "mai" in res.text and "bản nháp dở" in res.text and "chọn mã khác" in res.text
        assert json.loads(original.read_text()) == {"keep": True}


def test_real_enroll_cancel_before_separation(lib, monkeypatch):
    events = []
    monkeypatch.setattr(enroll, "_extract_audio_44k_stereo", lambda *_: None)
    monkeypatch.setattr(enroll, "_separate_vocals_hdemucs", lambda *_a, **_kw: pytest.fail("GPU"))
    with pytest.raises(JobCancelled):
        enroll.enroll_voice(wav(lib.data / "test.wav"), cancel_check=lambda: bool(events), progress_event=events.append)
    assert events[0]["done"] == 0


@pytest.mark.integration
def test_real_bank_details_read_only(tmp_path, monkeypatch):
    data = Path(os.environ["VOICE_STUDIO_ROOT"])
    lib = Library(data, api.REPO_ROOT / "projects", tmp_path / "library.sqlite3")
    monkeypatch.setattr(api, "library", lib)
    client = TestClient(server.app)  # no lifespan, no worker
    voices = client.get("/v1/library/voices?include_retired=true").json()["voices"]
    assert len(voices) == 55
    details = {}
    for voice in voices:
        vid = voice["voice_id"]
        r = client.get("/v1/voices/" + vid)
        assert r.status_code == 200 and "D:\\" not in r.text and "C:\\" not in r.text
        details[vid] = r.json()
        assert details[vid]["voice_id"] == vid and details[vid]["samples"]
    mai = details["co-mai-lora-d"]["samples"][0]
    assert mai["shared_from"] == "co-mai"
    assert mai["asset_id"] == details["co-mai"]["samples"][0]["asset_id"]
