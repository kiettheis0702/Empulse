"""Offline API regressions for job-local dub progress and pin scopes."""
import json
from pathlib import Path
import threading
import time
from unittest.mock import Mock

import numpy as np
import pytest

from voice_studio import dubbing, ids, pipeline
from voice_studio.runtime import job_progress_dir
from voice_studio.runtime.errors import JobCancelled
from voice_studio.runtime.jobs import JobStore
from voice_studio.tests.test_dub_api import (
    _build, _pin, _take, _wait, confirmed, plan, studio, upload,
)


def _request(client, cues=None, suffix=b""):
    table = dict(base_tempo=1, max_tempo=1, cues=cues or [["a", 0, 1.9, "Sao sáng."]])
    return dict(voice="test-dub-voice", cues_upload_id=upload(
        client, "a.json", json.dumps(table).encode() + suffix))


def _stop(client, req, monkeypatch, boundary, action="pause"):
    """Stop before the Nth occurrence of a stage, including retries within a chunk."""
    reached, release = threading.Event(), threading.Event()
    checkpoint = dubbing.checkpoint
    stages = []

    def stop(cancel, progress, stage, done, total):
        stages.append(stage)
        if (stage, stages.count(stage)) == boundary:
            reached.set()
            if action == "interrupt":
                raise JobCancelled()
            assert release.wait(15)
        checkpoint(cancel, progress, stage, done, total)

    with monkeypatch.context() as patch:
        patch.setattr(dubbing, "checkpoint", stop)
        post = client.post("/v1/jobs", json=confirmed(req, plan(client, req)))
        assert post.status_code == 202, post.text
        jid = post.json()["job_id"]
        try:
            assert reached.wait(15), stages
            if action != "interrupt":
                assert client.post(f"/v1/jobs/{jid}/{action}").status_code == 200
        finally:
            release.set()
        job = _wait(client, jid)
        assert job["state"] == dict(pause="paused", interrupt="interrupted", cancel="cancelled")[action], job
    return jid


def _continue(client, jid, retry=False):
    assert client.post(f"/v1/jobs/{jid}/" + ("retry" if retry else "resume")).status_code == 200
    job = _wait(client, jid)
    assert job["state"] == "done", job
    return job["result"]


def _report(client, result):
    return client.get("/v1/dub/" + result["history_id"] + "/report").json()["cues"]


def _manifest(tmp_path):
    return json.loads(next(tmp_path.glob("outputs/*/manifest.json")).read_bytes())


def _assert_progress_removed(jid):
    # The worker commits the terminal state before deleting the private journal.
    root = job_progress_dir(jid)
    deadline = time.monotonic() + 10  # rmtree can lag under a full-suite load
    while root.exists() and time.monotonic() < deadline:
        time.sleep(.01)
    assert not root.exists()


def test_terminal_dub_progress_cleanup_without_source_files():
    # Exercise the store directly, without an HTTP request or a live worker.
    store = JobStore()
    for status in ("done", "failed", "cancelled"):
        jid = store.enqueue(dict(kind="dub", client_request_id=status))["job_id"]
        assert store.claim(jid)
        store.finish(jid, status)
        root = job_progress_dir(jid)
        root.mkdir(parents=True)
        (root / "orphan").touch()
        JobStore()
        assert not root.exists()


@pytest.mark.parametrize("size,window", [(8, .6), (251, .6), (252, .6), (256, .6), (256, 1.9)])
def test_long_cue_clip_and_pin(studio, tmp_path, size, window):
    client, state = studio
    cid = "a" * size
    req = _request(client, [[cid, 0, window, "Sao sáng."]])
    first = _build(client, req, "first")
    clipped = window == .6
    assert first["export_ok"] == (not clipped)
    assert first["clipped_cues"] == ([cid] if clipped else [])
    assert _report(client, first)[0]["cue_id"] == cid
    doc = _manifest(tmp_path)
    take = _take(client, first)
    assert take["scope"]["scene_id"] == cid
    _pin(client, take)
    again = _build(client, req, "pinned")
    pinned = _manifest(tmp_path)
    assert pinned["chunk_details"][0]["take_id"] == take["take_id"]
    assert len(state["synth"]) == 1 and again["clipped_cues"] == first["clipped_cues"]
    if clipped:
        paths = [Path(run["clipped_details"][0][key]) for run in (doc, pinned)
                 for key in ("natural_wav", "fitted_wav")]
        assert all(p.is_file() and len(p.name) <= 64 and len(str(p)) < 260 for p in paths)
        assert len({p.name for p in paths}) == 1
        if size == 8:
            assert paths[0].name == "aaaaaaaa.wav"


def test_long_cues_with_same_prefix_in_deep_directory(tmp_path):
    directory = tmp_path / ("d" * (241 - len(str(tmp_path)) - 1))
    directory.mkdir()
    paths = []
    for suffix in ("1", "2"):
        cid = "Đ" * 255 + suffix
        wav = directory / dubbing._cue_filename(directory, cid, [])
        assert len(str(wav).encode("utf-16-le")) // 2 < 260
        paths.append(dubbing._save_full_cue(wav, [np.zeros(100)], 0))
    assert paths[0] != paths[1] and all(p.is_file() for p in paths)


@pytest.mark.parametrize("cid,reason", [("-a", "Mã câu"), ("b", "Kế hoạch đã thay đổi")])
def test_changed_upload_rejected_before_queue(studio, cid, reason):
    client, state = studio
    req = _request(client)
    body = confirmed(req, plan(client, req))
    changed = _request(client, [[cid, 0, 1.9, "Sao sáng."]])
    response = client.post("/v1/jobs", json={**body, **changed})
    assert response.status_code == 422 and reason in response.json()["detail"]
    assert not client.get("/v1/jobs").json()["jobs"] and not state["synth"]


@pytest.mark.parametrize("start,end,text,video,reason", [
    pytest.param(-1, 1.9, "Sao sáng.", False, "Mốc phải hữu hạn", id="negative"),
    pytest.param(1, .9, "Sao sáng.", False, "Mốc phải hữu hạn", id="reversed"),
    pytest.param("NaN", 1.9, "Sao sáng.", False, "Mốc phải hữu hạn", id="nonfinite"),
    pytest.param(0, "NaN", "Sao sáng.", False, "Thời lượng không hợp lệ", id="nonfinite-end"),
    pytest.param(0, 1.9, "   ", False, "Không có nội dung đọc", id="blank"),
    pytest.param(0, 5, "Sao sáng.", True, "vượt quá thời lượng video", id="overrun"),
    # BUG-VV2-042: nothing left to read once punctuation and pause tags are normalized away.
    pytest.param(0, 1.9, "...", False, "Không có nội dung đọc sau chuẩn hóa", id="punctuation-only"),
    pytest.param(0, 1.9, "[pause:0.2]", False, "Không có nội dung đọc sau chuẩn hóa", id="pause-only"),
])
def test_invalid_cue_rejected_like_audit(studio, tmp_path, start, end, text, video, reason):
    client, state = studio
    req = _request(client)
    if video:
        req["video_upload_id"] = upload(client, "film.mp4", (tmp_path / "source.mp4").read_bytes())
    body = confirmed(req, plan(client, req))
    changed = _request(client, [["a", start, end, text]])
    audit = client.post("/v1/dub/audit", json={**req, **changed})
    assert audit.status_code == 422 and reason in audit.json()["detail"]
    response = client.post("/v1/jobs", json={**body, **changed})
    assert response.status_code == 422 and response.json()["detail"] == audit.json()["detail"]
    assert not client.get("/v1/jobs").json()["jobs"] and not state["synth"]


@pytest.mark.parametrize("cue,reason", [
    (["-a", 0, 1.9, "Sao sáng."], "Mã câu"),
    (["a", -1, 1.9, "Sao sáng."], "Mốc phải hữu hạn"),
    (["a", 0, 1.9, "   "], "Không có nội dung đọc"),
    (["a", 0, 1.9, "..."], "Không có nội dung đọc sau chuẩn hóa"),
])
def test_replay_skips_changed_upload_but_worker_rechecks(studio, monkeypatch, cue, reason):
    from voice_studio.uploads import upload_path

    client, state = studio
    req = _request(client)
    body = confirmed(req, plan(client, req))
    jid = _stop(client, req, monkeypatch, ("generating", 1))
    path = upload_path(req["cues_upload_id"], formats={".json"})
    path.write_text(json.dumps([cue]))
    audit = client.post("/v1/dub/audit", json=req)
    assert audit.status_code == 422 and reason in audit.json()["detail"]
    replay = client.post("/v1/jobs", json=body)
    assert replay.status_code == 202 and replay.json()["job_id"] == jid
    assert client.post(f"/v1/jobs/{jid}/resume").status_code == 200
    job = _wait(client, jid)
    assert job["state"] == "failed" and job["error"] == audit.json()["detail"]
    assert not state["synth"]


@pytest.mark.parametrize("damage,reason", [
    ("delete", "Thiếu tệp nguồn"),
    ("corrupt", "Không đọc được bảng mốc hoặc thời lượng phim"),
])
def test_worker_names_missing_or_broken_video(studio, tmp_path, monkeypatch, damage, reason):
    """BUG-VV2-041: the film disappears or breaks while the job waits."""
    from voice_studio.uploads import upload_path

    client, state = studio
    req = _request(client)
    req["video_upload_id"] = upload(client, "film.mp4", (tmp_path / "source.mp4").read_bytes())
    jid = _stop(client, req, monkeypatch, ("generating", 1))
    video = upload_path(req["video_upload_id"], formats={".mp4"})
    if damage == "delete":
        video.unlink()
    else:
        video.write_bytes(b"bad")
    assert client.post(f"/v1/jobs/{jid}/resume").status_code == 200
    job = _wait(client, jid)
    assert job["state"] == "failed" and reason in job["error"], job
    assert not state["synth"]


def test_submit_names_missing_video_like_audit(studio, tmp_path):
    from voice_studio.uploads import upload_path

    client, state = studio
    req = _request(client)
    req["video_upload_id"] = upload(client, "film.mp4", (tmp_path / "source.mp4").read_bytes())
    body = confirmed(req, plan(client, req))
    upload_path(req["video_upload_id"], formats={".mp4"}).unlink()
    audit = client.post("/v1/dub/audit", json=req)
    response = client.post("/v1/jobs", json=body)
    assert response.status_code == 422 and response.json()["detail"] == audit.json()["detail"]
    assert not client.get("/v1/jobs").json()["jobs"] and not state["synth"]


@pytest.mark.parametrize("alias", ["sao-mai", "Sao Mai"])
def test_card_nickname_selects_the_voice_in_dub_api(studio, tmp_path, alias):
    """BUG-VV2-043: the card decides for IDs and nicknames alike, as the CLI already does."""
    from vidgen.voice_card import VoiceCard, save_card

    client, state = studio
    req = _request(client)
    save_card(tmp_path / "voices", VoiceCard(req["voice"], aliases=[alias]))
    by_id = plan(client, req)
    by_alias = plan(client, dict(req, voice=alias))
    assert by_alias["plan_id"] == by_id["plan_id"]
    post = client.post("/v1/jobs", json=confirmed(dict(req, voice=alias), by_alias))
    assert post.status_code == 202, post.text
    job = _wait(client, post.json()["job_id"])
    assert job["state"] == "done", job
    assert job["request"]["voice"] == req["voice"]


def test_broken_lexicon_rejected_at_submit_not_500(studio):
    """BUG-VV2-044: a damaged lexicon file must give a controlled 422 and no job."""
    from voice_studio import lexicon

    client, state = studio
    req = dict(_request(client), project="qa7")
    body = confirmed(req, plan(client, req))
    path = lexicon._path()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("{", encoding="utf-8")
    response = client.post("/v1/jobs", json=body)
    assert response.status_code == 422 and "từ điển phát âm" in response.json()["detail"], response.text
    assert not client.get("/v1/jobs").json()["jobs"] and not state["synth"]
    path.unlink()
    assert client.post("/v1/jobs", json=body).status_code == 202


@pytest.mark.parametrize("meta,owned", [
    ('{"job_id": "job-a"}', True),
    ('{"job_id": "job-b"}', False),
    ("[" * 5000 + "]" * 5000, False),  # BUG-VV2-040: the decoder hits the recursion limit
    ('{"job_id": ', False),
])
def test_resume_publishes_only_over_its_own_entry(tmp_path, monkeypatch, meta, owned):
    from voice_studio import dub_journal

    monkeypatch.setattr(dub_journal, "job_progress_dir", lambda jid: tmp_path / "progress" / jid)
    journal = dub_journal.DubJournal("job-a", "qa")
    journal.resuming, journal.cache_digests = True, {"sig": "digest-at-begin"}
    (tmp_path / "sig.json").write_text(meta)
    (tmp_path / "sig.wav").write_bytes(b"RIFF")
    assert journal.can_publish(tmp_path, "sig") is owned


@pytest.mark.parametrize("mode", ["replace", "forced", "normalforced", "cached"])
def test_other_job_replaces_cache(studio, monkeypatch, mode):
    client, state = studio
    req = _request(client)
    if mode != "replace":
        _build(client, req, "warm")
    if mode in ("forced", "normalforced"):
        req["resynth_cues"] = ["a"]
    jid = _stop(client, req, monkeypatch, ("assembling", 1))
    if mode != "normalforced":
        synth = pipeline._synth_take

        def longer(*args):
            take = synth(*args)
            take.samples = np.tile(take.samples, 2)
            take.duration_sec = 2.4
            return take

        with monkeypatch.context() as patch:
            patch.setattr(pipeline, "_synth_take", longer)
            other = _build(client, dict(req, resynth_cues=["a"]), "second")
            assert _report(client, other)[0]["clipped_ms"] == 490
    before = list(state["synth"])
    cache_reads = Mock(wraps=dubbing._load_cached_take)
    monkeypatch.setattr(dubbing, "_load_cached_take", cache_reads)
    result = _continue(client, jid)
    assert state["synth"] == before
    assert _report(client, result)[0]["natural_sec"] == 1.2 and result["export_ok"]
    cache_reads.assert_not_called()
    normal = {k: v for k, v in req.items() if k != "resynth_cues"}
    expected = 1.2 if mode == "normalforced" else 2.4
    assert plan(client, normal)["plan"][0]["measured_sec"] == expected
    third = _build(client, normal, "third")
    assert _report(client, third)[0]["natural_sec"] == expected and state["synth"] == before


@pytest.mark.parametrize("warm", [False, True])
def test_resume_publishes_when_cache_unchanged(studio, tmp_path, monkeypatch, warm):
    client, state = studio
    req = _request(client)
    if warm:
        _build(client, req, "warm")
    jid = _stop(client, dict(req, resynth_cues=["a"]), monkeypatch, ("checking", 1))
    seed = state["synth"][-1][1]
    _continue(client, jid)
    _build(client, req, "third")
    assert _manifest(tmp_path)["chunk_details"][0]["seed"] == seed
    assert len(state["synth"]) == 1 + warm


def test_resumed_previous_take(studio, tmp_path, monkeypatch):
    client, state = studio
    req = _request(client)
    _build(client, req, "old")
    old = f"chunk_000_alt1_seed{state['synth'][0][1]}.wav"
    jid = _stop(client, dict(req, resynth_cues=["a"]), monkeypatch, ("assembling", 1))
    result = _continue(client, jid)
    review = Path(_manifest(tmp_path)["review_html"])
    assert old in review.read_text(encoding="utf8") and (review.parent / "takes" / old).is_file()
    takes = client.get("/v1/takes", params={"history_id": result["history_id"]}).json()["takes"]
    assert len(takes) == 2


@pytest.mark.parametrize("pause", [False, True])
def test_identical_cues_resynth_only_b(studio, tmp_path, monkeypatch, pause):
    client, state = studio
    req = _request(client, [["a", 0, 1.9, "Sao sáng."], ["b", 2, 3.9, "Sao sáng."]])
    req["resynth_cues"] = ["b"]
    synth = pipeline._synth_take

    def shorter(engine, cfg, ch, *args):
        take = synth(engine, cfg, ch, *args)
        if ch.scene_id == "b":
            take.samples = take.samples[:28800]
            take.duration_sec = .6
        return take

    monkeypatch.setattr(pipeline, "_synth_take", shorter)
    if pause:
        _continue(client, _stop(client, req, monkeypatch, ("generating", 2)))
    else:
        _build(client, req, "normal")
    assert [cid for cid, _ in state["synth"]] == ["a", "b"]
    doc = _manifest(tmp_path)
    assert [r["natural_sec"] for r in doc["cue_timings"]] == [1.2, .6]
    assert len(set(r["seed"] for r in doc["chunk_details"])) == 2
    assert not list(Path(doc["review_html"]).parent.glob("takes/*alt*"))


MULTI = [["m", 2.15, 4.5, "Mời bạn đọc câu thứ nhất.\n\nMời bạn đọc câu thứ hai."]]


def _rank_shorter(monkeypatch, state):
    cls = dubbing.PronunciationReranker
    score = cls.score_candidates

    def alternatives(self, ch, takes, **kwargs):
        score(self, ch, takes, **kwargs)
        if ch.index == 0:
            take = takes[0]
            take.total_score = 97
            if take.seed != state["synth"][0][1]:
                take.total_score = 96
                take.samples = take.samples[:28800]
                take.duration_sec = .6
        return takes

    monkeypatch.setattr(cls, "score_candidates", alternatives)


def _run_folder(tmp_path, result):
    return next(p.parent for p in tmp_path.glob("outputs/*/runs/*/manifest.json")
                if ids.history_id(p, tmp_path / "outputs") == result["history_id"])


def _assert_next_build(client, state, tmp_path, req, result):
    def selection(run):
        doc = json.loads((_run_folder(tmp_path, run) / "manifest.json").read_bytes())
        row = _report(client, run)[0]
        return ([ch["seed"] for ch in doc["chunk_details"]], row["natural_sec"],
                row["clipped_ms"], run["export_ok"])

    expected = selection(result)
    before = list(state["synth"])
    again = _build(client, req, "next")
    assert selection(again) == expected
    assert state["synth"] == before


@pytest.mark.parametrize("warm", [False, True])
@pytest.mark.parametrize("action", ["pause", "interrupt"])
@pytest.mark.parametrize("boundary", [("checking", 2), ("generating", 7)])
def test_rank_full_window_default_budget(studio, tmp_path, monkeypatch, boundary, action, warm):
    client, state = studio
    req = _request(client, MULTI)
    req["video_upload_id"] = upload(client, "film.mp4", (tmp_path / "source.mp4").read_bytes())
    if warm:
        _build(client, req, "warm")
        state["synth"].clear()
    _rank_shorter(monkeypatch, state)
    jid = _stop(client, dict(req, resynth_cues=["m"]) if warm else req, monkeypatch, boundary, action)
    result = _continue(client, jid, action == "interrupt")
    row = _report(client, result)[0]
    assert len(state["synth"]) == 7
    assert (row["natural_sec"], row["clipped_ms"], result["export_ok"]) == (1.96, 0, True)
    _assert_next_build(client, state, tmp_path, req, result)


@pytest.mark.parametrize("warm", [False, True])
@pytest.mark.parametrize("action", ["pause", "interrupt"])
@pytest.mark.parametrize("boundary", [(stage, n) for stage, count in
                                       [("generating", 3), ("checking", 4), ("assembling", 2)]
                                       for n in range(1, count + 1)])
def test_every_checkpoint(studio, tmp_path, monkeypatch, boundary, action, warm):
    """Two attempts for chunk 0, one for chunk 1, then assembly and mix verification."""
    client, state = studio
    render = dubbing.dub_video_from_spec
    monkeypatch.setattr(dubbing, "dub_video_from_spec", lambda *a, **kw: render(*a, max_takes=2, **kw))

    def run(stop):
        # Distinct source hashes give both arms identical, independent starting caches.
        req = _request(client, MULTI, b" " if stop else b"")
        with monkeypatch.context() as patch:
            if warm:
                _build(client, req, f"warm-{stop}")
            _rank_shorter(patch, state)
            state["synth"].clear()
            state["scored"] = 0
            request = dict(req, resynth_cues=["m"]) if warm else req
            if stop:
                jid = _stop(client, request, patch, boundary, action)
                result = _continue(client, jid, action == "interrupt")
            else:
                result = _build(client, request, "straight")
        row = _report(client, result)[0]
        folder = _run_folder(tmp_path, result)
        review = (folder / "review.html").read_text(encoding="utf8")
        files = sorted(f.name for f in (folder / "takes").glob("*.wav"))
        assert all(name in review for name in files)
        summary = (list(state["synth"]), state["scored"], row["natural_sec"], row["clipped_ms"],
                   result["export_ok"], files)
        if stop:
            _assert_next_build(client, state, tmp_path, req, result)
        return summary

    reference = run(False)
    assert len(reference[0]) == 3 and reference[1:5] == (3, 1.96, 0, True)
    assert len(reference[-1]) == (5 if warm else 3)
    assert run(True) == reference


@pytest.mark.parametrize("key", ["project", "project_id"])
def test_dub_rejects_unpinnable_project(studio, key):
    client, state = studio
    req = _request(client)
    body = confirmed(req, plan(client, req))
    for invalid in ("-school", ".school", "x" * 257):
        checks = [client.post(url, json={**data, key: invalid}).status_code
                  for url, data in [("/v1/dub/audit", req), ("/v1/jobs", body)]]
        assert checks == [422, 422]
    assert not state["synth"]


def test_dub_rejects_unpinnable_scene(studio):
    client, _ = studio
    req = _request(client, [["-cue", 0, 1.9, "Sao sáng."]])
    assert client.post("/v1/dub/audit", json=req).status_code == 422


@pytest.mark.parametrize("project", [{}, {"project": "lớp.9-a"}, {"project_id": "_" * 256}])
def test_all_dub_scopes_can_be_pinned(studio, project):
    client, _ = studio
    result = _build(client, {**_request(client, MULTI), **project}, "pins")
    takes = client.get("/v1/takes", params={"history_id": result["history_id"]}).json()["takes"]
    assert len(takes) == 2
    for take in takes:
        slug = take["scope"]["project_id"]
        if project:
            assert slug == next(iter(project.values()))
        else:
            assert slug.startswith("dub-") and slug.endswith("-test-dub-voice")
        _pin(client, take)


@pytest.mark.parametrize("damage", ["missing", "wav", "metadata", "checksum", "cached"])
def test_incomplete_candidate_regenerates_only_that_chunk(studio, monkeypatch, damage):
    client, state = studio
    req = _request(client, [["a", 0, 1.9, "Sao sáng."], ["b", 2, 4, "Trăng lên."]])
    if damage == "cached":
        _build(client, req, "warm")
    jid = _stop(client, req, monkeypatch, ("assembling", 1))
    root = job_progress_dir(jid)
    assert not list(root.rglob("*.tmp"))
    wav = next((root / "0").glob("*.wav"))
    if damage == "missing":
        wav.unlink()
    elif damage == "wav":
        data = wav.read_bytes()
        wav.write_bytes(data[:-1] + bytes([data[-1] ^ 1]))
    elif damage == "checksum":
        meta = root / "0" / "0.json"
        doc = json.loads(meta.read_bytes())
        doc["data"]["take"]["seed"] += 9
        meta.write_text(json.dumps(doc))
    else:
        (root / "0" / ("cached.json" if damage == "cached" else "0.json")).write_bytes(b"{")
    _continue(client, jid)
    assert [cid for cid, _ in state["synth"]] == ["a", "b", "a"]
    assert state["synth"][0] == state["synth"][-1]
    _assert_progress_removed(jid)


@pytest.mark.parametrize("action", ["pause", "cancel"])
def test_cancel_cleanup_and_shared_cache(studio, monkeypatch, action):
    client, state = studio
    req = _request(client, [["a", 0, 1.9, "Sao sáng."], ["b", 2, 4, "Trăng lên."]])
    jid = _stop(client, req, monkeypatch, ("checking", 2), action)
    root = job_progress_dir(jid)
    if action == "pause":
        JobStore()
        assert root.exists() and len(list(root.rglob("*.wav"))) == 2
        assert client.post(f"/v1/jobs/{jid}/cancel").json()["state"] == "cancelled"
    _assert_progress_removed(jid)
    _build(client, req, "again")
    assert [cid for cid, _ in state["synth"]] == ["a", "b", "b"]
    # Simulate a server dying after committing the state but before removing files.
    root.mkdir(parents=True)
    (root / "partial.tmp").touch()
    JobStore()
    assert not root.exists()


def test_cancel_during_second_attempt_preserves_first_score(studio, monkeypatch):
    client, state = studio
    req = _request(client)
    _rank_shorter(monkeypatch, state)
    jid = _stop(client, req, monkeypatch, ("checking", 2), "cancel")
    assert state["scored"] == 1
    _assert_progress_removed(jid)
    assert plan(client, req)["plan"][0]["measured_sec"] == 1.2
    _build(client, req, "next")
    assert len(state["synth"]) == 2


def test_stale_cached_audio_resumes_at_scoring(studio, monkeypatch):
    client, state = studio
    req = _request(client)
    _build(client, req, "warm")
    monkeypatch.setattr(dubbing, "_qa_version", lambda: "changed")
    jid = _stop(client, req, monkeypatch, ("checking", 1))
    _continue(client, jid)
    assert state["scored"] == 2 and len(state["synth"]) == 1


@pytest.mark.parametrize("change", ["card", "lexicon", "profile"])
def test_resume_revalidates_inputs(studio, tmp_path, monkeypatch, change):
    from vidgen.voice_card import Tuning, VoiceCard, save_card

    client, state = studio
    req = _request(client)
    jid = _stop(client, req, monkeypatch, ("checking", 1))
    if change == "card":
        save_card(tmp_path / "voices", VoiceCard(req["voice"], tuning=Tuning(top_k=8)))
    elif change == "lexicon":
        state["lexicon"].write_text(json.dumps({"Sao": "Trăng"}), encoding="utf8")
    else:
        profile = tmp_path / "voices" / req["voice"] / "profile.json"
        profile.write_text(json.dumps(dict(json.loads(profile.read_bytes()), prompt_text="Xin chào bạn.")))
    assert client.post(f"/v1/jobs/{jid}/resume").status_code == 200
    job = _wait(client, jid)
    assert job["state"] == "failed" and "Kế hoạch đã thay đổi" in job["error"]
    assert len(state["synth"]) == 1
    _assert_progress_removed(jid)
