from concurrent.futures import ThreadPoolExecutor
import json
import subprocess
from threading import Event

import pytest

from media_common.video import ffmpeg_bin
from studio_worker import shorts as s, edit, Conflict

SESSION = "shorts-test"


def report(*args):
    pass


@pytest.fixture
def doc(tmp_path, monkeypatch):
    video = tmp_path / "bài thử.mp4"
    video.write_bytes(b"source")
    video.with_suffix(".srt").write_text("\n".join(
        f"{i+1}\n00:00:{i:02d},000 --> 00:00:{i+2:02d},900\nCâu hỏi số {i} có mấy tam giác?\n"
        for i in range(0, 54, 3)), encoding="utf8")
    monkeypatch.setattr("edit_studio.shorts.validate_source_video", lambda path: dict(
        ok=True, path=str(path), width=640, height=360, duration=54, fps=15, has_audio=False,
        timecode_basis="full_source", episode_offset_sec=0))
    monkeypatch.setattr(s, "_proxy", lambda *a: None)
    monkeypatch.setattr(s.subtitles_asr, "transcribe_media_words", lambda *a, **kw: pytest.fail("ASR"))
    s.ingest(tmp_path, report, SESSION, "tep:abc", str(video), 640, 360, "", 15, 3)
    data = s.read(tmp_path, SESSION)
    assert data["sentences"] and str(tmp_path) not in json.dumps(data)
    while len(data["clips"]) < 3:
        data = s.change(tmp_path, SESSION, data["base"], "add", start=3, end=9)
    return data


def test_short_search_keeps_edits_and_conflicts(tmp_path, doc):
    clip = dict(doc["clips"][0], title="Đổi tên", selected=False)
    other = dict(doc["clips"][1], selected=True)
    saved = s.change(tmp_path, SESSION, doc["base"], "edit", patches=[clip, other])
    with pytest.raises(Conflict):
        s.change(tmp_path, SESSION, doc["base"], "search", topic="")
    index = tmp_path / "work/shorts" / SESSION / "transcript_index.json"
    before = index.stat().st_mtime_ns
    new = s.change(tmp_path, SESSION, saved["base"], "search", topic="tam giác")
    assert index.stat().st_mtime_ns == before
    assert new["clips"][0]["title"] == clip["title"]
    assert new["clips"][1]["selected"]


def test_export_merges_concurrent_change_and_isolates_failure(tmp_path, doc, monkeypatch):
    ids = [c["id"] for c in doc["clips"]]
    snaps = s.prepare(tmp_path, SESSION, doc["base"], ids)
    started, edited = Event(), Event()
    calls = []

    def render(m, session, snap, destination):
        calls.append(snap["clip_id"])
        if snap == snaps[0]:
            started.set()
            assert edited.wait(5)
        if snap == snaps[1]:
            raise OSError()

    monkeypatch.setattr(s, "_render", render)
    with ThreadPoolExecutor(max_workers=1) as pool:
        run = pool.submit(s.export, tmp_path, report, SESSION, snaps)
        assert started.wait(5)
        s.change(tmp_path, SESSION, doc["base"], "edit",
                 patches=[dict(doc["clips"][2], title="Đang sửa")])
        edited.set()
        assert run.result()["clips"] == dict(zip(ids, ["ready", "failed", "ready"]))
    result = s.read(tmp_path, SESSION)
    assert result["clips"][0]["status"] == "ready"
    assert result["clips"][1]["status"] == "failed"
    assert result["clips"][2]["title"] == "Đang sửa"
    retry = s.prepare(tmp_path, SESSION, result["base"], ids[1:2])
    s.export(tmp_path, report, SESSION, retry)
    assert calls == ids + ids[1:2]
    assert s.read(tmp_path, SESSION)["clips"][1]["status"] == "ready"


def test_cancel_and_resume(tmp_path, doc, monkeypatch):
    ids = [c["id"] for c in doc["clips"]]
    snaps = s.prepare(tmp_path, SESSION, doc["base"], ids)
    calls = []

    def render(project, path, work):
        calls.append(project.title)
        if len(calls) == 2:
            raise KeyboardInterrupt
        path.write_bytes(b"mp4")

    monkeypatch.setattr(s.renderer, "render_project", render)
    monkeypatch.setattr("edit_studio.shorts.sample_clip_subject_framing",
                        lambda *a: {"sample_focus_x": [.3,.5,.8], "sample_times": [1,2,3]})
    with pytest.raises(KeyboardInterrupt):
        s.export(tmp_path, report, SESSION, snaps)
    assert [c["status"] for c in s.read(tmp_path, SESSION)["clips"]] == ["ready", None, None]
    s.export(tmp_path, report, SESSION, snaps)
    assert len(calls) == 4
    s.export(tmp_path, report, SESSION, s.prepare(tmp_path, SESSION, doc["base"], ids[:1]))
    assert len(list((tmp_path / "output").rglob("*.mp4"))) == 4
    assert len(list((tmp_path / "output").rglob("*.srt"))) == 4


def test_bench(tmp_path, doc, monkeypatch):
    def create_from_project(repo, project, *, title, origin):
        assert repo == tmp_path and title == project.title
        assert origin["clip_id"] == doc["clips"][-1]["id"]
        assert project.segments[0].start == doc["clips"][-1]["start"]
        return "bench1"

    monkeypatch.setattr(edit, "create_from_project", create_from_project, raising=False)
    snap, = s.prepare(tmp_path, SESSION, doc["base"], [doc["clips"][-1]["id"]])
    assert s.bench(tmp_path, report, SESSION, snap) == {"id": "bench1"}


@pytest.mark.integration
@pytest.mark.parametrize("width,height,focus,channel", [(640,360,0,0),(480,360,1,1),(202,360,.4,2)])
def test_real_colour_bars(tmp_path, width, height, focus, channel, monkeypatch):
    video = tmp_path / "vạch màu.mp4"
    run = lambda *args: subprocess.check_output([ffmpeg_bin(), "-v", "error", *args])
    run("-f","lavfi","-i",f"color=blue:s={width}x{height}:r=15:d=2",
        "-vf","drawbox=x=0:w=iw/3:h=ih:color=red:t=fill,drawbox=x=iw*2/3:w=iw/3:h=ih:color=green:t=fill",
        "-threads","1",str(video))
    monkeypatch.setenv("STUDIO_SHORTS_CPU", "1")
    s.ingest(tmp_path, report, SESSION, "tep:1", str(video), width, height, "", 15, 3)
    data = s.read(tmp_path, SESSION)
    data = s.change(tmp_path, SESSION, data["base"], "add", start=0, end=2)
    clip = dict(data["clips"][0], focus_x=focus, lut="none")
    data = s.change(tmp_path, SESSION, data["base"], "edit", patches=[clip])
    s.export(tmp_path, report, SESSION, s.prepare(tmp_path, SESSION, data["base"], [clip["id"]]))
    output, = (tmp_path / "output").rglob("*.mp4")
    rgb = run("-i",str(output),"-frames:v","1","-vf","crop=32:32,scale=1:1","-pix_fmt","rgb24","-f","rawvideo","-")
    assert rgb[channel] == max(rgb) and rgb[channel] > 80


def test_focus_track_matches_bench(tmp_path, doc, monkeypatch):
    monkeypatch.setattr(s, "sample_clip_subject_framing", lambda *a: {
        "sample_times": [4, 6, 8], "sample_focus_x": [.2, .4, .75]})
    clip = dict(doc["clips"][-1], framing_mode="auto_focus")
    data = s.change(tmp_path, SESSION, doc["base"], "edit", patches=[clip])
    snap, = s.prepare(tmp_path, SESSION, data["base"], [clip["id"]])
    project, _ = s._project(s.manager(tmp_path, SESSION), SESSION, snap, tmp_path)
    assert [{"time": seg.start, "x": seg.focus_x} for seg in project.segments] == s.focus(tmp_path, SESSION, 3, 9)
    assert [seg.end for seg in project.segments] == [5, 7, 9]


def test_source_can_be_relinked_without_losing_cuts(tmp_path, doc, monkeypatch):
    path = tmp_path / "đã dời.mp4"
    (tmp_path / "bài thử.mp4").rename(path)
    assert s.read(tmp_path, SESSION)["missing"]
    monkeypatch.setattr(s, "validate_source_video", lambda p: dict(ok=True, duration=54, width=640, height=360))
    data = s.change(tmp_path, SESSION, doc["base"], "replace", source="tep:new", path=str(path))
    assert not data["missing"] and data["source"] == "tep:new"
    assert data["clips"] == doc["clips"] and data["base"] != doc["base"]


def test_warning_edges():
    sentences = [dict(t0=i*3, t1=i*3+2.8, index=i, text="Tam giác cân.") for i in range(3)]
    warnings = s._warnings(sentences, {"start":1, "end":5})
    assert [(w["edge"],w["time"]) for w in warnings] == [("start",0), ("end",5.8)]


@pytest.mark.integration
def test_rotated_silent_hevc_proxy(tmp_path):
    original = tmp_path / "gốc.mov"
    rotated = tmp_path / "dọc không tiếng.mov"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-f", "lavfi", "-i", "color=s=320x180:d=2",
                    "-c:v", "libx265", "-x265-params", "pools=1:frame-threads=1:log-level=error",
                    "-tag:v", "hvc1", str(original)], check=True)
    subprocess.run([ffmpeg_bin(), "-v", "error", "-display_rotation:v:0", "90", "-i", str(original),
                    "-c", "copy", str(rotated)], check=True)
    s.ingest(tmp_path, report, SESSION, "tep:2", str(rotated), 180, 320, "", 15, 3)
    preview = s.validate_source_video(tmp_path / "work/shorts" / SESSION / "proxy.mp4")
    assert preview["height"] == 540 and preview["width"] < 310 and not preview["has_audio"]
    assert s.read(tmp_path, SESSION)["sentences"] == []


def test_poll_unchanged_avoids_transcript(tmp_path, doc, monkeypatch):
    monkeypatch.setattr(s.ShortsManager, "_read_transcript_raw", lambda *a: pytest.fail("large read"))
    result = s.read(tmp_path, SESSION, base=doc["base"])
    assert result["unchanged"] and "sentences" not in result and "peaks" not in result


def test_library_separates_clips_and_keeps_renames(tmp_path, doc, monkeypatch):
    from media_common import video_library as library

    monkeypatch.setattr(library, "_inspect", lambda path: dict(duration=3, width=540, height=960, poster=""))
    monkeypatch.setattr(s, "_render", lambda m, session, snap, dest: dest.write_bytes(b"mp4"))
    ids = [c["id"] for c in doc["clips"][:2]]
    original = s.prepare(tmp_path, SESSION, doc["base"], ids)
    result = s.export(tmp_path, report, SESSION, original)
    first = library.scan(tmp_path)
    assert len(first) == 2
    assert {x["title"] for x in first} == {c["title"] for c in doc["clips"][:2]}
    key = result["keys"][ids[0]]
    renamed = dict(doc["clips"][0], title="Tỉ lệ và góc vuông")
    updated = s.change(tmp_path, SESSION, doc["base"], "edit", patches=[renamed])
    s.export(tmp_path, report, SESSION, s.prepare(tmp_path, SESSION, updated["base"], ids[:1]))
    # Even a late retry must not republish an older title.
    s.export(tmp_path, report, SESSION, original)
    groups = {x["key"]: x for x in library.scan(tmp_path)}
    assert set(groups) == {x["key"] for x in first}
    assert groups[key]["title"] == renamed["title"]
    assert {x["file"].split("/")[-1] for x in groups[key]["versions"]} == {key+".mp4", key+".ban-2.mp4"}


def test_manual_title_and_quote(tmp_path, doc, monkeypatch):
    from media_common import video_library

    data = s.change(tmp_path, SESSION, doc["base"], "add", start=6, end=12)
    clip = data["clips"][-1]
    assert clip["title"] == "Câu hỏi số 6 có mấy tam giác?"
    assert clip["quote"].startswith(clip["title"])
    m = s.manager(tmp_path, SESSION)
    m._write_json_atomic(m._transcript_json_path(SESSION), dict(sentences=[], words=[]))
    data = s.change(tmp_path, SESSION, data["base"], "edit", patches=[dict(clip, title="Đoạn 2")])
    for number in (1, 3):
        data = s.change(tmp_path, SESSION, data["base"], "add", start=0, end=3)
        clip = data["clips"][-1]
        assert clip["title"] == f"Đoạn {number}" and clip["quote"] == ""
    monkeypatch.setattr(video_library, "_inspect", lambda path: dict(duration=3, width=540, height=960, poster=""))
    monkeypatch.setattr(s, "_render", lambda m, session, snap, dest: dest.write_bytes(b"mp4"))
    messages = []
    snaps = s.prepare(tmp_path, SESSION, data["base"], [clip["id"]])
    s.export(tmp_path, lambda msg, *a: messages.append(msg), SESSION, snaps)
    assert messages == ["Đang xuất đoạn 1 trên 1 · Đoạn 3"]
    assert video_library.scan(tmp_path)[0]["title"] == "Đoạn 3"
    cli = s.ShortsManager(work_root=tmp_path / "work", output_root=tmp_path / "output")
    cli.add_manual_clip(SESSION, start=0, end=2)
    legacy = cli._read_session_raw(SESSION)["clips"][-1]
    assert legacy["title"].startswith("Đoạn cắt thủ công #")
    assert legacy["quote"] == "(Đoạn cắt theo mốc thủ công)"


def test_compare_short_names(tmp_path, monkeypatch):
    def fake(left, right, dest, **params):
        dest.write_bytes(b"mp4")
        return dest

    monkeypatch.setattr(s, "render_ab_comparison", fake)
    for _ in range(2):
        s.compare(tmp_path, report, "bai", "left", "right", "left")
    names = {p.name for p in (tmp_path / "output/bai").glob("*.mp4")}
    assert names == {"bai.so-sanh.mp4", "bai.so-sanh-2.mp4"}


def test_web_has_no_implicit_polish(tmp_path, doc, monkeypatch):
    outputs = []
    def render(project, path, work):
        outputs.append(project.to_dict())
        path.write_bytes(b"mp4")

    monkeypatch.setattr(s.renderer, "render_project", render)
    monkeypatch.setattr(s, "_tracking", lambda *args: [{"time": 0, "x": .5}])
    assert doc["clips"][0]["title"].startswith("Câu hỏi số")
    assert all(c["lut"] == "none" for c in doc["clips"])
    snaps = s.prepare(tmp_path, SESSION, doc["base"], [doc["clips"][0]["id"]])
    s.export(tmp_path, report, SESSION, snaps)
    result = s.bench(tmp_path, report, SESSION, snaps[0])
    outputs.append(json.loads((tmp_path / "work/edits" / result["id"] / "edit-project.json").read_bytes()))
    assert len(outputs) == 2
    for project in outputs:
        assert not project["sfx_cues"] and not project["vfx_cues"] and not project["callouts"]
        assert not project["progress_bar"] and not project["vignette"] and not project["film_grain"]
        assert not project["hook_behind_text"] and project["lut"] == "none"
        assert project["captions"]
    assert s.ShortsManager()._candidate_to_clip_record("clip-01", dict(
        title="CLI", role_tag="manual", role_label_vi="", start=0, end=15))["lut"] == "clean-crisp-edu"


def test_web_title_and_empty_session(tmp_path, doc):
    m = s.manager(tmp_path, SESSION)
    data = m._read_session_raw(SESSION)
    data["clips"] = []
    s._store(m, data)
    assert edit.recent(tmp_path)[0]["note"] == "Cắt Shorts · chưa có đoạn nào"
    updated = s.change(tmp_path, SESSION, s.read(tmp_path, SESSION)["base"], "search", topic="")
    assert updated["clips"][0]["title"].startswith("Câu hỏi số")
    assert updated["clips"][0]["lut"] == "none"


@pytest.mark.integration
def test_compare_progress_and_version(tmp_path):
    video = tmp_path / "source.mp4"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-f", "lavfi", "-i", "testsrc2=s=320x180:r=20:d=4",
                    "-threads", "1", str(video)], check=True)
    events = []
    result = s.compare(tmp_path, lambda *row: events.append(row), "test", video, video, "left")
    assert result["version"]
    assert any(len(row) == 4 and 0 < row[-1] < 100 for row in events)
    assert events[-1][-1] == 100
