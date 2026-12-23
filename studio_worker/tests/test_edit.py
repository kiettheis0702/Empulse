import json
import subprocess

import pytest
from edit_studio.timeline import ClipSegment, EditProject
from media_common.video import ffmpeg_bin, probe_media
from studio_worker import Conflict
from studio_worker.edit import (create_from_project, document, folder, prepare, publish, recent,
                                reserve, save, snapshot)


def report(*args):
    pass


def video(tmp_path, length=3):
    src = tmp_path / f"bài giảng {length}.mov"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-f", "lavfi", "-i",
                    f"testsrc2=size=160x90:rate=10:duration={length}",
                    "-c:v", "libx264", "-threads", "1", str(src)], check=True)
    return src


def test_revisions(tmp_path):
    src = video(tmp_path)
    project = EditProject("A", str(src), segments=[ClipSegment(1, 0, 1), ClipSegment(2, 1, 3, str(src))])
    sid = create_from_project(tmp_path, project, title="A", origin={})
    root = folder(tmp_path, sid)
    res = document(tmp_path, sid)
    assert str(src) not in json.dumps(res, ensure_ascii=False)
    version = snapshot(tmp_path, sid, res["base"])
    project.title = "AI"
    (root / "edit-project.json").write_text(json.dumps(project.to_dict()))
    with pytest.raises(Conflict):
        save(tmp_path, sid, res["base"], res["project"], {})
    src.unlink()
    latest = document(tmp_path, sid)
    assert latest["missing"] and latest["project"]["title"] == "AI"
    assert json.loads((root / "snapshots" / (version[:32] + ".json")).read_bytes())["title"] == "A"
    local = res["project"]
    local["source"] = local["segments"][1]["source"] = "tep:new"
    with pytest.raises(ValueError, match="ngắn hơn"):
        save(tmp_path, sid, latest["base"], local, {"tep:new": str(video(tmp_path, 1))})
    path = str(video(tmp_path, 4))
    base = save(tmp_path, sid, latest["base"], local, {"tep:new": path})["base"]
    for i in range(21):
        local["title"] = str(i)
        base = save(tmp_path, sid, base, local, {})["base"]
    assert len(list((root / "history").glob("*.json"))) == 20
    doc = json.loads((root / "edit-project.json").read_bytes())
    assert doc["source"] == doc["segments"][1]["source"] == path


def test_prepare_and_publish(tmp_path, monkeypatch):
    src = video(tmp_path)
    src.with_suffix(".srt").write_text("1\n00:00:00,000 --> 00:00:02,000\nXin chào\n", encoding="utf8")
    sid = reserve(tmp_path, "A", {}, {"tep:x": str(src)}, "chinh")
    prepare(tmp_path, report, sid, ["tep:x"], dict(profile="empire-edu", aspect="9:16",
                                                  captions=True, sfx=False, cut_silence=True))
    res = document(tmp_path, sid)
    assert res["project"]["captions"] and not res["pending"]
    version = snapshot(tmp_path, sid, res["base"])
    def interrupted(project, path, *args, **kwargs):
        path.write_bytes(b"unfinished")
        raise InterruptedError
    monkeypatch.setattr("edit_studio.renderer.render_project", interrupted)
    with pytest.raises(InterruptedError):
        publish(tmp_path, report, sid, version, "mp4")
    assert not (tmp_path / "output").exists()
    for fmt in ["xml", "fcpxml", "srt"]:
        result = publish(tmp_path, report, sid, version, fmt)
        assert result["url"].endswith("." + fmt)
    monkeypatch.setenv("LOCALAPPDATA", str(tmp_path))
    with pytest.raises(ValueError, match="Chưa cài"):
        publish(tmp_path, report, sid, version, "capcut")
    drafts = tmp_path / "CapCut/User Data/Projects/com.lveditor.draft"
    drafts.mkdir(parents=True)
    monkeypatch.setattr("subprocess.check_output", lambda *args, **kwargs: b"")
    publish(tmp_path, report, sid, version, "capcut")
    assert list(drafts.glob("*/draft_content.json"))


@pytest.mark.integration
def test_long_vfr_rotated_silent_hevc(tmp_path):
    src = tmp_path / "bài dài.mov"
    cmd = [ffmpeg_bin(), "-v", "error", "-nostdin"]
    subprocess.run(cmd + ["-f", "lavfi", "-i", "testsrc=size=96x54:rate=1:duration=5400",
                          "-vf", "select='not(eq(mod(n,3),1))',format=yuv420p", "-fps_mode", "vfr",
                          "-c:v", "libx265", "-x265-params", "pools=1:frame-threads=1",
                          "-threads", "1", str(tmp_path / "a.mov")], check=True)
    subprocess.run(cmd + ["-display_rotation:v:0", "90", "-i", str(tmp_path / "a.mov"),
                          "-c", "copy", str(src)], check=True)
    sid = reserve(tmp_path, "A", {}, {"tep:x": str(src)}, "chinh")
    prepare(tmp_path, report, sid, ["tep:x"], dict(profile="empire-edu", aspect="9:16",
                                                  captions=False, sfx=False, cut_silence=True))
    info = probe_media(next((folder(tmp_path, sid) / "proxy").glob("*.mp4")))
    assert info["height"] == 540 and info["width"] == 304 and not info["has_audio"]
    assert abs(info["duration"] - probe_media(src)["duration"]) < .08


@pytest.mark.parametrize("mode", ["nhac", "mau"])
def test_montage(tmp_path, mode):
    files = {"tep:a": str(video(tmp_path, 4)), "tep:b": str(video(tmp_path, 5))}
    sid = reserve(tmp_path, "Ghép", {}, files, "ghep")
    prepare(tmp_path, report, sid, list(files), dict(mode=mode, length=4,
            reference="tep:b", music="music:calm-synth.mp3"))
    result = document(tmp_path, sid)
    assert {s["source"] for s in result["project"]["segments"]} == set(files)
    assert not result["missing"] and not result["pending"]
    assert result["project"]["edited_duration"] > 0


def test_shorts_and_edits_share_recent_list(tmp_path):
    path = tmp_path / "work/shorts/a/session.json"
    path.parent.mkdir(parents=True)
    path.write_text(json.dumps({"slug": "a", "title": "Short", "clips": [
        {"latest_ready_revision_id": "r1"}, {}]}))
    (path.parent / "ready").touch()
    session = reserve(tmp_path, "Edit", {"ref": "video:1"}, {}, "chinh")
    rows = recent(tmp_path)
    assert len(rows) == 2 and rows[0]["updated_at"] >= rows[1]["updated_at"]
    short = next(r for r in rows if r["kind"] == "shorts")
    assert short["href"] == "bien-tap?shorts=a" and "1 trên 2" in short["note"]
    assert [r["id"] for r in recent(tmp_path, "video:1")] == [session]
