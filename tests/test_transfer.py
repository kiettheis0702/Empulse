import importlib.util
import json
import zipfile
from pathlib import Path

import pytest

spec = importlib.util.spec_from_file_location("transfer", Path(__file__).parent.parent / "setup/transfer.py")
transfer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(transfer)


@pytest.fixture
def machine(tmp_path, monkeypatch):
    setup = tmp_path / "repo/setup"
    (setup / "voices/a").mkdir(parents=True)
    (setup / "memory").mkdir()
    (setup / "voices/a/profile.json").write_text(
        json.dumps({"reference_wav": r"D:\AI\VoiceStudio\voices\a\r.wav", "note": "D:\\khác"}), encoding="utf-8")
    (setup / "memory/MEMORY.md").write_text("cũ", encoding="utf-8")
    (setup / "CLAUDE.global.md").write_text("quy tắc", encoding="utf-8")
    home = tmp_path / "home"
    monkeypatch.setattr(transfer, "ROOT", tmp_path / "repo")
    monkeypatch.setattr(transfer, "SETUP", setup)
    monkeypatch.setattr(transfer, "VOICE_ROOT", tmp_path / "vs")
    monkeypatch.setattr(transfer, "memory_dir", lambda: home / "memory")
    monkeypatch.setattr(transfer.Path, "home", lambda: home)
    return tmp_path


def test_memory_folder_matches_claude_code_naming():
    got = transfer.memory_dir(r"C:\Users\ADMIN\Documents\ChatGPT\gen-video", Path("h"))
    assert got.parts[-2] == "C--Users-ADMIN-Documents-ChatGPT-gen-video"


def test_restore_points_profiles_at_the_new_root_and_keeps_existing_files(machine):
    (machine / "home/memory").mkdir(parents=True)
    (machine / "home/memory/MEMORY.md").write_text("mới", encoding="utf-8")
    transfer.restore(None)
    profile = json.loads((machine / "vs/voices/a/profile.json").read_text(encoding="utf-8"))
    assert profile == {"reference_wav": str(machine / "vs/voices/a/r.wav"), "note": "D:\\khác"}
    assert (machine / "home/memory/MEMORY.md").read_text(encoding="utf-8") == "mới"
    assert (machine / "home/.claude/CLAUDE.md").read_text(encoding="utf-8") == "quy tắc"


def test_restore_rejects_a_pack_that_escapes_its_folder(machine):
    pack = machine / "p.zip"
    with zipfile.ZipFile(pack, "w") as z:
        z.writestr("repo/../../x.txt", "x")
    with pytest.raises(SystemExit):
        transfer.restore(pack)
    assert not (machine.parent / "x.txt").exists()


@pytest.mark.parametrize("rights, ok", [
    ({"license": "Apache-2.0 (VieNeu v3 Turbo)", "commercial_ok": True, "internal_only": False}, True),
    ({"license": "Apache-2.0 (VieNeu v3 Turbo)", "commercial_ok": False, "internal_only": True}, False),
    ({"license": "consent", "commercial_ok": True, "internal_only": False}, False),
])
def test_only_openly_licensed_voices_go_to_git(tmp_path, rights, ok):
    (tmp_path / "card.json").write_text(json.dumps({"rights": rights}), encoding="utf-8")
    assert transfer.cleared_for_git(tmp_path) is ok
