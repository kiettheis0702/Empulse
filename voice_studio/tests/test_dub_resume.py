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
    _build, _pin, _wait, confirmed, plan, studio, upload,
)


def _request(client, cues=None, suffix=b""):
    table = dict(base_tempo=1, max_tempo=1, cues=cues or [["a", 0, 1.9, "Sao sáng."]])
    return dict(voice="test-dub-voice", cues_upload_id=upload(
        client, "a.json", json.dumps(table).encode() + suffix))


def _gone(path, timeout=10):
    """The worker removes private progress right after committing the final state."""
    deadline = time.monotonic() + timeout
    while path.exists() and time.monotonic() < deadline:
        time.sleep(0.05)
    return not path.exists()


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


def test_rank_full_window_default_budget(studio, tmp_path, monkeypatch):
    client, state = studio
    req = _request(client, MULTI)
    req["video_upload_id"] = upload(client, "film.mp4", (tmp_path / "source.mp4").read_bytes())
    _rank_shorter(monkeypatch, state)
    jid = _stop(client, req, monkeypatch, ("generating", 7))
    result = _continue(client, jid)
    row = _report(client, result)[0]
    assert len(state["synth"]) == 7
    assert (row["natural_sec"], row["clipped_ms"], result["export_ok"]) == (1.96, 0, True)


@pytest.mark.parametrize("action", ["pause", "interrupt"])
@pytest.mark.parametrize("boundary", [(stage, n) for stage, count in
                                       [("generating", 3), ("checking", 4), ("assembling", 2)]
                                       for n in range(1, count + 1)])
def test_every_checkpoint(studio, tmp_path, monkeypatch, boundary, action):
    """Two attempts for chunk 0, one for chunk 1, then assembly and mix verification."""
    client, state = studio
    render = dubbing.dub_video_from_spec
    monkeypatch.setattr(dubbing, "dub_video_from_spec", lambda *a, **kw: render(*a, max_takes=2, **kw))

    def run(stop):
        # Distinct source hashes give both arms identical, independent starting caches.
        req = _request(client, MULTI, b" " if stop else b"")
        with monkeypatch.context() as patch:
            _build(client, req, f"warm-{stop}")
            _rank_shorter(patch, state)
            state["synth"].clear()
            state["scored"] = 0
            req["resynth_cues"] = ["m"]
            if stop:
                jid = _stop(client, req, patch, boundary, action)
                result = _continue(client, jid, action == "interrupt")
            else:
                result = _build(client, req, "straight")
        row = _report(client, result)[0]
        folder = next(p.parent for p in tmp_path.glob("outputs/*/runs/*/manifest.json")
                      if ids.history_id(p, tmp_path / "outputs") == result["history_id"])
        review = (folder / "review.html").read_text(encoding="utf8")
        files = sorted(f.name for f in (folder / "takes").glob("*.wav"))
        assert all(name in review for name in files)
        return (list(state["synth"]), state["scored"], row["natural_sec"], row["clipped_ms"],
                result["export_ok"], files)

    reference = run(False)
    assert len(reference[0]) == 3 and reference[1:5] == (3, 1.96, 0, True)
    assert len(reference[-1]) == 5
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


@pytest.mark.parametrize("damage", ["missing", "wav", "metadata"])
def test_incomplete_candidate_regenerates_only_that_chunk(studio, monkeypatch, damage):
    client, state = studio
    req = _request(client, [["a", 0, 1.9, "Sao sáng."], ["b", 2, 4, "Trăng lên."]])
    jid = _stop(client, req, monkeypatch, ("assembling", 1))
    root = job_progress_dir(jid)
    assert not list(root.rglob("*.tmp"))
    wav = next((root / "0").glob("*.wav"))
    if damage == "missing":
        wav.unlink()
    elif damage == "wav":
        data = wav.read_bytes()
        wav.write_bytes(data[:-1] + bytes([data[-1] ^ 1]))
    else:
        (root / "0" / "0.json").write_bytes(b"{}")
    _continue(client, jid)
    assert [cid for cid, _ in state["synth"]] == ["a", "b", "a"]
    assert _gone(root)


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
    assert _gone(root)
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
    assert state["scored"] == 1 and _gone(job_progress_dir(jid))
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
    assert len(state["synth"]) == 1 and _gone(job_progress_dir(jid))
