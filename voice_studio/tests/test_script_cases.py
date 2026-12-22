"""Reading regressions from the cross-topic script audit."""
import json
from pathlib import Path

import numpy as np
import pytest

from voice_studio.chunker import ProsodicChunker
from voice_studio.engines.base import SynthesisConfig
from voice_studio.reading_mode import planned_mode

CASES = json.loads((Path(__file__).parent / "fixtures/script_cases.json").read_text(encoding="utf8"))


def _case_param(case):
    task = case.get("pending_task")
    marks = [pytest.mark.xfail(strict=True, reason=f"Task {task}")] if task else []
    return pytest.param(case, marks=marks, id=case["id"])


@pytest.mark.parametrize("case", [_case_param(case) for case in CASES])
def test_script_case(case):
    chunks = ProsodicChunker().chunk_text(case["text"])
    assert chunks
    expected = case["expect"]
    spoken = " ".join(c.normalized.voxcpm_text for c in chunks).casefold()
    for phrase in expected.get("spoken_contains", []):
        assert phrase.casefold() in spoken
    for phrase in expected.get("spoken_excludes", []):
        assert phrase.casefold() not in spoken
    if "en_spans" in expected:
        assert [[s.text.strip() for s in c.normalized.spans if s.lang == "en"]
                for c in chunks] == expected["en_spans"]
    if "modes" in expected:
        config = SynthesisConfig(**case.get("config", {}))
        assert [planned_mode(c.normalized.spans, config) for c in chunks] == expected["modes"]
    if "issues" in expected:
        pytest.fail("Task 5 must compare issues from check_script")


def test_engine_uses_planned_mode(monkeypatch):
    from voice_studio.engines.voxcpm_engine import VoxCPM2StudioEngine

    engine = VoxCPM2StudioEngine(model_path="unused", device="cpu")
    monkeypatch.setattr(engine, "load", lambda: None)
    monkeypatch.setattr(engine, "_configure_replay", lambda profile: None)
    monkeypatch.setattr(engine, "_get_caches", lambda profile, chunk: ({}, {}, "test"))
    monkeypatch.setattr(engine, "_gen_raw", lambda *a, **kw: np.zeros(24000, dtype=np.float32))
    chunker = ProsodicChunker()
    for case in CASES:
        config = SynthesisConfig(**case.get("config", {}))
        for chunk in chunker.chunk_text(case["text"]):
            mode = planned_mode(chunk.normalized.spans, config)
            take = engine.synthesize_take(chunk, None, config, seed=42)
            assert take.mode_used.startswith("voxcpm2:" + mode), case["id"]

def test_custom_reading_overrides_new_abbreviations(tmp_path):
    from voice_studio.normalizer import VietnameseTextNormalizer

    path = tmp_path / "terms.json"
    path.write_text(json.dumps({"HSA": "hát sa", "V-SAT": "vê sát"}), encoding="utf8")
    normalizer = VietnameseTextNormalizer(custom_lexicon_path=path)
    assert normalizer.normalize("HSA và V-SAT").voxcpm_text == "Hát sa và vê sát"


def test_auto_tag_accepts_literal_placeholder_text():
    normalizer = ProsodicChunker().normalizer
    assert normalizer.auto_tag_english("__PROT6__") == "__PROT6__"
