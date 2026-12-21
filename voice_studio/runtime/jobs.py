"""Durable priority queue for local jobs (see ``kinds.py``). Never hold a SQLite transaction while waiting for the GPU."""
from __future__ import annotations

import json
import logging
import os
import shutil
import sqlite3
import subprocess
import threading
from collections.abc import Callable
from contextlib import closing, contextmanager
from datetime import datetime, timezone
from uuid import uuid4

import psutil

from . import job_progress_dir, state_dir
from .errors import JobCancelled, JobInputError
from .gpu_lock import current_holder, gpu_lock, gpu_is_free, reserve_model
from .kinds import JobContext, get_kind

log = logging.getLogger(__name__)
_SCHEMA_VERSION = 2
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
    error TEXT,
    priority INTEGER NOT NULL DEFAULT 0,
    pause_requested INTEGER NOT NULL DEFAULT 0,
    wait_reason TEXT,
    owner_birth REAL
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
        "priority": row["priority"], "pause_requested": bool(row["pause_requested"]),
        "wait_reason": row["wait_reason"],
        "stage": row["stage"] or ("waiting_gpu" if position == 1 else None),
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
            if version not in (0, 1, _SCHEMA_VERSION):
                raise RuntimeError("Phiên bản kho công việc không tương thích.")
            db.execute(_SCHEMA)
            if version == 1:
                for column in ("priority INTEGER NOT NULL DEFAULT 0", "pause_requested INTEGER NOT NULL DEFAULT 0",
                               "wait_reason TEXT", "owner_birth REAL"):
                    db.execute("ALTER TABLE jobs ADD COLUMN " + column)
            db.execute("CREATE INDEX IF NOT EXISTS jobs_priority ON jobs(state,priority DESC,seq)")
            db.execute(f"PRAGMA user_version={_SCHEMA_VERSION}")
            self._recover(db)
        # A crash after committing the terminal state can leave private audio behind.
        for folder in self.path.parent.glob("job-progress/*"):
            if folder.is_dir():
                self._discard_finished_progress(folder.name)

    def _discard_finished_progress(self, job_id):
        try:
            folder = job_progress_dir(job_id)
        except ValueError:
            return
        if not folder.is_dir():
            return
        with self._db() as db:
            row = db.execute("SELECT state,request FROM jobs WHERE job_id=?", (job_id,)).fetchone()
        if row and row["state"] in ("done", "failed", "cancelled"):
            kind = get_kind(json.loads(row["request"])["kind"])
            if kind and row["state"] not in kind.retry_states:
                shutil.rmtree(folder, ignore_errors=True)

    @staticmethod
    def _recover(db):
        # Recheck under the write lock: a completed or reclaimed row must never be interrupted.
        if not db.execute("SELECT 1 FROM jobs WHERE state='running' LIMIT 1").fetchone():
            return
        if not db.in_transaction:
            db.execute("BEGIN IMMEDIATE")
        for row in db.execute("SELECT * FROM jobs WHERE state='running'").fetchall():
            pid = row["owner_pid"]
            try:
                alive = pid and (psutil.Process(pid).create_time() == row["owner_birth"]
                                 if row["owner_birth"] else psutil.pid_exists(pid))
            except psutil.NoSuchProcess:
                alive = False
            except psutil.AccessDenied:
                alive = True
            if alive:
                kind = get_kind(json.loads(row["request"])["kind"])
                if kind and not kind.needs_gpu:
                    continue
                holder = current_holder()
                if not gpu_is_free() and (not holder or (
                        holder["pid"] == pid and holder["label"].endswith(":" + row["job_id"]))):
                    continue
            db.execute("""UPDATE jobs SET state='interrupted', stage=NULL, finished_at=?, pause_requested=0,
                          error='Máy chủ đã dừng khi đang xử lý.' WHERE job_id=? AND state='running'""",
                       (_now(), row["job_id"]))

    @contextmanager
    def _db(self):
        with closing(sqlite3.connect(self.path, timeout=10)) as db, db:
            db.row_factory = sqlite3.Row
            yield db

    def enqueue(self, request: dict, *, check_submit: Callable[[], None] | None = None) -> dict:
        with self._db() as db:
            added = db.execute("""INSERT INTO jobs(job_id,client_request_id,request,created_at,priority)
                          VALUES(?,?,?,?,?) ON CONFLICT(client_request_id) DO NOTHING""",
                       (uuid4().hex, request["client_request_id"], json.dumps(request), _now(), request.get("priority", 0)))
            # Validate before commit, never on idempotent replays.
            if added.rowcount:
                if check_submit:
                    check_submit()
                kind = get_kind(request.get("kind"))
                guard = getattr(kind.request_model, "check_reservation", None) if kind else None
                if guard:
                    self._recover(db)
                    guard(db, request)
            job_id = db.execute("SELECT job_id FROM jobs WHERE client_request_id=?",
                                (request["client_request_id"],)).fetchone()[0]
        return self.get(job_id)

    def get(self, job_id: str) -> dict | None:
        with self._db() as db:
            self._recover(db)
            return self._read_job(db, job_id)

    @staticmethod
    def _read_job(db, job_id):
        row = db.execute("""SELECT *, CASE WHEN state='queued' THEN
            (SELECT count(*) FROM jobs q WHERE q.state='queued' AND
                (q.priority>jobs.priority OR (q.priority=jobs.priority AND q.seq<=jobs.seq)))
            END AS position FROM jobs WHERE job_id=?""", (job_id,)).fetchone()
        return _public_job(row, row["position"]) if row else None

    def list_jobs(self, active=False, recoverable=False) -> list[dict]:
        where = "WHERE state IN ('queued','running','paused')" if active else ""
        if active and recoverable:
            where += " OR state='interrupted'"
        with self._db() as db:
            self._recover(db)
            jobs, position = [], 0
            for row in db.execute(f"SELECT * FROM jobs {where} ORDER BY priority DESC,seq"):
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
            self._recover(db)
            db.execute("""UPDATE jobs SET state='cancelled',stage=NULL,wait_reason=NULL,finished_at=?
                          WHERE job_id=? AND state IN ('queued','paused')""", (_now(), job_id))
            db.execute("UPDATE jobs SET cancel_requested=1 WHERE job_id=? AND state='running'", (job_id,))
        self._discard_finished_progress(job_id)
        return self.get(job_id)

    def pending(self):
        with self._db() as db:
            self._recover(db)
            row = db.execute("SELECT job_id FROM jobs WHERE state='queued' ORDER BY priority DESC,seq LIMIT 1").fetchone()
            return row[0] if row else None

    def pause(self, job_id):
        with self._db() as db:
            db.execute("""UPDATE jobs SET state='paused',stage=NULL,wait_reason=NULL
                          WHERE job_id=? AND state='queued'""", (job_id,))
            db.execute("""UPDATE jobs SET pause_requested=1 WHERE job_id=? AND state='running'
                          AND cancel_requested=0""", (job_id,))
        return self.get(job_id)

    def requeue(self, job_id, expected):
        if expected not in ("paused", "interrupted"):
            raise ValueError("Chỉ có thể tiếp tục việc đã tạm dừng hoặc bị gián đoạn.")
        with self._db() as db:
            db.execute("BEGIN IMMEDIATE")
            self._recover(db)
            row = db.execute("SELECT * FROM jobs WHERE job_id=?", (job_id,)).fetchone()
            if row:
                request = json.loads(row["request"])
                kind = get_kind(request["kind"])
                allowed = kind.retry_states if kind and expected == "interrupted" else (expected,)
                if row["state"] not in allowed:
                    return self._read_job(db, job_id)
                guard = getattr(kind.request_model, "check_reservation", None) if kind else None
                reservation = guard(db, request) if guard else None
                # A retry may be paused or cancelled before claim() records a new start.
                # Keep proof of the previous run while it still owns a draft.
                started = row["started_at"] if reservation and reservation["job_id"] == job_id else None
                db.execute("""UPDATE jobs SET state='queued',finished_at=NULL,started_at=?,error=NULL,
                              pause_requested=0,cancel_requested=0,owner_pid=NULL,owner_birth=NULL
                              WHERE job_id=?""", (started, job_id))
            # Return the accepted state before a fast worker can finish and turn retry into HTTP 409.
            return self._read_job(db, job_id)

    def waiting(self, job_id, reason):
        with self._db() as db:
            db.execute("""UPDATE jobs SET stage='waiting_resources',wait_reason=?
                          WHERE job_id=? AND state='queued' AND wait_reason IS NOT ?""", (reason, job_id, reason))

    def claim(self, job_id):
        with self._db() as db:
            return db.execute("""UPDATE jobs SET state='running',started_at=?,owner_pid=?,owner_birth=?,
                                 stage='generating',wait_reason=NULL
                                 WHERE job_id=? AND state='queued' AND job_id=(
                                     SELECT job_id FROM jobs WHERE state='queued' ORDER BY priority DESC,seq LIMIT 1
                                 )""", (_now(), os.getpid(), psutil.Process().create_time(), job_id)).rowcount == 1

    def cancelled(self, job_id):
        with self._db() as db:
            row = db.execute("SELECT * FROM jobs WHERE job_id=?", (job_id,)).fetchone()
            return row["state"] != "running" or bool(row["cancel_requested"] or row["pause_requested"])

    def stopped(self, job_id):
        with self._db() as db:
            db.execute("""UPDATE jobs SET
                state=CASE WHEN cancel_requested THEN 'cancelled' WHEN pause_requested THEN 'paused'
                           ELSE 'interrupted' END,
                finished_at=CASE WHEN pause_requested AND NOT cancel_requested THEN NULL ELSE ? END,
                error=CASE WHEN NOT (pause_requested OR cancel_requested) THEN 'Máy chủ đã dừng khi đang xử lý.' END,
                stage=NULL,pause_requested=0 WHERE job_id=? AND state='running'""", (_now(), job_id))
        self._discard_finished_progress(job_id)

    def configure(self, job_id, resolved):
        with self._db() as db:
            db.execute("UPDATE jobs SET resolved_config=? WHERE job_id=?", (json.dumps(resolved), job_id))

    def progress(self, job_id, event):
        with self._db() as db:
            db.execute("""UPDATE jobs SET stage=?,done=?,total=? WHERE job_id=? AND state='running'""",
                       (event["stage"], event["done"], event["total"], job_id))

    def finish(self, job_id, state, *, result=None, error=None):
        with self._db() as db:
            db.execute("""UPDATE jobs SET state=?,stage=NULL,pause_requested=0,finished_at=?,result=?,error=?,
                          done=CASE WHEN ?='done' THEN coalesce(total,done) ELSE done END
                          WHERE job_id=? AND state='running'""",
                       (state, _now(), json.dumps(result) if result else None, error, state, job_id))
        self._discard_finished_progress(job_id)


def _available_memory(gpu):
    ram = psutil.virtual_memory().available / 2**30
    if not gpu or ram < 8:
        return ram, None
    try:
        output = subprocess.check_output(
            ["nvidia-smi", "--id=0", "--query-gpu=memory.free", "--format=csv,noheader,nounits"],
            timeout=2, text=True, stderr=subprocess.DEVNULL,
        )
        return ram, int(output.strip()) / 1024
    except (OSError, ValueError, subprocess.SubprocessError):
        return ram, None


def resource_reason(kind, request, pipeline):
    if not kind.heavy and not kind.needs_gpu:
        return None
    ram, vram = _available_memory(kind.needs_gpu)
    if ram < 8:
        return f"Còn {ram:.2f} GiB RAM trống, cần ít nhất 8 GiB."
    if not kind.needs_gpu:
        return None
    if vram is None:
        return "Chưa đo được VRAM trống. Hãy kiểm tra nvidia-smi."
    engine = request.get("engine")
    if kind.name == "speak":
        from .job_config import build_job_config
        engine = build_job_config(request["voice"], request.get("overrides") or {})[2]["engine"]
    # Same estimates as the models page. A resident engine only needs inference headroom.
    required = 2 if engine == "vieneu" or kind.name in ("lora_prep", "enroll") else 6
    if engine and getattr(pipeline, "loaded_engine", None) == engine:
        required = 1
    if vram < required:
        return f"Còn {vram:.2f} GiB VRAM trống, cần ít nhất {required} GiB."
    return None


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
                        if self._try_execute(job_id, kind):
                            self.stopping.wait(2)
                        continue
                    # Keep the head queued (and immediately cancellable) until the lock is ours.
                    with gpu_lock(f"{kind.name}:{job_id}", on_wait=log.warning,
                                  cancel_check=lambda: self.stopping.is_set() or self.store.pending() != job_id):
                        waiting = self._try_execute(job_id, kind)
                    if waiting:
                        self.stopping.wait(2)
                    continue
            except JobCancelled:
                continue
            except Exception:
                log.exception("Không thể xử lý hàng công việc.")
            self.stopping.wait(0.3)

    def _try_execute(self, job_id, kind):
        try:
            reason = resource_reason(kind, self.store.get(job_id)["request"], self.pipeline)
        except (ValueError, FileNotFoundError):
            if self.store.claim(job_id):
                self.store.finish(job_id, "failed", error=kind.failure_message)
            return False
        if reason is None and kind.needs_gpu and not reserve_model():
            reason = "Tiến trình ViVoice khác giữ mô hình. Nếu dùng kho khác, hãy chờ tiến trình đó thoát."
        if reason:
            self.store.waiting(job_id, reason)
            return True
        if self.store.claim(job_id):
            self._execute(job_id, kind)
        return False

    def _execute(self, job_id, kind):
        store = self.store

        def cancelled():
            return self.stopping.is_set() or store.cancelled(job_id)

        try:
            job = store.get(job_id)
            request = job["request"]
            guard = getattr(kind.request_model, "check_reservation", None)
            reservation = None
            if guard:
                # A queued job may wait across restarts. Revalidate ownership just before writing.
                with store._db() as db:
                    reservation = guard(db, request)
            ctx = JobContext(
                job_id=job_id, request=request, pipeline=self.pipeline, reservation=reservation,
                resolved_config=job["resolved_config"],
                cancelled=cancelled, progress=lambda event: store.progress(job_id, event),
                configure=lambda resolved: store.configure(job_id, resolved),
            )
            result = kind.run(ctx)
        except JobCancelled:
            store.stopped(job_id)
        except JobInputError as exc:
            store.finish(job_id, "failed", error=str(exc))
        except Exception:
            log.exception("Lỗi khi chạy việc %s (%s)", job_id, kind.name)
            store.finish(job_id, "failed", error=kind.failure_message)
        else:
            store.finish(job_id, "done", result=result)
