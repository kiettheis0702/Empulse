"""Line protocol. Reserve stdout before importing any video libraries."""
import argparse
from collections import deque
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import sys
from threading import Lock
import traceback

from . import Conflict, JobError


def serve(repo, methods, emit):
    queues = {}
    lock = Lock()

    def drain(key):
        while True:
            with lock:
                if not queues[key]:
                    del queues[key]
                    return
                request = queues[key].popleft()
            rid = request.get("id")
            try:
                fn = methods.get(request.get("method"))
                if not fn:
                    raise FileNotFoundError("Không tìm thấy lệnh.")
                emit(id=rid, result=fn(repo, **request.get("params", {})))
            except Exception as exc:
                if isinstance(exc, (FileNotFoundError, KeyError)):
                    kind, message = "not_found", "Không tìm thấy dữ liệu."
                elif isinstance(exc, Conflict):
                    kind, message = "conflict", str(exc) or "Dữ liệu đã thay đổi."
                elif isinstance(exc, (TypeError, ValueError)):
                    kind, message = "invalid", str(exc) if isinstance(exc, ValueError) else "Sai tham số."
                else:
                    traceback.print_exc()
                    kind, message = "failed", "Không thực hiện được lệnh."
                emit(id=rid, error=dict(kind=kind, message=message))

    with ThreadPoolExecutor(max_workers=4) as pool:
        for line in sys.stdin:
            try:
                request = json.loads(line)
                params = request.get("params", {})
                key = next((str(params[k]) for k in ("session", "session_id", "slug", "id", "owner")
                            if k in params), object())
                if not isinstance(params, dict):
                    raise ValueError
            except (ValueError, TypeError, AttributeError):
                emit(id=None, error=dict(kind="invalid", message="Sai dữ liệu."))
                continue
            with lock:
                if key not in queues:
                    queues[key] = deque()
                    pool.submit(drain, key)
                queues[key].append(request)


def main():
    output = os.fdopen(os.dup(1), "w", encoding="utf-8")
    os.dup2(2, 1)
    sys.stdout = sys.stderr
    write_lock = Lock()

    def emit(**row):
        with write_lock:
            print(json.dumps(row, ensure_ascii=False, allow_nan=False), file=output, flush=True)

    parser = argparse.ArgumentParser()
    sub = parser.add_subparsers(required=True, dest="mode")
    for mode in ("serve", "job"):
        command = sub.add_parser(mode)
        command.add_argument("--repo", type=Path, required=True)
        if mode == "job":
            command.add_argument("kind")
            command.add_argument("params", type=Path)
    args = parser.parse_args()
    from . import create, edit, shelf, shorts
    from .fetch import fetch
    modules = (create, edit, shelf, shorts)
    repo = args.repo.resolve()
    if args.mode == "serve":
        serve(repo, {k: v for m in modules for k, v in m.METHODS.items()}, emit)
    else:
        jobs = {"fetch": fetch, **{k: v for m in modules for k, v in m.JOBS.items()}}

        def report(stage, step=0, total=0, progress=None):
            emit(stage=stage, step=step, total=total, progress=progress)

        params = json.loads(args.params.read_text(encoding="utf-8"))
        try:
            emit(result=jobs[args.kind](repo, report, **params))
        except JobError as error:
            emit(reason=str(error))
            raise  # Keep the traceback on stderr for the diagnostic log.


if __name__ == "__main__":
    main()
