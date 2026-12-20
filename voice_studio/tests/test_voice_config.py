"""Offline contracts for the documented legacy mode and the card-driven UI."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from vidgen import tts
from vidgen.studio_voices import default_pause_scale, settings, shortcut_engine, studio_shortcut
from vidgen.voice_card import Tuning, VoiceCard, save_card
from voice_studio.engines.base import SynthesisConfig
from voice_studio.voice_config import build_synthesis_config, resolve_voice


@pytest.mark.parametrize("alias,vid,native,pause", [
    ("Adam bựa", "vieneu-adam-bua", "vieneu", 0.45),
    ("Hải Đăng", "vieneu-hai-dang", "vieneu", 0.45),
    ("Quốc Huy Pro", "vbee-quoc-huy-pro", "voxcpm2", 0.35),
    ("Thanh Long Beta", "vbee-thanh-long-beta", "voxcpm2", 0.45),
    (None, "my-mic", "voxcpm2", 1.0),
])
@pytest.mark.parametrize("explicit", [False, True])
def test_legacy_matrix(named_cards, tmp_path, alias, vid, native, pause, explicit):
    for name in (vid, alias) if alias else (vid,):
        shortcut = studio_shortcut(name, tmp_path)
        override = ("voxcpm2" if native == "vieneu" else "vieneu") if explicit else None
        # The incoming branch applied the native engine even to full IDs.
        # Only those VieNeu IDs diverge from the documented auto contract.
        before = override or shortcut_engine(shortcut or name, tmp_path)
        engine = override or shortcut_engine(shortcut, tmp_path)
        assert (before != engine) == (not explicit and name == vid and native == "vieneu")
        old = settings(vid, engine, tmp_path)
        expected = SynthesisConfig(
            engine=engine, cfg_scale=old.cfg_scale, inference_timesteps=old.steps,
            temperature=old.temperature, top_k=old.top_k, prompt_style=old.prompt_style,
            pause_scale=0.0 if explicit else default_pause_scale(vid, engine, "studio", tmp_path),
            candidates_per_chunk=1 if explicit else old.candidates, enable_asr_rerank=not explicit,
            tempo=1.08 if explicit else 1.0,
        )
        overrides = (dict(engine=override, pause_scale=0, candidates_per_chunk=1,
                          enable_asr_rerank=False, tempo=1.08, base_tempo_dub=1.08) if explicit else {})
        result = resolve_voice(name, voices_dir=tmp_path, overrides=overrides)
        assert result.voice_id == vid
        assert build_synthesis_config(result) == expected
        assert result.base_tempo_dub == (1.08 if explicit else 1.0 if name == alias else 1.15)
        assert result.dub_preset == ("studio" if name == alias else "tiktok-viral")
        assert all(result.source[k] == "override" for k in overrides)
        card = resolve_voice(name, voices_dir=tmp_path, selection="card")
        assert (card.voice_id, card.engine, card.pause_scale) == (vid, native, pause)
        assert card.source["engine"] == ("card" if alias else "default")


def test_invalid_card_uses_default_sources(tmp_path):
    (tmp_path / "v").mkdir()
    (tmp_path / "v/card.json").write_text("{bad")
    (tmp_path / "v/profile.json").write_text("{}")
    with pytest.warns(UserWarning, match="Thẻ giọng"):
        result = resolve_voice("v", voices_dir=tmp_path, selection="card")
    assert build_synthesis_config(result) == SynthesisConfig()
    assert set(result.source.values()) == {"default"}


@pytest.mark.parametrize("engine", [None, "vieneu"])
def test_full_id_through_cli_and_synthesis_apis(named_cards, tmp_path, monkeypatch, engine):
    from voice_studio import cli, config, server
    from voice_studio.tests.test_clone_quality import _fake_speak_result

    vid = "vieneu-hai-dang"
    seen = []

    def capture(self, *args, voice, config, **kwargs):
        seen.append((voice, config))
        return _fake_speak_result(tmp_path, config, voice)

    monkeypatch.setattr(config, "TEMP_DIR", tmp_path)
    monkeypatch.setattr(cli, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(server, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize", capture)
    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize_project", capture)
    flags = ["--engine", engine] if engine else []
    cli.main(["speak", "--voice", vid, "--text", "Thử.", *flags])
    cli.main(["project", "p.json", "--voice", vid, *flags])
    server.studio_synthesize(server.StudioSynthesizeRequest(
        voice=vid, text="Thử.", **({"engine": engine} if engine else {})))
    server.openai_compatible_speech(server.OpenAISpeechRequest(
        voice=vid, input="Thử.", **({"model": engine} if engine else {})))
    expected = dict(engine=engine or "voxcpm2", pause_scale=0.45 if engine else 1.0)
    assert seen[:3] == [(vid, SynthesisConfig(**expected))] * 3
    assert seen[3] == (vid, SynthesisConfig(**expected, candidates_per_chunk=1, enable_asr_rerank=False))


def test_tuning_is_engine_and_preset_specific(tmp_path, monkeypatch):
    root = tmp_path / "voices"
    save_card(root, VoiceCard("v", aliases=["Tên"], tuning=Tuning(
        engine="vieneu", temperature=0.6, candidates=3, top_k=12, steps=30,
        prompt_style="calm", cfg_scale=1.2, pause_scale_studio=0.4,
    )))
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    assert tts._studio_target("v", "studio", None) == ("voxcpm2", "v")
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


def test_card_and_legacy_config(client):
    url = "/v1/voices/vieneu-hai-dang/config"
    card = client.get(url).json()
    assert card["engine"] == "vieneu" and card["pause_scale"] == 0.45
    assert card["legacy_id_engine"] == "voxcpm2"
    assert card["source"]["engine"] == card["source"]["pause_scale"] == "card"
    auto = client.get(url, params={"selection": "auto"}).json()
    assert auto["engine"] == "voxcpm2" and auto["pause_scale"] == 1.0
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
