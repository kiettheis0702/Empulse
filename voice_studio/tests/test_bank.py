import json

import pytest

from vidgen.voice_card import load_card, save_card
from voice_studio import bank


def profile(root, vid, seconds=10, **extra):
    folder = root / vid
    folder.mkdir(exist_ok=True)
    (folder / "profile.json").write_text(json.dumps(dict(
        voice_id=vid, reference_duration_sec=seconds, extra=extra
    )), encoding="utf-8")


def test_migrate_cards_seeds_tuned_voices(tmp_path):
    profile(tmp_path, "vbee-quoc-huy-pro")
    profile(tmp_path, "vieneu-hai-dang", vieneu_preset="Hải Đăng")
    assert len(bank.migrate_cards(tmp_path)) == 2
    assert load_card(tmp_path, "vbee-quoc-huy-pro").tuning.pause_scale_studio == 0.35
    card = load_card(tmp_path, "vieneu-hai-dang")
    assert (card.tuning.engine, card.tuning.room_tone, card.status) == ("vieneu", False, "tested")


def test_migrate_keeps_existing_card_without_overwrite(tmp_path):
    profile(tmp_path, "a")
    bank.migrate_cards(tmp_path)
    card = load_card(tmp_path, "a")
    card.known_issues.append("năm")
    save_card(tmp_path, card)
    assert bank.migrate_cards(tmp_path) == []
    assert load_card(tmp_path, "a").known_issues == ["năm"]


def test_short_v1_sample_is_retired(tmp_path):
    profile(tmp_path, "a", 4, source_type="vieneu_v1_sample")
    bank.migrate_cards(tmp_path)
    assert load_card(tmp_path, "a").status == "retired"


@pytest.mark.parametrize("name,ok", [("Phạm Tuyên", False), ("Ngọc Huyền", False), ("Adam", True)])
def test_rights_vieneu_v3_commercial_except_named_presets(tmp_path, name, ok):
    profile(tmp_path, "a", source_type="vieneu_v3_preset", vieneu_preset=name)
    bank.migrate_cards(tmp_path)
    r = load_card(tmp_path, "a").rights
    assert r.commercial_ok is ok and r.internal_only is not ok


def test_vbee_demo_internal_only(tmp_path):
    profile(tmp_path, "vbee-a", source_type="vbee_official_demo", rights_confirmed=True)
    bank.migrate_cards(tmp_path)
    assert load_card(tmp_path, "vbee-a").rights.internal_only


def test_record_verdict_status_transitions(tmp_path):
    profile(tmp_path, "a")
    bank.migrate_cards(tmp_path)
    for verdict, status in [("dat", "certified"), ("can-sua", "tested"), ("loai", "retired")]:
        c = bank.record_verdict(tmp_path, "a", verdict, "chú ý")
        assert c.status == status
    assert len(load_card(tmp_path, "a").human) == 3


def test_audit_flags_short_reference_and_missing_held_out(tmp_path):
    profile(tmp_path, "a", 5)
    bank.migrate_cards(tmp_path)
    row, = bank.audit_bank(tmp_path)
    assert {"short_reference", "missing_held_out"} <= set(row["problems"])
