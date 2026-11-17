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
      if (p.hasAttribute && p.hasAttribute('opacity')) {
        const attrOp = parseFloat(p.getAttribute('opacity'));
        if (!Number.isNaN(attrOp)) op *= attrOp;
      }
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
      const block = el.closest('h1,h2,h3,p,.vg-cue,.ek-badge,.ek-chapter,.ek-pill,.ek-stamp,.ek-opt,.ek-cta,.ek-next,.ek-note,.item,.vox-item,.glass-row,.kcard,.chud,.cmp-col,.cmp-box,.cmp-side,.bf-brand-pill,.bf-progress-pill,.bf-kicker,.bf-slam,.bf-line,.bf-bubble,.bf-code-line,.bf-url,.bf-search-text,.bf-news-meta,.bf-metric-lbl,.bf-metric-val,.bf-metric-delta,.bf-sticker,.bf-polaroid-cap,.bf-punch-pill,.bf-hero-badge') || el;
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
      const hitRight = tx.r > safe.right_x && tx.b > safe.right_from_y;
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
      if (tx.node.closest && tx.node.closest('#vg-subs,.vg-cue,.bf-topbar,.ek-badge,.ek-note,.bf-source')) continue;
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


@dataclass
class SceneQA:
    id: str
    duration: float
    checked_times: list[float]
    issues: list[dict[str, Any]] = field(default_factory=list)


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
           widths: list[int] | None = None, check_safe_zone: bool = True,
           check_shapes: bool = True, check_density: bool | None = None,
           max_stage_words: int = 24, max_block_words: int = 11,
           work_root: Path = WORK_ROOT, log=print) -> QAReport:
    """Run geometry, safe-zone, text-density, text-text & text-shape collision QA on composed scene HTMLs."""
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
            times = sorted({round(dur * f, 2) for f in fracs} | ({0.0} if idx == 0 else set()))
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
                    page.evaluate("t => window.__seek(t)", mid_t)
                    w_res = page.evaluate(COLLISION_PROBE_JS, {"safe": safe, "checkSafeZone": False, "checkShapes": check_shapes})
                    total_checked += 1
                    for iss in w_res["issues"]:
                        sc_issues.append({"t": mid_t, "viewport": f"{vw}x{vh}", **iss})

            if page_errors:
                sc_issues.append({"t": 0.0, "type": "pageerror", "detail": page_errors[:3]})
            if sc_issues:
                any_fail = True
            scene_reports.append(SceneQA(sc.id, round(dur, 3), times, sc_issues))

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
