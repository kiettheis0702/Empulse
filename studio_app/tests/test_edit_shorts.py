"""Shorts → editor through the real job runner and HTTP media policy."""
import json
import subprocess
import time

from media_common.video import ffmpeg_bin


def finish(client, response):
    assert response.is_success, response.text
    url = "/v1/work/jobs/" + response.json()["id"]
    deadline = time.monotonic() + 60
    while time.monotonic() < deadline:
        job = client.get(url).json()
        if job["state"] == "done":
            return job["result"]
        assert job["state"] in {"queued", "running"}, job
        time.sleep(.1)
    raise TimeoutError(url)


def test_shorts_to_bench_proxy(client, tmp_path):
    src = tmp_path / "clip.mp4"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-f", "lavfi", "-i", "testsrc2=s=90x160:d=18:r=8",
                    "-c:v", "libx264", "-threads", "1", str(src)], check=True)
    src.with_suffix(".srt").write_text("\n".join(
        f"{i+1}\n00:00:{i:02d},000 --> 00:00:{i+2:02d},900\nCâu hỏi số {i} có mấy tam giác?\n"
        for i in range(0, 18, 3)), encoding="utf8")
    client.get("/studio/")
    ref = client.post("/v1/work/sources/link", json={"url": str(src)}).json()["ref"]
    shorts = "/v1/edit/shorts"
    slug = finish(client, client.post(shorts, json=dict(source=ref, length=15)))["session"]
    shorts += "/" + slug
    data = client.get(shorts).json()
    added = client.post(shorts + "/add", json=dict(base=data["base"], start=1, end=5)).json()
    clip = added["clips"][-1]["id"]
    sid = finish(client, client.post(shorts + "/bench/" + clip, json=dict(base=added["base"])))["id"]
    path = "/v1/edit/sessions/" + sid
    doc = client.get(path).json()
    key = doc["project"]["source"]
    url = doc["assets"][key]["url"]
    proxy = tmp_path / "work/shorts" / slug / "proxy.mp4"
    header = {"Range": "bytes=8-39"}
    result = client.get(url, headers=header)
    assert result.status_code == 206
    assert result.content == proxy.read_bytes()[8:40]
    assert url == shorts + "/proxy"
    assert client.get(url).status_code == 200
    assert proxy.stat().st_nlink == 1

    # Old sessions wrote an MP4 hardlink next to the waveform JSON.
    folder = tmp_path / "work/edits" / sid / "proxy"
    info, = folder.glob("*.json")
    link = info.with_suffix(".mp4")
    assert not link.exists()
    legacy = {k: v for k, v in json.loads(info.read_bytes()).items()
              if k in {"peaks", "duration", "image", "freezes"}}
    info.write_text(json.dumps(legacy))
    link.hardlink_to(proxy)
    local = path + "/media/" + info.stem
    assert client.get(local).status_code == 404
    doc = client.get(path).json()
    assert not link.exists() and proxy.stat().st_nlink == 1
    assert doc["assets"][key]["url"] == url
    assert client.get(doc["assets"][key]["url"], headers=header).content == result.content

    proxy.unlink()
    assert client.get(url).status_code == 404
    assert client.get(path, params={"known": doc["base"]}).json()["pending"] == [key]
    assert not client.get(path).json()["assets"][key]["url"]
    finish(client, client.post(path + "/proxy"))
    fresh = client.get(path).json()
    assert fresh["base"] == doc["base"]
    assert not fresh["pending"] and fresh["assets"][key]["url"] == local
    assert client.get(local, headers=header).status_code == 206
