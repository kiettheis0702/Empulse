import json

import pytest

from vidgen.voice_card import VoiceCard, alias_index, load_card, save_card, tuning_fingerprint

def test_load_card_missing_or_corrupt_returns_default(tmp_path):
    assert load_card(tmp_path, "x").status == "draft"
    (tmp_path / "y").mkdir(); (tmp_path / "y" / "card.json").write_text("{bad", encoding="utf-8")
    with pytest.warns(UserWarning):
        c = load_card(tmp_path, "y")
    assert c.tuning.engine == "voxcpm2" and c.tuning.pause_scale_studio is None and c.tuning.room_tone is True

def test_card_roundtrip_utf8_and_unknown_keys(tmp_path):
    c = VoiceCard(voice_id="vbee-quoc-huy-pro", aliases=["Quốc Huy Pro"])
    c.tuning.pause_scale_studio = 0.35
    p = save_card(tmp_path, c)
    raw = json.loads(p.read_text(encoding="utf-8")); raw["future_key"] = 1
    p.write_text(json.dumps(raw, ensure_ascii=False), encoding="utf-8")
    assert "Quốc Huy Pro" in p.read_text(encoding="utf-8")
    assert load_card(tmp_path, "vbee-quoc-huy-pro").tuning.pause_scale_studio == 0.35

def test_tuning_fingerprint_changes_only_with_tuning():
    a = VoiceCard(voice_id="v"); b = VoiceCard(voice_id="v", known_issues=["thủng → thùng"])
    assert tuning_fingerprint(a) == tuning_fingerprint(b)
    b.tuning.steps = 28
    assert tuning_fingerprint(a) != tuning_fingerprint(b)

def test_alias_index_skips_retired(tmp_path):
    save_card(tmp_path, VoiceCard(voice_id="a", aliases=["Hải Đăng"]))
    save_card(tmp_path, VoiceCard(voice_id="b", aliases=["Bình"], status="retired"))
    assert alias_index(tmp_path) == {"hai-dang": "a"}


@pytest.mark.parametrize("bad", [{"engine": "broken"}, {"steps": -2}, {"room_tone": "false"}])
def test_invalid_tuning_fails_closed(tmp_path, bad):
    p = save_card(tmp_path, VoiceCard("a"))
    p.write_text(json.dumps({"voice_id": "a", "tuning": bad}))
    with pytest.warns(UserWarning):
        assert load_card(tmp_path, "a").tuning == VoiceCard("a").tuning


def test_ambiguous_alias_is_not_silently_assigned(tmp_path):
    for voice_id in ["a", "b"]:
        save_card(tmp_path, VoiceCard(voice_id, aliases=["Đức"]))
    with pytest.warns(UserWarning):
        assert "duc" not in alias_index(tmp_path)


from vidgen.studio_voices import default_pause_scale, shortcut_engine, studio_shortcut

def test_alias_resolution_precedence(tmp_path):
    for vid, alias in [("vieneu-adam-bua", "Adam bựa"), ("vieneu-adam", "Adam")]:
        save_card(tmp_path, VoiceCard(voice_id=vid, aliases=[alias]))
    assert studio_shortcut("Adam bựa", tmp_path) == "vieneu-adam-bua"
    assert studio_shortcut("adam", tmp_path) == "vieneu-adam"
    (tmp_path / "adam").mkdir(); (tmp_path / "adam" / "profile.json").write_text("{}", encoding="utf-8")
    assert studio_shortcut("Adam", tmp_path) is None          # local profile dir wins

def test_no_card_keeps_todays_defaults(tmp_path):
    assert shortcut_engine(None, tmp_path) == "voxcpm2"
    assert default_pause_scale("ngoc-huyen-2-0", "voxcpm2", "studio", tmp_path) == 1.0

def test_pause_scale_only_for_studio_and_matching_engine(tmp_path):
    c = VoiceCard(voice_id="vbee-quoc-huy-pro"); c.tuning.pause_scale_studio = 0.35
    save_card(tmp_path, c)
    assert default_pause_scale("vbee-quoc-huy-pro", "voxcpm2", "studio", tmp_path) == 0.35
    assert default_pause_scale("vbee-quoc-huy-pro", "voxcpm2", "tiktok-viral", tmp_path) == 1.0
    assert default_pause_scale("vbee-quoc-huy-pro", "vieneu", "studio", tmp_path) == 1.0

def test_card_bench_update_keeps_take_cache(tmp_path, monkeypatch):
    from voice_studio.tests.test_clone_quality import _profile
    from voice_studio.pipeline import profile_cache_fingerprint
    monkeypatch.setattr("voice_studio.enroll.VOICES_DIR", tmp_path)
    p = _profile(tmp_path, voice_id="a")
    p.save()
    old = profile_cache_fingerprint(p)
    save_card(tmp_path, VoiceCard("a", bench={"score": 12}))
    assert old == profile_cache_fingerprint(p)


def test_card_settings_reach_cli(tmp_path, monkeypatch):
    from voice_studio import cli
    from voice_studio.tests.test_clone_quality import _fake_speak_result
    c = VoiceCard("custom")
    c.tuning.steps, c.tuning.cfg_scale, c.tuning.candidates = 28, 1.6, 3
    save_card(tmp_path, c)
    monkeypatch.setattr(cli, "VOICES_DIR", tmp_path)
    seen = []
    def synth(self, *, voice, config, **kwargs):
        seen.append((config.inference_timesteps, config.cfg_scale, config.candidates_per_chunk))
        return _fake_speak_result(tmp_path, config, voice)
    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize", synth)
    for args in [[], ["--steps", "16", "--candidates", "1"]]:
        cli.main(["speak", "--voice", "custom", "--text", "Thử."] + args)
    assert seen == [(28, 1.6, 3), (16, 1.6, 1)]
