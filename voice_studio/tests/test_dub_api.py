"""B7: synthetic media, fake engine and ASR. Nothing runs when inspecting a stored report."""
import json
import time
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from voice_studio import dubbing, enroll, pipeline, server
from voice_studio.library import api
from voice_studio.library.index import Library
from voice_studio.runtime.errors import JobCancelled
from voice_studio.runtime.kinds import JobContext, get_kind
from voice_studio.tests.test_dubbing_cache import _setup


def _wait(client, job_id):
    deadline = time.monotonic() + 60
    while time.monotonic() < deadline:
        job = client.get(f"/v1/jobs/{job_id}").json()
        if job["state"] not in {"running", "queued"}:
            return job
        time.sleep(0.1)
    pytest.fail(f"Hết thời gian chờ ghép tệp thử: {job}")


def forbidden(*a, **kw):
    raise AssertionError("Không được nạp mô hình khi mở báo cáo hoặc kiểm trước")


@pytest.fixture
def studio(tmp_path, monkeypatch, offline_dub):
    state = _setup(tmp_path, monkeypatch)
    for module in (dubbing, enroll):
        monkeypatch.setattr(module, "VOICES_DIR", tmp_path / "voices")
    pipeline.resolve_or_enroll_voice("test-dub-voice").save()
    monkeypatch.setattr(api, "library", Library(tmp_path, tmp_path / "projects"))
    samples = []

    def fake_asr(data, **kw):
        samples.append(len(data["array"]))
        return {"text": "Bốn mươi chia hai."}
    monkeypatch.setattr(dubbing.PronunciationReranker, "_asr", staticmethod(fake_asr))
    state["samples"] = samples
    with TestClient(server.app) as client:
        yield client, state


def upload(client, name, data):
    res = client.post("/v1/uploads", files={"file": (name, data)})
    assert res.status_code == 200, res.text
    return res.json()["upload_id"]


def request_for(client, video=False):
    req = {"voice": "test-dub-voice", "cues_upload_id": upload(
        client, "one.srt", "1\n00:00:00,100 --> 00:00:02,000\nMười bốn nhân hai.\n\n"
                           "2\n00:00:03,900 --> 00:00:04,500\nSáu trừ hai.\n".encode())}
    if video:
        req["video_upload_id"] = video
    return req


def plan(client, req):
    r = client.post("/v1/dub/audit", json=req)
    assert r.status_code == 200, r.text
    return r.json()


def confirmed(req, audit):
    return dict(req, client_request_id="b7", kind="dub", plan_id=audit["plan_id"],
                confirmed_cues=[row["cue_id"] for row in audit["plan"]])


def test_registration_and_invalid_table(studio, tmp_path, monkeypatch):
    client, state = studio
    assert get_kind("dub").needs_gpu
    monkeypatch.setattr(pipeline, "_make_engine", forbidden)
    monkeypatch.setattr(dubbing, "PronunciationReranker", forbidden)
    movie = upload(client, "film.mp4", (tmp_path / "source.mp4").read_bytes())
    req = request_for(client, movie)
    assert len(plan(client, req)["plan"]) == 2
    assert client.post("/v1/jobs", json=dict(confirmed(req, plan(client, req)), confirmed_cues=[])).status_code == 422
    assert client.post("/v1/jobs", json=dict(confirmed(req, plan(client, req)), kind="enroll",
                                              upload_id=movie, voice_id="abc")).status_code == 422
    doc = dict(job_dir=r"D:\private", video=r"D:\private", cues=[
        ["a", 0, 2, "Xin chào"], ["a", 1, 5, "Tạm biệt"]])
    req.update(cues_upload_id=upload(client, "a.json", json.dumps(doc).encode()))
    res = client.post("/v1/dub/audit", json=req)
    assert res.status_code == 422 and "private" not in res.text
    assert all(t in res.json()["detail"] for t in ("Trùng", "Chồng", "vượt"))
    assert not state["synth"]


@pytest.mark.parametrize("video", [True, False])
def test_dub_job_report_reload(studio, tmp_path, monkeypatch, video):
    client, state = studio
    req = request_for(client, video and upload(client, "film.mp4", (tmp_path / "source.mp4").read_bytes()))
    audit = plan(client, req)
    assert not state["synth"] and all(r["reason"] for r in audit["plan"])
    post = client.post("/v1/jobs", json=confirmed(req, audit))
    assert post.status_code == 202, post.text
    job = _wait(client, post.json()["job_id"])
    assert job["state"] == "done", job
    result = job["result"]
    assert not result["ok"] and not result["export_ok"] and result["clipped_cues"] == ["2"]
    assert result["review_required"] and result["run_status"] == "completed"
    assert result["needs_review_count"] == 2 and job["progress"] == dict(done=2, total=2)
    monkeypatch.setattr(pipeline, "_make_engine", forbidden)
    monkeypatch.setattr(dubbing, "PronunciationReranker", forbidden)
    assert plan(client, req)["plan"][0]["action"] == "reuse"
    assert plan(client, dict(req, resynth_cues=["1"]))["plan"][0]["action"] == "resynth"
    url = "/v1/dub/" + result["history_id"]
    response = client.get(url + "/report")
    assert response.status_code == 200 and ":\\" not in response.text + json.dumps(job)
    report = response.json()
    first, last = report["cues"]
    assert last["clipped"] and last["natural_sec"] == 1.2 and last["fitted_sec"] > last["actual_sec"]
    assert not report["export_ok"] and first["script"] != first["mix_asr"]
    assert any("khác lời" in f for f in first["flags"])
    assert state["samples"] == [round(r["actual_sec"] * 16000) for r in report["cues"]]
    assert bool(report["assets"]["mp4"]) == video
    assert client.get("/v1/assets/" + first["voice_asset_id"], headers={"Range": "bytes=0-9"}).status_code == 206
    choice = dict(cue_id="2", decision="correct", note="Đã nghe")
    assert client.put(url + "/decisions", json=dict(choice, revision="old")).status_code == 409
    assert client.put(url + "/decisions", json=choice).status_code == 200
    monkeypatch.setattr(api, "library", Library(tmp_path, tmp_path / "projects", tmp_path / "rebuilt.db"))
    reloaded = TestClient(server.app).get(url + "/report").json()
    assert reloaded["cues"][1]["choice"] == dict(decision="correct", note="Đã nghe")
    assert reloaded["cues"][1]["clipped"] and not reloaded["export_ok"]


def test_confirmed_list_and_cancel(studio):
    client, state = studio
    req = request_for(client)
    body = confirmed(req, plan(client, req))
    events = []
    ctx = JobContext("123", body, None, lambda: bool(state["scored"]), events.append, lambda _: None)
    body["confirmed_cues"] = ["2"]
    with pytest.raises(ValueError, match="xác nhận"):
        get_kind("dub").run(ctx)
    assert not state["synth"]
    body["confirmed_cues"] = ["1", "2"]
    with pytest.raises(JobCancelled):
        get_kind("dub").run(ctx)
    assert len(state["synth"]) == 1 and events[0]["total"] == 2


def test_csv():
    from voice_studio.routers.dub import import_check_csv
    rows = import_check_csv(Path(__file__).parent / "fixtures/dub-check.csv")["cues"]
    assert rows[1]["actual"] == [5.1, 9.6] and rows[0]["flags"] and rows[0]["mix_asr"]


@pytest.mark.integration
def test_csv_71():
    from voice_studio.routers.dub import import_check_csv
    path = Path("D:/AI/VoiceStudio/outputs/nghien-cuu-voice-studio-20261220/kiem-tra-71-canh.csv")
    assert len(import_check_csv(path)["cues"]) == 71


@pytest.mark.parametrize("script,heard", [
    ("Sáu nhân hai", "Sáu chia hai"),
    ("Sáu trừ hai", "Sáu cộng hai"),
    ("14", "40"),
])
def test_mix_comparison_at_exported_offset(studio, tmp_path, monkeypatch, script, heard):
    import numpy as np
    import soundfile as sf

    path = tmp_path / "mixed.wav"
    sf.write(path, np.repeat([0.0, 0.25, 0.0], 16000), 16000)

    def transcribe(data, **kwargs):
        assert len(data["array"]) == 16000 and np.allclose(data["array"], 0.25)
        return {"text": heard}

    monkeypatch.setattr(dubbing.PronunciationReranker, "_asr", staticmethod(transcribe))
    timings = [dict(cue_id="a", spoken=script, actual=[1, 2], window=[0, 3])]
    reasons = []
    dubbing._verify_mix(path, timings, reasons, None, None)
    assert timings[0]["mix_asr"] == heard and timings[0]["spoken"] == script
    assert reasons[0]["code"] == "mix_check" and reasons[0]["cue_id"] == "a"


def test_legacy_report_without_exported_times(studio):
    client, _ = studio
    folder = api.library.outputs / "old"
    folder.mkdir(parents=True)
    (folder / "manifest.json").write_text(json.dumps({"cue_timings": [{"script": "Câu cũ"}]}))
    hid = api.library.history(kind="dub")["items"][0]["history_id"]
    response = client.get(f"/v1/dub/{hid}/report")
    assert response.status_code == 422 and "thiếu" in response.json()["detail"]
