"""One independent render worker. ViVoice's GPU queue stays available to vidgen."""
from concurrent.futures import Future
from copy import deepcopy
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
from time import sleep, time
from uuid import uuid4

import psutil

from media_common.proc import ProcessTree

from .events import Event
from .worker import CODE, clean, repo_python
from .projects import check_name, read_object, scenes as project_scenes

ACTIVE = {"queued", "running", "approval"}


def failure_message(step, log):
    if "edge-tts failed after" in log or (step < 2 and "NoAudioReceived" in log):
        return ("Dịch vụ giọng Edge không trả lời. Đợi vài phút rồi thử lại, "
                "hoặc chọn giọng chạy trên máy trong Kịch bản.")
    stage = "Giọng đọc" if step < 3 else "Hình từng cảnh" if step < 6 else "Ghép âm thanh và phụ đề"
    return f"Dừng ở bước {stage}."


# Run the repository CLI under its own interpreter. The CLI has no --out for
# builds and writes the shared subtitle before muxing, so redirect OUTPUT_ROOT.
BUILD = """
import hashlib, sys
from pathlib import Path
from vidgen import build, cli
build.OUTPUT_ROOT = Path(sys.argv.pop(1))
build.WORK_ROOT = Path.cwd() / "work"
digest = sys.argv.pop(1)
if hashlib.sha256(Path(sys.argv[2]).read_bytes()).hexdigest() != digest:
    sys.exit("Dự án đã thay đổi. Hãy kiểm tra lại.")
sys.exit(cli.main())
"""


PREFLIGHT = """
from pathlib import Path
from functools import partial
from vidgen import cli
try:
    from vidgen import plan, qa
except ImportError:
    pass
else:
    work = Path.cwd() / 'work'
    plan.plan_project = partial(plan.plan_project, work_root=work)
    qa.run_qa = partial(qa.run_qa, work_root=work, capture_widths=True)
raise SystemExit(cli.main())
"""


def undrawn(path):
    template = read_object(path).get("template")
    if template == "bespoke":
        script, marker = "film.js", "Visual-First Bespoke Film"
    elif template in ("empire/vi-sao", "empire/on-thi", "empire/english-review"):
        script, marker = "visual.js", "continuous motion stage (EK + MK simulation kit)"
    else:
        return False
    file = path.with_name(script)
    text = file.read_text("utf-8-sig").strip() if file.is_file() else ""
    return not text or marker in text.splitlines()[0]


def calls(plan, hooks):
    paid = [a for a in plan["actions"] if a["paid"] and not a["cached"]]
    # hooks synthesizes each alternative independently of continuous narration.
    for index, h in enumerate(hooks.get("hook_variants", []), 2):
        for a in plan["actions"]:
            if a.get("stage") == "tts" and a["paid"]:
                paid.append(dict(a, scene_id=h.get("id"), opening=index, cached=False, detail=h.get("narration")))
                break
    return [{k: clean(v) if isinstance(v, str) else v for k, v in a.items()} for a in paid]


def publish_hooks(projects, slug, sid, stage):
    for video in stage.glob(f"{slug}-hook-*.mp4"):
        sub = video.with_name(video.stem.removesuffix(".preview") + ".srt")
        with TemporaryDirectory(dir=stage) as pair:
            for file in (video, sub):
                file.replace(Path(pair) / file.name)
            projects.publish(slug, uuid4().hex, sid, Path(pair))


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
        self.tickets = {}
        self.checks = {}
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

    def issue_ticket(self, slug, digest, calls, hook_calls):
        with self.lock:
            token = uuid4().hex
            self.tickets[slug] = (token, digest, calls, hook_calls)
            return token

    def submit(self, slug, *, preview=False, scenes=(), conv_id=None, confirmed_paid=False, hooks=False, consent=None):
        with self.lock:
            if self.closed:
                raise ValueError("Studio đang tắt.")
            path = self.projects.project(slug)
            if hooks and (scenes or not read_object(path).get("hook_variants")):
                raise ValueError("Chọn cả video và ít nhất hai câu mở đầu.")
            if undrawn(path):
                raise ValueError("Chưa có hình chuyển động.")
            for name in scenes:
                check_name(name)
            if self.active(slug) or self.runner.busy(slug, conv_id):
                raise ValueError("Dự án đang bận.")
            if consent:
                ticket = consent.pop("ticket", None)
                if consent["calls"]:
                    issued = self.tickets.get(slug)
                    if (not issued or issued[:2] != (ticket, consent["digest"])
                            or issued[3 if hooks else 2] != consent["calls"]):
                        raise ValueError("Kế hoạch đã thay đổi. Hãy kiểm tra lại chi phí.")
                    del self.tickets[slug]
            if conv_id:
                self.runner.bind(conv_id, slug)
            jid = uuid4().hex
            job = self.jobs[jid] = dict(job_id=jid, slug=slug, preview=preview, scenes=list(scenes),
                                        conv_id=conv_id, step=0, total=6, reason="", hooks=hooks,
                                        scene_total=len(scenes) or len(read_object(path).get("scenes", [])))
            self.queue.put((jid, consent or confirmed_paid))
            return self._update(job, state="queued")

    def retry(self, job_id):
        job = self.get(job_id)
        if job["state"] not in ("failed", "interrupted", "cancelled"):
            raise ValueError("Không thể chạy lại việc này.")
        return self.submit(job["slug"], preview=job["preview"], scenes=job["scenes"], conv_id=job["conv_id"],
                           hooks=job.get("hooks", False))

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
        env["PYTHONPATH"] = str(CODE)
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
                                self._update(job, step=int(match[1]), stage=clean(line.strip()), reason="")
                    elif job and (retry := re.match(r"^\s*tts retry (\d+)/(\d+):", line)):
                        with self.lock:
                            if job["state"] == "running":
                                self._update(job, reason="Dịch vụ giọng Edge chưa trả lời, "
                                             f"đang thử lại lần {retry[1]} trên {retry[2]}.")
                    elif job and job["step"] == 5 and re.match(r"^  [\w.-]+: (cached|\d+ frames in)", line):
                        with self.lock:
                            if job["state"] == "running":
                                self._update(job, scene_step=job.get("scene_step", 0) + 1)
            code = tree.child.wait()
        finally:
            with self.lock:
                if self.trees.pop(jid, None):
                    tree.close()
        output = "".join(lines)
        if code and check:
            raise ValueError(clean(output[-2000:]) or "Lỗi khi chạy vidgen.")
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
        _, raw = self._command(["-c", PREFLIGHT, "plan", str(path), "--json"], job)
        plan = json.loads(raw)
        if (plan["slug"] != slug or not isinstance(plan["actions"], list)
                or any(type(a[k]) is not bool for a in plan["actions"] for k in ("paid", "cached"))):
            raise ValueError("Kế hoạch không hợp lệ.")
        return path, digest, plan

    def check(self, slug):
        # A browser can leave while the CLI is still writing the report. Reuse that
        # invocation on return, without holding the chat lock during the wait.
        key = slug.casefold()
        with self.lock:
            pending = self.checks.get(key)
            if pending is None:
                free = self.free_gib()
                if free < 8:
                    return {"waiting_ram": round(free, 2)}
                self.checks[key] = future = Future()
        if pending is not None:
            return deepcopy(pending.result())
        try:
            result = self._check(slug)
            future.set_result(result)
            return deepcopy(result)
        except Exception as exc:
            future.set_exception(exc)
            raise
        finally:
            with self.lock:
                del self.checks[key]

    def _check(self, slug):
        path, digest, plan = self._plan(slug)
        code, output = self._command(["-c", PREFLIGHT, "qa", str(path), "--widths", "320,360,736"], check=False)
        return dict(plan=plan, digest=digest, undrawn=undrawn(path),
                    qa=dict(ok=code == 0, unreadable=code not in (0, 1), output=clean(output[-8000:])))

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
                        log = clean(str(exc))
                        self._update(job, state="failed", reason=failure_message(job["step"], log), log=log)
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
        self._tell(job, f"Dựng {job['slug']} không thành công. {job['reason']}\n{job['log']}\n{advice}")

    def _build(self, job, consent):
        slug, jid, cid = job["slug"], job["job_id"], job["conv_id"]
        while True:
            with self.lock:
                if job["state"] != "queued":
                    return
                if self.free_gib() >= 8:
                    self._update(job, state="running", reason="", started_at=time())
                    break
                if not job["reason"]:
                    self._update(job, reason="Chờ đủ 8 GB RAM trống.")
            sleep(1)
        path, digest, plan = self._plan(slug, job)
        paid = calls(plan, read_object(path) if job.get("hooks") else {})
        with self.lock:
            if job["state"] != "running":
                return
            if undrawn(path):
                raise ValueError("Chưa có hình chuyển động.")
            if isinstance(consent, dict) and consent != dict(digest=digest, calls=paid):
                raise ValueError("Kế hoạch đã thay đổi. Hãy kiểm tra lại chi phí.")
            if paid and consent != (digest, paid) and not isinstance(consent, dict):
                if not cid:
                    raise ValueError("Cần duyệt chi phí cho lần dựng này.")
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
            args = ["-c", BUILD, stage, digest, "hooks" if job.get("hooks") else "build", str(path)]
            if job["preview"]:
                args.append("--preview")
            if job["scenes"]:
                args.extend(["--scene", ",".join(job["scenes"])])
            self._command(args, job)
            with self.lock:
                if job["state"] != "running":
                    return
                if job.get("hooks"):
                    publish_hooks(self.projects, slug, sid, Path(stage))
                artifact = self.projects.publish(slug, jid, sid, Path(stage))
                self._event(job, "artifact", artifact)
                self._update(job, state="done", artifact=artifact, finished_at=time(), reason="")
                self._tell(job, f"Đã dựng {slug}. Hãy xem lại chuỗi khung hình của "
                                f"work/{slug}/versions/{jid}/ và báo kết quả. Không tự dựng lại.")
