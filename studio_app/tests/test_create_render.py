import json

from studio_app.tests.test_render_lane import setup_video
from studio_app.tests.test_runner import wait_for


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
