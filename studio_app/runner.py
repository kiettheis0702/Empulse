"""Serialize turns within each conversation while keeping CLI I/O off the ASGI loop."""
from collections.abc import Callable
from dataclasses import dataclass, field
import json
import logging
from pathlib import Path
from queue import Queue
import threading

from voice_studio.runtime import state_dir

from .engines.base import Decide, Engine, EngineSession, SessionSpec, UserTurn
from .engines.claude import IMAGES
from .events import Event
from .policy import judge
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
    def __init__(self, store: Store, repo: Path, engine: Engine, *, idle_seconds=900, stop_timeout=5,
                 decide_for: Callable[[SessionSpec, set[str]], Decide] = decide_for_session):
        self.store = store
        self.repo = repo
        self.engine = engine
        self.idle_seconds = idle_seconds
        self.stop_timeout = stop_timeout
        self.decide_for = decide_for
        self.lock = threading.RLock()
        self.chats = {}
        self.closed = False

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
        for name in message.get("attachments", ()):
            path = attachment(cid, name)
            # Keep large files on disk instead of encoding gigabytes into one JSON line.
            if path.suffix in IMAGES and path.stat().st_size <= 5 * 1024**2 and len(images) < 4:
                images.append(path)
            else:
                files.append(path)
        return UserTurn(text, tuple(images), tuple(files))

    def _open(self, cid, chat):
        row = self.store.get(cid)
        settings = (row["model"], row["effort"], row["mode"])
        if chat.session and settings != chat.settings:
            self._disconnect(chat)
        if not chat.session:
            spec = SessionSpec(cid, self.repo, *settings, row["native_id"], PROMPT, None, None)
            chat.settings = settings
            chat.remembered = self.store.remembered(cid)
            chat.session = self.engine.open(spec, chat.events.put, self.decide_for(spec, chat.remembered))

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
            try:
                turn = self._turn(cid, message)
                with self.lock:
                    if self.closed:
                        return
                    if chat.stopping:
                        self.store.finish(cid, tid, Event("turn_end", {"status": "stopped"}))
                        continue
                    self._open(cid, chat)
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
                error = str(exc) if isinstance(exc, FileNotFoundError) else "Không thể chạy Claude. Hãy thử gửi lại."
                event = Event("turn_end", {"status": "failed", "error": error, "retryable": True})
            with self.lock:
                if self.closed:
                    return
                if chat.stop_timer:
                    chat.stop_timer.cancel()
                    chat.stop_timer = None
                if event.data["status"] == "failed":
                    self._disconnect(chat)
                    if event.data.get("session_lost"):
                        self.store.update(cid, native_id=None)
                self.store.finish(cid, tid, event)

    def stop(self, cid):
        with self.lock:
            chat = self.chats.get(cid)
            if not chat or chat.stopping or self.store.get(cid)["status"] != "running":
                return False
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
            if chat and chat.worker:
                return False
            if chat:
                self._disconnect(chat)
                del self.chats[cid]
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
        for chat in chats:
            if chat.worker:
                chat.worker.join()
            self._disconnect(chat)
        self.store.interrupt_pending()
