/* Empire · 12 công thức + 12 cái bẫy — Vật lý 11 (bản xem thử 1 phút: mở đầu + công thức 01–03).
 * Bộ lõi đạo diễn của repo (BF + world3D + svgStage shaders + maskLines + punchPill + particles burst).
 * Một con lắc lò xo chạy liền suốt video; mọi trạng thái là hàm của thời gian toàn video GT. */
(function () {
  const ENGINE = (document.querySelector('script[src*="bespoke-engine.js"]') || {}).src || '';
  const SHARED = ENGINE.replace(/bespoke-engine\.js.*$/, '');
  const LOGO = SHARED + '../../assets/brand/empire/logo-original.png';
  const MATH = "'STIX Two Text', 'Cambria Math', serif";
  const SANS = "'Be Vietnam Pro', sans-serif";
  const C = { ink: '#F4F2ED', muted: '#8E97A8', gold: '#F7B32B', teal: '#2DD4BF', coral: '#FF6B57' };
  const AMP = 150, OY = 850, W = Math.PI, PX = 110, X0 = 200, PEN = 748, BX = 820, TOP = 590, BH = 92;
  const xAt = (T) => AMP * Math.cos(W * T);              // A = 4 cm ↔ 150 px · T = 2 s · φ = 0 at GT = 0
  const paperX = (tau, T) => PEN - (T - tau) * PX;
  const win = (T, a, b) => (isFinite(a) && isFinite(b) ? BF.clamp((T - a) / (b - a)) : 0);
  const peakBefore = (T) => 2 * Math.floor(T / 2);

  /* Per-formula design. reveal[i] = [cue phrase, offset] for parts[i]. */
  const FORMS = {
    f01: {
      n: 1, title: ['Phương trình', '*li độ*'], size: 104,
      parts: [['x', 1], [' = '], ['A', 1], [' cos('], ['ω', 1], ['t', 1], [' + '], ['φ', 1], [')']],
      reveal: [['ích', 0], ['bằng', 0], ['bằng', 0.08], ['cốt', 0], ['ô mê ga', 0], ['ô mê ga', 0.16], ['cộng', 0], ['cộng', 0.12], ['cộng', 0.2]],
      keys: [{ i: 2, col: C.gold, label: 'biên độ', cue: 'biên độ' }, { i: 7, col: C.coral, label: 'pha ban đầu', cue: 'pha ban đầu' }],
      trap: [['−', 0], ['A', 1], [' cos ', 0], ['ω', 1], ['t', 1], ['  →  ', 0], ['φ', 1], [' = π', 0]],
    },
    f02: {
      n: 2, title: ['Chu kì,', '*tần số*'], size: 100,
      parts: [['ω', 1], [' = '], ['2π'], ['/'], ['T', 1], [' = '], ['2π'], ['f', 1]],
      reveal: [['ô mê ga', 0], ['hai pi trên tê', -0.1], ['hai pi trên tê', 0.05], ['hai pi trên tê', 0.3], ['hai pi trên tê', 0.5], ['hai pi ép', -0.12], ['hai pi ép', 0], ['hai pi ép', 0.3]],
      keys: [{ i: 0, col: C.teal, label: 'rad/s', cue: 'ra đi an' }, { i: 7, col: C.gold, label: 'Hz', cue: 'héc' }],
      trap: [['ω', 1], [' ≠ ', 0], ['f', 1], ['   ·   ', 0], ['ω', 1], [' = 2π', 0], ['f', 1]],
    },
    f03: {
      n: 3, title: ['Vận tốc,', '*gia tốc*'], size: 96,
      parts: [['v', 1], ['max', 0, 'sub'], [' = ', 0, 'up'], ['ω', 1], ['A', 1], ['      '], ['a', 1], [' = −'], ['ω', 1], ['2', 0, 'sup'], ['x', 1, 'down']],
      reveal: [['vận tốc', 0], ['vận tốc', 0.05], ['bằng ô mê ga', 0], ['bằng ô mê ga', 0.15], ['bằng ô mê ga', 0.45], ['gia tốc', 0], ['gia tốc', 0], ['trừ', 0], ['trừ', 0.15], ['trừ', 0.45], ['trừ', 0.75]],
      keys: [{ i: 1, col: C.teal, label: 'ở VTCB', cue: 'vị trí cân bằng', box: [0, 4] }, { i: 6, col: C.coral, label: 'hướng về VTCB', cue: 'luôn hướng', box: [6, 10] }],
      trap: [['Ở biên: ', 0, 'sans'], ['v', 1], [' = 0,  |', 0], ['a', 1], ['| max', 0]],
    },
  };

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
      const spot = F.fx.spotlight(root, { x: 560, y: 830, r: 560, color: '45, 212, 191', alpha: 0.10 });
      const dust = F.fx.particles(root, { count: 14, zIndex: 3 });
      const world = F.world3D(root, { perspective: 1400 });
      const plane = world.plane({ x: 0, y: 0, w: 1080, h: 1920, z: 0 }).el;
      const st = F.svgStage(plane);
      const el = st.el, g = st.group;
      const goldText = F.shader('pf-goldtext', { type: 'linear', stops: ['#FFE7A3', '#F7B32B', '#C9780A'], x1: '0', y1: '0', x2: '0', y2: '1' });
      const has = (id) => !!F.scene(id);
      const S = (id) => F.S(id), E = (id) => F.E(id);
      const cue = (id, p, fb) => F.cueT(id, p, fb);

      /* ---------- oscillator panel ---------- */
      const osc = g();
      el('rect', { x: 60, y: 556, width: 960, height: 560, rx: 36, fill: 'rgba(255,255,255,0.035)', stroke: 'rgba(255,255,255,0.09)', 'stroke-width': 2, 'data-vg-bg': '1' }, osc);
      const lines = {}, lab = {};
      [[OY - AMP, '+A', 'p'], [OY, 'O', 'O'], [OY + AMP, '−A', 'n']].forEach(([y, l, k]) => {
        lines[k] = el('line', { x1: X0, y1: y, x2: PEN, y2: y, stroke: k === 'O' ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.10)', 'stroke-width': 2, 'stroke-dasharray': k === 'O' ? '10 10' : '4 10' }, osc);
        lab[k] = el('text', { x: 150, y: y + 12, 'text-anchor': 'end', 'font-family': MATH, 'font-style': k === 'O' ? 'normal' : 'italic', 'font-size': 36, fill: C.muted }, osc);
        lab[k].textContent = l;
      });
      const glowLine = (y, col) => el('line', { x1: X0, y1: y, x2: PEN, y2: y, stroke: col, 'stroke-width': 4, filter: 'url(#bf-glow)', opacity: 0, 'data-vg-bg': '1' }, osc);
      const glowO = glowLine(OY, C.teal), glowP = glowLine(OY - AMP, C.coral), glowN = glowLine(OY + AMP, C.coral);
      const brace = el('path', { d: `M178 ${OY} h-10 V${OY - AMP} h10`, fill: 'none', stroke: C.gold, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', filter: 'url(#bf-glow)', opacity: 0, 'data-vg-bg': '1' }, osc);
      const fade = el('linearGradient', { id: 'pf-trace', gradientUnits: 'userSpaceOnUse', x1: X0, y1: 0, x2: PEN, y2: 0 }, st.defs);
      el('stop', { offset: '0%', 'stop-color': C.teal, 'stop-opacity': 0.12 }, fade);
      el('stop', { offset: '70%', 'stop-color': C.teal, 'stop-opacity': 0.85 }, fade);
      el('stop', { offset: '100%', 'stop-color': '#B8FFF4', 'stop-opacity': 1 }, fade);
      const clip = el('clipPath', { id: 'pf-paper' }, st.defs);
      el('rect', { x: 196, y: 600, width: PEN - 196, height: 480 }, clip);
      const ghost = el('path', { fill: 'none', stroke: C.coral, 'stroke-width': 4, 'stroke-dasharray': '12 10', 'stroke-linecap': 'round', opacity: 0, 'clip-path': 'url(#pf-paper)', 'data-vg-bg': '1' }, osc);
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
      // period bracket (f02)
      const ann = g(osc, { 'clip-path': 'url(#pf-paper)' });
      const perPath = el('path', { fill: 'none', stroke: C.teal, 'stroke-width': 4, 'stroke-linecap': 'round', filter: 'url(#bf-glow)', opacity: 0, 'data-vg-bg': '1' }, ann);
      const perTxt = el('text', { y: 654, 'text-anchor': 'middle', 'font-family': MATH, 'font-size': 36, fill: C.teal, opacity: 0 }, osc);
      [['T', 1], [' = 2 s', 0]].forEach(([s, it]) => { const sp = el('tspan', it ? { 'font-style': 'italic' } : {}, perTxt); sp.textContent = s; });
      // live v / a meters (f03)
      const meters = g(osc, { opacity: 0 });
      const meter = (y, name, col) => {
        const t = el('text', { x: 104, y: y + 13, 'font-family': MATH, 'font-style': 'italic', 'font-size': 38, fill: col }, meters); t.textContent = name;
        el('rect', { x: 140, y: y - 6, width: 240, height: 12, rx: 6, fill: 'rgba(255,255,255,0.08)', 'data-vg-bg': '1' }, meters);
        return el('rect', { x: 140, y: y - 6, width: 0, height: 12, rx: 6, fill: col, filter: 'url(#bf-glow)', 'data-vg-bg': '1' }, meters);
      };
      const mV = meter(610, 'v', C.teal), mA = meter(652, 'a', C.coral);

      /* ---------- formulas, labels, traps (one set per formula scene) ---------- */
      const sets = {};
      Object.keys(FORMS).filter(has).forEach((id) => {
        const D = FORMS[id];
        const grp = g(st.svg, { opacity: 0 });
        const hiG = g(grp);
        const fx = el('text', { x: 506, y: 1232, 'text-anchor': 'middle', 'font-family': MATH, 'font-size': D.size, fill: C.ink, style: 'white-space: pre' }, grp);
        let shift = 0;
        const spans = D.parts.map(([s, it, mode]) => {
          const a = it ? { 'font-style': 'italic' } : {};
          if (mode === 'sub') { a['font-size'] = Math.round(D.size * 0.55); a.dy = 22; shift = 22; }
          else if (mode === 'sup') { a['font-size'] = Math.round(D.size * 0.55); a.dy = -40; shift = -40; }
          else if (mode === 'up' || mode === 'down') { a.dy = -shift; shift = 0; }
          const sp = el('tspan', a, fx); sp.textContent = s; return sp;
        });
        const rv = D.reveal.map(([p, o]) => cue(id, p, 1) + o);
        const keys = D.keys.map((k) => {
          const hi = el('rect', { rx: 16, fill: k.col, 'fill-opacity': 0.16, stroke: k.col, 'stroke-opacity': 0.55, 'stroke-width': 2, opacity: 0, 'data-vg-bg': '1' }, hiG);
          const lead = el('path', { fill: 'none', stroke: k.col, 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0, 'data-vg-bg': '1' }, grp);
          const pg = g(grp, { opacity: 0 });
          const pr = el('rect', { y: 1286, height: 54, rx: 27, fill: 'rgba(10,14,22,0.92)', stroke: k.col, 'stroke-width': 2.5, 'data-vg-bg': '1' }, pg);
          const pt = el('text', { y: 1324, 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 800, 'font-size': 31, fill: k.col }, pg);
          pt.textContent = k.label;
          return Object.assign({ hi, lead, pg, pr, pt, t: cue(id, k.cue, 4) }, k);
        });
        // trap card
        const tT = cue(id, 'bẫy', 6);
        const trap = g(grp, { opacity: 0 });
        el('rect', { x: 72, y: 1270, width: 868, height: 104, rx: 26, fill: 'rgba(255,107,87,0.10)', stroke: C.coral, 'stroke-width': 2.5, 'data-vg-bg': '1' }, trap);
        el('rect', { x: 92, y: 1298, width: 112, height: 48, rx: 24, fill: C.coral, 'data-vg-bg': '1' }, trap);
        const tag = el('text', { x: 148, y: 1331, 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 900, 'font-size': 26, 'letter-spacing': 2, fill: '#1A0B07' }, trap); tag.textContent = 'BẪY';
        const tx = el('text', { x: 232, y: 1340, 'font-family': MATH, 'font-size': 54, fill: C.ink, style: 'white-space: pre' }, trap);
        D.trap.forEach(([s, it, mode]) => {
          const a = it ? { 'font-style': 'italic' } : {};
          if (mode === 'sans') { a['font-family'] = SANS; a['font-weight'] = 800; a['font-size'] = 42; }
          const sp = el('tspan', a, tx); sp.textContent = s;
        });
        // title (repo maskLines), hidden outside its scene
        const title = F.type.maskLines(root, D.title, { x: 68, y: 300, w: 868, size: 64, gap: 2, t0: S(id) + 0.05, stagger: 0.12 });
        title.el.style.zIndex = '41';
        sets[id] = { D, grp, fx, spans, rv, keys, trap, tT, title, s0: S(id), s1: E(id) };
      });

      /* ---------- HUD ---------- */
      const hud = F.svgStage(root); hud.svg.setAttribute('class', 'bf-svg-stage pf-hud');
      const H = hud.el, HG = hud.group;
      const crownG = HG(null, { class: 'pf-crown' });
      const crownSvg = H('svg', { viewBox: '102 765 294 246', overflow: 'hidden' }, crownG);
      H('image', { href: LOGO, width: 1875, height: 1875 }, crownSvg);
      const placeCrown = (x, y, w) => { crownSvg.setAttribute('x', x); crownSvg.setAttribute('y', y); crownSvg.setAttribute('width', w); crownSvg.setAttribute('height', (w * 246) / 294); };
      // cover
      const cover = HG();
      const coverKick = HG(cover, { class: 'bf-topbar' });
      const ck = H('text', { x: 206, y: 212, 'font-family': SANS, 'font-weight': 800, 'font-size': 28, 'letter-spacing': 3, fill: C.teal }, coverKick); ck.textContent = 'ÔN THI CUỐI KÌ 1';
      const n12 = H('text', { x: 58, y: 536, 'font-family': SANS, 'font-weight': 900, 'font-size': 300, 'letter-spacing': -14, fill: goldText, filter: 'url(#bf-glow)' }, cover); n12.textContent = '12';
      [['CÔNG THỨC', 392, 66, C.ink], ['VẬT LÝ 11', 470, 66, C.ink]].forEach(([s, y, fs, col]) => {
        const t = H('text', { x: 470, y, 'font-family': SANS, 'font-weight': 900, 'font-size': fs, fill: col }, cover); t.textContent = s;
      });
      const trapLine = HG(cover);
      H('rect', { x: 470, y: 496, width: 330, height: 52, rx: 26, fill: 'rgba(255,107,87,0.14)', stroke: C.coral, 'stroke-width': 2.5, 'data-vg-bg': '1' }, trapLine);
      const tl2 = H('text', { x: 635, y: 532, 'text-anchor': 'middle', 'font-family': SANS, 'font-weight': 900, 'font-size': 30, 'letter-spacing': 1.5, fill: C.coral }, trapLine); tl2.textContent = '+ 12 CÁI BẪY';
      // header after the hook
      const head = HG(null, { opacity: 0, class: 'bf-topbar' });
      const kick = H('text', { x: 158, y: 214, 'font-family': SANS, 'font-weight': 800, 'font-size': 26, 'letter-spacing': 2.6, fill: C.muted }, head); kick.textContent = 'VẬT LÝ 11 · DAO ĐỘNG';
      const cnt = H('text', { x: 1008, y: 222, 'text-anchor': 'end', 'font-family': SANS, 'font-weight': 900, 'font-size': 62, fill: C.gold, filter: 'url(#bf-glow)' }, head);
      const cntN = H('tspan', {}, cnt); cntN.textContent = '01';
      const cntT = H('tspan', { 'font-size': 32, fill: C.muted, 'font-weight': 800 }, cnt); cntT.textContent = '/12';
      const segW = (936 - 8 * 11) / 12, segs = [];
      for (let i = 0; i < 12; i++) {
        H('rect', { x: 72 + i * (segW + 8), y: 252, width: segW, height: 8, rx: 4, fill: 'rgba(255,255,255,0.10)', 'data-vg-bg': '1' }, head);
        segs.push(H('rect', { x: 72 + i * (segW + 8), y: 252, width: 0, height: 8, rx: 4, fill: C.gold, filter: 'url(#bf-glow)', 'data-vg-bg': '1' }, head));
      }
      const cap = makeCaption(hud, 1452);
      const save = F.hud.punchPill(root, { y: 1170, color: C.gold });

      const hook = F.scene('hook');
      const tSave = cue('hook', 'lưu video', 4.5);
      const tPer = has('f02') ? cue('f02', 'hai pi trên tê', 1.5) : Infinity;
      const tauPer = peakBefore(tPer);
      const order = Object.keys(sets);
      return { world, spot, dust, sets, order, hookEnd: hook ? hook.end : 0, osc: { trace, spring, arm, pen, block, brace, lab, ghost, glowO, glowP, glowN, perPath, perTxt, tauPer, tPer, meters, mV, mA },
        placeCrown, cover, head, segW, segs, cntN, cap, save, tSave };
    },

    frame(F, s, GT) {
      const S1 = s.hookEnd;
      const cur = s.order.find((id) => GT >= s.sets[id].s0 - 0.001 && GT < s.sets[id].s1 + 0.001) || null;
      const curS = cur ? s.sets[cur] : null;

      /* camera: open close, settle, small push at each formula */
      const kf = [{ t: 0, x: 24, y: -30, scale: 1.06 }, { t: 1.3, x: 0, y: 0, scale: 1.0, ease: 'expo' }];
      s.order.forEach((id, i) => {
        const a = s.sets[id].s0;
        kf.push({ t: a - 0.15, x: 0, y: 0, scale: 1.0 + (i % 2) * 0.012 });
        kf.push({ t: a + 0.7, x: 0, y: -8, scale: 1.012 + (i % 2) * -0.012, ease: 'expo' });
      });
      s.world.camera(GT, kf);
      s.spot.set(560 + Math.sin(GT * 0.7) * 30, 830, 560, '45, 212, 191', 0.10);
      // bokeh + a coral shockwave on each trap card
      let burstT = -10, bx = 150, by0 = 1322;
      s.order.forEach((id) => { const st = s.sets[id]; if (GT >= st.tT) burstT = st.tT; });
      s.dust.update(GT, { mode: 'bokeh', color: '#F7B32B', alpha: 0.09, burstT, cx: bx, cy: by0, burstColor: C.coral });

      /* oscillator */
      const o = s.osc, X = xAt(GT), by = OY - X, top = by - BH / 2;
      o.block.setAttribute('transform', `translate(0 ${by.toFixed(2)})`);
      const n = 11, ld = 12, y0 = TOP + ld, y1 = top - ld, dy = (y1 - y0) / n;
      let d = `M${BX} ${TOP} V${y0}`;
      for (let i = 0; i < n; i++) d += ` L${BX + (i % 2 ? -24 : 24)} ${(y0 + dy * (i + 0.5)).toFixed(2)}`;
      o.spring.setAttribute('d', d + ` L${BX} ${y1.toFixed(2)} V${top.toFixed(2)}`);
      o.arm.setAttribute('x1', BX - 60); o.arm.setAttribute('x2', PEN); o.arm.setAttribute('y1', by); o.arm.setAttribute('y2', by);
      o.pen.setAttribute('cx', PEN); o.pen.setAttribute('cy', by.toFixed(2));
      let p = '', gp = '';
      for (let x = X0; x <= PEN; x += 4) {
        const tau = GT - (PEN - x) / PX;
        p += (p ? ' L' : 'M') + x + ' ' + (OY - xAt(tau)).toFixed(2);
        gp += (gp ? ' L' : 'M') + x + ' ' + (OY + xAt(tau)).toFixed(2);
      }
      o.trace.setAttribute('d', p);
      o.ghost.setAttribute('d', gp);

      /* hook → header hand-off */
      const h = BF.ease(win(GT, S1 - 0.55, S1 - 0.05));
      s.cover.setAttribute('opacity', (1 - h).toFixed(3));
      s.cover.setAttribute('transform', `translate(0 ${(-40 * h).toFixed(1)})`);
      s.placeCrown(72, 160 + 6 * h, 118 - 52 * h);
      s.head.setAttribute('opacity', h.toFixed(3));
      const idx = curS ? curS.D.n : 0;
      s.cntN.textContent = String(Math.max(1, idx)).padStart(2, '0');
      const pop = curS ? Math.sin(Math.PI * BF.clamp((GT - curS.s0) / 0.35)) : 0;
      s.cntN.setAttribute('font-size', (62 * (1 + 0.22 * pop)).toFixed(1));
      s.segs.forEach((r, i) => {
        const id = s.order[i];
        const fill = id ? BF.easeOut(win(GT, s.sets[id].s0 + 0.1, s.sets[id].s0 + 0.8)) : 0;
        r.setAttribute('width', (s.segW * fill).toFixed(1));
      });
      s.save.set(GT, GT < S1 - 0.05 ? 'Lưu lại · ôn dần trước giờ thi' : '', s.tSave, C.gold);
      if (GT >= S1 - 0.55 && GT < S1 - 0.05) s.save.pill.style.opacity = String((1 - h).toFixed(3));

      /* formula scenes */
      s.order.forEach((id) => {
        const st = s.sets[id];
        const vis = BF.easeOut(win(GT, st.s0 - 0.05, st.s0 + 0.25)) * (1 - BF.easeOut(win(GT, st.s1 - 0.25, st.s1 - 0.02)));
        st.grp.setAttribute('opacity', vis.toFixed(3));
        const inScene = GT >= st.s0 - 0.05 && GT < st.s1;
        st.title.el.style.display = inScene ? '' : 'none';
        st.title.el.style.opacity = (1 - BF.easeOut(win(GT, st.s1 - 0.25, st.s1 - 0.02))).toFixed(3);
        st.title.update(GT);
        if (vis <= 0.001) return;
        st.fx.setAttribute('opacity', GT >= st.rv[0] - 0.01 ? '1' : '0');
        st.spans.forEach((sp, i) => sp.setAttribute('fill-opacity', BF.easeOut(win(GT, st.rv[i], st.rv[i] + 0.22)).toFixed(3)));
        const trapOn = BF.easeOut(win(GT, st.tT, st.tT + 0.3));
        // highlight boxes + pills (fade when the trap card arrives)
        const ext = (i0, i1) => {
          let off = 0; for (let j = 0; j < i0; j++) off += st.D.parts[j][0].length;
          let a = Infinity, b = -Infinity, tp = Infinity, bt = -Infinity;
          for (let i = i0; i <= i1; i++) {
            const str = st.D.parts[i][0];
            for (let j = 0; j < str.length; j++) {
              if (str[j] !== ' ') {
                const r = st.fx.getExtentOfChar(off + j);
                a = Math.min(a, r.x); b = Math.max(b, r.x + r.width); tp = Math.min(tp, r.y); bt = Math.max(bt, r.y + r.height);
              }
            }
            off += str.length;
          }
          return { a, b, tp, bt, c: (a + b) / 2 };
        };
        const ks = st.keys;
        const bxs = ks.map((k) => (k.box ? ext(k.box[0], k.box[1]) : ext(k.i, k.i)));
        const ws = ks.map((k) => k.pt.getComputedTextLength() + 40);
        const xs = bxs.map((b) => b.c);
        for (let i = 1; i < xs.length; i++) { const need = xs[i - 1] + (ws[i - 1] + ws[i]) / 2 + 14; if (xs[i] < need) xs[i] = need; }
        const last = xs.length - 1, over = xs[last] + ws[last] / 2 - 925; if (over > 0) for (let i = 0; i < xs.length; i++) xs[i] -= over;
        for (let i = last - 1; i >= 0; i--) { const lim = xs[i + 1] - (ws[i] + ws[i + 1]) / 2 - 14; if (xs[i] > lim) xs[i] = lim; }
        const lo = 72 + ws[0] / 2; if (xs[0] < lo) { const dd = lo - xs[0]; for (let i = 0; i < xs.length; i++) xs[i] += dd; }
        ks.forEach((k, i) => {
          const b = bxs[i], on = BF.easeOut(win(GT, k.t, k.t + 0.3));
          const sc = 0.75 + 0.25 * BF.spring(GT, k.t, { stiffness: 260, damping: 16 });
          const w = (b.b - b.a + 26) * sc, hh = (b.bt - b.tp + 8) * sc;
          k.hi.setAttribute('x', (b.c - w / 2).toFixed(1)); k.hi.setAttribute('y', ((b.tp + b.bt) / 2 - hh / 2).toFixed(1));
          k.hi.setAttribute('width', w.toFixed(1)); k.hi.setAttribute('height', hh.toFixed(1)); k.hi.setAttribute('opacity', on.toFixed(3));
          for (let j = (k.box ? k.box[0] : k.i); j <= (k.box ? k.box[1] : k.i); j++) if (st.D.parts[j][1]) st.spans[j].setAttribute('fill', on > 0.5 ? k.col : C.ink);
          const pOn = on * (1 - trapOn);
          k.pr.setAttribute('x', (xs[i] - ws[i] / 2).toFixed(1)); k.pr.setAttribute('width', ws[i].toFixed(1));
          k.pt.setAttribute('x', xs[i].toFixed(1));
          k.pg.setAttribute('opacity', pOn.toFixed(3));
          k.pg.setAttribute('transform', `translate(0 ${((1 - on) * 14).toFixed(1)})`);
          k.lead.setAttribute('d', `M${b.c.toFixed(1)} ${(b.bt + 2).toFixed(1)} L${xs[i].toFixed(1)} 1284`);
          k.lead.setAttribute('opacity', pOn.toFixed(3));
        });
        const sp = BF.spring(GT, st.tT, { stiffness: 230, damping: 15 });
        st.trap.setAttribute('opacity', trapOn.toFixed(3));
        st.trap.setAttribute('transform', `translate(${((1 - sp) * -60).toFixed(1)} 0)`);
      });

      /* per-formula annotations on the oscillator */
      const f01 = s.sets.f01, f02 = s.sets.f02, f03 = s.sets.f03;
      const inF = (st) => (st ? BF.easeOut(win(GT, st.s0, st.s0 + 0.3)) * (1 - BF.easeOut(win(GT, st.s1 - 0.3, st.s1))) : 0);
      // f01: amplitude brace; trap shows −A cos ωt as a coral ghost (shifted by half a period)
      const bA = f01 ? f01.keys[0].t : Infinity;
      const oA = inF(f01) * BF.easeOut(win(GT, bA, bA + 0.3)) * (1 - BF.easeOut(win(GT, f01 ? f01.tT : Infinity, (f01 ? f01.tT : Infinity) + 0.3)));
      o.brace.setAttribute('opacity', oA.toFixed(3));
      o.lab.p.setAttribute('fill', oA > 0.5 ? C.gold : C.muted);
      o.ghost.setAttribute('opacity', (inF(f01) * BF.easeOut(win(GT, f01 ? f01.tT + 0.2 : Infinity, (f01 ? f01.tT : Infinity) + 0.9))).toFixed(3));
      // f02: period bracket
      const oW = inF(f02) * BF.easeOut(win(GT, o.tPer, o.tPer + 0.3)) * (1 - BF.easeOut(win(GT, f02 ? f02.tT - 0.1 : Infinity, (f02 ? f02.tT : Infinity) + 0.2)));
      const xa = paperX(o.tauPer - 2, GT), xb = paperX(o.tauPer, GT);
      o.perPath.setAttribute('d', `M${xa.toFixed(1)} 690 V676 H${xb.toFixed(1)} V690`);
      o.perPath.setAttribute('opacity', oW.toFixed(3));
      const pw = o.perTxt.getComputedTextLength() / 2;
      o.perTxt.setAttribute('x', BF.clamp((xa + xb) / 2, 204 + pw, 900 - pw).toFixed(1));
      o.perTxt.setAttribute('opacity', (oW * win(xb, 196, 260)).toFixed(3));
      // f03: live |v| and |a| meters + glow on O (v max) and on the two extremes (a max)
      const oM = inF(f03);
      o.meters.setAttribute('opacity', oM.toFixed(3));
      o.mV.setAttribute('width', (240 * Math.abs(Math.sin(W * GT))).toFixed(1));
      o.mA.setAttribute('width', (240 * Math.abs(Math.cos(W * GT))).toFixed(1));
      const tVT = f03 ? f03.keys[0].t : Infinity, tBien = f03 ? f03.tT : Infinity;
      const nearO = Math.pow(Math.abs(Math.sin(W * GT)), 6), nearE = Math.pow(Math.abs(Math.cos(W * GT)), 6);
      o.glowO.setAttribute('opacity', (oM * BF.easeOut(win(GT, tVT, tVT + 0.3)) * (1 - BF.easeOut(win(GT, tBien, tBien + 0.3))) * (0.35 + 0.65 * nearO)).toFixed(3));
      const gE = oM * BF.easeOut(win(GT, tBien, tBien + 0.3)) * (0.35 + 0.65 * nearE);
      o.glowP.setAttribute('opacity', gE.toFixed(3)); o.glowN.setAttribute('opacity', gE.toFixed(3));

      s.cap(GT);
    },
  });

  /* Captions from every scene's word timings; phonetic narration → symbols. Longest rule wins. */
  function makeCaption(hud, y) {
    const COMMON = [
      [['ô', 'mê', 'ga', 'bình', 'phương'], 'ω²'], [['ô', 'mê', 'ga'], 'ω'], [['hai', 'pi'], '2π'], [['ra', 'đi', 'an', 'trên', 'giây'], 'rad/s'],
      [['mười', 'hai'], '12'], [['mười', 'một'], '11'], [['kì', 'một'], 'kì 1'], [['phần', 'một'], 'Phần 1'],
      [['công', 'thức', 'một'], 'Công thức 1'], [['công', 'thức', 'hai'], 'Công thức 2'], [['công', 'thức', 'ba'], 'Công thức 3'],
      [['ích'], 'x'], [['cốt'], 'cos'], [['phi'], 'φ'], [['pi'], 'π'], [['a'], 'A'], [['ép'], 'f'], [['héc'], 'Hz'],
    ];
    const PER = { f01: [[['tê'], 't']], f02: [[['tê'], 'T']], f03: [[['tê'], 't']] };
    const toks = [];
    BF.scenes.forEach((sc) => {
      const w = sc.words || [], base = sc.start || 0;
      const rules = (PER[sc.id] || []).concat(COMMON).sort((p, q) => q[0].length - p[0].length);
      for (let i = 0; i < w.length;) {
        let hit = null;
        for (const [seq, sym] of rules) if (seq.every((q, j) => w[i + j] && VG.norm(w[i + j].text) === VG.norm(q))) { hit = [seq.length, sym]; break; }
        const k = hit ? hit[0] : 1, last = w[i + k - 1];
        const punct = (last.text.match(/[.,:;!?…]+$/) || [''])[0];
        let txt = hit ? hit[1] + punct : w[i].text;
        if (hit && /^[A-ZĐÂĂÊÔƠƯ]/.test(w[i].text) && /^[a-z]/.test(hit[1]) && hit[1].length > 1) txt = hit[1][0].toUpperCase() + txt.slice(1);
        toks.push({ text: txt, t0: base + w[i].t0, t1: base + last.t1 });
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
