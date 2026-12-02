/* Kit for "Tuyến BÂY GIỜ" scenes. 1rem = 10px; SVG layer uses px in a 1080x1920 viewBox. */
(function () {
  const K = (window.K = {});
  const SEC = ['#141A2E', '#2F5BFF', '#FF5A1F', '#9B3BFF', '#0FA968', '#E63946'];
  const NAMES = ['', 'Cách dùng', 'Công thức', 'Since & For', 'Dấu hiệu', 'Lỗi sai'];
  K.SEC = SEC; K.NAMES = NAMES;
  const REM = ['left', 'top', 'right', 'bottom', 'width', 'height'];

  /** Time (s) a phrase is spoken (minus a small lead), or fallback fraction of the scene. */
  K.T = function (phrase, frac, off) {
    const t = phrase ? VG.timeOf(phrase) : null;
    const base = t == null ? (frac || 0) * VG.duration : t;
    return Math.max(0, +(base + (off == null ? -0.15 : off)).toFixed(3));
  };
  /** n-th occurrence of a phrase (0-based). */
  K.Tn = function (phrase, n, frac, off) {
    const ph = String(phrase).split(/\s+/).map(VG.norm).filter(Boolean);
    const w = VG.words.map((x) => VG.norm(x.text));
    let k = 0;
    for (let i = 0; i + ph.length <= w.length; i++) {
      let ok = true;
      for (let j = 0; j < ph.length; j++) if (w[i + j] !== ph[j]) { ok = false; break; }
      if (ok) { if (k === n) return Math.max(0, +(VG.words[i].t0 + (off == null ? -0.15 : off)).toFixed(3)); k++; }
    }
    return Math.max(0, +((frac || 0) * VG.duration + (off == null ? -0.15 : off)).toFixed(3));
  };

  K.init = function (sec) {
    K.sec = sec || 0;
    document.documentElement.style.setProperty('--sec', SEC[K.sec]);
    const root = VG.el('div'); root.id = 'k-root'; document.body.appendChild(root);
    K.root = root;
    K.bgSvg = VG.svg('svg', { viewBox: '0 0 1080 1920', class: 'k-bg' }); root.appendChild(K.bgSvg);
    K.ghostMap();
    K.svgEl = VG.svg('svg', { viewBox: '0 0 1080 1920', class: 'k-svg' }); root.appendChild(K.svgEl);
    K.layer = VG.el('div', 'k-layer'); root.appendChild(K.layer);
    return K;
  };

  /** Faint transit-map lines behind everything (same on every scene, slow drift). */
  K.ghostMap = function () {
    const g = VG.svg('g', { opacity: 0.55 });
    const lines = [
      'M -40 420 H 300 L 520 640 H 1120',
      'M 180 -40 V 260 L 420 500 V 1980',
      'M -40 1240 H 240 L 560 920 H 1120',
      'M 820 -40 V 380 L 1000 560 V 1980',
      'M -40 1700 L 300 1360 H 760 L 1120 1000',
    ];
    lines.forEach((d) => g.appendChild(VG.svg('path', { d, fill: 'none', stroke: '#E4DCCB', 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-vg-bg': '1' })));
    [[300, 420], [420, 640], [180, 260], [560, 920], [820, 380], [760, 1360], [420, 1240]].forEach(([x, y]) =>
      g.appendChild(VG.svg('circle', { cx: x, cy: y, r: 15, fill: '#F4F0E6', stroke: '#E4DCCB', 'stroke-width': 8, 'data-vg-bg': '1' })));
    g.style.animation = `k-ghost ${Math.max(4, VG.duration)}s linear 0s both`;
    K.bgSvg.appendChild(g);
    if (!document.getElementById('k-ghost-kf')) {
      const st = document.createElement('style'); st.id = 'k-ghost-kf';
      st.textContent = '@keyframes k-ghost { from { transform: translate(0,0); } to { transform: translate(-40px,-30px); } }';
      document.head.appendChild(st);
    }
  };

  /** HTML element in the layer. style values that are numbers become rem for box props. */
  K.h = function (tag, cls, html, style, parent) {
    const e = VG.el(tag, cls, html);
    if (style) Object.keys(style).forEach((k) => {
      const v = style[k];
      e.style[k] = typeof v === 'number' && REM.includes(k) ? v + 'rem' : v;
    });
    (parent || K.layer).appendChild(e);
    return e;
  };
  /** Append a CSS animation to an element. */
  K.a = function (el, name, t, dur, ease, fill) {
    const spec = `${name} ${(dur == null ? 0.5 : dur).toFixed(3)}s ${ease || 'cubic-bezier(.2,.8,.2,1)'} ${(+t).toFixed(3)}s ${fill || 'both'}`;
    el.style.animation = el.style.animation ? el.style.animation + ', ' + spec : spec;
    return el;
  };
  K.out = (el, t, dur) => K.a(el, 'k-out', t, dur || 0.35, 'ease-in', 'forwards');
  K.dim = (el, t, dur) => K.a(el, 'k-dim', t, dur || 0.4, 'ease-out', 'forwards');
  /** Animate all .mk / .ul spans inside el, starting at t (or per-span data-t). */
  K.mark = function (el, t, dur) {
    el.querySelectorAll('.mk,.ul').forEach((s, i) => {
      const ts = s.dataset.t != null ? +s.dataset.t : t + i * 0.25;
      K.a(s, s.classList.contains('mk') ? 'k-mark' : 'k-under', ts, dur || 0.45, 'cubic-bezier(.3,.7,.2,1)');
    });
    return el;
  };
  K.strike = function (span, t) {
    span.classList.add('k-strike');
    const b = VG.el('span', 'bar'); span.appendChild(b);
    K.a(b, 'k-grow', t, 0.35, 'cubic-bezier(.5,0,.2,1)');
    return span;
  };
  K.stamp = function (kind, text, x, y, t) {
    const s = K.h('div', 'k-stamp ' + kind, text, { left: x, top: y });
    K.a(s, 'k-stampin', t, 0.45, 'cubic-bezier(.2,.9,.3,1.2)');
    return s;
  };
  K.tag = function (text, t) {
    const e = K.h('div', 'k-tag', text);
    K.a(e, 'k-slideL', t || 0, 0.45);
    return e;
  };
  K.head = function (html, t, top) {
    const e = K.h('h1', 'k-head', html, top != null ? { top } : null);
    K.a(e, 'k-rise', t || 0, 0.5);
    return e;
  };
  /** Sentence card. o = {top, lbl, en, vi, t, tVi, left, right} */
  K.card = function (o) {
    const c = K.h('div', 'k-card', '', { top: o.top });
    if (o.left != null) c.style.left = o.left + 'rem';
    if (o.right != null) c.style.right = o.right + 'rem';
    if (o.lbl) c.appendChild(VG.el('p', 'lbl', o.lbl));
    const en = VG.el('p', 'en', o.en); c.appendChild(en);
    let vi = null;
    if (o.vi) { vi = VG.el('p', 'vi', o.vi); c.appendChild(vi); K.a(vi, 'k-fade', o.tVi != null ? o.tVi : o.t + 0.6, 0.4); }
    K.a(c, o.anim || 'k-rise', o.t, 0.5);
    c.en = en; c.vi = vi;
    return c;
  };
  K.chip = function (html, x, y, t, o) {
    o = o || {};
    const c = K.h('div', 'k-chip' + (o.fill ? ' fill' : ''), html, { left: x, top: y });
    if (o.color) c.style.setProperty('--cc', o.color);
    if (o.fill && o.color) c.style.background = o.color;
    if (o.border) c.style.borderColor = o.border;
    if (o.size) c.style.fontSize = o.size + 'rem';
    K.a(c, o.anim || 'k-pop', t, o.dur || 0.45, o.anim ? undefined : 'cubic-bezier(.2,.9,.3,1.2)');
    return c;
  };
  K.icon = function (name, x, y, size, color, t, anim) {
    const d = K.h('div', 'k-abs', '', { left: x, top: y, width: size, height: size });
    d.style.color = color || 'var(--ink)';
    d.appendChild(VG.icon(name, { size: size + 'rem', stroke: 2.2 }));
    if (t != null) K.a(d, anim || 'k-pop', t, 0.45);
    return d;
  };

  /* ---------- SVG ---------- */
  K.s = function (tag, attrs, parent, t, anim, dur) {
    const e = VG.svg(tag, attrs);
    (parent || K.svgEl).appendChild(e);
    if (t != null) { e.style.transformBox = 'fill-box'; e.style.transformOrigin = 'center'; K.a(e, anim || 'k-pop', t, dur || 0.45); }
    return e;
  };
  /** Path drawn like a pen stroke from t over dur. */
  K.path = function (d, o) {
    o = o || {};
    const p = VG.svg('path', { d, fill: 'none', stroke: o.stroke || '#141A2E', 'stroke-width': o.w || 12, 'stroke-linecap': o.cap || 'round', 'stroke-linejoin': 'round' });
    (o.parent || K.svgEl).appendChild(p);
    if (o.dash) {
      p.setAttribute('stroke-dasharray', o.dash);
      if (o.t != null) K.a(p, 'k-fade', o.t, o.dur || 0.5);
      return p;
    }
    if (o.t != null) {
      let L = 1000; try { L = p.getTotalLength(); } catch (e) {}
      p.style.setProperty('--len', L + 'px');
      p.style.strokeDasharray = L + 'px';
      K.a(p, 'k-draw', o.t, o.dur || 0.8, o.ease || 'cubic-bezier(.5,0,.2,1)');
    }
    return p;
  };
  /** Station circle; o = {r, color, fill, w, t, pulse} */
  K.station = function (cx, cy, o) {
    o = o || {};
    const g = VG.svg('g', {}); (o.parent || K.svgEl).appendChild(g);
    if (o.pulse) {
      const p = VG.svg('circle', { cx, cy, r: o.r || 30, fill: 'none', stroke: o.color || '#FF5A1F', 'stroke-width': 8, class: 'k-pulse' });
      g.appendChild(p);
      K.a(p, 'k-pulse', (o.t || 0) + 0.4, 1.6, 'ease-out', 'both');
      p.style.animationIterationCount = 'infinite';
    }
    g.appendChild(VG.svg('circle', { cx, cy, r: o.r || 30, fill: o.fill || '#fff', stroke: o.color || '#141A2E', 'stroke-width': o.w || 12 }));
    if (o.dot) g.appendChild(VG.svg('circle', { cx, cy, r: o.dot, fill: o.color || '#141A2E' }));
    if (o.t != null) { g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center'; K.a(g, 'k-pop', o.t, 0.45, 'cubic-bezier(.2,.9,.3,1.3)'); }
    return g;
  };

  /** Route strip across the top: 5 stations, active one lit; a little train arrives. */
  K.strip = function (active) {
    const y = 168, xs = [130, 335, 540, 745, 950];
    const g = VG.svg('g', {}); K.svgEl.appendChild(g);
    for (let i = 0; i < 4; i++) {
      const done = i + 2 <= active;
      g.appendChild(VG.svg('line', { x1: xs[i], y1: y, x2: xs[i + 1], y2: y, stroke: done ? SEC[i + 2] : '#D8D0BE', 'stroke-width': done ? 12 : 8,
        'stroke-linecap': 'round', 'stroke-dasharray': done ? 'none' : '2 18' }));
    }
    xs.forEach((x, i) => {
      const n = i + 1;
      if (n === active) {
        K.station(x, y, { r: 30, color: SEC[n], fill: SEC[n], w: 8, pulse: true, parent: g, t: 0.1 });
      } else {
        g.appendChild(VG.svg('circle', { cx: x, cy: y, r: 17, fill: n < active ? SEC[n] : '#F4F0E6', stroke: n < active ? SEC[n] : '#CFC6B2', 'stroke-width': 6 }));
      }
      const tx = VG.svg('text', { x, y: y + (n === active ? 12 : 8), 'text-anchor': 'middle', fill: n <= active ? '#fff' : '#A89F8B',
        'font-family': 'Be Vietnam Pro', 'font-weight': 900, 'font-size': n === active ? 34 : 22 });
      tx.textContent = n; g.appendChild(tx);
    });
    // train glides in from the previous station
    if (active >= 1) {
      const from = xs[Math.max(0, active - 2)], to = xs[active - 1];
      const tr = VG.svg('g', {}); g.appendChild(tr);
      tr.innerHTML = `<rect x="-38" y="-17" width="76" height="34" rx="17" fill="#141A2E"/>
        <rect x="-26" y="-8" width="14" height="12" rx="3" fill="#FFD43B"/><rect x="-7" y="-8" width="14" height="12" rx="3" fill="#FFD43B"/>
        <rect x="12" y="-8" width="14" height="12" rx="3" fill="#FFD43B"/>`;
      tr.style.setProperty('--fx', from + 'px'); tr.style.setProperty('--tx', to + 'px');
      tr.style.setProperty('--ty', (y - 58) + 'px');
      tr.style.animation = 'k-train 0.9s cubic-bezier(.45,0,.2,1) 0s both';
      if (!document.getElementById('k-train-kf')) {
        const st = document.createElement('style'); st.id = 'k-train-kf';
        st.textContent = '@keyframes k-train { from { transform: translate(var(--fx), var(--ty)); } to { transform: translate(var(--tx), var(--ty)); } }';
        document.head.appendChild(st);
      }
    }
    // station numbers sit inside their circles by design: tell QA these shapes are containers
    g.querySelectorAll('circle,line,rect').forEach((e) => e.setAttribute('data-vg-bg', '1'));
    return g;
  };

  /** Wrong → right pair of sentence cards with stamps. o = {top, gap, bad, good, tBad, tSai, tGood, badWord, goodWord} */
  K.fix = function (o) {
    const top = o.top, gap = o.gap || 19;
    const b = K.card({ top, lbl: o.lblBad || 'Câu sai', en: o.bad, t: o.tBad });
    b.style.borderColor = 'var(--bad)'; b.style.boxShadow = '1.2rem 1.2rem 0 var(--bad)';
    const sx = b.querySelector('.x'); if (sx) K.strike(sx, o.tSai + 0.15);
    K.a(b, 'k-shake', o.tSai + 0.2, 0.4, 'linear', 'none');
    K.stamp('bad', 'SAI', 72, top - 2.5, o.tSai);
    const g = K.card({ top: top + gap, lbl: o.lblGood || 'Sửa lại', en: o.good, t: o.tGood });
    g.style.borderColor = 'var(--good)'; g.style.boxShadow = '1.2rem 1.2rem 0 var(--good)';
    g.querySelectorAll('.ok').forEach((s) => { s.classList.add('mk'); s.style.setProperty('--mk', '#9BF0C6'); s.dataset.t = o.tGood + 0.5; });
    K.mark(g);
    K.stamp('good', 'ĐÚNG', 68, top + gap - 2.5, o.tGood + 0.35);
    return { b, g };
  };

  /** Split-flap departure board. rows = [[en, vi, t], ...]; o = {top, title, rowH, tile} */
  K.board = function (rows, o) {
    o = o || {};
    const rowH = o.rowH || 15, tile = o.tile || 4.6, top = o.top || 30;
    const H = 12 + rows.length * rowH + 2;
    const b = K.h('div', 'k-board', '', { left: 6, right: 8, top, height: H });
    K.a(b, 'k-rise', o.t || 0, 0.45);
    const hd = VG.el('div', 'k-bhead', `<span>${o.title || 'DẤU HIỆU NHẬN BIẾT'}</span><em>${o.tagline || 'Present Perfect'}</em>`);
    b.appendChild(hd);
    rows.forEach(([en, vi, t], i) => {
      const r = VG.el('div', 'k-brow'); r.style.top = (12 + i * rowH) + 'rem'; r.style.height = rowH + 'rem';
      const word = VG.el('div', 'k-bword');
      [...en].forEach((ch, j) => {
        const c = VG.el('span', 'k-tile' + (ch === ' ' ? ' sp' : ''), ch === ' ' ? '&nbsp;' : VG.esc(ch));
        c.style.width = tile + 'rem'; c.style.height = (tile * 1.45) + 'rem'; c.style.lineHeight = (tile * 1.45) + 'rem'; c.style.fontSize = (tile * 0.95) + 'rem';
        K.a(c, 'k-flap', t + j * 0.045, 0.32, 'cubic-bezier(.3,.7,.3,1.2)');
        word.appendChild(c);
      });
      r.appendChild(word);
      const v = VG.el('div', 'k-bvi', vi); r.appendChild(v);
      K.a(v, 'k-slideR', t + 0.25, 0.4);
      b.appendChild(r);
    });
    return b;
  };

  /** Past→NOW timeline. Returns {X(f), y}. o = {y, x0, x1, t, dur, past, now, capY} (px) */
  K.timeline = function (o) {
    const y = o.y, x0 = o.x0 || 90, x1 = o.x1 || 860, t = o.t || 0;
    K.s('circle', { cx: x0, cy: y, r: 12, fill: '#A89F8B' }, null, t, 'k-pop');
    K.path(`M ${x0} ${y} H ${x1}`, { w: 12, t: t + 0.05, dur: o.dur || 0.9, stroke: o.stroke || '#141A2E' });
    K.station(x1, y, { r: 34, color: '#FF5A1F', w: 12, dot: 12, pulse: true, t: t + 0.7 });
    const capY = (o.capY != null ? o.capY : y + 62) / 10;
    if (o.past !== false) { const c = K.h('div', 'k-cap', o.past || 'Quá khứ', { left: x0 / 10 - 2, top: capY }); K.a(c, 'k-fade', t + 0.2, 0.4); }
    if (o.now !== false) { const c = K.h('div', 'k-cap now', o.now || 'Bây giờ', { left: x1 / 10 - 7, top: capY }); K.a(c, 'k-fade', t + 0.8, 0.4); }
    return { X: (f) => x0 + (x1 - x0) * f, y };
  };
})();
