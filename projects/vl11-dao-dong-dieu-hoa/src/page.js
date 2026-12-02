/* The sketchnote revision page ("phiếu tổng ôn"), world coords 1080x1920 px.
 * buildPage(world, T): T holds the time each block is drawn; pass {done:true} to show the finished page.
 * Returns geometry the scenes need (formula symbol centres, scope screen, sheet slot). */
function buildPage(world, T) {
  const P = PEN, done = !!T.done;
  const tt = (k, fb) => (done ? -10 : (T[k] == null ? fb : T[k]));
  const under = P.svgLayer(world, 'under');            // marker fills, shadows
  const ink = P.svgLayer(world, 'ink');                 // fineliner
  const geo = {};

  /* A. header: tag + banner + title */
  P.text(world, 96, 58, 'note tag', 'VẬT LÝ 11 · TỔNG ÔN · CHƯƠNG 1', tt('tag', 0.15), 40, { seed: 2 });
  const bx = 92, by = 120, bw = 896, bh = 128;
  // tails (grey marker) behind the banner
  [[bx - 46, by + 34, bx + 30, by + 34, bx + 30, by + bh + 24, bx - 46, by + bh + 24, bx - 22, by + 80 + 30],
   [bx + bw + 46, by + 34, bx + bw - 30, by + 34, bx + bw - 30, by + bh + 24, bx + bw + 46, by + bh + 24, bx + bw + 22, by + 80 + 30]]
    .forEach((q, i) => {
      const pts = [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]], [q[6], q[7]], [q[8], q[9]], [q[0], q[1]]];
      P.fill(under, pts, -1, 'rgba(80,80,92,.28)');
      P.stroke(ink, pts, tt('banner', -1) + 0.1 * i, 0.01, { w: 3.2, seed: 60 + i });
    });
  P.fill(ink, [[bx, by], [bx + bw, by], [bx + bw, by + bh], [bx, by + bh]], -1, 'var(--paper)');
  P.stroke(ink, P.roundRect(bx, by, bw, bh, 6, 9), tt('banner', -1), 0.01, { w: 4, seed: 9, bg: true });
  const title = P.text(world, 0, by + 14, 'title', [['DAO ĐỘNG ', -1], ['ĐIỀU HOÀ', -1, 'hl']], 0, 999, { seed: 4 });
  title.style.width = (1080 / 10) + 'rem'; title.style.textAlign = 'center';
  geo.titleHl = title.querySelector('.hl');

  /* B. box 1: the equation */
  const B = { x: 70, y: 330, w: 940, h: 330 };
  P.fill(under, P.roundRect(B.x + 12, B.y + 12, B.w, B.h, 30, 3), tt('boxB', 0.5), 'rgba(80,80,92,.20)');
  P.fill(under, P.roundRect(B.x, B.y, B.w, B.h, 30, 3), tt('boxB', 0.5), 'var(--paper)');
  P.stroke(ink, P.roundRect(B.x, B.y, B.w, B.h, 30, 3), tt('boxB', 0.5), done ? 0 : 0.55, { w: 4, seed: 13, bg: true });
  tab(under, ink, 96, 300, 330, '1', 'PHƯƠNG TRÌNH', tt('boxB', 0.5) + 0.45, 21);
  geo.formula = P.text(world, 0, 392, 'formula', T.formulaParts || [['x = ', -10], ['A', -10, 'sA'], [' cos(', -10], ['ω', -10, 'sW'], ['t + ', -10], ['φ', -10, 'sP'], [')', -10]], 0, 999, { seed: 30, tilt: 0.8 });
  geo.formula.style.width = '108rem'; geo.formula.style.textAlign = 'center';
  geo.box = B; geo.ink = ink; geo.under = under;
  /** arrows + labels under A, ω, φ; call after fonts are loaded. times = [tA, tW, tP] */
  geo.labels = (times) => {
    const k = 1080 / world.offsetWidth, F = geo.formula;
    const pos = (cls) => { const s = F.querySelector('.' + cls);
      return { x: (F.offsetLeft + s.offsetLeft + s.offsetWidth / 2) * k, top: (F.offsetTop + s.offsetTop) * k, bot: (F.offsetTop + s.offsetTop + s.offsetHeight) * k, w: s.offsetWidth * k }; };
    const ly = 566;
    [['sA', 'biên độ', -60], ['sW', 'tần số góc', 0], ['sP', 'pha ban đầu', 40]].forEach(([cls, txt, dx], i) => {
      const s = pos(cls), t0 = times[i], seed = 51 + i, dd = done ? 0 : 1;
      P.marker(under, s.x - s.w * 0.75, s.top + (s.bot - s.top) * 0.42, s.w * 1.5, (s.bot - s.top) * 0.42, t0, 0.3 * dd, { seed });
      const lx = s.x + dx;
      P.arrow(ink, s.x, s.bot + 10, lx, ly - 14, t0 + 0.12, 0.35 * dd, { w: 3.4, head: 16, seed: seed + 5, bend: 10 });
      const el = P.text(world, 0, ly, 'lbl', txt, t0 + 0.4, done ? 999 : 16, { seed: seed + 9 });
      el.style.left = (P.clamp(lx - el.offsetWidth * k / 2, 96, 984 - el.offsetWidth * k) / 10) + 'rem';
    });
  };

  /* C. box 2: rotating vector + scope icon + notes */
  tab(under, ink, 84, 700, 370, '2', 'VECTƠ QUAY', tt('tab2', 99), 22);
  const S = { x: 104, y: 776, w: 382, h: 236 };
  geo.scope = { cx: S.x + S.w / 2, cy: S.y + S.h / 2, w: S.w, h: S.h, ox: S.x + 92, oy: S.y + 118, r: 62 };
  P.fill(under, P.roundRect(S.x + 10, S.y + 10, S.w, S.h, 22, 5), tt('scope', 99), 'rgba(80,80,92,.24)');
  P.fill(under, P.roundRect(S.x, S.y, S.w, S.h, 22, 5), tt('scope', 99), '#0b120d');
  P.stroke(ink, P.roundRect(S.x, S.y, S.w, S.h, 22, 5), tt('scope', 99), done ? 0 : 0.4, { w: 4.5, seed: 17 });
  // tiny phosphor drawing inside the icon: circle + its sine
  const g = 'rgba(110,255,160,.9)';
  P.stroke(ink, P.arcPts(S.x + 92, S.y + 118, 62, 62, 0, Math.PI * 2.05), tt('scope', 99) + 0.25, done ? 0 : 0.35, { w: 3, color: g, seed: 21, double: false, amp: 0.5 });
  const sine = []; for (let i = 0; i <= 40; i++) sine.push([S.x + 172 + i * 4.8, S.y + 118 - 62 * Math.cos(i / 40 * Math.PI * 2.4)]);
  P.stroke(ink, sine, tt('scope', 99) + 0.45, done ? 0 : 0.35, { w: 3, color: g, seed: 22, double: false, amp: 0.5 });
  P.stroke(ink, [[S.x + 92, S.y + 118], [S.x + 92 + 62 * Math.cos(-0.7), S.y + 118 + 62 * Math.sin(-0.7)]], tt('scope', 99) + 0.4, 0.15, { w: 3, color: g, seed: 23, double: false, amp: 0.3 });
  // legs + knobs
  P.stroke(ink, [[S.x + 60, S.y + S.h], [S.x + 44, S.y + S.h + 26]], tt('scope', 99) + 0.3, 0.1, { w: 4, seed: 24 });
  P.stroke(ink, [[S.x + S.w - 60, S.y + S.h], [S.x + S.w - 44, S.y + S.h + 26]], tt('scope', 99) + 0.35, 0.1, { w: 4, seed: 25 });
  // notes (only on the finished page)
  const N = tt('notes', 99);
  const nl = [
    [['VTCB', N, 'kw'], [':  v', N], ['max', N, 'sub'], [' = ωA', N, 'yl']],
    [['Biên', N, 'kw'], [':  v = 0', N]],
    [['a', N], ['max', N, 'sub'], [' = ω²A', N]],
    [['T = 2π/ω', N]],
  ];
  nl.forEach((parts, i) => P.text(world, 96, 1062 + i * 74, 'note big', parts, 0, 999, { seed: 70 + i }));

  /* D. slot for the worked-problem sheet (right column) */
  tab(under, ink, 584, 700, 330, '3', 'BÀI MẪU', tt('tab3', 99), 23);
  geo.slot = { x: 566, y: 772, w: 430, h: 764 };

  /* E. closing stamp */
  geo.stamp = P.text(world, 84, 1384, 'stamp', 'LƯU LẠI ĐỂ ÔN ✓', tt('stamp', 99), 16, { seed: 90 });
  return geo;

  function tab(under, ink, x, y, w, num, label, t0, seed) {
    const h = 62;
    P.fill(ink, [[x, y], [x + w, y], [x + w - 16, y + h / 2], [x + w, y + h], [x, y + h]], t0 + 0.05, 'var(--paper)');
    P.marker(ink, x + 6, y + 8, w - 26, h - 16, t0 + 0.05, done ? 0 : 0.3, { seed: seed });
    P.stroke(ink, [[x, y], [x + w, y], [x + w - 16, y + h / 2], [x + w, y + h], [x, y + h], [x, y - 3]], t0, done ? 0 : 0.35, { w: 3.4, seed: seed + 100, bg: true });
    P.text(world, x + 18, y + 6, 'tab', num + '  ' + label, t0 + 0.15, 30, { seed: seed + 200 });
  }
}
