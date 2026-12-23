"""Local shelf, incremental clip index and Windows folder selection."""
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from hashlib import sha256
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import NamedTemporaryFile
from threading import Event, Lock, Thread
from time import time
from urllib.parse import quote

from media_common.proc import ProcessTree
from media_common.video import ffprobe_bin

# Load native dependencies before the worker starts its blocking stdin read on Windows.
from edit_studio import shelf as labels


@lru_cache(maxsize=1024)
def probe(path, signature, kind):
    formats = "mov,mp4,m4a,3gp,3g2,mj2,matroska,webm,wav,mp3,flac,ogg"
    result = subprocess.run([ffprobe_bin(), "-v", "error", "-protocol_whitelist", "file,pipe",
                             "-format_whitelist", formats, "-select_streams", kind[0] + ":0",
                             "-show_streams", "-show_format", "-of", "json", str(path)],
                            timeout=12, capture_output=True, check=True)
    info = json.loads(result.stdout)
    stream = info["streams"][0]
    duration = float(info["format"].get("duration") or stream.get("duration") or 0)
    if not math.isfinite(duration) or duration <= 0:
        raise ValueError
    if kind == "audio":
        return duration
    w, h = stream["width"], stream["height"]
    if any(abs(s.get("rotation", 0)) % 180 == 90 for s in stream.get("side_data_list", [])):
        w, h = h, w
    return dict(width=w, height=h, duration=duration)


def media(repo, id):
    from vidgen.catalog import AssetCatalog
    for sound in AssetCatalog().list_sfx():
        if id == sound.id and sound.path.is_file() and sound.path.resolve() == sound.path:
            return str(sound.path)
    return str(labels.resolve_music(repo, id))


@lru_cache(maxsize=16)
def color_matrix(path, mtime_ns):
    """Least-squares affine RGB approximation of the full red-fastest cube."""
    import numpy as np

    with path.open(encoding="utf-8-sig") as stream:
        for line in stream:
            if line.startswith("LUT_3D_SIZE"):
                size = int(line.split()[1])
                break
        else:
            raise ValueError("Thiếu kích thước LUT.")
        outputs = np.loadtxt(line for line in stream if line.strip() and
                             not line.lstrip().startswith(("DOMAIN_", "#")))
    rgb = np.indices((size, size, size))[::-1].reshape(3, -1).T / (size - 1)
    design = np.column_stack((rgb, np.ones(len(rgb))))
    weights = np.linalg.lstsq(design, outputs, rcond=None)[0].T
    matrix = np.eye(4, 5)
    matrix[:3, :3] = weights[:, :3]
    matrix[:3, 4] = weights[:, 3]
    return matrix.ravel().tolist()


def catalog(repo):
    from vidgen.catalog import AssetCatalog
    from vidgen.compose import CREATIVE, list_templates, load_meta
    assets = AssetCatalog()
    url = "/v1/shelf/media/"
    sounds = [dict(id=s.id, name=s.name_vi or s.use_case_vi, category=labels.CATEGORIES[s.category],
                   use=s.use_case_vi, duration=s.duration, gain=s.default_gain, url=url + s.id)
              for s in assets.list_sfx() if s.path.is_file() and s.path.resolve() == s.path]
    music = []
    for key, path in labels.music_files(repo):
        try:
            stat = path.stat()
            duration = probe(path, (stat.st_mtime_ns, stat.st_size), "audio")
        except (OSError, ValueError, KeyError, IndexError, subprocess.SubprocessError):
            continue
        music.append(dict(id=key, name=labels.MUSIC.get(key, path.stem), file=path.name,
                          duration=duration, url=url + quote(key, safe="")))
    # Creative supplies per-scene HTML instead of a shared template.html.
    available = dict(list_templates())
    if creative := load_meta(CREATIVE):
        available[CREATIVE] = creative
    templates = [dict(id=k, name=labels.TEMPLATE_NAMES.get(k, m.get("title") or k),
                      group=labels.GROUPS.get(k.split("/")[0], "Khác"),
                      description=labels.TEMPLATE_NOTES.get(k, m.get("description", ""))) for k, m in available.items()
                 if not any(p.startswith("_") for p in k.split("/"))]
    captions = [dict(id=k, name=n, note=d) for k, (n, d) in labels.CAPTION_LABELS.items()]
    # ShortsSettings still reads css_filter.
    looks = [dict(id=k, name=n, note=d, css_filter=labels.LUT_METADATA[k]["css_filter"],
                  matrix=color_matrix(path, path.stat().st_mtime_ns))
             for k, (n, d) in labels.LOOK_LABELS.items() if (path := assets.resolve_lut(k))]
    profiles = [dict(id=k, name=n) for k, n in labels.PROFILE_NAMES.items() if k in assets.profiles]
    return dict(sounds=sounds, music=music, captions=captions, looks=[labels.ORIGINAL, *looks],
                profiles=profiles, templates=templates, counts=dict(sounds=len(sounds), music=len(music),
                captions=len(captions), looks=len(looks), templates=len(templates), clips=len(read_index(repo)["items"])))


def index_path(repo):
    path = repo / "work/shelf/broll-index.json"
    if path.resolve() != path:
        raise ValueError("Thư mục kho mẫu không hợp lệ.")
    return path


def clip_ref(path):
    return "clip:" + sha256(path.encode()).hexdigest()[:32]


def read_index(repo):
    from edit_studio.broll_library import MEDIA_EXTS
    try:
        data = json.loads(index_path(repo).read_text("utf8"))
        # The index lives in the editable data repo. Never let a modified entry
        # register a non-media file or overwrite a different source reference.
        folder = Path(data["folder"])
        if not folder.is_absolute() or str(folder).startswith(("//", "\\\\")):
            raise ValueError
        for item in data["items"]:
            path = Path(item["path"])
            if (not path.is_relative_to(folder) or ".." in path.parts or path.suffix.lower() not in MEDIA_EXTS
                    or any(":" in p for p in path.parts[1:]) or item["source"]["ref"] != clip_ref(str(path))):
                raise ValueError
        return data
    except (FileNotFoundError, KeyError, ValueError, TypeError):
        return dict(folder=None, indexed_at=None, items=[], skipped=0)


def picture(path):
    from PIL import Image
    with Image.open(path) as im:
        w, h = im.size
        im.load()
    return dict(width=w, height=h, duration=None)


def index(repo, report, folder):
    from edit_studio.broll_library import MEDIA_EXTS, PHOTO_EXTS
    root = Path(folder)
    report("Đang mở thư mục clip")
    if (not root.is_absolute() or folder.startswith(("//", "\\\\")) or not root.is_dir()
            or root.resolve() != root):
        report("Không mở được thư mục clip. Kiểm tra ổ đĩa rồi thử lại.")
        raise ValueError("Không mở được thư mục clip. Kiểm tra ổ đĩa rồi thử lại.")
    old = read_index(repo)
    cache = {x["path"]: x for x in old["items"]}
    bad = old.get("bad", {})
    skipped = {}
    errors = []
    files = []
    report("Đang tìm clip")
    for base, dirs, names in os.walk(root, onerror=errors.append):
        parent = Path(base)
        dirs[:] = sorted(d for d in dirs if d != "_broll_index" and not (parent / d).is_symlink()
                         and not getattr(parent / d, "is_junction", lambda: False)())
        files.extend(parent / n for n in sorted(names) if Path(n).suffix.lower() in MEDIA_EXTS)
    items = []
    for i, path in enumerate(files):
        if i % 25 == 0:
            report("Đang đọc clip", i, len(files), 100 * i / len(files))
        name = str(path)
        signature = None
        try:
            stat = path.stat()
            if path.resolve(strict=True) != path or not path.is_file():
                raise ValueError
            signature = [stat.st_mtime_ns, stat.st_size]
            if bad.get(name) == signature:
                skipped[name] = signature
                continue
            if cache.get(name, {}).get("signature") == signature:
                items.append(cache[name])
                continue
            photo = path.suffix.lower() in PHOTO_EXTS
            facts = picture(path) if photo else probe(path, tuple(signature), "video")
            ref = clip_ref(name)
            url = "/v1/work/sources/" + ref
            source = dict(ref=ref, kind="image" if photo else "video", name=path.name, missing=False,
                          size=stat.st_size, poster=f"{url}/poster?v={stat.st_mtime_ns}",
                          url=url + "/media", **facts)
            items.append(dict(path=name, signature=signature, source=source))
        except (PermissionError, subprocess.TimeoutExpired):
            skipped[name] = None  # Retry transient failures on the next scan.
        except Exception:  # A corrupt file or an unplugged drive must not discard readable clips.
            skipped[name] = signature
    if not items and (errors or not root.is_dir()):
        report("Không đọc được thư mục clip. Kiểm tra ổ đĩa rồi thử lại.")
        raise ValueError("Không đọc được thư mục clip. Kiểm tra ổ đĩa rồi thử lại.")
    result = dict(count=len(items), skipped=len(skipped), unreadable_folders=len(errors))
    target = index_path(repo)
    target.parent.mkdir(exist_ok=True, parents=True)
    with NamedTemporaryFile("w", dir=target.parent, delete=False, encoding="utf8") as stream:
        json.dump(dict(folder=folder, indexed_at=time(), items=items, bad=skipped, **result), stream)
    Path(stream.name).replace(target)
    report("Đã đọc clip", len(files), len(files), 100)
    return result


def raise_dialog(owner, finished):
    """The native popup is a separate HWND; Tk's topmost flag applies to its owner."""
    import ctypes
    from ctypes.wintypes import HWND
    user = ctypes.windll.user32
    user.GetAncestor.restype = user.GetWindow.restype = HWND
    root = user.GetAncestor(HWND(owner), 2)  # GA_ROOT
    for _ in range(100):
        if finished.wait(.05):
            break
        popup = user.GetWindow(HWND(root), 6)  # GW_ENABLEDPOPUP
        if popup and popup != root and user.IsWindowVisible(HWND(popup)):
            user.SetWindowPos(HWND(popup), HWND(-1), 0, 0, 0, 0, 3)  # TOPMOST, keep size and position
            user.SetForegroundWindow(HWND(popup))
            break


def choose():
    import tkinter as tk
    from tkinter.filedialog import askdirectory
    window = tk.Tk()
    window.overrideredirect(True)
    window.geometry("1x1+0+0")
    window.attributes("-topmost", True)
    window.update()
    window.focus_force()
    finished = Event()
    if os.name == "nt":
        Thread(target=raise_dialog, args=(window.winfo_id(), finished), daemon=True).start()
    try:
        return askdirectory(parent=window, title="Chọn thư mục clip minh họa", mustexist=True) or None
    finally:
        finished.set()
        window.destroy()


def dialog():
    try:
        # The Windows venv launcher spawns a second Python. Close both on timeout;
        # the outer worker job also closes the dialog when Studio exits.
        tree = ProcessTree([sys.executable, "-B", "-X", "utf8", "-m", "studio_worker.shelf"],
                           stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
        try:
            output, _ = tree.child.communicate(timeout=120)
            if tree.child.returncode:
                raise ValueError
            return json.loads(output)
        finally:
            tree.close()
    except subprocess.TimeoutExpired:
        raise ValueError("Đã hết thời gian chọn thư mục.") from None
    except (OSError, ValueError, subprocess.SubprocessError):
        raise ValueError("Không mở được hộp chọn thư mục.") from None


_dialog_pool = ThreadPoolExecutor(max_workers=1)
_dialog_lock = Lock()
_selection = None


def picker(repo, start=False):
    global _selection
    with _dialog_lock:
        if start and (_selection is None or _selection.done()):
            _selection = _dialog_pool.submit(dialog)
        if not _selection or _selection.done():
            return dict(pending=False, folder=_selection.result() if _selection else None)
        return dict(pending=True, folder=None)


def machine(repo):
    from edit_studio import exporters, subtitles_asr
    from vidgen import env
    from vidgen.render import pick_encoder
    capcut = bool(exporters.detect_capcut_drafts_dir())
    version = exporters.detect_capcut_app_version() if capcut else ""
    # Export defaults to 8.0.0 when no installation version was detected.
    if version == "8.0.0" and not any((Path(os.getenv("LOCALAPPDATA", "")) / "CapCut/Apps").glob("8.0.0*")):
        version = ""
    return dict(whisper=bool(subtitles_asr.have_local_whisper()), capcut=capcut,
                version=version if re.fullmatch(r"\d+(?:\.\d+){1,3}", version) else "",
                pexels=bool(env.get("PEXELS_API_KEY")), hardware=pick_encoder() == "h264_nvenc",
                ffmpeg=bool(shutil.which("ffmpeg") and shutil.which("ffprobe")))


METHODS = {"shelf": catalog, "shelf.media": media, "shelf.clips": read_index,
           "shelf.picker": picker, "shelf.machine": machine}
JOBS = {"broll-index": index}

if __name__ == "__main__":
    print(json.dumps(choose()))
