"""Server-owned source references. Only resolve() turns a handle into a local path."""
import json
from pathlib import Path, PureWindowsPath
from shutil import disk_usage
import subprocess
from uuid import uuid4

from fastapi import HTTPException
from starlette.concurrency import run_in_threadpool

from media_common.video import ffmpeg_bin, ffprobe_bin
from .projects import KINDS

RESERVE = 5 * 1024**3
MISSING = "Không còn tệp gốc"
TYPES = {**KINDS, ".mkv": "video", ".m4v": "video", ".flac": "audio", ".ogg": "audio"}
LOCAL = ["-protocol_whitelist", "file,pipe", "-format_whitelist",
         "mov,mp4,m4a,3gp,3g2,mj2,matroska,webm,wav,mp3,flac,ogg,image2,png_pipe,jpeg_pipe,webp_pipe"]


def kind(path):
    value = TYPES.get(path.suffix.lower())
    if value not in {"video", "image", "audio"}:
        raise HTTPException(422, "Chọn tệp video, hình ảnh hoặc âm thanh.")
    return value


def inspect(path):
    try:
        result = subprocess.run([ffprobe_bin(), "-v", "error", *LOCAL, "-show_streams", "-show_format",
                                 "-of", "json", str(path)], capture_output=True, timeout=15, check=True)
        info = json.loads(result.stdout)
        expected = "audio" if kind(path) == "audio" else "video"
        stream = next(s for s in info["streams"] if s["codec_type"] == expected)
        w, h = stream.get("width"), stream.get("height")
        if any(abs(s.get("rotation", 0)) % 180 == 90 for s in stream.get("side_data_list", [])):
            w, h = h, w
        duration = info["format"].get("duration") or stream.get("duration")
        return dict(duration=float(duration) if duration else None, width=w, height=h)
    except (OSError, subprocess.SubprocessError, StopIteration, ValueError, KeyError):
        raise HTTPException(422, "Không đọc được tệp này.") from None


def poster(path):
    try:
        result = subprocess.run([ffmpeg_bin(), "-v", "error", "-nostdin", "-threads", "1", *LOCAL,
                                 "-i", str(path), "-frames:v", "1", "-vf",
                                 "scale=288:512:force_original_aspect_ratio=decrease",
                                 "-threads", "1", "-f", "image2pipe", "-vcodec", "mjpeg", "-"],
                                capture_output=True, timeout=15, check=True)
        if result.stdout:
            return result.stdout
    except (OSError, subprocess.SubprocessError):
        pass
    raise HTTPException(404, MISSING)


class Sources:
    def __init__(self, runner, library):
        self.projects = runner.projects
        self.library = library
        self.query = runner.store.query

    def reserve(self, name):
        if PureWindowsPath(name).name != name or name in ("", ".", ".."):
            raise HTTPException(422, "Tên tệp không hợp lệ.")
        kind(Path(name))
        uid = uuid4().hex
        try:
            path = self.projects.path("input", "studio", uid, name)
            path.parent.mkdir(parents=True)
        except (ValueError, OSError):
            raise HTTPException(422, "Không thể tạo tệp nguồn.") from None
        return "tep:" + uid, path

    def remember(self, ref, path, data=None):
        self.query("INSERT INTO work_sources VALUES(?,?,?) ON CONFLICT(ref) DO UPDATE "
                   "SET data=excluded.data WHERE work_sources.path=excluded.path",
                   ref, str(path), json.dumps(data or {}))

    def register(self, path: Path, *, ref=None):
        if (not path.is_absolute() or ".." in path.parts or str(path).startswith(("\\\\", "//"))
                or any(":" in part for part in path.parts[1:])):
            raise HTTPException(422, "Đường dẫn không hợp lệ.")
        try:
            if path.resolve(strict=True) != path or not path.is_file():
                raise HTTPException(422, "Đường dẫn không hợp lệ.")
        except (OSError, ValueError, RuntimeError):
            raise HTTPException(404, MISSING) from None
        kind(path)
        ref = ref or "tep:" + uuid4().hex
        self.remember(ref, path)
        try:
            return self.get(ref)
        except HTTPException:
            self.query("DELETE FROM work_sources WHERE ref=? AND data='{}'", ref)
            raise

    def _row(self, ref):
        rows = self.query("SELECT path,data FROM work_sources WHERE ref=?", ref)
        if not rows:
            raise HTTPException(404, MISSING)
        return rows[0]

    def resolve(self, ref) -> Path:
        try:
            if ref.startswith("video:"):
                return self.library.media(ref[6:]).check()
            if ref.startswith(("tep:", "clip:")):
                path = Path(self._row(ref)["path"])
                if path.resolve(strict=True) == path and path.is_file():
                    return path
        except (OSError, KeyError, RuntimeError, ValueError):
            pass
        raise HTTPException(404, MISSING)

    def get(self, ref):
        try:
            path = self.resolve(ref)
        except HTTPException:
            if ref.startswith("video:"):
                return dict(ref=ref, name=MISSING, kind="video", missing=True, duration=None, width=None,
                            height=None, size=None, poster=None, url=None)
            data = json.loads(self._row(ref)["data"])
            if not data:
                raise
            return dict(data, missing=True, poster=None, url=None)
        url = "/v1/work/sources/" + ref
        data = dict(ref=ref, name=path.name, kind=kind(path), missing=False, size=path.stat().st_size,
                    url=url + "/media", poster=None if kind(path) == "audio" else url + "/poster",
                    **inspect(path))
        if not ref.startswith("video:"):
            self.remember(ref, path, data)
        return data

    async def upload(self, request, name):
        try:
            length = int(request.headers.get("content-length", ""))
            if length <= 0:
                raise ValueError
        except ValueError:
            raise HTTPException(411, "Chưa biết dung lượng tệp.") from None
        if disk_usage(self.projects.repo).free - length < RESERVE:
            raise HTTPException(507, "Cần giữ trống ít nhất 5 GB sau khi tải tệp.")
        ref, path = self.reserve(name)
        try:
            with path.open("xb") as stream:
                async for chunk in request.stream():
                    if stream.tell() + len(chunk) > length:
                        raise HTTPException(422, "Dung lượng tệp không khớp.")
                    await run_in_threadpool(stream.write, chunk)
                if stream.tell() != length:
                    raise HTTPException(422, "Tệp chưa tải xong.")
            if disk_usage(path.parent).free < RESERVE:
                raise HTTPException(507, "Cần giữ trống ít nhất 5 GB sau khi tải tệp.")
            return await run_in_threadpool(self.register, path, ref=ref)
        except BaseException:
            path.unlink(missing_ok=True)
            self.query("DELETE FROM work_sources WHERE ref=?", ref)
            path.parent.rmdir()
            raise
