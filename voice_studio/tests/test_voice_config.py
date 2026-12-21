"""Offline contracts for card-driven synthesis across Studio and vidgen."""
from __future__ import annotations

import json
import os
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from vidgen import tts
from vidgen.voice_card import Tuning, VoiceCard, load_card, save_card
from voice_studio.engines.base import SynthesisConfig
from voice_studio.voice_config import DUB_TEMPO, build_synthesis_config, resolve_voice


VOICES = [
    ("Adam bựa", "vieneu-adam-bua", "vieneu", 0.45),
    ("Hải Đăng", "vieneu-hai-dang", "vieneu", 0.45),
    ("Quốc Huy Pro", "vbee-quoc-huy-pro", "voxcpm2", 0.35),
    ("Thanh Long Beta", "vbee-thanh-long-beta", "voxcpm2", 0.45),
    (None, "my-mic", "voxcpm2", 1.0),
]


@pytest.mark.parametrize("alias,vid,native,pause", VOICES)
@pytest.mark.parametrize("explicit", [False, True])
def test_card_matrix(named_cards, tmp_path, monkeypatch, alias, vid, native, pause, explicit):
    from voice_studio import cli, dubbing, pipeline, server, ui
    from voice_studio.runtime import job_config
    from voice_studio.tests.test_clone_quality import _fake_speak_result, _profile

    for module in (cli, dubbing, server, ui, job_config):
        monkeypatch.setattr(module, "VOICES_DIR", tmp_path)
    # vidgen normally looks for cards under ROOT/voices.
    monkeypatch.setattr(tts, "_studio_root", lambda: tmp_path)
    for card in tmp_path.glob("*/card.json"):
        save_card(tmp_path / "voices", load_card(tmp_path, card.parent.name))
    seen = {}

    def capture(self, *args, voice, config, **kwargs):
        seen[route] = (voice, config)
        return _fake_speak_result(tmp_path, config, voice)

    class Captured(Exception):
        pass

    def dub_config(resolved, **kwargs):
        seen["dub"] = (resolved.voice_id, build_synthesis_config(resolved, **kwargs))
        raise Captured

    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize", capture)
    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize_project", capture)
    monkeypatch.setattr(dubbing, "_probe_media_duration", lambda _: 4.0)
    monkeypatch.setattr(pipeline, "resolve_or_enroll_voice", lambda v: _profile(voice_id=v))
    monkeypatch.setattr(dubbing, "build_synthesis_config", dub_config)
    (tmp_path / "source.mp4").touch()
    spec = tmp_path / "dub.json"
    project = tmp_path / "project.json"
    project.write_text("{}")
    engine = ("voxcpm2" if native == "vieneu" else "vieneu") if explicit else None
    overrides = {"engine": engine} if explicit else {}
    flags = ["--engine", engine] if explicit else []
    for name in (vid, alias) if alias else (vid,):
        route = "speak"
        cli.main(["speak", "--voice", name, "--text", "Thử.", *flags])
        route = "project"
        cli.main(["project", str(project), "--voice", name, *flags])
        route = "studio"
        server.studio_synthesize(server.StudioSynthesizeRequest(voice=name, text="Thử.", **overrides))
        route = "speech"
        server.openai_compatible_speech(server.OpenAISpeechRequest(
            voice=name, input="Thử.", **({"model": engine} if explicit else {})))
        selected, scale, count = ui._voice_defaults(name, engine=engine)
        seen["gradio"] = (vid, ui._ui_config(name, selected, "studio", count, scale))
        seen["jobs"] = job_config.build_job_config(name, overrides)[:2]
        vg = tts._studio_config(name, "studio", engine)
        seen["vidgen"] = (vg.voice_id, vg)
        spec.write_text(json.dumps(dict(voice=name, video="source.mp4", job_dir="job",
                                        cues=[dict(id="c", start=0, end=3, text="Thử.")], **overrides)))
        with pytest.raises(Captured):
            cli.main(["dub", str(spec), *flags])
        actual = {k: (v, c.engine, c.pause_scale, c.style_preset, c.tempo) for k, (v, c) in seen.items()}
        expected = (vid, engine or native, 1.0 if explicit else pause, "studio", 1.0)
        # Timed dubs keep their TikTok speed by default; ID and nickname still get the same config.
        dub = (*expected[:4], DUB_TEMPO)
        assert actual == {**dict.fromkeys(("speak", "project", "studio", "speech", "gradio", "jobs", "vidgen"), expected),
                          "dub": dub}
        assert seen["speech"][1].candidates_per_chunk == 1
        assert not seen["speech"][1].enable_asr_rerank
        seen.clear()


@pytest.mark.integration
def test_installed_cards():
    root = Path(os.environ["VOICE_STUDIO_ROOT"]) / "voices"
    for alias, vid, engine, pause in VOICES[:-1]:
        for name in (alias, vid):
            cfg = tts._studio_config(name, "studio", None)
            assert cfg == resolve_voice(name, voices_dir=root, selection="card")
            assert (cfg.voice_id, cfg.engine, cfg.pause_scale, cfg.dub_preset, cfg.base_tempo_dub) == (
                vid, engine, pause, "tiktok-viral", DUB_TEMPO)


def test_project_engine_override(named_cards, tmp_path, monkeypatch):
    from voice_studio import cli, project_plan
    from voice_studio.runtime import job_config
    from voice_studio.tests.test_clone_quality import _fake_speak_result

    seen = []

    def capture(self, *args, voice, config, **kwargs):
        seen.append((voice, config.engine, config.style_preset, config.tempo))
        return _fake_speak_result(tmp_path, config, voice)

    monkeypatch.setattr(cli, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(job_config, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize_project", capture)
    vid = "vieneu-hai-dang"
    project = tmp_path / "project.json"
    doc = {"voice": {"provider": "studio", "name": vid, "engine": "voxcpm2", "style": "edu-clear", "rate": "+8%"}}
    project.write_text(json.dumps(doc))
    cli.main(["project", str(project)])
    cli.main(["project", str(project), "--voice", vid, "--engine", "vieneu", "--preset", "studio", "--tempo", "1"])
    assert seen == [(vid, "voxcpm2", "edu-clear", 1.08), (vid, "vieneu", "studio", 1.0)]
    assert project_plan.settings(doc, {}, None)[1].engine == "voxcpm2"


def test_invalid_card_uses_default_sources(tmp_path):
    (tmp_path / "v").mkdir()
    (tmp_path / "v/card.json").write_text("{bad")
    (tmp_path / "v/profile.json").write_text("{}")
    with pytest.warns(UserWarning, match="Thẻ giọng"):
        result = resolve_voice("v", voices_dir=tmp_path, selection="card")
    assert build_synthesis_config(result) == SynthesisConfig()
    assert set(result.source.values()) == {"default"}


def test_tuning_is_engine_and_preset_specific(tmp_path, monkeypatch):
    root = tmp_path / "voices"
    save_card(root, VoiceCard("v", aliases=["Tên"], tuning=Tuning(
        engine="vieneu", temperature=0.6, candidates=3, top_k=12, steps=30,
        prompt_style="calm", cfg_scale=1.2, pause_scale_studio=0.4,
    )))
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    assert tts._studio_target("v", "studio", None) == ("vieneu", "v")
    assert tts._studio_config("Tên", "studio", None).candidates_per_chunk == 3
    assert tts._studio_config("Tên", "studio", "voxcpm2").candidates_per_chunk == 2
    result = resolve_voice("Tên", voices_dir=root, overrides={"engine": "voxcpm2"})
    assert build_synthesis_config(result) == SynthesisConfig()
    result = resolve_voice("v", voices_dir=root, overrides={
        "engine": "vieneu", "style_preset": "edu-clear", "cfg_scale": 0.0,
    })
    assert result.pause_scale == 1.0
    assert result.source["cfg_scale"] == "override"
    assert result.source["temperature"] == "card"
    cfg = build_synthesis_config(result, bilingual_mode="unified_ref")
    assert (cfg.cfg_scale, cfg.inference_timesteps, cfg.temperature, cfg.top_k) == (0, 30, 0.6, 12)
    assert (cfg.prompt_style, cfg.bilingual_mode) == ("calm", "unified_ref")
    assert set(result.to_dict()) == set(result.source) | {"source"}
    manual = dict(tempo=1.08, base_tempo_dub=1.08, pause_scale=0, candidates_per_chunk=1, enable_asr_rerank=False)
    result = resolve_voice("Tên", voices_dir=root, overrides=manual)
    assert all(result.source[k] == "override" and getattr(result, k) == v for k, v in manual.items())


@pytest.fixture
def client(named_cards, tmp_path, monkeypatch):
    from voice_studio import server

    for vid in ("vieneu-hai-dang", "my-mic"):
        folder = tmp_path / vid
        folder.mkdir(exist_ok=True)
        (folder / "profile.json").write_text("{}")
    monkeypatch.setattr(server, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(server, "_pipeline", None)
    monkeypatch.setattr(server, "_gpu_job", lambda *_: pytest.fail("GPU job"))
    return TestClient(server.app)


def test_card_and_auto_config(client):
    url = "/v1/voices/vieneu-hai-dang/config"
    card = client.get(url).json()
    assert card["engine"] == "vieneu" and card["pause_scale"] == 0.45
    assert card["source"]["engine"] == card["source"]["pause_scale"] == "card"
    auto = client.get(url, params={"selection": "auto"}).json()
    named = client.get("/v1/voices/Hải Đăng/config").json()
    assert set(named["source"].values()) <= {"override", "card", "default"}
    assert named["source"]["voice_id"] == "card"
    assert card["legacy_id_engine"] == "vieneu"
    assert auto == card
    assert client.get("/v1/voices/my-mic/config").json()["source"]["engine"] == "default"
    assert client.get(url, params={"selection": "other"}).status_code == 422


def test_preview_uses_voice_lexicon_and_language_spans(client, tmp_path):
    (tmp_path / "vieneu-hai-dang/lexicon.json").write_text('{"XYZ":"mùa xuân"}', encoding="utf-8")
    response = client.post("/v1/text/preview", json={
        "voice": "Hải Đăng", "text": "Đây là XYZ.\n\n<en>Hello world!</en>\n\nMình cùng đọc <en>good morning</en>.",
    })
    body = response.json()
    chunks = body["chunks"]
    assert [c["index"] for c in chunks] == [0, 1, 2]
    assert [c["lang"] for c in chunks] == ["vi", "en", "mixed"]
    assert "XYZ" in chunks[0]["raw_text"]
    assert "mùa xuân" in body["normalized"].lower()
    assert body["normalized"] == " ".join(c["normalized_text"] for c in chunks)


@pytest.mark.parametrize("voice", ["unknown", "..\\my-mic", "D:\\sample.wav"])
def test_only_library_profiles_allowed(client, voice):
    for response in (
        client.get(f"/v1/voices/{voice}/config"),
        client.post("/v1/text/preview", json={"voice": voice, "text": "Xin chào."}),
    ):
        assert response.status_code == 404
        assert "Không tìm thấy giọng" in response.json()["detail"]
        assert voice not in response.text


def test_gradio_controls_and_manual_changes(named_cards, tmp_path, monkeypatch):
    monkeypatch.setenv("GRADIO_ANALYTICS_ENABLED", "False")
    from voice_studio import ui
    monkeypatch.setattr(ui, "VOICES_DIR", tmp_path)
    vid = "vieneu-hai-dang"
    assert ui._voice_defaults(vid) == ("vieneu", 0.45, 2)
    assert ui._voice_defaults(vid, "studio", "voxcpm2") == ("voxcpm2", 1.0, 2)
    cfg = ui._ui_config(vid, "voxcpm2", "studio", 3, 0.65, False)
    assert cfg == SynthesisConfig(candidates_per_chunk=3, pause_scale=0.65, enable_asr_rerank=False)
