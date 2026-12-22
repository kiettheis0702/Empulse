"""Render the 10 s Kurzgesagt-style test for Video 5 (no voice).

  .venv\\Scripts\\python projects/mai-tld-kurz/render_test.py snap 0 1.2 3 4.6 6.6 9.5   # PNGs in work/mai-tld-kurz/snaps
  .venv\\Scripts\\python projects/mai-tld-kurz/render_test.py snap --zone 1.2 4.6 6.6 9.5 # same, with safe-zone overlay
  .venv\\Scripts\\python projects/mai-tld-kurz/render_test.py video                      # output/mai-tld-kurz-test10.mp4
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from vidgen.render import Renderer  # noqa: E402

HERE = Path(__file__).resolve().parent
import os
HTML = HERE / os.environ.get("PAGE", "hook.html")
WORK = ROOT / "work" / "mai-tld-kurz"
OUT = ROOT / "output" / os.environ.get("OUTNAME", "mai-tld-kurz-hook.mp4")
DURATION = float(os.environ.get("DUR", "17.6"))


def snap(times: list[float], zone: bool) -> None:
    with Renderer(1080, 1920, 30) as r:
        ctx = r._ensure_ctx()
        page = ctx.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(HTML.resolve().as_uri() + ("?zone" if zone else ""))
        page.wait_for_function("window.__vgReady === true", timeout=20000)
        if errors:
            raise SystemExit(f"JS errors: {errors}")
        for t in times:
            page.evaluate("t => window.__seek(t)", t)
            out = WORK / "snaps2" / f"{'zone-' if zone else ''}t{t:05.2f}.png"
            out.parent.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(out), type="png")
            print(out)
        page.close()


def video() -> None:
    with Renderer(1080, 1920, 30, log=print) as r:
        r.render_scene(HTML, OUT, DURATION, force=True)
    print(OUT)


if __name__ == "__main__":
    args = sys.argv[1:]
    if args and args[0] == "snap":
        zone = "--zone" in args
        snap([float(a) for a in args[1:] if a != "--zone"], zone)
    elif args and args[0] == "video":
        video()
    else:
        print(__doc__)
