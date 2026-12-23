"""Persist public job snapshots separately from private retry arguments."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Event, RLock, Thread
from time import time
from uuid import uuid4

from fastapi import HTTPException

from . import worker
from .render_lane import RenderLane

ACTIVE = {"queued", "running"}
Job = dict


class WorkLane:
    free_gib = staticmethod(RenderLane.free_gib)

    def __init__(self, store, repo):
        self.store = store
        self.repo = repo
        self.lock = RLock()
        self.stop = Event()
        self.pools = {k: ThreadPoolExecutor(max_workers=n, thread_name_prefix="work-" + k)
                      for k, n in {"light": 2, "heavy": 1, "gpu": 1}.items()}
        self.trees = {}
        self.jobs = {}
        self.inputs = {}
        for row in store.query("SELECT data FROM work_jobs ORDER BY rowid"):
            job, args = json.loads(row["data"])
            self.jobs[job["id"]] = job
            self.inputs[job["id"]] = args
            if job["state"] in ACTIVE:
                self._finish(job, "interrupted")

    def _save(self, job, **changes):
        job.update(changes)
        jid = job["id"]
        self.store.query("INSERT INTO work_jobs VALUES(?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
                         jid, json.dumps([job, self.inputs[jid]]))
        return job.copy()

    def _snapshot(self, job):
        # Queue positions change while workers finish. Do not persist stale names.
        if job["state"] == "queued" and not job["reason"]:
            cost = self.inputs[job["id"]]["cost"]
            for other in self.jobs.values():
                if other["state"] == "running" and self.inputs[other["id"]]["cost"] == cost:
                    return dict(job, reason=f"Đang chờ «{other['title']}» xong.")
        return job.copy()

    def get(self, jid):
        with self.lock:
            if jid not in self.jobs:
                raise HTTPException(404, "Không tìm thấy việc.")
            return self._snapshot(self.jobs[jid])

    def list(self, owner=None, active=False):
        with self.lock:
            return [self._snapshot(j) for j in reversed(self.jobs.values()) if (owner is None or owner == j["owner"])
                    and (not active or j["state"] in ACTIVE)]

    def submit(self, kind, params, *, owner, title, cost="light", key=None) -> Job:
        with self.lock:
            if self.stop.is_set():
                raise HTTPException(503, "Studio đang tắt.")
            if cost not in self.pools:
                raise ValueError("Sai loại việc.")
            if key is not None:
                for job in self.list(active=True):
                    if self.inputs[job["id"]]["key"] == key:
                        return job
            if not worker.repo_python().is_file():
                raise HTTPException(503, worker.UNAVAILABLE)
            jid = uuid4().hex
            self.inputs[jid] = dict(params=params, key=key, cost=cost)
            job = self.jobs[jid] = dict(id=jid, kind=kind, owner=owner, title=title, state="queued",
                                       stage="", step=0, total=0, progress=None, reason="", log="", result=None,
                                       created_at=time(), started_at=None, finished_at=None)
            self._save(job)
            self.pools[cost].submit(self._run, job)
            return self._snapshot(job)

    def retry(self, jid):
        with self.lock:
            job = self.get(jid)
            if job["state"] not in {"cancelled", "interrupted", "failed"}:
                raise HTTPException(409, "Không thể chạy lại việc này.")
            return self.submit(job["kind"], owner=job["owner"], title=job["title"], **self.inputs[jid])

    def _finish(self, job, state, *, reason="", **fields):
        if tree := self.trees.pop(job["id"], None):
            tree.close()
        return self._save(job, state=state, finished_at=time(), reason=reason, **fields)

    def cancel(self, jid):
        with self.lock:
            job = self.get(jid)
            if job["state"] in ACTIVE:
                return self._finish(self.jobs[jid], "cancelled")
            return job

    def close(self):
        self.stop.set()
        with self.lock:
            for job in self.jobs.values():
                if job["state"] in ACTIVE:
                    self._finish(job, "interrupted")
        for pool in self.pools.values():
            pool.shutdown(cancel_futures=True)

    def _logs(self, job, pipe):
        with pipe:
            for line in pipe:
                with self.lock:
                    if job["state"] != "running":
                        return
                    job["log"] = (job["log"] + worker.clean(line))[-8000:]

    def _run(self, job):
        args = self.inputs[job["id"]]
        reason = ""
        try:
            while args["cost"] != "light" and self.free_gib() < 8:
                with self.lock:
                    if job["state"] != "queued":
                        return
                    if not job["reason"]:
                        self._save(job, reason="Đang chờ đủ 8 GB RAM trống.")
                self.stop.wait(1)
            with TemporaryDirectory(dir=self.store.root) as tmp:
                path = Path(tmp) / "params.json"
                path.write_text(json.dumps(args["params"]), encoding="utf8")
                with self.lock:
                    if job["state"] != "queued":
                        return
                    tree = self.trees[job["id"]] = worker.launch(self.repo, "job", job["kind"], str(path))
                    self._save(job, state="running", started_at=time(), reason="")
                logs = Thread(target=self._logs, args=(job, tree.child.stderr))
                logs.start()

                def reap():
                    tree.child.wait()
                    # A descendant can inherit a pipe. Close the whole tree
                    # before waiting for EOF on the two readers.
                    with self.lock:
                        if self.trees.pop(job["id"], None):
                            tree.close()

                waiter = Thread(target=reap)
                waiter.start()
                result = None
                try:
                    with tree.child.stdout as pipe:
                        for line in pipe:
                            row = json.loads(line)
                            with self.lock:
                                if job["state"] != "running":
                                    return
                                if "result" in row:
                                    result = row["result"]
                                elif "reason" in row:
                                    reason = worker.clean(row["reason"])
                                else:
                                    self._save(job, stage=worker.clean(row["stage"]), step=row["step"],
                                               total=row["total"], progress=row["progress"])
                finally:
                    with self.lock:
                        if self.trees.pop(job["id"], None):
                            tree.close()
                    waiter.join()
                    logs.join()
                if tree.child.returncode or not isinstance(result, dict):
                    raise RuntimeError("Không thực hiện được việc này.")
                with self.lock:
                    if job["state"] == "running":
                        self._finish(job, "done", result=result)
        except Exception as exc:
            with self.lock:
                if job["state"] in ACTIVE:
                    self._finish(job, "failed", reason=reason, log=(job["log"] + worker.clean(str(exc)))[-8000:])
