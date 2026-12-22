"""Serialize turns within each conversation while keeping CLI I/O off the ASGI loop."""
from collections.abc import Callable
from dataclasses import dataclass, field
import json
import logging
from pathlib import Path
from queue import Queue
import secrets
import threading

from voice_studio.runtime import state_dir

from .engines.base import Decide, Engine, EngineSession, SessionSpec, UserTurn
from .engines.claude import DISCUSS, IMAGES
from .events import Event
from .policy import Verdict, action_projects, judge, only_lists
from .projects import Projects, check_name
from .render_lane import RenderLane
from .store import Store

LOG = logging.getLogger(__name__)
PROMPT = Path(__file__).with_name("prompts").joinpath("studio.md").read_text(encoding="utf-8")


def decide_for_session(spec: SessionSpec, remembered: set[str]) -> Decide:
    voice_root = state_dir().parent
    return lambda action: judge(action, mode=spec.mode, repo=spec.cwd, voice_root=voice_root,
                                remembered=frozenset(remembered))


@dataclass
class _Chat:
    session: EngineSession | None = None
    settings: tuple = ()
    events: Queue = field(default_factory=Queue)
    remembered: set[str] = field(default_factory=set)
    worker: threading.Thread | None = None
    timer: threading.Timer | None = None
    stop_timer: threading.Timer | None = None
    stopping: bool = False


class Runner:
    def __init__(self, store: Store, repo: Path, engine: Engine, *others: Engine, idle_seconds=900, stop_timeout=5,
                 decide_for: Callable[[SessionSpec, set[str]], Decide] = decide_for_session):
        self.store = store
        self.repo = repo
        self.engines = {e.id: e for e in (engine, *others)}
        self.idle_seconds = idle_seconds
        self.stop_timeout = stop_timeout
        self.decide_for = decide_for
        self.lock = threading.RLock()
        self.chats = {}
        self.closed = False
        self.url = "http://127.0.0.1:8010"
        self.tokens = {}
        self.read_only = {}
        self.projects = Projects(repo, store)
        self.lane = RenderLane(self)

    def busy(self, slug, cid=None):
        return any(c["id"] != cid and c["status"] == "running"
                   and (c["project_slug"] or "").casefold() == slug.casefold()
                   for c in self.store.conversations())

    def bind(self, cid, slug):
        check_name(slug)
        with self.store.lock:
            current = self.store.get(cid)["project_slug"]
            if current and current != slug:
                raise ValueError("Hãy mở hội thoại mới cho dự án khác.")
            if not current:
                if self.busy(slug, cid) or self.lane.active(slug):
                    raise ValueError("Dự án đang bận, chỉ được đọc.")
                rows = self.store.query("SELECT turn_id FROM turns WHERE conv_id=? AND status='running'", cid)
                if rows and self.projects.path("projects", slug, "project.json").is_file():
                    self.projects.snapshot(slug, rows[0]["turn_id"])
                self.store.update(cid, project_slug=slug)
            self.read_only.pop(cid, None)

    def open_project(self, cid, slug):
        with self.lock:
            data = self.projects.detail(slug)
            busy = self.busy(slug, cid) or bool(self.lane.active(slug))
            if cid and busy:
                self.read_only[cid] = slug
            elif cid:
                self.bind(cid, slug)
            return dict(data, read_only=busy, reason="Dự án đang bận, chỉ được đọc." if busy else "")

    def _decide(self, cid, decide, action):
        verdict = decide(action)
        if (verdict.decision == "deny" or action.kind not in ("write", "command", "delete")
                or only_lists(action)):
            return verdict
        # Called under the engine's lock. Never take the runner lock here.
        with self.store.lock:
            blocked = self.read_only.get(cid)
            if blocked and (self.busy(blocked, cid) or self.lane.active(blocked)):
                return Verdict("deny", "Dự án đang bận, chỉ được đọc.", "high")
            try:
                for target in action_projects(self.repo, action):
                    self.bind(cid, target)
            except ValueError as exc:
                return Verdict("deny", str(exc), "high")
            slug = self.store.get(cid)["project_slug"]
            if slug and (self.busy(slug, cid) or self.lane.active(slug)):
                return Verdict("deny", "Dự án đang bận, chỉ được đọc.", "high")
        return verdict

    def submit(self, cid, message):
        with self.lock:
            if self.closed:
                raise RuntimeError("Studio đang tắt.")
            tid, fresh = self.store.enqueue(cid, message)
            if fresh:
                chat = self.chats.setdefault(cid, _Chat())
                if chat.timer:
                    chat.timer.cancel()
                    chat.timer = None
                if not chat.worker:
                    chat.worker = threading.Thread(target=self._run, args=(cid, chat), daemon=True)
                    chat.worker.start()
            return tid, fresh

    def _turn(self, cid, message):
        from .routers.chat import attachment

        text = message["text"]
        if message.get("context"):
            text += "\nNgữ cảnh: " + json.dumps(message["context"], ensure_ascii=False)
        files, images = [], []
        context = message.get("context") or {}
        if frame_id := context.get("frame_id"):
            slug = context["slug"]
            frame = self.projects.media(slug, frame_id)
            if frame.parent != self.projects.path("work", slug, "frames") or frame.suffix != ".jpg":
                raise KeyError(frame_id)
            images.append(frame)
        for name in message.get("attachments", ()):
            path = attachment(cid, name)
            # Keep large files on disk instead of encoding gigabytes into one JSON line.
            if path.suffix in IMAGES and path.stat().st_size <= 5 * 1024**2 and len(images) < 4:
                images.append(path)
            else:
                files.append(path)
        return UserTurn(text, tuple(images), tuple(files))

    def configure(self, cid, fields):
        with self.lock:
            chat = self.chats.get(cid)
            row = self.store.get(cid)
            if fields.keys() - {"title"} and (chat and chat.worker or self.lane.active(cid=cid)):
                raise RuntimeError("Chờ lượt hiện tại kết thúc rồi đổi thiết lập.")
            if row["engine"] != fields.get("engine", row["engine"]):
                if chat:
                    self._disconnect(chat)
                self.tokens.pop(cid, None)
            return self.store.update(cid, **fields)

    def _open(self, cid, chat):
        row = self.store.get(cid)
        engine = self.engines[row["engine"]]
        settings = (engine.id, row["model"], row["effort"], row["mode"])
        if chat.session and settings != chat.settings:
            self._disconnect(chat)
        if not chat.session:
            token = self.tokens.setdefault(cid, secrets.token_urlsafe(32))
            prompt = PROMPT.format(files=engine.files, question=engine.question)
            if row["mode"] == "plan" and engine.id != "claude":
                prompt += DISCUSS
            spec = SessionSpec(cid, self.repo, *settings[1:], row["native_id"], prompt, self.url + "/mcp", token)
            chat.settings = settings
            chat.remembered = self.store.remembered(cid)
            decide = self.decide_for(spec, chat.remembered)
            chat.session = engine.open(spec, chat.events.put, lambda a: self._decide(cid, decide, a))
            return not row["native_id"]

    def _run(self, cid, chat):
        while True:
            with self.lock:
                if self.closed:
                    return
                message = self.store.start_next(cid)
                if not message:
                    chat.worker = None
                    chat.timer = threading.Timer(self.idle_seconds, self._expire, args=(cid, chat))
                    chat.timer.start()
                    return
                tid = message["turn_id"]
                chat.stopping = False
                slug = self.store.get(cid)["project_slug"]
                # The user may keep talking during a build. _decide still refuses edits until it ends.
                if slug and self.busy(slug, cid):
                    self.store.finish(cid, tid, Event("turn_end", dict(status="failed", retryable=True,
                                      error="Dự án đang bận, chỉ được đọc.")))
                    continue
            try:
                if slug and self.projects.path("projects", slug, "project.json").is_file():
                    self.projects.snapshot(slug, tid)
                if context_slug := (message.get("context") or {}).get("slug"):
                    self.projects.project(context_slug)
                    self.bind(cid, context_slug)
                turn = self._turn(cid, message)
                with self.lock:
                    if self.closed:
                        return
                    if chat.stopping:
                        self.store.finish(cid, tid, Event("turn_end", {"status": "stopped"}))
                        continue
                    if self._open(cid, chat):
                        prefix = self.store.handoff(cid, tid)
                        turn = UserTurn(prefix + turn.text, turn.images, turn.files)
                    session = chat.session
                    session.send(turn)
                saved_id = self.store.get(cid)["native_id"]
                while True:
                    event = chat.events.get()
                    if event is None:  # shutdown
                        return
                    if isinstance(event, threading.Timer):
                        with self.lock:
                            # A normal result may already have advanced to the next turn.
                            if event is not chat.stop_timer:
                                continue
                            self._disconnect(chat)
                        event = Event("turn_end", {"status": "stopped"})
                        break
                    if session.native_id != saved_id and event.data.get("status") != "failed":
                        saved_id = session.native_id
                        self.store.update(cid, native_id=saved_id)
                    if event.type == "turn_end":
                        break
                    self.store.append(cid, tid, event)
                    if event.type == "answered" and event.data.get("always"):
                        chat.remembered.add(event.data["command"])
            except Exception as exc:
                LOG.exception("Studio turn failed")
                label = self.engines[self.store.get(cid)["engine"]].label
                error = f"Chưa cài {label}." if isinstance(exc, FileNotFoundError) else f"Không thể chạy {label}. Hãy gửi lại."
                event = Event("turn_end", {"status": "failed", "error": error, "retryable": True})
            with self.lock:
                if self.closed:
                    return
                if chat.stop_timer:
                    chat.stop_timer.cancel()
                    chat.stop_timer = None
                if event.data["status"] == "failed" or (chat.stopping and chat.settings[:1] != ("claude",)):
                    self._disconnect(chat)
                    if event.data.get("session_lost"):
                        self.store.update(cid, native_id=None)
                self.store.finish(cid, tid, event)

    def stop(self, cid):
        with self.lock:
            jobs = self.lane.active(cid=cid)
            for job in jobs:
                self.lane.cancel(job["job_id"])
            chat = self.chats.get(cid)
            if not chat or chat.stopping or self.store.get(cid)["status"] != "running":
                return bool(jobs)
            chat.stopping = True
            if chat.session:
                chat.session.interrupt()
                chat.stop_timer = threading.Timer(self.stop_timeout, self._force_stop, args=(chat,))
                chat.stop_timer.daemon = True
                chat.stop_timer.start()
            return True

    def _force_stop(self, chat):
        with self.lock:
            if chat.stop_timer is threading.current_thread() and not self.closed:
                chat.events.put(chat.stop_timer)

    def answer(self, cid, rid, body):
        with self.lock:
            if rid in self.lane.pending:
                return self.lane.answer(cid, rid, body)
            chat = self.chats.get(cid)
            if not chat or not chat.session or chat.stopping:
                raise KeyError(rid)
            chat.session.answer(rid, body)

    def _disconnect(self, chat):
        if chat.timer:
            chat.timer.cancel()
        if chat.session:
            chat.session.close()
            chat.session = None
        chat.events = Queue()

    def _expire(self, cid, chat):
        with self.lock:
            if self.chats.get(cid) is chat and chat.timer is threading.current_thread():
                self._disconnect(chat)
                del self.chats[cid]

    def delete(self, cid):
        with self.lock:
            chat = self.chats.get(cid)
            if (chat and chat.worker) or self.lane.active(cid=cid):
                return False
            if chat:
                self._disconnect(chat)
                del self.chats[cid]
            self.tokens.pop(cid, None)
            self.read_only.pop(cid, None)
            self.store.delete(cid)
            return True

    def close(self):
        with self.lock:
            self.closed = True
            chats = list(self.chats.values())
            self.chats.clear()
            for chat in chats:
                if chat.timer:
                    chat.timer.cancel()
                if chat.stop_timer:
                    chat.stop_timer.cancel()
                chat.events.put(None)
        self.lane.close()
        for chat in chats:
            if chat.worker:
                chat.worker.join()
            self._disconnect(chat)
        self.store.interrupt_pending()
