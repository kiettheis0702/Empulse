"""Exercise the generated comparison page in one real Chromium browser."""
from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / "output/final/empire-buoyancy-continuous"
REVIEW = ROOT / "work/empire-buoyancy-continuous/player-review"


def main():
    REVIEW.mkdir(parents=True, exist_ok=True)
    probes = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        try:
            context = browser.new_context(viewport={"width": 1280, "height": 720})
            page = context.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            url = (DEST / "index.html").as_uri()
            page.goto(url)
            page.wait_for_function("[...document.querySelectorAll('.pair video')].every(v=>v.readyState>=1)")
            page.locator("#play").focus()
            page.keyboard.press("Space")
            page.wait_for_function("document.getElementById('new').currentTime>.5 && !document.getElementById('old').paused")
            drift = page.evaluate("Math.abs(document.getElementById('new').currentTime-document.getElementById('old').currentTime)")
            assert drift < .18, drift
            assert page.locator("#old").evaluate("v=>v.muted")
            assert not page.locator("#new").evaluate("v=>v.muted")
            probes.append({"name": "keyboard play, one audio, synchronized playback", "passed": True, "drift_seconds": drift})
            page.keyboard.press("Space")
            assert page.evaluate("[...document.querySelectorAll('.pair video')].every(v=>v.paused)")
            page.locator("#seek").evaluate("el=>{el.value=30;el.dispatchEvent(new Event('input',{bubbles:true}))}")
            try:
                page.wait_for_function("[...document.querySelectorAll('.pair video')].every(v=>!v.seeking&&Math.abs(v.currentTime-30)<.04)", timeout=15000)
            except Exception:
                print(page.locator('.pair video').evaluate_all("vs=>vs.map(v=>({id:v.id,time:v.currentTime,seeking:v.seeking,ready:v.readyState,error:v.error,seekable:[...Array(v.seekable.length)].map((_,i)=>[v.seekable.start(i),v.seekable.end(i)])}))"))
                raise
            page.screenshot(path=str(REVIEW / "desktop-30s.png"), full_page=True)
            probes.append({"name": "pause and seek both videos", "passed": True})
            page.set_viewport_size({"width": 390, "height": 844})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), "mobile horizontal overflow"
            page.screenshot(path=str(REVIEW / "mobile-30s.png"), full_page=True)
            page.locator("#restart").focus()
            page.keyboard.press("Enter")
            page.wait_for_function("[...document.querySelectorAll('.pair video')].every(v=>v.currentTime<.04)")
            probes.append({"name": "mobile width and keyboard restart", "passed": True})
            page.reload()
            page.locator("#play").click()
            page.wait_for_function("document.getElementById('new').currentTime>.5")
            page.locator("#play").click()
            assert not errors, errors
            probes.append({"name": "reload and replay without JavaScript errors", "passed": True})
            context.close()
            broken = browser.new_context(viewport={"width": 390, "height": 844})
            page = broken.new_page()
            page.goto(url)
            page.wait_for_function("document.getElementById('new').readyState>=1")
            page.locator('#new').evaluate("v=>{v.src='intentional-missing-video.mp4';v.load()}")
            page.wait_for_function("document.getElementById('status').textContent.includes('Thiếu hoặc không đọc')")
            assert page.locator("#old").evaluate("v=>v.paused")
            probes.append({"name": "missing new video reports a visible error and pauses", "passed": True})
            broken.close()
        finally:
            browser.close()
    (REVIEW / "probes.json").write_text(json.dumps(probes, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(probes, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
