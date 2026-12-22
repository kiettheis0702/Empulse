import json
import shutil
import subprocess

import pytest

from studio_app.tests.test_render_lane import setup_video
from studio_app.tests.test_runner import events, wait_for


def rpc(client, token, method, **params):
    return client.post("/mcp", headers={"Authorization": "Bearer " + token},
                       json=dict(jsonrpc="2.0", id=1, method=method, params=params))


def test_guard_and_negotiation(client, tmp_path):
    assert client.get("/v1/videos").status_code == 403
    assert rpc(client, "wrong", "initialize").status_code == 401
    token = (tmp_path / "state/studio/mcp-token").read_text().strip()
    client.headers.pop("origin")
    assert rpc(client, token, "initialize").json()["result"]["capabilities"]["tools"] == {}
    for headers in ({"origin":"https://other"}, {"host":"other"}):
        assert client.post("/mcp", headers={**headers, "authorization":"Bearer "+token}).status_code == 403
    tools = rpc(client, token, "tools/list").json()["result"]["tools"]
    assert len(tools) == 8 and all(t["name"] not in ("show", "ask_user") for t in tools)
    assert rpc(client, token, "tools/call", name="video_build",
               arguments={"slug":"demo","preview":True,"confirmed_paid":True}).json()["error"]["code"] == -32602


def test_session_token_and_tools(client, setup_video, tmp_path):
    runner, cid = setup_video
    runner.submit(cid, dict(client_id="a", text="plain"))
    wait_for(lambda: events(runner.store, cid, "turn_end"))
    args = json.loads((tmp_path / "launch.jsonl").read_text())
    from pathlib import Path
    config = Path(args[args.index("--mcp-config")+1])
    entry = json.loads(config.read_text(encoding="utf-8"))["mcpServers"]["studio"]
    assert entry["url"] == str(client.base_url).rstrip("/") + "/mcp"
    token = entry["headers"]["Authorization"].split()[1]
    assert token not in str(args)
    assert len(rpc(client, token, "tools/list").json()["result"]["tools"]) == 10
    def call(name, **arguments):
        return rpc(client, token, "tools/call", name=name, arguments=arguments).json()
    assert call("video_open", slug="demo")["result"]
    for path in ("../other.mp4", ".env", "credentials.txt", "script.exe"):
        (tmp_path / path).write_text("bad")
        assert "error" in call("show", path=path, title="x")
    assert "error" in call("job_status", job_id="abc", wait_sec=46)
    assert "error" in call("voice_check", voice="x")
    assert call("ask_user", question="Q?", options=["a", "b"])["result"]
    assert events(runner.store, cid, "question")[-1]["data"]["next_message"]
    assert call("show", path="output/demo.mp4", title="x")["result"]
    art = events(runner.store, cid, "artifact")[-1]["data"]
    assert client.get(art["url"], headers={"range":"bytes=1-2"}).status_code == 206
    assert client.get("/v1/videos/demo/media/demo.mp4").status_code == 404
    assert call("video_check", slug="demo")["result"]
    assert "result" in call("voice_search", query="test")
    assert client.delete(f"/v1/studio-chat/conversations/{cid}").is_success
    assert not config.exists()
    assert rpc(client, token, "tools/list").status_code == 401


@pytest.mark.skipif(not shutil.which("ffmpeg"), reason="requires ffmpeg")
def test_frame_by_id(client, setup_video, tmp_path):
    path = tmp_path / "output/demo.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "lavfi", "-i",
                    "color=c=red:s=64x64:d=1", str(path)], check=True)
    url = "/v1/videos/demo"
    data = client.get(url).json()
    media_id = data["media"][0]["id"]
    for bad in ({"at_sec":0,"path":str(path)}, {"at_sec":0,"media_id":"demo.mp4"}):
        assert client.post(url+"/frame", json=bad).status_code in (404, 422)
    result = client.post(url+"/frame", json={"at_sec":.1, "media_id":media_id}).json()
    assert client.get(result["url"]).content.startswith(b"\xff\xd8")
    assert client.post(url+"/build", json={"confirmed_paid":True}).status_code == 422
    runner, cid = setup_video
    context = dict(slug="demo", scene_id="a", at_sec=.1, frame_id=result["frame_id"])
    turn = runner._turn(cid, dict(text="here", context=context))
    assert len(turn.images) == 1 and turn.images[0].read_bytes().startswith(b"\xff\xd8")
    with pytest.raises(KeyError):
        runner._turn(cid, dict(text="here", context=dict(context, frame_id="demo.mp4")))


def test_voice_and_video_jobs(client, setup_video, monkeypatch):
    from studio_app import mcp
    runner, cid = setup_video
    monkeypatch.setattr(runner, "submit", lambda *args: None)
    monkeypatch.setattr(mcp.bank, "lint_script", lambda voice, text: [voice, text])
    monkeypatch.setattr(client.app.state.jobs, "enqueue", lambda data: {"job_id":"fake", "request":data})
    monkeypatch.setattr(client.app.state.jobs, "get", lambda jid: {"job_id":jid, "state":"done"})
    token = client.app.state.mcp_token

    def call(name, **arguments):
        result = rpc(client, token, "tools/call", name=name, arguments=arguments).json()["result"]
        return json.loads(result["content"][0]["text"])

    assert call("voice_check", voice="speaker", project="demo")["warnings"] == ["speaker", "Hi"]
    assert call("voice_speak", voice="speaker", text="Hi")["request"]["kind"] == "speak"
    assert call("job_status", job_id="fake")["state"] == "done"
    jid = call("video_build", slug="demo", preview=True)["job_id"]
    assert call("job_status", job_id=jid, wait_sec=5)["state"] == "done"


def test_build_restore_and_retry_over_http(client, setup_video, tmp_path):
    runner, _ = setup_video
    url = "/v1/videos/demo"
    assert client.get("/v1/videos").json()[0]["slug"] == "demo"
    script = tmp_path / "projects/demo/film.js"
    script.write_text("old")
    result = client.post(url + "/build", json={"preview": False})
    assert result.status_code == 202
    jid = result.json()["job_id"]
    wait_for(lambda: runner.lane.get(jid)["state"] == "done")
    assert client.post(url + "/pin/" + jid, json={"pinned": True}).json()["pinned"]
    version = client.get(url).json()["versions"][0]
    assert version["id"] == jid and version["pinned"]
    assert client.get(version["media"][0]["url"]).content == b"complete"
    script.write_text("new")
    backup = client.post(url + "/restore/" + jid).json()["backup_id"]
    assert script.read_text() == "old"
    assert client.post(url + "/restore/" + backup).is_success
    assert script.read_text() == "new"
    (tmp_path / "hang").touch()
    jid = client.post(url + "/build", json={}).json()["job_id"]
    wait_for(lambda: (tmp_path / "pids").exists())
    path = url + "/jobs/" + jid
    assert client.post(path + "/cancel").json()["state"] == "cancelled"
    (tmp_path / "hang").unlink()
    new = client.post(path + "/retry").json()["job_id"]
    wait_for(lambda: runner.lane.get(new)["state"] == "done")
