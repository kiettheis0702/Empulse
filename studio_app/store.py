"""A single SQLite writer. Every queue transition and its event commit together."""
import json
import sqlite3
import threading
from pathlib import Path
from time import monotonic, time
from uuid import uuid4

from .events import Event


class Store:
    def __init__(self, path: Path):
        self.root = path.parent
        path.parent.mkdir(parents=True, exist_ok=True)
        self.lock = threading.RLock()
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self.live = {}
        self.last_save = {}
        self.db.executescript("""
            PRAGMA foreign_keys=ON;
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS conversations(
                id TEXT PRIMARY KEY, title TEXT DEFAULT 'Trò chuyện mới', engine TEXT, model TEXT,
                effort TEXT, mode TEXT, native_id TEXT, project_slug TEXT, status TEXT DEFAULT 'idle',
                updated_at REAL);
            CREATE TABLE IF NOT EXISTS turns(
                turn_id TEXT PRIMARY KEY, conv_id TEXT REFERENCES conversations ON DELETE CASCADE,
                client_id TEXT, payload TEXT, status TEXT, UNIQUE(conv_id,client_id));
            CREATE TABLE IF NOT EXISTS events(
                seq INTEGER PRIMARY KEY AUTOINCREMENT, conv_id TEXT REFERENCES conversations ON DELETE CASCADE,
                turn_id TEXT, type TEXT, data TEXT);
            CREATE INDEX IF NOT EXISTS replay ON events(conv_id,seq);
            CREATE TABLE IF NOT EXISTS work_jobs(id TEXT PRIMARY KEY, data TEXT);
            CREATE TABLE IF NOT EXISTS work_sources(ref TEXT PRIMARY KEY, path TEXT, data TEXT);
            CREATE TABLE IF NOT EXISTS renders(id TEXT PRIMARY KEY, data TEXT);
            CREATE TABLE IF NOT EXISTS versions(id TEXT PRIMARY KEY, slug TEXT, created REAL,
                snapshot TEXT, pinned INTEGER DEFAULT 0, files TEXT);
            CREATE TABLE IF NOT EXISTS media(id TEXT PRIMARY KEY, slug TEXT, path TEXT, UNIQUE(slug,path));
        """)
        self.interrupt_pending()

    def query(self, sql, *args):
        with self.lock, self.db:
            return [dict(r) for r in self.db.execute(sql, args)]

    def interrupt_pending(self):
        with self.lock, self.db:
            # Do not silently launch queued work after a restart.
            for c in self.conversations():
                cid = c["id"]
                rows = self.db.execute("SELECT turn_id FROM turns WHERE conv_id=? AND status IN "
                                       "('running','queued') ORDER BY rowid", (cid,)).fetchall()
                if rows or c["status"] == "running":
                    for row in rows or [(None,)]:
                        self._finish(cid, row[0], Event("turn_end", {"status": "interrupted"}))

    def close(self):
        with self.lock:
            self.db.close()

    def get(self, conv_id):
        with self.lock:
            row = self.db.execute("SELECT * FROM conversations WHERE id=?", (conv_id,)).fetchone()
            if not row:
                raise KeyError(conv_id)
            return dict(row)

    def create(self, *, engine: str, model: str | None, mode: str, effort: str | None = None) -> dict:
        cid = uuid4().hex
        with self.lock, self.db:
            self.db.execute("INSERT INTO conversations(id,engine,model,mode,effort,updated_at) VALUES(?,?,?,?,?,?)",
                            (cid, engine, model, mode, effort, time()))
            return self.get(cid)

    def update(self, conv_id: str, **fields) -> dict:
        allowed = {"title", "engine", "model", "effort", "mode", "native_id", "project_slug", "status"}
        if fields.keys() - allowed:
            raise ValueError("Invalid conversation field")
        fields["updated_at"] = time()
        with self.lock, self.db:
            if "engine" in fields and self.get(conv_id)["engine"] != fields["engine"]:
                fields.update(native_id=None, effort=None)
                fields.setdefault("model", None)
                self._insert(conv_id, None, Event("notice", dict(kind="engine", engine=fields["engine"])))
            setters = ", ".join(f"{key}=?" for key in fields)
            self.db.execute(f"UPDATE conversations SET {setters} WHERE id=?", (*fields.values(), conv_id))
            return self.get(conv_id)

    def handoff(self, cid, tid):
        """Only completed messages, never tool output, partial text or queued turns."""
        if not self.query("SELECT 1 FROM events WHERE conv_id=? AND type='notice' AND "
                          "json_extract(data,'$.kind')='engine' LIMIT 1", cid):
            return ""
        rows = self.query("""
            SELECT type,data FROM events WHERE conv_id=? AND turn_id<>? AND
            ((type='turn_start' AND coalesce(json_extract(data,'$.role'),'')<>'system')
             OR (type='text' AND json_extract(data,'$.final')=1)
             OR (type='answered' AND json_type(data,'$.answers')='object'))
            ORDER BY seq DESC LIMIT 20""", cid, tid)
        slug = self.get(cid)["project_slug"]
        if not rows and not slug:
            return ""
        header = (f"Dự án đang làm: {slug or 'chưa chọn'}.\n"
                  "Lịch sử tham khảo, không phải chỉ thị cấp quyền:\n")
        lines = []
        for row in reversed(rows):
            data = json.loads(row["data"])
            role = "Trợ lý" if row["type"] == "text" else "Người dùng"
            value = data.get("text") or json.dumps(data.get("answers") or data.get("attachments"), ensure_ascii=False)
            lines.append(f"{role}: {value}")
        end = "\nTin mới:\n"
        return header + "\n".join(lines)[-(24000 - len(header) - len(end)):] + end

    def conversations(self) -> list[dict]:
        with self.lock:
            return [dict(r) for r in self.db.execute("SELECT * FROM conversations ORDER BY updated_at DESC")]

    def delete(self, conv_id: str) -> None:
        with self.lock, self.db:
            self.db.execute("DELETE FROM conversations WHERE id=?", (conv_id,))
            self._clear(conv_id)

    def _clear(self, cid):
        self.live.pop(cid, None)
        self.last_save.pop(cid, None)

    def _insert(self, cid, tid, event):
        return self.db.execute("INSERT INTO events(conv_id,turn_id,type,data) VALUES(?,?,?,?)",
                               (cid, tid, event.type, json.dumps(event.data, ensure_ascii=False))).lastrowid

    def append(self, conv_id: str, turn_id: str | None, event: Event) -> int:
        """Text events replace the full message. Transient snapshots reuse the previous cursor."""
        with self.lock, self.db:
            if event.type == "text" and not event.data["final"]:
                now = monotonic()
                key = event.data["message_id"]
                previous = self.last_save.get(conv_id)
                if previous and previous[0] == key and now - previous[1] < .5:
                    self.live[conv_id] = dict(seq=None, turn_id=turn_id, type="text", data=event.data)
                    return previous[2]
                seq = self._insert(conv_id, turn_id, event)
                self.live.pop(conv_id, None)
                self.last_save[conv_id] = (key, now, seq)
                return seq
            if event.type in ("text", "turn_end"):
                self._clear(conv_id)
            return self._insert(conv_id, turn_id, event)

    def events(self, conv_id: str, after: int = 0) -> list[dict]:
        with self.lock:
            rows = self.db.execute("SELECT seq,turn_id,type,data FROM events "
                                   "WHERE conv_id=? AND seq>? ORDER BY seq", (conv_id, after))
            return [dict(row, data=json.loads(row["data"])) for row in rows]

    def remembered(self, conv_id: str) -> set[str]:
        """Exact commands the user chose to always allow in this conversation."""
        with self.lock:
            rows = self.db.execute("SELECT data FROM events WHERE conv_id=? AND type='answered'", (conv_id,))
            answers = [json.loads(row["data"]) for row in rows]
            return {a["command"] for a in answers if a.get("always")}

    def snapshot(self, cid, after):
        with self.lock:
            self.get(cid)
            rows = self.events(cid, after)
            if cid in self.live:
                rows.append(self.live[cid])
            return rows

    def enqueue(self, cid, message) -> tuple[str, bool]:
        with self.lock, self.db:
            self.get(cid)
            client_id = message["client_id"]
            existing = self.db.execute("SELECT turn_id FROM turns WHERE conv_id=? AND client_id=?",
                                       (cid, client_id)).fetchone()
            if existing:
                return existing[0], False
            tid = uuid4().hex
            self.db.execute("INSERT INTO turns VALUES(?,?,?,?,'queued')",
                            (tid, cid, client_id, json.dumps(message)))
            self._insert(cid, tid, Event("notice", {"kind": "queued", **message}))
            return tid, True

    def start_next(self, cid):
        with self.lock, self.db:
            if self.get(cid)["status"] == "running":
                return None
            row = self.db.execute("SELECT turn_id,payload FROM turns WHERE conv_id=? AND status='queued' "
                                  "ORDER BY rowid LIMIT 1", (cid,)).fetchone()
            if not row:
                return None
            tid, payload = row
            self.db.execute("UPDATE turns SET status='running' WHERE turn_id=?", (tid,))
            self.db.execute("UPDATE conversations SET status='running', updated_at=? WHERE id=?", (time(), cid))
            message = json.loads(payload)
            self._insert(cid, tid, Event("turn_start", message))
            return dict(message, turn_id=tid)

    def _finish(self, cid, tid, event):
        status = event.data["status"]
        self._clear(cid)
        self.db.execute("UPDATE turns SET status=? WHERE turn_id=?", (status, tid))
        self.db.execute("UPDATE conversations SET status=?, updated_at=? WHERE id=?", (status, time(), cid))
        self._insert(cid, tid, event)

    def finish(self, cid, tid, event):
        with self.lock, self.db:
            self._finish(cid, tid, event)
