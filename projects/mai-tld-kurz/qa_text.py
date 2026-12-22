"""Text QA for the Kurzgesagt-style scenes (kit.js): finds the bugs vidgen qa drowns in noise.

For every composed scene in work/<slug>/scenes/, seeks every STEP seconds and reports
  text_text    two visible texts overlap (e.g. "2+3=?" running into "HOMEWORK")
  badge_text   a round badge/icon (!, ?, ✓, ✗ …) sits on a text (e.g. the "!" over "LƯU Ý")
  overflow     a text sticks out of the box/card/page it sits on
  caption      the subtitle block covers an on-screen text
  zone         a text leaves the TikTok safe zone (x120–960, y160–1440, below y840 only to x780)
Run after `vidgen compose` or `vidgen build`:
  .venv\\Scripts\\python projects/mai-tld-kurz/qa_text.py projects/mai-tld-kurz/nhap-giong-tam.json [scene ...]
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
sys.stdout.reconfigure(encoding="utf-8")

from vidgen.render import Renderer  # noqa: E402

STEP = 0.2
JS = r"""
(t) => {
  window.__seek(t);
  const eff = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') return 0; o *= +cs.opacity; } return o; };
  const R = el => { const r = el.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, w: r.width, h: r.height }; };
  const inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  const owner = el => { for (let e = el.parentElement; e; e = e.parentElement) if (e.id) return e.id; return '?'; };
  const label = el => (el.textContent || '').trim().slice(0, 40);
  const texts = [];
  document.querySelectorAll('#kroot svg text').forEach(el => {
    if (!label(el)) return;
    const g = el.closest('.kt'); if (g && !el.classList.contains('main')) return;      // title shadow copies
    const o = eff(el); if (o < .35) return;
    const r = R(el); if (r.w < 6 || r.h < 6) return;
    // glyph box is ~ 70 % of the line box: trim top/bottom so touching lines do not count
    const k = r.h * .15; r.y0 += k; r.y1 -= k;
    texts.push({ el, r, o, id: owner(el), s: label(el) });
  });
  const out = [];
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j]; if (a.el.closest('g') === b.el.closest('g') && a.el.closest('.kt')) continue;
    const ov = inter(a.r, b.r) / Math.min(a.r.w * (a.r.y1 - a.r.y0), b.r.w * (b.r.y1 - b.r.y0));
    if (ov > .08) out.push({ type: 'text_text', a: a.s, b: b.s, v: +ov.toFixed(2) });
  }
  document.querySelectorAll('#kroot svg circle').forEach(c => {
    const r0 = +c.getAttribute('r'); const fill = c.getAttribute('fill') || '';
    if (!(r0 >= 12 && r0 <= 70) || fill === 'none' || fill.startsWith('url(#glow') || c.closest('[filter*="blur"]') || c.getAttribute('filter')) return;
    const o = eff(c); if (o < .5) return;
    const cr = R(c); if (cr.w < 8) return;
    texts.forEach(tx => { if (c.parentElement === tx.el.parentElement) return;          // a badge/icon drawn with its own glyph
      const ov = inter(cr, tx.r) / Math.min(cr.w * cr.h, tx.r.w * (tx.r.y1 - tx.r.y0));
      if (ov > .06) out.push({ type: 'badge_text', a: (c.closest('[id]') || {}).id + ' circle', b: tx.s, v: +ov.toFixed(2) }); });
  });
  texts.forEach(tx => {   // overflow: the smallest rect in the same group that holds the text centre
    const g = tx.el.parentElement; const cx = (tx.r.x0 + tx.r.x1) / 2, cy = (tx.r.y0 + tx.r.y1) / 2;
    let best = null;
    g.querySelectorAll(':scope > rect').forEach(rc => { if (eff(rc) < .5) return; const rr = R(rc);
      if (cx > rr.x0 && cx < rr.x1 && cy > rr.y0 && cy < rr.y1 && (!best || rr.w * rr.h < best.w * best.h)) best = rr; });
    if (best && (tx.r.x0 < best.x0 - 3 || tx.r.x1 > best.x1 + 3)) out.push({ type: 'overflow', a: tx.s, b: tx.id, v: +Math.max(best.x0 - tx.r.x0, tx.r.x1 - best.x1).toFixed(0) });
  });
  const cap = document.getElementById('kcap');
  if (cap && cap.textContent.trim() && +getComputedStyle(cap).opacity > .5) {
    const range = document.createRange(); range.selectNodeContents(cap); const cb = range.getBoundingClientRect();
    const crr = { x0: cb.left, y0: cb.top, x1: cb.right, y1: cb.bottom };
    texts.forEach(tx => { const ov = inter(crr, tx.r) / (tx.r.w * (tx.r.y1 - tx.r.y0)); if (ov > .1) out.push({ type: 'caption', a: cap.textContent.trim().slice(0, 30), b: tx.s, v: +ov.toFixed(2) }); });
  }
  texts.forEach(tx => { if (tx.o < .7) return; const r = tx.r;
    const bad = r.x0 < 116 || r.x1 > 964 || r.y0 < 156 || r.y1 > 1444 || (r.y1 > 844 && r.x1 > 784);
    if (bad) out.push({ type: 'zone', a: tx.s, b: tx.id, v: [Math.round(r.x0), Math.round(r.y0), Math.round(r.x1), Math.round(r.y1)].join(',') }); });
  return out;
}
"""


def main(project_json: str, only: list[str]) -> int:
    slug = json.loads(Path(project_json).read_text(encoding="utf-8"))["slug"]
    work = ROOT / "work" / slug
    build = json.loads((work / "build.json").read_text(encoding="utf-8"))
    total = 0
    with Renderer(1080, 1920, 30) as r:
        for sc in build["scenes"]:
            if only and sc["id"] not in only:
                continue
            scope, page = r._page(work / "scenes" / f"{sc['id']}.html")
            seen: dict[tuple, list] = {}
            try:
                d = sc["duration"]
                t = 0.5
                while t < d - 0.45:            # skip the camera enter / exit moves
                    for f in page.evaluate(JS, t):
                        key = (f["type"], f["a"], f["b"])
                        seen.setdefault(key, []).append((round(t, 1), f["v"]))
                    t += STEP
            finally:
                scope.close()
            for (typ, a, b), hits in seen.items():
                if len(hits) < 2:              # a single 0.2 s sample is a pass-through, not a layout bug
                    continue
                total += 1
                print(f"[{sc['id']}] {typ:10s} {a!r} × {b!r}  t={hits[0][0]}–{hits[-1][0]} ({len(hits)}x) v={hits[len(hits) // 2][1]}")
    print(f"{total} issue(s)")
    return 1 if total else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1], sys.argv[2:]))
