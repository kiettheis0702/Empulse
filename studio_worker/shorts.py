"""Studio Shorts. Hold the OS lock only for read/merge/write, never while encoding."""
from dataclasses import replace
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import traceback
from uuid import uuid4

from edit_studio import renderer, subtitles_asr
from edit_studio.fetcher import render_ab_comparison
from edit_studio.shorts import (
    ShortsManager, WordSpan, compute_clip_context, sample_clip_subject_framing,
    _compute_source_fingerprint, _now_iso, validate_source_video,
)
from media_common.video import ffmpeg_bin
from media_common.video_library import _lock, set_studio_title
from . import Conflict


def manager(repo, session):
    m = ShortsManager(work_root=repo / "work", output_root=repo / "output", auto_style=False)
    if not re.fullmatch("[a-z0-9-]{1,60}", session) or m.session_dir(session) != repo / "work/shorts" / session:
        raise ValueError("Mã phiên không hợp lệ.")
    return m


def _base(data):
    # A completed export doesn't invalidate edits being typed in another process.
    fields = [{k: v for k, v in c.items() if k not in ("web_result", "latest_ready_revision_id", "revisions")}
              for c in data["clips"]]
    return hashlib.sha256(json.dumps([data["source_path"], data["title"], fields, data["search_config"]],
                                     sort_keys=True).encode()).hexdigest()


def _checked(m, session, base):
    data = m._read_session_raw(session)
    if base != _base(data):
        raise Conflict("AI vừa sửa phiên này.")
    return data


def _store(m, data):
    data["updated_at"] = _now_iso()
    m._write_json_atomic(m._session_json_path(data["slug"]), data)


def _proxy(path, folder, report):
    report("Đang chuẩn bị bản xem thử")
    target = folder / "proxy.mp4"
    temp = folder / "building.mp4"
    subprocess.run([ffmpeg_bin(), "-nostdin", "-v", "error", "-y", "-i", str(path),
                    "-vf", "scale=-2:540,setsar=1", "-c:v", "libx264", "-threads", "2",
                    "-preset", "veryfast", "-pix_fmt", "yuv420p", "-g", "15", "-c:a", "aac",
                    "-movflags", "+faststart", str(temp)], check=True)
    temp.replace(target)


def ingest(repo, report, session, source, path, width, height, topic, length, count):
    m = manager(repo, session)
    folder = m.session_dir(session)
    folder.mkdir(parents=True, exist_ok=True)
    if (folder / "ready").exists():
        return {"session": session}
    report("Đang chép lời trên máy", 1, 3)
    path = Path(path)
    m.ingest_source(video_path=path, session_slug=session, topic_query=topic,
                    min_duration=length, max_duration={15: 30, 30: 60, 60: 90}[length],
                    max_candidates=count, progress=subtitles_asr.transcription_progress(report))
    data = m._read_session_raw(session)
    data.update(source_ref=source, source_width=width, source_height=height)
    report("Đang đọc sóng âm", 2, 3)
    if data["source_has_audio"]:
        from edit_studio.studio_server import compute_waveform_peaks
        peaks = compute_waveform_peaks(path, max(180, int(data["source_duration"] * 4)))
        m._write_json_atomic(folder / "wave.json", peaks)
    _proxy(path, folder, report)
    report("Đang lưu các đoạn gợi ý", 3, 3)
    _store(m, data)
    (folder / "ready").touch()
    return {"session": session}


def _warnings(sentences, c):
    ctx = compute_clip_context(sentences, c["start"], c["end"])
    result = []
    for text in ctx["boundary_warnings"]:
        start = text.startswith(("Mốc vào", "Câu mở"))
        group = ("before" if start else "after") if not text.startswith("Mốc") else "inside"
        rows = ctx[group]
        if rows:
            row = rows[-1 if group == "before" or (group == "inside" and not start) else 0]
            result.append(dict(text=text, edge="start" if start else "end", time=row["t0" if start else "t1"]))
    return result


EDITABLE = ("title", "start", "end", "framing_mode", "focus_x", "caption_style", "lut", "selected")


def read(repo, session, base=None):
    m = manager(repo, session)
    folder = m.session_dir(session)
    if not (folder / "ready").exists():
        raise FileNotFoundError
    with _lock(folder):
        data = m._read_session_raw(session)
    revision = _base(data)
    missing = not Path(data["source_path"]).is_file()
    if base == revision:
        return dict(unchanged=True, missing=missing)
    sentences = m._read_transcript_raw(session)["sentences"]
    wave = folder / "wave.json"
    clips = []
    for c in data["clips"]:
        result = c.get("web_result") or {}
        clips.append(dict(id=c["clip_id"], quote=c["quote"], warnings=_warnings(sentences, c),
                          status=result.get("status") if result.get("version") == c["spec_version"] else None,
                          **{k: c.get(k, False) for k in EDITABLE}))
    return dict(base=revision, title=data["title"], source=data["source_ref"],
                missing=missing, duration=data["source_duration"],
                width=data["source_width"], height=data["source_height"], clips=clips,
                sentences=sentences, peaks=json.loads(wave.read_text()) if wave.exists() else [])


def change(repo, session, base, action, **params):
    m = manager(repo, session)
    folder = m.session_dir(session)
    with _lock(folder):
        data = _checked(m, session, base)
        if action == "search":
            config = dict(data["search_config"], topic_query=params["topic"])
            config.pop("default_profile", None)
            m.requery_candidates(session, **config, preserve_edits=True)
        elif action == "add":
            if not 0 <= params["start"] <= params["end"] - 1 <= data["source_duration"] - 1:
                raise ValueError("Khoảng cắt không hợp lệ.")
            m.add_manual_clip(session, start=params["start"], end=params["end"], framing_mode="manual_focus")
        elif action == "replace":
            path = Path(params["path"])
            meta = validate_source_video(path)
            if not meta["ok"] or abs(meta["duration"] - data["source_duration"]) > .1:
                raise ValueError("Hãy chọn lại đúng video gốc.")
            data.update(source_path=str(path), source_rel=m._rel_or_abs(path), source_ref=params["source"],
                        source_fingerprint=_compute_source_fingerprint(path, meta))
            _store(m, data)
        else:
            by_id = {c["clip_id"]: c for c in data["clips"]}
            for patch in params["patches"]:
                c = by_id[patch["id"]]
                if not (0 <= patch["start"] and patch["start"] + .5 <= patch["end"] <= data["source_duration"]):
                    raise ValueError("Khoảng cắt không hợp lệ.")
                if any(c[k] != patch[k] for k in EDITABLE if k != "selected"):
                    if (patch["start"], patch["end"]) != (c["start"], c["end"]):
                        sentences = m._read_transcript_raw(session)["sentences"]
                        inside = compute_clip_context(sentences, patch["start"], patch["end"])["inside"]
                        c["quote"] = " ".join(row["text"] for row in inside[:2])
                    c["spec_version"] += 1
                c.update({k: patch[k] for k in EDITABLE}, web_edited=True)
                c["review_status"] = "approved" if c["selected"] else "suggested"
            _store(m, data)
    return read(repo, session)


def focus(repo, session, start, end):
    m = manager(repo, session)
    with _lock(m.session_dir(session)):
        data = m._read_session_raw(session)
    return _tracking(data, start, end)


def _tracking(data, start, end):
    if data["source_width"] <= data["source_height"] * 1.05:
        return [{"time": start, "x": .5}]
    sample = sample_clip_subject_framing(Path(data["source_path"]), start, end)
    positions = sample["sample_focus_x"]
    times = sample["sample_times"]
    track = [{"time": start, "x": positions[0]}]
    for i in range(1, len(times)):
        if abs(positions[i] - track[-1]["x"]) >= .04 and end - start >= 1:
            track.append({"time": (times[i-1] + times[i]) / 2, "x": positions[i]})
    return track


def prepare(repo, session, base, ids):
    m = manager(repo, session)
    with _lock(m.session_dir(session)):
        data = _checked(m, session, base)
        by_id = {c["clip_id"]: c for c in data["clips"]}
        return [dict({k: v for k, v in by_id[i].items() if k not in ("revisions", "web_result")},
                     revision_id=uuid4().hex) for i in dict.fromkeys(ids)]


def _project(m, session, snap, directory):
    with _lock(m.session_dir(session)):
        data = m._read_session_raw(session)
    words = [WordSpan(**w) for w in m._read_transcript_raw(session)["words"]]
    auto = snap["framing_mode"] == "auto_focus"
    spec = dict(snap, framing_mode="manual_focus") if auto else snap
    project, origin = m._build_edit_project_from_snapshot(data, spec, words, directory)
    if auto:
        origin["framing_mode"] = "auto_focus"
        track = _tracking(data, snap["start"], snap["end"])
        ends = [point["time"] for point in track[1:]] + [snap["end"]]
        project.segments = [replace(project.segments[0], index=i+1, start=point["time"],
                                    end=ends[i], focus_x=point["x"]) for i, point in enumerate(track)]
    return project, origin


def bench(repo, report, session, snap):
    from .edit import create_from_project
    m = manager(repo, session)
    report("Đang mở trong Bàn dựng")
    project, origin = _project(m, session, snap, m.session_dir(session) / "bench" / snap["revision_id"])
    if snap["caption_style"] == "none":
        project.captions = []
    return {"id": create_from_project(repo, project, title=project.title, origin=origin)}


def _target(repo, key, name):
    folder = repo / "output" / key
    if not re.fullmatch(r"[\w -][\w .-]*", key) or folder.resolve() != folder or key.endswith((" ", ".")):
        raise ValueError("Tên video không hợp lệ.")
    folder.mkdir(parents=True, exist_ok=True)
    return folder / name


def _edition(repo, m, session, key, rid):
    # Reserve the number before FFmpeg starts. An interrupted job may be retried
    # even after a different export, or just after the MP4 was published.
    with _lock(m.session_dir(session)):
        data = m._read_session_raw(session)
        editions = data.setdefault("web_editions", {}).setdefault(key, {})
        number = editions.get(rid, max(editions.values(), default=0) + 1)
        while True:
            suffix = "" if number == 1 else f".ban-{number}"
            out = _target(repo, session, f"{key}{suffix}.mp4")
            if rid in editions:
                if out.is_file() and any(r["revision_id"] == rid for c in data["clips"] for r in c["revisions"]):
                    return None
                return out
            if not out.exists() and not out.with_suffix(".srt").exists():
                editions[rid] = number
                _store(m, data)
                return out
            number += 1


def _render(m, session, snap, destination):
    if destination.is_file():
        return  # Retry after cancellation: MP4 is published last.
    with TemporaryDirectory(dir=m.session_dir(session)) as temp:
        directory = Path(temp)
        project, _ = _project(m, session, snap, directory)
        video = directory / "short.mp4"
        srt = video.with_suffix(".srt")
        subtitles_asr.write_srt_from_cues(project.captions, srt)
        if snap["caption_style"] == "none":
            project.captions = []
        renderer.render_project(project, video, directory)
        srt.replace(destination.with_suffix(".srt"))
        video.replace(destination)


def export(repo, report, session, snaps):
    m = manager(repo, session)
    if os.getenv("STUDIO_SHORTS_CPU") == "1":
        renderer._NVENC_AVAILABLE = False
    results, keys = {}, {}
    for i, snap in enumerate(snaps):
        cid = snap["clip_id"]
        if not re.fullmatch(r"clip-\d+", cid):
            raise ValueError("Mã đoạn không hợp lệ.")
        report(f"Đang xuất đoạn {i+1} trên {len(snaps)} · {snap['title']}", i, len(snaps), 100*i/len(snaps))
        try:
            key = f"{session}-{cid}"
            out = _edition(repo, m, session, key, snap["revision_id"])
            if out is None:
                results[cid], keys[cid] = "ready", key
                continue
            _render(m, session, snap, out)
            set_studio_title(out.parent, key, snap["title"] or cid)
            keys[cid] = key
            status = "ready"
        except Exception:
            traceback.print_exc()
            status = "failed"
        results[cid] = status
        with _lock(m.session_dir(session)):
            data = m._read_session_raw(session)
            for c in data["clips"]:
                if c["clip_id"] == cid:
                    c["web_result"] = dict(status=status, version=snap["spec_version"])
                    if status == "ready":
                        rid = snap["revision_id"]
                        if not any(r["revision_id"] == rid for r in c["revisions"]):
                            c["revisions"].append(dict(
                                revision_id=rid, revision_number=len(c["revisions"]) + 1, status="ready",
                                preview=False, spec_version=snap["spec_version"], spec_snapshot=snap,
                                mp4_rel=m._rel_or_abs(out), srt_rel=m._rel_or_abs(out.with_suffix(".srt")),
                                finished_at=_now_iso(), exports={}))
                        c["latest_ready_revision_id"] = rid
                    _store(m, data)
                    break
    return {"clips": results, "keys": keys}


def compare(repo, report, key, left, right, audio):
    def progress(done, total):
        if total > 0:
            report("Đang lưu thành video", int(done), int(total), min(99, 100 * done / total))

    report("Đang lưu thành video")
    target = _target(repo, key, f"{key}.so-sanh.mp4")
    with TemporaryDirectory(dir=target.parent) as temp:
        out = render_ab_comparison(Path(left), Path(right), Path(temp) / "building.tmp",
                                   left_label="Trái", right_label="Phải", audio_from=audio, full_length=True,
                                   progress=progress)
        with _lock(repo / "work" / "studio-comparisons"):
            number = 1
            while target.exists():
                number += 1
                target = target.with_name(f"{key}.so-sanh-{number}.mp4")
            out.replace(target)
    report("Đã lưu video so sánh.", 1, 1, 100)
    return {"key": key, "version": hashlib.sha256(target.relative_to(repo).as_posix().encode()).hexdigest()}


METHODS = {"shorts.read": read, "shorts.change": change, "shorts.prepare": prepare, "shorts.focus": focus}
JOBS = {"shorts-ingest": ingest, "shorts-export": export, "shorts-bench": bench, "compare": compare}
