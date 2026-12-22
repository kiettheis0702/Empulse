import argparse
from pathlib import Path
import threading
import webbrowser

import uvicorn


def main(argv=None):
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8010)
    parser.add_argument("--no-browser", action="store_true")
    parser.add_argument("--repo", type=Path, help="Thư mục gen-video cần làm việc, khi chạy mã từ bản sao khác")
    args = parser.parse_args(argv)
    from .app import app, chat
    if args.repo:
        chat.REPO = args.repo.resolve(strict=True)
    if not args.no_browser:
        threading.Timer(1, webbrowser.open, args=(f"http://127.0.0.1:{args.port}/studio/",)).start()
    uvicorn.run(app, host="127.0.0.1", port=args.port, proxy_headers=False)


if __name__ == "__main__":
    main()
