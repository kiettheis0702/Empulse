/* vidgen Motion & Simulation Kit (window.MK) — pure-function-of-time 2D/SVG primitives for
 * Manim / 3Blue1Brown / Kurzgesagt / Vox / Empire style procedural animations.
 * Works inside Empire `visual.js` (also bound onto `EK.*`) AND `creative` / custom HTML templates.
 */
(function () {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const MK = (window.MK = {});

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const smooth = (t, a, b) => {
    const x = clamp((t - a) / Math.max(1e-6, b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
  MK.clamp = clamp;
  MK.lerp = lerp;
  MK.smooth = smooth;

  /** Analytical damped spring (0 -> 1, scrub-safe at any T). */
  MK.spring = function (T, t0, opts) {
    opts = Object.assign({ stiffness: 175, damping: 21, mass: 1 }, opts || {});
    const dt = T - (t0 || 0);
    if (dt <= 0) return 0;
    const w0 = Math.sqrt(opts.stiffness / Math.max(1e-4, opts.mass));
    const z = opts.damping / (2 * Math.sqrt(opts.stiffness * Math.max(1e-4, opts.mass)));
    if (z < 1) {
      const wd = w0 * Math.sqrt(1 - z * z);
      return 1 - Math.exp(-z * w0 * dt) * (Math.cos(wd * dt) + ((z * w0) / wd) * Math.sin(wd * dt));
    }
    return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
  };

  /** Smooth emphasis pulse: 0 -> 1 -> 0 over [t0, t0 + dur]. */
  MK.pulse = function (T, t0, dur, amp) {
    dur = dur || 0.7; amp = amp == null ? 1 : amp;
    const u = (T - t0) / Math.max(1e-6, dur);
    if (u <= 0 || u >= 1) return 0;
    return Math.sin(u * Math.PI) * amp;
  };

  let uid = 0;
  function mkSvg(tag, attrs, parent) {
    const el = document.createElementNS(SVGNS, tag);
    for (const k in attrs || {}) if (attrs[k] != null) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function mkText(x, y, str, o, parent) {
    o = Object.assign({ size: 28, color: '#f8fafc', weight: 800, anchor: 'middle', ls: 0 }, o || {});
    const t = mkSvg('text', {
      x, y, fill: o.color, 'font-size': o.size, 'font-weight': o.weight,
      'font-family': "'Be Vietnam Pro', sans-serif", 'text-anchor': o.anchor, 'letter-spacing': o.ls,
    }, parent);
    t.textContent = str;
    return t;
  }
  function ensureDefs(svgRoot) {
    let d = svgRoot.querySelector('defs');
    if (!d) { d = mkSvg('defs', {}); svgRoot.insertBefore(d, svgRoot.firstChild); }
    return d;
  }

  /** Create a full-frame 1080x1920 (or custom viewBox) SVG stage inside `container` (for `creative` scenes). */
  MK.createStage = function (container, opts) {
    opts = Object.assign({ w: 1080, h: 1920, cls: 'mk-stage' }, opts || {});
    const svg = mkSvg('svg', { viewBox: `0 0 ${opts.w} ${opts.h}`, class: opts.cls }, container || document.body);
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;';
    ensureDefs(svg);
    return svg;
  };

  /** Clipped 2D camera rig: keeps zoomed diagrams strictly inside safe stage bounds so they never overlap titles/subtitles.
   *  Usage: const cam = MK.cameraRig(stage, {x:40, y:580, w:1000, h:610}); ... cam.focus(px, py, zoom);
   */
  MK.cameraRig = function (stageSvg, opts) {
    opts = Object.assign({ x: 40, y: 580, w: 1000, h: 610, rx: 24, cx: 540, cy: 885 }, opts || {});
    const rootSvg = stageSvg.ownerSVGElement || stageSvg;
    const defs = ensureDefs(rootSvg);
    const clipId = 'mk-cam-clip-' + (++uid);
    const cp = mkSvg('clipPath', { id: clipId }, defs);
    mkSvg('rect', { x: opts.x, y: opts.y, width: opts.w, height: opts.h, rx: opts.rx }, cp);
    const viewport = mkSvg('g', { 'clip-path': `url(#${clipId})` }, stageSvg);
    const world = mkSvg('g', {}, viewport);
    return {
      viewport,
      world,
      g: world,
      focus(px, py, zoom, screenX, screenY, rotateDeg) {
        zoom = zoom == null ? 1 : zoom;
        const sx = screenX == null ? opts.cx : screenX;
        const sy = screenY == null ? opts.cy : screenY;
        const tx = sx - px * zoom, ty = sy - py * zoom;
        world.setAttribute('transform',
          `translate(${tx.toFixed(2)} ${ty.toFixed(2)})` +
          (rotateDeg ? ` rotate(${rotateDeg.toFixed(2)} ${px} ${py})` : '') +
          ` scale(${zoom.toFixed(4)})`);
      },
      keyframes(T, frames) {
        const kf = (frames || []).slice().sort((a, b) => a.t - b.t);
        if (!kf.length) return;
        let a = kf[0], b = kf[kf.length - 1], p = 0;
        if (T <= a.t) { b = a; p = 0; }
        else if (T >= b.t) { a = b; p = 1; }
        else {
          for (let i = 0; i < kf.length - 1; i++) {
            if (T >= kf[i].t && T <= kf[i + 1].t) {
              a = kf[i]; b = kf[i + 1]; p = smooth(T, a.t, b.t); break;
            }
          }
        }
        this.focus(
          lerp(a.x == null ? opts.cx : a.x, b.x == null ? opts.cx : b.x, p),
          lerp(a.y == null ? opts.cy : a.y, b.y == null ? opts.cy : b.y, p),
          lerp(a.zoom == null ? 1 : a.zoom, b.zoom == null ? 1 : b.zoom, p),
          opts.cx, opts.cy,
          lerp(a.rotate || 0, b.rotate || 0, p)
        );
      },
    };
  };

  /** Manim-style coordinate axes + progressive function/point curve plotter with live tracking readout badge. */
  MK.axes = function (parent, opts) {
    opts = Object.assign({
      x: 150, y: 650, w: 760, h: 430,
      xDomain: [0, 10], yDomain: [0, 100],
      xLabel: '', yLabel: '', grid: 4,
      axisColor: 'rgba(148,163,184,.55)', gridColor: 'rgba(148,163,184,.16)', textColor: '#cbd5e1',
    }, opts || {});
    const g = mkSvg('g', {}, parent);
    const [x0, x1] = opts.xDomain, [y0, y1] = opts.yDomain;
    const px = (vx) => opts.x + ((vx - x0) / Math.max(1e-6, x1 - x0)) * opts.w;
    const py = (vy) => opts.y + opts.h - ((vy - y0) / Math.max(1e-6, y1 - y0)) * opts.h;

    for (let i = 0; i <= opts.grid; i++) {
      const gy = opts.y + (opts.h * i) / opts.grid;
      mkSvg('line', { x1: opts.x, x2: opts.x + opts.w, y1: gy, y2: gy, stroke: opts.gridColor, 'stroke-width': 1.5, 'data-vg-bg': '1' }, g);
    }
    mkSvg('line', { x1: opts.x, x2: opts.x + opts.w, y1: opts.y + opts.h, y2: opts.y + opts.h, stroke: opts.axisColor, 'stroke-width': 3, 'data-vg-bg': '1' }, g);
    mkSvg('line', { x1: opts.x, x2: opts.x, y1: opts.y, y2: opts.y + opts.h, stroke: opts.axisColor, 'stroke-width': 3, 'data-vg-bg': '1' }, g);
    if (opts.xLabel) mkText(opts.x + opts.w, opts.y + opts.h + 42, opts.xLabel, { size: 24, color: opts.textColor, anchor: 'end', weight: 700 }, g);
    if (opts.yLabel) mkText(opts.x, opts.y - 20, opts.yLabel, { size: 24, color: opts.textColor, anchor: 'start', weight: 700 }, g);

    return {
      g, px, py,
      show(a) { g.setAttribute('opacity', clamp(a).toFixed(3)); },
      plot(fnOrPts, pOpts) {
        pOpts = Object.assign({ samples: 64, color: '#f9a619', width: 6, readoutFmt: null, pillBg: '#0f172a' }, pOpts || {});
        const pts = typeof fnOrPts === 'function'
          ? Array.from({ length: pOpts.samples + 1 }, (_, i) => {
              const vx = x0 + ((x1 - x0) * i) / pOpts.samples;
              return [vx, fnOrPts(vx)];
            })
          : fnOrPts;
        const d = pts.map((pt, i) => `${i ? 'L' : 'M'}${px(pt[0]).toFixed(1)} ${py(pt[1]).toFixed(1)}`).join(' ');
        const path = mkSvg('path', { d, fill: 'none', stroke: pOpts.color, 'stroke-width': pOpts.width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        const L = path.getTotalLength() || 1;
        path.style.strokeDasharray = L;
        const dot = mkSvg('circle', { r: 10, fill: pOpts.color, stroke: '#fff', 'stroke-width': 3 }, g);
        const badge = pOpts.readoutFmt ? mkSvg('g', {}, g) : null;
        let badgeTxt = null;
        if (badge) {
          mkSvg('rect', { x: -86, y: -62, width: 172, height: 46, rx: 12, fill: pOpts.pillBg, stroke: pOpts.color, 'stroke-width': 2.5, 'data-vg-bg': '1' }, badge);
          badgeTxt = mkText(0, -31, '', { size: 24, color: '#fff', weight: 800 }, badge);
        }
        return {
          path, dot,
          update(progress, alpha) {
            const p = clamp(progress, 0, 1);
            const op = (alpha == null ? 1 : clamp(alpha)) * (p > 0.005 ? 1 : 0);
            path.style.strokeDashoffset = (L * (1 - p)).toFixed(2);
            path.setAttribute('opacity', op.toFixed(3));
            const cur = path.getPointAtLength(p * L);
            dot.setAttribute('cx', cur.x.toFixed(1)); dot.setAttribute('cy', cur.y.toFixed(1));
            dot.setAttribute('opacity', op.toFixed(3));
            if (badge && badgeTxt) {
              const idx = Math.min(pts.length - 1, Math.round(p * (pts.length - 1)));
              badgeTxt.textContent = pOpts.readoutFmt(pts[idx][0], pts[idx][1]);
              const bx = clamp(cur.x - 96, opts.x + 92, opts.x + opts.w - 92);
              const by = Math.max(opts.y + 56, cur.y - 28);
              badge.setAttribute('transform', `translate(${bx.toFixed(1)} ${by.toFixed(1)})`);
              badge.setAttribute('opacity', op.toFixed(3));
            }
          },
        };
      },
    };
  };

  /** Curly / architectural dimension brace between (x1,y1) and (x2,y2) with centered label. */
  MK.brace = function (parent, x1, y1, x2, y2, label, opts) {
    opts = Object.assign({ offset: 28, color: '#f9a619', textColor: '#f8fafc', size: 28 }, opts || {});
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const nx = (-dy / len) * opts.offset, ny = (dx / len) * opts.offset;
    const mx = (x1 + x2) / 2 + nx * 1.45, my = (y1 + y2) / 2 + ny * 1.45;
    const g = mkSvg('g', {}, parent);
    const d = `M ${x1} ${y1} Q ${x1 + nx} ${y1 + ny} ${(x1 + mx) / 2} ${(y1 + my) / 2} T ${mx} ${my} ` +
              `M ${x2} ${y2} Q ${x2 + nx} ${y2 + ny} ${(x2 + mx) / 2} ${(y2 + my) / 2} T ${mx} ${my}`;
    const path = mkSvg('path', { d, fill: 'none', stroke: opts.color, 'stroke-width': 3.5, 'stroke-linecap': 'round' }, g);
    const nLen = Math.hypot(nx, ny) || 1;
    const tx = mx + (nx / nLen) * 48, ty = my + (ny / nLen) * 34 + opts.size * 0.34;
    const txt = mkText(tx, ty, label || '', { size: opts.size, color: opts.textColor, weight: 800 }, g);
    return {
      g, txt,
      update(p) {
        const k = clamp(p);
        g.setAttribute('opacity', k.toFixed(3));
        g.setAttribute('transform', `translate(${mx} ${my}) scale(${lerp(0.85, 1, k).toFixed(3)}) translate(${-mx} ${-my})`);
      },
    };
  };

  /** Geometry angle marker (arc or right-angle square) at vertex (vx,vy) between rays to A and B. */
  MK.geoAngle = function (parent, vx, vy, ax, ay, bx, by, opts) {
    opts = Object.assign({ r: 44, label: '', color: '#38bdf8', rightAngle: false, size: 26 }, opts || {});
    const g = mkSvg('g', {}, parent);
    const a1 = Math.atan2(ay - vy, ax - vx), a2 = Math.atan2(by - vy, bx - vx);
    if (opts.rightAngle) {
      const ux1 = Math.cos(a1) * opts.r * 0.75, uy1 = Math.sin(a1) * opts.r * 0.75;
      const ux2 = Math.cos(a2) * opts.r * 0.75, uy2 = Math.sin(a2) * opts.r * 0.75;
      mkSvg('path', {
        d: `M ${vx + ux1} ${vy + uy1} L ${vx + ux1 + ux2} ${vy + uy1 + uy2} L ${vx + ux2} ${vy + uy2}`,
        fill: 'none', stroke: opts.color, 'stroke-width': 3,
      }, g);
    } else {
      const sx = vx + Math.cos(a1) * opts.r, sy = vy + Math.sin(a1) * opts.r;
      const ex = vx + Math.cos(a2) * opts.r, ey = vy + Math.sin(a2) * opts.r;
      let diff = a2 - a1;
      while (diff <= -Math.PI) diff += Math.PI * 2;
      while (diff > Math.PI) diff -= Math.PI * 2;
      const sweep = diff >= 0 ? 1 : 0;
      mkSvg('path', {
        d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${opts.r} ${opts.r} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
        fill: 'none', stroke: opts.color, 'stroke-width': 3.5,
      }, g);
      if (opts.label) {
        const mid = a1 + diff / 2;
        mkText(vx + Math.cos(mid) * (opts.r + 30), vy + Math.sin(mid) * (opts.r + 30) + 9, opts.label,
          { size: opts.size, color: opts.color, weight: 800 }, g);
      }
    }
    return { g, show: (a) => g.setAttribute('opacity', clamp(a).toFixed(3)) };
  };

  /** Magnifying zoom lens cutaway with callout leader line from target (tx,ty) to lens center (lx,ly). */
  MK.lens = function (parent, opts) {
    opts = Object.assign({ r: 135, stroke: '#f9a619', fill: '#0b192c', width: 5 }, opts || {});
    const rootSvg = parent.ownerSVGElement || parent;
    const defs = ensureDefs(rootSvg);
    const clipId = 'mk-lens-' + (++uid);
    const cp = mkSvg('clipPath', { id: clipId }, defs);
    mkSvg('circle', { cx: 0, cy: 0, r: opts.r }, cp);

    const root = mkSvg('g', {}, parent);
    const leader = mkSvg('line', { stroke: opts.stroke, 'stroke-width': 3, 'stroke-dasharray': '7 7' }, root);
    const targetDot = mkSvg('circle', { r: 8, fill: opts.stroke }, root);
    const lensG = mkSvg('g', {}, root);
    mkSvg('circle', { cx: 0, cy: 0, r: opts.r, fill: opts.fill, 'data-vg-bg': '1' }, lensG);
    const content = mkSvg('g', { 'clip-path': `url(#${clipId})` }, lensG);
    mkSvg('circle', { cx: 0, cy: 0, r: opts.r, fill: 'none', stroke: opts.stroke, 'stroke-width': opts.width, 'data-vg-bg': '1' }, lensG);
    return {
      root, content,
      update(tx, ty, lx, ly, openProgress) {
        const p = clamp(openProgress);
        root.setAttribute('opacity', (p > 0.01 ? clamp(p * 1.4) : 0).toFixed(3));
        targetDot.setAttribute('cx', tx); targetDot.setAttribute('cy', ty);
        const curX = lerp(tx, lx, p), curY = lerp(ty, ly, p);
        leader.setAttribute('x1', tx); leader.setAttribute('y1', ty);
        leader.setAttribute('x2', curX.toFixed(1)); leader.setAttribute('y2', curY.toFixed(1));
        lensG.setAttribute('transform', `translate(${curX.toFixed(1)} ${curY.toFixed(1)}) scale(${Math.max(0.02, p).toFixed(3)})`);
      },
    };
  };

  /** Circular arc gauge / meter with animated fill and numeric center label. */
  MK.gauge = function (parent, opts) {
    opts = Object.assign({ x: 540, y: 880, r: 120, min: 0, max: 100, unit: '%', label: '', color: '#38bdf8', track: 'rgba(148,163,184,.2)', textColor: '#f8fafc' }, opts || {});
    const g = mkSvg('g', { transform: `translate(${opts.x} ${opts.y})` }, parent);
    const C = 2 * Math.PI * opts.r * 0.75;
    const rot = 'rotate(135)';
    mkSvg('circle', { r: opts.r, fill: 'none', stroke: opts.track, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-dasharray': `${C.toFixed(1)} 9999`, transform: rot, 'data-vg-bg': '1' }, g);
    const arc = mkSvg('circle', { r: opts.r, fill: 'none', stroke: opts.color, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-dasharray': `0 9999`, transform: rot, 'data-vg-bg': '1' }, g);
    const valTxt = mkText(0, 14, '0' + opts.unit, { size: 52, color: opts.textColor, weight: 900 }, g);
    if (opts.label) mkText(0, opts.r + 36, opts.label, { size: 26, color: opts.textColor, weight: 700 }, g);
    return {
      g, valTxt,
      update(val, alpha, decimals) {
        const p = clamp((val - opts.min) / Math.max(1e-6, opts.max - opts.min));
        arc.setAttribute('stroke-dasharray', `${(C * p).toFixed(1)} 9999`);
        valTxt.textContent = val.toFixed(decimals || 0).replace('.', ',') + opts.unit;
        if (alpha != null) g.setAttribute('opacity', clamp(alpha).toFixed(3));
      },
    };
  };

  /** Physics / logic two-pan balance scale where pans stay upright as the beam tilts by `tiltDeg`. */
  MK.scaleBalance = function (parent, opts) {
    opts = Object.assign({ x: 540, y: 860, arm: 230, drop: 135, color: '#f9a619', postH: 210 }, opts || {});
    const g = mkSvg('g', { transform: `translate(${opts.x} ${opts.y})` }, parent);
    mkSvg('rect', { x: -110, y: opts.postH, width: 220, height: 18, rx: 9, fill: opts.color, 'data-vg-bg': '1' }, g);
    mkSvg('line', { x1: 0, y1: 0, x2: 0, y2: opts.postH, stroke: opts.color, 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
    mkSvg('circle', { cx: 0, cy: 0, r: 14, fill: opts.color }, g);
    const beam = mkSvg('line', { x1: -opts.arm, y1: 0, x2: opts.arm, y2: 0, stroke: opts.color, 'stroke-width': 9, 'stroke-linecap': 'round' }, g);

    function makePan() {
      const p = mkSvg('g', {}, g);
      mkSvg('line', { x1: 0, y1: 0, x2: -94, y2: opts.drop, stroke: 'rgba(248,250,252,.45)', 'stroke-width': 3, 'data-vg-bg': '1' }, p);
      mkSvg('line', { x1: 0, y1: 0, x2: 94, y2: opts.drop, stroke: 'rgba(248,250,252,.45)', 'stroke-width': 3, 'data-vg-bg': '1' }, p);
      mkSvg('path', { d: `M -104 ${opts.drop} Q 0 ${opts.drop + 26} 104 ${opts.drop}`, fill: 'none', stroke: opts.color, 'stroke-width': 7, 'stroke-linecap': 'round' }, p);
      const cargo = mkSvg('g', { transform: `translate(0 ${opts.drop - 8})` }, p);
      return { root: p, cargo };
    }
    const left = makePan(), right = makePan();
    const setTilt = (deg, alpha) => {
      const rad = (deg * Math.PI) / 180;
      const dx = Math.cos(rad) * opts.arm, dy = Math.sin(rad) * opts.arm;
      beam.setAttribute('x1', (-dx).toFixed(1)); beam.setAttribute('y1', (-dy).toFixed(1));
      beam.setAttribute('x2', dx.toFixed(1)); beam.setAttribute('y2', dy.toFixed(1));
      left.root.setAttribute('transform', `translate(${(-dx).toFixed(1)} ${(-dy).toFixed(1)})`);
      right.root.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      if (alpha != null) g.setAttribute('opacity', clamp(alpha).toFixed(3));
    };
    setTilt(0, 1);
    return { g, left: left.cargo, right: right.cargo, update: setTilt };
  };

  /** Node-and-signal system diagram (`nodes`: [{id, x, y, label, w, h, color}], `edges`: [{from, to}]). */
  MK.flowGraph = function (parent, nodes, edges, opts) {
    opts = Object.assign({ cardBg: '#0f172a', stroke: '#38bdf8', textColor: '#f8fafc', pulseColor: '#facc15' }, opts || {});
    const g = mkSvg('g', {}, parent);
    const edgeLayer = mkSvg('g', {}, g);
    const nodeLayer = mkSvg('g', {}, g);
    const byId = {};
    const nodeMap = {};

    (nodes || []).forEach((n) => {
      const w = n.w || 230, h = n.h || 84, col = n.color || opts.stroke;
      const ng = mkSvg('g', { transform: `translate(${n.x} ${n.y})` }, nodeLayer);
      mkSvg('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 18, fill: opts.cardBg, stroke: col, 'stroke-width': 3.5, 'data-vg-bg': '1' }, ng);
      mkText(0, 10, n.label || n.id, { size: n.size || 28, color: opts.textColor, weight: 800 }, ng);
      byId[n.id] = Object.assign({}, n, { w, h, el: ng });
      nodeMap[n.id] = ng;
    });

    const edgeItems = (edges || []).map((e) => {
      const a = byId[e.from], b = byId[e.to];
      if (!a || !b) return null;
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
      const sx = a.x + (dx / d) * (a.w / 2 + 6), sy = a.y + (dy / d) * (a.h / 2 + 6);
      const ex = b.x - (dx / d) * (b.w / 2 + 10), ey = b.y - (dy / d) * (b.h / 2 + 10);
      const path = mkSvg('path', { d: `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)}`, fill: 'none', stroke: e.color || opts.stroke, 'stroke-width': 4, 'stroke-linecap': 'round' }, edgeLayer);
      const L = path.getTotalLength() || 1;
      path.style.strokeDasharray = L;
      const dot = mkSvg('circle', { r: 7, fill: opts.pulseColor }, edgeLayer);
      return { path, dot, L };
    }).filter(Boolean);

    return {
      g, nodes: nodeMap,
      update(T, revealProgress, flowSpeed) {
        const p = clamp(revealProgress == null ? 1 : revealProgress);
        Object.keys(byId).forEach((id, idx) => {
          const n = byId[id];
          const lp = clamp((p * Object.keys(byId).length) - idx * 0.55);
          n.el.setAttribute('opacity', lp.toFixed(3));
          n.el.setAttribute('transform', `translate(${n.x} ${n.y}) scale(${lerp(0.84, 1, lp).toFixed(3)})`);
        });
        const spd = flowSpeed == null ? 0.55 : flowSpeed;
        edgeItems.forEach((it, idx) => {
          const ep = clamp((p * (edgeItems.length + 0.5)) - idx * 0.45);
          it.path.style.strokeDashoffset = (it.L * (1 - ep)).toFixed(2);
          it.path.setAttribute('opacity', ep.toFixed(3));
          const u = ((T * spd) + idx * 0.27) % 1;
          const pt = it.path.getPointAtLength(u * it.L);
          it.dot.setAttribute('cx', pt.x.toFixed(1)); it.dot.setAttribute('cy', pt.y.toFixed(1));
          it.dot.setAttribute('opacity', (ep > 0.8 ? 1 : 0).toFixed(3));
        });
      },
    };
  };
})();
