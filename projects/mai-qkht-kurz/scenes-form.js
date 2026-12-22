/* Mai Tiếng Anh · Video 4 — part 1: CẤU TRÚC (inside the portal: the indigo "structure level").
 * The tiles S + HAD + V3 from the end of the hook stay on screen and act out every rule:
 * form-1 the formula and what V3 / V-ed means (verbs change form), form-2 NOT drops in between HAD and V3,
 * form-3 HAD jumps to the front of the question, note: HAD stays the same for every subject.
 * Mint = HAD / V3 (the earlier action), pink = NOT, yellow = question mark / attention. */
(function () {
'use strict';
const { C } = KIT;

/** the indigo level behind the portal (same look as the hook's portal layer) */
KIT.deepSVG = K => {
  let stars = '';
  for (let i = 0; i < 60; i++) stars += `<circle class="tw" data-ph="${(K.rnd() * 6).toFixed(2)}" cx="${(-200 + K.rnd() * 1480).toFixed(0)}" cy="${(-200 + K.rnd() * 2320).toFixed(0)}" r="${(1.4 + K.rnd() * 2.6).toFixed(1)}" fill="#E8E4FF"/>`;
  return `<rect data-vg-bg="1" x="-400" y="-400" width="1880" height="2720" fill="#1E1858"/>
    <rect data-vg-bg="1" x="-400" y="0" width="1880" height="1920" fill="url(#gInd)"/>
    <circle data-vg-bg="1" cx="540" cy="700" r="600" fill="url(#gMint)" opacity=".22"/>
    <circle data-vg-bg="1" cx="160" cy="1520" r="440" fill="#2E2580" opacity=".8"/><circle data-vg-bg="1" cx="950" cy="1260" r="280" fill="#2A2276" opacity=".9"/>
    <circle data-vg-bg="1" cx="880" cy="1180" r="160" fill="#fff" opacity=".04"/><circle data-vg-bg="1" cx="560" cy="1820" r="400" fill="#1A1550"/>
    ${stars}`;
};
const plus = (id, size = 76) => `<g id="${id}"><text y="${(size * .36).toFixed(0)}" font-size="${size}" font-weight="900" text-anchor="middle" fill="#fff" opacity=".9">+</text></g>`;
/** highlight a tile from t0: ring + glow pulse, returns a scale bump */
const hl = (K, id, t, t0, keep = .9) => {
  const k = K.prog(t, t0, .3);
  K.op(id + '-ring', k * keep);
  K.op(id + '-glow', .55 * K.eOut(k) * (1 - .65 * K.prog(t, t0 + .9, .6)));
  return Math.abs(K.bounce(t, t0, 6, 15)) * .08;
};
/** one SVG <text> per word; widths measured in ready(); placed by place() */
const wordsSVG = (id, words, size) => words.map(([w, col], i) =>
  `<text id="${id}${i}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${col}" opacity="0">${w}</text>`).join('');
const measure = (K, id, n) => { const ws = []; for (let i = 0; i < n; i++) ws.push(K.$(id + i).getComputedTextLength()); return ws; };
/** x centres for word indices `order` (gap px) centred on cx */
const wordX = (ws, order, gap, cx) => { const xs = KIT.rowX(order.map(i => ws[i]), gap, cx); const m = {}; order.forEach((i, j) => { m[i] = xs[j]; }); return m; };
const maiSVG = (K, h = 330) => `<g data-key="sticker Mai">${K.sticker('mai', 'mai-thuoc.png', h, true)}</g>`;

// ---------------------------------------------------------------- form-1 · the formula, what V3 / V-ed is
KIT.scene('form-1', K => {
  const { at, prog, eOut, lerp, clamp, tf, op, set, $ } = K;
  K.world(`${KIT.deepSVG(K)}
    ${KIT.tile('tS', 130, 148, 'gTileS', 'S', 88)}${plus('p1', 84)}${KIT.tile('tH', 230, 148, 'gTileM', 'HAD', 84)}${plus('p2', 84)}${KIT.tile('tV', 200, 148, 'gTileM', 'V3', 88)}
    <text id="tVed" x="790" y="826" font-size="40" font-weight="800" text-anchor="middle" fill="${C.mint}">hoặc V-ed</text>
    ${K.label('lS', 'chủ ngữ', 265, 606, 265, 560, { anchor: 'middle', size: 40, col: '#D9CCFF' })}
    ${K.label('lV', 'quá khứ phân từ', 790, 606, 755, 560, { anchor: 'middle', size: 40, col: C.mint })}
    <!-- verbs changing form: leave → left (V3), work → worked (V-ed) -->
    ${K.pill('vA0', 'leave', 500, 944, { bg: C.cream, size: 42 })}${K.pill('vB0', 'work', 672, 944, { bg: C.cream, size: 42 })}
    <path id="aA" data-vg-bg="1" d="M500 990 V1034" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="0 100"/>
    <path id="aB" data-vg-bg="1" d="M672 990 V1034" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="0 100"/>
    ${K.pill('vA1', 'left', 500, 1090, { bg: C.mint, size: 42 })}${K.pill('vB1', 'worked', 672, 1090, { bg: C.mint, size: 42 })}
    <text id="tgA" x="500" y="1176" font-size="32" font-weight="800" text-anchor="middle" fill="${C.mint}" opacity="0">V3</text>
    <text id="tgB" x="672" y="1176" font-size="32" font-weight="800" text-anchor="middle" fill="${C.mint}" opacity="0">V-ed</text>
    ${maiSVG(K, 360)}
    ${K.motes(18, [100, 300, 980, 1300], '#CFC8FF', 2.6)}`);
  const T = {
    qk: at('thì quá khứ'), ct: at('công thức chung'), cn: at('subject'), had: at('hét'), dt: at('động từ'),
    pt: at('phân từ'), v3: at('vê ba'), ved: at('vê e đê'),
  };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 960, s: 1.02 }, [
    { t: T.cn - .3, d: 1.6, x: 540, y: 900, s: 1.04 },
    { t: T.dt - .3, d: 1.4, x: 540, y: 990, s: 1.0 },
  ]);
  const headlines = [
    K.headline('h1', 'thì quá khứ hoàn thành', [[['', 1], ['Quá khứ hoàn thành', 4, 's']], [['', 1], ['Công thức chung', 3, 'm']]], { size: 90, y: 230 }),
  ];
  const seek = t => {
    tf('tS', 265, 690, 1 + hl(K, 'tS', t, T.cn));
    tf('tH', 515, 690, 1 + hl(K, 'tH', t, T.had));
    tf('tV', 790, 690, 1 + hl(K, 'tV', t, T.pt));
    tf('p1', 360, 690); tf('p2', 665, 690);
    K.showLabel('lS', t, T.cn);
    K.showLabel('lV', t, T.pt);
    op('tVed', .55 + .45 * prog(t, T.ved, .3));
    // base verbs arrive on "động từ", change form on "vê ba" / "vê e đê"
    KIT.springIn('vA0', t, T.dt, 500, 944); KIT.springIn('vB0', t, T.dt + .12, 672, 944);
    set('aA', 'stroke-dasharray', `${(eOut(prog(t, T.v3 - .15, .35)) * 100).toFixed(1)} 100`);
    set('aB', 'stroke-dasharray', `${(eOut(prog(t, T.ved - .15, .35)) * 100).toFixed(1)} 100`);
    KIT.springIn('vA1', t, T.v3, 500, 1090); KIT.springIn('vB1', t, T.ved, 672, 1090);
    op('tgA', prog(t, T.v3 + .2, .3)); op('tgB', prog(t, T.ved + .2, .3));
    KIT.springIn('mai', t, .1, 270, 1290);
  };
  return { seek, camera, headlines };
});

// ---------------------------------------------------------------- form-2 · khẳng định, then NOT drops in
KIT.scene('form-2', K => {
  const { at, prog, eOut, lerp, clamp, tf, op, set, $ } = K;
  const Y = 640;
  K.world(`${KIT.deepSVG(K)}
    ${KIT.tile('tS', 100, 130, 'gTileS', 'S', 72)}${plus('p1')}${KIT.tile('tH', 176, 130, 'gTileM', 'HAD', 68)}
    ${KIT.tile('tN', 176, 130, 'gTileP', 'NOT', 66, '#5A1030')}${plus('p2')}${KIT.tile('tV', 190, 130, 'gTileM', 'V3/ed', 58)}
    <g id="sent" data-key="câu ví dụ">${wordsSVG('w', [['She', '#fff'], ['had', C.mint], ['not', C.pink], ['left.', C.mint]], 64)}</g>
    ${K.pill('pHn', 'had not = hadn’t', 570, 1010, { bg: C.pink, size: 34, ink: '#4A0D24' })}
    ${maiSVG(K, 320)}
    ${K.motes(18, [100, 300, 980, 1300], '#CFC8FF', 2.6)}`);
  const T = {
    kd: at('câu khẳng định'), tc: at('ta có'), cn: at('subject'), had: at('hét'), v3: at('past participle'),
    pd: at('câu phủ định'), them: at('thêm nót'), tt: at('tạo thành'),
  };
  window.__T = T;
  const ids0 = ['tS', 'p1', 'tH', 'p2', 'tV'], w0 = [100, 40, 176, 40, 190];
  const ids1 = ['tS', 'p1', 'tH', 'tN', 'p2', 'tV'], w1 = [100, 30, 176, 176, 30, 190];
  const X0 = {}, X1 = {};
  KIT.rowX(w0, 12).forEach((x, i) => { X0[ids0[i]] = x; });
  KIT.rowX(w1, 5).forEach((x, i) => { X1[ids1[i]] = x; });
  // coming from form-1: big tiles at y 690
  const FROM = { tS: [265, 690, 1.3], p1: [360, 690, 1.1], tH: [515, 690, 1.3], p2: [665, 690, 1.1], tV: [790, 690, 1.05] };
  let WS = [0, 0, 0, 0];
  const camera = K.camera({ x: 540, y: 960, s: 1.0 }, [
    { t: T.pd - .3, d: 1.2, x: 540, y: 930, s: 1.0 },
  ]);
  const headlines = [
    K.headline('h1', 'câu khẳng định', [[['', 1], ['Khẳng định', 2, 'm']]], { size: 120, y: 230, until: T.pd - .12 }),
    K.headline('h2', 'câu phủ định', [[['', 1], ['Phủ định', 2, 'p']]], { size: 120, y: 230 }),
  ];
  const seek = t => {
    const k0 = K.spring(t, .05, 9);                      // settle from the form-1 layout
    const kn = K.spring(t, T.them + .05, 10);            // NOT pushes in
    ids0.forEach(id => {
      const f = FROM[id], x = lerp(lerp(f[0], X0[id], k0), X1[id], kn), y = lerp(f[1], Y, k0), s = lerp(f[2], 1, k0);
      const bump = id === 'tS' ? hl(K, 'tS', t, T.cn, .7) : id === 'tH' ? hl(K, 'tH', t, T.had, .7) : id === 'tV' ? hl(K, 'tV', t, T.v3, .7) : 0;
      tf(id, x, y, s + bump);
    });
    // NOT falls from above into its slot
    const kd = K.spring(t, T.them, 11);
    tf('tN', X1.tN, lerp(Y - 300, Y, kd), .9 + .1 * kd + hl(K, 'tN', t, T.them + .3, .9));
    op('tN', clamp(kd * 2));
    // the example sentence follows the formula
    const shown = [0, 1, 3], withNot = [0, 1, 2, 3];
    const A = wordX(WS, shown, 18, 450), B = wordX(WS, withNot, 18, 450);
    [0, 1, 2, 3].forEach(i => {
      const t0 = T.v3 + .1 + i * .1, k = prog(t, t0, .35);
      const x = i === 2 ? B[2] : lerp(A[i], B[i], kn);
      set('w' + i, 'x', x.toFixed(1)); set('w' + i, 'y', (912 + (i === 2 ? -60 * (1 - kd) : 0)).toFixed(1));
      op('w' + i, i === 2 ? clamp(kd * 2) : eOut(k));
    });
    KIT.springIn('pHn', t, T.them + .7, 570, 1010);
    KIT.springIn('mai', t, .1, 262, 1290);
  };
  const ready = () => { WS = measure(K, 'w', 4); };
  return { seek, camera, headlines, ready };
});

// ---------------------------------------------------------------- form-3 · question: HAD jumps to the front
KIT.scene('form-3', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  const Y = 640;
  K.world(`${KIT.deepSVG(K)}
    ${KIT.tile('tS', 100, 130, 'gTileS', 'S', 72)}${plus('p1')}${KIT.tile('tH', 176, 130, 'gTileM', 'HAD', 68)}${plus('p2')}${KIT.tile('tV', 190, 130, 'gTileM', 'V3/ed', 58)}
    ${KIT.tile('tQ', 90, 130, 'gTileY', '?', 80, '#5A3A00')}
    <path id="arc" data-vg-bg="1" fill="none" stroke="${C.mint}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity="0"/>
    <g id="sent" data-key="câu ví dụ">${wordsSVG('w', [['She', '#fff'], ['had', C.mint], ['left.', C.mint]], 64)}</g>
    ${maiSVG(K, 320)}
    ${K.motes(18, [100, 300, 980, 1300], '#CFC8FF', 2.6)}`);
  const T = {
    nv: at('câu nghi vấn'), dua: at('trợ động từ'), dau: at('đầu câu'), sd: at('sau đó'), cn: at('chủ ngữ'), v3: at('vê ba'),
  };
  window.__T = T;
  const ids0 = ['tS', 'p1', 'tH', 'p2', 'tV'], w0 = [100, 40, 176, 40, 190];
  const ids1 = ['tH', 'p1', 'tS', 'p2', 'tV', 'tQ'], w1 = [176, 40, 100, 40, 190, 90];
  const X0 = {}, X1 = {};
  KIT.rowX(w0, 12).forEach((x, i) => { X0[ids0[i]] = x; });
  KIT.rowX(w1, [12, 12, 12, 12, 14]).forEach((x, i) => { X1[ids1[i]] = x; });
  let WS = [0, 0, 0];
  const camera = K.camera({ x: 540, y: 960, s: 1.0 }, [
    { t: T.dua - .2, d: 1.3, x: 540, y: 900, s: 1.04 },
    { t: T.sd, d: 1.4, x: 540, y: 960, s: 1.0 },
  ]);
  const headlines = [
    K.headline('h1', 'câu nghi vấn', [[['', 1], ['Nghi vấn', 2, 'y'], ['?', 0, 'y']]], { size: 120, y: 230 }),
  ];
  const seek = t => {
    const kh = K.spring(t, T.dua + .1, 8, .8), ko = K.spring(t, T.dua + .25, 10);
    const arcK = clamp(kh);
    // HAD jumps over S in an arc
    const xh = lerp(X0.tH, X1.tH, kh), yh = Y - Math.sin(Math.PI * arcK) * 220;
    tf('tH', xh, yh, 1 + hl(K, 'tH', t, T.dua, .9) + .06 * Math.sin(Math.PI * arcK));
    tf('tS', lerp(X0.tS, X1.tS, ko), Y, 1 + hl(K, 'tS', t, T.cn, .7));
    tf('p1', lerp(X0.p1, X1.p1, ko), Y); tf('p2', lerp(X0.p2, X1.p2, ko), Y);
    tf('tV', lerp(X0.tV, X1.tV, ko), Y, 1 + hl(K, 'tV', t, T.v3, .7));
    const kq = K.spring(t, T.dau + .15, 12);
    tf('tQ', X1.tQ, Y + (1 - kq) * 40, .8 + .2 * kq); op('tQ', clamp(kq * 2));
    // dotted trail of the jump
    set('arc', 'd', `M${X0.tH} ${Y - 70} Q ${(X0.tH + X1.tH) / 2} ${Y - 430} ${X1.tH} ${Y - 70}`);
    op('arc', .7 * prog(t, T.dua + .2, .3) * (1 - prog(t, T.sd, .5)));
    // the example sentence: She had left.  →  Had she left?
    const order0 = [0, 1, 2], order1 = [1, 0, 2];
    const A = wordX(WS, order0, 18, 450), B = wordX(WS, order1, 18, 450);
    const kw = K.spring(t, T.dua + .2, 9, .8), kw2 = K.spring(t, T.dua + .3, 10);
    [0, 1, 2].forEach(i => {
      const k = eOut(prog(t, .35 + i * .1, .35));
      const x = i === 1 ? lerp(A[1], B[1], kw) : lerp(A[i], B[i], kw2);
      const y = 912 - (i === 1 ? Math.sin(Math.PI * clamp(kw)) * 90 : 0);
      set('w' + i, 'x', x.toFixed(1)); set('w' + i, 'y', y.toFixed(1)); op('w' + i, k);
    });
    $('w0').textContent = kw2 > .5 ? 'she' : 'She';
    $('w1').textContent = kw > .5 ? 'Had' : 'had';
    $('w2').textContent = kq > .5 ? 'left?' : 'left.';
    KIT.springIn('mai', t, .1, 262, 1290);
  };
  const ready = () => {
    const m = id => $(id).getComputedTextLength();
    const ws = [];
    [['w0', 'She', 'she'], ['w1', 'had', 'Had'], ['w2', 'left.', 'left?']].forEach(([id, a, b]) => {
      const el = $(id); el.textContent = a; const x = m(id); el.textContent = b; ws.push(Math.max(x, m(id))); el.textContent = a;
    });
    WS = ws;
  };
  return { seek, camera, headlines, ready };
});

// ---------------------------------------------------------------- note · HAD for every subject
KIT.scene('note', K => {
  const { at, prog, eOut, lerp, clamp, tf, op, set, $ } = K;
  const HX = 540, HY = 790;
  const top = [['I', 'cI'], ['He', 'cHe'], ['She', 'cShe'], ['It', 'cIt']], bot = [['We', 'cWe'], ['They', 'cThey']];
  const TX = KIT.rowX([116, 116, 116, 116], 26, 516), BX = KIT.rowX([150, 150], 40, 560);
  const chip = (id, txt, x, y, w) => `<g id="${id}" data-key="chủ ngữ ${txt}">
      <rect data-vg-bg="1" x="${-w / 2}" y="-46" width="${w}" height="92" rx="26" fill="#000" opacity=".28" filter="url(#soft6)" transform="translate(0 10)"/>
      <rect data-vg-bg="1" class="cb" x="${-w / 2}" y="-46" width="${w}" height="92" rx="26" fill="url(#gTileS)"/>
      <rect data-vg-bg="1" x="${-w / 2 + 10}" y="-40" width="${w - 20}" height="16" rx="8" fill="#fff" opacity=".35"/>
      <text y="20" font-size="56" font-weight="900" text-anchor="middle" fill="#2A1C6B">${txt}</text></g>`;
  const lines = [...top.map(([, id], i) => [id, TX[i], 600]), ...bot.map(([, id], i) => [id, BX[i], 990])]
    .map(([id, x, y]) => `<path id="L${id}" data-vg-bg="1" d="M${x} ${y < HY ? y + 46 : y - 46} L${(HX + (x - HX) * .35).toFixed(0)} ${y < HY ? HY - 76 : HY + 76}" stroke="#CFC8FF" stroke-width="5" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="0 100" opacity=".8"/>`).join('');
  K.world(`${KIT.deepSVG(K)}
    ${lines}
    ${KIT.tile('tH', 250, 150, 'gTileM', 'HAD', 96)}
    ${top.map(([txt, id], i) => chip(id, txt, TX[i], 600, 116)).join('')}${bot.map(([txt, id], i) => chip(id, txt, BX[i], 990, 150)).join('')}
    ${K.pill('pIt', 'số ít', 860, 600, { bg: C.yel, size: 40, ink: '#4A3500' })}
    ${K.pill('pNh', 'số nhiều', 560, 1100, { bg: C.pink, size: 40, ink: '#4A0D24' })}
    ${maiSVG(K, 320)}
    ${K.motes(18, [100, 300, 980, 1300], '#CFC8FF', 2.6)}`);
  const T = { nho: at('chỉ cần nhớ'), had: at('hét'), tc: at('tất cả'), it: at('số ít'), nh: at('số nhiều') };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 960, s: 1.0 }, [{ t: T.tc - .3, d: 1.6, x: 540, y: 930, s: 1.03 }]);
  const headlines = [
    K.headline('h1', 'chỉ cần nhớ', [[['Chỉ cần nhớ', 3, 's']], [['1 điều', 2, 'y']]], { size: 110, y: 230, until: T.tc - .15 }),
    K.headline('h2', 'tất cả các chủ ngữ', [[['HAD', 0, 'm'], ['dùng cho', 0, 's']], [['mọi chủ ngữ', 5]]], { size: 100, y: 230 }),
  ];
  const seek = t => {
    // HAD: from the formula row, lands in the middle and stays put
    const kh = K.spring(t, .05, 9);
    tf('tH', lerp(515, HX, kh), lerp(640, HY, kh), lerp(.75, 1, kh) + hl(K, 'tH', t, T.had, .95));
    top.forEach(([, id], i) => {
      const t0 = T.tc + i * .1;
      KIT.springIn(id, t, t0, TX[i], 600);
      set('L' + id, 'stroke-dasharray', `${(eOut(prog(t, t0 + .1, .4)) * 100).toFixed(1)} 100`);
      const g = prog(t, T.it + i * .06, .25);
      $(id).querySelector('.cb').setAttribute('fill', g > .5 ? 'url(#gTileY)' : 'url(#gTileS)');
    });
    bot.forEach(([, id], i) => {
      const t0 = T.tc + .4 + i * .1;
      KIT.springIn(id, t, t0, BX[i], 990);
      set('L' + id, 'stroke-dasharray', `${(eOut(prog(t, t0 + .1, .4)) * 100).toFixed(1)} 100`);
      const g = prog(t, T.nh + i * .06, .25);
      $(id).querySelector('.cb').setAttribute('fill', g > .5 ? 'url(#gTileP)' : 'url(#gTileS)');
    });
    KIT.springIn('pIt', t, T.it, 860, 600);
    KIT.springIn('pNh', t, T.it + .45, 560, 1100);
    KIT.springIn('mai', t, .1, 262, 1290);
  };
  return { seek, camera, headlines };
});
})();
