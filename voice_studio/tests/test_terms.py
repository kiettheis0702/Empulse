"""Spoken terms are scoped to one script, including comparison and word times."""
import json
from contextlib import nullcontext
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from types import SimpleNamespace

import numpy as np
import pytest
import soundfile as sf

from voice_studio import align, lexicon, normalizer, pipeline, qa
from voice_studio.chunker import ProsodicChunker
from voice_studio.engines.base import CandidateTake
from voice_studio.normalizer import VietnameseTextNormalizer
from voice_studio.tests.test_voice_config import client
from voicecard.terms import TermError, load_terms


@pytest.fixture(autouse=True)
def isolated(tmp_path, monkeypatch):
    monkeypatch.setattr(normalizer, "STUDIO_DATA_ROOT", tmp_path)
    monkeypatch.delenv("VOICE_STUDIO_LEXICON", raising=False)


@pytest.fixture
def grammar():
    return load_terms({"Simpson": {"say": "Xim-xơn", "heard": ["simpson"]}}, ["english-grammar"])


def test_grammar_pack_is_opt_in(grammar):
    assert {t.write: t.say for t in grammar.packs} == {
        "WILL NOT": "Guyl nót", "WILL": "Guyl", "WON'T": "Guôn", "WON’T": "Guôn",
        "NOT": "nót", "TO BE": "tu bi", "V2": "vê hai", "ES": "e ét", "ED": "e đê",
        "to verb": "tu vớp", "Unit": "U nít",
    }
    text = "Khi nào dùng WILL và khi nào dùng WON'T?"
    norm = VietnameseTextNormalizer(terms=grammar)
    result = norm.normalize(text)
    assert result.voxcpm_text == "Khi nào dùng Guyl và khi nào dùng Guôn?"
    assert not result.has_english
    assert result.applied[0]["heard"] == ["will", "wheel"]
    assert [a["before"] for a in norm.normalize("Dùng WILL NOT").applied] == ["WILL NOT"]
    assert norm.normalize("<en>I will help you.</en>").voxcpm_text == "I will help you."
    norm.terms = None
    assert not norm.normalize(text).applied


@pytest.mark.parametrize("text,write,say", [
    ("Kỳ thi V-ACT năm 2027", "V-ACT", "vi ây xi ti"),
    ("Công thức Simpson", "Simpson", "Xim-xơn"),
    ("Chip M5 Pro", "M5", "em năm"),
    ("Khi nào dùng WON'T?", "WON'T", "Guôn"),
])
def test_keep_script_and_alignment(tmp_path, text, write, say):
    norm = VietnameseTextNormalizer(terms=load_terms({write: say}))
    chunk, = ProsodicChunker(norm).chunk_text(text)
    assert chunk.raw_text == text
    assert say in chunk.normalized.voxcpm_text
    assert "heard" not in chunk.normalized.applied[0]
    wav = tmp_path / "a.wav"
    sf.write(wav, np.zeros(16000), 16000)
    span = SimpleNamespace(raw_text=text, start_sec=0, end_sec=1, scene_id="s")
    words = align.ChunkForcedAligner().align_assembled(wav, [span], use_whisper_words=False, normalizer=norm)
    assert [w.text for w in words] == text.split()


def test_alignment_uses_spoken_syllables_for_original_tokens():
    norm = VietnameseTextNormalizer(terms=load_terms({"M5 Pro": "em năm", "M5": "em năm"}))
    tokens = ["M5", "Pro", "M5!"]
    words = align.align_tokens_in_window(tokens, [], 0, 1, normalizer=norm)
    assert [w.text for w in words] == tokens
    assert [w.t1 for w in words] == [.2, .5, 1]


def test_alignment_respects_explicit_english_and_hyphenated_readings():
    norm = VietnameseTextNormalizer(terms=load_terms({"Simpson": "Xim-xơn"}))
    words = align.align_tokens_in_window(
        ["Simpson", "và", "Simpson."], [("Simpson", .1, .3), ("và", .4, .5), ("Xim", .6, .7), ("xơn", .8, .9)],
        0, 1, normalizer=norm, source="<en>Simpson</en> và Simpson.",
    )
    assert [(w.text, w.t0, w.t1) for w in words] == [
        ("Simpson", .1, .3), ("và", .4, .5), ("Simpson.", .6, .9),
    ]


def test_literals_and_protected_spans():
    norm = VietnameseTextNormalizer(terms=load_terms({"M5": "em năm", "Đề+A": "mã đề", "M5 Pro": "dài"}))
    text = ("Đề+A M5 Pro M50 XM5 m5 M5! <en>M5 Pro</en> M5@site.com "
            "https://example.xyz/a?x=M5 https://site.vn/M5 www.site.com/M5")
    assert [a["before"] for a in norm.normalize(text).applied] == ["Đề+A", "M5 Pro", "M5"]


def test_precedence(tmp_path):
    normalizer.save_custom_lexicon({"WILL": "cũ"}, tmp_path / "custom_lexicon.json")
    norm = VietnameseTextNormalizer(terms=load_terms(None, ["english-grammar"]))
    assert norm.normalize("Dùng WILL").voxcpm_text == "Dùng Guyl"
    norm.rules = lexicon.Lexicon(version=1, entries=[lexicon.Entry(pattern="WILL", replacement="mới")])
    assert norm.normalize("Dùng WILL").voxcpm_text == "Dùng mới"
    norm.terms = load_terms({"WILL": "riêng"}, ["english-grammar"])
    assert norm.normalize("Dùng WILL").voxcpm_text == "Dùng riêng"


@pytest.mark.parametrize("engine,golden", [
    ("voxcpm2", "03cb6261386dae207d52"), ("vieneu", "4e8b5783905b6bd173e9"),
])
def test_pipeline_cache_and_isolation(monkeypatch, tmp_path, engine, golden):
    profile = SimpleNamespace(dir=tmp_path, extra={}, lora_path=None)
    monkeypatch.setattr(pipeline, "resolve_or_enroll_voice", lambda *a, **kw: profile)
    monkeypatch.setattr(pipeline, "profile_cache_fingerprint", lambda _: "fixed")
    pipe = pipeline.VoiceStudioPipeline()
    cfg = pipeline.SynthesisConfig(engine=engine)
    original = ProsodicChunker.chunk_text
    barrier = Barrier(2)

    class Captured(Exception):
        pass

    def capture(self, *args, **kwargs):
        if self.normalizer.terms and self.normalizer.terms.video:
            barrier.wait(timeout=10)
        ch, = original(self, *args, **kwargs)
        raise Captured(ch.normalized.voxcpm_text, pipeline._take_cache_key(None, cfg, ch, profile, 123, 1.5))

    monkeypatch.setattr(ProsodicChunker, "chunk_text", capture)

    def run(terms):
        with pytest.raises(Captured) as exc:
            pipe.synthesize(voice="test", text="Kỳ thi V-ACT năm 2027", config=cfg, terms=terms)
        return exc.value.args

    with ThreadPoolExecutor(2) as pool:
        a, b = pool.map(run, [load_terms({"V-ACT": x}) for x in ["vi ây xi ti", "Vi-ác"]])
    assert "vi ây xi ti" in a[0] and "Vi-ác" in b[0]
    assert len({a[1], b[1], golden}) == 3
    assert run(None)[1] == run(load_terms({}))[1] == golden
    assert pipeline.TAKE_SYNTH_VERSION == "1" and pipeline.TAKE_QA_VERSION == "7"


def score(terms, text, heard):
    chunk, = ProsodicChunker(VietnameseTextNormalizer(terms=terms)).chunk_text(text)
    rr = qa.PronunciationReranker()
    rr._asr = lambda *a, **kw: {"text": heard}
    samples = np.full(round(16000 * max(.5, chunk.syllable_estimate / 4)), .25)
    take = CandidateTake(1, 1.8, samples, 16000, len(samples) / 16000, 0, "test")
    return rr.score_candidates(chunk, [take])[0]


@pytest.mark.parametrize("text,heard", [
    ("Công thức Simpson", "công thức simpson"), ("Dùng WILL", "dùng will"),
    ("Dùng WILL", "dùng wheel"), ("Dùng WILL NOT", "dùng will not"),
])
def test_heard(grammar, text, heard):
    take = score(grammar, text, heard)
    assert take.asr_text_raw == heard
    assert take.cer_score == take.syllable_errors == 0
    assert not take.mismatches


@pytest.mark.parametrize("text,heard,wrong", [
    ("Dùng WILL và WON'T", "dùng wheel và will", "guôn"),
    ("Guyl và WILL", "wheel và will", "guyl"),
    ("Dùng WILL năm lần", "dùng wheel ba lần", "năm"),
    ("Dùng WON'T", "dùng will", "guôn"),
])
def test_heard_only_here(grammar, text, heard, wrong):
    take = score(grammar, text, heard)
    assert take.syllable_errors == 1
    assert [m["expected"] for m in take.mismatches] == [wrong]


def test_accept_phrase_does_not_swallow_neighbor():
    assert qa.accept_heard(["xim", "xơn", "năm"], ["simpson", "ba"],
                           {"xim xơn": ["simpson"]}) == ["xim", "xơn", "ba"]


@pytest.mark.parametrize("terms,packs", [
    ([], ()), ({"M": " "}, ()), ({" ": "a"}, ()), ({1: "a"}, ()), ({"M": 1}, ()),
    ({"M": {"say": "a", "heard": "b"}}, ()), ({"M": {"say": "a", "heard": [""]}}, ()),
    ({"M": {"say": "a", "other": 1}}, ()), ({"M": "a", " M": "b"}, ()),
    (None, None), (None, "bad"), (None, b""), (None, [1]), (None, ["missing"]), (None, ["../bad"]),
    (None, ["bad/name"]), (None, [r"D:\private\bad"]), (None, ["bad"]),
])
def test_invalid_terms(tmp_path, terms, packs):
    (tmp_path / "bad.json").write_text('[{"write":"M","say":"a"},{"write":"M","say":"b"}]')
    with pytest.raises(TermError) as err:
        load_terms(terms, packs, root=tmp_path)
    message = str(err.value)
    assert not message.isascii() and "/" not in message and "\\" not in message


def test_content_fingerprint():
    assert load_terms(None).fingerprint == load_terms({}).fingerprint == ""
    a = load_terms({"A": "a", "B": "b"})
    assert len(a.fingerprint) == 40
    assert a == load_terms({"B": "b", "A": {"say": "a"}})
    assert a.fingerprint != load_terms({"A": {"say": "a", "heard": ["hey"]}, "B": "b"}).fingerprint


def test_same_audio_different_heard_requires_rescore(tmp_path, grammar):
    take = score(grammar, "Dùng WILL", "dùng wheel")
    heard = VietnameseTextNormalizer(terms=grammar).normalize("Dùng WILL").heard_at
    assert heard
    options = dict(use_asr=True, has_timbre=False)
    pipeline._save_cached_take(tmp_path, "take", take, qa_scored=True, heard_at=heard, **options)
    cached = pipeline._load_cached_take(tmp_path, "take", allow_qa=True, heard_at=heard, **options)
    assert cached._qa_cached
    other = pipeline._load_cached_take(tmp_path, "take", allow_qa=True, **options)
    assert not other._qa_cached
    np.testing.assert_array_equal(cached.samples, other.samples)


def test_url_queries_and_paths_are_protected():
    norm = VietnameseTextNormalizer(terms=load_terms({"M5": "em năm"}))
    result = norm.normalize("site.com?chip=M5 site.xyz/M5 site.vn/M5?chip=M5 ftp://site.xyz/M5")
    assert not result.applied


def test_selected_chunk_is_renormalized_without_mutating_original(tmp_path, monkeypatch):
    from voice_studio.selections import runs

    class Captured(Exception):
        pass

    def capture(project, chunks):
        raise Captured(chunks[0].normalized.voxcpm_text)

    monkeypatch.setattr(runs, "scopes", capture)
    profile = SimpleNamespace(voice_id="test", dir=tmp_path, extra={}, lora_path=None)
    monkeypatch.setattr(pipeline, "resolve_or_enroll_voice", lambda *a, **kw: profile)
    old = VietnameseTextNormalizer(terms=load_terms({"V-ACT": "Vi-ác"}))
    chunk, = ProsodicChunker(old).chunk_text("Kỳ thi V-ACT")
    pipe = pipeline.VoiceStudioPipeline()
    for terms, expected in [(load_terms({"V-ACT": "vi ây xi ti"}), "vi ây xi ti"), (None, "vê a xê tê")]:
        with pytest.raises(Captured) as exc:
            pipe.synthesize(voice="test", selected_chunks=[chunk], terms=terms, out_dir=tmp_path)
        assert expected in exc.value.args[0]
        assert "Vi-ác" in chunk.normalized.voxcpm_text


def test_longest_heard_phrase_wins():
    assert qa.accept_heard(["guyl", "nót"], ["will", "not"],
                           {"Guyl nót": ["will not"], "Guyl": ["will"]}) == ["guyl", "nót"]


READINGS = dict(terms={"V-ACT": "vi ác"}, packs=["english-grammar"])


@pytest.mark.parametrize("endpoint", ["text/preview", "text/check", "studio/synthesize", "jobs"])
def test_invalid_terms_before_gpu(client, endpoint):
    data = dict(voice="my-mic", text="Thử.", packs=["missing-pack"])
    if endpoint == "jobs":
        data.update(kind="speak", client_request_id="bad-terms")
    res = client.post(f"/v1/{endpoint}", json=data)
    assert res.status_code == 422 and "gói cách đọc" in res.json()["detail"]


def test_readings_across_cli_and_api(client, tmp_path, monkeypatch, capsys):
    from voice_studio import cli, server
    from voice_studio.tests.test_clone_quality import _fake_speak_result

    monkeypatch.setattr(cli, "VOICES_DIR", tmp_path)
    seen = []

    def capture(self, *args, voice, config, terms, **kwargs):
        seen.append(terms)
        return _fake_speak_result(tmp_path, config, voice)

    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize", capture)
    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize_project", capture)
    monkeypatch.setattr(server, "_pipeline", cli.VoiceStudioPipeline())
    monkeypatch.setattr(server, "_gpu_job", lambda *_: nullcontext())
    text = "Kỳ thi V-ACT và từ WILL."
    pj = tmp_path / "project.json"
    pj.write_text(json.dumps(dict(voice=dict(name="my-mic", **READINGS), scenes=[dict(narration=text)])))
    terms = tmp_path / "terms.json"
    terms.write_text(json.dumps(READINGS["terms"]))
    flags = ["--terms", str(terms), "--pack", "english-grammar"]
    txt = tmp_path / "script.txt"
    txt.write_text(text, encoding="utf-8")
    for args in [[str(pj)], [str(txt), *flags]]:
        assert cli.main(["lint-script", "my-mic", *args]) == 0
        lint = json.loads(capsys.readouterr().out)
        assert not any(i["code"] == "UNREAD_ACRONYM" for i in lint["issues"])
    payload = dict(voice="my-mic", text=text, **READINGS)
    preview = client.post("/v1/text/preview", json=payload).json()["normalized"]
    check = client.post("/v1/text/check", json=payload).json()["chunks"][0]["normalized_text"]
    assert "vi ác" in preview and "Guyl" in preview and preview == check == lint["chunks"][0]["normalized_text"]
    assert cli.main(["speak", "--voice", "my-mic", "--text", text, *flags]) == 0
    assert cli.main(["project", str(pj)]) == 0
    assert client.post("/v1/studio/synthesize", json=payload).status_code == 200
    assert seen == [load_terms(**READINGS)] * 3
    with pytest.raises(SystemExit) as exc:
        cli.main(["speak", "--voice", "my-mic", "--text", text, "--pack", "../bad"])
    assert exc.value.code == 2 and "Tên gói" in capsys.readouterr().err


@pytest.mark.parametrize("kind", ["speak", "project"])
def test_saved_readings_after_restart(kind, tmp_path, monkeypatch):
    from voice_studio import project_plan as pp
    from voice_studio.runtime import jobs, kind_speak
    from voice_studio.runtime.kinds import JobContext, get_kind

    monkeypatch.setattr(kind_speak, "OUTPUTS_DIR", tmp_path)
    monkeypatch.setattr(pp, "PROJECTS", tmp_path / "projects")
    text = "Kỳ thi V-ACT và từ WILL."
    data = dict(client_request_id="terms", kind=kind, voice="demo")
    if kind == "project":
        path = pp.PROJECTS / "demo/project.json"
        path.parent.mkdir(parents=True)
        path.write_bytes(pp.encode(dict(voice=dict(provider="studio", name="demo", **READINGS),
                                        scenes=[dict(id="s", narration=text)])))
        plan = pp.plan("demo")
        assert "vi ác" in plan.lines()[0]["normalized"]
        data.update(slug="demo", plan_id=plan.view["plan_id"])
    else:
        data.update(text=text, **READINGS)
    handler = get_kind(kind)
    request = handler.request_model.model_validate(data).model_dump(exclude_none=True)
    job = jobs.JobStore().enqueue(request)
    with jobs.JobStore()._db() as db:
        saved = json.loads(db.execute("SELECT request FROM jobs WHERE job_id=?", (job["job_id"],)).fetchone()[0])
    assert saved["terms"] == READINGS["terms"] and saved["packs"] == READINGS["packs"]

    class Captured(Exception):
        pass

    def capture(**kwargs):
        assert kwargs["terms"] == load_terms(**READINGS)
        raise Captured

    with pytest.raises(Captured):
        handler.run(JobContext("demo", saved, SimpleNamespace(synthesize=capture),
                               lambda: False, lambda e: None, lambda c: None))
