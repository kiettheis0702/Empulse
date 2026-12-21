"""Disposable history cache. Only the SQLite database is writable."""
from __future__ import annotations

import json
import math
import os
import sqlite3
import threading
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path

from ..ids import asset_id, history_id
from .voices import duration, public, search_key

# Field names used by the pipeline, dubbing and older standalone exports.
FIELDS = {
    "wav": ("wav", "voice_wav", "out_wav", "wav_path"),
    "mp3": ("mp3", "voice_mp3", "out_mp3", "mp3_path"),
    "srt": ("srt", "out_srt", "srt_path"),
    "review_html": ("review_html", "review", "review_path"),
    "mp4": ("mp4", "out_mp4", "mp4_path"),
}
SUFFIX = {key: "." + key for key in FIELDS} | {"review_html": ".html"}


def _string(*values):
    return next((v.strip() for v in values if isinstance(v, str) and v.strip() and public(v)), None)


def _text(doc):
    direct = _string(doc.get("text"), doc.get("script"))
    if direct:
        return direct
    for key in ("cue_timings", "cues", "chunks", "chunk_details", "takes"):
        rows = doc.get(key)
        if isinstance(rows, list):
            words = [_string(*(row.get(k) for k in ("raw_text", "text", "script", "raw", "normalized_text")))
                     if isinstance(row, dict) else _string(row) for row in rows]
            if any(words):
                return " ".join(filter(None, words))


def _count(doc, *keys):
    if keys[0] == "needs_review_count" and _kind(doc) == "dub" and (
        "review_reasons" in doc or "listen_required_cues" in doc
        or ("needs_review_chunks_1based" in doc and doc.get("chunk_details"))
    ):
        ids = set(doc.get("listen_required_cues") or []) | set(doc.get("clipped_cues") or [])
        ids.update(r["cue_id"] for r in doc.get("review_reasons") or [] if isinstance(r, dict) and r.get("cue_id"))
        by_chunk = {r["index_1based"]: r["cue_id"] for r in doc.get("chunk_details") or []
                    if isinstance(r, dict) and r.get("cue_id") and "index_1based" in r}
        qa = doc.get("needs_review_chunks_1based") or []
        ids.update(by_chunk[n] for n in qa if n in by_chunk)
        # Legacy summaries do not say which QA chunks overlap the known cue IDs.
        return max(len(ids), len(set(qa) - by_chunk.keys()))
    for source in (doc, doc.get("qa_summary") or {}):
        for key in keys:
            value = source.get(key)
            if isinstance(value, list):
                return len(value)
            if type(value) is int:
                return value


def _kind(doc):
    if doc.get("kind") in ("speak", "project", "ab", "dub", "other"):
        return doc["kind"]
    if "cue_timings" in doc or ("cues" in doc and "out_mp4" in doc):
        return "dub"
    if "takes" in doc or "variants" in doc or "ab_results" in doc:
        return "ab"
    if doc.get("project_slug") or doc.get("project") or doc.get("scenes"):
        return "project"
    if any(key in doc for key in ("voice_profile", "chunks", "text", "script", "audio")):
        return "speak"
    return "other"


def _created(value, mtime):
    try:
        return datetime.fromisoformat(str(value)).astimezone(timezone.utc).isoformat()
    except (ValueError, OverflowError, OSError):
        return datetime.fromtimestamp(mtime, timezone.utc).isoformat()


def _metadata(doc, folder):
    profile = doc.get("voice_profile") or {}
    config = doc.get("config") or {}
    audio = doc.get("audio") or {}
    kind = _kind(doc)
    slug = _string(doc.get("project_slug"), doc.get("project"))
    if kind == "project" and not slug and folder.name.startswith("project-"):
        slug = folder.name[8:]
    sec = audio.get("duration_sec", doc.get("duration_sec"))
    chunks = doc.get("chunks")
    if not isinstance(chunks, list):
        chunks = doc.get("chunk_details")
    return dict(
        kind=kind, text=_text(doc), project_slug=slug,
        voice_id=_string(doc.get("voice_id"), profile.get("voice_id"), doc.get("voice"), config.get("voice_id")),
        voice_name=_string(doc.get("voice_name"), profile.get("display_name")),
        engine=_string(doc.get("engine"), config.get("engine")),
        duration_sec=sec if type(sec) in (int, float) and math.isfinite(sec) else None,
        needs_review_count=_count(doc, "needs_review_count", "needs_review_chunks", "needs_review_chunks_1based"),
        clipped_cue_count=_count(doc, "clipped_cue_count", "clipped_cues"),
        chunks=public(chunks) if isinstance(chunks, list) else None,
    )


def _stamp(path):
    try:
        return path.stat().st_mtime_ns
    except OSError:
        return None


def _invalid_number(value):
    raise ValueError(value)


def _groups(outputs):
    """Index each render once. Only legacy archive/take and snapshot folders share an owner."""
    groups = {}
    for folder, dirs, files in os.walk(outputs):
        dirs.sort()
        if "manifest.json" not in files:
            continue
        path = Path(folder) / "manifest.json"
        if path.resolve() != path or path.parent == outputs:
            continue
        # The active manifest is a compatibility alias, not a second render.
        if "runs" in dirs:
            try:
                rid = json.loads(path.read_text("utf-8-sig")).get("run_id")
                if isinstance(rid, str) and Path(rid).name == rid and (
                        path.parent / "runs" / rid / "manifest.json").is_file():
                    continue
            except (OSError, ValueError, AttributeError, RecursionError):
                pass
        owner = path.parent
        if owner.name in ("take", "snapshot") and owner.parent in groups:
            owner = owner.parent
        groups.setdefault(owner, []).append(path)
    return groups.values()


class Library:
    def __init__(self, data: Path, projects: Path, db: Path | None = None):
        self.data = data.resolve()
        self.outputs = self.data / "outputs"
        self.projects = projects.resolve()
        self.db = db or self.data / "state/library.sqlite3"
        self.lock = threading.Lock()

    def _asset(self, path):
        # Check again when serving, including after junction/symlink changes.
        resolved = path.resolve()
        if not resolved.is_file() or resolved != path:
            return None
        if resolved.is_relative_to(self.outputs):
            return asset_id(resolved, self.data)
        if resolved.is_relative_to(self.projects):
            return asset_id(resolved, self.projects, "repo")

    def _files(self, doc, folder, watched):
        files = {}
        for kind, names in FIELDS.items():
            ref = next((src[k] for src in (doc, doc.get("audio"), doc.get("assets"))
                        if isinstance(src, dict) for k in names if isinstance(src.get(k), str) and src[k]), None)
            if not ref and kind == "review_html":
                ref = "review.html"
            if not ref and kind in ("wav", "mp3") and _kind(doc) == "ab":
                # Legacy A/B exports list individual takes only. The review page
                # identifies this paired preview as the master, not any single take.
                ref = "01-nghe-nhanh" + SUFFIX[kind]
            if not ref or ref.startswith(("\\\\", "//")) or ".." in Path(ref).parts:
                continue
            path = folder / ref
            if path.suffix.lower() != SUFFIX[kind]:
                continue
            # vidgen archives may retain the original temporary path in audio.*.
            if path.is_relative_to(self.data / "temp"):
                path = folder / path.name
            if kind == "review_html" and not path.is_relative_to(folder):
                continue
            if not (path.is_relative_to(self.outputs) or path.is_relative_to(self.projects)):
                continue
            watched[str(path)] = _stamp(path)
            aid = self._asset(path)
            if aid:
                files[kind] = (aid, path)
        return files

    def _read(self, paths, hid):
        parent = paths[0]
        metadata = _metadata({}, parent.parent)
        files, watched, errors = {}, {}, []
        status, created, label = "done", None, None
        for path in paths:
            try:
                doc = json.loads(path.read_text(encoding="utf-8-sig"), parse_constant=_invalid_number)
                # JSON escapes may decode to lone surrogates even in valid UTF-8 files.
                # Reject the whole record before merging any fields or asset paths.
                json.dumps(doc, ensure_ascii=False, allow_nan=False).encode("utf-8")
                fields = _metadata(doc, path.parent)
                found = self._files(doc, path.parent, watched)
                if path == parent:
                    metadata = fields
                    created = doc.get("created_at")
                    label = _string(doc.get("job_label"), doc.get("job_name"))
                    if (doc.get("status") in ("partial", "clipped") or doc.get("run_status") == "partial"
                            or fields.get("clipped_cue_count") or doc.get("export_ok") is False):
                        status = "partial"
                elif status != "unreadable":
                    # Fill absent parent fields only. Never override an existing render.
                    for key, value in fields.items():
                        if metadata[key] is None:
                            metadata[key] = value
                    if metadata["kind"] == "other":
                        metadata["kind"] = fields["kind"]
                for key, value in found.items():
                    files.setdefault(key, value)
            except (ValueError, OSError, AttributeError, TypeError, OverflowError, RecursionError):
                errors.append(f"Không đọc được manifest {history_id(path, self.outputs)}")
                if path == parent:
                    status = "unreadable"

        if status != "unreadable":
            if not ({"wav", "mp3", "mp4"} & files.keys() or
                    (metadata["kind"] == "ab" and "review_html" in files)):
                status = "missing_files"
            elif errors:
                status = "partial"
        if metadata["duration_sec"] is None and "wav" in files:
            metadata["duration_sec"] = duration(files["wav"][1])
        chunks = metadata.pop("chunks")
        item = dict(**metadata, history_id=hid, status=status, job_label=label or parent.parent.name,
                    created_at=_created(created, parent.stat().st_mtime),
                    text_preview=" ".join((metadata["text"] or "").split())[:180],
                    assets={k: files[k][0] if k in files else None for k in FIELDS})
        return item, chunks, files, watched, errors

    def _sync(self, conn):
        conn.execute("""CREATE TABLE IF NOT EXISTS history (
            id TEXT PRIMARY KEY, manifest TEXT, stamp TEXT, watched TEXT,
            item TEXT, chunks TEXT, errors TEXT)""")
        conn.execute("""CREATE TABLE IF NOT EXISTS assets (
            history TEXT, id TEXT, path TEXT, PRIMARY KEY(id, history))""")
        old = {row[0]: row[1:] for row in conn.execute("SELECT id,stamp,watched,errors FROM history")}
        if conn.execute("PRAGMA user_version").fetchone()[0] == 0:
            # Revalidate pre-UTF-8-check cache entries, even if their mtime is unchanged.
            old = dict.fromkeys(old)
            conn.execute("PRAGMA user_version=1")
        indexed = skipped = 0
        errors = []
        for paths in _groups(self.outputs):
            path = paths[0]
            # Keep favorites and links to a pre-versioning job bound to its original audio.
            if path.parent.name.startswith("legacy-") and path.parent.parent.name == "runs":
                path = path.parents[2] / "manifest.json"
            hid = history_id(path, self.outputs)
            stamp = json.dumps([(str(p), _stamp(p)) for p in paths])
            previous = old.pop(hid, None)
            if previous and previous[0] == stamp and all(
                _stamp(Path(p)) == t for p, t in json.loads(previous[1]).items()
            ):
                skipped += 1
                errors.extend(json.loads(previous[2]))
                continue
            try:
                item, chunks, files, watched, issues = self._read(paths, hid)
            except FileNotFoundError:
                old[hid] = previous
                continue
            errors.extend(issues)
            conn.execute("INSERT OR REPLACE INTO history VALUES (?,?,?,?,?,?,?)",
                         (hid, str(paths[0]), stamp, json.dumps(watched), json.dumps(item),
                          json.dumps(chunks), json.dumps(issues)))
            conn.execute("DELETE FROM assets WHERE history=?", (hid,))
            conn.executemany("INSERT OR IGNORE INTO assets VALUES (?,?,?)",
                             [(hid, aid, str(path)) for aid, path in files.values()])
            indexed += 1
        for hid in old:
            conn.execute("DELETE FROM history WHERE id=?", (hid,))
            conn.execute("DELETE FROM assets WHERE history=?", (hid,))
        return dict(indexed=indexed, skipped=skipped, errors=errors)

    def sync(self):
        with self.lock:
            self.db.parent.mkdir(parents=True, exist_ok=True)
            with closing(sqlite3.connect(self.db)) as conn, conn:
                return self._sync(conn)

    def voice_chunks(self, voice_id):
        """Read the latest library snapshot without walking outputs for each inspector click."""
        if not self.db.exists():
            self.sync()
        with self.lock, closing(sqlite3.connect(self.db)) as conn:
            rows = conn.execute(
                "SELECT chunks FROM history WHERE json_extract(item, '$.voice_id')=? AND chunks!='null'",
                (voice_id,),
            ).fetchall()
        for (raw,) in rows:
            yield from json.loads(raw)

    def history(self, voice_id="", project="", kind="", q="", cursor="", limit=50, debug=False):
        self.sync()
        query = search_key(q)
        items = []
        with closing(sqlite3.connect(self.db)) as conn:
            for raw, path in conn.execute("SELECT item,manifest FROM history"):
                item = json.loads(raw)
                if any(val and item[key] != val for key, val in (
                    ("voice_id", voice_id), ("project_slug", project), ("kind", kind)
                )):
                    continue
                if query and query not in search_key(" ".join(item[k] or "" for k in
                        ("text", "voice_name", "voice_id", "job_label", "project_slug"))):
                    continue
                if debug:
                    item["debug_path"] = path
                items.append(item)
        items.sort(key=lambda i: (i["created_at"], i["history_id"]), reverse=True)
        start = 0
        if cursor:
            start = next((i + 1 for i, row in enumerate(items) if row["history_id"] == cursor), None)
            if start is None:
                raise ValueError("Mốc phân trang không hợp lệ")
        page = items[start:start + limit]
        next_id = page[-1]["history_id"] if start + limit < len(items) else None
        return dict(items=page, next_cursor=next_id, total=len(items))

    def detail(self, hid, debug=False):
        self.sync()
        with closing(sqlite3.connect(self.db)) as conn:
            row = conn.execute("SELECT item,chunks,manifest FROM history WHERE id=?", (hid,)).fetchone()
            if not row:
                # Older callers still compute the ID from the active, top-level manifest.
                for candidate in conn.execute("SELECT item,chunks,manifest FROM history"):
                    path = Path(candidate[2])
                    if path.parent.parent.name != "runs":
                        continue
                    active = path.parents[2] / "manifest.json"
                    if history_id(active, self.outputs) != hid:
                        continue
                    try:
                        if json.loads(active.read_text("utf-8-sig")).get("run_id") == path.parent.name:
                            row = candidate
                            break
                    except (OSError, ValueError, AttributeError):
                        continue
        if row:
            item = json.loads(row[0])
            if row[1] != "null":
                item["chunks"] = json.loads(row[1])
            if debug:
                item["debug_path"] = row[2]
            return item

    def review_media(self, page: Path, ref: str) -> tuple[str, Path] | None:
        """Resolve a relative media reference without crossing into another run."""
        relative = Path(ref)
        if (relative.anchor or ":" in ref or "\0" in ref or ".." in relative.parts
                or relative.suffix.lower() not in (".wav", ".mp3", ".mp4", ".srt")):
            return None
        path = page.parent / relative
        try:
            aid = self._asset(path)
            if aid and not any((page.parent / parent / "manifest.json").is_file()
                               for parent in relative.parents if parent != Path(".")):
                return aid, path
        except (OSError, ValueError, RuntimeError):
            pass
        return None

    def register_review_media(self, review_id: str, media: dict[str, Path]):
        """Grant only the referenced files, tied to the indexed review's lifetime."""
        with self.lock, closing(sqlite3.connect(self.db)) as conn, conn:
            conn.executemany("""INSERT OR IGNORE INTO assets (history, id, path)
                                SELECT history, ?, ? FROM assets WHERE id=?""",
                             [(aid, str(path), review_id) for aid, path in media.items()])

    def asset(self, aid):
        # A saved URL can be opened before the history page, or after an export was removed.
        for attempt in range(2):
            if attempt or not self.db.exists():
                self.sync()
            with self.lock, closing(sqlite3.connect(self.db)) as conn:
                row = conn.execute("""SELECT a.path, h.stamp FROM assets a
                                      JOIN history h ON a.history=h.id WHERE a.id=?""", (aid,)).fetchone()
            if not row:
                return None
            if all(_stamp(Path(p)) == t for p, t in json.loads(row[1])):
                path = Path(row[0])
                return path if self._asset(path) == aid else None
