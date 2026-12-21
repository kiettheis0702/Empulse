"""Integration: compose the kitchen-sink creative scene and check the runtime helpers work in Chrome."""
from pathlib import Path

import pytest

from vidgen import ffmpeg
from vidgen.build import prepare
from vidgen.render import launch_browser

pytestmark = pytest.mark.integration
FIXTURE = Path(__file__).parent / "fixtures" / "kitchen" / "project.json"


@pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")
def test_kitchen_sink_helpers(tmp_path):
    from playwright.sync_api import sync_playwright

    prep = prepare(FIXTURE, log=lambda *_: None)
    html = prep.scene_htmls["k1"]
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_context(viewport={"width": 1080, "height": 1920}).new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(html.as_uri())
        page.wait_for_function("window.__vgReady === true", timeout=60000)
        page.evaluate("t => window.__seek(t)", 2.5)
        checks = page.evaluate("window.__checks()")
        page.screenshot(path=str(tmp_path / "kitchen.png"))
        browser.close()
    assert errors == []
    assert checks["icons"] >= 6              # three real icons + fallback circle
    assert checks["drawEnd"] > 2.0
    assert checks["countries"] > 150 and checks["hl"] == 2
    assert checks["chartPaths"] >= 2          # line + area
    assert 0 <= checks["amp"] <= 1
    assert "tỷ" in checks["num"]
    assert checks["sub"] is True
