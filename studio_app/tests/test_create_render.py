from hashlib import sha256
import json

import pytest

from studio_app.tests.test_render_lane import setup_video
from studio_app.tests.test_runner import wait_for


@pytest.fixture(autouse=True)
def available_for_fake_cli(setup_video, monkeypatch):
    # These fixtures only read the tiny fake plan / QA report. Exercise the
    # waiting response separately, independent of other processes on the host.
    monkeypatch.setattr(setup_video[0].lane, "free_gib", lambda: 12)


def test_cost_bound_to_calls_and_digest(client, setup_video, tmp_path):
    lane = setup_video[0].lane
    plan = tmp_path / "plan.json"
    url = "/v1/videos/demo"
    def write(model):
        plan.write_text(json.dumps(dict(slug="demo", actions=[dict(model=model, paid=True, cached=False)])))
    def check():
        r = client.post(url + "/check")
        assert r.is_success, r.text
        return {k: r.json()[k] for k in ("digest", "calls", "ticket")}
    def build(consent, expected):
        jid = client.post(url + "/build", json=dict(consent=consent)).json()["job_id"]
        wait_for(lambda: lane.get(jid)["state"] == expected)

    write("one")
    old = check()
    write("two")
    build(old, "failed")
    assert client.post(url + "/build", json=dict(consent=dict(check(), digest="wrong"))).status_code == 409
    assert not (tmp_path / "started").exists()
    consent = check()
    build(consent, "done")
    assert client.post(url + "/build", json=dict(consent=consent)).status_code == 409


def test_undrawn(client, setup_video, tmp_path):
    root = tmp_path / "projects/demo"
    (root / "project.json").write_text('{"template":"bespoke","slug":"demo"}')
    url = "/v1/videos/demo"
    for content in (None, "/* demo — Visual-First Bespoke Film"):
        if content:
            (root / "film.js").write_text(content, "utf8")
        assert client.post(url + "/check").json()["undrawn"]
        assert client.post(url + "/build", json={}).status_code == 409


def test_hooks_snapshot_and_qa_frames(client, setup_video, tmp_path):
    root = tmp_path / "work/demo/qa"
    frames = root / "frames"
    frames.mkdir(parents=True)
    for width in (320, 360, 736):
        (frames / f"a-w{width}.jpg").write_bytes(b"jpeg")
    (root / "qa-report.json").write_text(json.dumps(dict(
        slug="demo", total_frames_checked=9,
        scenes=[dict(id="a", issues=[dict(type="text_overlap", viewport="320x568")])])))
    result = client.post("/v1/videos/demo/check").json()
    assert len(result["qa"]["frames"]) == 3
    assert client.get(result["qa"]["frames"][0]["url"]).content == b"jpeg"
    assert str(tmp_path) not in json.dumps(result)
    body = dict(digest=result["digest"], texts=["Hi", "Bye"])
    response = client.post("/v1/videos/demo/hooks", json=body)
    assert response.is_success, response.text
    path = tmp_path / "projects/demo/project.json"
    assert json.loads(path.read_bytes())["hook_variants"][0]["narration"] == "Bye"
    assert client.post("/v1/videos/demo/hooks", json=body).status_code == 409
    assert setup_video[0].store.query("SELECT * FROM versions WHERE slug='demo'")


def test_low_ram_returns_immediately(client, setup_video, monkeypatch):
    lane = setup_video[0].lane
    values = iter((6.25, 12, 12))
    monkeypatch.setattr(lane, "free_gib", lambda: next(values))
    response = client.post("/v1/videos/demo/check")
    assert response.json() == {"waiting_ram": 6.25}


def test_concurrent_checks_share_one_qa(setup_video, monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    import time
    lane = setup_video[0].lane
    old = lane._command
    runs = []
    def command(cmd, *args, **kwargs):
        if "qa" in cmd:
            runs.append(cmd)
            time.sleep(.25)
        return old(cmd, *args, **kwargs)
    monkeypatch.setattr(lane, "_command", command)
    with ThreadPoolExecutor(2) as pool:
        results = list(pool.map(lane.check, ["demo", "demo"]))
    assert results[0] == results[1] and len(runs) == 1


def test_reports_all_issues_and_handles_unreadable(client, setup_video, tmp_path):
    target = tmp_path / "work/demo/qa/qa-report.json"
    target.parent.mkdir(parents=True)
    issues = [dict(type="out_of_frame", text="Heading", t=1.5), dict(type="text_hits_shape", text="Sub")]
    target.write_text(json.dumps(dict(slug="demo",total_frames_checked=18,scenes=[
        dict(id="a",issues=issues),dict(id="b",issues=[dict(type="text_overlap",a="one",b="two")])])))
    qa = client.post("/v1/videos/demo/check").json()["qa"]
    assert len(qa["issues"]) == 3 and not qa["overlap"]
    assert "Heading" in qa["issue"] and "two" in qa["issues"][2]
    target.write_text("bad")
    qa = client.post("/v1/videos/demo/check").json()["qa"]
    assert not qa["ok"] and qa["unreadable"] and qa["output"]


@pytest.mark.parametrize("real_error", [True, False])
def test_missing_html_separate_from_real_issues(tmp_path, real_error):
    from studio_app.routers.video import describe_qa
    missing = [{"type": "missing_html"}]
    scenes = [dict(id=f"s{i}", issues=missing) for i in range(1, 8)]
    result = describe_qa("demo", tmp_path, dict(total_frames_checked=0, scenes=scenes))
    assert result["missing"] and result["issues"] == [] and not result.get("frames")
    for i in (0, 1, 3, 5, 6):
        scenes[i]["issues"] = []
    if real_error:
        scenes[5]["issues"] = [dict(type="text_hits_shape", text="Headline", t=0)]
        (tmp_path / "frames").mkdir()
        (tmp_path / "frames/s6-00.00.jpg").touch()
    result = describe_qa("demo", tmp_path, dict(total_frames_checked=40, scenes=scenes))
    assert not result["missing"] and result["missing_scenes"] == [3, 5]
    assert len(result["issues"]) == int(real_error)
    if real_error:
        assert result["scene"] == 6 and result["overlap"]
        assert result["frames"][0]["url"].endswith("s6-00.00.jpg")


@pytest.mark.parametrize("fail", [True, False])
def test_edge_retries_are_live_and_failure_keeps_log(client, setup_video, tmp_path, monkeypatch, fail):
    from studio_app.tests.test_runner import events
    runner, cid = setup_video
    sent = []
    monkeypatch.setattr(runner, "submit", lambda c, msg: sent.append(msg))
    cli = tmp_path / "vidgen/cli.py"
    fake = """
    print('[1/6] Giọng đọc (edge: vi-VN-NamMinhNeural)', flush=True)
    print('  tts retry 2/4: NoAudioReceived', flush=True)
    if Path('noaudio').exists():
        print('  tts retry 4/4: NoAudioReceived')
        print('edge-tts failed after 4 attempts: NoAudioReceived')
        return 2
    """
    cli.write_text(cli.read_text().replace("    root = build.OUTPUT_ROOT", fake + "root = build.OUTPUT_ROOT"), "utf8")
    if fail:
        (tmp_path / "noaudio").touch()
    action = dict(paid=False, cached=False, stage="tts", provider="edge", scene_id="a")
    (tmp_path / "plan.json").write_text(json.dumps(dict(slug="demo", actions=[action])))
    plan = client.post("/v1/videos/demo/check").json()
    job = runner.lane.submit("demo", preview=True, scenes=["a"], conv_id=cid)
    wait_for(lambda: sent)
    rows = [e["data"] for e in events(runner.store, cid, "job")]
    assert any(x["reason"] == "Dịch vụ giọng Edge chưa trả lời, đang thử lại lần 2 trên 4." for x in rows)
    result = runner.lane.get(job["job_id"])
    assert plan["edge"] and not plan["remote_visual"]
    if fail:
        assert result["state"] == "failed"
        assert result["reason"] == ("Dịch vụ giọng Edge không trả lời. Đợi vài phút rồi thử lại, "
                                    "hoặc chọn giọng chạy trên máy trong Kịch bản.")
        assert "NoAudioReceived" in result["log"] and "NoAudioReceived" in sent[0]["text"]
    else:
        assert result["state"] == "done" and result["finished_at"] >= result["started_at"]
        assert not any(x["reason"] for x in rows if x["step"] >= 2)
        assert result["artifact"]["title"] == "demo.scene-a.preview.mp4"
        public = client.get("/v1/videos/demo").json()["jobs"][-1]["artifact"]
        assert public["library_id"] == sha256(b"output/demo.scene-a.preview.mp4").hexdigest()


def test_non_voice_failure_separates_details(setup_video, tmp_path):
    lane = setup_video[0].lane
    cli = tmp_path / "vidgen/cli.py"
    cli.write_text(cli.read_text().replace(
        "    root = build.OUTPUT_ROOT", "    print('  tts retry 1/4: NoAudioReceived')\n    root = build.OUTPUT_ROOT"))
    (tmp_path / "fail").touch()
    job = lane.submit("demo")
    wait_for(lambda: lane.get(job["job_id"])["state"] == "failed")
    result = lane.get(job["job_id"])
    assert result["reason"] == "Dừng ở bước Ghép âm thanh và phụ đề."
    assert "[6/6] stage" in result["log"]


def test_legacy_render_log_only_in_details(client, setup_video):
    lane = setup_video[0].lane
    lane.jobs["old"] = dict(slug="demo", state="failed", step=5, reason="Traceback …")
    job = client.get("/v1/videos/demo").json()["jobs"][-1]
    assert job["reason"] == "Dừng ở bước Hình từng cảnh."
    assert job["log"] == "Traceback …"


def test_output_status_tracks_existing_files(client, setup_video, tmp_path):
    url = "/v1/create/sessions/demo"
    out = tmp_path / "output"
    (out / "demo.mp4").unlink()
    assert not client.get(url).json()["built"]
    single = out / "demo.scene-a.mp4"
    single.touch()
    assert client.get(url).json()["trial"]
    (out / "demo.mp4").touch()
    assert not client.get(url).json()["trial"]
