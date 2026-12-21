"""B1 regression tests with deterministic CPU audio and local files only."""
import json

import numpy as np
import pytest
import soundfile as sf
from fastapi import FastAPI
from fastapi.testclient import TestClient

from voice_studio import cli, config, ids, project_plan as pp
from voice_studio.library import api
from voice_studio.library.index import Library
from voice_studio.routers import feature_routers
from voice_studio.runtime.errors import JobCancelled
from voice_studio.selections import Selections
from voice_studio.tests.test_compare import pair
from voice_studio.tests.test_dubbing_cache import _setup
from voice_studio.tests.test_projects import Fake, Forbidden, SLUG, URL, project, run


@pytest.fixture
def approved(tmp_path, monkeypatch, offline_dub):
    state = _setup(tmp_path, monkeypatch)
    folder = tmp_path / "outputs/dub"
    spec = state["spec"]
    data = json.loads(spec.read_text("utf8"))
    data.update(job_dir=str(folder), out_mp4=str(tmp_path / "outputs/out.mp4"))
    spec.write_text(json.dumps(data), "utf8")
    state["db"].dub_video_from_spec(spec, max_takes=1)
    active = folder / "manifest.json"
    active.write_text(json.dumps(dict(json.loads(active.read_text("utf8")), human_listening_approved=True)), "utf8")
    data["cues"][0]["text"] = "Lời hoàn toàn khác."
    data["cues"][1]["text"] = "Chào tạm biệt."
    return state["db"], spec, data, folder


def test_qa01_cancel_after_subtitles(approved, monkeypatch):
    db, spec, data, folder = approved
    spec.write_text(json.dumps(data), "utf8")
    old = {p: p.read_bytes() for p in spec.parent.rglob("*") if p.is_file() and "chunk_cache" not in p.parts}
    assert len(list(folder.rglob("chunk_*best*.wav"))) >= 2
    written = []
    export = db.export_srt

    def record(*args, **kwargs):
        written.append(export(*args, **kwargs))
        return written[-1]

    monkeypatch.setattr(db, "export_srt", record)
    with pytest.raises(JobCancelled):
        db.dub_video_from_spec(spec, max_takes=1, cancel_check=lambda: bool(written))
    assert written
    assert [p.name for p, raw in old.items() if not p.exists() or p.read_bytes() != raw] == []


def test_qa02_separate_draft_and_approved(approved):
    db, spec, data, folder = approved
    data["cues"][0]["end"] = .55
    data["cues"][1]["start"] = .65
    spec.write_text(json.dumps(data), "utf8")
    draft = db.dub_video_from_spec(spec, max_takes=1)
    assert draft["kept_approved_output"]
    rows = Library(spec.parent, spec.parent / "repo").history()["items"]
    assert len(rows) == 2
    old, new = sorted(rows, key=lambda row: row["clipped_cue_count"])
    assert old["status"] == "done" and old["clipped_cue_count"] == 0
    assert new["status"] == "partial" and new["clipped_cue_count"] == 1
    assert "hoàn toàn" in new["text"] and old["text"] != new["text"]
    for key in ("wav", "mp4"):
        assert new["assets"][key] and old["assets"][key] != new["assets"][key]
    assert new["assets"]["mp4"] == ids.asset_id(draft["out_mp4"], spec.parent)


def client():
    app = FastAPI()
    for router in [api.router, *feature_routers()]:
        app.include_router(router)
    return TestClient(app)


def test_export_pin_restart_isolation_undo_and_stale(project, tmp_path, monkeypatch):
    c, path = project
    monkeypatch.setattr(api, "library", Library(tmp_path, tmp_path / "projects"))
    doc = pp.read(path)
    doc["scenes"] = doc["scenes"][:2]
    path.write_bytes(pp.encode(doc))
    first = run(Fake())
    store = Selections(tmp_path)
    a, = store.takes(history_id=first["history_id"], scene_id="hook")
    other, = store.takes(scene_id="s1")
    scope = a["scope"]

    def register(label):
        wav = pp.output(SLUG) / (label + ".wav")
        sf.write(wav, np.ones(4800) * .15, 48000)
        return store.register_take(wav, run_id=label, scope=scope, text=a["text"], duration_sec=.1)

    def pin(t):
        res = c.put("/v1/pins", json=dict(t["scope"], take_id=t["take_id"], reason="Nghe rõ"))
        assert res.status_code == 200, res.text
        return res.json()

    pin(other)
    pin(a)
    b = register("B")
    assert pin(b)["previous"] == [a["take_id"]]
    third = register("C")
    register("D")
    c = client()
    assert len(c.get("/v1/takes", params=scope).json()["takes"]) == 4
    assert c.get("/v1/assets/" + b["assets"]["wav"], headers={"Range": "bytes=0-3"}).content == b"RIFF"
    assert c.put("/v1/pins", json=dict(scope, take_id=other["take_id"])).status_code == 409
    assert c.put("/v1/pins", json=dict(scope, take_id="missing")).status_code == 404
    assert c.put("/v1/pins", json={}).status_code == 400
    assert c.get("/v1/pins").status_code == 400
    assert "detail" in c.get("/v1/pins").json()

    def exported():
        result = run(Forbidden())
        active = pp.read(pp.output(SLUG) / "manifest.json")
        assert api.library.detail(result["history_id"])["assets"]["wav"] == ids.asset_id(active["audio"]["wav"], tmp_path)
        return [item["take_id"] for item in active["chunks"]]

    assert exported() == [b["take_id"], other["take_id"]]
    pin(third)
    assert exported() == [third["take_id"], other["take_id"]]
    assert c.post("/v1/pins/undo", json=scope).json()["take_id"] == b["take_id"]
    assert exported() == [b["take_id"], other["take_id"]]
    assert c.delete("/v1/pins", params=scope).json() is None
    assert c.post("/v1/pins/undo", json=scope).json()["take_id"] == b["take_id"]
    body = dict(revision=pp.digest(path.read_bytes()), edits={"hook": {"narration": "Lời thay thế."}})
    view = c.post(URL + "/save", json=body).json()
    edited = view["scenes"][0]["lines"][0]
    assert edited["line_id"] == scope["line_id"] and edited["stale"] and not edited["pinned"]
    assert edited["action"] == "resynth"
    pins = c.get("/v1/pins", params={"project_id": SLUG}).json()["pins"]
    assert [p["scope"] for p in pins if p["stale"]] == [scope]
    assert len(api.library.history()["items"]) == 4
    alias = ids.history_id(pp.output(SLUG) / "manifest.json", tmp_path / "outputs")
    assert api.library.detail(alias)["history_id"] == api.library.history()["items"][0]["history_id"]


def test_reconcile_duplicate_edit_and_insert():
    original = ["Một", "Hai", "Hai"]
    keys = ids.reconcile_lines("p", "s", original, [])
    assert len(set(keys)) == 3
    edited = ["Khác", "Hai", "Hai"]
    assert ids.reconcile_lines("p", "s", edited, list(zip(keys, original))) == keys
    inserted = ids.reconcile_lines("p", "s", ["Một", *edited], list(zip(keys, edited)))
    assert inserted[1:] == keys and inserted[0] not in keys


def test_compare_and_favorites_backup(pair, tmp_path):
    c = client()
    store = Selections(tmp_path)
    scope = dict(project_id="p", scene_id="s", line_id="l")
    takes = [store.register_take(api.library.asset(r["assets"]["wav"]), run_id="x", scope=scope,
                                 text=r["text"], history_id=r["history_id"]) for r in pair]
    body = dict(scope=scope, history_ids=[r["history_id"] for r in pair])
    comparison = c.post("/v1/compare", json=body).json()
    url = "/v1/compare/" + comparison["session_id"] + "/choice"
    assert c.post(url, json=dict(winner="B", reason="Rõ")).is_success
    winner = next(t for t in takes if t["assets"]["wav"] == comparison["items"][1]["asset_id"])
    assert store.pins("p")[0]["take_id"] == winner["take_id"]
    hid = pair[0]["history_id"]
    assert c.put("/v1/favorites/" + hid).json()["history_ids"] == [hid]
    assert c.put("/v1/favorites/unknown").status_code == 404
    backup = str(tmp_path / "selections.json")
    assert cli.main(["selections", "export", backup]) == 0
    assert c.delete("/v1/favorites/" + hid).json()["history_ids"] == []
    assert c.post("/v1/pins/undo", json=scope).json() is None
    assert cli.main(["selections", "import", backup]) == 0
    assert client().get("/v1/favorites").json()["history_ids"] == [hid]
    assert store.pins("p")[0]["reason"] == "Rõ"
    assert api.library.db != store.db
    api.library.db.unlink()
    assert store.pins("p")[0]["take_id"] == winner["take_id"]


def test_prune_and_temp_protect_pins_and_active(tmp_path):
    store = Selections(tmp_path)
    scope = dict(project_id="p", scene_id="s", line_id="l")
    cache = tmp_path / "cache/takes"
    cache.mkdir(parents=True)
    for name in ("pinned", "active", "remove"):
        (cache / (name + ".wav")).write_bytes(b"test")
        (cache / (name + ".json")).write_text("{}")
    temp = tmp_path / "temp/vidgen_sc_test"
    temp.mkdir(parents=True)
    for path in (temp / "t.wav", cache / "pinned.wav"):
        path.write_bytes(b"test")
        take = store.register_take(path, run_id="x", text="Chào", scope=scope)
        store.change(scope, take["take_id"])
    folder = tmp_path / "outputs/test"
    folder.mkdir(parents=True)
    (folder / "manifest.json").write_text(json.dumps(dict(chunks=[dict(selected={"cache_key": "active"})])))
    for dry in (True, False):
        report = config.prune_takes_cache(older_than_days=0, dry_run=dry)
        assert report["kept_pinned"] == report["kept_referenced"] == report["removed_takes"] == 1
    assert sorted(p.stem for p in cache.glob("*.wav")) == ["active", "pinned"]
    assert config.clean_temp_dir(older_than_hours=0)["kept_pinned"] == 1
    assert (temp / "t.wav").is_file()


@pytest.mark.parametrize("project_mode", [False, True])
def test_cancel_third_and_resume_pipeline(tmp_path, monkeypatch, offline_dub, project_mode):
    from types import SimpleNamespace
    from voice_studio import pipeline as pl
    from voice_studio.engines.base import SynthesisConfig

    state = _setup(tmp_path, monkeypatch)
    create = pl._make_engine
    monkeypatch.setattr(pl, "_make_engine", lambda cfg, prof, profiles: create(cfg, prof))
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(pl, "release_gpu_memory", lambda: None)
    monkeypatch.setattr(pl, "PronunciationReranker", state["db"].PronunciationReranker)
    monkeypatch.setattr(config, "check_hardware", lambda **kwargs: SimpleNamespace(cuda_available=False))
    cfg = SynthesisConfig(candidates_per_chunk=1, enable_asr_rerank=False)
    sentences = ["Chào buổi sáng.", "Hôm nay trời đẹp.", "Chúng mình đi chơi.", "Hẹn gặp lại nhé."]
    folder = tmp_path / "outputs" / ("project-x" if project_mode else "speak-x")
    opts = dict(voice="test", config=cfg, out_dir=folder)
    if project_mode:
        opts.update(project_id="x", scenes=[(f"s{i}", text) for i, text in enumerate(sentences)])
    else:
        opts.update(text=" ".join(sentences))
    pipeline = pl.VoiceStudioPipeline()
    with pytest.raises(JobCancelled):
        pipeline.synthesize(**opts, cancel_check=lambda: len(state["synth"]) == 3)
    assert len(list((tmp_path / "cache/takes").glob("*.wav"))) == 3
    assert not (folder / "manifest.json").exists()
    state["synth"].clear()
    result = pipeline.synthesize(**opts)
    assert len(state["synth"]) == 1
    if not project_mode:
        return
    old = {p: p.read_bytes() for p in result.job_dir.rglob("*") if p.is_file()}
    assert len(list((result.job_dir / "takes").glob("*.wav"))) == 4
    store = Selections(tmp_path)
    take, = store.takes(project_id="x", scene_id="s0")
    store.change(take["scope"], take["take_id"])
    next_run = pipeline.synthesize(**opts)
    assert next_run.job_dir != result.job_dir
    assert all(path.read_bytes() == raw for path, raw in old.items())
    active = pp.read(folder / "manifest.json")
    assert active["run_id"] == next_run.job_dir.name
    assert active["chunks"][0]["take_id"] == take["take_id"]
    assert all((folder / row["selected"]["file"]).is_file() for row in active["chunks"])
    assert config.prune_takes_cache(older_than_days=0)["kept_pinned"] == 1


def test_publish_rollback_and_legacy_history(tmp_path, monkeypatch):
    from voice_studio.selections import runs
    folder = tmp_path / "outputs/dub"
    run_dir = folder / "runs/new"
    run_dir.mkdir(parents=True)
    mp4, srt = folder / "video.mp4", folder / "video.srt"
    active = folder / "manifest.json"
    active.write_bytes(pp.encode(dict(kind="dub", out_mp4=str(mp4), out_srt=str(srt), text="Cũ")))
    for target in (mp4, srt):
        target.write_bytes(b"old")
        (run_dir / target.name).write_bytes(b"new")
    lib = Library(tmp_path, tmp_path / "projects")
    old_hid = lib.history()["items"][0]["history_id"]
    doc = dict(run_id="new", kind="dub", text="Mới", mp4=str(run_dir / mp4.name), srt=str(run_dir / srt.name))
    aliases = {mp4: run_dir / mp4.name, srt: run_dir / srt.name}
    replace = runs.os.replace

    def fail(src, dest):
        if dest == srt:
            raise PermissionError("Đang mở tệp.")
        replace(src, dest)

    with pytest.raises(JobCancelled):
        runs.publish(folder, run_dir, doc, aliases, cancel_check=lambda: True)
    assert mp4.read_bytes() == srt.read_bytes() == b"old"
    with monkeypatch.context() as patch:
        patch.setattr(runs.os, "replace", fail)
        with pytest.raises(PermissionError):
            runs.publish(folder, run_dir, doc, aliases)
    assert pp.read(active)["text"] == "Cũ"
    assert mp4.read_bytes() == srt.read_bytes() == b"old"
    assert not (run_dir / "manifest.json").exists()
    assert not list(folder.glob("runs/*/manifest.json"))
    runs.publish(folder, run_dir, doc, aliases)
    assert mp4.read_bytes() == srt.read_bytes() == b"new"
    assert lib.history()["total"] == 2
    item = lib.detail(old_hid)
    assert item["text"] == "Cũ"
    assert lib.asset(item["assets"]["mp4"]).read_bytes() == b"old"


def test_backup_rejects_invalid_data_without_losing_choices(tmp_path):
    store = Selections(tmp_path)
    snapshot = tmp_path / "snapshot.json"
    store.favorites("h_1234567890abcdef", True)
    store.backup(snapshot)
    data = pp.read(snapshot)
    data["favorites"] = []
    data["choices"] = [[1, "p", "s", "line", "t_missing", None, "date"]]
    snapshot.write_bytes(pp.encode(data))
    assert cli.main(["selections", "import", str(snapshot)]) == 1
    assert store.favorites() == ["h_1234567890abcdef"]


def test_dub_pinned_version_survives_cache_change(approved, monkeypatch):
    from voice_studio import pipeline
    db, spec, _, folder = approved
    store = Selections(spec.parent)
    first = pp.read(folder / "manifest.json")
    tid = first["chunk_details"][0]["take_id"]
    original = next(t for t in store.takes() if t["take_id"] == tid)
    store.change(original["scope"], tid)
    old_audio = store.asset(original["assets"]["wav"]).read_bytes()
    for path in (folder / "chunk_cache").glob("*.wav"):
        sf.write(path, np.zeros(48000), 48000)
    monkeypatch.setattr(pipeline, "_make_engine", lambda *a: pytest.fail("Không được tạo lại câu đã ghim"))
    db.dub_video_from_spec(spec, max_takes=1)
    active = pp.read(folder / "manifest.json")
    assert active["run_id"] != first["run_id"]
    assert active["chunk_details"][0]["take_id"] == tid
    assert (folder / active["chunk_details"][0]["file"]).read_bytes() == old_audio
    assert pp.read(folder / "runs" / active["run_id"] / "previous.json")["human_listening_approved"]
    assert len(Library(spec.parent, spec.parent / "repo").history()["items"]) == 2
