import json

import pytest

from voice_studio import pipeline, qa
from voice_studio.review_report import build_review
from voice_studio.tests.test_english_probe import fake_studio


def manifest(**qa_fields):
    selected = dict(file="takes/best.wav", asr_text="wheel", **qa_fields)
    return dict(chunks=[dict(index=0, scene_id="two", raw_text="will", selected=selected)],
                chunk_spans=[dict(chunk_index=0, start_sec=4.98, end_sec=6.7, tempo_applied=1.12)])


@pytest.mark.parametrize("fields,code", [
    (dict(mismatches=[dict(expected="will", heard="wheel")]), "WORD_MISMATCH"),
    (dict(english_spans=[dict(verdict="suspect", text="will", heard="wheel")]), "ENGLISH_SUSPECT"),
    (dict(english_spans=[dict(verdict="unmeasured", text="will")]), "ASR_UNRELIABLE"),
    (dict(timbre_similarity=.54), "TIMBRE_DRIFT"),
    (dict(audio_flags=[dict(detail="Rè")]), "AUDIO_FLAG"),
    (dict(asr_unreliable=True), "ASR_UNRELIABLE"),
    (dict(acoustic_penalty=12, total_score=88, qa_notes=["Quá nhanh"]), "AUDIO_FLAG"),
])
def test_reason(fields, code):
    report = build_review(manifest(**fields))
    assert not report["ok"] and report["checked"] == 1
    item, = report["to_review"]
    assert item["chunk"] == 1 and item["scene_id"] == "two"
    assert item["time"] == [4.98, 6.7] and item["audio"] == "takes/best.wav"
    assert item["problems"] == [code] and item["suggestion"] and item["detail"]
    assert item["other_takes"] == 0
    if code in ("WORD_MISMATCH", "ENGLISH_SUSPECT"):
        assert "will → wheel" in item["detail"]


def test_clean_and_tempo_threshold():
    doc = manifest(timbre_similarity=.55)
    assert build_review(doc) == {"version": 1, "ok": True, "checked": 1, "to_review": []}
    doc["chunk_spans"][0]["tempo_applied"] = 1.121
    assert build_review(doc)["to_review"][0]["problems"] == ["TEMPO_HIGH"]


def test_multiscene_after_tempo_cache_and_api(fake_studio, monkeypatch, tmp_path):
    from voice_studio import server

    calls, hw = fake_studio
    hw.cuda_available = False
    monkeypatch.setattr(qa, "check_english_spans", lambda *args: [
        qa.EnglishSpan("will", "wheel", .25, .45, "suspect")])
    folder = tmp_path / "test"
    scenes = [("a", "Mời các em đọc"), ("b", "Từ này là <en>will</en>")]
    for tempo in (1.0, 1.15):
        result = pipeline.VoiceStudioPipeline().synthesize(
            voice="fake", scenes=scenes, out_dir=folder,
            config=pipeline.SynthesisConfig(candidates_per_chunk=1, master_audio=False, tempo=tempo))
        assert len(calls) == 2
        for root in (folder, result.job_dir):
            report = json.loads((root / "review.json").read_text(encoding="utf8"))
            doc = json.loads((root / "manifest.json").read_text(encoding="utf8"))
            assert report == build_review(doc)
            assert report["checked"] == 2
            items = report["to_review"]
            indices = [r["chunk"] - 1 for r in items]
            assert indices == doc["qa_summary"]["needs_review_chunks"] == result.needs_review
            assert indices == ([1] if tempo == 1 else [0, 1])
            assert all((root / r["audio"]).is_file() and r["other_takes"] == 0 for r in items)
            assert items[-1]["scene_id"] == "b"
            timing = doc["chunk_spans"][1]
            assert items[-1]["time"] == [timing["start_sec"], timing["end_sec"]]
            assert items[-1]["time"][0] > 0
            if tempo > 1:
                assert timing["end_sec"] - timing["start_sec"] < 1.5
                assert items[-1]["problems"] == ["ENGLISH_SUSPECT", "TEMPO_HIGH"]
    from contextlib import nullcontext
    monkeypatch.setattr(server, "_gpu_job", lambda *a: nullcontext())
    monkeypatch.setattr(server._pipeline, "synthesize", lambda **kw: result)
    response = server.studio_synthesize(server.StudioSynthesizeRequest(voice="fake", scenes=scenes))
    assert response["review"] == report
