"""One independent render worker. ViVoice's GPU queue stays available to vidgen."""
import hashlib
import json
import logging
import os
from pathlib import Path
from queue import Queue
import re
import subprocess
from tempfile import TemporaryDirectory
import threading
from time import sleep
from uuid import uuid4

import psutil

from media_common.proc import ProcessTree

from .events import Event
from .worker import repo_python
from .projects import check_name, read_object, scenes as project_scenes

ACTIVE = {"queued", "running", "approval"}
# Run the repository CLI under its own interpreter. The CLI has no --out for
# builds and writes the shared subtitle before muxing, so redirect OUTPUT_ROOT.
BUILD = """
import hashlib, sys
from pathlib import Path
from vidgen import build, cli
build.OUTPUT_ROOT = Path(sys.argv.pop(1))
digest = sys.argv.pop(1)
if hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest() != digest:
    sys.exit("Dự án đã thay đổi. Hãy kiểm tra lại.")
sys.exit(cli.main())
"""


class RenderLane:
    def __init__(self, runner, python=None):
        self.runner = runner
        self.lock = runner.lock
        self.db = runner.store
        self.projects = runner.projects
        self.python = python or repo_python()
        self.queue = Queue()
        self.jobs = {}
        self.pending = {}
        self.closed = False
        self.trees = {}
        for row in self.db.query("SELECT * FROM renders"):
            job = self.jobs[row["id"]] = json.loads(row["data"])
            if job["state"] in ACTIVE:
                self._interrupt(job)
        self.worker = threading.Thread(target=self._run, daemon=True)
        self.worker.start()

    @staticmethod
    def free_gib():
        return psutil.virtual_memory().available / 1024**3

    def _event(self, job, kind, data):
        if cid := job["conv_id"]:
            self.db.append(cid, None, Event(kind, data))

    def _update(self, job, **changes):
        job.update(changes)
        self.db.query("INSERT OR REPLACE INTO renders VALUES(?,?)", job["job_id"], json.dumps(job))
        self._event(job, "job", job)
        return job.copy()

    def get(self, job_id):
        with self.lock:
            return self.jobs[job_id].copy()

    def active(self, slug=None, cid=None):
        return [j for j in self.jobs.copy().values() if j.get("state") in ACTIVE
                and (slug is None or j["slug"].casefold() == slug.casefold())
                and (cid is None or j["conv_id"] == cid)]

    def submit(self, slug, *, preview=False, scenes=(), conv_id=None, confirmed_paid=False):
        with self.lock:
            if self.closed:
                raise ValueError("Studio đang tắt.")
            self.projects.project(slug)
            for name in scenes:
                check_name(name)
            if self.active(slug) or self.runner.busy(slug, conv_id):
                raise ValueError("Dự án đang bận.")
            if conv_id:
                self.runner.bind(conv_id, slug)
            jid = uuid4().hex
            job = self.jobs[jid] = dict(job_id=jid, slug=slug, preview=preview, scenes=list(scenes),
                                        conv_id=conv_id, step=0, total=6, reason="")
            self.queue.put((jid, confirmed_paid))
            return self._update(job, state="queued")

    def retry(self, job_id):
        job = self.get(job_id)
        if job["state"] not in ("failed", "interrupted", "cancelled"):
            raise ValueError("Không thể chạy lại việc này.")
        return self.submit(job["slug"], preview=job["preview"], scenes=job["scenes"], conv_id=job["conv_id"])

    def cancel(self, job_id):
        with self.lock:
            job = self.jobs[job_id]
            if job["state"] in ACTIVE:
                if job_id in self.trees:
                    self.trees.pop(job_id).close()
                if rid := job.get("request_id"):
                    if self.pending.pop(rid, None):
                        self._event(job, "answered", dict(request_id=rid, allow=False))
                return self._update(job, state="cancelled", reason="")
            return job.copy()

    def _interrupt(self, job):
        if job["state"] == "approval":
            rid = job["request_id"]
            self.pending.pop(rid, None)
            self._event(job, "answered", dict(request_id=rid, allow=False))
        self._update(job, state="interrupted", reason="")

    def close(self):
        with self.lock:
            self.closed = True
            for tree in self.trees.values():
                tree.close()
            self.trees.clear()
            for job in self.active():
                self._interrupt(job)
            self.queue.put(None)
        self.worker.join()

    def _command(self, cmd, job=None, *, check=True):
        jid = job["job_id"] if job else uuid4().hex
        env = dict(os.environ, PYTHONUNBUFFERED="1", VOICE_STUDIO_URL=self.runner.url)
        with self.lock:
            if self.closed or job and job["state"] != "running":
                raise ValueError("Đã dừng.")
            tree = self.trees[jid] = ProcessTree(
                [str(self.python), "-X", "utf8", *cmd], cwd=self.runner.repo, env=env,
                stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                text=True, encoding="utf-8", errors="replace")
        lines = []
        try:
            with tree.child.stdout as pipe:
                for line in pipe:
                    lines.append(line)
                    if job and (match := re.match(r"^\[([1-6])/6\]", line)):
                        with self.lock:
                            if job["state"] == "running":
                                self._update(job, step=int(match[1]), stage=line.strip())
            code = tree.child.wait()
        finally:
            with self.lock:
                if self.trees.pop(jid, None):
                    tree.close()
        output = "".join(lines)
        if code and check:
            raise ValueError(output[-2000:] or "Lỗi khi chạy vidgen.")
        return code, output

    def _plan(self, slug, job=None):
        path = self.projects.project(slug)
        obj = read_object(path)
        if obj.get("slug", slug) != slug:
            raise ValueError("Mã dự án phải khớp tên thư mục.")
        for name, _ in project_scenes(obj):
            check_name(name)
        self.projects.path("work", slug)
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        _, raw = self._command(["-m", "vidgen", "plan", str(path), "--json"], job)
        plan = json.loads(raw)
        if (plan["slug"] != slug or not isinstance(plan["actions"], list)
                or any(type(a[k]) is not bool for a in plan["actions"] for k in ("paid", "cached"))):
            raise ValueError("Kế hoạch không hợp lệ.")
        return path, digest, plan

    def check(self, slug):
        if self.free_gib() < 8:
            raise ValueError("Cần ít nhất 8 GB RAM trống.")
        path, _, plan = self._plan(slug)
        code, output = self._command(["-m", "vidgen", "qa", str(path), "--widths", "320,360,736"], check=False)
        return dict(plan=plan, qa=dict(ok=code == 0, output=output[-8000:]))

    def answer(self, cid, rid, body):
        with self.lock:
            job, signature = self.pending[rid]
            if job["conv_id"] != cid:
                raise KeyError(rid)
            if set(body) != {"allow"} or type(body["allow"]) is not bool:
                raise ValueError("Cần xác nhận riêng cho lần dựng này.")
            del self.pending[rid]
            self._event(job, "answered", dict(request_id=rid, **body))
            if body["allow"]:
                self.queue.put((job["job_id"], signature))
                self._update(job, state="queued")
            else:
                self.cancel(job["job_id"])

    def _run(self):
        while item := self.queue.get():
            jid, consent = item
            job = self.jobs[jid]
            try:
                self._build(job, consent)
            except Exception as exc:
                with self.lock:
                    if job["state"] in ACTIVE:
                        logging.exception("Render failed")
                        self._update(job, state="failed", reason=str(exc))
                        self._report_failure(job)

    def _tell(self, job, text):
        """Give the assistant a turn of its own, unless it is already working or was stopped."""
        cid = job["conv_id"]
        if cid and self.db.get(cid)["status"] not in ("running", "stopped") and not self.runner.closed:
            self.runner.submit(cid, dict(client_id="render-" + job["job_id"], role="system", text="[Hệ thống] " + text))

    def _report_failure(self, job):
        before = [j["state"] for j in self.jobs.values()
                  if j is not job and (j["conv_id"], j["slug"]) == (job["conv_id"], job["slug"])]
        advice = ("Đây là lần hỏng thứ hai liên tiếp. Không dựng lại, hãy giải thích cho người dùng và đưa cách xử lý."
                  if before[-1:] == ["failed"] else
                  "Hãy tìm nguyên nhân. Nếu lỗi nằm trong tệp của dự án thì sửa rồi dựng lại một lần, "
                  "nếu không thì báo người dùng.")
        self._tell(job, f"Dựng {job['slug']} không thành công. {job['reason']}\n{advice}")

    def _build(self, job, consent):
        slug, jid, cid = job["slug"], job["job_id"], job["conv_id"]
        while True:
            with self.lock:
                if job["state"] != "queued":
                    return
                if self.free_gib() >= 8:
                    self._update(job, state="running", reason="")
                    break
                if not job["reason"]:
                    self._update(job, reason="Chờ đủ 8 GB RAM trống.")
            sleep(1)
        path, digest, plan = self._plan(slug, job)
        paid = [a for a in plan["actions"] if a["paid"] and not a["cached"]]
        with self.lock:
            if job["state"] != "running":
                return
            if paid and consent is not True and consent != (digest, paid):
                if not cid:
                    raise ValueError("Cần mở hội thoại để duyệt chi phí.")
                rid = uuid4().hex
                self.pending[rid] = job, (digest, paid)
                self._update(job, state="approval", request_id=rid)
                self._event(job, "approval", dict(request_id=rid, title=f"Dựng {slug} · {len(paid)} lượt tính phí",
                            detail=json.dumps(dict(preview=job["preview"], scenes=job["scenes"], calls=paid),
                                              ensure_ascii=False), reason="Chưa biết giá. Chỉ duyệt lần dựng này.",
                            risk="high", can_remember=False))
                return
        sid = self.projects.snapshot(slug)
        work = self.projects.path("work", slug)
        work.mkdir(parents=True, exist_ok=True)
        with TemporaryDirectory(dir=work) as stage:
            args = ["-c", BUILD, stage, digest, "build", str(path)]
            if job["preview"]:
                args.append("--preview")
            if job["scenes"]:
                args.extend(["--scene", ",".join(job["scenes"])])
            self._command(args, job)
            with self.lock:
                if job["state"] != "running":
                    return
                artifact = self.projects.publish(slug, jid, sid, Path(stage))
                self._event(job, "artifact", artifact)
                self._update(job, state="done", artifact=artifact)
                self._tell(job, f"Đã dựng {slug}. Hãy xem lại chuỗi khung hình của "
                                f"work/{slug}/versions/{jid}/ và báo kết quả. Không tự dựng lại.")
