import json
from io import BytesIO

import pytest

from vidgen import tts


def studio_reply(tmp_path, size=1):
    wav = tmp_path / "clip.wav"
    wav.write_bytes(b"RIFF")
    return {
        "wav_path": str(wav), "job_dir": str(tmp_path),
        "words": [dict(text="Xin", t0=0, t1=.4), dict(text="chào.", t0=.4, t1=1.)],
        "review": dict(version=1, checked=size, ok=False, to_review=[
            dict(chunk=i + 1, scene_id=None, audio=wav.name, time=[0., 1.], detail="Cần nghe lại")
            for i in range(size)]),
    }


@pytest.mark.parametrize("server", [True, False])
def test_single_and_cached_report(tmp_path, monkeypatch, server):
    reply = studio_reply(tmp_path)
    cache = tmp_path / "cache"
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    monkeypatch.setattr(tts, "_studio_server_up", lambda url: server)
    monkeypatch.setattr(tts, "_studio_server_status", lambda url: None)
    monkeypatch.setattr(tts.urllib.request, "urlopen", lambda *a, **kw: BytesIO(json.dumps(reply).encode()))
    monkeypatch.setattr(tts.ffmpeg, "probe_duration", lambda p: 1.)
    monkeypatch.setattr(tts, "envelope", lambda *a: [1])

    def cli(cmd, **kw):
        root = tts.Path(cmd[cmd.index("--out-dir") + 1])
        (root / "takes").mkdir()
        (root / "takes" / "clip.wav").write_bytes(b"RIFF")
        reply["review"]["to_review"][0]["audio"] = "takes/clip.wav"
        (root / "voice_48k.wav").write_bytes(b"RIFF")
        (root / "manifest.json").write_text(json.dumps({"words": reply["words"]}))
        (root / "review.json").write_text(json.dumps(reply["review"]))
        return tts.subprocess.CompletedProcess(cmd, 0)

    monkeypatch.setenv("VOICE_STUDIO_PYTHON", str(tmp_path / "clip.wav"))
    monkeypatch.setattr(tts.subprocess, "run", cli)
    for cached in (False, True):
        out = tts.synthesize("Xin chào.", "fake", cache, provider="studio")
        assert out.cached is cached
        logs = []
        tts.publish_studio_review({"one": out}, tmp_path, logs.append)
        path = tmp_path / "voice-review.json"
        row, = json.loads(path.read_text(encoding="utf8"))["to_review"]
        assert row["scene_id"] == "one" and (tmp_path / row["audio"]).read_bytes() == b"RIFF"
        assert str(path) in logs[0]


def test_one_summary_per_job_and_five_lines_max(tmp_path):
    logs = []
    reply = studio_reply(tmp_path, 6)
    shared = tts.TTSResult(tmp_path, 3., [], False, False, studio_report=reply)
    tts.publish_studio_review({"a": shared, "b": shared}, tmp_path, logs.append)
    dest = tmp_path / "voice-review.json"
    assert len(logs) == 5 and json.loads(dest.read_bytes())["checked"] == 6
    # Separate jobs have independent clocks and chunk counters.
    other = tts.TTSResult(tmp_path, 1., [], True, False, studio_report=studio_reply(tmp_path))
    tts.publish_studio_review({"a": shared, "b": other}, tmp_path, logs.append)
    last = json.loads(dest.read_bytes())["to_review"][-1]
    assert last["time"] == [3., 4.] and last["chunk"] == 7 and last["scene_id"] == "b"
    reply.pop("review")
    tts.publish_studio_review({"a": shared}, tmp_path, pytest.fail)
    assert not dest.exists()


def test_scoped_build_with_server_report(tmp_path, monkeypatch):
    from vidgen import build

    monkeypatch.setattr(build, "WORK_ROOT", tmp_path / "work")
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    monkeypatch.setattr(tts, "_studio_server_up", lambda url: True)
    monkeypatch.setattr(tts, "_studio_server_status", lambda url: None)
    monkeypatch.setattr(tts, "envelope", lambda *a: [1])
    reply = studio_reply(tmp_path)
    reply["review"]["checked"] = 2
    reply["review"]["to_review"][0].update(chunk=2, scene_id="b", time=[1.1, 1.9])
    reply["scenes"] = {s: dict(audio=reply["wav_path"], duration=1., words=reply["words"]) for s in ("a", "b")}
    def respond(req, **kw):
        if req.full_url.endswith("/v1/text/check"):
            return BytesIO(b'{"ok":true,"issues":[]}')
        return BytesIO(json.dumps(reply).encode())

    monkeypatch.setattr(tts.urllib.request, "urlopen", respond)
    folder = tmp_path / "example"
    folder.mkdir()
    project = folder / "project.json"
    project.write_text(json.dumps(dict(
        title="Review", template="bespoke", voice=dict(provider="studio", name="fake"),
        music=dict(file="none"), sfx=False, scenes=[
            dict(id=s, kind=k, narration="Xin chào.", target_duration=1.)
            for s, k in [("a", "hook"), ("b", "outro")]])), encoding="utf8")
    logs = []
    prepared = build.prepare(project, log=logs.append)
    dest = prepared.work / "voice-review.json"
    report = json.loads(dest.read_bytes())
    assert report["checked"] == 2
    row, = report["to_review"]
    assert row["scene_id"] == "b" and row["time"] == [1.1, 1.9] and row["chunk"] == 2
    assert (dest.parent / row["audio"]).is_file() and any(str(dest) in msg for msg in logs)
