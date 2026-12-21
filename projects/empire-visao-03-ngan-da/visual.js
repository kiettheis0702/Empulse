/* Vì sao? #03 — why a full bottle bulges (or a glass jar cracks) in the freezer.
 * Setups cross-fade on global time so cuts never reset the picture:
 * freezer (bottle + jar) → beaker (+9 % column) → lens into the molecules → back to the bottle under pressure
 * → floating ice cube (≈92 % submerged) → lake freezing from the top → ice-cube tray question.
 * Volumes/densities follow the sources (ice ≈ 0.917 g/cm³, +9 % volume); molecule drawing is schematic.
 */
EK.visual({
  build(K) {
    const C = K.C, defs = K.defs;
    const lin = (id, stops, x2 = 0, y2 = 1) => { const g = K.s('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, defs); stops.forEach(([o, c, op]) => K.s('stop', { offset: o, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g)); };
    lin('wat', [['0%', '#69b8f0'], ['100%', '#2c78c2']]);
    lin('ice', [['0%', '#f4fbff'], ['100%', '#bfe3f7']]);
    lin('glass', [['0%', '#ffffff', .22], ['100%', '#ffffff', .08]], 1, 0);
    const iceBlue = '#dff2ff', waterBlue = '#3f95da';
    const G = {};

    // ---------- freezer: plastic bottle + glass jar ----------
    G.freezer = K.g();
    K.s('rect', { x: 130, y: 615, width: 700, height: 560, rx: 30, fill: '#0e2b47', stroke: '#9fd4ff', 'stroke-opacity': .35, 'stroke-width': 4 }, G.freezer);
    for (let i = 0; i < 7; i++) { const r = VG.rand(i + 21); K.text(170 + r() * 620, 660 + r() * 480, '❄', { size: 30 + r() * 20, color: '#9fd4ff', parent: G.freezer }).setAttribute('opacity', .25); }
    K.text(160, 655, 'NGĂN ĐÁ', { size: 22, weight: 800, color: '#9fd4ff', ls: 4, anchor: 'start', parent: G.freezer }).setAttribute('opacity', .6);
    const bottle = K.g(G.freezer); K.place(bottle, 360, 1100);
    const bClip = K.s('clipPath', { id: 'bclip' }, defs), bClipPath = K.s('path', { d: '' }, bClip);
    const bFill = K.g(bottle, { 'clip-path': 'url(#bclip)' });
    const bWater = K.s('rect', { x: -140, y: -330, width: 280, height: 340, fill: waterBlue }, bFill);
    const bCrystal = K.g(bFill);
    for (let i = 0; i < 9; i++) { const r = VG.rand(i + 40); const x = -80 + r() * 160, y = -300 + r() * 280; K.s('path', { d: `M${x} ${y} l18 -10 M${x} ${y} l-18 -10 M${x} ${y} v22`, stroke: '#ffffff', 'stroke-width': 3, opacity: .8 }, bCrystal); }
    const bOutline = K.s('path', { d: '', fill: 'url(#glass)', stroke: '#e6f4ff', 'stroke-width': 5, 'stroke-linejoin': 'round' }, bottle);
    K.s('rect', { x: -34, y: -372, width: 68, height: 34, rx: 8, fill: '#f9a619' }, bottle);
    const push = K.g(bottle), pushArrows = [];
    [[-1, -150], [1, -150], [-1, -60], [1, -60]].forEach(([d, y]) => pushArrows.push(K.arrow(d * 70, y, d * 150, y, { color: C.red, width: 7, parent: push })));
    const jar = K.g(G.freezer); K.place(jar, 640, 1100);
    const jWater = K.s('rect', { x: -88, y: -240, width: 176, height: 236, rx: 18, fill: waterBlue }, jar);
    K.s('rect', { x: -96, y: -250, width: 192, height: 252, rx: 22, fill: 'url(#glass)', stroke: '#e6f4ff', 'stroke-width': 5 }, jar);
    K.s('rect', { x: -78, y: -282, width: 156, height: 34, rx: 8, fill: '#9aa7b1' }, jar);
    const crack = K.s('path', { d: 'M-40 -246 L-18 -190 L-46 -150 L-10 -96 L-34 -44 L-6 -4', fill: 'none', stroke: '#ffffff', 'stroke-width': 5, 'stroke-linejoin': 'round' }, jar);
    const jarLabel = K.text(640, 1145, 'THUỶ TINH', { size: 22, weight: 800, color: C.muted, ls: 3, parent: G.freezer });
    const btlLabel = K.text(360, 1145, 'CHAI NHỰA', { size: 22, weight: 800, color: C.muted, ls: 3, parent: G.freezer });
    const later = K.tag(480, 660, '8 GIỜ SAU', { w: 240, h: 60, size: 28, stroke: '#9fd4ff', parent: G.freezer });
    const volTag = K.tag(480, 680, '1 L nước → 1,09 L đá', { w: 420, h: 64, size: 30, stroke: C.gold, parent: G.freezer });
    const hookQ = K.text(805, 880, '?', { size: 150, weight: 900, color: C.gold, parent: G.freezer });

    // ---------- beaker: +9 % column ----------
    G.beaker = K.g();
    const bx = 540, base = 1150, h1 = 420, h9 = h1 * 1.09, h92 = h1 * 0.92;
    K.s('rect', { x: bx - 120, y: base - 500, width: 240, height: 500, rx: 16, fill: 'url(#glass)', stroke: '#e6f4ff', 'stroke-width': 5 }, G.beaker);
    const col = K.s('rect', { x: bx - 112, y: base - h1, width: 224, height: h1 - 6, rx: 10, fill: waterBlue }, G.beaker);
    for (let i = 1; i <= 10; i++) K.s('line', { x1: bx - 120, x2: bx - (i % 5 ? 98 : 84), y1: base - h1 * i / 10, y2: base - h1 * i / 10, stroke: '#e6f4ff', 'stroke-width': 3, opacity: .7 }, G.beaker);
    K.text(bx - 140, base - h1 + 10, '1,00 L', { size: 26, weight: 800, anchor: 'end', parent: G.beaker });
    const lineA = K.g(G.beaker), lineB = K.g(G.beaker);
    K.s('line', { x1: bx - 130, x2: bx + 130, y1: base - h92, y2: base - h92, stroke: C.muted, 'stroke-width': 4, 'stroke-dasharray': '12 10' }, lineA);
    K.text(bx + 150, base - h92 + 10, 'A · co lại?', { size: 28, weight: 800, color: C.muted, anchor: 'start', parent: lineA });
    const lb = K.s('line', { x1: bx - 130, x2: bx + 130, y1: base - h9, y2: base - h9, stroke: C.gold, 'stroke-width': 4, 'stroke-dasharray': '12 10' }, lineB);
    const lbt = K.text(bx + 150, base - h9 + 10, 'B · nở ra?', { size: 28, weight: 800, color: C.gold_hi, anchor: 'start', parent: lineB });
    const plus9 = K.text(bx + 150, base - h9 + 52, '+9%', { size: 44, weight: 900, color: C.gold_hi, anchor: 'start', parent: G.beaker });

    // ---------- lens: molecules liquid → hexagonal ice ----------
    G.lens = K.g();
    const lcx = 540, lcy = 895, R = 270;
    const lclip = K.s('clipPath', { id: 'lclip' }, defs); K.s('circle', { cx: lcx, cy: lcy, r: R }, lclip);
    K.s('circle', { cx: lcx, cy: lcy, r: R + 10, fill: '#071423', stroke: C.gold, 'stroke-width': 8 }, G.lens);
    const inner = K.g(G.lens, { 'clip-path': 'url(#lclip)' });
    const bonds = K.g(inner), mols = [];
    // honeycomb: molecules sit on the vertices of pointy-top hexagons (side a); bonds join vertices one side apart
    const a = 70, uniq = [];
    for (let row = -4; row <= 4; row++) for (let c = -4; c <= 4; c++) {
      const hx = lcx + c * Math.sqrt(3) * a + (Math.abs(row) % 2 ? Math.sqrt(3) * a / 2 : 0), hy = lcy + row * 1.5 * a;
      for (let k = 0; k < 6; k++) {
        const ang = (Math.PI / 180) * (90 + 60 * k), p = [hx + a * Math.cos(ang), hy + a * Math.sin(ang)];
        if (Math.hypot(p[0] - lcx, p[1] - lcy) < R + 20 && !uniq.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 8)) uniq.push(p);
      }
    }
    const rr = VG.rand(5);
    uniq.forEach((p, i) => {
      // liquid: the same molecules packed closer (≈9 % less area → scale 0.955 linear in 2-D sketch) with jitter
      const lq = [lcx + (p[0] - lcx) * .86 + (rr() - .5) * 34, lcy + (p[1] - lcy) * .86 + (rr() - .5) * 34];
      const g = K.g(inner); K.s('circle', { cx: 0, cy: 0, r: 15, fill: '#ff6b57' }, g);
      K.s('circle', { cx: -15, cy: 11, r: 9, fill: '#f6f1e7' }, g); K.s('circle', { cx: 15, cy: 11, r: 9, fill: '#f6f1e7' }, g);
      mols.push({ g, ice: p, liq: lq, ph: rr() * 6.28, rot: rr() * 360 });
    });
    uniq.forEach((p, i) => uniq.forEach((q, j) => { if (j > i && Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - a) < 6) K.s('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: C.gold_hi, 'stroke-width': 3, 'stroke-dasharray': '6 7' }, bonds); }));
    const lensTag = K.text(165, 880, '', { size: 30, weight: 900, color: C.ink, parent: G.lens });
    const lensSub = K.text(165, 920, '', { size: 24, weight: 700, color: C.muted, parent: G.lens });

    // ---------- floating ice cube in a glass ----------
    G.glass = K.g();
    const gx0 = 540, gTop = 690, gBot = 1160, wl = 900;
    K.s('rect', { x: gx0 - 92 - 120, y: wl, width: 424, height: gBot - wl - 6, rx: 6, fill: 'url(#wat)', opacity: .9 }, G.glass);
    K.s('path', { d: `M${gx0 - 215} ${gTop} L${gx0 - 195} ${gBot} H${gx0 + 195} L${gx0 + 215} ${gTop}`, fill: 'none', stroke: '#e6f4ff', 'stroke-width': 6 }, G.glass);
    const cube = K.g(G.glass), side = 200, sub = side * .917;     // submerged depth = density ratio
    K.s('rect', { x: -side / 2, y: -(side - sub), width: side, height: side, rx: 18, fill: 'url(#ice)', stroke: '#9ccbe6', 'stroke-width': 4 }, cube);
    K.s('rect', { x: -side / 2, y: 0, width: side, height: sub, rx: 0, fill: waterBlue, opacity: .35 }, cube);
    K.s('line', { x1: gx0 - 260, x2: gx0 + 260, y1: wl, y2: wl, stroke: '#bfe3f7', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, G.glass);
    const above = K.text(gx0 - 245, wl - 40, '≈ 8% nổi', { size: 30, weight: 800, color: C.gold_hi, anchor: 'end', parent: G.glass });
    const below = K.text(gx0 - 245, wl + 110, '≈ 92% chìm', { size: 30, weight: 800, color: '#bfe3f7', anchor: 'end', parent: G.glass });

    // ---------- lake cross-section ----------
    G.lake = K.g();
    K.s('path', { d: 'M90 760 C200 770 230 1150 540 1170 C850 1150 880 770 990 760 V1190 H90 Z', fill: '#2a4f3a' }, G.lake);
    const lakeClip = K.s('clipPath', { id: 'lake' }, defs); K.s('path', { d: 'M110 770 C210 780 240 1140 540 1150 C840 1140 870 780 970 770 Z' }, lakeClip);
    const lw = K.g(G.lake, { 'clip-path': 'url(#lake)' });
    K.s('rect', { x: 100, y: 770, width: 880, height: 400, fill: 'url(#wat)' }, lw);
    const iceSheet = K.s('rect', { x: 100, y: 770, width: 880, height: 0, fill: iceBlue }, lw);
    const fish = K.g(lw);
    K.s('path', { d: 'M0 0 C30 -26 80 -20 100 0 C80 20 30 26 0 0 Z M0 0 L-30 -22 L-30 22 Z', fill: '#f9a619' }, fish);
    K.s('circle', { cx: 76, cy: -5, r: 5, fill: '#0b1e33' }, fish);
    K.text(860, 830, '0°C', { size: 30, weight: 900, color: '#0b1e33', parent: G.lake });
    K.text(540, 1110, '≈ 4°C', { size: 30, weight: 900, color: '#e6f4ff', parent: G.lake });

    // ---------- ice tray ----------
    G.tray = K.g();
    K.s('rect', { x: 230, y: 820, width: 620, height: 230, rx: 26, fill: '#dfe8ef', stroke: '#9aa7b1', 'stroke-width': 5 }, G.tray);
    const trayWater = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { K.s('rect', { x: 255 + c * 148, y: 842 + r * 102, width: 128, height: 86, rx: 14, fill: '#b9c6d0' }, G.tray); trayWater.push(K.s('rect', { x: 255 + c * 148, y: 842 + r * 102, width: 128, height: 86, rx: 14, fill: waterBlue, opacity: .85 }, G.tray)); }
    const trayQ = K.text(540, 800, '?', { size: 150, weight: 900, color: C.gold, parent: G.tray });

    return { G, bottle, bClipPath, bOutline, bWater, bCrystal, push, pushArrows, jWater, crack, later, volTag, hookQ,
      col, lineA, lineB, lb, lbt, plus9, h1, h9, base, mols, bonds, lensTag, lensSub, cube, wl, above, below, iceSheet, fish, trayQ, iceBlue, waterBlue, btlLabel, jarLabel };
  },

  frame(K, s, T) {
    const S = (id) => K.sceneStart(id), id = K.scene.id, t = T - K.T0, at = K.at;
    const cue = (p, fb) => K.cue(p, fb);
    // cross-fade each setup in over 0.5 s at its first scene and out over 0.5 s at the next setup's start
    const span = (from, to) => at(T, S(from), S(from) + .5) * (1 - at(T, S(to), S(to) + .5));
    K.show(s.G.freezer, (1 - at(T, S('predict'), S('predict') + .5)) + span('bottle', 'float'));
    K.show(s.G.beaker, span('predict', 'bottle') * (1 - at(T, S('molecule') + .6, S('molecule') + 1.3)));
    K.show(s.G.lens, span('molecule', 'bottle'));
    K.show(s.G.glass, span('float', 'answer'));
    K.show(s.G.lake, span('answer', 'outro'));
    K.show(s.G.tray, at(T, S('outro'), S('outro') + .5));

    // ---------- bottle: freeze + bulge (hook), pressure (bottle scene) ----------
    let freeze = 0, bulge = 0, crackP = 0;
    if (T < S('predict')) {
      const nextDay = id === 'hook' ? cue('Sáng hôm sau', 2.2) : 2.2;
      freeze = at(t, .9, nextDay + .6); bulge = at(t, nextDay - .3, nextDay + 1.2);
      crackP = id === 'hook' ? at(t, cue('còn nứt', 4.2) - .2, cue('còn nứt', 4.2) + .5) : 1;
      K.show(s.later, at(t, nextDay - .3, nextDay) * (1 - at(t, nextDay + 2.2, nextDay + 2.6)));
      K.show(s.volTag, 0);
      K.show(s.hookQ, at(t, cue('cái gì đã đẩy', 5.8) - .2, cue('cái gì đã đẩy', 5.8) + .3));
      K.show(s.push, 0);
    } else {
      // bottle scene replays: water freezes, walls pushed outward, then the jar cracks
      const go = id === 'bottle' ? cue('đẩy vào thành chai', 3) : 3;
      freeze = at(t, .2, 1.6); bulge = at(t, go - .4, go + .8);
      const crackT = id === 'bottle' ? cue('có thể nứt', 6.5) : 6.5;   // cue only exists in the bottle scene
      crackP = at(t, crackT - .2, crackT + .5);
      K.show(s.later, 0); K.show(s.hookQ, 0);
      K.show(s.volTag, at(t, .3, .8));
      K.show(s.push, at(t, go - .5, go) * (1 - at(t, go + 2.5, go + 3)));
      s.pushArrows.forEach((ar) => K.grow(ar, at(t, go - .5, go + .4)));
    }
    const w = 70 + 22 * bulge;
    const d = `M-28 -340 V-300 C-28 -270 ${-w} -262 ${-w} -220 V-40 C${-w} -10 ${-w + 18} 0 ${-w + 40} 0 H${w - 40} C${w - 18} 0 ${w} -10 ${w} -40 V-220 C${w} -262 28 -270 28 -300 V-340 Z`;
    s.bOutline.setAttribute('d', d); s.bClipPath.setAttribute('d', d);   // clip is in the bottle's own coordinates
    s.bWater.setAttribute('fill', freeze > .5 ? s.iceBlue : s.waterBlue); K.show(s.bWater, 1);
    s.bWater.setAttribute('opacity', 1);
    K.show(s.bCrystal, at(freeze, .4, 1));
    s.jWater.setAttribute('fill', freeze > .5 ? s.iceBlue : s.waterBlue);
    K.trace(s.crack, crackP); K.show(s.crack, crackP > .01 ? 1 : 0);

    // ---------- beaker (state valid in every scene so cross-fades show the right pose) ----------
    {
      const ans = id === 'predict' ? cue('Nước nở ra', 6) : 6, ask = id === 'predict' ? cue('co lại hay nở ra', 2.5) : 2.5;
      const grow = T < S('predict') ? 0 : at(T, S('predict') + ans - .2, S('predict') + ans + 1);
      const h = K.mix(s.h1, s.h9, grow);
      s.col.setAttribute('y', s.base - h); s.col.setAttribute('height', h - 6);
      s.col.setAttribute('fill', grow > .4 ? s.iceBlue : s.waterBlue);
      const shown = at(T, S('predict') + ask - .3, S('predict') + ask);
      K.show(s.lineA, shown * (1 - grow * .6)); K.show(s.lineB, shown); K.show(s.plus9, grow);
    }

    // ---------- lens: from the beaker into the molecules ----------
    {
      const open = at(T, S('molecule') + .2, S('molecule') + 1.1);
      const hb = id === 'molecule' ? cue('liên kết hiđrô', 3.6) : 3.6;
      const bond = T >= S('bottle') ? 1 : at(T, S('molecule') + hb - .3, S('molecule') + hb + 1.4);
      K.place(s.G.lens, 540 * (1 - Math.max(.05, open)), 895 * (1 - Math.max(.05, open)), Math.max(.05, open));
      s.mols.forEach((m) => {
        const jx = Math.sin(T * 3.1 + m.ph) * 9 * (1 - bond), jy = Math.cos(T * 2.7 + m.ph) * 9 * (1 - bond);
        K.place(m.g, K.mix(m.liq[0], m.ice[0], bond) + jx, K.mix(m.liq[1], m.ice[1], bond) + jy, 1, (m.rot + T * 40 * (1 - bond)) % 360);
      });
      K.show(s.bonds, at(bond, .6, 1));
      s.lensTag.textContent = bond < .5 ? 'NƯỚC LỎNG' : 'NƯỚC ĐÁ';
      s.lensSub.textContent = bond < .5 ? 'chen chúc' : 'lưới rỗng';
    }

    // ---------- floating cube ----------
    {
      const tf = T - S('float'), kl = id === 'float' ? cue('khối lượng riêng', 3) : 3;
      const bob = Math.sin(T * 2.2) * 4 * at(tf, .3, 1.4);
      K.place(s.cube, 540, K.mix(620, s.wl, K.back(K.clamp((tf - .3) / 1.1))) + bob);
      K.show(s.above, at(tf, kl - .2, kl + .4)); K.show(s.below, at(tf, kl, kl + .6));
    }

    // ---------- lake ----------
    s.iceSheet.setAttribute('height', (at(T, S('answer') + .4, S('answer') + 3) * 70).toFixed(1));
    K.place(s.fish, 380 + ((T * 70) % 420), 1010 + Math.sin(T * 1.7) * 12);
    K.show(s.trayQ, id === 'outro' ? at(t, .5, 1) : 0);
    K.place(s.trayQ, 0, K.wave(T, 2.2, 8));
  },
});
