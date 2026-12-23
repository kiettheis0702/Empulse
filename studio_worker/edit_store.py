"""Versioned edit documents. Only opaque media handles cross the HTTP boundary."""
from __future__ import annotations

from datetime import datetime
from hashlib import sha256
import json
from pathlib import Path
import re
import time
from uuid import uuid4

from .edit_freezes import windows, scan_range
from edit_studio.catalog import ROOT
from edit_studio.shorts import ShortsManager, _compute_source_fingerprint
from edit_studio.timeline import EditProject, detect_subject_focus_x
from media_common.video import probe_media
from . import Conflict


def folder(repo, session):
    if not re.fullmatch(r"edit-[a-f0-9]{16}", session):
        raise ValueError("Sai mã phiên.")
    path = repo / "work" / "edits" / session
    if path.resolve() != path or any((path / name).resolve() != path / name for name in (
            "edit-project.json", "session.json", "proxy", "history", "snapshots")):
        raise ValueError("Sai thư mục phiên.")
    return path


def write(path, data, *, expected=None):
    path.parent.mkdir(exist_ok=True, parents=True)
    tmp = path.with_name(uuid4().hex + ".tmp")
    content = json.dumps(data, ensure_ascii=False, allow_nan=False).encode("utf8")
    try:
        tmp.write_bytes(content)
        if expected is not None and sha256(path.read_bytes()).hexdigest() != expected:
            raise Conflict("AI vừa sửa bản dựng này trong Trò chuyện.")
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)
    return sha256(content).hexdigest()


def read(path):
    return json.loads(path.read_bytes())


def reserve(repo, title, origin, files, kind):
    session = "edit-" + uuid4().hex[:16]
    root = folder(repo, session)
    root.mkdir(parents=True)
    write(root / "session.json", dict(title=title, origin=origin, files=files, kind=kind))
    return session


def create_from_project(repo, project: EditProject, *, title: str, origin: dict) -> str:
    ref = local_ref(project.source)
    session = reserve(repo, title, origin, {ref: project.source}, "chinh")
    root = folder(repo, session)
    data = project.to_dict()
    if origin.get("session_slug"):
        for seg in data["segments"]:
            if seg["note"].startswith(str(origin.get("clip_id")) + " ("):
                seg["note"] = ""
        reuse_shorts(repo, root, origin["session_slug"], project, ref)
    write(root / "edit-project.json", data)
    return session


def local_ref(path):
    return "local:" + sha256(path.encode()).hexdigest()[:24]


def media_token(ref):
    return sha256(ref.encode()).hexdigest()[:24]


def shorts_stamp(directory, source):
    proxy = directory / "proxy.mp4"
    if (not (directory / "ready").is_file() or proxy.resolve() != proxy or not proxy.is_file()):
        return None
    stat = proxy.stat()
    if stat.st_nlink != 1 or not stat.st_size:
        return None
    fp = read(directory / "session.json")["source_fingerprint"]
    if _compute_source_fingerprint(source, fp) != fp:
        return None
    return dict(slug=directory.name, source=fp, size=stat.st_size, mtime=stat.st_mtime_ns, inode=stat.st_ino)


def proxy_url(repo, session, info, source, slug):
    """Shared previews use the Shorts HTTP boundary. Never publish a second link."""
    try:
        shared = slug and re.fullmatch("[a-z0-9-]{1,60}", slug)
        if shared:
            directory = repo / "work/shorts" / slug
            old = info.with_suffix(".mp4")
            if old.is_file() and old.resolve() == old and old.stat().st_nlink > 1:
                # Migrate only the editor's entry, even if Shorts was replaced.
                original = directory / "proxy.mp4"
                matched = original.is_file() and original.resolve() == original and old.samefile(original)
                old.unlink()
                stamp = shorts_stamp(directory, source) if matched else None
                if not stamp or not info.is_file():
                    return None
                write(info, dict(read(info), shorts=stamp))
        if not info.is_file():
            return None
        if shared:
            stamp = read(info).get("shorts")
            if stamp:
                if stamp == shorts_stamp(directory, source):
                    return f"/v1/edit/shorts/{slug}/proxy"
                return None
        for ext in (".mp4", ".jpg", ".m4a"):
            local = info.with_suffix(ext)
            if local.is_file() and local.resolve() == local and local.stat().st_nlink == 1:
                return f"/v1/edit/sessions/{session}/media/{info.stem}"
    except (OSError, ValueError, TypeError, KeyError):
        return None


def reuse_shorts(repo, root, slug, project, ref):
    if not re.fullmatch("[a-z0-9-]{1,60}", slug):
        return
    directory = repo / "work/shorts" / slug
    proxy = directory / "proxy.mp4"
    try:
        stamp = shorts_stamp(directory, Path(project.source))
        if not stamp:
            return
        base = root / "proxy" / media_token(ref)
        duration = stamp["source"]["duration"]
        wave = directory / "wave.json"
        peaks = read(wave) if wave.is_file() else []
        if peaks and duration:
            peaks = [peaks[int(i * len(peaks) / (duration * 10))] for i in range(int(duration * 10))]
        # Only scan the Shorts excerpt, never the entire source.
        start = min(s.start for s in project.segments)
        end = max(s.end for s in project.segments)
        freezes = scan_range(proxy, start, end)
        write(base.with_suffix(".json"), dict(peaks=peaks, duration=duration, image=False,
                                              freezes=freezes, shorts=stamp))
    except (OSError, ValueError, TypeError, KeyError):
        # A missing, stale or unreadable cache falls back to the normal proxy job.
        return


def poster_url(session, ref):
    if ref.startswith("local:"):
        return f"/v1/edit/sessions/{session}/poster/{media_token(ref)}"
    return f"/v1/work/sources/{ref}/poster"


def poster_source(repo, session, token):
    root = folder(repo, session)
    meta = read(root / "session.json")
    # Older Shorts sessions register local handles only when opened in the editor.
    if not meta["origin"].get("ref") and (root / "edit-project.json").is_file():
        project, _ = load(root)
        first = (project.segments[0].source if project.segments else None) or project.source
        meta["files"].setdefault(local_ref(first), first)
    for ref, path in meta["files"].items():
        if media_token(ref) == token:
            src = Path(path)
            if src.is_file() and src.resolve() == src:
                return str(src)
    raise FileNotFoundError


def session_info(repo, session):
    meta = read(folder(repo, session) / "session.json")
    return dict(title=meta["title"], kind=meta["kind"], ref=meta["origin"].get("ref"),
                key=meta["origin"].get("key"))


def when(stamp):
    date = datetime.fromtimestamp(stamp)
    return date.strftime("lúc %H:%M" if date.date() == datetime.now().date() else "%d/%m")


def recent(repo, source=None):
    rows = []
    for path in (repo / "work" / "edits").glob("edit-*/session.json"):
        try:
            session = path.parent.name
            root = folder(repo, session)
            meta = read(path)
            ref = meta["origin"].get("ref")
            if source and (ref != source or meta["kind"] != "chinh"):
                continue
            doc = root / "edit-project.json"
            stamp = (doc if doc.exists() else path).stat().st_mtime
            label = "Ghép clip" if meta["kind"] == "ghep" else "Bàn dựng"
            rendered = max((p.stat().st_mtime for p in (repo / "output" / session).glob("*.mp4")
                            if p.is_file()), default=0)
            action = "sửa " + when(stamp)
            if rendered >= stamp:
                stamp = rendered
                action = "đã dựng " + when(stamp)
            elif not doc.is_file():
                action = "chưa chuẩn bị xong"
            note = label + " · " + action
            if not ref and doc.is_file():
                p, _ = load(root)
                first = (p.segments[0].source if p.segments else None) or p.source
                ref = next((k for k, v in meta["files"].items() if v == first), local_ref(first))
            poster = poster_url(session, ref) if ref else None
            rows.append(dict(id=session, title=meta["title"], kind=meta["kind"], note=note,
                             href="bien-tap?ban=" + session, poster=poster, updated_at=stamp))
        except (OSError, ValueError, KeyError):
            continue
    if not source:
        for row in ShortsManager(work_root=repo / "work", output_root=repo / "output").list_sessions():
            directory = repo / "work/shorts" / row["slug"]
            if directory.resolve().parent != repo / "work/shorts" or not (directory / "ready").is_file():
                continue
            try:
                ref = read(directory / "session.json").get("source_ref")
            except (OSError, ValueError):
                continue
            poster = f"/v1/work/sources/{ref}/poster" if ref else None
            note = (f"Cắt Shorts · đã xuất {row['rendered_count']} trên {row['clip_count']} đoạn"
                    if row["clip_count"] else "Cắt Shorts · chưa có đoạn nào")
            rows.append(dict(id=row["slug"], title=row["title"], note=note, poster=poster, kind="shorts",
                             updated_at=row["mtime"], href="bien-tap?shorts=" + row["slug"]))
    return sorted(rows, key=lambda r: -r["updated_at"])


def load(root, base=None):
    raw = (root / "edit-project.json").read_bytes()
    version = sha256(raw).hexdigest()
    if base is not None and base != version:
        raise Conflict("AI vừa sửa bản dựng này trong Trò chuyện.")
    return EditProject.from_dict(json.loads(raw)), version


def fields(data):
    yield data, "source"
    yield data, "music_path"
    for seg in data["segments"]:
        yield seg, "source"
    for item in data["brolls"]:
        yield item, "path"


def music(repo, ref):
    name = ref.removeprefix("music:")
    if Path(name).name == name and ":" not in name and Path(name).suffix.lower() in {
        ".mp3", ".wav", ".m4a", ".flac", ".ogg", ".aac"
    }:
        for root in [ROOT / "assets/music", repo / "input/studio/music"]:
            p = root / name
            if p.resolve() == p and p.is_file():
                return str(p)
    raise ValueError("Không tìm thấy nhạc nền.")


def measured_windows(root, project, files):
    by_path = {}
    for ref, path in files.items():
        info = root / "proxy" / (media_token(ref) + ".json")
        if info.is_file():
            by_path[path] = read(info).get("freezes", [])
    return windows(project, by_path)


def document(repo, session, known=None):
    root = folder(repo, session)
    meta = read(root / "session.json")
    if not (root / "edit-project.json").exists():
        ref = meta["origin"].get("ref") or next(iter(meta["files"]), None)
        return dict(title=meta["title"], preparing=True, poster=poster_url(session, ref) if ref else None)
    project, base = load(root)
    files = meta["files"]
    paths = {path: ref for ref, path in files.items()}
    data = project.to_dict()
    if Path(data["lut"]).is_absolute():
        data["lut"] = "local-lut"
    assets = {}
    missing = []
    pending = []
    for item, key in fields(data):
        path = item.get(key)
        if not path:
            continue
        if key == "music_path" and path not in paths:
            try:
                if Path(path).resolve() == Path(music(repo, Path(path).name)) or not Path(path).is_absolute():
                    item[key] = "music:" + Path(path).name
                    continue
            except ValueError:
                pass
        ref = paths.get(path) or local_ref(path)
        item[key] = ref
        if ref in assets:
            continue
        p = Path(path)
        token = media_token(ref)
        info = root / "proxy" / (token + ".json")
        asset = dict(name=p.name, url=None, poster=poster_url(session, ref), peaks=[])
        if not p.is_file() or p.resolve() != p:
            missing.append(ref)
        elif url := proxy_url(repo, session, info, p, meta["origin"].get("session_slug")):
            if known != base:
                preview = read(info)
                preview.pop("shorts", None)
                asset.update(preview, url=url)
        else:
            pending.append(ref)
        assets[ref] = asset
        paths[path] = ref
    if any(ref not in files for ref in paths.values()):
        meta["files"].update({v: k for k, v in paths.items()})
        write(root / "session.json", meta)
    for cue in data["sfx_cues"]:
        cue["path"] = ""
    result = dict(base=base, missing=missing, pending=pending)
    if known != base:
        result.update(project=data, title=meta["title"], assets=assets,
                      updated=(root / "edit-project.json").stat().st_mtime, windows=measured_windows(root, project, files))
    return result


def save(repo, session, base, project, files):
    root = folder(repo, session)
    previous, _ = load(root, base)
    meta = read(root / "session.json")
    meta["files"].update(files)
    data = EditProject.from_dict(project).to_dict()
    if not re.fullmatch(r"[\w.-]*", data["lut"]):
        raise ValueError("Màu không hợp lệ.")
    if data["lut"] == "local-lut":
        data["lut"] = previous.lut
    for item, key in fields(data):
        ref = item.get(key)
        if ref:
            item[key] = (music(repo, ref) if key == "music_path" and ref.startswith("music:")
                         else meta["files"][ref])
    paths = {s.sfx_id: s.path for s in previous.sfx_cues}
    for cue in data["sfx_cues"]:
        cue["path"] = paths.get(cue["sfx_id"], "")
    current = EditProject.from_dict(data)
    if not current.source or not current.segments or any(s.start < 0 or s.duration < .2 for s in current.segments):
        raise ValueError("Mỗi đoạn cần dài ít nhất 0,2 giây.")
    for ref, path in files.items():
        ends = [s.end for s in current.segments if (s.source or current.source) == path]
        if ends:
            info = probe_media(Path(path))
            if info["duration"] + .001 < max(ends):
                raise ValueError("Tệp mới ngắn hơn phần đã dùng. Hãy chọn tệp dài hơn.")
            if path == current.source:
                current.original_duration = info["duration"]
                if previous.source != path:
                    current.has_audio = info["has_audio"] and meta["kind"] == "chinh"
    history = root / "history"
    write(history / f"{time.time_ns()}.json", previous.to_dict())
    write(root / "session.json", meta)
    version = write(root / "edit-project.json", current.to_dict(), expected=base)
    for old in sorted(history.glob("*.json"))[:-20]:
        old.unlink(missing_ok=True)
    return dict(base=version, windows=measured_windows(root, current, meta["files"]))


def snapshot(repo, session, base):
    root = folder(repo, session)
    project, version = load(root, base)
    if any(item.get(key) and not Path(item[key]).is_file() for item, key in fields(project.to_dict())):
        raise ValueError("Không còn tệp gốc. Các chỉnh sửa vẫn được giữ.")
    write(root / "snapshots" / (version[:32] + ".json"), project.to_dict())
    return version


def focus(repo, session, ref, at):
    files = read(folder(repo, session) / "session.json")["files"]
    return dict(x=detect_subject_focus_x(Path(files[ref]), at))
