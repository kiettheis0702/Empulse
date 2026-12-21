"""CLI entrypoint: `.venv\\Scripts\\python -m studio_hub [--port 8888]`."""
from __future__ import annotations

import argparse
import sys

from .server import run_hub_server


def main(argv: list[str] | None = None) -> int:
    for st in (sys.stdout, sys.stderr):
        try:
            st.reconfigure(encoding="utf-8", errors="replace")
        except Exception:  # noqa: BLE001
            pass

    parser = argparse.ArgumentParser(
        prog="studio_hub",
        description="Unified Web Studio & Capability Showcase cho cả 3 phân hệ: Gen Video (vidgen) + Voice Studio + Edit Studio",
    )
    parser.add_argument("--host", default="127.0.0.1", help="Host lắng nghe (mặc định 127.0.0.1)")
    parser.add_argument("--port", type=int, default=8888, help="Cổng HTTP (mặc định 8888)")
    parser.add_argument("--no-browser", action="store_true", help="Không tự mở trình duyệt")
    args = parser.parse_args(argv)
    run_hub_server(host=args.host, port=args.port, open_browser=not args.no_browser)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
