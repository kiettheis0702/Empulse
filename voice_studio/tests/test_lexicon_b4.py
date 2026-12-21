"""B4: CPU only, using the W2 HTTP fixture and W5 fake transcript."""
import pytest

from voice_studio import qa
from voice_studio.normalizer import VietnameseTextNormalizer
from voice_studio.tests.test_asr_audio_flags import _score
from voice_studio.tests.test_voice_config import client


@pytest.mark.parametrize("source,spoken", [
    ("B x H", "bê nhân hát"), ("<math>B x H</math>", "bê nhân hát"),
    ("Thể tích bằng B x H.", "thể tích bằng bê nhân hát"),
    ("S = a x b", "ét bằng a nhân bê"),
    ("Diện tích S = a x b", "diện tích ét bằng a nhân bê"),
    ("B × H", "bê nhân hát"), ("B*H", "bê nhân hát"),
    ("<math>B * H</math>", "bê nhân hát"), ("a x b x c", "a nhân bê nhân xê"),
    ("x + 2", "ích cộng hai"), ("2x", "hai ích"), ("x²", "ích bình phương"),
    ("f(x)", "ép ích"), ("x³", "ích lập phương"), ("x = 2", "ích bằng hai"),
    ("2x + 3", "hai ích cộng ba"), ("2 x 3", "hai nhân ba"),
    ("2x3", "hai nhân ba"), ("2 × x", "hai nhân ích"),
    ("x * 2", "ích nhân hai"), ("x x y", "ích nhân y"),
    ("3 x 4 = 12", "ba nhân bốn bằng mười hai"),
    ("14", "mười bốn"), ("ba trừ hai", "ba trừ hai"),
])
def test_source_reading(source, spoken):
    norm = VietnameseTextNormalizer().normalize(source)
    assert qa.normalize_for_compare(norm.voxcpm_text) == spoken
    assert qa.normalize_for_compare(norm.vieneu_text) == spoken
    assert not _score(source, spoken).mismatches
    assert not qa.diff_words(source, spoken, expand_asr=True)


@pytest.mark.parametrize("source", ["B x H", "<math>B x H</math>", "Thể tích bằng B x H."])
def test_preview_times(client, source):
    body = client.post("/v1/text/preview", json={"voice": "my-mic", "text": source}).json()
    assert "bê nhân hát" in body["normalized"].lower()


def test_wrong_variable():
    assert any(m["severity"] == "critical" for m in _score("B x H", "bê ích hát").mismatches)
    assert qa.normalize_for_compare("B x H", expand_asr=True) == "bê nhân hát"


@pytest.mark.parametrize("case", ["missing", "selection", "path"])
def test_private_validation(client, case):
    secret = r"D:\private\file"
    if case == "missing":
        response = client.post("/v1/text/preview", json={"voice": secret})
    else:
        response = client.get("/v1/voices/my-mic/config", params={"selection": "bad" if case == "selection" else secret})
    assert response.status_code == 422
    detail = response.json()["detail"]
    assert isinstance(detail, str) and "không hợp lệ" in detail and "private" not in response.text


BASE = "/v1/lexicon"
RULE = {"pattern": "Sao", "replacement": "trăng", "scope": "project:demo"}


def test_scopes_preview_crud_export(client, tmp_path):
    def preview(project, voice="my-mic", text="Sao sáng."):
        return client.post("/v1/text/preview", json=dict(project=project, voice=voice, text=text)).json()

    voice, project, common = [
        client.post(BASE, json=dict(RULE, scope=scope, replacement=word)).json()
        for scope, word in [("voice:my-mic", "nắng"), ("project:demo", "trăng"), ("global", "mưa")]
    ]
    body = preview("demo")
    assert body["normalized"] == "Nắng sáng."
    assert body["applied"] == [dict(entry_id=voice["id"], before="Sao", after="nắng")]
    assert preview("demo", "Hải Đăng")["normalized"] == "Trăng sáng."
    assert preview("other", "Hải Đăng")["normalized"] == "Mưa sáng."
    assert (tmp_path / "state/lexicon.json").is_file()
    backup = client.get(BASE + "/export").json()
    assert backup["entries"] == [voice, project, common]
    url = f"{BASE}/{voice['id']}"
    assert client.put(url, json=dict(voice, replacement="gió")).json()["id"] == voice["id"]
    assert preview("demo")["normalized"] == "Gió sáng."
    assert client.delete(url).json()["id"] == voice["id"]
    assert client.get(url).status_code == 404
    assert preview("demo")["normalized"] == "Trăng sáng."
    assert client.post(BASE + "/import", json=backup).json() == backup
    assert client.get(url).json() == voice


def test_context_regex_and_asr_separation(client):
    entries = [
        dict(pattern=r"\b[BK]\b", regex=True, replacement="ba", context="formula"),
        dict(pattern="B", replacement="bốn", context="text", lang="vi"),
        dict(pattern="B", replacement="bee", lang="en"),
        dict(pattern="mưa", replacement="nắng"),
    ]
    for rule in entries:
        assert client.post(BASE, json=rule).status_code == 201
    norm = VietnameseTextNormalizer()
    res = norm.normalize("B và B x H, <en>B</en>.", voice_id="my-mic")
    assert [e["after"] for e in res.applied] == ["bốn", "ba", "bee"]
    assert norm.normalize("<math>K</math>").applied[0]["after"] == "ba"
    assert norm.normalize("mưa").voxcpm_text == "Nắng"
    assert qa.normalize_for_compare("mưa", expand_asr=True) == "mưa"
    assert qa.normalize_for_compare("5kg", expand_asr=True) == "năm ki lô gam"


def test_impact_no_synthesis(client, tmp_path, monkeypatch):
    import json
    from voice_studio import pipeline
    from voice_studio.routers import lexicon
    monkeypatch.setattr(lexicon, "REPO_ROOT", tmp_path)
    monkeypatch.setattr(lexicon, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(pipeline, "_make_engine", lambda *a: pytest.fail("engine"))
    monkeypatch.setattr(pipeline.VoiceStudioPipeline, "synthesize", lambda *a, **k: pytest.fail("TTS"))
    data = dict(voice={"name": "my-mic"}, scenes=[
        dict(id="one", narration="Sao sáng. Trời xanh.", text="Sao sáng."),
        dict(id="two", narration="Trời mưa.", text="Sao"),
    ])
    for slug in ("demo", "other"):
        path = tmp_path / "projects" / slug / "project.json"
        path.parent.mkdir(parents=True)
        path.write_text(json.dumps(data))
    url = BASE + "/impact"
    req = dict(project="demo", entry=RULE)
    body = client.post(url, json=req).json()
    assert body["total"] == 3
    assert body["affected"] == [dict(scene_id="one", index=0, raw_text="Sao sáng.",
                                     before="Sao sáng.", after="Trăng sáng.")]
    assert client.post(url, json=dict(req, project="other")).json()["affected"] == []
    assert client.get(BASE).json()["entries"] == []
    saved = client.post(BASE, json=RULE).json()
    assert client.post(url, json=dict(req, entry=saved)).json()["affected"] == []
    changed = dict(saved, replacement="gió")
    assert client.post(url, json=dict(req, entry=changed)).json()["affected"][0]["after"] == "Gió sáng."
    assert client.post(url, json=dict(req, entry=saved, remove=True)).json()["affected"][0]["after"] == "Sao sáng."


def test_invalid_inputs_preserve_state(client, tmp_path, monkeypatch):
    from voice_studio import lexicon
    assert client.post(BASE, json=RULE).status_code == 201
    backup = client.get(BASE).json()
    for path, data in [
        ("", dict(RULE, regex=True, pattern="[")), ("", dict(RULE, note=r"D:\private")),
        ("/import", dict(version=9, entries=[])), ("/import", dict(version=1, entries=backup["entries"] * 2)),
        ("/impact", dict(project="../demo", entry=RULE)),
    ]:
        res = client.post(BASE + path, json=data)
        assert res.status_code == 422 and isinstance(res.json()["detail"], str) and "private" not in res.text
    def fail(*args):
        raise OSError(r"D:\private")
    monkeypatch.setattr(lexicon.os, "replace", fail)
    res = client.post(BASE, json=RULE)
    assert res.status_code == 503 and "private" not in res.text
    assert client.get(BASE).json() == backup
    assert len(list((tmp_path / "state").glob("*"))) == 1


def test_preview_path_and_url(client):
    def preview(text):
        return client.post("/v1/text/preview", json=dict(voice="my-mic", text=text))

    assert preview("https://example.vn").status_code == 200
    response = preview(r"Tệp D:\private\abc")
    assert response.status_code == 422 and "private" not in response.text


@pytest.mark.parametrize("engine", ["voxcpm2", "vieneu"])
@pytest.mark.parametrize("side", ["pipeline", "dub"])
def test_pipeline_and_dub_signatures(client, tmp_path, monkeypatch, engine, side):
    import json
    from types import SimpleNamespace
    from voice_studio import pipeline, dubbing
    from voice_studio.voice_config import resolve_voice
    profile = SimpleNamespace(voice_id="my-mic", dir=tmp_path / "my-mic", lora_path=None,
                              extra={}, prompt_text="", prompt_wav="", reference_wav="")
    monkeypatch.setattr(pipeline, "resolve_or_enroll_voice", lambda *a, **k: profile)
    monkeypatch.setattr(dubbing, "VOICES_DIR", tmp_path)
    pipe = pipeline.VoiceStudioPipeline()
    resolved = resolve_voice("my-mic", voices_dir=tmp_path)
    cfg = pipeline.SynthesisConfig(engine=engine)
    cues = [dubbing.CueEntry("one", 0, 1, "Sao sáng."), dubbing.CueEntry("two", 1, 2, "Trời xanh.")]
    pj = tmp_path / "demo/project.json"
    pj.parent.mkdir()
    pj.write_text(json.dumps(dict(scenes=[dict(id=c.id, narration=c.text) for c in cues])))
    original = pipe.chunker.chunk_scenes
    keys = []

    class StopBeforeEngine(Exception):
        pass

    def capture(*args, **kwargs):
        keys[:] = [pipeline._take_cache_key(None, cfg, ch, profile, 123, 1.5)
                   for ch in original(*args, **kwargs)]
        raise StopBeforeEngine

    monkeypatch.setattr(pipe.chunker, "chunk_scenes", capture)

    def signatures():
        with pytest.raises(StopBeforeEngine):
            pipe.synthesize_project(pj, voice="my-mic", config=cfg)
        cache = dubbing._prepare_dub_cache(
            cues, tmp_path, profile, voice_id="my-mic", voice_fp="", qa_ver="", engine_name=engine,
            style_preset="studio", resolved=resolved, raw=dict(project="demo"), force_cues=set(), read_only=True)
        return keys.copy() if side == "pipeline" else cache.signatures

    before = signatures()
    entry = client.post(BASE, json=RULE).json()
    after = signatures()
    assert before[0] != after[0] and before[1] == after[1]
    client.put(f"{BASE}/{entry['id']}", json=dict(entry, note="Chỉ ghi chú"))
    assert signatures() == after


@pytest.mark.parametrize("source", ["B x H", "<math>B x H</math>"])
@pytest.mark.parametrize("pattern,replacement,spoken", [
    ("B", "bốn", "Bốn nhân hát"), ("B x H", "bê nhân hát", "Bê nhân hát"),
])
def test_formula_rule_keeps_operator(client, source, pattern, replacement, spoken):
    response = client.post(BASE, json=dict(pattern=pattern, replacement=replacement, context="formula"))
    assert response.status_code == 201
    result = VietnameseTextNormalizer().normalize(source)
    assert result.voxcpm_text == spoken
    assert result.applied[0]["before"] == pattern


def test_scene_voice_and_preview_project(client):
    from voice_studio.chunker import ProsodicChunker
    client.post(BASE, json=RULE)
    client.post(BASE, json=dict(RULE, scope="voice:guest", replacement="mưa"))
    norm = VietnameseTextNormalizer(project="demo")
    outputs = ProsodicChunker(norm).chunk_scenes([("a", "Sao sáng.", "guest"), ("b", "Sao sáng.")])
    assert [c.normalized.voxcpm_text for c in outputs] == ["Mưa sáng.", "Trăng sáng."]
    body = client.post("/v1/text/preview", json=dict(text="Sao sáng.", voice="my-mic", project="other")).json()
    assert body["applied"] == [] and body["normalized"] == "Sao sáng."
