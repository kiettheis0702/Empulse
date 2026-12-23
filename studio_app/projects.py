"""Project metadata, reversible text edits and server-issued media handles."""
import filecmp
import json
import re
import shutil
from time import time
from uuid import uuid4

from .policy import repo_file

TEXT = set(".json .js .ts .jsx .tsx .html .css .svg .md .txt .srt .vtt .csv .yaml .yml".split())
KINDS = {ext: kind for kind, types in {
    "video": ".mp4 .webm .mov", "image": ".jpg .jpeg .png .webp",
    "audio": ".wav .mp3 .m4a", "script": ".md .txt .srt .vtt .json",
}.items() for ext in types.split()}


def check_name(name):
    if not re.fullmatch(r"[\w-][\w.-]{0,159}", name) or name.endswith("."):
        raise ValueError("Tên dự án hoặc cảnh không hợp lệ.")


def read_object(path):
    try:
        obj = json.loads(path.read_text(encoding="utf-8-sig"))
        if isinstance(obj, dict):
            return obj
    except (OSError, ValueError, RecursionError):
        pass
    return {}


def scenes(data):
    items = data.get("scenes")
    for i, item in enumerate(items if isinstance(items, list) else []):
        if isinstance(item, dict):
            yield str(item.get("id") or f"s{i+1}"), item


def is_text(path):
    if path.suffix.lower() not in TEXT or not path.is_file() or path.stat().st_size > 2 * 1024**2:
        return False
    try:
        return "\0" not in path.read_text(encoding="utf-8")
    except UnicodeError:
        return False


class Projects:
    def __init__(self, repo, store):
        self.repo = repo.resolve()
        self.store = store
        self.query = store.query
        self.snapshots = store.root.resolve() / "snapshots"

    def path(self, *parts):
        return repo_file(self.repo, str(self.repo.joinpath(*parts)))

    def project(self, slug):
        check_name(slug)
        path = self.path("projects", slug, "project.json")
        if not path.is_file():
            raise KeyError(slug)
        return path

    def list(self):
        rows = []
        for p in self.path("projects").glob("*/project.json"):
            slug = p.parent.name
            try:
                obj = read_object(self.project(slug))
            except (ValueError, KeyError):
                continue
            rows.append(dict(slug=slug, title=obj.get("title") or slug, aspect=obj.get("aspect"),
                             scenes=sum(1 for _ in scenes(obj))))
        return rows

    def detail(self, slug):
        obj = read_object(self.project(slug))
        build = read_object(self.path("work", slug, "build.json"))
        times = dict(scenes(build))
        rows = []
        for sid, scene in scenes(obj):
            t = times.get(sid, {})
            rows.append(dict(id=sid, title=scene.get("title"), narration=scene.get("narration"),
                             subtitle=scene.get("subtitle"), start=t.get("start"), duration=t.get("duration")))
        media = []
        for ext in (".mp4", ".preview.mp4", ".srt"):
            try:
                path = self.path("output", slug + ext)
                if path.is_file():
                    media.append(self.artifact(slug, path))
            except ValueError:
                # Archived hardlinks are not trusted media. Still show the script.
                continue
        versions = self.query("SELECT * FROM versions WHERE slug=? ORDER BY created DESC", slug)
        for v in versions:
            v["pinned"] = bool(v["pinned"])
            v["files"] = json.loads(v["files"])
            v["media"] = []
            if v["snapshot"]:
                for name in v["files"]:
                    path = self.path("work", slug, "versions", v["id"], name)
                    if path.is_file():
                        v["media"].append(self.artifact(slug, path))
        return dict(slug=slug, title=obj.get("title") or slug, aspect=obj.get("aspect"), scenes=rows,
                    total=build.get("total"), media=media, versions=versions)

    def artifact(self, slug, path, title=None, at_sec=None):
        check_name(slug)
        path = repo_file(self.repo, str(path))
        kind = KINDS.get(path.suffix.lower())
        if not kind or not path.is_file():
            raise ValueError("Tệp không tồn tại hoặc không hỗ trợ.")
        if path.parent == self.repo / "output":
            # The next build replaces this file. A card must keep showing what it showed at first.
            for row in self.query("SELECT id FROM versions WHERE slug=? ORDER BY created DESC", slug):
                copy = self.path("work", slug, "versions", row["id"], path.name)
                if copy.is_file() and filecmp.cmp(path, copy, shallow=False):
                    path = copy
                    break
        name = path.relative_to(self.repo).as_posix()
        self.query("INSERT OR IGNORE INTO media VALUES(?,?,?)", uuid4().hex, slug, name)
        mid = self.query("SELECT id FROM media WHERE slug=? AND path=?", slug, name)[0]["id"]
        return dict(id=mid, slug=slug, title=title or path.name, kind=kind,
                    url=f"/v1/videos/{slug}/media/{mid}", at_sec=at_sec)

    def media(self, slug, mid):
        rows = self.query("SELECT path FROM media WHERE slug=? AND id=?", slug, mid)
        if rows:
            path = self.path(rows[0]["path"])
            if path.is_file():
                return path
        raise KeyError(mid)

    def snapshot(self, slug, sid=None):
        check_name(slug)
        root = self.path("projects", slug)
        if not (root / "project.json").is_file() and not (root / "preprod.json").is_file():
            raise KeyError(slug)
        sid = sid or uuid4().hex
        dest = self.snapshots / sid
        files = []
        for folder, dirs, names in root.walk():
            dirs[:] = [d for d in dirs if not d.startswith(".") and not (folder / d).is_junction()]
            for name in names:
                path = folder / name
                if path.suffix.lower() not in TEXT:
                    continue
                try:
                    path = repo_file(root, str(path))
                except ValueError:
                    continue
                if not is_text(path):
                    continue
                rel = path.relative_to(root)
                target = repo_file(self.snapshots, str(dest / rel))
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(path, target)
                files.append(rel.as_posix())
        self.query("INSERT INTO versions(id,slug,created,files) VALUES(?,?,?,?)", sid, slug, time(), json.dumps(files))
        return sid

    def restore(self, slug, version):
        root = self.project(slug).parent
        row = self.query("SELECT * FROM versions WHERE slug=? AND id=?", slug, version)
        if not row:
            raise ValueError("Phiên bản không hợp lệ.")
        sid = row[0]["snapshot"] or version
        files = json.loads(self.query("SELECT files FROM versions WHERE slug=? AND id=?", slug, sid)[0]["files"])
        copies = []
        for name in files:
            src = repo_file(self.snapshots, str(self.snapshots / sid / name))
            dst = repo_file(root, str(root / name))
            if not is_text(src) or dst.exists() and not is_text(dst):
                raise ValueError("Không thể khôi phục tệp này.")
            copies.append((src, dst))
        backup = self.snapshot(slug)
        for src, dst in copies:
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(src, dst)
        return dict(backup_id=backup, files=files)

    def pin(self, slug, version, pinned):
        if not self.query("UPDATE versions SET pinned=? WHERE slug=? AND id=? RETURNING id", pinned, slug, version):
            raise KeyError(version)
        return dict(id=version, pinned=pinned)

    def publish(self, slug, jid, sid, stage):
        """Keep the version copy and roll back both published names on a replace error."""
        folder = self.path("work", slug, "versions", jid)
        folder.mkdir(parents=True)
        out = self.path("output")
        out.mkdir(exist_ok=True)
        files = []
        replaced = []
        try:
            for ext in ("mp4", "srt"):
                src, = stage.glob(f"{slug}*.{ext}")
                target = out / src.name
                if target.is_symlink() or target.is_dir() or not src.stat().st_size:
                    raise ValueError("Tệp dựng trống.")
                shutil.copyfile(src, folder / src.name)
                files.append(src.name)
            for name in files:
                target = out / name
                if target.exists():
                    target.replace(stage / ("old" + target.suffix))
                replaced.append(target)
                (stage / name).replace(target)
            self.query("INSERT INTO versions(id,slug,created,snapshot,files) VALUES(?,?,?,?,?)",
                       jid, slug, time(), sid, json.dumps(files))
        except Exception:
            for target in reversed(replaced):
                old = stage / ("old" + target.suffix)
                if old.exists():
                    old.replace(target)
                else:
                    target.unlink(missing_ok=True)
            shutil.rmtree(folder, ignore_errors=True)
            raise
        old = self.query("SELECT id,pinned FROM versions WHERE slug=? AND snapshot IS NOT NULL "
                         "ORDER BY created DESC LIMIT -1 OFFSET 5", slug)
        for row in old:
            if not row["pinned"]:
                shutil.rmtree(self.path("work", slug, "versions", row["id"]), ignore_errors=True)
                self.query("DELETE FROM versions WHERE id=?", row["id"])
        return self.artifact(slug, folder / files[0])
