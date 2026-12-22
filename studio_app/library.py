"""Studio's in-memory listing and private index of render files."""
from concurrent.futures import CancelledError
from dataclasses import dataclass
import hashlib
import logging
from math import gcd
from pathlib import Path
from threading import Event, Lock, Thread
from time import monotonic

from media_common import video_library

LOG = logging.getLogger(__name__)


def _stamp(path: Path) -> list[int]:
    stat = path.stat()
    return [stat.st_ino, stat.st_size, stat.st_mtime_ns]


def _digest(stamp: list[int]) -> str:
    return hashlib.sha256(repr(stamp).encode()).hexdigest()[:12]


@dataclass(frozen=True)
class Media:
    path: Path
    stamp: list[int]
    poster: str
    srt: Path | None
    srt_stamp: list[int] | None

    def check(self, *, subtitle=False) -> Path:
        """A handle must still refer to the indexed file, through real directories."""
        # Subtitles outlive a deleted render and can still be downloaded.
        path, stamp = (self.srt, self.srt_stamp) if subtitle else (self.path, self.stamp)
        if not path or path.resolve(strict=True) != path or not path.is_file() or stamp != _stamp(path):
            raise FileNotFoundError
        return path


def _version(root, row, media):
    relative = row["file"]
    path = root / relative
    if ".." in path.parts or not any(path.is_relative_to(root / folder) for folder in ("output", "exports")):
        raise ValueError("Tệp nằm ngoài kho video.")
    handle = hashlib.sha256(relative.encode()).hexdigest()
    url = "/v1/videos-library/media/" + handle
    srt = video_library.subtitle_path(path) if row["srt"] else None
    try:
        srt_stamp = _stamp(srt) if srt else None
    except OSError:
        srt = srt_stamp = None
    media[handle] = Media(path, row["stamp"], row["poster"], srt, srt_stamp)
    return dict(id=handle, name=path.name, kind=row["kind"], duration=row["duration"],
                width=row["width"], height=row["height"], size_mb=row["size"],
                updated=row["stamp"][2] / 1e9, url=url,
                poster=url + "/poster" if row["poster"] else None,
                # A new address for changed subtitles, so that an open player reads them again.
                srt=f"{url}/srt?v={_digest(srt_stamp)}" if srt else None)


def _aspect(version):
    w, h = version["width"], version["height"]
    if w and h:
        factor = gcd(w, h)
        return f"{w // factor}:{h // factor}"
    return "9:16"


def index(root: Path, groups: list[dict]):
    """Return only explicit public fields. Cache entries include large base64 posters."""
    projects, project_keys, media, items = {}, {}, {}, []
    # Trial projects can already appear as versions of a parent project.
    rendered = {Path(v["file"]).stem.lower().removesuffix(".preview"): group["key"]
                for group in groups for v in group["versions"]}
    for project in video_library.project_catalog(root):
        key = rendered.get(project["render_slug"], project["key"])
        project_keys[project["slug"].casefold()] = key
        # Prefer the actual canonical directory when old project aliases also exist.
        if key not in projects or project["slug"].lower() == key:
            projects[key] = project

    source = video_library.extended_path(root)
    for group in groups:
        key = group["key"]
        project = projects.pop(key, None)
        # Hand-made films have a project folder but no project.json.
        slug = project["slug"] if project else key if (root / "projects" / key).is_dir() else None
        versions = [_version(source, row, media) for row in group["versions"]]
        main = versions[0]  # scan orders final renders first, newest first within each kind.
        items.append(dict(key=key, title=group["title"], channel=group["channel"],
                          slug=slug,
                          status="done" if main["kind"] == "Video" else "draft",
                          aspect=_aspect(main), updated=max(v["updated"] for v in versions),
                          versions=versions))

    for key, project in projects.items():
        aspect = project["aspect"]
        items.append(dict(key=key, title=project["title"], channel=project["channel"],
                          slug=project["slug"], status="todo", versions=[], updated=project["updated"],
                          aspect=aspect if isinstance(aspect, str) and aspect else "9:16"))
    return sorted(items, key=lambda item: -item["updated"]), media, project_keys


class Library:
    def __init__(self, root: Path, *, cache_dir: Path | None = None):
        self.root = root.resolve()
        self.cache_dir = cache_dir
        self._lock = Lock()
        self._stop = Event()
        self._worker = None
        self._items = []
        self._media = {}
        self._project_keys = {}
        self._error = None
        self._next_scan = 0

    def _start(self):
        if self._worker is None and not self._stop.is_set():
            self._worker = Thread(target=self._scan, name="video-library")
            self._worker.start()

    def _scan(self):
        try:
            groups = video_library.scan(self.root, log=LOG.warning, cache_dir=self.cache_dir, stop=self._stop)
            items, media, project_keys = index(self.root, groups)
            with self._lock:
                self._items, self._media, self._error = items, media, None
                self._project_keys = project_keys
        except CancelledError:
            return
        except Exception as exc:
            LOG.exception("Không thể quét kho video")
            with self._lock:
                # The exception names absolute paths, so it stays in the server log.
                self._error = ("Thư mục output đang bị chương trình khác giữ. Đóng chương trình đó rồi thử lại."
                               if isinstance(exc, PermissionError) else
                               "Kho video chưa quét được. Cửa sổ máy chủ có ghi chi tiết.")
        finally:
            with self._lock:
                self._next_scan = monotonic() + 30
                self._worker = None

    def listing(self, active, *, refresh=False):
        with self._lock:
            if refresh or monotonic() >= self._next_scan:
                self._start()
            building = {self._project_keys.get(slug) for slug in active}
            items = [dict(item, building=item["key"] in building) for item in self._items]
            return dict(items=items, refreshing=self._worker is not None, error=self._error)

    def media(self, handle):
        with self._lock:
            return self._media[handle]

    def close(self):
        with self._lock:
            self._stop.set()
            worker = self._worker
        if worker:
            worker.join()
