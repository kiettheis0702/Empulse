/* 62 công thức hình học — shared stage: background, header, 62 ticks, shape plates.
   Every motion is a CSS animation with a delay, or a VG.addSeek hook (seekable). */
(function () {
  const S = (window.ST = {});
  const P = (p) => (window.__PROJECT_URL || '') + p;
  const COLORS = { y: '#FFD23F', c: '#3DDCFF', p: '#FF5FA2', g: '#5CF08A', v: '#B49CFF', o: '#FF8A3D', w: '#F4F1EA', gold: '#FAA414' };
  S.C = COLORS;
  S.PARTS = [
    { n: 12, name: 'Tam giác, tứ giác & hình tròn', c: COLORS.c },
    { n: 10, name: 'Cung tròn & parabol', c: COLORS.p },
    { n: 12, name: 'Thể tích khối đa diện', c: COLORS.y },
    { n: 10, name: 'Khối cầu, nón, trụ', c: COLORS.g },
    { n: 8, name: 'Khối tròn xoay & phần giao', c: COLORS.v },
    { n: 10, name: 'Thể tích bằng tích phân', c: COLORS.o },
  ];
  S.partOf = (idx) => { let k = 0; for (let i = 0; i < S.PARTS.length; i++) { k += S.PARTS[i].n; if (idx <= k) return i; } return 5; };

  /* whole-video clock so the background never jumps at a scene cut */
  S.gt = () => (VG.timing && VG.timing.start) || 0;

  S.background = function (root, img) {
    const g = VG.el('div', 'bg-grid'); g.style.animationDelay = (-S.gt()).toFixed(3) + 's'; root.appendChild(g);
    root.appendChild(VG.el('div', 'bg-glow'));
    const wm = VG.el('div', 'wm'); wm.innerHTML = '<img src="' + img + '" alt="">'; root.appendChild(wm);
    root.appendChild(VG.el('div', 'bg-vig'));
  };

  S.header = function (root, crown) {
    const h = VG.el('div', 'hdr');
    h.innerHTML = '<img class="crown" src="' + crown + '" alt="">' +
      '<div><div class="ttl"><b>62</b> CÔNG THỨC HÌNH HỌC</div><div class="sub">EMPIRE TEAM · ÔN THI V-ACT</div></div>' +
      '<div class="cnt"><span class="n">00</span><small>/62</small></div>';
    root.appendChild(h);
    const t = VG.el('div', 'ticks');
    for (let i = 1; i <= 62; i++) { const e = VG.el('i'); e.style.setProperty('--tc', S.PARTS[S.partOf(i)].c); t.appendChild(e); }
    root.appendChild(t);
    return { cnt: h.querySelector('.cnt .n'), ticks: Array.from(t.children) };
  };

  /* marks: [{idx, t}] — counter and ticks follow the narration */
  S.track = function (hd, marks, before) {
    VG.addSeek((t) => {
      let cur = before || 0;
      marks.forEach((m) => { if (t >= m.t) cur = m.idx; });
      hd.cnt.textContent = String(cur).padStart(2, '0');
      hd.ticks.forEach((e, i) => { e.classList.toggle('on', i < cur); e.classList.toggle('now', i === cur - 1); });
    });
  };

  S.chip = function (root, part, t0) {
    const p = S.PARTS[part];
    const c = VG.el('div', 'chip a-slide');
    c.style.setProperty('--cc', p.c);
    c.innerHTML = '<b>PHẦN ' + (part + 1) + '/6</b>' + p.name.toUpperCase();
    VG.reveal(c, t0); root.appendChild(c);
    return c;
  };

  S.tex = (s) => window.katex.renderToString(s, { throwOnError: false, displayMode: false, output: 'html' });
  S.col = (k, s) => '\\textcolor{' + COLORS[k] + '}{' + s + '}';

  /* ---------- SVG helpers (viewBox 840x420) ---------- */
  const ns = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs, parent) { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  S.line = (g, a, b, k, dash) => { const at = { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: dash ? 'ln dash' : 'ln', stroke: COLORS[k] }; if (dash) at['stroke-dasharray'] = '12 10'; return sv('line', at, g); };
  S.poly = (g, pts) => sv('polygon', { points: pts.map((p) => p.join(',')).join(' '), class: 'shape', style: 'stroke:none', 'data-vg-bg': '1' }, g);
  S.label = (g, p, txt, k, it) => { const e = sv('text', { x: p[0], y: p[1], 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: it ? 'it' : '' }, g); e.textContent = txt; if (k) e.setAttribute('fill', COLORS[k]); return e; };
  S.dot = (g, p) => sv('circle', { cx: p[0], cy: p[1], r: 7, class: 'pt' }, g);
  /* right-angle mark at corner P between directions to U and V */
  S.right = (g, P, U, V, k) => {
    const n = (a) => { const l = Math.hypot(a[0], a[1]); return [a[0] / l * 22, a[1] / l * 22]; };
    const u = n([U[0] - P[0], U[1] - P[1]]), v = n([V[0] - P[0], V[1] - P[1]]);
    return sv('polyline', { points: [P[0] + u[0], P[1] + u[1], P[0] + u[0] + v[0], P[1] + u[1] + v[1], P[0] + v[0], P[1] + v[1]].join(','), class: 'ln', stroke: COLORS[k || 'w'], 'stroke-width': 3 }, g);
  };
  S.tick = (g, a, b, k) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; const d = [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(d[0], d[1]); const nx = -d[1] / l * 12, ny = d[0] / l * 12; return S.line(g, [m[0] - nx, m[1] - ny], [m[0] + nx, m[1] + ny], k || 'w'); };

  /* ---------- the 62 shapes (filled in progressively) ---------- */
  const SH = (S.SHAPES = {});
  SH['tam-giac-bat-ky'] = {
    no: 1, name: 'Tam giác bất kỳ',
    draw(g) {
      const A = [470, 40], B = [150, 388], C = [700, 388], H = [470, 388];
      S.poly(g, [A, B, C]);
      S.line(g, B, C, 'c'); S.line(g, C, A, 'g'); S.line(g, A, B, 'v'); S.line(g, A, H, 'p', true);
      S.right(g, H, A, C, 'p');
      [A, B, C, H].forEach((p) => S.dot(g, p));
      return [[A, 'A', 0, -30], [B, 'B', -32, 8], [C, 'C', 32, 8], [H, 'H', 0, 38],
        [[330, 388], 'a', 0, 40, 'c'], [[612, 200], 'b', 32, -6, 'g'], [[288, 200], 'c', -32, -6, 'v'], [[470, 240], 'hₐ', 34, 0, 'p']];
    },
    rows: [
      ['Diện tích', 'S=\\frac{1}{2}' + S.col('c', 'a') + '\\,' + S.col('p', 'h_a') + '=\\frac{1}{2}' + S.col('g', 'b') + S.col('v', 'c') + '\\sin A'],
      ['', 'S=\\dfrac{' + S.col('c', 'a') + S.col('g', 'b') + S.col('v', 'c') + '}{4' + S.col('o', 'R') + '}=p\\,' + S.col('y', 'r')],
      ['Heron · p là nửa chu vi', 'S=\\sqrt{p(p-' + S.col('c', 'a') + ')(p-' + S.col('g', 'b') + ')(p-' + S.col('v', 'c') + ')}'],
    ],
  };
  SH['tam-giac-vuong'] = {
    no: 2, name: 'Tam giác vuông',
    draw(g) {
      const A = [300, 120], B = [140, 388], C = [720, 388], H = [300, 388];
      S.poly(g, [A, B, C]);
      S.line(g, A, B, 'v'); S.line(g, A, C, 'g'); S.line(g, B, H, 'y'); S.line(g, H, C, 'o'); S.line(g, A, H, 'p', true);
      S.right(g, A, B, C, 'w'); S.right(g, H, A, C, 'p');
      [A, B, C, H].forEach((p) => S.dot(g, p));
      return [[A, 'A', 0, -34], [B, 'B', -32, 8], [C, 'C', 32, 8], [H, 'H', 0, 38]];
    },
    rows: [
      ['Diện tích', 'S=\\frac{' + S.col('v', 'AB') + '\\cdot ' + S.col('g', 'AC') + '}{2}=\\frac{BC\\cdot ' + S.col('p', 'AH') + '}{2}'],
      ['Hệ thức lượng', S.col('p', 'AH') + '^2=' + S.col('y', 'BH') + '\\cdot ' + S.col('o', 'CH')],
      ['', S.col('v', 'AB') + '^2=' + S.col('y', 'BH') + '\\cdot BC'],
      ['', S.col('g', 'AC') + '^2=' + S.col('o', 'CH') + '\\cdot BC'],
    ],
  };
  SH['tam-giac-deu'] = {
    no: 3, name: 'Tam giác đều',
    draw(g) {
      const A = [420, 40], B = [220, 388], C = [620, 388], H = [420, 388];
      S.poly(g, [A, B, C]);
      S.line(g, B, C, 'c'); S.line(g, C, A, 'c'); S.line(g, A, B, 'c'); S.line(g, A, H, 'p', true);
      S.right(g, H, A, C, 'p'); S.tick(g, B, H); S.tick(g, H, C);
      [A, B, C, H].forEach((p) => S.dot(g, p));
      return [[A, 'A', 0, -30], [B, 'B', -32, 8], [C, 'C', 32, 8], [H, 'H', 0, 38], [[300, 200], 'a', -34, -6, 'c'], [[420, 240], 'h', 28, 0, 'p']];
    },
    rows: [
      ['Đường cao', S.col('p', 'AH') + '=\\dfrac{' + S.col('c', 'a') + '\\sqrt{3}}{2}'],
      ['Diện tích', 'S=\\dfrac{' + S.col('c', 'a') + '^2\\sqrt{3}}{4}'],
    ],
  };

  /* Build one plate. t0 = when the name is spoken; t1 = when the next plate starts (null = last). */
  S.plate = function (root, key, t0, t1) {
    const sh = SH[key];
    // outer: hidden until t0 (so undrawn strokes never exist on screen); inner: exit animation
    const wrap = VG.el('div', 'plate'); wrap.style.animation = 'fade-in .01s linear ' + Math.max(0, t0 - 0.01).toFixed(3) + 's both'; root.appendChild(wrap);
    const pl = VG.el('div', 'plate'); wrap.appendChild(pl);
    if (t1 != null) pl.style.animation = 'plate-out .26s cubic-bezier(.55,0,.75,.2) ' + (t1 - 0.3).toFixed(3) + 's both';

    const fig = VG.el('div', 'fig'); pl.appendChild(fig);
    const svg = sv('svg', { viewBox: '0 0 840 420' }); fig.appendChild(svg);
    const gDraw = sv('g', {}, svg);
    const labels = sh.draw(gDraw) || [];
    const fill = gDraw.querySelector('.shape'); if (fill) { fill.style.animation = 'fade-in .6s ease ' + (t0 + 0.55).toFixed(3) + 's both'; }
    const strokes = Array.from(gDraw.querySelectorAll('.ln:not(.dash)'));
    gDraw.querySelectorAll('.dash').forEach((d) => { d.style.animation = 'fade-in .35s ease ' + (t0 + 0.5).toFixed(3) + 's both'; });
    const holder = { querySelectorAll: () => strokes };
    VG.draw(holder, t0 + 0.02, 0.75);
    gDraw.querySelectorAll('.pt').forEach((d, i) => { d.style.animation = 'pop-in .3s ease ' + (t0 + 0.3 + i * 0.06).toFixed(3) + 's both'; d.style.transformBox = 'fill-box'; d.style.transformOrigin = 'center'; });
    const gl = sv('g', {}, svg);
    labels.forEach((L, i) => {
      const e = S.label(gl, [L[0][0] + L[2], L[0][1] + L[3]], L[1], L[4], /^[a-zhₐ]/.test(L[1]));
      e.style.animation = 'fade-in .3s ease ' + (t0 + 0.45 + i * 0.04).toFixed(3) + 's both';
    });

    const nm = VG.el('div', 'name a-slide');
    nm.innerHTML = '<span class="no">' + String(sh.no).padStart(2, '0') + '</span><span class="nm">' + VG.esc(sh.name) + '</span>';
    VG.reveal(nm, t0); pl.appendChild(nm);

    const card = VG.el('div', 'card a-pop'); VG.reveal(card, t0 + 0.12); pl.appendChild(card);
    sh.rows.forEach((r, i) => {
      const row = VG.el('div', 'row a-up');
      row.innerHTML = (r[0] ? '<div class="lab">' + VG.esc(r[0]) + '</div>' : '') + '<p class="fx">' + S.tex(r[1]) + '</p>';
      VG.reveal(row, t0 + 0.22 + i * 0.16); card.appendChild(row);
    });
    if (sh.note) { const n = VG.el('div', 'note a-fade'); n.textContent = sh.note; VG.reveal(n, t0 + 0.3 + sh.rows.length * 0.16); card.appendChild(n); }
    return pl;
  };
})();
