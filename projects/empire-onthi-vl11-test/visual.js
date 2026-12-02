/* Ôn thi Vật lý 11 — bản thử 10 s để duyệt form "empire/on-thi".
 * hook: poster → hai ô chương (Dao động / Sóng) chạy mô phỏng mini → ô Dao động phóng to thành sân khấu cảnh sau.
 * dd1 : con lắc lò xo ngang dao động thật x = A cos(ωt) (φ = 0, T = 2 s) + bút ghi vẽ đồ thị li độ theo thời gian
 *       (trục t hướng xuống) + thẻ công thức; mỗi ký hiệu đổi màu và gắn tên đúng lúc lời đọc nhắc tới.
 * Mọi trạng thái là hàm của T (giây toàn video) nên không "reset" ở chỗ cắt cảnh.
 * Công thức dùng font hệ thống Cambria vì Be Vietnam Pro không có chữ Hy Lạp (ω, φ, π).
 */
EK.visual({
  build(K) {
    const C = K.C;
    const MATH = "'Cambria Math', Cambria, 'Times New Roman', serif";
    const mtext = (x, y, str, o) => {
      const e = K.text(x, y, str, Object.assign({ weight: 400 }, o));
      e.style.fontFamily = MATH;
      if (o && o.italic) e.setAttribute('font-style', 'italic');
      return e;
    };

    /* ---------- hook: two chapter tiles ---------- */
    function tile(part, name) {
      const g = K.g();
      const box = K.s('rect', { x: 0, y: 0, width: 404, height: 400, rx: 28, fill: C.card, stroke: C.line, 'stroke-width': 3, 'data-vg-bg': '1' }, g);
      K.text(36, 64, part, { size: 26, weight: 800, color: C.gold_text, anchor: 'start', ls: 4, parent: g });
      K.text(202, 356, name, { size: 58, weight: 900, color: C.ink, parent: g });
      return { g, box, art: K.g(g) };
    }
    const t1 = tile('PHẦN 1', 'DAO ĐỘNG');
    K.s('rect', { x: 34, y: 150, width: 12, height: 104, fill: C.muted, opacity: .7 }, t1.art);
    K.s('line', { x1: 46, y1: 254, x2: 372, y2: 254, stroke: C.line, 'stroke-width': 3 }, t1.art);
    const miniSpring = K.s('path', { fill: 'none', stroke: C.ink, 'stroke-width': 4, 'stroke-linejoin': 'round' }, t1.art);
    const miniBlock = K.s('rect', { y: 196, width: 70, height: 56, rx: 9, fill: C.gold }, t1.art);

    const t2 = tile('PHẦN 2', 'SÓNG');
    const miniWave = K.s('path', { fill: 'none', stroke: C.teal, 'stroke-width': 5, 'stroke-linecap': 'round' }, t2.art);
    const miniDot = K.s('circle', { cx: 202, r: 11, fill: C.red }, t2.art);

    /* ---------- dd1: horizontal spring oscillator + pen recorder ---------- */
    const app = K.g();
    const X0 = 540, AMP = 230, GROUND = 740;
    K.s('rect', { x: 96, y: 640, width: 18, height: 100, fill: C.muted, opacity: .7 }, app);
    for (let i = 0; i < 6; i++) K.s('line', { x1: 96, y1: 650 + i * 16, x2: 84, y2: 662 + i * 16, stroke: C.muted, 'stroke-width': 2, opacity: .7 }, app);
    K.s('line', { x1: 114, y1: GROUND, x2: 980, y2: GROUND, stroke: C.line, 'stroke-width': 3 }, app);
    [['−A', X0 - AMP], ['O', X0], ['+A', X0 + AMP]].forEach(([lab, x]) => {
      K.s('line', { x1: x, y1: GROUND, x2: x, y2: GROUND + 14, stroke: C.muted, 'stroke-width': 3 }, app);
      mtext(x, GROUND + 48, lab, { size: 32, color: C.muted, italic: lab !== 'O', parent: app });
    });
    const spring = K.s('path', { fill: 'none', stroke: C.ink, 'stroke-width': 5, 'stroke-linejoin': 'round' }, app);
    const block = K.g(app);
    K.s('rect', { x: -55, y: -88, width: 110, height: 88, rx: 12, fill: C.gold, 'data-vg-bg': '1' }, block);
    mtext(0, -28, 'm', { size: 48, color: '#0b1e33', italic: true, parent: block });

    // recorder strip: x horizontal (same scale as the spring), t grows downward
    const STRIP_Y = 806, STRIP_H = 236;
    K.s('rect', { x: 290, y: STRIP_Y, width: 500, height: STRIP_H, rx: 14, fill: C.card, stroke: C.line, 'stroke-width': 2, 'data-vg-bg': '1' }, app);
    [X0 - AMP, X0, X0 + AMP].forEach((x) => K.s('line', { x1: x, y1: STRIP_Y + 6, x2: x, y2: STRIP_Y + STRIP_H - 6, stroke: C.line, 'stroke-width': 2, 'stroke-dasharray': '6 8' }, app));
    const clip = K.s('clipPath', { id: 'strip-clip' }, K.defs);
    K.s('rect', { x: 290, y: STRIP_Y, width: 500, height: STRIP_H, rx: 14 }, clip);
    const trace = K.s('path', { fill: 'none', stroke: C.teal, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'clip-path': 'url(#strip-clip)' }, app);
    const stem = K.s('line', { stroke: C.teal, 'stroke-width': 3, 'stroke-dasharray': '4 6', opacity: .8 }, app);
    const pen = K.s('circle', { r: 10, fill: C.teal }, app);
    const tArrow = K.arrow(830, STRIP_Y + 10, 830, STRIP_Y + STRIP_H - 10, { color: C.muted, width: 4, parent: app });
    mtext(862, STRIP_Y + STRIP_H - 14, 't', { size: 38, color: C.muted, italic: true, parent: app });

    // amplitude brace (appears with "biên độ")
    const brace = K.g(app);
    K.s('path', { d: `M${X0} 632 V618 H${X0 + AMP} V632`, fill: 'none', stroke: C.gold_hi, 'stroke-width': 4 }, brace);
    mtext(X0 + AMP / 2, 608, 'A', { size: 38, color: C.gold_hi, italic: true, parent: brace });

    /* ---------- formula card ---------- */
    const card = K.g();
    const cardBox = K.s('rect', { x: 72, y: 1080, width: 868, height: 280, rx: 28, fill: C.card, stroke: C.line, 'stroke-width': 3, 'data-vg-bg': '1' }, card);
    K.text(108, 1132, 'PHƯƠNG TRÌNH LI ĐỘ', { size: 28, weight: 800, color: C.gold_text, anchor: 'start', ls: 4, parent: card });
    const fx = K.s('text', { x: 506, y: 1226, 'font-size': 92, 'text-anchor': 'middle', fill: C.ink }, card);
    fx.style.fontFamily = MATH;
    const parts = [['x', 1], [' = '], ['A', 1, 'A'], [' cos('], ['ω', 1, 'w'], ['t', 1], [' + '], ['φ', 1, 'p'], [')']];
    const keyIdx = {}, keySpan = {};
    let n = 0;
    parts.forEach(([str, it, key]) => {
      const sp = K.s('tspan', it ? { 'font-style': 'italic' } : {}, fx);
      sp.textContent = str;
      if (key) { keyIdx[key] = n; keySpan[key] = sp; }
      n += str.length;
    });
    const LABELS = { A: ['biên độ', C.gold_hi], w: ['tần số góc', C.teal], p: ['pha ban đầu', C.green] };
    const labels = {};
    Object.entries(LABELS).forEach(([k, [str, col]]) => {
      const g = K.g(card);
      const lead = K.s('path', { fill: 'none', stroke: col, 'stroke-width': 3 }, g);
      const txt = K.text(0, 1334, str, { size: 36, weight: 800, color: col, parent: g });
      labels[k] = { g, lead, txt, col };
    });

    return { t1, t2, miniSpring, miniBlock, miniWave, miniDot, app, spring, block, trace, stem, pen, tArrow, brace, card, cardBox, fx, keyIdx, keySpan, labels, X0, AMP, STRIP_Y, STRIP_H };
  },

  frame(K, s, T) {
    const S = K.sceneStart, sH = S('hook'), sD = S('dd1');
    const inDD = K.scene.id === 'dd1';
    const springD = (x0, x1, y, coils, amp) => {
      const lead = 12, L = x1 - x0 - 2 * lead, k = coils * 2;
      let d = `M${x0} ${y} H${x0 + lead}`;
      for (let i = 1; i <= k; i++) d += ` L${(x0 + lead + L * (i - .5) / k).toFixed(1)} ${y + (i % 2 ? -amp : amp)}`;
      return d + ` L${(x1 - lead).toFixed(1)} ${y} H${x1.toFixed(1)}`;
    };

    /* ---------- hook tiles → zoom into Dao động ---------- */
    const in1 = K.at(T, sH + 1.0, sH + 1.45), in2 = K.at(T, sH + 1.2, sH + 1.65);
    const zoom = K.at(T, sD - .5, sD + .2);
    const out1 = 1 - K.at(T, sD - .3, sD + .05), out2 = 1 - K.at(T, sD - .6, sD - .3);
    const sc = K.mix(1, 2.3, zoom), cx = K.mix(274, 540, zoom), cy = K.mix(860 + (1 - in1) * 40, 700, zoom);
    K.place(s.t1.g, cx - 202 * sc, cy - 200 * sc, sc);
    K.show(s.t1.g, in1 * out1);
    K.place(s.t2.g, 536, 660 + (1 - in2) * 40);
    K.show(s.t2.g, in2 * out2);
    const mx = 166 + 70 * Math.cos(Math.PI * T);
    s.miniSpring.setAttribute('d', springD(46, mx, 224, 7, 13));
    s.miniBlock.setAttribute('x', mx.toFixed(1));
    let wd = '';
    for (let x = 30; x <= 374; x += 6) wd += (wd ? ' L' : 'M') + `${x} ${(200 + 50 * Math.sin((x - 30) / 344 * 4 * Math.PI - 2.4 * T)).toFixed(1)}`;
    s.miniWave.setAttribute('d', wd);
    s.miniDot.setAttribute('cy', (200 + 50 * Math.sin((202 - 30) / 344 * 4 * Math.PI - 2.4 * T)).toFixed(1));

    /* ---------- oscillator + recorder ---------- */
    const tRel = sD + .8, W = Math.PI;                      // released from +A at tRel; period 2 s
    const X = (tau) => (tau < tRel ? s.AMP : s.AMP * Math.cos(W * (tau - tRel)));
    const appA = K.at(T, sD + .05, sD + .5);
    K.show(s.app, appA);
    const bx = s.X0 + X(T);
    K.place(s.block, bx, 738);
    s.spring.setAttribute('d', springD(114, bx - 55, 694, 11, 20));
    const PX = 68;                                         // px per second down the strip
    let d = '';
    for (let tau = T; tau >= Math.max(sD + .5, T - s.STRIP_H / PX); tau -= 1 / 30) {
      d += (d ? ' L' : 'M') + `${(s.X0 + X(tau)).toFixed(1)} ${(s.STRIP_Y + (T - tau) * PX).toFixed(1)}`;
    }
    s.trace.setAttribute('d', d || 'M0 0');
    ['x1', 'x2'].forEach((a) => s.stem.setAttribute(a, bx.toFixed(1)));
    s.stem.setAttribute('y1', 742); s.stem.setAttribute('y2', s.STRIP_Y);
    s.pen.setAttribute('cx', bx.toFixed(1)); s.pen.setAttribute('cy', s.STRIP_Y);

    /* ---------- formula card, symbols named on cue ---------- */
    const tF = inDD ? K.cueT('li độ', 2.2) : Infinity;
    const tA = inDD ? K.cueT('biên độ', 4.5) : Infinity;
    const tW = inDD ? K.cueT('tần số góc', 5.5) : Infinity;
    const tP = inDD ? K.cueT('pha ban đầu', 6.5) : Infinity;
    // K.at with an Infinity window gives NaN (→ opacity 1), so cues absent from this scene map to 0 explicitly
    const win = (t0, a, b) => (isFinite(t0) ? K.at(T, t0 + a, t0 + b) : 0);
    const cIn = win(tF, -.2, .3);
    K.show(s.card, cIn);
    K.place(s.card, 0, (1 - cIn) * 30);
    K.show(s.brace, win(tA, 0, .3));
    const on = { A: win(tA, 0, .3), w: win(tW, 0, .3), p: win(tP, 0, .3) };
    const anyOn = Math.max(on.A, on.w, on.p);
    s.cardBox.setAttribute('stroke', anyOn > .5 ? K.C.gold : K.C.line);

    // label layout: under each symbol, spread so they never overlap, kept inside the card
    const items = Object.keys(s.labels).map((k) => {
      const i = s.keyIdx[k];
      const px = (s.fx.getStartPositionOfChar(i).x + s.fx.getEndPositionOfChar(i).x) / 2;
      const w = s.labels[k].txt.getComputedTextLength();
      return { k, px, w, x: px };
    });
    for (let i = 1; i < items.length; i++) {
      const a = items[i - 1], b = items[i], gap = (a.w + b.w) / 2 + 28;
      if (b.x - a.x < gap) b.x = a.x + gap;
    }
    const over = items[items.length - 1].x + items[items.length - 1].w / 2 - 912;
    if (over > 0) items.forEach((it) => { it.x -= over; });
    const under = 100 - (items[0].x - items[0].w / 2);
    if (under > 0) items.forEach((it) => { it.x += under; });
    items.forEach((it) => {
      const L = s.labels[it.k], p = on[it.k];
      L.txt.setAttribute('x', it.x.toFixed(1));
      L.lead.setAttribute('d', `M${it.px.toFixed(1)} 1268 L${it.px.toFixed(1)} 1276 L${it.x.toFixed(1)} 1292`);
      K.show(L.g, p);
      K.place(L.g, 0, (1 - p) * -12);
      s.keySpan[it.k].setAttribute('fill', p > .5 ? L.col : K.C.ink);
    });
  },
});
