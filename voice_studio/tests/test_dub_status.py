"""End-to-end export and listening decisions using a synthetic 1.2 s take."""
import json
from pathlib import Path

import pytest
import soundfile as sf

from voice_studio import cli
from voice_studio.tests.test_dubbing_cache import SR, _setup


@pytest.fixture
def job(tmp_path, monkeypatch, offline_dub):
    return _setup(tmp_path, monkeypatch)


def _run(job, capsys, expected_exit, **overrides):
    path = job["spec"]
    spec = json.loads(path.read_text(encoding="utf-8"))
    spec.update(overrides)
    path.write_text(json.dumps(spec), encoding="utf-8")
    assert cli.main(["dub", str(path), "--max-takes", "1"]) == expected_exit
    out, err = capsys.readouterr()
    summary = json.loads(out[out.index("{\n"):])
    manifest = json.loads((Path(summary["voice_wav"]).parent / "manifest.json").read_text(encoding="utf-8"))
    assert all(manifest[k] == v for k, v in summary.items())
    assert summary["run_status"] == "completed"
    assert summary["ok"] is summary["export_ok"] is (expected_exit == 0)
    assert summary["review_required"] is bool(summary["review_reasons"])
    return summary, out, err


@pytest.mark.parametrize("tempo,threshold", [(1.12, 1.12), (1.05, 1.08)])
def test_fits_without_review(job, capsys, tempo, threshold):
    res, _, err = _run(job, capsys, 0, base_tempo=tempo, listen_tempo_threshold=threshold)
    assert res["status"] == "ok" and not res["review_required"]
    assert res["listen_tempo_threshold"] == threshold
    assert res["clipped_details"] == res["listen_required_cues"] == []
    assert not err


def test_fast_tempo_requires_listening_but_exports(job, capsys):
    res, _, err = _run(job, capsys, 0)
    assert res["status"] == "needs_review" and res["listen_tempo_threshold"] == 1.12
    assert res["listen_required_cues"] == ["c1", "c2"]
    assert [r["code"] for r in res["review_reasons"]] == ["tempo_over_listen_threshold"] * 2
    assert "nghe" in err and "c1" in err and "c2" in err


def test_qa_review_separate_from_tempo(job, capsys, monkeypatch):
    monkeypatch.setattr(job["db"], "take_needs_review", lambda take: True)
    res, _, err = _run(job, capsys, 0, base_tempo=1.0)
    assert res["status"] == "needs_review" and not res["listen_required_cues"]
    assert res["needs_review_chunks_1based"] == [1, 2]
    assert [r["code"] for r in res["review_reasons"]] == ["needs_review_chunk"] * 2
    assert "nghe" in err


@pytest.mark.parametrize("approval", [None, "approved", "human_listening_approved"])
def test_clip_saves_full_take_and_protects_approved_files(job, capsys, approval):
    root = job["job_dir"]
    old = {}
    if approval:
        _run(job, capsys, 0, base_tempo=1.0)
        manifest = root / "manifest.json"
        data = json.loads(manifest.read_text(encoding="utf-8"))
        data[approval] = True
        manifest.write_text(json.dumps(data), encoding="utf-8")
        (root / "takes" / "chunk_approved.wav").write_bytes(b"approved")
        old = {p: p.read_bytes() for p in root.parent.rglob("*") if p.is_file() and p != job["spec"]}
    cues = [{"id": "c1", "start": 0.1, "end": 0.6, "text": "Xin chào các bạn."},
            {"id": "c2", "start": 0.7, "end": 4.0, "text": "Hẹn gặp lại nhé."}]
    res, out, err = _run(job, capsys, 3, base_tempo=1.0, max_tempo=1.0, cues=cues)
    assert res["status"] == "clipped" and res["clipped_cues"] == ["c1"]
    assert [r["code"] for r in res["review_reasons"]] == ["clipped"]
    assert "c1" in err and "630.0 ms" in out and "2–4" in out
    dest = Path(res["voice_wav"]).parent
    if approval:
        assert res["kept_approved_output"] and dest.parent == root and dest.name.startswith("draft-")
        assert all(p.read_bytes() == content for p, content in old.items())
        for key in ("out_mp4", "out_srt", "voice_wav", "voice_mp3", "review_html"):
            assert Path(res[key]).parent == dest and Path(res[key]).is_file()
        assert Path(res["mix_info"]["mix_wav"]).parent == dest
    else:
        assert dest == root / "runs" / res["run_id"]
        assert json.loads((root / "manifest.json").read_text("utf8"))["run_id"] == res["run_id"]
    wav = dest / "natural" / "c1.wav"
    assert res["clipped_details"] == [{"cue_id": "c1", "clipped_ms": 630.0, "tempo_used": 1.0,
                                       "natural_wav": str(wav), "fitted_wav": str(dest / "fitted" / "c1.wav")}]
    assert sf.info(wav).samplerate == SR and sf.info(wav).frames == int(1.2 * SR)
    assert not (dest / "natural" / "c2.wav").exists()


def test_multi_chunk_clip_keeps_both_segments_after_tempo_and_gap(job, capsys):
    cues = [{"id": "short", "start": 3.6, "end": 4.2,
             "text": "Đây là câu đầu tiên.\n\nĐây là câu thứ hai."}]
    res, _, _ = _run(job, capsys, 3, cues=cues, base_tempo=1.0, max_tempo=1.25)
    assert res["chunks"] == 2 and res["status"] == "clipped"
    assert res["listen_required_cues"] == ["short"]
    assert {r["code"] for r in res["review_reasons"]} == {"clipped", "tempo_over_listen_threshold"}
    detail, = res["clipped_details"]
    assert detail["tempo_used"] == 1.25
    samples, sr = sf.read(detail["natural_wav"])
    assert len(samples) == 2 * len(job["wave"]) + round(0.07 * sr)
    assert samples[:len(job["wave"])] == pytest.approx(job["wave"], abs=1e-6)
    samples, sr = sf.read(detail["fitted_wav"])
    segment = job["db"]._apply_pitch_preserving_tempo(job["wave"], sr, 1.25)
    gap = round(0.07 * sr)
    assert len(samples) == 2 * len(segment) + gap
    assert not samples[len(segment):len(segment) + gap].any()
    assert samples[:len(segment)] == pytest.approx(segment, abs=1e-6)
    assert samples[-len(segment):] == pytest.approx(segment, abs=1e-6)


def test_audit_only_creates_no_output(job, capsys):
    assert cli.main(["dub", str(job["spec"]), "--audit-only"]) == 0
    assert not job["synth"] and not job["job_dir"].exists()


def test_assembly_crash_keeps_fresh_takes_in_cache(job, capsys, monkeypatch):
    def boom(*a, **k):
        raise RuntimeError("assembly failed")

    monkeypatch.setattr(job["db"], "_apply_pitch_preserving_tempo", boom)
    with pytest.raises(RuntimeError, match="assembly failed"):
        cli.main(["dub", str(job["spec"]), "--max-takes", "1"])
    cached = sorted((job["job_dir"] / "chunk_cache").glob("*.wav"))
    assert len(cached) == 2 and job["synth"]


def test_review_detail_names_critical_tokens_and_flags():
    from types import SimpleNamespace

    from voice_studio.dubbing import _chunk_review_detail

    take = SimpleNamespace(
        mismatches=[{"expected": "nhân", "heard": "chia", "severity": "critical"},
                    {"expected": "trừ", "heard": "chừ", "severity": "soft"}],
        asr_unreliable=True, audio_flags=[{"code": "detached_onset"}],
    )
    text = _chunk_review_detail(SimpleNamespace(chunk_index=4, selected=take))
    assert text.startswith("Cần nghe lại đoạn #5")
    assert "“nhân” → “chia”" in text and "chừ" not in text
    assert "không tin cậy" in text and "detached_onset" in text


def test_end_of_film_budget(job, capsys, monkeypatch):
    from voice_studio.pipeline import resolve_or_enroll_voice
    db = job["db"]
    monkeypatch.setattr(db, "_read_dub_profile", resolve_or_enroll_voice)
    cues = [dict(id="last", start=3.23, end=4.5, text="Xin chào các bạn.")]
    res, _, _ = _run(job, capsys, 3, cues=cues, base_tempo=1, max_tempo=1)
    assert res["clipped_details"][0]["clipped_ms"] == 160
    row, = db.dub_video_from_spec(job["spec"], audit_only=True)["plan"]
    assert row["measured"] and not row["fits_at_tempo"]
    assert row["action"] == "shorten" and row["needed_tempo"] > 1.12


@pytest.mark.parametrize("text", [" ", "..."])
def test_empty_cue(job, text):
    raw = json.loads(job["spec"].read_text(encoding="utf-8"))
    raw["cues"][1]["text"] = text
    job["spec"].write_text(json.dumps(raw), encoding="utf-8")
    for audit in (True, False):
        with pytest.raises(ValueError, match="c2.*nội dung"):
            job["db"].dub_video_from_spec(job["spec"], audit_only=audit)
    assert not job["synth"] and not job["job_dir"].exists()


@pytest.mark.parametrize("start,end", [(-1, 1), (float("nan"), 1), (0, float("inf"))])
def test_invalid_time(start, end):
    from voice_studio.dubbing import CueEntry, audit_cues
    assert not audit_cues([CueEntry("a", start, end, "Xin chào")]).ok


def test_hard_threshold(job, capsys):
    res, _, _ = _run(job, capsys, 0, listen_tempo_threshold=1.16)
    assert res["listen_required_cues"] == ["c1", "c2"]
    assert res["review_required"] and res["listen_tempo_threshold"] == 1.12


def test_history_counts_cues_once(job, capsys):
    from voice_studio.library.index import _metadata
    res, _, _ = _run(job, capsys, 0)
    assert _metadata(res, job["job_dir"])["needs_review_count"] == 2
    res.update(chunk_details=[dict(index_1based=1, cue_id="c1"), dict(index_1based=2, cue_id="c3")],
               needs_review_chunks_1based=[1, 2])
    assert _metadata(res, job["job_dir"])["needs_review_count"] == 3
    legacy = dict(kind="dub", needs_review_chunks_1based=[1, 2],
                  chunk_details=[dict(index_1based=n, cue_id="c1") for n in (1, 2)])
    assert _metadata(legacy, job["job_dir"])["needs_review_count"] == 1


@pytest.mark.parametrize("clean", [True, False])
def test_prefer_short_take_only_if_clean(job, monkeypatch, clean):
    from voice_studio import pipeline
    import dataclasses

    cards = pipeline._make_engine(None, None)
    synth = cards.synthesize_take

    def varied(*a, **kw):
        full = synth(*a, **kw)
        samples = full.samples[:SR // 2]
        return dataclasses.replace(full, samples=samples, duration_sec=0.5) if len(job["synth"]) == 2 else full

    def score(self, ch, takes, **kw):
        take, = takes
        take.total_score = 97 if take.duration_sec > 1 else 96
        take.asr_text = ch.raw_text
        take.needs_review = not clean and take.duration_sec < 1

    monkeypatch.setattr(cards, "synthesize_take", varied)
    monkeypatch.setattr(pipeline, "_make_engine", lambda *a: cards)
    monkeypatch.setattr(job["db"].PronunciationReranker, "score_candidates", score)
    spec = json.loads(job["spec"].read_text(encoding="utf-8"))
    spec.update(base_tempo=1, max_tempo=1, cues=[dict(id="last", start=3.55, end=4.25, text="Xin chào.")])
    job["spec"].write_text(json.dumps(spec), encoding="utf-8")
    result = job["db"].dub_video_from_spec(job["spec"], max_takes=2)
    assert len(job["synth"]) == 2 and result["export_ok"] is clean
    assert result["mean_score"] == (96 if clean else 97)
