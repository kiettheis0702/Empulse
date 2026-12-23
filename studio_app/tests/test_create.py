import json
from pathlib import Path
import shutil
import time

import pytest

from studio_app.policy import _Paths


def edit(s, text):
    form = {k: s[k] for k in ("base", "title", "voice", "brief", "scenes")}
    form["scenes"][0]["text"] = text
    return form


def ok(response):
    assert response.is_success, response.text
    return response.json()


def wait(client, job):
    for _ in range(600):
        state = ok(client.get("/v1/work/jobs/" + job["id"]))
        if state["state"] not in ("running", "queued"):
            return state
        time.sleep(.1)
    pytest.fail("job timed out")


def test_conflicts(client, tmp_path):
    client.get("/studio/")
    s = ok(client.post("/v1/create/sessions", json={}))
    assert len(s["scenes"]) == 1 and not s["scenes"][0]["text"]
    slug = s["slug"]
    url = "/v1/create/sessions/" + slug
    path = f"projects/{slug}/preprod.json"
    assert _Paths(tmp_path, tmp_path / "voice").writable(path)
    draft = tmp_path / path
    data = json.loads(draft.read_text("utf8"))
    data["scenes"][0]["narration"] = "AI"
    draft.write_text(json.dumps(data), "utf8")
    assert client.patch(url, json=edit(s, "Bản khác")).status_code == 409
    assert ok(client.get(url))["scenes"][0]["text"] == "AI"
    assert client.post(url + "/shot", json=dict(scene="s1", url="http://127.0.0.1")).status_code == 422


@pytest.mark.parametrize("slug", ["thu-bau-troi-xanh", "sample-news-dark", "empire-cot-den-bong"])
def test_real_round_trip(client, tmp_path, slug):
    client.get("/studio/")
    folder = tmp_path / "projects" / slug
    shutil.copytree(Path("projects") / slug, folder)
    (folder / "preprod.json").unlink(missing_ok=True)
    source = folder / "project.json"
    js = {p: p.read_bytes() for p in folder.glob("*.js")}
    old = json.loads(source.read_text("utf8"))
    old["unknown"] = {"x": 1}
    old["scenes"][0].update(unknown=[1], images=[{"url": "https://example.org/test.jpg"}])
    source.write_text(json.dumps(old))
    output = tmp_path / "output"
    output.mkdir(exist_ok=True)
    video = output / (slug + ".mp4")
    video.touch()
    (output / "linked.mp4").hardlink_to(video)
    url = "/v1/create/sessions/" + slug
    s = ok(client.get(url))
    assert s["built"]
    text = "Lời mới"
    s = ok(client.patch(url, json=edit(s, text)))
    job = ok(client.post(url + "/animatic"))
    if slug == "thu-bau-troi-xanh":
        while ok(client.get("/v1/work/jobs/" + job["id"]))["state"] == "queued":
            time.sleep(.1)
        time.sleep(.5)
        ok(client.post("/v1/work/jobs/" + job["id"] + "/cancel"))
        assert not json.loads((folder / "preprod.json").read_text("utf8"))["revisions"]
        job = ok(client.post(url + "/animatic"))
        for _ in range(200):
            if ok(client.get("/v1/work/jobs/" + job["id"]))["step"] > 0:
                break
            time.sleep(.05)
        text = "Đang sửa"
        s = ok(client.patch(url, json=edit(s, text)))
    result = wait(client, job)
    assert result["state"] == "done", result
    s = ok(client.get(url))
    assert s["scenes"][0]["text"] == text
    assert s["revisions"][0]["stale"] == (slug == "thu-bau-troi-xanh")
    body = dict(revision="v1", base=s["base"], source=s["source"])
    ok(client.post(url + "/actions/view", json=body))
    saved = source.read_bytes()
    source.write_bytes(saved + b" ")
    assert client.post(url + "/actions/approve", json=body).status_code == 409
    assert source.read_bytes() == saved + b" "
    source.write_bytes(saved)
    result = ok(client.post(url + "/actions/approve", json=body))
    new = json.loads(source.read_text("utf8"))
    assert new["scenes"][0]["narration"] == "Lời mới"
    for key in ("unknown", "images"):
        assert new["scenes"][0][key] == old["scenes"][0][key]
    assert new["unknown"] == old["unknown"]
    assert all(p.read_bytes() == b for p, b in js.items())
    ok(client.post(f"/v1/videos/{slug}/restore/{result['snapshot']}"))
    assert source.read_bytes() == saved
