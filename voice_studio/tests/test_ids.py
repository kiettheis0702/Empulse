from pathlib import Path

import pytest

from voice_studio.ids import asset_id, history_id, rel_posix


def test_ids_are_stable_and_case_insensitive(tmp_path: Path):
    out = tmp_path / "outputs"
    m = out / "Job-A" / "manifest.json"
    m.parent.mkdir(parents=True)
    m.write_text("{}", encoding="utf-8")
    assert history_id(m, out) == history_id(out / "job-a" / "manifest.json", out)
    assert history_id(m, out).startswith("h_") and len(history_id(m, out)) == 18
    assert rel_posix(m, out) == "job-a/manifest.json"


def test_asset_id_depends_on_root_key_and_rejects_outside(tmp_path: Path):
    f = tmp_path / "voices" / "x" / "prompt_48k.wav"
    f.parent.mkdir(parents=True)
    f.write_bytes(b"")
    assert asset_id(f, tmp_path, "data") != asset_id(f, tmp_path, "repo")
    with pytest.raises(ValueError):
        asset_id(tmp_path.parent / "elsewhere.wav", tmp_path)
    with pytest.raises(ValueError):
        asset_id(f, tmp_path, "nope")
