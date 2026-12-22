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
def test_script_case(case, tmp_path):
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
        from voice_studio.script_check import check_script
        report = check_script([("scene", case["text"])], voice_id="v", voices_dir=tmp_path)
        assert [i.code for i in report.issues if i.scene_id == "scene"] == expected["issues"]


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


LEAD = "Ví dụ: <en>I will visit you tomorrow.</en>"
TRANSLATION = "Có nghĩa là ngày mai tôi sẽ đến thăm bạn."


def test_translation_preserves_both_sentences():
    text = f"{LEAD} {TRANSLATION}"
    chunk, = ProsodicChunker().chunk_text(text)
    assert chunk.raw_text == text
    assert chunk.normalized.voxcpm_text.endswith("tomorrow. " + TRANSLATION)
    assert planned_mode(chunk.normalized.spans, SynthesisConfig()) == "bilingual_ref"


@pytest.mark.parametrize("words,count", [(21, 1), (22, 2)])
def test_translation_respects_word_limit(words, count):
    translation = "Đây " + "là " * (words - 2) + "hết."
    assert len(ProsodicChunker().chunk_text(f"{LEAD} {translation}")) == count


@pytest.mark.parametrize("boundary", [
    "[nghỉ 0.6s] ", "[chậm] ", "[chồng lời 0.2s] ", "\n\n", "\n[Nữ]: ",
])
def test_translation_respects_direction_and_speaker(boundary):
    first, second = ProsodicChunker().chunk_text(f"{LEAD} {boundary}{TRANSLATION}")
    assert first.raw_text == LEAD
    assert second.raw_text == TRANSLATION
    if "nghỉ" in boundary:
        assert second.lead_pause_sec == pytest.approx(0.6)
    if "chồng" in boundary:
        assert second.overlap_prev_sec == pytest.approx(0.2)
    if "Nữ" in boundary:
        assert second.voice_id == "Nữ"


def test_longer_lead_still_splices():
    text = "Ví dụ như sau: <en>Had she left?</en> Cô ấy đã rời đi chưa?"
    first, second = ProsodicChunker().chunk_text(text)
    assert planned_mode(first.normalized.spans, SynthesisConfig()) == "bilingual_splice"
    assert second.raw_text == "Cô ấy đã rời đi chưa?"


@pytest.mark.parametrize("following", [
    "I will return tomorrow.", "[chậm] Đúng rồi.", "<en>Another example.</en>",
    "Trả lời là: <en>Yes, she was.</en>",
])
def test_short_lead_requires_an_undirected_vietnamese_translation(following):
    assert len(ProsodicChunker().chunk_text(f"{LEAD} {following}")) == 2
