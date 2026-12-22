"""Frozen narration inputs and readings from projects/*/project.json at 5572fbd."""
import json
from pathlib import Path

from voice_studio import normalizer
from voice_studio.chunker import ProsodicChunker


def test_project_readings(tmp_path, monkeypatch):
    # Do not let workstation dictionaries change the baseline.
    monkeypatch.setattr(normalizer, "STUDIO_DATA_ROOT", tmp_path)
    monkeypatch.delenv("VOICE_STUDIO_LEXICON", raising=False)
    chunker = ProsodicChunker()
    path = Path(__file__).parent / "fixtures/project_readings.json"
    for slug, scenes in json.loads(path.read_text(encoding="utf8")).items():
        for text, expected in scenes:
            chunks = chunker.chunk_text(text)
            actual = [
                [c.normalized.voxcpm_text, [[s.lang, s.text] for s in c.normalized.spans]]
                for c in chunks
            ]
            assert actual == expected, (slug, text)
