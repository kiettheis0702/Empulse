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
