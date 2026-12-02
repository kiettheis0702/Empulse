/* Empire · Vật lý 11 ôn thi — new "lab paper" design, written for this video only (no template kit).
 * Loaded by custom/<scene>.html. Everything is a pure function of GLOBAL video time T, so the
 * oscillator and its paper trace run continuously across scene cuts. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const C = {
    paper: '#F3EFE6', card: '#FFFDF8', ink: '#15171C', muted: '#7A766D', faint: 'rgba(21,23,28,.12)',
    gold: '#F6A11A', goldText: '#B4640A', teal: '#0C8587', coral: '#D9472F',
  };
  const MATH = "'STIX Two Text', 'Cambria Math', serif";
  const SANS = "'Be Vietnam Pro', sans-serif";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const PF = (window.PF = { C, MATH, SANS, clamp });
  PF.at = (t, a, b) => (isFinite(a) && isFinite(b) ? clamp((t - a) / (b - a), 0, 1) : 0);
  PF.ease = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  PF.back = (x) => { x = clamp(x, 0, 1); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  PF.el = (tag, attrs, parent, text) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  };
  PF.start = () => { const s = (VG.timeline || []).find((x) => x.id === VG.scene.id); return s ? s.start : 0; };
  PF.time = (phrase, fallback) => { const v = VG.timeOf(phrase); return v == null ? fallback : v; };
  PF.root = () => { const s = PF.el('svg', { viewBox: '0 0 1080 1920', class: 'pf-root' }); document.body.appendChild(s); return s; };

  /* Crown only: the original logo artwork cropped to the crown (no redraw). */
  PF.crown = (parent, x, y, w) => {
    const s = PF.el('svg', { viewBox: '102 765 294 246', overflow: 'hidden' }, parent);
    PF.el('image', { href: window.PF_LOGO, width: 1875, height: 1875 }, s);
    s.place = (x2, y2, w2) => { s.setAttribute('x', x2); s.setAttribute('y', y2); s.setAttribute('width', w2); s.setAttribute('height', (w2 * 246) / 294); };
    s.place(x, y, w);
    return s;
  };

  /* Header used after the hook: crown + kicker (left), counter + 12-segment progress (right). */
  PF.header = (svg, idx, total) => {
    const g = PF.el('g', {}, svg);
    const crown = PF.crown(g, 72, 170, 76);
    PF.el('text', { x: 166, y: 220, 'font-family': SANS, 'font-weight': 800, 'font-size': 28, 'letter-spacing': 2.4, fill: C.ink }, g, 'VẬT LÝ 11 · ÔN CUỐI KÌ 1');
    const cnt = PF.el('text', { x: 1008, y: 226, 'text-anchor': 'end', 'font-family': SANS, 'font-weight': 900, 'font-size': 64, fill: C.gold }, g);
    const n = PF.el('tspan', {}, cnt, String(idx).padStart(2, '0'));
    PF.el('tspan', { 'font-size': 34, fill: C.muted, 'font-weight': 800 }, cnt, '/' + total);
    const segs = [];
    const x0 = 72, x1 = 1008, gap = 8, w = (x1 - x0 - gap * (total - 1)) / total;
    for (let i = 0; i < total; i++) {
      PF.el('rect', { x: x0 + i * (w + gap), y: 254, width: w, height: 8, rx: 4, fill: C.faint, 'data-vg-bg': 1 }, g);
      if (i < idx) segs.push(PF.el('rect', { x: x0 + i * (w + gap), y: 254, width: 0, height: 8, rx: 4, fill: C.gold, 'data-vg-bg': 1 }, g));
    }
    return { g, crown, num: n, fill: (p) => segs.forEach((r) => r.setAttribute('width', (w * clamp(p, 0, 1)).toFixed(1))) };
  };

  /* Spring–mass oscillator with a chart-recorder trace. Paper scrolls left, newest point at the pen. */
  const AMP = 150, OY = 850, W = Math.PI, PX = 110, X0 = 200, PEN = 748, BX = 820, TOP = 590, BH = 92;
  PF.OSC = { AMP, OY, W, PX, X0, PEN };
  PF.xAt = (T) => AMP * Math.cos(W * T);             // A = 4 cm ↔ 150 px, period 2 s, φ = 0 at T = 0
  PF.paperX = (tau, T) => PEN - (T - tau) * PX;      // where a moment tau sits on the paper at time T
  PF.osc = (svg) => {
    const g = PF.el('g', {}, svg);
    PF.el('rect', { x: 60, y: 556, width: 960, height: 560, rx: 32, fill: C.card, stroke: C.faint, 'stroke-width': 2, 'data-vg-bg': 1 }, g);
    const lab = {};
    [[OY - AMP, '+A', 'A'], [OY, 'O', 'O'], [OY + AMP, '−A', 'm']].forEach(([y, l, k]) => {
      PF.el('line', { x1: X0, y1: y, x2: PEN, y2: y, stroke: k === 'O' ? 'rgba(21,23,28,.38)' : C.faint, 'stroke-width': 2, 'stroke-dasharray': k === 'O' ? '10 10' : '4 10' }, g);
      lab[k] = PF.el('text', { x: 150, y: y + 12, 'text-anchor': 'end', 'font-family': MATH, 'font-style': k === 'O' ? 'normal' : 'italic', 'font-size': 36, fill: C.muted }, g, l);
    });
    const brace = PF.el('path', { d: `M178 ${OY} h-10 V${OY - AMP} h10`, fill: 'none', stroke: C.gold, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, g);
    const trace = PF.el('path', { fill: 'none', stroke: C.teal, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    // time axis
    PF.el('path', { d: `M${X0} 1066 H${PEN - 6} m-14 -9 l14 9 l-14 9`, fill: 'none', stroke: C.muted, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    PF.el('text', { x: PEN + 8, y: 1076, 'font-family': MATH, 'font-style': 'italic', 'font-size': 34, fill: C.muted }, g, 't');
    // support, spring, block, pen
    PF.el('rect', { x: 752, y: 574, width: 136, height: 16, rx: 3, fill: C.ink }, g);
    for (let i = 0; i < 7; i++) PF.el('line', { x1: 760 + i * 19, y1: 574, x2: 772 + i * 19, y2: 560, stroke: C.ink, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
    const spring = PF.el('path', { fill: 'none', stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
    const arm = PF.el('line', { stroke: C.ink, 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
    const pen = PF.el('circle', { r: 8, fill: C.teal, stroke: C.card, 'stroke-width': 3 }, g);
    const block = PF.el('g', {}, g);
    PF.el('rect', { x: BX - 60, y: -BH / 2, width: 120, height: BH, rx: 14, fill: C.gold, stroke: C.ink, 'stroke-width': 4 }, block);
    PF.el('text', { x: BX, y: 16, 'text-anchor': 'middle', 'font-family': MATH, 'font-style': 'italic', 'font-size': 46, fill: C.ink }, block, 'm');
    // live readout
    const ro = PF.el('text', { x: 104, y: 608, 'font-family': MATH, 'font-size': 38, fill: C.ink }, g);
    PF.el('tspan', { 'font-style': 'italic' }, ro, 'x');
    const rv = PF.el('tspan', {}, ro, ' = +4,0 cm');
    const update = (T) => {
      const X = PF.xAt(T), by = OY - X, top = by - BH / 2;
      block.setAttribute('transform', `translate(0 ${by.toFixed(2)})`);
      const n = 11, lead = 12, y0 = TOP + lead, y1 = top - lead, dy = (y1 - y0) / n;
      let d = `M${BX} ${TOP} V${y0}`;
      for (let i = 0; i < n; i++) d += ` L${BX + (i % 2 ? -24 : 24)} ${(y0 + dy * (i + 0.5)).toFixed(2)}`;
      spring.setAttribute('d', d + ` L${BX} ${y1.toFixed(2)} V${top.toFixed(2)}`);
      arm.setAttribute('x1', BX - 60); arm.setAttribute('x2', PEN); arm.setAttribute('y1', by); arm.setAttribute('y2', by);
      pen.setAttribute('cx', PEN); pen.setAttribute('cy', by.toFixed(2));
      let p = '';
      for (let x = X0; x <= PEN; x += 4) {
        const tau = T - (PEN - x) / PX;
        p += (p ? ' L' : 'M') + x + ' ' + (OY - PF.xAt(tau)).toFixed(2);
      }
      trace.setAttribute('d', p);
      let v = 4 * Math.cos(W * T); if (Math.abs(v) < 0.05) v = 0;
      rv.textContent = ' = ' + (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1).replace('.', ',') + ' cm';
    };
    return { g, update, brace, lab, ro };
  };

  /* Captions written by us (not runtime subtitles): spoken words → symbols, 1 line, active word gold. */
  const RULES = [[['ô', 'mê', 'ga'], 'ω'], [['mười', 'hai'], '12'], [['mười', 'một'], '11'], [['phi'], 'φ']];
  PF.caption = (svg, y) => {
    const w = VG.words || [];
    const toks = [];
    for (let i = 0; i < w.length;) {
      let hit = null;
      for (const [seq, sym] of RULES) {
        if (seq.every((s, j) => w[i + j] && VG.norm(w[i + j].text) === VG.norm(s))) { hit = [seq.length, sym]; break; }
      }
      if (!hit && VG.norm(w[i].text) === 'một' && i > 0 && VG.norm(w[i - 1].text) === 'kì') hit = [1, '1'];
      if (hit) {
        const last = w[i + hit[0] - 1];
        const punct = (last.text.match(/[.,:;!?…]+$/) || [''])[0];
        toks.push({ text: hit[1] + punct, t0: w[i].t0, t1: last.t1 }); i += hit[0];
      } else { toks.push({ text: w[i].text, t0: w[i].t0, t1: w[i].t1 }); i++; }
    }
    const chunks = []; let cur = [];
    toks.forEach((t) => {
      cur.push(t);
      const len = cur.map((x) => x.text).join(' ').length;
      if ((/[.,:;!?…]$/.test(t.text) && cur.length >= 2) || len > 30) { chunks.push(cur); cur = []; }
    });
    if (cur.length) chunks.push(cur);
    const g = PF.el('g', {}, svg);
    const els = chunks.map((ch) => {
      const tx = PF.el('text', { x: 506, y, 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 700, 'font-size': 44, fill: C.ink, opacity: 0 }, g);
      const spans = ch.map((t, i) => PF.el('tspan', {}, tx, (i ? ' ' : '') + t.text));
      return { tx, spans, ch };
    });
    return (t) => {
      els.forEach((e, i) => {
        const a = e.ch[0].t0 - 0.05, b = i + 1 < els.length ? els[i + 1].ch[0].t0 - 0.05 : e.ch[e.ch.length - 1].t1 + 0.8;
        const on = t >= a && t < b;
        e.tx.setAttribute('opacity', on ? PF.ease(PF.at(t, a, a + 0.12)) : 0);
        e.spans.forEach((s, j) => s.setAttribute('fill', t >= e.ch[j].t0 && t < e.ch[j].t1 + 0.05 ? C.goldText : C.ink));
      });
    };
  };
})();
