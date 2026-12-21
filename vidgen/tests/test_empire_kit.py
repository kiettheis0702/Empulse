"""Empire kit (templates/empire/_kit) + format template: poster, stamp, per-project visual.js, failure signals."""
from pathlib import Path

import pytest

from vidgen.compose import compose_scene
from vidgen.render import launch_browser
from vidgen.spec import parse_project
from vidgen.timing import fallback_words, scene_timeline

VISUAL_OK = """EK.visual({
  build(K) { return { dot: K.s('circle', { cx: 540, cy: 900, r: 40, fill: K.C.gold }) }; },
  frame(K, s, T) { K.place(s.dot, K.mix(-100, 100, K.at(T, K.sceneStart('why'), K.sceneStart('why') + 1)), 0); window.__seenT = T; },
});"""


def _project(tmp_path: Path, visual: str | None) -> tuple:
    if visual is not None:
        (tmp_path / "visual.js").write_text(visual, encoding="utf-8")
    data = {"title": "Thử kit", "template": "empire/vi-sao", "brand": {"series": "VÌ SAO?", "episode": "#99"},
            "scenes": [
                {"id": "hook", "kind": "hook", "title": "Một câu hỏi\nthật ngắn?", "cover": "CÂU HỎI\nNGẮN?", "narration": "Đây là câu hỏi mở đầu. Bạn đoán xem."},
                {"id": "why", "kind": "predict", "title": "Bạn đoán?", "options": ["A. Có", "B. Không"], "answer": 1, "answer_at": "không",
                 "narration": "Có hay không? Câu trả lời là không."},
                {"id": "ans", "kind": "answer", "title": "Kiến thức", "takeaway": "Chốt một ý", "narration": "Vậy ta chốt một ý quan trọng."},
            ]}
    project = parse_project(data, tmp_path)
    timeline = scene_timeline([(s.id, fallback_words(s.narration, 4), 4) for s in project.scenes], lead_in=.3, tail=.4)
    htmls = [compose_scene(project, s, t, None, timeline[-1].end, tmp_path / "scenes" / f"{s.id}.html", timeline=timeline)
             for s, t in zip(project.scenes, timeline)]
    return project, timeline, htmls


def _probe(page, html: Path, t: float) -> dict:
    page.goto(html.as_uri())
    page.wait_for_function("window.__vgReady === true", timeout=20000)
    page.evaluate("t => window.__seek(t)", t)
    return page.evaluate("""() => ({ error: window.__ekError || null, missing: !!window.__ekMissingVisual, seenT: window.__seenT ?? null,
      poster: !!document.querySelector('.ek-poster'), stamp: !!document.querySelector('.ek-stamp'),
      win: !!document.querySelector('.ek-opt.win'), logo: !!document.querySelector('.ek-logo image'),
      theme: document.body.dataset.theme, t0: EK.T0 })""")


@pytest.mark.integration
def test_kit_renders_visual_with_global_time_and_flags_failures(tmp_path):
    from playwright.sync_api import sync_playwright
    ok_dir, bad_dir, none_dir = tmp_path / "ok", tmp_path / "bad", tmp_path / "none"
    for d in (ok_dir, bad_dir, none_dir):
        d.mkdir()
    _, timeline, ok = _project(ok_dir, VISUAL_OK)
    _, _, bad = _project(bad_dir, "EK.visual({ build() { throw new Error('boom'); } });")
    _, _, none = _project(none_dir, None)
    with sync_playwright() as pw:
        browser = launch_browser(pw)
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        hook = _probe(page, ok[0], 0.0)
        assert hook["poster"] and hook["logo"] and hook["theme"] == "navy" and hook["error"] is None and not hook["missing"]
        why = _probe(page, ok[1], timeline[1].duration - .2)
        assert why["win"], "answer option should light up after answer_at"
        assert abs(why["seenT"] - (timeline[1].start + timeline[1].duration - .2)) < 1e-3, "visual.frame must receive global time"
        assert not why["poster"], "poster only on the first scene"
        assert _probe(page, ok[2], timeline[2].duration - .1)["stamp"]
        assert "boom" in (_probe(page, bad[0], 1.0)["error"] or ""), "a broken visual.js must surface, not render silently"
        assert _probe(page, none[0], 1.0)["missing"], "missing visual.js must be flagged for QA"
        assert not errors, errors
        browser.close()
