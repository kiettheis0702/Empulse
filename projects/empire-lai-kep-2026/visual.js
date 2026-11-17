/* Toán thú vị #04 — 100 triệu nhận ngay vs 1.000đ nhân đôi 20 ngày (u_n = 1000 * 2^(n-1)).
 * Built with the 2026 Simulation Kit (`EK.cameraRig`, `EK.scaleBalance`, `EK.axes`, `EK.brace`).
 * Pure function of global video time T; clipped safely inside y=590..1185, x=48..938 (TikTok safe zone).
 */
EK.visual({
  build(K) {
    const C = K.C;
    const cam = K.cameraRig({ x: 48, y: 590, w: 890, h: 595, cx: 493, cy: 888 });

    // Phase 1 (hook + predict): Balance scale comparing 100M flat vs 1,000d doubling
    const scaleG = K.g(cam.world);
    const bal = K.scaleBalance({ x: 493, y: 810, arm: 210, drop: 132, postH: 215, color: C.gold }, scaleG);

    // Left cargo: 100M gold bar (compact inside suspension strings)
    K.s('rect', { x: -58, y: -50, width: 116, height: 50, rx: 10, fill: '#f59e0b', stroke: '#fef3c7', 'stroke-width': 3, 'data-vg-bg': '1' }, bal.left);
    K.text(0, -17, '100tr', { size: 26, weight: 900, color: '#091526', parent: bal.left });

    // Right cargo: growing exponential stack
    const rightCoin = K.g(bal.right);
    const rBox = K.s('rect', { x: -58, y: -38, width: 116, height: 38, rx: 10, fill: C.teal, stroke: '#e0f2fe', 'stroke-width': 3, 'data-vg-bg': '1' }, rightCoin);
    const rTxt = K.text(0, -11, '1.000đ', { size: 24, weight: 900, color: '#ffffff', parent: rightCoin });

    // Phase 2 (explain + answer + outro): Exponential curve u_n = 0.001 * 2^(n-1) million VND (Day 1..20 -> 0..524.3M)
    const chartG = K.g(cam.world);
    const ax = K.axes({
      x: 155, y: 675, w: 595, h: 385,
      xDomain: [1, 20], yDomain: [0, 560],
      xLabel: 'Ngày 1 → 20', yLabel: 'Triệu đồng',
      grid: 4, textColor: C.ink, axisColor: C.muted,
    }, chartG);

    // Reference dashed horizontal line at 100 million VND
    const y100 = ax.py(100);
    K.s('line', { x1: 155, x2: 750, y1: y100, y2: y100, stroke: '#f87171', 'stroke-width': 3, 'stroke-dasharray': '9 7', 'data-vg-bg': '1' }, chartG);
    const refTag = K.g(chartG);
    K.place(refTag, 280, y100 - 30);
    K.s('rect', { x: -110, y: -20, width: 220, height: 40, rx: 10, fill: C.card, stroke: '#f87171', 'stroke-width': 2.5, 'data-vg-bg': '1' }, refTag);
    K.text(0, 8, 'Mốc 100 triệu', { size: 22, weight: 800, color: '#fca5a5', parent: refTag });

    const expFn = (day) => (1000 * Math.pow(2, day - 1)) / 1e6;
    const curve = ax.plot(expFn, {
      samples: 76, color: C.gold, width: 7, pillBg: C.card,
      readoutFmt: (d, val) => val < 1 ? `N${Math.round(d)}: ${Math.round(val * 1000)}k` : `N${Math.round(d)}: ${val.toFixed(1).replace('.', ',')}tr`,
    });

    // Brace to the RIGHT of the curve (offset > 0 opens rightward into clean margin x=765..910 < 938 safe zone!)
    const jumpBrace = K.brace(768, ax.py(524.3), 768, ax.py(65.5), '×8!', {
      offset: -22, color: C.teal, textColor: '#5eead4', size: 25,
    }, chartG);

    return { cam, scaleG, bal, rBox, rTxt, chartG, curve, jumpBrace };
  },

  frame(K, s, T) {
    const S = K.sceneStart;
    const toChart = K.at(T, S('explain') - 0.15, S('explain') + 0.45);

    // 1. Scale phase (hook -> predict)
    K.show(s.scaleG, 1 - toChart);
    const revAt = K.scene.id === 'predict' ? S('predict') + K.cue('thắng áp đảo', 2.8) : S('predict') + 2.8;
    const flip = K.at(T, revAt - 0.3, revAt + 0.7);
    const wobble = Math.sin(T * 2.2) * 1.4 * (1 - flip);
    s.bal.update(K.mix(-13, 15, flip) + wobble, 1 - toChart);
    const hGrow = K.mix(38, 66, flip);
    s.rBox.setAttribute('y', (-hGrow).toFixed(1));
    s.rBox.setAttribute('height', hGrow.toFixed(1));
    s.rTxt.setAttribute('y', (-hGrow / 2 + 8).toFixed(1));
    s.rTxt.textContent = flip > 0.55 ? '524tr!' : '1.000đ';

    // 2. Exponential graph phase (explain -> answer -> outro)
    K.show(s.chartG, toChart);
    const pExplain = K.at(T, S('explain') + 0.3, S('explain') + 4.2) * 0.52;
    const pAnswer = K.at(T, S('answer') + 0.2, S('answer') + 3.6) * 0.48;
    const plotP = K.clamp(pExplain + pAnswer, 0.04, 1);
    s.curve.update(plotP, toChart);

    const braceP = K.at(T, S('answer') + 2.4, S('answer') + 3.4) * (1 - K.at(T, S('outro'), S('outro') + 0.5));
    s.jumpBrace.update(braceP * toChart);

    // Gentle camera focus keeping left axis label ("Triệu đồng" at x=155) 100% unclipped inside x=48..938
    s.cam.keyframes(T, [
      { t: 0, x: 493, y: 888, zoom: 1.0 },
      { t: S('explain') + 0.5, x: 493, y: 888, zoom: 1.0 },
      { t: S('answer') + 1.8, x: 515, y: 865, zoom: 1.05 },
      { t: S('outro') + 0.6, x: 493, y: 888, zoom: 1.0 },
    ]);
  },
});
