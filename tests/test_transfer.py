"""Exercise migration in temporary homes only. Never read or write the live voice bank."""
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
    home = tmp_path / "home"
    monkeypatch.setattr(transfer, "ROOT", tmp_path / "repo")
    monkeypatch.setattr(transfer, "VOICE_ROOT", tmp_path / "vs")
    monkeypatch.setattr(transfer, "memory_dir", lambda: home / "memory")
    monkeypatch.setattr(transfer.Path, "home", lambda: home)
    return tmp_path


def put(path, text="original"):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_memory_folder_matches_claude_code_naming():
    got = transfer.memory_dir(r"C:\Users\Editor\Documents\gen-video", Path("h"))
    assert got.parts[-2] == "C--Users-Editor-Documents-gen-video"


def test_new_install_ignores_stale_checkout_data(machine):
    put(machine / "repo/setup/memory/MEMORY.md")
    put(machine / "repo/setup/CLAUDE.global.md")
    put(machine / "repo/setup/voices/a/profile.json", "{}")
    transfer.restore(None)
    assert not (machine / "home").exists()
    assert not (machine / "vs").exists()
    with pytest.raises(SystemExit, match="--pack"):
        transfer.restore(None, assistant_settings=True)


@pytest.mark.parametrize("snapshot", [True, False])
def test_private_pack_round_trip_and_explicit_settings(machine, monkeypatch, snapshot):
    src = machine / "vs"
    for folder in ("vieneu-hai-dang", "private"):
        voice = src / "voices" / folder
        put(voice / "profile.json", json.dumps({"reference_wav": str(voice / "ref.wav"), "label": "giữ"}))
        put(voice / "ref.wav")
    put(machine / "home/memory/MEMORY.md")
    put(machine / "home/memory/feedback.md")
    put(machine / "home/.claude/CLAUDE.md")
    put(machine / "home/.codex/AGENTS.md")
    put(machine / "home/.codex/auth.json", "must not ship")
    put(machine / "repo/projects/example/voice/mix.wav")
    put(machine / "repo/work/safezone/frame.jpg")
    archive = machine / "private.zip"
    transfer.pack(archive, profiles_only=snapshot)
    assert not (machine / "repo/setup").exists()
    with zipfile.ZipFile(archive) as z:
        assert "codex/auth.json" not in z.namelist()

    target = machine / "new"
    monkeypatch.setattr(transfer, "ROOT", target / "repo")
    monkeypatch.setattr(transfer, "VOICE_ROOT", target / "vs")
    monkeypatch.setattr(transfer.Path, "home", lambda: target / "home")
    monkeypatch.setattr(transfer, "memory_dir", lambda: target / "home/memory")
    transfer.restore(archive)
    assert not (target / "home").exists()
    assert (target / "repo/projects/example/voice/mix.wav").exists() is not snapshot
    assert (target / "repo/work/safezone/frame.jpg").exists() is not snapshot
    for slug in ("vieneu-hai-dang", "private"):
        dest = target / "vs/voices" / slug
        assert (dest / "ref.wav").exists()
        assert json.loads((dest / "profile.json").read_text(encoding="utf-8")) == {
            "reference_wav": str(dest / "ref.wav"), "label": "giữ"}

    put(target / "home/memory/MEMORY.md", "new")
    put(target / "home/.codex/AGENTS.md", "keep")
    put(target / "vs/voices/private/ref.wav", "keep")
    transfer.restore(archive, assistant_settings=True)
    assert (target / "home/memory/MEMORY.md").read_text() == "new"
    assert (target / "home/memory/feedback.md").read_text() == "original"
    assert (target / "home/.claude/CLAUDE.md").read_text() == "original"
    assert (target / "home/.codex/AGENTS.md").read_text() == "keep"
    assert (target / "vs/voices/private/ref.wav").read_text() == "keep"


def test_legacy_pack_still_works_and_rebases_paths(machine):
    archive = machine / "old.zip"
    with zipfile.ZipFile(archive, "w") as z:
        z.writestr("voices/a/profile.json", json.dumps({"wav": r"D:\AI\VoiceStudio\voices\a\r.wav"}))
        z.writestr("codex/AGENTS.md", "old")
        z.writestr("outputs/train/model.bin", b"abc")
    transfer.restore(archive)
    assert json.loads((machine / "vs/voices/a/profile.json").read_text())["wav"] == str(machine / "vs/voices/a/r.wav")
    assert not (machine / "home").exists()
    assert (machine / "vs/outputs/train/model.bin").read_bytes() == b"abc"


@pytest.mark.parametrize("name", [
    "repo/../../x.txt", "repo/.git/config", "repo/README.md", "repo/projects/a/voice/../script.py",
    "voices/../../x.txt", r"voices/a\..\x", "outputs/C:/x", "claude-memory/../../x.md",
])
def test_restore_rejects_invalid_destinations_before_writing(machine, name):
    archive = machine / "p.zip"
    with zipfile.ZipFile(archive, "w") as z:
        z.writestr("voices/a/first.wav", "ok")
        z.writestr(name, "x")
    with pytest.raises(SystemExit):
        transfer.restore(archive, assistant_settings=True)
    assert not (machine / "vs").exists()


def test_failed_pack_preserves_previous_backup(machine):
    out = machine / "backup.zip"
    put(out, "previous")
    with pytest.raises(SystemExit):
        transfer.pack(out)
    assert out.read_text() == "previous"
