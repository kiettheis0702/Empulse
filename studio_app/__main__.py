import argparse
from pathlib import Path
import socket
import sys
import time
import webbrowser

from filelock import FileLock, Timeout
import uvicorn

from voice_studio.runtime import state_dir

HOST = "127.0.0.1"


def announce(port, no_browser):
    url = f"http://{HOST}:{port}/studio/"
    print(f"Studio đang chạy tại {url}", flush=True)
    if not no_browser:
        webbrowser.open(url)


def serve(args, port_file):
    with socket.socket() as sock:
        try:
            sock.bind((HOST, args.port))
        except OSError as exc:
            print(f"Không mở được cổng {args.port}. Hãy đổi cổng bằng --port. ({exc})", file=sys.stderr)
            return 1
        port = sock.getsockname()[1]
        from .app import app, chat
        if args.repo:
            chat.REPO = args.repo.resolve(strict=True)

        class StudioServer(uvicorn.Server):
            async def startup(self, sockets=None):
                await super().startup(sockets)
                if self.started:
                    app.state.chat_runner.url = f"http://{HOST}:{port}"
                    pending = port_file.with_suffix(".tmp")
                    pending.write_text(str(port), encoding="ascii")
                    pending.replace(port_file)
                    announce(port, args.no_browser)

        # An open tab keeps its chat stream and videos connected: do not wait for it to close.
        config = uvicorn.Config(app, host=HOST, port=port, workers=1, proxy_headers=False,
                                timeout_graceful_shutdown=2)
        server = StudioServer(config)
        server.run(sockets=[sock])
        return 0 if server.started else 1


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8010)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--repo", type=Path, help="Thư mục gen-video cần làm việc, khi chạy mã từ bản sao khác")
    args = parser.parse_args(argv)
    if not 0 <= args.port <= 65535:
        parser.error("Cổng phải nằm trong khoảng 0 đến 65535.")
    root = state_dir() / "studio"
    root.mkdir(parents=True, exist_ok=True)
    lock = FileLock(root / "app.lock")
    port_file = root / "app.port"
    # Only the lock owner may run the lifespan that recovers interrupted turns.
    deadline = time.monotonic() + 60
    while True:
        try:
            lock.acquire(timeout=0)
            break
        except Timeout:
            try:
                port = int(port_file.read_text(encoding="ascii"))
            except (OSError, ValueError):
                if time.monotonic() >= deadline:
                    print("Studio chưa khởi động xong. Hãy thử mở lại sau.", file=sys.stderr)
                    return 1
                time.sleep(0.1)
            else:
                announce(port, args.no_browser)
                return 0
    try:
        port_file.unlink(missing_ok=True)
        return serve(args, port_file)
    finally:
        try:
            port_file.unlink(missing_ok=True)
        finally:
            lock.release()


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        if not stream.isatty():
            stream.reconfigure(encoding="utf-8")
    raise SystemExit(main())
