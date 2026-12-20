"""One GPU across threads and processes. Only the OS lock controls ownership."""
from __future__ import annotations

import errno
import json
import os
import threading
import time
from contextlib import ExitStack, contextmanager, suppress
from datetime import datetime, timezone

import psutil
from filelock import FileLock, Timeout

from . import state_dir
from .errors import check_cancelled

_local = threading.RLock()
_depth = 0
_handle = None


def _after_fork():
    global _local, _depth, _handle
    _local = threading.RLock()
    _depth = 0
    if _handle is not None:
        _handle.close()
        _handle = None


if hasattr(os, "register_at_fork"):
    os.register_at_fork(after_in_child=_after_fork)


def current_holder() -> dict | None:
    try:
        data = json.loads((state_dir() / "gpu.holder.json").read_text(encoding="utf-8"))
        pid = data["pid"]
        if (type(pid) is int and pid > 0 and psutil.pid_exists(pid)
                and isinstance(data["label"], str) and isinstance(data["since"], str)):
            return {key: data[key] for key in ("pid", "label", "since")}
    except (OSError, ValueError, TypeError, KeyError, OverflowError):
        pass
    return None


def _try_lock(file) -> bool:
    try:
        if os.name == "nt":
            import msvcrt
            file.seek(0)
            msvcrt.locking(file.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(file, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return True
    except OSError as exc:
        if exc.errno not in (errno.EACCES, errno.EAGAIN, errno.EDEADLK):
            raise
        return False


@contextmanager
def gpu_lock(label: str, *, wait=True, on_wait=None, cancel_check=None):
    """Reentrant on the owning thread. on_wait receives a log line per holder change."""
    global _depth, _handle
    last_message = None

    def pause():
        nonlocal last_message
        if not wait:
            raise BlockingIOError("GPU đang bận.")
        check_cancelled(cancel_check)
        if on_wait:
            owner = current_holder() or {}
            message = "Đang chờ GPU"
            if owner:
                message += f" (đang dùng bởi {owner['label']}, pid {owner['pid']})"
            if message != last_message:
                on_wait(message)
                last_message = message
        time.sleep(0.15)

    check_cancelled(cancel_check)
    while not _local.acquire(blocking=False):
        pause()
    try:
        if _depth:
            _depth += 1
            try:
                yield
            finally:
                _depth -= 1
            return

        folder = state_dir()
        folder.mkdir(parents=True, exist_ok=True)
        holder = folder / "gpu.holder.json"
        with ExitStack() as stack:
            _handle = stack.enter_context((folder / "gpu.lock").open("a+b"))
            while not _try_lock(_handle):
                pause()
            # Older CLI/API versions and tools/engine_spike.py only know this lock.
            legacy = FileLock(str(folder.parent / "temp" / "synthesis.lock"))
            while True:
                try:
                    stack.enter_context(legacy.acquire(timeout=0))
                    break
                except Timeout:
                    pause()
            check_cancelled(cancel_check)
            # The metadata is advisory. A reader can briefly have the file open on Windows.
            data = dict(pid=os.getpid(), label=label, since=datetime.now(timezone.utc).isoformat())
            holder.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            _depth = 1
            try:
                yield
            finally:
                _depth = 0
                try:
                    holder.unlink(missing_ok=True)
                except PermissionError:
                    # A concurrent reader may block unlink on Windows. Invalidate the PID.
                    with suppress(OSError):
                        holder.write_text("{}", encoding="utf-8")
                # Closing the descriptor releases the OS lock, including on process exit.
    finally:
        if not _depth:
            _handle = None
        _local.release()
