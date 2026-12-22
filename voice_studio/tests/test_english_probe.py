import json
from types import SimpleNamespace

import numpy as np
import pytest

from voice_studio import config, pipeline, qa
from voice_studio.chunker import ProsodicChunker
from voice_studio.engines.base import CandidateTake, SynthesisConfig
from voicecard.terms import Term


def take(seed=1):
    return CandidateTake(seed, 1.8, np.full(3000, .1, dtype=np.float32), 1000, 3., 0., "fake")


def align(samples, sr, tokens, start, end):
    assert len(samples) == 3000 and sr == 1000 and start == 0 and end == 3
    return [SimpleNamespace(t0=i*.3, t1=(i+1)*.3) for i in range(len(tokens))]


@pytest.mark.parametrize("phrase,local,whole,verdict", [
    ("Look at the board", "Look at the boat", None, "suspect"),
    ("did", "deed", "I did it", "ok"),
    ("Ever Given", "every gift", "an ever given ship", "ok"),
    ("had", "hat", "he hadn't", "suspect"),
    ("was", "worse", "it wasp", "suspect"),
])
def test_probe(phrase, local, whole, verdict):
    chunk, = ProsodicChunker().chunk_text(f"Mời các em đọc <en>{phrase}</en>")
    calls = []

    def asr(inp, **kw):
        assert kw["generate_kwargs"]["language"] == "en"
        calls.append(len(inp["array"]))
        return {"text": local if len(calls) == 1 else whole}

    span, = qa.check_english_spans(take(), chunk, asr, align=align)
    assert span.verdict == verdict
    assert span.start == pytest.approx(1.2)
    assert calls == ([1290] if whole is None else [500 + 300*len(phrase.split()), 3000])
    if verdict == "suspect":
        assert local.lower() == span.heard.lower()


def test_accepted_reading_is_local_to_its_position():
    chunk, = ProsodicChunker().chunk_text("Mời các em đọc <en>will</en>")
    chunk.normalized.heard_at[4] = Term("WILL", "will", ("wheel",))
    asr = lambda *a, **kw: {"text": "wheel"}
    span, = qa.check_english_spans(take(), chunk, asr, align=align)
    assert span.verdict == "ok" and span.heard == "wheel"
    chunk.normalized.heard_at[0] = chunk.normalized.heard_at.pop(4)
    assert qa.check_english_spans(take(), chunk, asr, align=align)[0].verdict == "suspect"


def test_no_alignment(monkeypatch):
    monkeypatch.setattr(qa, "EN_SPAN_RETRY", True)
    chunk, = ProsodicChunker().chunk_text("Mời các em đọc <en>did</en>")
    t = take()
    t.english_spans = qa.check_english_spans(t, chunk, lambda *_: pytest.fail(), align=lambda *a: None)
    assert t.english_spans[0].verdict == "unmeasured"
    assert qa.take_needs_review(t) and not qa.take_needs_retry(t)


@pytest.fixture
def fake_studio(monkeypatch, tmp_path):
    from voice_studio.tests.test_clone_quality import _profile, _take

    calls = []
    profile = _profile(tmp_path)
    hardware = SimpleNamespace(cuda_available=True, free_vram_gib=12)
    monkeypatch.setattr(config, "check_hardware", lambda **kw: hardware)
    monkeypatch.setattr(pipeline, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(pipeline, "resolve_or_enroll_voice", lambda *a, **kw: profile)
    monkeypatch.setattr(pipeline, "release_gpu_memory", lambda: None)
    monkeypatch.setattr(pipeline, "_takes_cache_dir", lambda: tmp_path / "cache")

    def synth(ch, profile, cfg, *, seed, **kw):
        calls.append(seed)
        return _take(seed)

    engine = SimpleNamespace(load=lambda: None, unload=lambda: None, synthesize_take=synth)
    monkeypatch.setattr(pipeline, "_make_engine", lambda *a: engine)
    monkeypatch.setattr(qa.PronunciationReranker, "load", lambda self: setattr(self, "_asr", object()))
    monkeypatch.setattr(qa.PronunciationReranker, "unload", lambda self: None)
    monkeypatch.setattr(qa.PronunciationReranker, "score_candidates", lambda *a, **kw: None)
    original = pipeline.ChunkForcedAligner.align_assembled
    monkeypatch.setattr(pipeline.ChunkForcedAligner, "align_assembled",
                        lambda self, wav, spans, **kw: original(self, wav, spans, use_whisper_words=False))
    return calls, hardware


@pytest.mark.parametrize("enabled,always_bad,count", [
    (True, False, 2), (True, True, pipeline.MAX_TAKES_PER_CHUNK), (False, True, 1),
])
def test_retry_and_resume(fake_studio, monkeypatch, tmp_path, enabled, always_bad, count):
    calls, _ = fake_studio
    assert not qa.EN_SPAN_RETRY
    monkeypatch.setattr(qa, "EN_SPAN_RETRY", enabled)
    scored = []

    def probe(t, ch, asr):
        scored.append(t.seed)
        bad = always_bad or t.seed == calls[0]
        return [qa.EnglishSpan("did", "deed" if bad else "did", .5, 1., "suspect" if bad else "ok")]

    monkeypatch.setattr(qa, "check_english_spans", probe)

    def run():
        return pipeline.VoiceStudioPipeline().synthesize(
            voice="fake", text="Mời các em đọc <en>did</en>", out_dir=tmp_path / "job",
            config=SynthesisConfig(candidates_per_chunk=1, master_audio=False))

    result = run()
    assert len(calls) == count and calls == scored
    assert result.needs_review == ([0] if always_bad else [])
    selected = result.chunk_results[0].selected
    if not always_bad:
        assert selected.seed == calls[1]
    cached = run().chunk_results[0].selected
    assert cached.english_spans == selected.english_spans and len(scored) == count
    path = tmp_path / "cache" / (selected._cache_key + ".json")
    meta = json.loads(path.read_text(encoding="utf8"))
    meta.pop("english_spans")
    meta["qa_version"] = "6"
    path.write_text(json.dumps(meta), encoding="utf8")
    assert run().chunk_results[0].selected.seed == selected.seed
    assert len(calls) == count and len(scored) == count + 1


def test_blind_page_and_scripts():
    from voice_studio.tools.en_probe_calibrate import listening_page, SCRIPTS, VOICES

    chunks = ProsodicChunker().chunk_scenes([(str(n), text) for n, text in enumerate(SCRIPTS)])
    assert len(chunks) == len(SCRIPTS) == 10 and len(VOICES) == 3
    assert all(sum(s.lang == "en" for s in c.normalized.spans) == 1 for c in chunks)
    rows = [dict(id=str(n), text=text, audio=f"{n}.wav", verdict="suspect")
            for n, text in enumerate(SCRIPTS * 3)]
    rows[0]["text"] = "<em> &"
    page = listening_page(rows)
    assert page.count("<audio ") == 30 and page.count('type="radio"') == 60
    assert "suspect" not in page and "&lt;em&gt; &amp;" in page and "labels.json" in page


def test_calibration_gate():
    from voice_studio.tools.en_probe_calibrate import metrics

    rows = [dict(id=i, verdict="suspect" if i < 4 or 5 <= i < 8 else "ok") for i in range(25)]
    labels = {i: "wrong" if i < 5 else "ok" for i in range(25)}
    report = metrics(rows, labels)
    assert report["recall"] == .8 and report["false_positive_rate"] == .15 and report["passes"]
    rows[8]["verdict"] = "suspect"
    assert not metrics(rows, labels)["passes"]
    rows[8]["verdict"] = "ok"
    rows[0]["verdict"] = "unmeasured"
    assert not metrics(rows, labels)["passes"]
    assert not metrics(rows, dict.fromkeys(labels, "ok"))["passes"]
    with pytest.raises(ValueError):
        metrics(rows, {})


def test_disabled_probe_cannot_change_winner_or_trigger_retry(monkeypatch):
    a, b = take(), take()
    a.english_spans = [qa.EnglishSpan("did", "deed", 0., 1., "suspect")]
    b.en_near_miss = 1
    assert qa.rank_key(a) > qa.rank_key(b) and not qa.take_needs_retry(a)
    monkeypatch.setattr(qa, "EN_SPAN_RETRY", True)
    assert qa.rank_key(a) < qa.rank_key(b) and qa.take_needs_retry(a)
