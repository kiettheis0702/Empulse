"""Offline B9: real CPU filters, synthetic WAVs, never instantiate a speech engine."""
import hashlib
import json
from types import SimpleNamespace
import time
from unittest.mock import Mock

from fastapi.testclient import TestClient
import numpy as np
import pytest
import soundfile as sf

from voice_studio import ids, server
from voice_studio.dubbing import integrated_lufs
from voice_studio.effects.audio import inspect, process
from voice_studio.effects.presets import CONTROLS, Step
from voice_studio.library import api
from voice_studio.library.index import Library
from voice_studio.prosody_mirror import measure, recommend
from voice_studio.qa import syllable_errors
from voice_studio.runtime import job_config, kinds
from voice_studio.runtime.errors import JobCancelled

SR = 16000
TEXT = "Má bảo mãi, mạ đã về."


def tone(hz, amplitude=.15):
    return amplitude * np.sin(np.arange(SR) * 2 * np.pi * hz / SR)


@pytest.fixture
def studio(tmp_path, monkeypatch):
    lib = Library(tmp_path, tmp_path / "projects")
    monkeypatch.setattr(api, "library", lib)
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path / "voices")
    engine = Mock(side_effect=AssertionError("Không được gọi TTS"))
    monkeypatch.setattr(server._pipeline, "synthesize", engine)
    folder = lib.outputs / "original"
    folder.mkdir(parents=True)
    wav = folder / "voice.wav"
    sf.write(wav, np.r_[tone(165, .03), tone(200)], SR)
    sf.write(folder / "music.wav", tone(180), SR)
    doc = dict(voice_id="mai", engine="voxcpm2", wav=str(wav), music_wav="music.wav",
               chunk_spans=[dict(raw_text=text, start_sec=i, end_sec=i+1)
                            for i, text in enumerate((TEXT, "Tôi đã về nhà."))],
               text=TEXT + " Tôi đã về nhà.")
    (folder / "manifest.json").write_text(json.dumps(doc))
    hid = lib.history()["items"][0]["history_id"]
    with TestClient(server.app) as client:
        yield client, hid, engine, wav


def submit(client, **body):
    response = client.post("/v1/jobs", json=body)
    assert response.status_code == 202, response.text
    deadline = time.monotonic() + 20
    while time.monotonic() < deadline:
        job = client.get("/v1/jobs/" + response.json()["job_id"]).json()
        if job["state"] not in ("queued", "running"):
            assert job["state"] == "done", job
            return job["result"]
        time.sleep(.05)
    pytest.fail("Hết thời gian chờ.")


def test_effects_job_preserves_source_and_matches_lufs(studio, tmp_path, monkeypatch):
    client, hid, engine, wav = studio
    digest = hashlib.sha256(wav.read_bytes()).digest()
    assert kinds.get_kind("effects").needs_gpu is False
    if not hasattr(ids, "take_id"):
        def fake_b1_take_id(path, root):
            return "t_" + hashlib.sha1(ids.rel_posix(path, root).encode()).hexdigest()[:16]
        monkeypatch.setattr(ids, "take_id", fake_b1_take_id, raising=False)
    previous = hid
    for gain in (-12, 6):
        chain = client.post("/v1/effects", json=dict(name="Thử", steps=[
            dict(type="gain", params=dict(db=gain))])).json()
        result = submit(client, client_request_id=f"fx{gain}", kind="effects",
                        history_id=previous, chain_id=chain["chain_id"])
        assert str(tmp_path) not in json.dumps(result, ensure_ascii=False).replace("\\\\", "\\")
        take = result["take"]
        assert client.get("/v1/takes", params={"history_id": result["history_id"]}).json()["takes"] == [take]
        assert take["parent_take_id"] == "t_" + hashlib.sha1(b"outputs/original/voice.wav").hexdigest()[:16]
        assert take["effect_chain_id"] == chain["chain_id"]
        assert take["qa"]["audio_flags"][0]["code"] == "music_high"
        assert take["qa"]["voice_over_music_db"] < 6
        previous = result["history_id"]
        assert client.get(f"/v1/effects/{previous}").json()["result"] == result
        output = api.library.asset(take["assets"]["wav"])
        assert output != wav
        assert ids.take_id(output, tmp_path) == take["take_id"]
        np.testing.assert_allclose(sf.read(output)[0], sf.read(wav)[0] * 10**(gain/20), atol=2e-7)
        a, b = [output.parent / f"listen-{name}.wav" for name in "ab"]
        assert abs(integrated_lufs(a) - integrated_lufs(b)) <= .5
        for aid in result["comparison"]["assets"]:
            assert client.get(f"/v1/effects/{previous}/listen/{aid}", headers={"Range": "bytes=0-5"}).status_code == 206
        assert client.get(f"/v1/effects/{previous}/listen/nope").status_code == 404
        assert digest == hashlib.sha256(wav.read_bytes()).digest()
    assert len(client.get("/v1/effects").json()["chains"]) == 2
    assert len(json.loads((tmp_path / "state/effects.json").read_text(encoding="utf-8"))) == 2
    engine.assert_not_called()


def test_presets_validate_cancel_and_atomic_failure(studio, monkeypatch):
    client, hid, engine, _ = studio
    for params in [dict(db=100), dict(db="4"), dict(other=0)]:
        assert client.post("/v1/effects", json=dict(name="Lỗi", steps=[dict(type="gain", params=params)])).status_code == 400
    body = dict(name="Mẫu", steps=[dict(type="gain")])
    chain = client.post("/v1/effects", json=body).json()
    with pytest.raises(JobCancelled):
        kinds.get_kind("effects").run(SimpleNamespace(
            request=dict(history_id=hid, chain_id=chain["chain_id"]), cancelled=lambda: True))
    with monkeypatch.context() as patch:
        patch.setattr("voice_studio.effects.presets.os.replace", Mock(side_effect=OSError))
        assert client.post("/v1/effects", json={**body, "name": "Khác"}).status_code == 503
    assert client.get("/v1/effects").json()["chains"] == [chain]
    engine.assert_not_called()


@pytest.mark.parametrize("kind", CONTROLS)
def test_cpu_step(kind):
    y = np.stack([tone(260, .98), tone(6100, .95)], axis=1)
    x = process(y, SR, Step(type=kind).model_dump())
    assert x.shape == y.shape and np.isfinite(x).all()
    assert not np.allclose(x, y, atol=1e-6)


def test_qa_flags():
    signal = np.r_[tone(200, .03)[:1000], np.zeros(20000), tone(180), np.ones(10)]
    assert {"detached_onset", "long_internal_silence", "clipping"} <= {
        flag["code"] for flag in inspect(signal[:, None], SR)["audio_flags"]}
    assert inspect(np.array([[0.], [1.], [0.]]), SR)["audio_flags"][0]["code"] == "clipping"


def test_directions_require_matching_sample():
    ref = measure(tone(200), SR, TEXT)
    current = measure(tone(250), SR, TEXT)
    assert recommend(ref, current, TEXT, ["calm"]) == ("Dịu lại", "calm")
    assert recommend(ref, current, TEXT, ["energetic"])[1] is None
    quick = measure(tone(200), SR, TEXT + " Tôi đã về.")
    assert recommend(ref, quick, TEXT, ["calm"]) == ("Chậm lại", "calm")
    quiet = measure(tone(200, .01), SR, TEXT)
    assert recommend(ref, quiet, "Về chưa?", ["question"]) == ("Nhấn rõ hơn", "question")


def test_confirmed_prosody_job_keeps_vietnamese_tones(studio, tmp_path):
    client, hid, engine, _ = studio
    path = f"/v1/effects/{hid}/prosody"
    assert all(not line["style"] for line in client.get(path).json()["lines"])
    folder = tmp_path / "voices/mai"
    folder.mkdir(parents=True)
    prompt = folder / "prompt.wav"
    sf.write(prompt, tone(200), SR)
    entry = dict(wav=str(prompt), text=TEXT)
    (folder / "profile.json").write_text(json.dumps(dict(
        prompt_wav=str(prompt), prompt_text=TEXT, extra=dict(prompt_bank={"energetic": entry}))))
    first, second = client.get(path).json()["lines"]
    assert first["style"] == "energetic" and first["text"] == TEXT
    assert first["reference"]["f0_mean_hz"] == pytest.approx(200, abs=5)
    assert not second["style"]
    body = dict(client_request_id="prosody", kind="prosody", history_id=hid, index=0,
                version=first["version"], style=first["style"])
    assert client.post("/v1/jobs", json=body).status_code == 422
    engine.assert_not_called()

    def fake(**kwargs):
        output = tmp_path / "outputs" / kwargs["job_name"]
        output.mkdir()
        sf.write(output / "new.wav", tone(190), SR)
        (output / "manifest.json").write_text(json.dumps(dict(wav="new.wav", text=kwargs["text"])))
        return SimpleNamespace(job_dir=output, wav_path=output / "new.wav", needs_review=[])

    engine.side_effect = fake
    result = submit(client, **body, confirmed=True)
    assert engine.call_args.kwargs["config"].prompt_style == "energetic"
    transcript = api.library.detail(result["history_id"])["text"]
    assert transcript == TEXT and syllable_errors(TEXT, transcript)[0] == 0
    assert syllable_errors(TEXT, transcript.replace("mãi", "mái"))[0] > 0
    for aid in result["comparison"]["assets"]:
        assert client.get(f"/v1/effects/{result['history_id']}/listen/{aid}").is_success
    engine.assert_called_once()
