"""Automated Layout, Safe-Zone & Collision QA (`vidgen qa`):
Checks composed HTML scenes across timeline moments (including scale/overshoot transitions) for:
1. Out-of-frame / TikTok UI safe-zone violations
2. Text-on-Text collisions (`text_overlap`)
3. Text overflowing its own badge/circle container (`text_overflows_container`)
4. Text colliding with foreground SVG/image illustrations (`text_hits_shape`), accounting for stroke-width
   and true screen-space path geometry (`getPointAtLength` + `getScreenCTM`) on rotated/diagonal shapes.
"""
from __future__ import annotations

import json
import re
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from . import render
from .spec import load_project

ROOT = Path(__file__).resolve().parent.parent
WORK_ROOT = ROOT / "work"

COLLISION_PROBE_JS = r"""(opts) => {
  const safe = opts.safe;
  const issues = [];
  const W = window.innerWidth, H = window.innerHeight;

  function effOpacity(el) {
    let op = 1;
    for (let p = el; p && p.nodeType === 1; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden') return 0;
      const cssOp = parseFloat(s.opacity);
      if (!Number.isNaN(cssOp)) op *= cssOp;
      // Computed opacity already includes the SVG presentation attribute.
    }
    return op;
  }

  // Detect active opaque cover poster (e.g. Empire frame 0 cover) so underlying stage is ignored while covered
  const poster = document.querySelector('.ek-poster');
  const posterActive = poster && effOpacity(poster) > 0.6;

  function interArea(a, b) {
    const x1 = Math.max(a.l, b.l), y1 = Math.max(a.t, b.t);
    const x2 = Math.min(a.r, b.r), y2 = Math.min(a.b, b.b);
    return (x2 > x1 && y2 > y1) ? (x2 - x1) * (y2 - y1) : 0;
  }

  // 1. Collect visible text blocks (HTML blocks + SVG <text>)
  const texts = [];
  const seenHtmlBlocks = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement;
    const raw = (n.textContent || '').trim();
    if (!raw || !el || el.closest('script,style,defs,clipPath,marker')) continue;
    if (posterActive && !el.closest('.ek-poster')) continue;
    if (!posterActive && el.closest('.ek-poster')) continue;
    if (effOpacity(el) < 0.32) continue;

    if (el.closest('svg')) {
      const tEl = el.closest('text') || el;
      if (seenHtmlBlocks.has(tEl)) continue;
      seenHtmlBlocks.add(tEl);
      const r = tEl.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      texts.push({
        text: (tEl.textContent || '').trim().slice(0, 50),
        kind: 'svg-text',
        group: tEl.parentElement,
        node: tEl,
        l: r.left, t: r.top, r: r.right, b: r.bottom,
      });
    } else {
      const block = el.closest('h1,h2,h3,p,.vg-cue,.ek-badge,.ek-chapter,.ek-pill,.ek-stamp,.ek-opt,.ek-cta,.ek-next,.ek-note,.item,.vox-item,.glass-row,.kcard,.chud,.cmp-col,.cmp-box,.cmp-side,.bf-brand-pill,.bf-progress-pill,.bf-kicker,.bf-slam,.bf-line,.bf-bubble,.bf-code-line,.bf-url,.bf-search-text,.bf-news-meta,.bf-metric-lbl,.bf-metric-val,.bf-metric-delta,.bf-sticker,.bf-polaroid-cap,.bf-punch-pill,.bf-hero-badge,.bf-scramble,.bf-drop-line,.bf-drop-sub,.bf-markhead,.bf-drum-lead,.bf-drum-cyl,.bf-flip') || el;
      if (seenHtmlBlocks.has(block)) continue;
      seenHtmlBlocks.add(block);
      const range = document.createRange();
      range.selectNodeContents(block);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      texts.push({
        text: (block.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50),
        kind: 'html-text',
        group: null,
        node: block,
        l: r.left, t: r.top, r: r.right, b: r.bottom,
      });
    }
  }

  // 2. Check frame & TikTok safe zones on every visible text
  for (const tx of texts) {
    if (tx.l < -4 || tx.r > W + 4 || tx.t < -4 || tx.b > H + 4) {
      issues.push({ type: 'out_of_frame', text: tx.text, box: [Math.round(tx.l), Math.round(tx.t), Math.round(tx.r), Math.round(tx.b)] });
    } else if (opts.checkSafeZone) {
      if (tx.l < safe.left) {
        issues.push({ type: 'safe_zone_left', text: tx.text, x: Math.round(tx.l) });
      }
      const hitRight = tx.r > safe.right || (tx.r > safe.right_x && tx.b > safe.right_from_y);
      const hitBottom = tx.b > safe.bottom && !tx.node.closest('.ek-note');
      if (tx.t < safe.top && !tx.node.closest('.ek-badge,.topbar,.header,.hud-top,.bf-topbar')) {
        issues.push({ type: 'safe_zone_top', text: tx.text, y: Math.round(tx.t) });
      }
      if (hitRight || hitBottom) {
        issues.push({ type: 'safe_zone_tiktok', text: tx.text, box: [Math.round(tx.l), Math.round(tx.t), Math.round(tx.r), Math.round(tx.b)] });
      }
    }
  }

  // 3. Pairwise Text-vs-Text collision check
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const A = texts[i], B = texts[j];
      if (A.node.contains(B.node) || B.node.contains(A.node)) continue;
      const area = interArea(A, B);
      const minA = Math.min((A.r - A.l) * (A.b - A.t), (B.r - B.l) * (B.b - B.t));
      if (area > Math.max(36, minA * 0.08)) {
        issues.push({ type: 'text_overlap', a: A.text, b: B.text, area: Math.round(area) });
      }
    }
  }

  // 4. Text-vs-Container overflow & Text-vs-Illustration shape collision (stroke-aware + rotated-path sampling)
  if (!posterActive && opts.checkShapes) {
    // Canvas films can expose a tight screen rectangle per moving part, using
    // transparent DOM elements positioned by the same seek() as the drawing.
    const actors = [];
    for (const actor of document.querySelectorAll('[data-vg-actor]')) {
      if (effOpacity(actor) < 0.25) continue;
      const r = actor.getBoundingClientRect();
      const box = { l:r.left, t:r.top, r:r.right, b:r.bottom };
      const name = actor.dataset.vgActor;
      const avoid = (actor.dataset.vgAvoid || '').split(/\s+/).filter(Boolean);
      for (const other of actors) {
        if (!avoid.includes(other.name) && !other.avoid.includes(name)) continue;
        const area = interArea(other.box, box);
        if (area > 0) issues.push({type:'actor_overlap', a:other.name, b:name, area:Math.ceil(area)});
      }
      actors.push({name, box, avoid});
      for (const tx of texts) {
        if (actor.contains(tx.node) || tx.node.contains(actor)) continue;
        // Foreground label on an opaque travelling object, e.g. a word
        // passing in front of a pillar. It still collides with all other text.
        if (name && tx.node.dataset.vgCross?.split(/\s+/).includes(name)) continue;
        const area = interArea(tx, box);
        if (area > 0) issues.push({type:'text_hits_actor', text:tx.text, actor:name, area:Math.ceil(area)});
      }
    }
    const shapes = Array.from(document.querySelectorAll('svg path, svg circle, svg rect, svg ellipse, svg line, svg polygon, svg polyline'));
    for (const sh of shapes) {
      if (sh.closest('defs,clipPath,marker,.ek-wm,.ek-logo,.ek-progress,.vg-icon,.vg-map,.vg-chart')) continue;
      if (effOpacity(sh) < 0.25) continue;
      const st = getComputedStyle(sh);
      const sw = parseFloat(st.strokeWidth || sh.getAttribute('stroke-width') || '0') || 0;
      const ctm = sh.getScreenCTM ? sh.getScreenCTM() : null;
      const scaleF = ctm ? Math.hypot(ctm.a, ctm.b) : 1;
      const pad = (sw * scaleF) * 0.5;
      const r = sh.getBoundingClientRect();
      if (r.width < 3 && r.height < 3) continue;
      if (r.width > W * 0.85 && r.height > H * 0.85) continue; // full-frame background

      const sBox = { l: r.left - pad, t: r.top - pad, r: r.right + pad, b: r.bottom + pad };
      const isBgContainer = sh.getAttribute('data-vg-bg') === '1';

      for (const tx of texts) {
        if (tx.node.contains && tx.node.contains(sh)) continue; // inline icon inside button/stamp/row
        // Same SVG <g> container check: only when shape and text overlap and share a concentric <g> badge/circle group
        if (tx.group && tx.group.tagName && tx.group.tagName.toLowerCase() === 'g' && sh.parentElement === tx.group && (sh.tagName === 'rect' || sh.tagName === 'circle' || sh.tagName === 'ellipse') && interArea(tx, sBox) > 0) {
          const shCx = (r.left + r.right) / 2, shCy = (r.top + r.bottom) / 2;
          const txCx = (tx.l + tx.r) / 2, txCy = (tx.t + tx.b) / 2;
          const maxSpan = Math.max(tx.r - tx.l, tx.b - tx.t, r.width, r.height);
          if (Math.hypot(shCx - txCx, shCy - txCy) < maxSpan * 0.45) {
            const innerPad = pad;
            if (tx.l < r.left + innerPad - 3 || tx.r > r.right - innerPad + 3 || tx.t < r.top + innerPad - 3 || tx.b > r.bottom - innerPad + 3) {
              issues.push({ type: 'text_overflows_container', text: tx.text, shape: sh.tagName });
            }
            continue;
          }
        }
        if (isBgContainer) continue;
        if (interArea(tx, sBox) <= 24) continue;

        // For path/line/polyline/polygon (especially rotated or diagonal arrows/strokes), sample actual points in screen space
        if (typeof sh.getTotalLength === 'function' && ctm && (st.fill === 'none' || sh.tagName === 'line' || sh.tagName === 'path')) {
          let L = 0;
          try { L = sh.getTotalLength(); } catch (e) { L = 0; }
          if (L > 1) {
            const steps = Math.min(48, Math.max(10, Math.ceil(L / 18)));
            let hit = false;
            for (let k = 0; k <= steps; k++) {
              const pt = sh.getPointAtLength((L * k) / steps);
              const sx = pt.x * ctm.a + pt.y * ctm.c + ctm.e;
              const sy = pt.x * ctm.b + pt.y * ctm.d + ctm.f;
              if (sx >= tx.l - pad && sx <= tx.r + pad && sy >= tx.t - pad && sy <= tx.b + pad) {
                hit = true; break;
              }
            }
            if (hit) issues.push({ type: 'text_hits_stroke', text: tx.text, shape: sh.tagName });
            continue;
          }
        }
        // Solid filled illustration shape overlapping unrelated text
        const area = interArea(tx, sBox);
        const txArea = (tx.r - tx.l) * (tx.b - tx.t);
        if (area > txArea * 0.12) {
          issues.push({ type: 'text_hits_shape', text: tx.text, shape: sh.tagName, area: Math.round(area) });
        }
      }
    }
  }

  // 5. Retention Text-Density Gate (Anti-Wall-of-Text: enforces visual-first stage over slide paragraphs)
  let stageWordCount = 0;
  if (opts.maxStageWords || opts.maxBlockWords) {
    for (const tx of texts) {
      // .vg-caption-layer: subtitles drawn by a film itself (e.g. spoken "ô mê ga" shown as ω) count as subtitles, not stage text
      if (tx.node.closest && tx.node.closest('#vg-subs,.vg-cue,.vg-caption-layer,.bf-topbar,.ek-badge,.ek-note,.bf-source')) continue;
      const fullTxt = (tx.node.textContent || '').trim();
      const wc = fullTxt ? fullTxt.split(/\s+/).filter(Boolean).length : 0;
      stageWordCount += wc;
      if (opts.maxBlockWords && wc > opts.maxBlockWords) {
        issues.push({ type: 'long_text_block', words: wc, max: opts.maxBlockWords, text: tx.text });
      }
    }
    if (opts.maxStageWords && stageWordCount > opts.maxStageWords) {
      issues.push({ type: 'text_density_high', words: stageWordCount, max: opts.maxStageWords });
    }
  }

  return {
    issues,
    stageWords: stageWordCount,
    jsError: window.__ekError || null,
    missingVisual: !!window.__ekMissingVisual,
    missingCues: (window.EK && EK.missingCues) || [],
  };
}"""


# Reading-time probe: every readable on-stage text block at the current seek time, with a stable id per DOM block.
# Idea from Lemo-Opuscar's readcheck (MIT, github.com/lemomo-ai/lemo-opuscar), re-implemented on our DOM scenes.
READTIME_PROBE_JS = r"""() => {
  const W = window.innerWidth, H = window.innerHeight;
  const ids = window.__qaRtIds || (window.__qaRtIds = new WeakMap());
  window.__qaRtNext = window.__qaRtNext || 1;
  function effOpacity(el) {
    let op = 1;
    for (let p = el; p && p.nodeType === 1; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden') return 0;
      const o = parseFloat(s.opacity); if (!Number.isNaN(o)) op *= o;
    }
    return op;
  }
  const SKIP = '#vg-subs,.vg-cue,.ek-wm,.ek-logo,.ek-progress,.bf-brand-pill,.bf-progress-pill,.bf-source,[data-qa-pass],script,style,defs,clipPath,marker';
  const BLOCK = 'h1,h2,h3,p,li,.ek-badge,.ek-chapter,.ek-pill,.ek-stamp,.ek-opt,.ek-cta,.ek-next,.ek-note,.item,.vox-item,.glass-row,.kcard,.chud,.cmp-col,.cmp-box,.cmp-side,.bf-kicker,.bf-slam,.bf-line,.bf-bubble,.bf-code-line,.bf-url,.bf-search-text,.bf-news-meta,.bf-metric-lbl,.bf-metric-val,.bf-metric-delta,.bf-sticker,.bf-polaroid-cap,.bf-punch-pill,.bf-hero-badge,.bf-scramble,.bf-drop-line,.bf-drop-sub,.bf-markhead,.bf-drum-lead,.bf-drum-cyl,.bf-flip';
  const out = [], seen = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const el = n.parentElement;
    if (!el || !(n.textContent || '').trim() || el.closest(SKIP)) continue;
    const block = el.closest('svg') ? (el.closest('text') || el) : (el.closest(BLOCK) || el);
    if (seen.has(block)) continue;
    seen.add(block);
    if (effOpacity(block) < 0.5) continue;
    const range = document.createRange(); range.selectNodeContents(block);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    if (!ids.has(block)) ids.set(block, window.__qaRtNext++);
    out.push({
      key: ids.get(block),
      text: (block.textContent || '').trim().replace(/\s+/g, ' '),
      full: r.left >= -2 && r.top >= -2 && r.right <= W + 2 && r.bottom <= H + 2,
    });
  }
  return out;
}"""


def reading_need(text: str, cps: float = 15.0, pad: float = 0.5, min_hold: float = 0.8) -> float:
    """Seconds a viewer needs for `text`: non-space characters / cps + pad, never below min_hold."""
    chars = sum(1 for ch in text if not ch.isspace())
    return max(min_hold, chars / cps + pad)


def _counter_shape(text: str) -> str:
    return re.sub(r"\d+(?:[.,]\d+)*", "#", text)


def evaluate_read_times(samples: list[tuple[float, list[dict[str, Any]]]], step: float, *, cps: float = 15.0,
                        pad: float = 0.5, min_hold: float = 0.8) -> list[dict[str, Any]]:
    """Find on-screen texts that do not stay fully in frame long enough to be read.

    samples: [(t, [{key, text, full}, ...]), ...] in time order, `step` seconds apart.
    A piece is one DOM block (`key`); if its text is replaced (not merely extended, as a typewriter does)
    a new piece starts. Its hold is its longest continuous run of fully-visible samples.
    """
    pieces: dict[Any, dict[str, Any]] = {}
    done: list[dict[str, Any]] = []

    def close_run(p: dict[str, Any]) -> None:
        if p["run_start"] is not None:
            p["best"] = max(p["best"], p["run_last"] - p["run_start"] + step)
            p["run_start"] = None

    for t, items in samples:
        present = set()
        for it in items:
            key, text, full = it["key"], it["text"], bool(it["full"])
            present.add(key)
            p = pieces.get(key)
            if p is not None and _counter_shape(text) == _counter_shape(p["text"]):
                p["text"] = text  # a ticking counter (0% -> 98%) is one piece, read as its final value
            elif p is not None and not (text.startswith(p["text"]) or p["text"].startswith(text)):
                close_run(p)
                done.append(p)
                p = None
            if p is None:
                p = pieces[key] = {"text": text, "first": t, "best": 0.0, "run_start": None, "run_last": None, "ever_full": False}
            if len(text) > len(p["text"]):
                p["text"] = text
            if full:
                p["ever_full"] = True
                if p["run_start"] is None:
                    p["run_start"] = t
                p["run_last"] = t
            else:
                close_run(p)
        for key, p in pieces.items():
            if key not in present:
                close_run(p)
    for p in pieces.values():
        close_run(p)
        done.append(p)

    issues = []
    for p in done:
        need = reading_need(p["text"], cps, pad, min_hold)
        if not p["ever_full"]:
            issues.append({"type": "read_never_full", "t": round(p["first"], 2), "text": p["text"][:60]})
        elif p["best"] + 1e-6 < need:
            issues.append({"type": "read_too_short", "t": round(p["first"], 2), "text": p["text"][:60],
                           "held": round(p["best"], 2), "need": round(need, 2)})
    return issues


@dataclass
class SceneQA:
    id: str
    duration: float
    checked_times: list[float]
    issues: list[dict[str, Any]] = field(default_factory=list)
    warnings: list[dict[str, Any]] = field(default_factory=list)


@dataclass
class QAReport:
    slug: str
    template: str
    ok: bool
    total_frames_checked: int
    scenes: list[SceneQA]
    contact_sheet: str | None
    report_path: str


def run_qa(project_path: Path, *, fracs: tuple[float, ...] = (0.02, 0.18, 0.42, 0.70, 0.94),
           every_frame: bool = False,
           widths: list[int] | None = None, check_safe_zone: bool = True,
           check_shapes: bool = True, check_density: bool | None = None,
           max_stage_words: int = 24, max_block_words: int = 11,
           readtime: bool = True, read_step: float = 0.1, read_cps: float = 15.0,
           read_pad: float = 0.5, read_min: float = 0.8, strict_read: bool = False,
           work_root: Path = WORK_ROOT, log=print, capture_widths: bool = False) -> QAReport:
    """Run geometry, safe-zone, text-density, text-text & text-shape collision QA on composed scene HTMLs.

    With `every_frame`, use the renderer's exact time grid for collisions at all sizes.
    Screenshot sampling is independent so long scenes don't produce thousands of JPEGs.
    With `readtime`, every scene is also sampled every `read_step` s for texts that leave (or change)
    before a viewer can read them (chars / read_cps + read_pad, min read_min). Those are warnings,
    or failures with `strict_read`. Subtitles (#vg-subs) and elements marked `data-qa-pass` are skipped."""
    project = load_project(Path(project_path))
    enforce_density = (project.template == "bespoke") if check_density is None else bool(check_density)
    work = work_root / project.slug
    scenes_dir = work / "scenes"
    qa_dir = work / "qa"
    frames_dir = qa_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    safe = {"top": 120, "bottom": int(project.height * 0.90), "right_x": int(project.width * 0.89), "right_from_y": int(project.height * 0.45)}
    if project.template.startswith("empire/"):
        safe = {"top": 145, "bottom": 1560, "right_x": 945, "right_from_y": 860}
    mai_zone = project.raw.get("safe_zone") == "mai-tiktok" and project.aspect == "9:16"
    if mai_zone:
        zone = json.loads((ROOT / "assets/overlays/mai-tiktok.json").read_text(encoding="utf-8"))
        safe = {"left": zone["left"], "right": zone["right"], "top": zone["top"],
                "bottom": zone["bottom"], "right_x": zone["col_x"], "right_from_y": zone["col_y"]}

    from playwright.sync_api import sync_playwright
    tiles: list[tuple[str, Path]] = []
    scene_reports: list[SceneQA] = []
    total_checked = 0
    any_fail = False

    with sync_playwright() as pw:
        browser = render.launch_browser(pw)
        ctx = browser.new_context(viewport={"width": project.width, "height": project.height}, locale="vi-VN")
        page = ctx.new_page()
        page_errors: list[str] = []
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        for idx, sc in enumerate(project.scenes):
            html = scenes_dir / f"{sc.id}.html"
            if not html.is_file():
                any_fail = True
                scene_reports.append(SceneQA(sc.id, 0.0, [], [{"type": "missing_html", "detail": f"Chạy `vidgen compose` trước ({html})"}]))
                continue
            page_errors.clear()
            page.set_viewport_size({"width": project.width, "height": project.height})
            page.goto(html.resolve().as_uri())
            page.wait_for_function("window.__vgReady === true", timeout=60_000)
            dur = float(page.evaluate("VG.duration"))
            stills = {round(dur * f, 2) for f in fracs} | ({0.0} if idx == 0 else set())
            if every_frame:
                times = [i / project.fps for i in range(render.frame_count(dur, project.fps))]
                stills = {times[min(len(times) - 1, max(0, round(t * project.fps)))] for t in stills}
            else:
                times = sorted(stills)
            sc_issues: list[dict[str, Any]] = []

            for t in times:
                page.evaluate("t => window.__seek(t)", t)
                res = page.evaluate(COLLISION_PROBE_JS, {
                    "safe": safe,
                    "checkSafeZone": check_safe_zone and project.aspect == "9:16",
                    "checkShapes": check_shapes,
                    "maxStageWords": max_stage_words if enforce_density else 0,
                    "maxBlockWords": max_block_words if enforce_density else 0,
                })
                total_checked += 1
                for iss in res["issues"]:
                    sc_issues.append({"t": t, **iss})
                if res["jsError"]:
                    sc_issues.append({"t": t, "type": "js_error", "detail": res["jsError"]})
                if t not in stills:
                    continue
                jpg = frames_dir / f"{sc.id}-{t:05.2f}.jpg"
                page.screenshot(path=str(jpg), type="jpeg", quality=82)
                tiles.append((f"{sc.id} @ {t:.2f}s", jpg))

            if widths:
                mid_t = round(dur * 0.5, 2)
                for vw in widths:
                    vh = int(round(vw * project.height / project.width))
                    page.set_viewport_size({"width": vw, "height": vh})
                    page.evaluate(
                        "([w, h]) => { document.documentElement.style.setProperty('--vg-w', w + 'px'); "
                        "document.documentElement.style.setProperty('--vg-h', h + 'px'); "
                        "document.documentElement.style.setProperty('--vg-scale', (Math.min(w, h) / 1080).toFixed(4)); }",
                        [vw, vh],
                    )
                    page.evaluate("() => document.fonts.ready.then(() => true)")
                    scaled = {k: v * (vw / project.width if k in ("left", "right", "right_x") else vh / project.height)
                              for k, v in safe.items()}
                    viewport_times = times if every_frame else [mid_t]
                    for t in viewport_times:
                        page.evaluate("t => window.__seek(t)", t)
                        if capture_widths and t == viewport_times[len(viewport_times) // 2]:
                            page.screenshot(path=str(frames_dir / f"{sc.id}-w{vw}.jpg"), type="jpeg", quality=85)
                        w_res = page.evaluate(COLLISION_PROBE_JS, {
                            "safe": scaled, "checkSafeZone": (every_frame or mai_zone) and check_safe_zone and project.aspect == "9:16",
                            "checkShapes": check_shapes,
                        })
                        total_checked += 1
                        for iss in w_res["issues"]:
                            sc_issues.append({"t": t, "viewport": f"{vw}x{vh}", **iss})
                        if w_res["jsError"]:
                            sc_issues.append({"t": t, "viewport": f"{vw}x{vh}", "type": "js_error",
                                              "detail": w_res["jsError"]})

            sc_warnings: list[dict[str, Any]] = []
            if readtime and dur > 0:
                if widths:
                    page.set_viewport_size({"width": project.width, "height": project.height})
                    page.evaluate(
                        "([w, h]) => { document.documentElement.style.setProperty('--vg-w', w + 'px'); "
                        "document.documentElement.style.setProperty('--vg-h', h + 'px'); "
                        "document.documentElement.style.setProperty('--vg-scale', (Math.min(w, h) / 1080).toFixed(4)); }",
                        [project.width, project.height],
                    )
                samples = []
                k = 0
                while k * read_step <= dur + 1e-6:
                    t = round(k * read_step, 3)
                    page.evaluate("t => window.__seek(t)", t)
                    samples.append((t, page.evaluate(READTIME_PROBE_JS)))
                    k += 1
                found = evaluate_read_times(samples, read_step, cps=read_cps, pad=read_pad, min_hold=read_min)
                (sc_issues if strict_read else sc_warnings).extend(found)

            if page_errors:
                sc_issues.append({"t": 0.0, "type": "pageerror", "detail": page_errors[:3]})
            if sc_issues:
                any_fail = True
            scene_reports.append(SceneQA(sc.id, round(dur, 3), times, sc_issues, sc_warnings))

        ctx.close()
        browser.close()

    sheet_path: Path | None = None
    if tiles:
        try:
            from PIL import Image, ImageDraw
            tw = 300
            th = int(round(tw * project.height / project.width))
            cols = 5
            rows = (len(tiles) + cols - 1) // cols
            sheet = Image.new("RGB", (tw * cols, (th + 26) * rows), (20, 22, 28))
            draw = ImageDraw.Draw(sheet)
            for i, (lbl, fp) in enumerate(tiles):
                x, y = (i % cols) * tw, (i // cols) * (th + 26)
                sheet.paste(Image.open(fp).convert("RGB").resize((tw, th)), (x, y + 26))
                draw.text((x + 6, y + 6), lbl, fill=(245, 245, 245))
            sheet_path = qa_dir / "qa-sheet.jpg"
            sheet.save(sheet_path, quality=86)
        except Exception:  # noqa: BLE001
            sheet_path = None

    report_file = qa_dir / "qa-report.json"
    rep = QAReport(
        slug=project.slug, template=project.template, ok=not any_fail,
        total_frames_checked=total_checked, scenes=scene_reports,
        contact_sheet=str(sheet_path) if sheet_path else None,
        report_path=str(report_file),
    )
    report_file.write_text(json.dumps(asdict(rep), ensure_ascii=False, indent=2), encoding="utf-8")
    log(f"QA {'OK' if rep.ok else 'FAIL'} ({total_checked} trạng thái) -> {report_file}")
    return rep
