"""Check the packaged files in a fresh Chromium session, including actual playback."""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from vidgen.remotion import browser_path


def main() -> None:
    folder = ROOT / "output/final/empire-remotion"
    evidence = ROOT / "work/empire-remotion-player"
    evidence.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=browser_path(), headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto((folder / "index.html").as_uri())
        page.wait_for_function("Array.from(document.querySelectorAll('video')).every(v => v.readyState >= 1)")
        metadata = page.locator("video").evaluate_all(
            "(vs) => vs.map(v => ({duration:v.duration, width:v.videoWidth, height:v.videoHeight, error:v.error}))")
        assert len(metadata) == 3 and all(v["width"] == 1080 and v["height"] == 1920 and not v["error"] for v in metadata)
        for i in range(3):
            video = page.locator("video").nth(i)
            video.focus()
            page.keyboard.press("Space")
            page.wait_for_function("(i) => document.querySelectorAll('video')[i].currentTime > .6", arg=i)
            assert page.locator("video").evaluate_all("(vs) => vs.filter(v => !v.paused).length") == 1
        page.screenshot(path=str(evidence / "desktop.png"), full_page=True)
        page.locator("video").nth(2).evaluate("(v) => v.pause()")
        page.set_viewport_size({"width": 390, "height": 844})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=str(evidence / "mobile.png"), full_page=True)
        page.reload()
        page.wait_for_function("Array.from(document.querySelectorAll('video')).every(v => v.readyState >= 1)")
        assert page.locator("video").evaluate_all("(vs) => vs.every(v => v.paused && !v.error)")
        browser.close()
    assert not errors, errors
    report = {"metadata": metadata, "keyboard_playback": "3/3", "exclusive_audio": True,
              "desktop": "1280x720", "mobile": "390x844; no horizontal overflow", "reload": "passed",
              "page_errors": errors}
    (evidence / "result.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps(report))


if __name__ == "__main__":
    main()
