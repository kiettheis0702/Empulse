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
