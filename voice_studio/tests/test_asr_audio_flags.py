"""CPU-only comparison and listening cues. No models or reference voices needed."""
from __future__ import annotations

import csv
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf

from voice_studio import qa
from voice_studio.audio_flags import detect_flags
from voice_studio.chunker import ProsodicChunker
from voice_studio.config import STUDIO_DATA_ROOT
from voice_studio.engines.base import CandidateTake

SR = 16000


def _score(script, transcript, samples=None):
    chunk = ProsodicChunker().chunk_text(script)[0]
    rr = qa.PronunciationReranker()

    def transcribe(inputs, **kwargs):
        assert set(kwargs["generate_kwargs"]) <= {"task", "language", "num_beams"}
        return {"text": transcript}

    rr._asr = transcribe
    if samples is None:
        samples = np.full(round(SR * max(.5, chunk.syllable_estimate / 4)), .25)
    take = CandidateTake(1, 1.8, samples, SR, len(samples) / SR, 0, "test")
    return rr.score_candidates(chunk, [take])[0]


@pytest.mark.parametrize("expected, heard", [
    ("Hình thoi, nửa tích hai đường chéo, hoặc a bình nhân sin A.",
     "Hình thoi nửa tích hai đường chéo hoặc A bình nhân xin A"),
    ("Lăng trụ, thể tích bằng bê nhân hát.", "Lăng trụ thể tích bằng B x H"),
    ("Khối mái nhà, bê hát trên sáu, nhân hai a cộng xê.", "Khối mái nhà BH trên 6 x 2A cộng C"),
    ("bê nhân hát", "B × H"),
    ("x + 2", "ích cộng hai"),
    ("hai nhân ba cộng ích", "2 x 3 + x"),
    ("sin x", "xin x"),
    ("14 km/h", "14 km/h"),
], ids=["p07", "p24", "p31", "times", "variable", "mixed", "sin-x", "speed"])
def test_formula_comparison(expected, heard):
    take = _score(expected, heard)
    assert take.asr_text_raw == take.asr_text == heard
    assert take.syllable_errors == take.cer_score == 0
    assert not take.mismatches
    assert qa.syllable_errors(expected, heard) == (0, [])
    assert not qa.diff_words(expected, heard, expand_asr=True)


@pytest.mark.parametrize("expected, heard, rule", [
    ("Hai cạnh bằng nhau, a bình phương, đường chéo a căn hai.",
     "Hai cạnh bắn nhau, A bình phương, đường chéo A căn 2.", "operator"),  # p06
    ("bê nhân hát", "B chia H", "operator"),
    ("bê nhân hát", "B ích H", "operator"),
    ("ba trừ hai", "3 + 2", "operator"),
    ("ba trừ hai", "ba chữ hai", "operator"),  # p20 wrong tone
    ("x + 2", "nhân cộng hai", "operator"),
    ("hai lớn hơn một", "2 < 1", "operator"),
    ("14", "40", "number"),
    ("sáu nhân hai a", "6 x 3A", "number"),
    ("năm ki lô gam", "5 g", "unit"),
    ("hai giây", "hai dây", "unit"),
    ("14 km/h", "14 m/s", "unit"),
    ("20 °C", "20 °F", "unit"),
    ("năm mét trên giây bình phương", "5 m/s", "unit"),
])
def test_critical_mismatches(expected, heard, rule):
    take = _score(expected, heard)
    assert any(m["severity"] == "critical" and m["rule"] == rule for m in take.mismatches)
    assert qa.take_needs_review(take)
    assert take.syllable_errors >= 1


def test_homophones_still_require_listening():
    take = _score("a một trừ a hai", "a một chừ a hai")
    assert take.mismatches == [dict(expected="trừ", heard="chừ", severity="soft", rule="regional_onset")]
    assert qa.take_needs_review(take) and not qa.take_needs_retry(take)
    assert _score("Xin chào", "sin chào").syllable_errors > 0
    assert _score("sin chào", "xin chào").syllable_errors > 0
    assert _score("công nhân về nhà", "công x về nhà").syllable_errors > 0
    assert _score("công nhân về nhà", "công × về nhà").syllable_errors > 0


@pytest.mark.parametrize("transcript", [
    "  Hãy subscribe cho kênh Ghiền Mì Gõ Để không bỏ lỡ những video hấp dẫn  ",
    "Hãy đăng ký kênh", "Like và share!",
])
def test_p36_unreliable_transcript_never_triggers_retry(transcript):
    take = _score("Khối cầu, hai đáy bằng không, mặt cắt giữa pi e rờ bình, hát bằng hai e rờ.", transcript)
    assert take.asr_text_raw == transcript
    assert take.asr_text == transcript.strip()
    assert take.asr_unreliable and qa.take_needs_review(take)
    assert not qa.take_needs_retry(take)
    assert not _score(transcript, transcript).asr_unreliable


def _segment(ms, value=0.0):
    return np.full(ms * SR // 1000, value)


@pytest.mark.parametrize("burst,gap,level,detached", [
    (200, 100, .05, True), (210, 100, .05, False), (80, 90, .05, False),
    (80, 150, .21, False), (80, 150, .001, False), (80, 0, .03, False),
])
def test_onset_thresholds_and_no_score_change(burst, gap, level, detached):
    y = np.concatenate([_segment(burst, level), _segment(gap), _segment(900, .5)])
    original = y.copy()
    take = _score("Đọc lại câu này", "Đọc lại câu này", y)
    assert take.total_score == 100
    assert not qa.take_needs_retry(take)
    assert qa.take_needs_review(take) == detached
    assert [f["code"] for f in take.audio_flags] == (["detached_onset"] if detached else [])
    if detached:
        assert take.audio_flags[0]["end_sec"] == burst / 1000
    np.testing.assert_array_equal(y, original)


def test_exact_sample_flags_and_stereo():
    y = np.zeros((SR, 2))
    y[4:6, 1] = [np.nan, -np.inf]
    y[8, 0] = 1  # isolated sample
    y[9, 1] = 1  # adjacent but on the other channel
    y[12:15] = -.99
    y[20:22, 0] = .98
    before = y.copy()
    flags = detect_flags(y, SR)
    np.testing.assert_array_equal(y, before)
    assert [(f["code"], f["start_sec"], f["end_sec"]) for f in flags] == [
        ("invalid_samples", 4 / SR, 6 / SR), ("clipping", 12 / SR, 15 / SR)
    ]


def test_internal_silence_excludes_edges():
    speech = _segment(300, .3)
    y = np.concatenate([_segment(1000), speech, _segment(900), speech, _segment(910), speech, _segment(1100)])
    [flag] = detect_flags(y, SR)
    assert flag["code"] == "long_internal_silence"
    assert (flag["start_sec"], flag["end_sec"]) == (2.5, 3.41)
    for n in (0, 1, SR):
        assert detect_flags(np.zeros(n), SR) == []


def test_research_onsets():
    path = STUDIO_DATA_ROOT / "outputs/nghien-cuu-voice-studio-20261220/dau-cau.csv"
    if not path.is_file():
        pytest.skip("Không có bộ nghe đối chiếu 20/12")
    with path.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    assert any(row["review"] == "1" for row in rows)
    for row in rows:
        y, sr = sf.read(row["source"], dtype="float32", always_2d=True)
        found = any(flag["code"] == "detached_onset" for flag in detect_flags(y, sr))
        assert found == (row["review"] == "1"), row


def test_pipeline_cache_round_trip(tmp_path):
    from voice_studio.pipeline import _load_cached_take, _save_cached_take

    y = np.concatenate([_segment(80, .05), _segment(150), _segment(800, .4)])
    take = _score("ba nhân hai", "  Hãy đăng ký kênh  ", y)
    _save_cached_take(tmp_path, "qa", take, qa_scored=True, use_asr=True, has_timbre=False)
    cached = _load_cached_take(tmp_path, "qa", allow_qa=True, use_asr=True, has_timbre=False)
    assert cached._qa_cached and qa.qa_details(cached) == qa.qa_details(take)
    assert cached.audio_flags and cached.mismatches and cached.asr_unreliable
    assert qa.take_needs_review(cached) and not qa.take_needs_retry(cached)
