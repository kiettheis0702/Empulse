import json

import pytest

from voicecard.card import load_card, save_card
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


def test_held_out_paths_reads_extra_and_folder(tmp_path):
    from types import SimpleNamespace
    (tmp_path / "held_out").mkdir()
    paths = [tmp_path / "one.wav", tmp_path / "held_out" / "two.wav"]
    for p in paths:
        p.touch()
    assert bank.held_out_paths(SimpleNamespace(dir=tmp_path, extra={"held_out": "one.wav"})) == paths


def test_make_held_out_rejects_overlap_with_prompt(tmp_path, monkeypatch):
    import numpy as np
    import soundfile as sf
    monkeypatch.setattr(bank, "VOICES_DIR", tmp_path)
    profile(tmp_path, "a", prompt_bank={"calm": {"start": 4, "end": 10}})
    source = tmp_path / "source.wav"
    sf.write(source, np.ones(20*16000), 16000)
    with pytest.raises(ValueError, match="trùng"):
        bank.make_held_out("a", source, 3, 11, force=True)
    assert bank.make_held_out("a", source, 11, 18).exists()


def test_installer_catalog_only_fills_missing_presets(tmp_path, monkeypatch):
    from voice_studio import bank_cli
    import argparse
    import numpy as np

    parser = argparse.ArgumentParser()
    bank_cli.register(parser.add_subparsers(dest="cmd"))
    args = parser.parse_args(["bank", "import-presets", "--starter"])
    catalog = [name for region in bank.STARTER_PRESETS.values() for name in region]
    assert len(set(catalog)) == len(catalog) == 23
    assert not {"Phạm Tuyên", "Ngọc Huyền"}.intersection(catalog)
    assert "Trúc Ly" in bank.STARTER_PRESETS["Bắc"]
    assert "Thùy Dung" in bank.STARTER_PRESETS["Nam"]
    from voice_studio.enroll import slugify_voice_id
    monkeypatch.setattr(bank, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(bank, "SOURCES_DIR", tmp_path / "sources")
    for name in catalog:
        if name != "Hải Đăng":
            profile(tmp_path, "vieneu-" + slugify_voice_id(name), vieneu_preset=name)
    calls = []

    def audio(names, passage):
        for name in names:
            calls.append(name)
            yield name, np.ones(13 * 48000), 48000, "male"

    def enroll(path, **kw):
        profile(tmp_path, kw["voice_id"], **kw["extra"])

    monkeypatch.setattr(bank, "_native_audio", audio)
    monkeypatch.setattr(bank, "_enroll", enroll)
    assert bank_cli.run(args, tmp_path) == 0
    assert bank_cli.run(args, tmp_path) == 0
    assert calls == ["Hải Đăng", "Hải Đăng"]  # enrollment and held-out reference
    assert load_card(tmp_path, "vieneu-hai-dang").status == "draft"


def test_import_sets_native_engine_and_rights(tmp_path, monkeypatch):
    import numpy as np
    monkeypatch.setattr(bank, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(bank, "SOURCES_DIR", tmp_path / "sources")
    monkeypatch.setattr(bank, "_native_audio", lambda names, passage: (
        (name, np.ones(13*48000), 48000, "male") for name in names))
    def enroll(path, **kw):
        profile(tmp_path, kw["voice_id"], **kw["extra"])
    monkeypatch.setattr(bank, "_enroll", enroll)
    ids = bank.import_vieneu_presets(["Adam", "Ngọc Huyền", "Phạm Tuyên"], passage="Đọc.", internal_only=set())
    assert ids == ["vieneu-adam", "vieneu-ngoc-huyen", "vieneu-pham-tuyen"]
    card = load_card(tmp_path, ids[0])
    assert card.tuning.engine == "vieneu" and card.rights.commercial_ok
    assert all(load_card(tmp_path, v).rights.internal_only for v in ids[1:])
    assert not bank.import_vieneu_presets(["Adam"], passage="Đọc.", internal_only=set())


@pytest.fixture
def client(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient
    from voice_studio import server
    profile(tmp_path, "v")
    profile(tmp_path, "old-voice", 5, source_type="vieneu_v1_sample")
    bank.migrate_cards(tmp_path)
    monkeypatch.setattr(server, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(server, "OUTPUTS_DIR", tmp_path / "out", raising=False)
    out = tmp_path / "out/certify/v/pack"
    out.mkdir(parents=True)
    (out / "key.json").write_text('{"A":{"role":"winner","nat_mean":3.7,"config":{"steps":16}}}')
    (out / "01-A.wav").write_bytes(b"ok")
    return TestClient(server.app)


def test_verdict_endpoint_updates_card(client, tmp_path):
    result = client.post("/bank/v/verdict", json=dict(verdict="dat", picked="A", note="rõ"))
    assert result.status_code == 200
    card = load_card(tmp_path, "v")
    assert card.status == "certified" and card.human[-1]["choice"]["config"]["steps"] == 16
    assert client.post("/bank/v/verdict", json=dict(verdict="dat", picked="B")).status_code == 400
    assert client.post("/bank/missing/verdict", json=dict(verdict="loai")).status_code == 404


def test_pack_route_blocks_path_traversal(client):
    assert client.get("/bank/v/pack/01-A.wav").content == b"ok"
    for name in ["..%5Ckey.json", "key.json", "%2E%2E%2Fprofile.json", "D:%5Ctest.wav"]:
        assert client.get("/bank/v/pack/" + name).status_code in (400, 403, 404)


def test_bank_page_lists_only_non_retired_by_default(client):
    page = client.get("/bank")
    assert page.status_code == 200 and "old-voice" not in page.text
    assert "old-voice" in client.get("/bank?retired=true").text


def test_bank_calibration_threshold(tmp_path):
    profile(tmp_path, "v")
    bank.migrate_cards(tmp_path)
    for i in range(20):
        bank.record_verdict(tmp_path, "v", "can-sua", picked="A", choice={"role": "winner" if i%2 else "runner_up", "nat_mean": 4 if i%2 else 2},
                            options={"A": 4 if i%2 else 2, "B": 2 if i%2 else 4})
    stats = bank.bank_calibration(tmp_path)
    assert stats["winner_rate"] == .5 and abs(stats["spearman"]) < .01


def test_lint_flags_known_issue_word(tmp_path, monkeypatch):
    monkeypatch.setattr(bank, "VOICES_DIR", tmp_path)
    profile(tmp_path, "v")
    bank.migrate_cards(tmp_path)
    c = load_card(tmp_path, "v")
    c.known_issues = ["thủng → thùng"]
    c.rights.internal_only = True
    save_card(tmp_path, c)
    warnings = bank.lint_script("v", "Túi bị thủng, x² và board.")
    assert all(any(term in w for w in warnings) for term in ("thủng", "nội bộ", "board", "²"))
    (tmp_path / "v/lexicon.json").write_text('{"thủng":"thủng"}', encoding="utf-8")
    assert not any("thủng" in w for w in bank.lint_script("v", "Túi bị thủng."))
    assert bank.lint_script("v", "54 km/h lúc 7h30") == bank.lint_script("v", "Xin chào.")


def test_dataset_slug_tiktok_is_not_a_tiktok_source(tmp_path):
    vid = "hf-adam-tiktok-vn"
    profile(tmp_path, vid, repo_url="https://huggingface.co/datasets/Phitran21/Vietnamese-Adam-TTS-50h")
    p = tmp_path / vid / "profile.json"
    d = json.loads(p.read_text())
    d["source_file"] = "sources/hf_open_vi/hf-adam-tiktok-vn.wav"
    p.write_text(json.dumps(d))
    bank.migrate_cards(tmp_path)
    assert load_card(tmp_path, vid).rights.license == "CC-BY-4.0"


def test_stale_pack_cannot_change_card(client, tmp_path):
    card = load_card(tmp_path, "v")
    card.bench = {"pack_id": "ab12"}
    save_card(tmp_path, card)
    response = client.post("/bank/v/verdict", json=dict(verdict="dat", picked="A", pack_id="aa11"))
    assert response.status_code == 409
    assert not load_card(tmp_path, "v").human


def test_gpu_lock_serializes_processes_but_not_audit(tmp_path, monkeypatch):
    from filelock import FileLock, Timeout
    import voice_studio.config as config
    monkeypatch.setattr(config, "TEMP_DIR", tmp_path)
    with config.studio_gpu_lock():
        with pytest.raises(Timeout):
            FileLock(str(tmp_path / "synthesis.lock"), timeout=0).acquire()


def test_bank_migration_keeps_demo_source_url(tmp_path):
    profile(tmp_path, "vbee-a", source_type="vbee_official_demo", official_demo_url="https://example.test/source")
    bank.migrate_cards(tmp_path)
    assert load_card(tmp_path, "vbee-a").rights.source_url == "https://example.test/source"
