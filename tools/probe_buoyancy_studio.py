"""One Studio instance and browser; verify the real cached speech preview."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import time
import urllib.request
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
REVIEW = ROOT / "work/empire-buoyancy-continuous/studio-review"


def main():
    REVIEW.mkdir(parents=True, exist_ok=True)
    package = ROOT / "remotion/node_modules/@remotion/cli"
    data = json.loads((package / "package.json").read_text())
    executable = package / data["bin"]["remotion"]
    args = [shutil.which("node"), str(executable), "studio", "src/index.ts", "--no-open", "--port=3918",
            "--props", str(ROOT / "work/empire-buoyancy-continuous/remotion/props.json"),
            "--public-dir", str(ROOT / "work/empire-buoyancy-continuous/remotion/public")]
    with (REVIEW / "studio.log").open("w", encoding="utf-8") as log:
        proc = subprocess.Popen(args, cwd=ROOT / "remotion", env={**os.environ, "GOMAXPROCS": "1"}, stdout=log, stderr=log)
        try:
            url = "http://localhost:3918"
            deadline = time.monotonic() + 60
            while True:
                if proc.poll() is not None:
                    raise RuntimeError((REVIEW / "studio.log").read_text(encoding="utf-8"))
                try:
                    with urllib.request.urlopen(url, timeout=1) as response:
                        if response.status == 200:
                            break
                except OSError:
                    if time.monotonic() > deadline:
                        raise RuntimeError("Studio did not start")
                    time.sleep(.3)
            with sync_playwright() as p:
                browser = p.chromium.launch(channel="chrome", headless=True)
                try:
                    page = browser.new_page(viewport={"width": 1440, "height": 1000})
                    errors = []
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    page.goto(url + "/EmpireVideo", wait_until="domcontentloaded")
                    page.wait_for_selector('text=EmpireVideo', timeout=60000)
                    print(page.locator('button').evaluate_all("els=>els.map(e=>({title:e.title,aria:e.getAttribute('aria-label'),text:e.innerText})).slice(0,70)"), flush=True)
                    page.screenshot(path=str(REVIEW / "studio-before.png"))
                    # Studio's timeline owns this keyboard shortcut, after the composition loads.
                    page.keyboard.press("Space")
                    deadline = time.monotonic() + 20
                    active = []
                    while time.monotonic() < deadline:
                        active = []
                        for frame in page.frames:
                            active += frame.locator('audio').evaluate_all("els=>els.filter(a=>!a.paused&&a.currentTime>.15&&a.readyState>=2).map(a=>({time:a.currentTime,muted:a.muted,volume:a.volume,src:a.currentSrc}))")
                        if active:
                            break
                        time.sleep(.2)
                    page.screenshot(path=str(REVIEW / "studio-playing.png"))
                    assert active, "No speech audio advanced after Play in Studio"
                    assert all(not a["muted"] and a["volume"] > 0 for a in active), active
                    page.keyboard.press("Space")
                    assert not errors, errors
                    report = {"real_studio": True, "speech_playing": active, "page_errors": errors,
                              "note": "Speech before Python mastering; final MP4 retains the original mixed soundtrack."}
                    (REVIEW / "result.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
                    print(json.dumps(report, ensure_ascii=False, indent=2), flush=True)
                finally:
                    browser.close()
        finally:
            # Close only this owned preview server after its test is over.
            proc.terminate()
            proc.wait(timeout=10)


if __name__ == "__main__":
    main()
