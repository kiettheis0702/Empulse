"""Offline B5 regression tests through the production router and queue."""
import builtins
import io
import json
import subprocess
import threading
import time
import zipfile
from types import SimpleNamespace

import numpy as np
import pytest
import soundfile as sf
from fastapi.testclient import TestClient

from voice_studio import clone_check, collector, server, speaker
from voice_studio.routers import models
from voice_studio.runtime import kinds


def wait(client, jid):
    deadline = time.monotonic() + 15
    while time.monotonic() < deadline:
        job = client.get("/v1/jobs/" + jid).json()
        if job["state"] not in ("queued", "running"):
            return job
        time.sleep(.05)
    pytest.fail(str(job))


def test_models_no_engine_or_torch_load(monkeypatch, tmp_path):
    real = builtins.__import__

    def guard(name, *args, **kwargs):
        assert not name.startswith(("torch", "voxcpm", "vieneu", "voice_studio.engines"))
        return real(name, *args, **kwargs)

    monkeypatch.setattr(builtins, "__import__", guard)
    monkeypatch.setattr(models.config, "resolve_voxcpm2_path", lambda: str(tmp_path))
    monkeypatch.setenv("HF_HUB_CACHE", "")
    monkeypatch.setenv("VOXCPM2_MODEL_DIR", str(tmp_path))
    monkeypatch.setattr(models.psutil, "virtual_memory", lambda: SimpleNamespace(available=10 << 30, total=32 << 30))
    probes = []

    def run(cmd, **kw):
        if cmd[0] == "nvidia-smi":
            return SimpleNamespace(stdout="4096, 12288")
        assert kw["timeout"] and kw["env"]["CUDA_VISIBLE_DEVICES"] == ""
        assert kw["env"]["HF_HUB_OFFLINE"] == "1"
        assert cmd[-1] == models.IMPORTS["voxcpm2"] and "(" not in cmd[-1]
        probes.append(cmd)
        if len(probes) == 1:
            raise subprocess.TimeoutExpired(cmd, 1)
        return SimpleNamespace(returncode=int(len(probes) == 2))

    monkeypatch.setattr(models.subprocess, "run", run)
    with TestClient(server.app) as client:
        def fetch():
            res = client.get("/v1/models")
            assert res.status_code == 200 and str(tmp_path) not in res.text
            return res.json()

        data = fetch()
        vox, vie = data["models"]
        assert vox["configured"] and not vox["files_present"] and vox["loadable"] == "no"
        assert not vie["configured"] and not probes
        assert vox["languages"] == ["vi", "en"] and vox["supports_instructions"] and vox["voice_conditions"]
        assert not vie["supports_instructions"] and vie["resources_ok"] and not vox["resources_ok"]
        assert data["resources"]["vram_total_gb"] == 12 and data["resources"]["ram_free_gb"] == 10
        for name in ("model.safetensors", "tokenizer.json", "config.json", "audiovae.pth"):
            (tmp_path / name).write_bytes(b"fixture")
        assert fetch()["models"][0]["loadable"] == "unknown"
        assert fetch()["models"][0]["loadable"] == "no"
        assert fetch()["models"][0]["loadable"] == "yes"
        monkeypatch.setattr(server._pipeline, "loaded_engine", "voxcpm2")
        assert fetch()["models"][0]["loadable"] == "loaded"
        assert len(probes) == 3


def test_vieneu_snapshot_and_missing_telemetry(tmp_path, monkeypatch):
    monkeypatch.setenv("HF_HUB_CACHE", str(tmp_path))
    repo = tmp_path / "models--pnnbao-ump--VieNeu-TTS-v3-Turbo"
    (repo / "refs").mkdir(parents=True)
    (repo / "refs/main").write_text("test")
    model = repo / "snapshots/test"
    (model / "update").mkdir(parents=True)
    for file in ("config.json", "speaker_encoder.onnx", "denoiser.onnx", "update/model.safetensors",
                 "update/config.json", "update/tokenizer.json"):
        (model / file).write_bytes(b"fixture")
    assert models._files("vieneu") == (True, True)
    (model / "update/config.json").unlink()
    assert models._files("vieneu") == (True, False)

    def unavailable(*args, **kwargs):
        raise FileNotFoundError

    monkeypatch.setattr(models.subprocess, "run", unavailable)
    assert models._resources()["vram_free_gb"] is None


def upload(tmp_path, digit):
    directory = tmp_path / "temp/uploads"
    directory.mkdir(parents=True, exist_ok=True)
    path = directory / (digit * 32 + ".wav")
    sf.write(path, np.full(80000, .2), 16000)
    return path.name


def test_lora_queue_minutes_zip_and_sources(monkeypatch, tmp_path):
    uid = upload(tmp_path, "1")
    url = "https://youtu.be/example"
    assert kinds.get_kind("lora_prep").needs_gpu

    def fake(inputs, out_dir, progress, **kw):
        assert inputs == [tmp_path / "temp/uploads" / uid, url]
        assert progress.source_label(str(inputs[0])) == uid
        progress.boundary("speaker", 1, 2)
        progress.discard("Khác người nói", 30)
        progress.discard("Khác người nói", 15)
        path = out_dir.parent / "bundle.zip"
        with zipfile.ZipFile(path, "w") as z:
            z.writestr("train.jsonl", "{}")
        return SimpleNamespace(target_minutes=7.25, total_minutes=8, english_replay_clips=3,
                               target_clips=62, zip_path=path)

    monkeypatch.setattr(collector, "harvest_media_sources", fake)
    req = dict(kind="lora_prep", client_request_id="example", speaker_name="Cô Mai", upload_ids=[uid], urls=[url])
    with TestClient(server.app) as client:
        for bad in [dict(upload_ids=["../x.wav"]), dict(urls=["file:///c:/test"]),
                    dict(urls=["https://localhost/"]), dict(speaker_name=r"D:\audio")]:
            assert client.post("/v1/jobs", json={**req, **bad}).status_code == 422
        res = client.post("/v1/jobs", json=req)
        assert res.status_code == 202
        job = wait(client, res.json()["job_id"])
        assert job["state"] == "done" and str(tmp_path) not in str(job)
        result = job["result"]
        assert result["kept_minutes"] == 7.25 and result["total_minutes"] == 8
        assert result["discarded_minutes"] == .75 and result["reasons"][0]["seconds"] == 45
        path = "/v1/tools/assets/" + result["asset_id"]
        assert zipfile.ZipFile(io.BytesIO(client.get(path).content)).namelist() == ["train.jsonl"]
        assert client.get(path, headers={"Range": "bytes=0-3"}).status_code == 206
        assert client.get("/v1/tools/assets/a_" + "0" * 20).status_code == 404


class FakeEncoder:
    def embed(self, *args):
        return np.array([1., 0.])


@pytest.mark.parametrize("cancel", [True, False])
def test_pool_real_bundle_or_cancel_at_clip(monkeypatch, tmp_path, cancel):
    assert not kinds.get_kind("lora_pool").needs_gpu
    rows = [dict(audio="clip.wav", duration=6, language="vi", speaker_id="vi:mai",
                 text="Một câu mẫu để thử" if i else "123") for i in range(11)]
    (tmp_path / "candidates.json").write_text(json.dumps(rows))
    sf.write(tmp_path / "clip.wav", np.full(6 * 48000, .1), 48000)
    package = collector.package_pool_speaker_lora
    speakers = collector.list_local_pool_speakers
    monkeypatch.setattr(collector, "list_local_pool_speakers", lambda **kw: speakers(tmp_path, **kw))
    monkeypatch.setattr(collector, "package_pool_speaker_lora", lambda *a, **kw: package(
        *a, **kw, pool_dir=tmp_path, encoder=FakeEncoder()))
    entered, release = threading.Event(), threading.Event()
    calls = []

    def condition(path):
        calls.append(path)
        entered.set()
        assert release.wait(6)
        return 5.4

    monkeypatch.setattr(collector, "_condition_wav_file", condition)
    with TestClient(server.app) as client:
        pool = client.get("/v1/tools/pool-speakers").json()
        assert pool["speakers"][0]["clip_count"] == 11 and "sample_wav" not in str(pool)
        res = client.post("/v1/jobs", json=dict(kind="lora_pool", client_request_id="pool",
                                               speaker_name="Mai", pool_speaker_id="vi:mai"))
        assert res.status_code == 202
        jid = res.json()["job_id"]
        try:
            assert entered.wait(6)
            job = client.get("/v1/jobs/" + jid).json()
            assert job["stage"] == "conditioning" and job["progress"] == {"done": 0, "total": 10}
            if cancel:
                client.post(f"/v1/jobs/{jid}/cancel")
        finally:
            release.set()
        job = wait(client, jid)
        if cancel:
            assert job["state"] == "cancelled" and len(calls) == 1
            assert not list((tmp_path / "state/lora").iterdir())
        else:
            assert job["state"] == "done"
            assert job["result"]["kept_minutes"] == .9 and job["result"]["discarded_minutes"] == .2
            assert len(job["result"]["reasons"]) == 2


def test_clone_queue_cpu_private_results(monkeypatch, tmp_path):
    assert not kinds.get_kind("clone_check").needs_gpu
    monkeypatch.setattr(speaker, "get_speaker_encoder", FakeEncoder)
    monkeypatch.setattr(clone_check, "_to_page_audio", lambda *args: "audio.wav")
    monkeypatch.setattr(clone_check, "_f0_median", lambda y: None)
    req = dict(kind="clone_check", client_request_id="clone", clone_id=upload(tmp_path, "1"),
               heldout_ids=[upload(tmp_path, "2")], other_ids=[upload(tmp_path, "3")])
    with TestClient(server.app) as client:
        res = client.post("/v1/jobs", json=req)
        assert res.status_code == 202
        job = wait(client, res.json()["job_id"])
        assert job["state"] == "done"
        rows = job["result"]["rows"]
        assert [r["role"] for r in rows] == ["clone", "other"]
        assert rows[0]["window_mean"] == 1 and "path" not in rows[0]


def test_media_cancel_between_url_and_audio(monkeypatch, tmp_path):
    """Use the real collector, stop after fetching one URL, before Demucs or Whisper."""
    from voice_studio.runtime import kind_lora
    from voice_studio.runtime.errors import JobCancelled

    monkeypatch.setattr(collector, "TEMP_DIR", tmp_path)
    monkeypatch.setattr(collector, "get_speaker_encoder", FakeEncoder)
    monkeypatch.setattr(collector, "_extract_audio_44k_stereo", lambda *a: pytest.fail("cancel ignored"))
    monkeypatch.setenv("VIVOICE_FETCH_PYTHON", "offline-python")
    calls = []
    monkeypatch.setattr(kind_lora, "subprocess", SimpleNamespace(run=lambda cmd, **kw: calls.append(cmd)))
    req = kind_lora.MediaRequest(kind="lora_prep", client_request_id="url", speaker_name="Mai",
                                 urls=["https://youtu.be/first", "https://youtu.be/next"])
    events = []
    ctx = kinds.JobContext("0" * 32, req.model_dump(), None, lambda: bool(calls), events.append, None)
    with pytest.raises(JobCancelled):
        kind_lora.run_lora(ctx)
    assert len(calls) == 1 and calls[0][:6] == [
        "offline-python", "-B", "-m", "edit_studio", "fetch", "https://youtu.be/first"]
    assert events[0] == {"stage": "sources", "done": 0, "total": 2}
    assert not list((tmp_path / "state/lora").iterdir())


def test_clone_cancel_after_first_reference(monkeypatch, tmp_path):
    from voice_studio.runtime.errors import JobCancelled

    events = []
    req = dict(kind="clone_check", client_request_id="clone", clone_id=upload(tmp_path, "1"),
               heldout_ids=[upload(tmp_path, "2"), upload(tmp_path, "3")], real_ids=[], other_ids=[])
    (tmp_path / "state").mkdir(exist_ok=True)
    monkeypatch.setattr(speaker, "get_speaker_encoder", FakeEncoder)
    monkeypatch.setattr(clone_check, "_score", lambda *a: pytest.fail("cancel ignored"))
    ctx = kinds.JobContext("0" * 32, req, None, lambda: bool(events), events.append, None)
    with pytest.raises(JobCancelled):
        kinds.get_kind("clone_check").run(ctx)
    assert events == [{"stage": "reference", "done": 0, "total": 2}]


def test_pipeline_reports_loaded_only_between_load_and_unload(tmp_path, monkeypatch):
    from voice_studio import config, pipeline
    from voice_studio.runtime.errors import JobCancelled

    events = []
    fake = SimpleNamespace(load=lambda: events.append("load"), unload=lambda: events.append("unload"))
    profile = SimpleNamespace(dir=tmp_path, extra={}, lora_path=None, voice_id="test")
    monkeypatch.setattr(pipeline, "resolve_or_enroll_voice", lambda *a, **kw: profile)
    monkeypatch.setattr(pipeline, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(pipeline, "license_warning", lambda p: None)
    monkeypatch.setattr(config, "check_hardware", lambda **kw: SimpleNamespace(cuda_available=False))
    monkeypatch.setattr(pipeline, "_make_engine", lambda *a: fake)
    monkeypatch.setattr(pipeline, "PronunciationReranker", lambda: SimpleNamespace(unload=lambda: None))
    monkeypatch.setattr(models, "_resources", lambda: {"ram_free_gb": 12, "vram_free_gb": 8})
    monkeypatch.setattr(models, "_files", lambda engine: (True, False))

    def status():
        return models.models()["models"][0]["loadable"]

    def observe(*args, ensure_loaded, **kwargs):
        assert status() == "no"
        ensure_loaded()
        assert events == ["load"] and status() == "loaded"
        raise JobCancelled()

    monkeypatch.setattr(pipeline, "_synth_take", observe)
    with pytest.raises(JobCancelled):
        server._pipeline.synthesize(voice="test", text="Kiểm tra mô hình.", out_dir=tmp_path,
                                    config=pipeline.SynthesisConfig(engine="voxcpm2", enable_asr_rerank=False),
                                    use_take_cache=False)
    assert events == ["load", "unload"] and status() == "no"
