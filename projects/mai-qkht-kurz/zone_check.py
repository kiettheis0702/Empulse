"""TikTok safe-zone check on EVERY frame of a composed scene (vidgen qa only samples a few moments).

Zone (the user's TikTok diagram, 1080x1920): content inside x 120–960, y 160–1440; below y 840 nothing past x 780
(like/comment/share rail). Also reports the stricter cross-platform band (x 180–900, y 220–1420, skill ad-creative)
as INFO, not a failure.
Checked: every visible text (SVG <text>, headline words, subtitles) and every element marked data-key (sticker, bubble,
frame, clock, test paper, formula tiles). Decorations (tree, fairy lights, blurred foreground) are not checked.
FAIL = something sits in a blocked area while the camera is still, for >= 0.4 s in a row (a viewer can read it there).
Passing across the frame edge during a camera move, or for a short entrance/exit, is listed as info.

  .venv\\Scripts\\python projects/mai-qkht-kurz/zone_check.py work/mai-qkht-kurz-test15/scenes/hook.html [--fps 30]
Exit code 1 when anything leaves the TikTok zone.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.render import Renderer  # noqa: E402

PROBE = r"""() => {
  const sc = 1080 / innerWidth;
  const eff = el => { let o = 1; for (let p = el; p && p.nodeType === 1; p = p.parentElement) {
      const s = getComputedStyle(p); if (s.display === 'none' || s.visibility === 'hidden') return 0;
      o *= parseFloat(s.opacity); if (p.hasAttribute('opacity')) o *= parseFloat(p.getAttribute('opacity')); } return o; };
  const out = [];
  const add = (name, el, r) => { if (r.width < 2 || r.height < 2) return;
    out.push({ name, l: r.left * sc, t: r.top * sc, r: r.right * sc, b: r.bottom * sc }); };
  document.querySelectorAll('svg text').forEach(t => { if (t.closest('defs,#kzone') || eff(t) < .3) return; add('text: ' + t.textContent.trim().slice(0, 30), t, t.getBoundingClientRect()); });
  document.querySelectorAll('.khead .w').forEach(w => { if (eff(w) < .3) return; add('headline: ' + w.textContent.trim(), w, w.getBoundingClientRect()); });
  const cap = document.getElementById('kcap');
  if (cap && cap.textContent.trim() && eff(cap) > .3) { const rg = document.createRange(); rg.selectNodeContents(cap); add('subtitle: ' + cap.textContent.trim().slice(0, 30), cap, rg.getBoundingClientRect()); }
  document.querySelectorAll('[data-key]').forEach(k => { if (eff(k) < .3) return; add('key: ' + k.dataset.key, k, k.getBoundingClientRect()); });
  return out;
}"""


def violations(b: dict) -> tuple[list[str], list[str]]:
    hard, soft = [], []
    if b["r"] <= 0 or b["l"] >= 1080 or b["b"] <= 0 or b["t"] >= 1920:
        return hard, soft  # wholly off screen: not seen, so not cut
    if b["l"] < 120 - 1: hard.append(f"left {b['l']:.0f}<120")
    if b["r"] > 960 + 1: hard.append(f"right {b['r']:.0f}>960")
    if b["t"] < 160 - 1: hard.append(f"top {b['t']:.0f}<160")
    if b["b"] > 1440 + 1: hard.append(f"bottom {b['b']:.0f}>1440")
    if b["r"] > 780 + 1 and b["b"] > 840 + 1: hard.append(f"action-rail x{b['r']:.0f}>780 & y{b['b']:.0f}>840")
    if b["l"] < 180 or b["r"] > 900 or b["t"] < 220 or b["b"] > 1420: soft.append("outside cross-platform band 180–900 × 220–1420")
    return hard, soft


def main() -> int:
    html = Path(sys.argv[1]).resolve()
    fps = float(sys.argv[sys.argv.index("--fps") + 1]) if "--fps" in sys.argv else 30.0
    hard: dict[str, list] = {}
    soft: dict[str, list] = {}
    with Renderer(1080, 1920, 30) as r:
        page = r._ensure_ctx().new_page()
        page.goto(html.as_uri())
        page.wait_for_function("window.__vgReady === true", timeout=30000)
        dur = page.evaluate("VG.duration")
        n = int(dur * fps)
        for i in range(n + 1):
            t = round(i / fps, 3)
            page.evaluate("t => window.__seek(t)", t)
            moving = page.evaluate("!!window.__camMoving")
            for b in page.evaluate(PROBE):
                h, s = violations(b)
                if h: hard.setdefault(b["name"], []).append((t, "; ".join(h), moving))
                if s: soft.setdefault(b["name"], []).append(t)
        page.close()
    print(f"{html.name}: {n + 1} frames checked ({dur:.2f}s @ {fps:g} fps)")
    step, min_run = 1 / fps, round(0.4 * fps)
    fails, passing = {}, {}
    for name, hits in hard.items():
        still = [h for h in hits if not h[2]]
        runs, cur = [], []
        for h in still:
            if cur and h[0] - cur[-1][0] > step * 1.5:
                runs.append(cur); cur = []
            cur.append(h)
        if cur: runs.append(cur)
        long = [r for r in runs if len(r) >= min_run]
        if long: fails[name] = long
        else: passing[name] = hits
    for name, runs in fails.items():
        for r in runs:
            print(f"  FAIL {name}: {r[0][0]:.2f}–{r[-1][0]:.2f}s camera still  ({r[0][1]})")
    for name, hits in passing.items():
        print(f"  info {name}: crosses the edge only while moving ({len(hits)} frames, {hits[0][0]:.2f}–{hits[-1][0]:.2f}s)")
    for name, ts in soft.items():
        if name not in hard:
            print(f"  info {name}: {len(ts)} frames {ts[0]:.2f}–{ts[-1]:.2f}s outside the stricter cross-platform band")
    print("ZONE OK" if not fails else "ZONE FAIL")
    (html.parent / f"{html.stem}.zone.json").write_text(json.dumps({"hard": hard, "soft": soft}, ensure_ascii=False, indent=1), encoding="utf-8")
    return 1 if fails else 0


if __name__ == "__main__":
    raise SystemExit(main())
