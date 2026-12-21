"""Durable user choices. No dependency on the rebuildable history index or engines."""
from __future__ import annotations

import json
import os
import sqlite3
from contextlib import closing, contextmanager
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from .. import ids

SCHEMA = """
CREATE TABLE IF NOT EXISTS takes (
    id TEXT PRIMARY KEY, asset TEXT UNIQUE NOT NULL, wav TEXT NOT NULL, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS lines (project TEXT PRIMARY KEY, rows TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS choices (
    seq INTEGER PRIMARY KEY, project TEXT NOT NULL, scene TEXT NOT NULL, line TEXT NOT NULL,
    take TEXT REFERENCES takes(id), reason TEXT, pinned_at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS by_line ON choices(project,scene,line,seq);
CREATE TABLE IF NOT EXISTS favorites (history TEXT PRIMARY KEY);
"""
TABLES = ("takes", "lines", "choices", "favorites")


def now():
    return datetime.now(timezone.utc).isoformat()


def encode(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False)


def data_root():
    from ..config import STUDIO_DATA_ROOT
    return Path(os.environ.get("VOICE_STUDIO_ROOT", STUDIO_DATA_ROOT)).resolve()


def scope_values(scope):
    return scope["project_id"], scope["scene_id"], scope["line_id"]


class Selections:
    def __init__(self, root):
        self.root = Path(root).resolve()
        self.db = self.root / "state/selections.sqlite3"
        self._batch = None

    @contextmanager
    def transaction(self):
        """Share a single commit across all writes for a render on this short-lived instance."""
        with self.connection(True) as db:
            self._batch = db
            try:
                yield self
            finally:
                self._batch = None

    @contextmanager
    def connection(self, write=False):
        if self._batch is not None:
            yield self._batch
            return
        self.db.parent.mkdir(parents=True, exist_ok=True)
        with closing(sqlite3.connect(self.db, timeout=10)) as db, db:
            db.execute("PRAGMA foreign_keys=ON")
            db.executescript(SCHEMA)
            db.execute("BEGIN IMMEDIATE" if write else "BEGIN")
            yield db

    def _path(self, rel):
        path = self.root / rel
        if (path.resolve() != path or not path.is_relative_to(self.root)
                or path.suffix.lower() != ".wav" or not path.is_file()):
            return None
        return path

    def asset(self, asset_id):
        if not self.db.exists():
            return None
        with self.connection() as db:
            row = db.execute("SELECT wav FROM takes WHERE asset=?", (asset_id,)).fetchone()
            return self._path(row[0]) if row else None

    def register_take(self, wav, *, run_id, text, scope=None, history_id=None, engine=None,
                      voice_id=None, duration_sec=None, qa=None, parent_take_id=None,
                      effect_chain_id=None, mp3=None, created_at=None, cache_key=None):
        wav = Path(wav).resolve()
        rel = wav.relative_to(self.root).as_posix()
        if not self._path(rel):
            raise FileNotFoundError("Không tìm thấy WAV của bản đọc.")
        tid = ids.take_id(wav, self.root)
        aid = ids.asset_id(wav, self.root)
        take = dict(take_id=tid, run_id=run_id, history_id=history_id, scope=scope,
                    text=text, text_hash=ids.text_hash(text), voice_id=voice_id, engine=engine,
                    assets=dict(wav=aid, mp3=ids.asset_id(mp3, self.root) if mp3 else None),
                    duration_sec=duration_sec, qa=qa, parent_take_id=parent_take_id,
                    effect_chain_id=effect_chain_id, created_at=created_at or now())
        if cache_key:
            take["cache_key"] = cache_key
        with self.connection(True) as db:
            db.execute("INSERT OR IGNORE INTO takes VALUES (?,?,?,?)", (tid, aid, rel, encode(take)))
            return json.loads(db.execute("SELECT data FROM takes WHERE id=?", (tid,)).fetchone()[0])

    def takes(self, *, project_id=None, scene_id=None, line_id=None, history_id=None):
        filters = {"scope.project_id": project_id, "scope.scene_id": scene_id,
                   "scope.line_id": line_id, "history_id": history_id}
        where = [f"json_extract(data,'$.{k}')=?" for k, v in filters.items() if v]
        query = "SELECT data FROM takes" + (" WHERE " + " AND ".join(where) if where else "")
        with self.connection() as db:
            return [json.loads(row[0]) for row in db.execute(query + " ORDER BY rowid DESC",
                                                            [v for v in filters.values() if v])]

    def update_lines(self, slug, rows):
        with self.connection(True) as db:
            db.execute("INSERT OR REPLACE INTO lines VALUES (?,?)", (slug, encode(list(rows))))

    @staticmethod
    def _lines(db, slug):
        row = db.execute("SELECT rows FROM lines WHERE project=?", (slug,)).fetchone()
        return json.loads(row[0]) if row else None

    def lines(self, slug):
        if not self.db.exists():
            return []
        with self.connection() as db:
            return self._lines(db, slug) or []

    def _pins(self, db, slug):
        lines = self._lines(db, slug)
        current = {(s, l): ids.text_hash(text) for s, l, text in lines or []}
        result = {}
        for s, l, tid, reason, when, revision in db.execute("""
            SELECT scene,line,take,reason,pinned_at,json_extract(data,'$.text_hash')
            FROM choices LEFT JOIN takes ON take=takes.id WHERE project=? ORDER BY seq DESC
        """, (slug,)):
            key = s, l
            if key not in result:
                result[key] = dict(scope=dict(project_id=slug, scene_id=s, line_id=l), take_id=tid,
                                   text_hash=revision, stale=lines is not None and current.get(key) != revision,
                                   reason=reason, pinned_at=when, previous=[])
            elif tid:
                result[key]["previous"].append(tid)
        return [p for p in result.values() if p["take_id"]]

    def pins(self, project_id):
        with self.connection() as db:
            return self._pins(db, project_id)

    def change(self, scope, take_id=None, reason=None, *, undo=False):
        key = scope_values(scope)
        with self.connection(True) as db:
            last = db.execute("""SELECT seq,take,reason FROM choices
                WHERE project=? AND scene=? AND line=? ORDER BY seq DESC LIMIT 1""", key).fetchone()
            if undo:
                if last:
                    db.execute("DELETE FROM choices WHERE seq=?", (last[0],))
            elif not last or last[1:] != (take_id, reason):
                if take_id:
                    row = db.execute("SELECT data,wav FROM takes WHERE id=?", (take_id,)).fetchone()
                    if not row or not self._path(row[1]):
                        raise FileNotFoundError
                    if json.loads(row[0])["scope"] != scope:
                        raise ValueError("Bản đọc thuộc câu khác.")
                if take_id or last and last[1]:
                    db.execute("INSERT INTO choices VALUES (NULL,?,?,?,?,?,?)", (*key, take_id, reason, now()))
            return next((p for p in self._pins(db, key[0]) if p["scope"] == scope), None)

    def favorites(self, history_id=None, enabled=False):
        with self.connection(bool(history_id)) as db:
            if history_id:
                db.execute("INSERT OR IGNORE INTO favorites VALUES (?)" if enabled
                           else "DELETE FROM favorites WHERE history=?", (history_id,))
            return [r[0] for r in db.execute("SELECT history FROM favorites ORDER BY rowid DESC")]

    def backup(self, path, *, restore=False):
        """Portable JSON snapshot, including undo. Restore in one transaction, never execute imported SQL."""
        path = Path(path)
        if path.resolve() == self.db:
            raise ValueError
        if restore:
            payload = json.loads(path.read_text("utf-8-sig"))
            if payload["version"] != 1:
                raise ValueError
            for (history,) in payload["favorites"]:
                if not isinstance(history, str) or not history.startswith("h_") or not history[2:].isalnum():
                    raise ValueError
            for slug, lines in payload["lines"]:
                if not isinstance(slug, str) or not isinstance(json.loads(lines), list):
                    raise ValueError
            for tid, aid, rel, raw in payload["takes"]:
                if Path(rel).anchor or ".." in Path(rel).parts:
                    raise ValueError
                wav = self.root / rel
                take = json.loads(raw)
                if (wav.resolve() != wav or wav.suffix.lower() != ".wav"
                        or ids.take_id(wav, self.root) != tid or ids.asset_id(wav, self.root) != aid
                        or take["take_id"] != tid or take["assets"]["wav"] != aid):
                    raise ValueError
            with self.connection(True) as db:
                for table in reversed(TABLES):
                    db.execute(f"DELETE FROM {table}")
                for table in TABLES:
                    count = len(db.execute(f"PRAGMA table_info({table})").fetchall())
                    db.executemany(f"INSERT INTO {table} VALUES ({','.join('?' * count)})", payload[table])
            return
        with self.connection() as db:
            payload = {table: db.execute(f"SELECT * FROM {table} ORDER BY rowid").fetchall() for table in TABLES}
        tmp = path.with_name(uuid4().hex + ".tmp")
        try:
            tmp.write_text(encode(dict(version=1, **payload)), "utf8")
            tmp.replace(path)
        finally:
            tmp.unlink(missing_ok=True)
