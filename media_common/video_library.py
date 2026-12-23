"""Offline index and Explorer views of existing renders. Source files stay in place."""
from __future__ import annotations

import base64
import errno
import hashlib
import json
import os
import re
import subprocess
from concurrent.futures import CancelledError
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from threading import Event
from urllib.parse import quote

from .video import ffmpeg_bin, probe_media

ROOT = Path(__file__).resolve().parents[1]
LIBRARY = "00 - Kho video"
PAGE = "00 - Tìm video.html"
LATEST = "01 - Mới nhất"
PROJECTS = "02 - Theo dự án"
SKIP = ("bench-", "probe-", "pytest-", "reference-", "t-")
TRIAL = re.compile(
    r"(?:^|[._ -])(?:preview|draft|test\d*|v\d+test|nhap|scene|hook|styles?|mau|sample|demo|"
    r"khong-voice|novoice|edge-tam|giong-tam|roblox-15s|ban-thu)(?:[._ -]|$)"
)


def _read(path: Path) -> dict:
    try:
        data = json.loads(path.read_text(encoding="utf-8-sig"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError, RecursionError):
        return {}


def _write(path: Path, text: str) -> None:
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(text, encoding="utf-8")
    temp.replace(path)


@contextmanager
def _lock(work: Path, stop: Event | None = None):
    """Serialize only the index refresh. The OS releases the lock on exit."""
    work.mkdir(parents=True, exist_ok=True)
    stop = stop or Event()
    with (work / "refresh.lock").open("a+b") as handle:
        handle.seek(0)
        # LK_LOCK gives up after ten attempts, shorter than a cold scan.
        while not stop.is_set():
            try:
                if os.name == "nt":
                    import msvcrt
                    msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
                else:
                    import fcntl
                    fcntl.flock(handle.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                break
            except OSError as exc:
                if exc.errno not in (errno.EACCES, errno.EAGAIN, errno.EDEADLK):
                    raise
                stop.wait(.2)
        else:
            raise CancelledError
        yield


def _aliases() -> dict:
    # Older packages, ad hoc filenames and channel-specific aliases.
    mapping = {}
    for key, (channel, title, *aliases) in _read(Path(__file__).with_name("video_groups.json")).items():
        for alias in [key, *aliases]:
            mapping[alias] = (key, channel, title)
    return mapping


def _channel(slug: str, brand="") -> str:
    return ("Empire" if "empire" in brand or slug.startswith("empire-") else
            "Mai Tiếng Anh" if "mai tiếng anh" in brand or slug.startswith("mai-") else
            "Casio" if slug.startswith("casio-") else "Chủ đề khác")


def _readable(key: str) -> str:
    return key.replace("-", " ").replace("_", " ").capitalize()


def project_catalog(root: Path):
    """Match render names to real project directories, including historical aliases."""
    aliases = _aliases()
    for path in (root / "projects").glob("*/project.json"):
        try:
            if path.resolve(strict=True) != path or not path.is_file():
                continue
            updated = path.stat().st_mtime
        except (OSError, RuntimeError):
            continue
        data = _read(path)
        slug = str(data.get("slug") or path.parent.name).lower()
        brand = data.get("brand")
        name = str(brand.get("name", "") if isinstance(brand, dict) else brand).lower()
        channel = _channel(slug, name)
        title = str(data.get("title") or slug).removeprefix("Empire | ")
        key, channel, title = aliases.get(slug, (slug, channel, title))
        yield dict(key=key, slug=path.parent.name, render_slug=slug, channel=channel, title=title,
                   aspect=data.get("aspect"), updated=updated)


def set_studio_title(folder: Path, key: str, title: str) -> None:
    """Publish Studio labels beside the renders, independent of project.json."""
    with _lock(folder.parent.parent / "work" / "studio-titles"):
        path = folder / "studio.json"
        data = _read(path)
        titles = data.get("titles")
        if not isinstance(titles, dict):
            titles = data["titles"] = {}
        titles[key] = title
        _write(path, json.dumps(data, ensure_ascii=False))


def _groups(root: Path) -> dict:
    mapping = _aliases()
    for project in project_catalog(root):
        slug = project["render_slug"]
        if not TRIAL.search(slug):
            mapping.setdefault(slug, (project["key"], project["channel"], project["title"]))
    # A hand-made project has no project.json, yet its folder still separates it from a shorter name.
    for folder in (root / "projects").glob("[!._]*/"):
        slug = folder.name.lower()
        if not TRIAL.search(slug) and not (folder / "project.json").is_file():
            mapping.setdefault(slug, (slug, _channel(slug), _readable(slug)))
    for path in (root / "output").glob("*/studio.json"):
        try:
            if path.resolve(strict=True) != path or not path.is_file():
                continue
        except (OSError, RuntimeError):
            continue
        titles = _read(path).get("titles")
        if isinstance(titles, dict):
            for key, title in titles.items():
                if key and isinstance(title, str) and title.strip():
                    key = key.lower()
                    mapping.setdefault(key, (key, _channel(key), title.strip()))
    return dict(sorted(mapping.items(), key=lambda item: -len(item[0])))


def _identify(path: Path, groups: dict) -> tuple[str, str, str, str]:
    stem = path.stem.lower()
    if path.parent.name == "compare" or "compare-ab" in stem or "so-sanh" in stem:
        kind = "So sánh"
    elif any(tag in stem for tag in ("truoc-sua", "mo-dau-cu", "remotion-cu", "html-goc")):
        kind = "Bản cũ"
    elif (TRIAL.search(stem) or stem.startswith(("empire-vl11-", "mai-qkht-xmas-"))
          or stem in {"empire-62-hinh-hoc.v1", "empire-62-hinh-hoc.v2"}
          or path.parent.name.endswith("-styles") or path.parent.name == "mai-qkht-xmas"):
        kind = "Bản thử"
    else:
        kind = "Video"
    if path.parent.name == "compare":
        stem = "compare"
    elif path.parent.name.endswith("-styles") or path.parent.name == "mai-qkht-xmas":
        stem = path.parent.name
    elif stem.startswith("release-") and "max-" + stem[8:] in groups:
        stem = "max-" + stem[8:]
    # Match complete tokens, preferring e.g. mai-motion-p2 over mai-motion.
    for prefix, (key, channel, title) in groups.items():
        if stem == prefix or stem.startswith((prefix + ".", prefix + "-")):
            return key, channel, title, kind
    key = re.split(r"\.|-(?:v\d+|test\d*|draft|preview|hook|compare-ab)(?:-|$)", stem, maxsplit=1)[0] or stem
    return key, "Chủ đề khác", _readable(key), kind


def extended_path(path: Path) -> Path:
    """Use Win32 extended paths even when long paths are disabled in the registry."""
    if os.name != "nt" or str(path).startswith("\\\\?\\"):
        return path
    name = str(path)
    return Path("\\\\?\\UNC\\" + name[2:] if name.startswith("\\\\") else "\\\\?\\" + name)


def _videos(root: Path, stop: Event | None = None):
    # Prune QA trees and our own hard links before descending, even on a second run.
    for base in (root / "output", root / "exports"):
        if base.resolve() != base:
            continue
        for folder, dirs, files in os.walk(base):
            if stop and stop.is_set():
                raise CancelledError
            dirs[:] = [d for d in dirs if d.lower() not in (LIBRARY.lower(), "reference", "bench", "qa", "work", "assets")
                       and not d.lower().startswith((".", "_", *SKIP)) and not d.lower().endswith("-review")
                       and (Path(folder) / d).resolve() == Path(folder) / d]
            for name in sorted(files):
                if name.lower().endswith((".mp4", ".mov", ".webm")) and not name.lower().startswith((".", *SKIP)):
                    path = Path(folder) / name
                    if not path.is_symlink():
                        yield path


def _inspect(path: Path) -> dict:
    info = probe_media(path)
    duration = info["duration"]
    frame = subprocess.run(
        [ffmpeg_bin(), "-loglevel", "error", "-nostdin", "-threads", "1", "-filter_threads", "1",
         "-ss", str(min(2.0, duration * .15)), "-i", str(path), "-frames:v", "1",
         "-vf", "scale=288:512:force_original_aspect_ratio=decrease", "-threads", "1",
         "-q:v", "4", "-f", "image2pipe", "-vcodec", "mjpeg", "-"],
        capture_output=True, timeout=15,
    )
    return {"duration": round(duration), "width": info["width"], "height": info["height"],
            "poster": base64.b64encode(frame.stdout).decode("ascii")}


def _safe(text: str, limit=58) -> str:
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', " ", text)
    name = " ".join(name.split())[:limit].strip(" .") or "Video"
    return "_" + name if re.match(r"^(con|prn|aux|nul|com\d|lpt\d)(\.|$)", name, re.I) else name


def subtitle_path(path: Path) -> Path | None:
    """vidgen writes <slug>.srt alongside <slug>.preview.mp4."""
    srt = path.with_suffix(".srt")
    if path.stem.endswith(".preview") and not srt.exists():
        srt = path.with_suffix("").with_suffix(".srt")
    return srt if not srt.is_symlink() and srt.is_file() else None


def _collect(root: Path, cache: dict, log, trial: Path | None = None, stop: Event | None = None):
    groups, projects, updated = _groups(root), {}, {}
    root = extended_path(root)
    if trial is not None:
        trial = extended_path(trial)
    for path in _videos(root, stop):
        if stop and stop.is_set():
            raise CancelledError
        relative = path.relative_to(root).as_posix()
        try:
            stat = path.stat()
            if not stat.st_size or not path.is_file():
                continue
            stamp = [stat.st_ino, stat.st_size, stat.st_mtime_ns]
            meta = cache.get(relative, {})
            if meta.get("stamp") != stamp:
                meta = dict(_inspect(path), stamp=stamp)
                after = path.stat()
                if stamp != [after.st_ino, after.st_size, after.st_mtime_ns]:
                    continue
        except (OSError, RuntimeError, ValueError, KeyError, subprocess.SubprocessError) as exc:
            log(f"Bỏ qua video chưa đọc được {relative} ({exc})")
            continue
        if path == trial:
            meta["trial"] = True
        updated[relative] = meta
        key, channel, title, kind = _identify(path, groups)
        if meta.get("trial") and kind == "Video":
            kind = "Bản thử"
        project = projects.setdefault(key, dict(key=key, channel=channel, title=title, versions=[]))
        srt = subtitle_path(path)
        review = path.with_suffix(".review.html")
        project["versions"].append(dict(
            file=relative, url="../../" + quote(relative), kind=kind, size=round(stat.st_size / 1e6, 1),
            date=datetime.fromtimestamp(stat.st_mtime).strftime("%d/%m/%Y %H:%M"),
            srt="../../" + quote(srt.relative_to(root).as_posix()) if srt else None,
            review="../../" + quote(review.relative_to(root).as_posix()) if review.is_file() else None,
            **meta,
        ))
    for project in projects.values():
        project["versions"].sort(key=lambda v: (v["kind"] != "Video", -v["stamp"][2], v["file"]))
    return sorted(projects.values(), key=lambda p: -p["versions"][0]["stamp"][2]), updated


def _explorer_link(library: Path, dest: Path, slug: str) -> Path:
    """Keep ordinary names, shorten only the hard-link alias on deep Windows checkouts."""
    if os.name != "nt":
        return dest

    def units(path: Path) -> int:
        return len(str(path).encode("utf-16-le")) // 2

    def fits(relative: Path) -> bool:
        # Win32 reserves the terminator and extra space when creating a directory.
        return units(library / relative) < 260 and units(library / relative.parent) < 248

    if fits(dest):
        return dest
    section = Path(dest.parts[0])
    if dest.parts[0] == PROJECTS:
        # Drop the repeated title and channel before shortening a version's filename.
        short = section / slug / Path(*dest.parts[3:])
        if fits(short):
            return short
    tag = hashlib.sha256(dest.as_posix().encode()).hexdigest()[:12]
    tail = f"-{tag}{dest.suffix}"
    room = 259 - units(library / section / tail)
    stem = dest.stem.encode("utf-16-le")[:2 * max(0, room)].decode("utf-16-le", "ignore")
    return section / (stem + tail)


def _view_paths(root: Path, projects: list) -> dict[Path, Path]:
    library = root / "output" / LIBRARY
    aliases = {}
    for project in projects:
        links = {}
        name = _safe(project["title"])
        key = _safe(project["key"], 45)
        folder = Path(PROJECTS) / project["channel"] / f"{name} ({key})"
        for i, video in enumerate(project["versions"]):
            path = root / video["file"]
            sub = folder
            if video["kind"] != "Video":
                sub /= video["kind"]
            elif i == 0:
                links[Path(LATEST) / f"{name} ({key}){path.suffix}"] = path
            # Keep both the regular output and a separately packaged version with the same name.
            label = "" if path.parent == root / "output" else _safe(path.parent.name, 24) + " - "
            dest = sub / (label + path.name)
            if dest in links:
                dest = sub / (f"{i + 1} - " + label + path.name)
            links[dest] = path
            for suffix in (".srt", ".cover.png", ".cover-3x4.png", ".xem-nhanh.png", ".voice.wav",
                           "-voice.wav", ".voice-script.txt", ".safezone.jpg"):
                side = path.with_name(path.stem + suffix)
                if side.is_file() and not side.is_symlink():
                    links[sub / "Kèm theo" / (dest.stem + suffix)] = side
        for dest, source in links.items():
            alias = _explorer_link(library, dest, key)
            aliases[alias] = source
    return aliases


def _sync_links(library: Path, wanted: dict, previous: dict, log) -> dict:
    """Only retire entries we created. Never overwrite a user's file or follow a junction."""
    result = {}
    for dest in sorted(set(wanted) | {Path(key) for key in previous}):
        target = library / dest
        key = dest.as_posix()
        source = wanted.get(dest)
        try:
            if not dest.parts or dest.parts[0] not in (LATEST, PROJECTS) or ".." in dest.parts or target.resolve() != target:
                raise ValueError("đường dẫn không an toàn")
            if target.exists():
                stat = target.stat()
                if source and target.samefile(source):
                    result[key] = [stat.st_ino, stat.st_size, stat.st_mtime_ns]
                    continue
                old = previous.get(key)
                if not old or stat.st_ino != old[0] or (stat.st_nlink == 1 and old[1:] != [stat.st_size, stat.st_mtime_ns]):
                    raise ValueError("tệp riêng, giữ nguyên")
                target.unlink()
            if source:
                target.parent.mkdir(parents=True, exist_ok=True)
                target.hardlink_to(source)
                stat = target.stat()
                result[key] = [stat.st_ino, stat.st_size, stat.st_mtime_ns]
        except (ValueError, OSError) as exc:
            log(f"Không cập nhật được {key} ({exc})")
            if key in previous:
                result[key] = previous[key]
    return result


def _scan_locked(root, work, log, trial=None, stop=None):
    projects, cache = _collect(root, _read(work / "cache.json"), log, trial, stop)
    if stop and stop.is_set():
        raise CancelledError
    _write(work / "cache.json", json.dumps(cache))
    return projects


def scan(root: Path, log=print, *, cache_dir: Path | None = None, stop: Event | None = None) -> list[dict]:
    """Read renders without touching the Explorer views or any source directories."""
    root = root.resolve()
    work = cache_dir or root / "work" / "video-library"
    with _lock(work, stop):
        return _scan_locked(root, work, log, stop=stop)


def refresh(root: Path = ROOT, log=print, *, trial: Path | None = None) -> Path:
    root = root.resolve()
    library = root / "output" / LIBRARY
    work = root / "work" / "video-library"
    if library.resolve() != library:
        raise ValueError("Thư mục kho video phải nằm trong output")
    with _lock(work):
        library.mkdir(parents=True, exist_ok=True)
        projects = _scan_locked(root, work, log, trial)
        manifest = library / ".links.json"
        previous = _read(manifest)
        links = _sync_links(library, _view_paths(root, projects), previous, log)
        if links != previous:
            _write(manifest, json.dumps(links, ensure_ascii=False, indent=1))
            if os.name == "nt":
                subprocess.run(["attrib.exe", "+H", str(manifest)], creationflags=subprocess.CREATE_NO_WINDOW)
        template = Path(__file__).with_suffix(".html").read_text(encoding="utf-8")
        payload = json.dumps(projects, ensure_ascii=False).replace("<", "\\u003c")
        _write(library / PAGE, template.replace("__PROJECTS__", payload))
    count = sum(p["versions"][0]["kind"] == "Video" for p in projects)
    files = sum(len(p["versions"]) for p in projects)
    log(f"Kho video ({count} bản mới nhất, {files} tệp) → {library / PAGE}")
    return library / PAGE


def after_render(path: Path, log=print, *, trial=False) -> None:
    """A library failure must not turn a successful render into a failed job."""
    try:
        path = Path(path).resolve()
        if (path.is_relative_to(ROOT / "output") or path.is_relative_to(ROOT / "exports")) \
                and path.is_file() and not path.name.startswith(SKIP):
            refresh(ROOT, log, trial=path if trial else None)
    except Exception as exc:
        log(f"Đã xuất video. Mở Kho video.cmd để cập nhật lại danh sách ({exc})")


if __name__ == "__main__":
    import sys

    page = refresh()
    if "--open" in sys.argv:
        import webbrowser
        webbrowser.open(page.as_uri())
