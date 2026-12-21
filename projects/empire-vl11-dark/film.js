/* Empire · 12 công thức Vật lý 11 — bản thử 10 s, nền tối.
 * Dựng bằng bộ lõi đạo diễn của repo (BF: stage/aurora/spotlight/particles/world3D camera/svgStage shaders/
 * maskLines/punchPill) — không dùng template Empire cũ. Mọi trạng thái là hàm của thời gian toàn video GT. */
(function () {
  const ENGINE = (document.querySelector('script[src*="bespoke-engine.js"]') || {}).src || '';
  const SHARED = ENGINE.replace(/bespoke-engine\.js.*$/, '');
  const LOGO = SHARED + '../../assets/brand/empire/logo-original.png';
  const MATH = "'STIX Two Text', 'Cambria Math', serif";
  const SANS = "'Be Vietnam Pro', sans-serif";
  const C = {
    ink: '#F4F2ED', muted: '#8E97A8', dim: 'rgba(244,242,237,.10)',
    gold: '#F7B32B', goldHi: '#FFD978', teal: '#2DD4BF', coral: '#FF6B57',
  };
  const AMP = 150, OY = 850, W = Math.PI, PX = 110, X0 = 200, PEN = 748, BX = 820, TOP = 590, BH = 92;
  const xAt = (T) => AMP * Math.cos(W * T);                 // A = 4 cm ↔ 150 px · T = 2 s · φ = 0 at GT = 0
  const paperX = (tau, T) => PEN - (T - tau) * PX;
  const win = (T, a, b) => (isFinite(a) && isFinite(b) ? BF.clamp((T - a) / (b - a)) : 0);

  BF.film({
    stage: {
      topbar: false,
      theme: {
        preset: 'midnight-stage',
        bg: '#06080D', surface: 'rgba(20, 26, 38, 0.78)', surfaceSolid: '#121826',
        ink: C.ink, muted: C.muted, accent: C.gold, accent2: C.teal, accent3: C.coral,
        border: 'rgba(255,255,255,0.10)', subColor: '#ffffff', subAccent: C.gold,
        layers: ['aurora', 'grid', 'vignette'], gridLine: 'rgba(255,255,255,0.028)',
        glow1: 'rgba(247,179,43,0.13)', glow2: 'rgba(45,212,191,0.10)', glow3: 'rgba(247,179,43,0.05)',
        pillBg: 'rgba(12,16,24,0.92)',
        customCss: `
          @font-face { font-family: 'STIX Two Text'; font-style: normal; font-weight: 400 700; src: url('${SHARED}fonts/STIXTwoText%5Bwght%5D.ttf') format('truetype'); }
          @font-face { font-family: 'STIX Two Text'; font-style: italic; font-weight: 400 700; src: url('${SHARED}fonts/STIXTwoText-Italic%5Bwght%5D.ttf') format('truetype'); }
          .bf-hl { color: #F7B32B; background: none !important; padding: 0 !important; margin: 0 !important; text-shadow: 0 0 2.4rem rgba(247,179,43,.45); }
          .pf-hud { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 40; pointer-events: none; }
          .pf-crown { filter: drop-shadow(0 0 1.6rem rgba(247,179,43,.55)); }
        `,
      },
    },

    build(F, stg) {
      VG.subtitles = false;
      const root = stg.root;
      const S = { dd1: F.S('dd1') };
      const spot = F.fx.spotlight(root, { x: 560, y: 830, r: 560, color: '45, 212, 191', alpha: 0.10 });
      const dust = F.fx.particles(root, { count: 14, zIndex: 3 });
      const world = F.world3D(root, { perspective: 1400 });
      const plane = world.plane({ x: 0, y: 0, w: 1080, h: 1920, z: 0 }).el;
      const st = F.svgStage(plane);
      const el = st.el, g = st.group;
      const goldText = F.shader('pf-goldtext', { type: 'linear', stops: ['#FFE7A3', '#F7B32B', '#C9780A'], x1: '0', y1: '0', x2: '0', y2: '1' });

      /* ---------- oscillator panel (world layer, camera can move it) ---------- */
      const osc = g();
      el('rect', { x: 60, y: 556, width: 960, height: 560, rx: 36, fill: 'rgba(255,255,255,0.035)', stroke: 'rgba(255,255,255,0.09)', 'stroke-width': 2, 'data-vg-bg': '1' }, osc);
      const lab = {};
      [[OY - AMP, '+A', 'A'], [OY, 'O', 'O'], [OY + AMP, '−A', 'mA']].forEach(([y, l, k]) => {
        el('line', { x1: X0, y1: y, x2: PEN, y2: y, stroke: k === 'O' ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.10)', 'stroke-width': 2, 'stroke-dasharray': k === 'O' ? '10 10' : '4 10' }, osc);
        lab[k] = el('text', { x: 150, y: y + 12, 'text-anchor': 'end', 'font-family': MATH, 'font-style': k === 'O' ? 'normal' : 'italic', 'font-size': 36, fill: C.muted }, osc);
        lab[k].textContent = l;
      });
      const brace = el('path', { d: `M178 ${OY} h-10 V${OY - AMP} h10`, fill: 'none', stroke: C.gold, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#bf-glow)', opacity: 0, 'data-vg-bg': '1' }, osc);
      const fade = el('linearGradient', { id: 'pf-trace', gradientUnits: 'userSpaceOnUse', x1: X0, y1: 0, x2: PEN, y2: 0 }, st.defs);
      el('stop', { offset: '0%', 'stop-color': C.teal, 'stop-opacity': 0.12 }, fade);
      el('stop', { offset: '70%', 'stop-color': C.teal, 'stop-opacity': 0.85 }, fade);
      el('stop', { offset: '100%', 'stop-color': '#B8FFF4', 'stop-opacity': 1 }, fade);
      const trace = el('path', { fill: 'none', stroke: 'url(#pf-trace)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#bf-glow)' }, osc);
      el('path', { d: `M${X0} 1066 H${PEN - 6} m-14 -9 l14 9 l-14 9`, fill: 'none', stroke: C.muted, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, osc);
      const tl = el('text', { x: PEN + 8, y: 1076, 'font-family': MATH, 'font-style': 'italic', 'font-size': 34, fill: C.muted }, osc); tl.textContent = 't';
      el('rect', { x: 752, y: 574, width: 136, height: 16, rx: 4, fill: 'url(#bf-sh-metal)' }, osc);
      for (let i = 0; i < 7; i++) el('line', { x1: 760 + i * 19, y1: 574, x2: 772 + i * 19, y2: 560, stroke: 'rgba(255,255,255,0.45)', 'stroke-width': 3, 'stroke-linecap': 'round' }, osc);
      const spring = el('path', { fill: 'none', stroke: 'url(#bf-sh-metal)', 'stroke-width': 5, 'stroke-linejoin': 'round' }, osc);
      const arm = el('line', { stroke: 'rgba(255,255,255,0.55)', 'stroke-width': 4, 'stroke-linecap': 'round' }, osc);
      const pen = el('circle', { r: 9, fill: '#D9FFF9', filter: 'url(#bf-glow)' }, osc);
      const block = g(osc);
      el('rect', { x: BX - 60, y: -BH / 2, width: 120, height: BH, rx: 16, fill: 'url(#bf-sh-gold)', filter: 'url(#bf-drop)' }, block);
      el('rect', { x: BX - 52, y: -BH / 2 + 6, width: 104, height: 18, rx: 9, fill: 'rgba(255,255,255,0.28)' }, block);
      const mt = el('text', { x: BX, y: 17, 'text-anchor': 'middle', 'font-family': MATH, 'font-style': 'italic', 'font-size': 48, fill: '#2A1A04' }, block); mt.textContent = 'm';

      /* period bracket + φ marker scroll with the paper; their labels stay readable (clamped) */
      const clip = el('clipPath', { id: 'pf-paper' }, st.defs);
      el('rect', { x: 196, y: 600, width: PEN - 196, height: 480 }, clip);
      const ann = g(osc, { 'clip-path': 'url(#pf-paper)' });
      const perPath = el('path', { fill: 'none', stroke: C.teal, 'stroke-width': 4, 'stroke-linecap': 'round', filter: 'url(#bf-glow)', opacity: 0, 'data-vg-bg': '1' }, ann);
      const perTxt = el('text', { y: 654, 'text-anchor': 'middle', 'font-family': MATH, 'font-size': 34, fill: C.teal, opacity: 0 }, osc);
      [['T', 1], [' = 2π/', 0], ['ω', 1]].forEach(([s, it]) => { const sp = el('tspan', it ? { 'font-style': 'italic' } : {}, perTxt); sp.textContent = s; });
      const phDot = el('circle', { r: 11, cy: OY - AMP, fill: C.coral, filter: 'url(#bf-glow)', opacity: 0 }, ann);
      const phTxt = el('text', { y: 654, 'text-anchor': 'middle', 'font-family': MATH, 'font-size': 34, fill: C.coral, opacity: 0 }, osc);
      [['φ', 1], [' = 0', 0]].forEach(([s, it]) => { const sp = el('tspan', it ? { 'font-style': 'italic' } : {}, phTxt); sp.textContent = s; });

      /* ---------- formula (world layer) ---------- */
      const parts = [['x', 1], [' = ', 0], ['A', 1], [' cos(', 0], ['ω', 1], ['t', 1], [' + ', 0], ['φ', 1], [')', 0]];
      const hiG = g();
      const fx = el('text', { x: 506, y: 1258, 'text-anchor': 'middle', 'font-family': MATH, 'font-size': 106, fill: C.ink }, st.svg);
      const spans = parts.map(([s, it]) => { const sp = el('tspan', it ? { 'font-style': 'italic' } : {}, fx); sp.textContent = s; return sp; });
      const KI = { A: 2, w: 4, p: 7 }, COL = { A: C.gold, w: C.teal, p: C.coral }, TXT = { A: 'biên độ', w: 'tần số góc', p: 'pha ban đầu' };
      const keys = ['A', 'w', 'p'];
      const hi = {}, pill = {}, pillT = {}, lead = {};
      keys.forEach((k) => {
        hi[k] = el('rect', { rx: 16, fill: COL[k], 'fill-opacity': 0.16, stroke: COL[k], 'stroke-opacity': 0.55, 'stroke-width': 2, opacity: 0, 'data-vg-bg': '1' }, hiG);
        lead[k] = el('path', { fill: 'none', stroke: COL[k], 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0, 'data-vg-bg': '1' }, st.svg);
        const pg = g(st.svg, { opacity: 0 });
        el('rect', { y: 1316, height: 54, rx: 27, fill: 'rgba(10,14,22,0.92)', stroke: COL[k], 'stroke-width': 2.5, 'data-vg-bg': '1' }, pg);
        const tx = el('text', { y: 1354, 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 800, 'font-size': 31, fill: COL[k] }, pg);
        tx.textContent = TXT[k];
        pill[k] = pg; pillT[k] = tx;
      });

      /* ---------- HUD (fixed, outside the camera) ---------- */
      const hud = F.svgStage(root); hud.svg.setAttribute('class', 'bf-svg-stage pf-hud');
      const H = hud.el, HG = hud.group;
      const crownG = HG(null, { class: 'pf-crown' });
      const crownSvg = H('svg', { viewBox: '102 765 294 246', overflow: 'hidden' }, crownG);
      H('image', { href: LOGO, width: 1875, height: 1875 }, crownSvg);
      const placeCrown = (x, y, w) => { crownSvg.setAttribute('x', x); crownSvg.setAttribute('y', y); crownSvg.setAttribute('width', w); crownSvg.setAttribute('height', (w * 246) / 294); };
      // cover (hook): giant gold 12 + what it is
      const cover = HG();
      const n12 = H('text', { x: 58, y: 536, 'font-family': SANS, 'font-weight': 900, 'font-size': 300, 'letter-spacing': -14, fill: goldText, filter: 'url(#bf-glow)' }, cover); n12.textContent = '12';
      [['CÔNG THỨC', 400, 66, C.ink, 900, 0], ['VẬT LÝ 11', 486, 66, C.ink, 900, 0], ['ÔN THI CUỐI KÌ 1', 540, 26, C.teal, 800, 3]].forEach(([s, y, fs, col, w, ls]) => {
        const t = H('text', { x: 470, y, 'font-family': SANS, 'font-weight': w, 'font-size': fs, 'letter-spacing': ls, fill: col }, cover); t.textContent = s;
      });
      // header (after hook): kicker, counter, progress
      const head = HG(null, { opacity: 0, class: 'bf-topbar' });
      const kick = H('text', { x: 158, y: 214, 'font-family': SANS, 'font-weight': 800, 'font-size': 26, 'letter-spacing': 2.6, fill: C.muted }, head); kick.textContent = 'VẬT LÝ 11 · CUỐI KÌ 1';
      const cnt = H('text', { x: 1008, y: 222, 'text-anchor': 'end', 'font-family': SANS, 'font-weight': 900, 'font-size': 62, fill: C.gold, filter: 'url(#bf-glow)' }, head);
      const cntN = H('tspan', {}, cnt); cntN.textContent = '01';
      const cntT = H('tspan', { 'font-size': 32, fill: C.muted, 'font-weight': 800 }, cnt); cntT.textContent = '/12';
      const segW = (936 - 8 * 11) / 12, segs = [];
      for (let i = 0; i < 12; i++) H('rect', { x: 72 + i * (segW + 8), y: 252, width: segW, height: 8, rx: 4, fill: 'rgba(255,255,255,0.10)', 'data-vg-bg': '1' }, head);
      const seg1 = H('rect', { x: 72, y: 252, width: 0, height: 8, rx: 4, fill: C.gold, filter: 'url(#bf-glow)', 'data-vg-bg': '1' }, head);
      // chip for the topic
      const chip = HG(null, { opacity: 0 });
      H('rect', { x: 72, y: 290, width: 184, height: 46, rx: 23, fill: 'rgba(45,212,191,0.12)', stroke: C.teal, 'stroke-width': 2, 'data-vg-bg': '1' }, chip);
      const chipT = H('text', { x: 164, y: 321, 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 800, 'font-size': 23, 'letter-spacing': 2.4, fill: C.teal }, chip); chipT.textContent = 'DAO ĐỘNG';
      // captions (ours: spoken words → symbols)
      const cap = makeCaption(hud, 1452);

      // title of the formula: repo maskLines (editorial masked reveal + highlighter)
      const title = F.type.maskLines(root, ['Phương trình', '*li độ*'], { x: 68, y: 352, w: 868, size: 62, gap: 4, t0: S.dd1 + 0.05, stagger: 0.12 });
      title.el.style.zIndex = '41';
      // save prompt: repo punchPill
      const save = F.hud.punchPill(root, { y: 1170, color: C.gold });

      const cue = (p, fb) => F.cueT('dd1', p, fb);
      const R = { x: cue('li độ', 1.2), eq: cue('bằng', 1.8), cos: cue('cos', 2.3), w: cue('ô mê ga', 2.7), p: cue('cộng', 3.3) };
      const HT = { A: cue('biên độ', 4.2), w: cue('tần số góc', 5.0), p: cue('pha ban đầu', 5.8) };
      const reveal = [R.x, R.eq, R.eq + 0.08, R.cos, R.w, R.w + 0.14, R.p, R.p + 0.12, R.p + 0.2];
      const peakBefore = (T) => 2 * Math.floor(T / 2);
      const tauPer = peakBefore(HT.w), tauPh = peakBefore(HT.p);
      const hook = F.scene('hook');
      const tSave = hook.start + (hook.voice_offset || 0) + 0.9;

      return { world, spot, dust, S, osc: { brace, lab, trace, spring, arm, pen, block }, perPath, perTxt, phDot, phTxt,
        fx, spans, parts, keys, hi, pill, pillT, lead, KI, COL, reveal, HT, tauPer, tauPh,
        placeCrown, cover, head, seg1, cntN, chip, cap, title, save, tSave };
    },

    frame(F, s, GT, t, stg) {
      const S1 = s.S.dd1;
      /* camera: open close on the oscillator, settle; slow push during the formula */
      s.world.camera(GT, [
        { t: 0, x: 24, y: -30, z: 0, scale: 1.06 },
        { t: 1.3, x: 0, y: 0, z: 0, scale: 1.0, ease: 'expo' },
        { t: S1 - 0.2, x: 0, y: 0, z: 0, scale: 1.0 },
        { t: S1 + 0.6, x: 0, y: -10, z: 0, scale: 1.015, ease: 'expo' },
        { t: BF.total, x: 0, y: -14, z: 0, scale: 1.03 },
      ]);
      s.spot.set(560 + Math.sin(GT * 0.7) * 30, 830, 560, '45, 212, 191', 0.10);
      s.dust.update(GT, { mode: 'bokeh', color: '#F7B32B', alpha: 0.09 });

      /* oscillator */
      const o = s.osc, X = xAt(GT), by = OY - X, top = by - BH / 2;
      o.block.setAttribute('transform', `translate(0 ${by.toFixed(2)})`);
      const n = 11, lead = 12, y0 = TOP + lead, y1 = top - lead, dy = (y1 - y0) / n;
      let d = `M${BX} ${TOP} V${y0}`;
      for (let i = 0; i < n; i++) d += ` L${BX + (i % 2 ? -24 : 24)} ${(y0 + dy * (i + 0.5)).toFixed(2)}`;
      o.spring.setAttribute('d', d + ` L${BX} ${y1.toFixed(2)} V${top.toFixed(2)}`);
      o.arm.setAttribute('x1', BX - 60); o.arm.setAttribute('x2', PEN); o.arm.setAttribute('y1', by); o.arm.setAttribute('y2', by);
      o.pen.setAttribute('cx', PEN); o.pen.setAttribute('cy', by.toFixed(2));
      let p = '';
      for (let x = X0; x <= PEN; x += 4) p += (p ? ' L' : 'M') + x + ' ' + (OY - xAt(GT - (PEN - x) / PX)).toFixed(2);
      o.trace.setAttribute('d', p);

      /* hook → content hand-off */
      const h = BF.ease(win(GT, S1 - 0.55, S1 - 0.05));
      s.cover.setAttribute('opacity', (1 - h).toFixed(3));
      s.cover.setAttribute('transform', `translate(0 ${(-40 * h).toFixed(1)})`);
      s.placeCrown(72, 160 + 6 * h, 118 - 52 * h);
      s.head.setAttribute('opacity', h.toFixed(3));
      const segP = BF.easeOut(win(GT, S1 + 0.1, S1 + 0.8));
      s.seg1.setAttribute('width', ((936 - 88) / 12 * segP).toFixed(1));
      s.cntN.setAttribute('font-size', (62 * (1 + 0.22 * Math.sin(Math.PI * BF.clamp((GT - S1) / 0.35)))).toFixed(1));
      const ci = BF.easeOut(win(GT, S1, S1 + 0.35));
      s.chip.setAttribute('opacity', ci.toFixed(3));
      s.title.update(GT);
      s.save.set(GT, GT < S1 - 0.05 ? 'Lưu lại · ôn dần trước giờ thi' : '', s.tSave, '#F7B32B');
      if (GT >= S1 - 0.55 && GT < S1 - 0.05) s.save.pill.style.opacity = String((1 - h).toFixed(3));

      /* formula built word by word */
      s.fx.setAttribute('opacity', GT >= s.reveal[0] - 0.01 ? '1' : '0');
      s.parts.forEach((pt, i) => s.spans[i].setAttribute('fill-opacity', BF.easeOut(win(GT, s.reveal[i], s.reveal[i] + 0.22)).toFixed(3)));
      const on = {}; s.keys.forEach((k) => { on[k] = BF.easeOut(win(GT, s.HT[k], s.HT[k] + 0.3)); });
      const box = (i) => {
        const str = s.parts[i][0]; let off = 0; for (let j = 0; j < i; j++) off += s.parts[j][0].length;
        let a = Infinity, b = -Infinity, tp = Infinity, bt = -Infinity;
        for (let j = 0; j < str.length; j++) {
          if (str[j] === ' ') continue;
          const r = s.fx.getExtentOfChar(off + j);
          a = Math.min(a, r.x); b = Math.max(b, r.x + r.width); tp = Math.min(tp, r.y); bt = Math.max(bt, r.y + r.height);
        }
        return { a, b, tp, bt, c: (a + b) / 2 };
      };
      const bx = {}, ws = {}; s.keys.forEach((k) => { bx[k] = box(s.KI[k]); ws[k] = s.pillT[k].getComputedTextLength() + 40; });
      const xs = s.keys.map((k) => bx[k].c), wv = s.keys.map((k) => ws[k]);
      for (let i = 1; i < xs.length; i++) { const need = xs[i - 1] + (wv[i - 1] + wv[i]) / 2 + 14; if (xs[i] < need) xs[i] = need; }
      const over = xs[2] + wv[2] / 2 - 925; if (over > 0) for (let i = 0; i < 3; i++) xs[i] -= over;
      for (let i = 1; i >= 0; i--) { const lim = xs[i + 1] - (wv[i] + wv[i + 1]) / 2 - 14; if (xs[i] > lim) xs[i] = lim; }
      const lo = 72 + wv[0] / 2; if (xs[0] < lo) { const dd = lo - xs[0]; for (let i = 0; i < 3; i++) xs[i] += dd; }
      s.keys.forEach((k, i) => {
        const b = bx[k], op = on[k], sc = 0.75 + 0.25 * BF.spring(GT, s.HT[k], { stiffness: 260, damping: 16 });
        const w = (b.b - b.a + 26) * sc, hh = (b.bt - b.tp + 8) * sc;
        s.hi[k].setAttribute('x', (b.c - w / 2).toFixed(1)); s.hi[k].setAttribute('y', ((b.tp + b.bt) / 2 - hh / 2).toFixed(1));
        s.hi[k].setAttribute('width', w.toFixed(1)); s.hi[k].setAttribute('height', hh.toFixed(1)); s.hi[k].setAttribute('opacity', op.toFixed(3));
        s.spans[s.KI[k]].setAttribute('fill', op > 0.5 ? s.COL[k] : C.ink);
        const rect = s.pill[k].firstChild;
        rect.setAttribute('x', (xs[i] - wv[i] / 2).toFixed(1)); rect.setAttribute('width', wv[i].toFixed(1));
        s.pillT[k].setAttribute('x', xs[i].toFixed(1));
        const nx = s.keys[i + 1], pOp = op * (nx ? 1 - BF.easeOut(win(GT, s.HT[nx] - 0.1, s.HT[nx] + 0.15)) : 1);
        s.pill[k].setAttribute('opacity', pOp.toFixed(3));
        s.pill[k].setAttribute('transform', `translate(0 ${((1 - op) * 14).toFixed(1)})`);
        s.lead[k].setAttribute('d', `M${b.c.toFixed(1)} 1294 L${xs[i].toFixed(1)} 1316`); s.lead[k].setAttribute('opacity', pOp.toFixed(3));
      });

      /* graph annotations, one at a time */
      const oA = on.A * (1 - BF.easeOut(win(GT, s.HT.w - 0.1, s.HT.w + 0.2)));
      o.brace.setAttribute('opacity', oA.toFixed(3));
      o.lab.A.setAttribute('fill', oA > 0.5 ? C.gold : C.muted);
      const oW = on.w * (1 - BF.easeOut(win(GT, s.HT.p - 0.1, s.HT.p + 0.2)));
      const xa = paperX(s.tauPer - 2, GT), xb = paperX(s.tauPer, GT);
      s.perPath.setAttribute('d', `M${xa.toFixed(1)} 690 V676 H${xb.toFixed(1)} V690`);
      s.perPath.setAttribute('opacity', oW.toFixed(3));
      const pw = s.perTxt.getComputedTextLength() / 2;
      s.perTxt.setAttribute('x', BF.clamp((xa + xb) / 2, 204 + pw, 900 - pw).toFixed(1));
      s.perTxt.setAttribute('opacity', (oW * win(xb, 196, 260)).toFixed(3));
      const xp = paperX(s.tauPh, GT), qw = s.phTxt.getComputedTextLength() / 2;
      s.phDot.setAttribute('cx', xp.toFixed(1)); s.phDot.setAttribute('opacity', on.p.toFixed(3));
      s.phTxt.setAttribute('x', BF.clamp(xp, 204 + qw, 900 - qw).toFixed(1));
      s.phTxt.setAttribute('opacity', (on.p * win(xp, 196, 260)).toFixed(3));

      s.cap(GT);
    },
  });

  /* Captions from every scene's word timings; spoken forms become symbols (ô mê ga → ω, phi → φ, mười một → 11). */
  function makeCaption(hud, y) {
    const RULES = [[['ô', 'mê', 'ga'], 'ω'], [['mười', 'hai'], '12'], [['mười', 'một'], '11'], [['phi'], 'φ']];
    const toks = [];
    BF.scenes.forEach((sc) => {
      const w = sc.words || [], base = sc.start || 0;
      for (let i = 0; i < w.length;) {
        let hit = null;
        for (const [seq, sym] of RULES) if (seq.every((q, j) => w[i + j] && VG.norm(w[i + j].text) === VG.norm(q))) { hit = [seq.length, sym]; break; }
        if (!hit && VG.norm(w[i].text) === 'một' && i > 0 && VG.norm(w[i - 1].text) === 'kì') hit = [1, '1'];
        const k = hit ? hit[0] : 1, last = w[i + k - 1];
        const punct = (last.text.match(/[.,:;!?…]+$/) || [''])[0];
        toks.push({ text: hit ? hit[1] + punct : w[i].text, t0: base + w[i].t0, t1: base + last.t1 });
        i += k;
      }
    });
    const chunks = []; let cur = [];
    toks.forEach((tk) => {
      cur.push(tk);
      if ((/[.,:;!?…]$/.test(tk.text) && cur.length >= 2) || cur.map((x) => x.text).join(' ').length > 30) { chunks.push(cur); cur = []; }
    });
    if (cur.length) chunks.push(cur);
    const capG = hud.el('g', { class: 'vg-caption-layer' });
    const els = chunks.map((ch) => {
      const tx = hud.el('text', { x: 506, y, 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 800, 'font-size': 46, fill: C.ink, opacity: 0, style: 'paint-order: stroke; stroke: rgba(0,0,0,.55); stroke-width: 8px;' }, capG);
      const spans = ch.map((tk, i) => { const sp = hud.el('tspan', {}, tx); sp.textContent = (i ? ' ' : '') + tk.text; return sp; });
      return { tx, spans, ch };
    });
    return (T) => {
      els.forEach((e, i) => {
        const a = e.ch[0].t0 - 0.05, b = i + 1 < els.length ? els[i + 1].ch[0].t0 - 0.05 : e.ch[e.ch.length - 1].t1 + 0.8;
        const on = T >= a && T < b;
        e.tx.setAttribute('opacity', on ? BF.easeOut((T - a) / 0.12).toFixed(3) : 0);
        e.spans.forEach((sp, j) => sp.setAttribute('fill', T >= e.ch[j].t0 && T < e.ch[j].t1 + 0.05 ? C.gold : C.ink));
      });
    };
  }
})();
