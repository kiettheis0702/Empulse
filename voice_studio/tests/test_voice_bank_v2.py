"""Voice bank HTTP contracts. No real voice generation, no live queue."""
import json
import os
import subprocess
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
        assert post(client_request_id="dup1").status_code == 409
        client.post(url + "/cancel")
        wait(client, url, "cancelled")
        assert not (enroll.VOICES_DIR / "cancel").exists()
        req.update(voice_id="new", client_request_id="second")
        jid = post().json()["job_id"]
        assert wait(client, "/v1/jobs/" + jid, "done")["result"]["voice_id"] == "new"
        assert client.get("/v1/voices/new").json()["status"] == "draft"
        assert post().json()["job_id"] == jid
        assert post(client_request_id="dup2").status_code == 409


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
