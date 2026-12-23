import os
from datetime import datetime, timedelta

import pytest
from edit_studio.timeline import ClipSegment, EditProject
from studio_worker import edit
from studio_worker.tests.test_edit import video, report


def make(repo, origin=None):
    src = video(repo)
    project = EditProject("name", str(src), width=160, height=90, fps=10, has_audio=False,
                          segments=[ClipSegment(1, 0, 1), ClipSegment(2, 1, 2)])
    sid = edit.create_from_project(repo, project, title="Bài học", origin=origin or {})
    doc = edit.document(repo, sid)
    return sid, edit.snapshot(repo, sid, doc["base"])


@pytest.mark.parametrize("key", ["mot-nam", None])
def test_publish_names_and_retries(tmp_path, monkeypatch, key):
    sid, version = make(tmp_path, {"ref": "video:xyz", "key": key} if key else {"shorts": "a"})
    monkeypatch.setattr("edit_studio.renderer.render_project", lambda p, dest, *a, **kw: dest.write_bytes(b"ok"))
    out = tmp_path / "output" / sid
    first = edit.publish(tmp_path, report, sid, version, "mp4")
    assert first["key"] == (key or sid)
    assert (out / ((key + ".ban-dung-1.mp4") if key else (sid + ".mp4"))).exists()
    for _ in range(2):
        result = edit.publish(tmp_path, report, sid, version, "mp4", request="a" * 32)
        assert result["key"] == (key or sid)
    stems = {key + ".ban-dung-1", key + ".ban-dung-2"} if key else {sid, sid + ".ban-2"}
    assert {p.stem for p in out.glob("*.mp4")} == stems
    assert {p.stem for p in out.glob("*.srt")} == stems
    if not key:
        assert edit.read(out / "studio.json")["titles"][sid] == "Bài học"


def test_measured_progress(tmp_path):
    sid, version = make(tmp_path)
    events = []
    edit.publish(tmp_path, lambda stage, step, total, progress: events.append((stage, progress)),
                 sid, version, "mp4")
    for expected in ["Cắt và dựng từng đoạn", "Chèn hình và hiệu ứng", "Trộn âm thanh", "Đóng gói video"]:
        assert any(expected in msg for msg, _ in events)
    assert all("profile=" not in msg and "Bạn có thể rời trang" not in msg for msg, _ in events)
    pct = [v for _, v in events]
    assert pct == sorted(pct) and pct[-1] == 100
    assert len(set(v for msg, v in events if msg.startswith("Cắt và dựng từng đoạn"))) >= 3


def test_exporter_details_stay_out_of_public_messages(tmp_path, monkeypatch):
    from studio_worker import JobError

    sid, version = make(tmp_path)
    events = []

    def fail(*args):
        raise ValueError("internal exporter diagnostics")

    monkeypatch.setattr(edit, "install", fail)
    with pytest.raises(ValueError) as error:
        edit.publish(tmp_path, events.append, sid, version, "capcut")
    assert not isinstance(error.value, JobError)
    assert events == ["Đang xuất bản dựng"]


def test_transcript_is_source_timed_and_never_overwrites_edit(tmp_path, monkeypatch):
    sid, version = make(tmp_path)
    root = edit.folder(tmp_path, sid)
    src = tmp_path / "bài giảng 3.mov"
    src.with_suffix(".srt").write_text("1\n00:00:01,100 --> 00:00:01,800\nChào\n", encoding="utf8")
    monkeypatch.setattr(edit, "generate_subtitles_for_media", lambda *a, **kw: pytest.fail("GPU"))
    raw = (root / "edit-project.json").read_bytes()
    job = edit.JOBS["edit-captions"](tmp_path, report, session=sid, version=version)
    cues = edit.METHODS["edit.transcript"](tmp_path, session=sid, token=job["token"])
    ref = edit.document(tmp_path, sid)["project"]["source"]
    assert cues[ref][0]["t0"] == 1.1
    assert (root / "edit-project.json").read_bytes() == raw


def test_recent_dates_and_unready(tmp_path):
    sid, _ = make(tmp_path)
    path = edit.folder(tmp_path, sid) / "edit-project.json"
    old = datetime.now() - timedelta(days=3)
    os.utime(path, (old.timestamp(), old.timestamp()))
    assert edit.recent(tmp_path)[0]["note"] == "Bàn dựng · sửa " + old.strftime("%d/%m")
    out = tmp_path / "output" / sid
    out.mkdir(parents=True)
    (out / (sid + ".mp4")).touch()
    assert "đã dựng lúc" in edit.recent(tmp_path)[0]["note"]
    pending = edit.reserve(tmp_path, "Mới", {}, {}, "ghep")
    row = next(r for r in edit.recent(tmp_path) if r["id"] == pending)
    assert "chưa chuẩn bị xong" in row["note"]


def test_recent_shorts_visibility(tmp_path):
    path = tmp_path / "work/shorts/a/session.json"
    edit.write(path, {"slug": "a", "source_ref": "tep:x"})
    assert all(r["kind"] != "shorts" for r in edit.recent(tmp_path))
    (path.parent / "ready").touch()
    row = next(r for r in edit.recent(tmp_path) if r["kind"] == "shorts")
    assert row["poster"] == "/v1/work/sources/tep:x/poster"


def test_version_numbers_follow_library_key_across_sessions(tmp_path, monkeypatch):
    sid, version = make(tmp_path, {"ref": "video:other-version", "key": "lesson"})
    other = tmp_path / "output/edit-1234567890abcdef"
    other.mkdir(parents=True)
    (other / "lesson.ban-dung-4.mp4").touch()
    monkeypatch.setattr("edit_studio.renderer.render_project", lambda p, dest, *a, **kw: dest.write_bytes(b"ok"))
    edit.publish(tmp_path, report, sid, version, "mp4")
    assert (tmp_path / "output" / sid / "lesson.ban-dung-5.mp4").is_file()
