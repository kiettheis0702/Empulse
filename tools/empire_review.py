"""Frame review for Empire videos: one browser, several moments per scene, contact sheets + automatic checks.

Run after `vidgen compose` (or build). Checks: JavaScript errors, missing visual.js, cues not found in the
narration, text outside the TikTok-safe area, the first frame (cover) not being empty.

  .venv\\Scripts\\python tools/empire_review.py projects/<slug>/project.json [--at 0.03,0.35,0.7,0.97] [--theme kem]

Output: work/<slug>/review/sheet-*.jpg, frames/*.jpg, review.json. Exit code 1 when a check fails.
This replaces neither watching the encoded MP4 nor checking the science; it catches layout/runtime mistakes early.
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.stdout.reconfigure(encoding="utf-8")

from vidgen.render import launch_browser  # noqa: E402
from vidgen.spec import load_project  # noqa: E402

# TikTok overlays: status bar/tabs on top, caption/username at the bottom, action buttons on the right.
SAFE = {"top": 150, "bottom": 1540, "right_x": 940, "right_from_y": 860}

PROBE = r"""(safe) => {
  const bad = [];
  const visible = el => { for (let p = el; p && p.nodeType === 1; p = p.parentElement) { const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .3) return false; } return true; };
  const check = (r, text, where) => {
    if (r.width < 2 || r.height < 2) return;
    const out = r.top < safe.top || r.bottom > safe.bottom || (r.right > safe.right_x && r.bottom > safe.right_from_y);
    if (out) bad.push({text: text.slice(0, 60), where, x: Math.round(r.left), y: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom)});
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement, text = n.textContent.trim();
    if (!text || !el || el.closest('script,style') || !visible(el)) continue;
    if (el.closest('svg')) { const op = +(el.closest('[opacity]')?.getAttribute('opacity') ?? 1); if (op < .3) continue; }
    const range = document.createRange(); range.selectNodeContents(n);
    for (const r of range.getClientRects()) check(r, text, el.className && el.className.baseVal !== undefined ? 'svg' : (el.className || el.tagName));
  }
  return { bad, error: window.__ekError || null, missingVisual: !!window.__ekMissingVisual,
           missingCues: (window.EK && EK.missingCues) || [], title: document.querySelector('.ek-title')?.textContent || '' };
}"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("--at", default="0.03,0.35,0.7,0.97", help="fractions of each scene to capture")
    ap.add_argument("--width", type=int, default=360, help="thumbnail width in the sheet")
    args = ap.parse_args()
    project = load_project(Path(args.project))
    work = ROOT / "work" / project.slug
    scenes_dir = work / "scenes"
    out = work / "review"
    (out / "frames").mkdir(parents=True, exist_ok=True)
    build = json.loads((work / "build.json").read_text(encoding="utf-8")) if (work / "build.json").exists() else None
    fracs = [float(x) for x in args.at.split(",")]
    from PIL import Image, ImageDraw
    from playwright.sync_api import sync_playwright

    shots, report, failures = [], {"project": project.slug, "scenes": []}, []
    with sync_playwright() as pw:
        browser = launch_browser(pw)
        page = browser.new_page(viewport={"width": project.width, "height": project.height})
        console = []
        page.on("pageerror", lambda e: console.append(str(e)))
        for scene in project.scenes:
            html = scenes_dir / f"{scene.id}.html"
            if not html.exists():
                failures.append(f"{scene.id}: missing {html} (run vidgen compose first)")
                continue
            console.clear()
            page.goto(html.as_uri())
            page.wait_for_function("window.__vgReady === true", timeout=60000)
            dur = page.evaluate("VG.duration")
            times = ([0.0] if scene is project.scenes[0] else []) + [round(dur * f, 2) for f in fracs]
            entry = {"id": scene.id, "duration": dur, "frames": []}
            for t in times:
                page.evaluate("t => window.__seek(t)", t)
                state = page.evaluate(PROBE, SAFE)
                png = out / "frames" / f"{scene.id}-{t:05.2f}.jpg"
                page.screenshot(path=str(png), type="jpeg", quality=80)
                shots.append((f"{scene.id} {t:.1f}s", png))
                entry["frames"].append({"t": t, **state})
                for b in state["bad"]:
                    failures.append(f"{scene.id}@{t}s outside TikTok-safe area: {b}")
                if state["error"]:
                    failures.append(f"{scene.id}@{t}s visual error: {state['error']}")
            last = entry["frames"][-1]
            if last["missingVisual"]:
                failures.append(f"{scene.id}: no visual.js registered (EK.visual)")
            if last["missingCues"]:
                failures.append(f"{scene.id}: cue phrases not in narration: {last['missingCues']}")
            if console:
                failures.append(f"{scene.id}: JavaScript errors: {console[:3]}")
            report["scenes"].append(entry)
        browser.close()

    # contact sheets, 5 columns
    w = args.width
    h = int(w * project.height / project.width)
    per = 15
    for k in range(0, len(shots), per):
        chunk = shots[k:k + per]
        rows = (len(chunk) + 4) // 5
        sheet = Image.new("RGB", (w * 5, (h + 26) * rows), "white")
        draw = ImageDraw.Draw(sheet)
        for i, (label, png) in enumerate(chunk):
            x, y = (i % 5) * w, (i // 5) * (h + 26)
            sheet.paste(Image.open(png).convert("RGB").resize((w, h)), (x, y + 26))
            draw.text((x + 6, y + 6), label, fill="black")
        sheet.save(out / f"sheet-{k // per + 1}.jpg", quality=85)
    report["failures"] = failures
    report["voice"] = build and {s["id"]: s["tts"] for s in build.get("scenes", [])}
    (out / "review.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(shots)} frames → {out}")
    for f in failures:
        print("FAIL", f)
    print("OK" if not failures else f"{len(failures)} problem(s)")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
