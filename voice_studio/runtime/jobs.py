"""Durable FIFO for local jobs (see ``kinds.py``). Never hold a SQLite transaction while waiting for the GPU."""
from __future__ import annotations

import json
import logging
import os
import sqlite3
import threading
from contextlib import closing, contextmanager
from datetime import datetime, timezone
from uuid import uuid4

from . import state_dir
from .errors import JobCancelled
from .gpu_lock import current_holder, gpu_lock
from .kinds import JobContext, get_kind

log = logging.getLogger(__name__)
_SCHEMA_VERSION = 1
_SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (
    seq INTEGER PRIMARY KEY,
    job_id TEXT UNIQUE NOT NULL,
    client_request_id TEXT UNIQUE NOT NULL,
    request TEXT NOT NULL,
    state TEXT NOT NULL DEFAULT 'queued',
    stage TEXT,
    done INTEGER NOT NULL DEFAULT 0,
    total INTEGER,
    created_at TEXT NOT NULL,
    started_at TEXT,
    finished_at TEXT,
    owner_pid INTEGER,
    cancel_requested INTEGER NOT NULL DEFAULT 0,
    resolved_config TEXT,
    result TEXT,
    error TEXT
)
"""


def _now():
    return datetime.now(timezone.utc).isoformat()


def _public_job(row, position=None):
    request = json.loads(row["request"])
    return {
        **{k: row[k] for k in ("job_id", "client_request_id", "state", "created_at",
                               "started_at", "finished_at", "error")},
        "kind": request["kind"], "request": request,
        "stage": "waiting_gpu" if position == 1 else row["stage"],
        "progress": {"done": row["done"], "total": row["total"]},
        "queue_position": position,
        "resolved_config": json.loads(row["resolved_config"]) if row["resolved_config"] else None,
        "result": json.loads(row["result"]) if row["result"] else None,
    }


class JobStore:
    def __init__(self):
        self.path = state_dir() / "jobs.sqlite3"
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self._db() as db:
            db.execute("PRAGMA journal_mode=WAL")
            db.execute("BEGIN IMMEDIATE")
            version = db.execute("PRAGMA user_version").fetchone()[0]
            if version not in (0, _SCHEMA_VERSION):
                raise RuntimeError("Phiên bản kho công việc không tương thích.")
            db.execute(_SCHEMA)
            db.execute("CREATE INDEX IF NOT EXISTS jobs_fifo ON jobs(state, seq)")
            db.execute(f"PRAGMA user_version={_SCHEMA_VERSION}")
            # Another server process may still be serving the same database.
            holder = current_holder()
            for row in db.execute("SELECT job_id,owner_pid FROM jobs WHERE state='running'").fetchall():
                pid = row["owner_pid"]
                if holder and pid == holder["pid"] and holder["label"].endswith(f":{row['job_id']}"):
                    continue
                db.execute("""UPDATE jobs SET state='interrupted', stage=NULL, finished_at=?,
                              error='Máy chủ đã dừng khi đang xử lý.' WHERE job_id=?""",
                           (_now(), row["job_id"]))

    @contextmanager
    def _db(self):
        with closing(sqlite3.connect(self.path, timeout=10)) as db, db:
            db.row_factory = sqlite3.Row
            yield db

    def enqueue(self, request: dict) -> dict:
        with self._db() as db:
            added = db.execute("""INSERT INTO jobs(job_id,client_request_id,request,created_at)
                          VALUES(?,?,?,?) ON CONFLICT(client_request_id) DO NOTHING""",
                       (uuid4().hex, request["client_request_id"], json.dumps(request), _now()))
            # Validate reservations under the insert's write lock, never on idempotent replays.
            if added.rowcount:
                kind = get_kind(request.get("kind"))
                guard = getattr(kind.request_model, "check_reservation", None) if kind else None
                if guard:
                    guard(db, request)
            job_id = db.execute("SELECT job_id FROM jobs WHERE client_request_id=?",
                                (request["client_request_id"],)).fetchone()[0]
        return self.get(job_id)

    def get(self, job_id: str) -> dict | None:
        with self._db() as db:
            row = db.execute("""SELECT *, CASE WHEN state='queued' THEN
                (SELECT count(*) FROM jobs q WHERE q.state='queued' AND q.seq<=jobs.seq)
                END AS position FROM jobs WHERE job_id=?""", (job_id,)).fetchone()
            return _public_job(row, row["position"]) if row else None

    def list_jobs(self, active=False) -> list[dict]:
        where = "WHERE state IN ('queued','running')" if active else ""
        with self._db() as db:
            jobs, position = [], 0
            for row in db.execute(f"SELECT * FROM jobs {where} ORDER BY seq"):
                queued = row["state"] == "queued"
                if queued:
                    position += 1
                jobs.append(_public_job(row, position if queued else None))
            return jobs

    def queue_length(self) -> int:
        with self._db() as db:
            return db.execute("SELECT count(*) FROM jobs WHERE state='queued'").fetchone()[0]

    def cancel(self, job_id):
        with self._db() as db:
            db.execute("""UPDATE jobs SET state='cancelled',finished_at=?
                          WHERE job_id=? AND state='queued'""", (_now(), job_id))
            db.execute("UPDATE jobs SET cancel_requested=1 WHERE job_id=? AND state='running'", (job_id,))
        return self.get(job_id)

    def pending(self):
        with self._db() as db:
            row = db.execute("SELECT job_id FROM jobs WHERE state='queued' ORDER BY seq LIMIT 1").fetchone()
            return row[0] if row else None

    def claim(self, job_id):
        with self._db() as db:
            return db.execute("""UPDATE jobs SET state='running',started_at=?,owner_pid=?,stage='generating'
                                 WHERE job_id=? AND state='queued'""", (_now(), os.getpid(), job_id)).rowcount == 1

    def cancelled(self, job_id):
        with self._db() as db:
            row = db.execute("SELECT state,cancel_requested FROM jobs WHERE job_id=?", (job_id,)).fetchone()
            return row["state"] != "running" or bool(row["cancel_requested"])

    def configure(self, job_id, resolved):
        with self._db() as db:
            db.execute("UPDATE jobs SET resolved_config=? WHERE job_id=?", (json.dumps(resolved), job_id))

    def progress(self, job_id, event):
        with self._db() as db:
            db.execute("""UPDATE jobs SET stage=?,done=?,total=? WHERE job_id=? AND state='running'""",
                       (event["stage"], event["done"], event["total"], job_id))

    def finish(self, job_id, state, *, result=None, error=None):
        with self._db() as db:
            db.execute("""UPDATE jobs SET state=?,stage=NULL,finished_at=?,result=?,error=?,
                          done=CASE WHEN ?='done' THEN coalesce(total,done) ELSE done END
                          WHERE job_id=? AND state='running'""",
                       (state, _now(), json.dumps(result) if result else None, error, state, job_id))


class JobWorker:
    def __init__(self, store: JobStore, pipeline):
        self.store = store
        self.pipeline = pipeline
        self.stopping = threading.Event()
        self.thread = threading.Thread(target=self._run, name="vivoice-jobs", daemon=True)

    def start(self):
        self.thread.start()

    def stop(self):
        self.stopping.set()
        self.thread.join()

    def _run(self):
        while not self.stopping.is_set():
            try:
                job_id = self.store.pending()
                if job_id:
                    kind = get_kind(self.store.get(job_id)["kind"])
                    if kind is None:
                        if self.store.claim(job_id):
                            self.store.finish(job_id, "failed", error="Loại công việc không còn được hỗ trợ.")
                        continue
                    if not kind.needs_gpu:
                        if self.store.claim(job_id):
                            self._execute(job_id, kind)
                        continue
                    # Keep the head queued (and immediately cancellable) until the lock is ours.
                    with gpu_lock(f"{kind.name}:{job_id}", on_wait=log.warning,
                                  cancel_check=lambda: self.stopping.is_set() or self.store.pending() != job_id):
                        if self.store.claim(job_id):
                            self._execute(job_id, kind)
                    continue
            except JobCancelled:
                continue
            except Exception:
                log.exception("Không thể xử lý hàng công việc.")
            self.stopping.wait(0.3)

    def _execute(self, job_id, kind):
        store = self.store

        def cancelled():
            return self.stopping.is_set() or store.cancelled(job_id)

        try:
            ctx = JobContext(
                job_id=job_id, request=store.get(job_id)["request"], pipeline=self.pipeline,
                cancelled=cancelled, progress=lambda event: store.progress(job_id, event),
                configure=lambda resolved: store.configure(job_id, resolved),
            )
            result = kind.run(ctx)
        except JobCancelled:
            if self.stopping.is_set() and not store.cancelled(job_id):
                store.finish(job_id, "interrupted", error="Máy chủ đã dừng khi đang xử lý.")
            else:
                store.finish(job_id, "cancelled")
        except Exception:
            log.exception("Lỗi khi chạy việc %s (%s)", job_id, kind.name)
            store.finish(job_id, "failed", error=kind.failure_message)
        else:
            store.finish(job_id, "done", result=result)
