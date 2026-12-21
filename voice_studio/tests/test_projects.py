"""Project acceptance on 71 synthetic scenes. No real jobs, profiles or models."""
from types import SimpleNamespace

import numpy as np
import pytest
import soundfile as sf
from fastapi import FastAPI
from fastapi.testclient import TestClient

from voice_studio import project_plan as pp
from voice_studio.routers import feature_routers
from voice_studio.runtime.kinds import JobContext, get_kind

SLUG = "empire-62-hinh-hoc"
URL = "/v1/projects/" + SLUG


class Fake:
    def __init__(self, seconds=.2):
        self.calls = []
        self.seconds = seconds

    def synthesize(self, *, selected_chunks, out_dir, **kwargs):
        self.calls.extend(ch.raw_text for ch in selected_chunks)
        out_dir.mkdir(parents=True)
        items = []
        for i, ch in enumerate(selected_chunks):
            path = out_dir / f"{i}.wav"
            sf.write(path, np.full(round(48000 * self.seconds), .1), 48000)
            items.append(dict(index=i, normalized_text=ch.normalized.voxcpm_text,
                              selected=dict(file=path.name, asr_text="Máy chép", duration_sec=self.seconds)))
        manifest = out_dir / "manifest.json"
        manifest.write_bytes(pp.encode(dict(chunks=items, voice_profile=dict(voice_id="test"))))
        return SimpleNamespace(manifest_path=manifest)


class Forbidden:
    def synthesize(self, **kwargs):
        pytest.fail("Không được gọi TTS")


def run(engine, locked=True, *, slug=SLUG):
    view = pp.plan(slug, locked=locked).view
    kind = get_kind("project")
    req = kind.request_model(client_request_id="test", kind="project", slug=slug, locked=locked,
                             plan_id=view["plan_id"]).model_dump()
    return kind.run(JobContext("test", req, engine, lambda: False, lambda e: None, lambda c: None))


@pytest.fixture
def project(monkeypatch, tmp_path):
    monkeypatch.setattr(pp, "PROJECTS", tmp_path / "projects")
    path = tmp_path / "projects" / SLUG / "project.json"
    path.parent.mkdir(parents=True)
    scenes = [dict(id="hook" if not i else f"s{i}", kind="points", narration="Diện tích hình vuông.",
                   sfx_cues=[dict(type="ding", t=.05)]) for i in range(71)]
    scenes[14]["narration"] += " Cạnh nhân cạnh."
    path.write_bytes(pp.encode(dict(slug=SLUG, title="Hình học", fps=30, scenes=scenes,
                                    voice=dict(provider="studio", name="test"), music=dict(volume=.2))))
    build = tmp_path / "work" / SLUG / "build.json"
    build.parent.mkdir(parents=True)
    build.write_bytes(pp.encode(dict(scenes=[dict(id=sc["id"], start=i * 1.7333, duration=1.7333)
                                             for i, sc in enumerate(scenes)])))
    app = FastAPI()
    for router in feature_routers():
        app.include_router(router)
    return TestClient(app), path


@pytest.fixture
def pronunciation_project(project, tmp_path, monkeypatch):
    from voice_studio.api_voice_config import voice_config_router
    from voice_studio.routers import lexicon
    from voice_studio.runtime import job_config

    api, path = project
    voices = tmp_path / "voices"
    (voices / "test").mkdir(parents=True)
    (voices / "test/profile.json").write_bytes(b"{}")
    monkeypatch.setattr(lexicon, "REPO_ROOT", tmp_path)
    monkeypatch.setattr(lexicon, "VOICES_DIR", voices)
    monkeypatch.setattr(job_config, "VOICES_DIR", voices)
    api.app.include_router(voice_config_router(lambda: voices))
    doc = pp.read(path)
    doc["scenes"] = doc["scenes"][:2]
    doc["scenes"][0]["narration"] = "Sao sáng."
    path.write_bytes(pp.encode(doc))
    run(Fake())
    return api, dict(scope=f"project:{SLUG}", pattern="Sao", replacement="trăng")


def test_project_lexicon_impact_preview_plan_and_rebuild(pronunciation_project):
    api, entry = pronunciation_project
    previous = api.get(URL).json()
    impact = api.post("/v1/lexicon/impact", json=dict(project=SLUG, entry=entry)).json()
    assert impact["affected"] == [dict(scene_id="hook", index=0, raw_text="Sao sáng.",
                                       before="Sao sáng.", after="Trăng sáng.")]
    saved = api.post("/v1/lexicon", json=entry)
    assert saved.status_code == 201
    preview = api.post("/v1/text/preview", json=dict(voice="test", project=SLUG, text="Sao sáng.")).json()
    assert preview["normalized"] == impact["affected"][0]["after"]
    view = api.get(URL).json()
    first, second = [s["lines"][0] for s in view["scenes"]]
    assert first["normalized"] == preview["normalized"]
    assert (first["action"], second["action"]) == ("resynth", "reuse")
    assert view["plan_id"] != previous["plan_id"]

    engine = Fake()
    run(engine)
    assert engine.calls == ["Sao sáng."]
    chunks = pp.read(pp.output(SLUG) / "manifest.json")["chunks"]
    assert chunks[0]["normalized_text"] == preview["normalized"]
    assert chunks[1]["take_id"] == second["take_id"]
    assert api.get(URL).json()["counts"] == {"reuse": 2}

    assert api.delete("/v1/lexicon/" + saved.json()["id"]).status_code == 200
    restored = api.get(URL).json()
    assert restored["scenes"][0]["lines"][0]["normalized"] == "Sao sáng."
    assert restored["counts"] == {"resynth": 1, "reuse": 1}


def test_project_lexicon_scopes(pronunciation_project):
    api, entry = pronunciation_project
    other = pp.PROJECTS / "other/project.json"
    other.parent.mkdir()
    other.write_bytes(pp.encode(dict(pp.read(pp.project_path(SLUG)), slug="other")))
    run(Fake(), locked=False, slug="other")
    baseline = api.get("/v1/projects/other").json()
    assert api.post("/v1/lexicon", json=entry).status_code == 201
    assert api.get("/v1/projects/other").json() == baseline
    for scope, word in [("global", "mưa"), ("voice:other", "gió")]:
        assert api.post("/v1/lexicon", json=dict(entry, scope=scope, replacement=word)).status_code == 201
    assert pp.plan(SLUG).lines()[0]["normalized"] == "Trăng sáng."
    assert pp.plan("other").lines()[0]["normalized"] == "Mưa sáng."
    assert api.post("/v1/lexicon", json=dict(entry, scope="voice:test", replacement="nắng")).status_code == 201
    assert pp.plan(SLUG).lines()[0]["normalized"] == "Nắng sáng."


def test_project_lexicon_preserves_stale_pin(pronunciation_project):
    api, entry = pronunciation_project
    store = pp.selections()
    take = store.takes(project_id=SLUG, scene_id="hook")[0]
    store.change(take["scope"], take["take_id"])
    assert api.post("/v1/lexicon", json=entry).status_code == 201
    assert pp.plan(SLUG).lines()[0]["pinned"]
    view = api.get(URL).json()
    edited = api.post(URL + "/save", json=dict(revision=view["revision"], locked=True,
                                              edits={"hook": {"narration": "Sao rất sáng."}})).json()
    line = edited["scenes"][0]["lines"][0]
    assert line["stale"] and line["normalized"] == "Trăng rất sáng."
    run(Fake())
    pin, = store.pins(SLUG)
    assert pin["stale"] and pin["take_id"] == take["take_id"]


def test_one_sentence_only_locked_real_wav(project):
    api, path = project
    assert api.get("/v1/projects").json()["projects"][0]["scene_count"] == 71
    run(Fake())
    original = path.read_bytes()
    view = api.get(URL).json()
    assert view["scenes"][0]["lines"][0]["asr"] == "Máy chép"
    body = dict(revision=view["revision"], locked=True,
                edits={"s14": {"narration": "Diện tích hình vuông. Độ dài cạnh nhân chính nó."}})
    preview = api.post(URL + "/plan", json=body)
    assert preview.status_code == 200, preview.text
    assert preview.json()["counts"] == {"reuse": 71, "resynth": 1}
    assert path.read_bytes() == original and not path.with_suffix(".json.bak").exists()
    assert api.post(URL + "/save", json=body).status_code == 200
    assert path.with_suffix(".json.bak").read_bytes() == original
    assert api.post(URL + "/save", json=body).status_code == 409
    assert pp.read(path)["scenes"][14]["sfx_cues"]
    engine = Fake(.36)
    run(engine)
    assert engine.calls == ["Độ dài cạnh nhân chính nó."]
    active = pp.read(pp.output(SLUG) / "manifest.json")
    assert not list(pp.output(SLUG).glob("runs/*/generated/manifest.json"))
    samples, sr = sf.read(active["audio"]["wav"])
    assert abs(len(samples) / sr - 71 * 1.7333) < 1 / 30
    for i, scene in enumerate(active["scenes"].values()):
        assert abs(scene["start"] - i * 1.7333) < 1 / 30
        start = round(i * 1.7333 * sr)
        # Broadcast EQ can ring a few samples before a step. Measure the actual onset.
        frame = sr // 30
        origin = max(0, start - frame * 2)
        onset = origin + np.flatnonzero(np.abs(samples[origin:start + frame]) > .05)[0]
        assert abs(onset - start) < frame
    assert pp.plan(SLUG, locked=True).view["counts"] == {"reuse": 72}


def test_display_and_music_never_call_engine(project):
    api, path = project
    run(Fake())
    edit = dict(locked=True, revision=pp.digest(path.read_bytes()), edits={"hook": {"subtitle": "Hình vuông"}})
    result = api.post(URL + "/save", json=edit).json()
    assert result["counts"] == {"reuse": 72}
    assert "hiển thị" in result["scenes"][0]["lines"][0]["reason"]
    run(Forbidden())
    doc = pp.read(path)
    doc["music"]["volume"] = .1
    path.write_bytes(pp.encode(doc))
    assert pp.plan(SLUG, locked=True).view["counts"] == {"remix": 72}
    run(Forbidden())


def test_overflow_keeps_active_and_missing_wave_is_not_reused(project):
    _, path = project
    run(Fake())
    active = pp.output(SLUG) / "manifest.json"
    raw = active.read_bytes()
    doc = pp.read(path)
    doc["scenes"][0]["narration"] = "Câu mới."
    path.write_bytes(pp.encode(doc))
    with pytest.raises(ValueError, match="vượt mốc"):
        run(Fake(2))
    assert active.read_bytes() == raw
    (active.parent / pp.read(active)["chunks"][1]["selected"]["file"]).unlink()
    assert pp.plan(SLUG, locked=True).view["counts"]["resynth"] == 2


def test_pin_and_review(project, monkeypatch, tmp_path):
    api, path = project
    run(Fake())
    line = pp.plan(SLUG).lines()[0]
    if not hasattr(pp.ids, "text_hash"):
        monkeypatch.setattr(pp.ids, "text_hash", lambda text: pp.digest(text.encode()), raising=False)
    pin = dict(scope=dict(line_id=line["line_id"]), text_hash=pp.ids.text_hash(line["text"]),
               take_id="t_other", stale=False)
    take = dict(take_id="t_other", assets=dict(wav="a_other"), duration_sec=.1)
    wav = tmp_path / "outputs" / "other.wav"
    sf.write(wav, np.full(4800, .3), 48000)
    store = SimpleNamespace(db=path, pins=lambda slug: [pin], takes=lambda **kw: [take],
                            asset=lambda aid: wav, update_lines=lambda *args: None)
    monkeypatch.setattr(pp, "selections", lambda: store)
    result = pp.plan(SLUG, edits={"s2": {"narration": "Sửa ở đây."}}, locked=True)
    assert result.lines()[0]["pinned"] and result.sources[0][0] == wav
    assert result.view["counts"]["resynth"] == 1
    doc = pp.read(path)
    doc["scenes"][2]["narration"] = "Sửa ở đây."
    path.write_bytes(pp.encode(doc))
    engine = Fake()
    run(engine)
    assert engine.calls == ["Sửa ở đây."]
    assert pp.plan(SLUG, locked=True).sources[0][0] == wav
    assert pp.plan(SLUG, edits={"hook": {"narration": "Lời khác."}}).lines()[0]["stale"]
    mark = dict(line_id=line["line_id"], marked=True)
    assert api.post(URL + "/review", json=mark).json() == mark
    assert api.get(URL).json()["scenes"][0]["lines"][0]["marked"]
    store.asset = lambda aid: None
    assert api.get(URL).json()["blocked"].startswith("Thiếu bản ghim")
    with pytest.raises(ValueError, match="kế hoạch"):
        run(Forbidden())


def test_media_ids_and_paths(project, tmp_path):
    api, path = project
    video = tmp_path / "output" / (SLUG + ".mp4")
    video.parent.mkdir()
    video.write_bytes(b"test")
    view = api.get(URL)
    assert str(tmp_path.drive) not in view.text
    assert api.get(URL + "/assets/" + view.json()["video_id"], headers={"Range": "bytes=0-1"}).content == b"te"
    assert api.get(URL + "/assets/a_unknown").status_code == 404
    assert api.get("/v1/projects/..%5Coutside").status_code == 404
    assert api.post(URL + "/plan", json={"edits": {"hook": {"voice": "bad"}}}).status_code == 422


def test_voice_pause_and_outdated_job(project):
    api, path = project
    doc = pp.read(path)
    doc["scenes"] = doc["scenes"][:2]
    path.write_bytes(pp.encode(doc))
    run(Fake())
    previous = api.get(URL).json()
    doc["voice"]["pause"] = .4
    path.write_bytes(pp.encode(doc))
    assert api.get(URL).json()["counts"] == {"realign": 2}
    doc["scenes"][1]["voice"] = "other"
    path.write_bytes(pp.encode(doc))
    assert api.get(URL).json()["counts"] == {"realign": 1, "resynth": 1}
    req = dict(kind="project", slug=SLUG, locked=True, plan_id=previous["plan_id"])
    with pytest.raises(ValueError, match="kế hoạch"):
        get_kind("project").run(JobContext("old", req, Forbidden(), lambda: False, lambda e: None, lambda c: None))


def test_legacy_selected_chunk_and_insertion(project):
    api, path = project
    doc = pp.read(path)
    doc["scenes"] = [doc["scenes"][14]]
    path.write_bytes(pp.encode(doc))
    view = api.get(URL).json()
    lines = view["scenes"][0]["lines"]
    folder = pp.output(SLUG)
    (folder / "takes").mkdir(parents=True)
    chunks = []
    for i, line in enumerate(lines):
        ref = f"takes/chunk_{i}.wav"
        sf.write(folder / ref, np.full(4800, .3), 48000)
        chunks.append(dict(index=i, scene_id="s14", raw_text=line["text"], normalized_text=line["normalized"],
                           selected=dict(file=ref, duration_sec=.1)))
    (folder / "manifest.json").write_bytes(pp.encode(dict(voice_profile={"voice_id": "test"}, chunks=chunks)))
    result = pp.plan(SLUG, edits={"s14": {"narration": "Câu mở đầu. " + doc["scenes"][0]["narration"]}})
    assert [line["action"] for line in result.lines()] == ["resynth", "reuse", "reuse"]
    assert [line["line_id"] for line in result.lines()[1:]] == [line["line_id"] for line in lines]
    assert api.get(URL + "/assets/" + result.lines()[1]["asset_id"]).status_code == 200


def test_incomplete_run_cannot_replace_manifest(project):
    _, path = project
    doc = pp.read(path)
    doc["scenes"] = doc["scenes"][:1]
    path.write_bytes(pp.encode(doc))
    run(Fake())
    manifest = pp.output(SLUG) / "manifest.json"
    before = manifest.read_bytes()
    doc["scenes"][0]["narration"] = "Lời thay thế."
    path.write_bytes(pp.encode(doc))

    class MissingWav(Fake):
        def synthesize(self, **kwargs):
            result = super().synthesize(**kwargs)
            (result.manifest_path.parent / "0.wav").unlink()
            return result

    with pytest.raises(ValueError, match="Thiếu tệp"):
        run(MissingWav())
    assert manifest.read_bytes() == before
