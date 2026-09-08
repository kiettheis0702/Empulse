"""Integration: every template composes the showcase project and its scenes load in Chrome without JS errors."""
import json
from pathlib import Path

import pytest

from vidgen import ffmpeg
from vidgen.build import prepare
from vidgen.compose import list_templates
from vidgen.render import launch_browser

pytestmark = pytest.mark.integration
ROOT = Path(__file__).resolve().parent.parent
SHOWCASE = ROOT / "projects" / "showcase-kinds" / "project.json"
CORE = ["hook", "points", "stat", "quote", "image", "outro"]


def _scene_id_for_kind(project: dict, kind: str) -> str | None:
    for s in project["scenes"]:
        if s["kind"] == kind:
            return s["id"]
    return None


@pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")
def test_all_templates_load_without_js_errors(tmp_path):
    from playwright.sync_api import sync_playwright

    base = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    names = [n for n, _ in list_templates()]
    assert len(names) >= 40
    failures: list[str] = []
    with sync_playwright() as p:
        browser = launch_browser(p)
        ctx = browser.new_context(viewport={"width": 1080, "height": 1920})
        for name in names:
            data = dict(base)
            data["template"] = name
            data["slug"] = "smoke-" + name.replace("/", "-")
            test_json = SHOWCASE.parent / f"smoke-{name.replace('/', '-')}.json"
            test_json.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            try:
                prep = prepare(test_json, log=lambda *_: None)
            except Exception as exc:  # noqa: BLE001
                failures.append(f"{name}: compose failed: {exc}")
                test_json.unlink(missing_ok=True)
                continue
            kinds = prep.meta.get("kinds") or CORE
            wanted = ["hook", "outro", "video"] + [k for k in kinds if k not in CORE][:3]
            ids = []
            for k in wanted:
                sid = k if k == "video" else _scene_id_for_kind(base, k)
                if sid and sid not in ids:
                    ids.append(sid)
            for sid in ids:
                page = ctx.new_page()
                errors: list[str] = []
                page.on("pageerror", lambda e, _n=name, _s=sid: errors.append(str(e)))
                try:
                    page.goto(prep.scene_htmls[sid].as_uri())
                    page.wait_for_function("window.__vgReady === true", timeout=60000)
                    page.evaluate("t => window.__seek(t)", 3.0)
                    ok = page.evaluate("document.body.children.length > 0")
                    if not ok:
                        errors.append("empty body")
                except Exception as exc:  # noqa: BLE001
                    errors.append(f"load failed: {exc}")
                finally:
                    page.close()
                if errors:
                    failures.append(f"{name}/{sid}: {errors[:2]}")
            test_json.unlink(missing_ok=True)
        browser.close()
    assert not failures, "\n".join(failures)
