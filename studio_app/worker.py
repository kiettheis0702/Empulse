"""The Studio server never loads the video stack in its own interpreter."""
from concurrent.futures import Future
import json
import os
from pathlib import Path
import re
import subprocess
from threading import Lock, Thread
from uuid import uuid4

from fastapi import HTTPException

from media_common.proc import ProcessTree
from media_common.video import STRIPPED_API_ENV_KEYS

CODE = Path(__file__).resolve().parents[1]
TIMEOUT = 60
UNAVAILABLE = "Chưa cài phần dựng video trên máy này."


def repo_python():
    if override := os.getenv("STUDIO_WORKER_PYTHON"):
        return Path(override)
    rel = ".venv/Scripts/python.exe" if os.name == "nt" else ".venv/bin/python"
    git = CODE / ".git"
    if not (CODE / rel).is_file() and git.is_file():
        directory = CODE / git.read_text(encoding="utf8").strip().removeprefix("gitdir: ")
        common = directory / "commondir"
        if common.is_file():
            return (directory / common.read_text().strip()).resolve().parent / rel
    return CODE / rel


def command(repo, *args):
    python = repo_python()
    if not python.is_file():
        raise HTTPException(503, UNAVAILABLE)
    return [str(python), "-B", "-X", "utf8", "-u", "-m", "studio_worker", *args, "--repo", str(repo)]


def launch(repo, *args):
    env = {k: v for k, v in os.environ.items()
           if k.upper() not in STRIPPED_API_ENV_KEYS and not k.upper().endswith(("_API_KEY", "_TOKEN", "_SECRET"))}
    return ProcessTree(command(repo, *args), cwd=CODE, env=env, text=True, encoding="utf8",
                       errors="replace", stdin=subprocess.PIPE if args[0] == "serve" else subprocess.DEVNULL,
                       stdout=subprocess.PIPE, stderr=None if args[0] == "serve" else subprocess.PIPE)


def clean(text):
    for name in STRIPPED_API_ENV_KEYS:
        if value := os.getenv(name):
            text = text.replace(value, "***")
    text = re.sub(r"(?i)(?:authorization\s*:\s*|bearer\s+|sk-|hf_)[^\r\n]*", "***", text)
    text = re.sub(r"(?i)(?:[a-z]:[\\/]|/(?:home|users|tmp|var|opt)/|https?://)[^\r\n]*", "…", text)
    return re.sub(r"(?i)(?:\b[\w-]*(?:key|token|secret)\s*[:=]\s*)\S+", "***", text)


class Worker:
    def __init__(self, repo):
        self.repo = repo
        self.tree = None
        self.lock = Lock()
        self.writer = Lock()
        self.pending = {}
        self.closed = False

    def _stop(self, tree):
        if tree is not self.tree or not tree:
            return
        self.tree = None
        tree.close()
        tree.child.stdin.close()
        for future in self.pending.values():
            future.set_exception(HTTPException(500, "Phần dựng video đã dừng."))
        self.pending.clear()

    def _read(self, tree):
        try:
            with tree.child.stdout as pipe:
                for line in pipe:
                    row = json.loads(line)
                    with self.lock:
                        if tree is not self.tree:
                            break
                        if future := self.pending.pop(row["id"], None):
                            future.set_result(row)
        finally:
            with self.lock:
                self._stop(tree)

    def call(self, method, **params):
        rid = uuid4().hex
        line = json.dumps(dict(id=rid, method=method, params=params)) + "\n"
        with self.lock:
            if self.closed:
                raise HTTPException(503, "Studio đang tắt.")
            if self.tree and self.tree.child.poll() is not None:
                self._stop(self.tree)
            if not self.tree:
                self.tree = launch(self.repo, "serve")
                Thread(target=self._read, args=(self.tree,), daemon=True).start()
            tree = self.tree
            future = self.pending[rid] = Future()
        try:
            with self.writer:
                tree.child.stdin.write(line)
                tree.child.stdin.flush()
        except (OSError, ValueError):
            with self.lock:
                self._stop(tree)
        try:
            row = future.result(timeout=TIMEOUT)
        except TimeoutError:
            with self.lock:
                self.pending.pop(rid, None)
            raise HTTPException(504, "Phần dựng video chưa trả lời sau 60 giây.") from None
        if error := row.get("error"):
            status = {"not_found": 404, "conflict": 409, "invalid": 422}.get(error["kind"], 500)
            raise HTTPException(status, clean(error["message"]))
        return row["result"]

    def close(self):
        with self.lock:
            self.closed = True
            self._stop(self.tree)
