/* Mai Tiếng Anh · Video 4 — part 2: CÁCH DÙNG.
 * use-1   out of the portal back into the party room; a timeline: action 1 (mint, earlier) before action 2 (yellow, later)
 * use-1b  "When I arrived, she had left." acted out in the room: the friend leaves at 7:00 (bubble), Mai arrives at 8:00
 * use-2/2b a path up through the years 2017 → 2020; the yellow 2020 line is the time point, he graduates below it
 * use-3   cause → result: the friend asleep on the sofa (yellow = result) because of a long work day (mint bubble, battery drains)
 * Colour = time everywhere: mint = had + V3 (earlier), yellow = the later past action / time point. */
(function () {
'use strict';
const { C } = KIT;
const card = (K, id, anchor, rows, opt = {}) => K.headline(id, anchor, rows, Object.assign({ card: true, size: 56, y: 230, left: 120, width: 840, align: 'center' }, opt));
const sub = row => Object.assign(row, { sub: true });

// ---------------------------------------------------------------- use-1 · back into the room, the timeline
KIT.scene('use-1', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  K.world(KIT.roomSVG(K) + `
  <g id="tl">
    <rect data-vg-bg="1" id="tlBand" x="150" y="700" width="650" height="120" rx="22" fill="#fff" opacity="0"/>
    <path data-vg-bg="1" id="tlLine" data-key="trục thời gian" d="M150 760 H918" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" pathLength="100" stroke-dasharray="0 100"/>
    <path data-vg-bg="1" id="tlHead" d="M898 740 L930 760 L898 780" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
    <g id="now" opacity="0"><line data-vg-bg="1" x1="862" y1="716" x2="862" y2="804" stroke="#fff" stroke-width="5" stroke-dasharray="8 8"/>
      <text x="862" y="694" font-size="34" font-weight="800" text-anchor="middle" fill="#fff">bây giờ</text></g>
    <text id="tlPast" x="164" y="676" font-size="38" font-weight="800" fill="#fff" opacity="0">quá khứ</text>
    <g id="d1" opacity="0"><circle data-vg-bg="1" r="58" fill="${C.mint}" opacity=".25"/><circle data-vg-bg="1" r="36" fill="${C.mint}"/><text y="14" font-size="40" font-weight="900" text-anchor="middle" fill="#0B2F28">1</text></g>
    <g id="d2" opacity="0"><circle data-vg-bg="1" r="58" fill="${C.yel}" opacity=".25"/><circle data-vg-bg="1" r="36" fill="${C.yel}"/><text y="14" font-size="40" font-weight="900" text-anchor="middle" fill="#4A3500">2</text></g>
    ${K.pill('p1', 'xảy ra trước', 330, 884, { bg: C.mint, size: 38 })}${K.pill('p2', 'hành động khác', 590, 990, { bg: C.yel, size: 36, ink: '#4A3500' })}
  </g>`);
  K.deep(KIT.deepSVG(K));
  const T = { bcd: at('ba cách dùng'), tn: at('thứ nhất'), xr: at('đã xảy ra'), tr: at('trước một'), hk: at('hành động khác'), qk: at('trong quá khứ') };
  window.__T = T;
  const camera = K.camera({ x: 560, y: 766, s: 2.1 }, [
    { t: .55, d: 1.5, x: 540, y: 960, s: 1 },
  ]);
  const headlines = [
    K.headline('h1', 'ba cách dùng', [[['3 cách dùng', 3, 'y']], [['quan trọng nhất', 3, 's']]], { size: 96, y: 230, until: T.tn - .12 }),
    K.headline('h2', 'thứ nhất', [[['Thứ nhất', 2, 's y']], [['', 5], ['Xảy ra', 3, 'm'], ['', 3], ['trước', 1, 'm']]], { size: 104, y: 230 }),
  ];
  const seek = (t, cam) => {
    KIT.roomRest(K, t);
    // reverse portal: the indigo level shrinks back into the formula board
    const ki = 1 - eIO(prog(t, .05, .8));
    const ic = K.toScreen(cam, 560, 612);
    set('iris', 'cx', ic.x.toFixed(1)); set('iris', 'cy', ic.y.toFixed(1)); set('irisRim', 'cx', ic.x.toFixed(1)); set('irisRim', 'cy', ic.y.toFixed(1));
    set('iris', 'r', (ki * 1450).toFixed(1)); set('irisRim', 'r', (ki * 1450).toFixed(1));
    op('irisRim', ki > .01 && ki < .99 ? 1 : 0);
    // room: blurred at first (we come out of the board), sharp, then recedes behind the timeline
    KIT.roomFocus(K, Math.max(1 - eIO(prog(t, .4, 1.0)), eIO(prog(t, T.tn - .1, .6))));
    // timeline
    set('tlLine', 'stroke-dasharray', `${(eOut(prog(t, T.tn, .7)) * 100).toFixed(1)} 100`); op('tlLine', t > T.tn ? 1 : 0);
    op('tlHead', prog(t, T.tn + .55, .2)); op('now', prog(t, T.tn + .6, .3));
    const kd1 = K.spring(t, T.xr, 13), kd2 = K.spring(t, T.hk, 13);
    tf('d1', 330, 760, .6 + .4 * kd1); op('d1', clamp(kd1 * 2));
    tf('d2', 620, 760, .6 + .4 * kd2); op('d2', clamp(kd2 * 2));
    KIT.springIn('p1', t, T.tr, 330, 884); KIT.springIn('p2', t, T.hk + .1, 590, 990);
    op('tlBand', .12 * prog(t, T.qk, .4)); op('tlPast', prog(t, T.qk, .4));
  };
  return { seek, camera, headlines };
});

// ---------------------------------------------------------------- use-1b · When I arrived, she had left.
KIT.scene('use-1b', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  K.world(KIT.roomSVG(K) + `
    <path id="arr" data-vg-bg="1" d="M700 800 Q 790 760 812 640" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 14" opacity="0"/>
    <path id="arrH" data-vg-bg="1" d="M796 660 L813 632 L828 664" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>
    ${K.pill('q1', '1 · trước', 590, 722, { bg: C.mint, size: 40 })}
    ${K.pill('q2', '2 · sau', 850, 628, { bg: C.yel, size: 40, ink: '#4A3500' })}`);
  const T = { vd: at('ví dụ'), arr: at('arrived'), had: at('had left'), ngl: at('nghĩa là'), tr: at('xảy ra trước'), sau: at('xảy ra sau') };
  window.__T = T;
  const camera = K.camera({ x: 500, y: 930, s: .96 }, [{ t: .1, d: 2.2, x: 495, y: 890, s: .9 }]);
  const headlines = [
    card(K, 'c1', 'when i arrived', [[['When', 1], ['I', 1], ['arrived,', 1, 'y'], ['she', 1], ['had left.', 2, 'm']],
      sub([['', 2], ['Khi tôi đến,', 3, 'y'], ['cô ấy đã rời đi rồi.', 6, 'm']])], { size: 52 }),
  ];
  const seek = t => {
    KIT.roomRest(K, t, { mai: 0, bub: 0 });
    // Mai arrives at 8:00 (yellow)
    const km = prog(t, T.arr - .35, .8);
    tf('mai', lerp(210, 324, eOut(km)), 1268 - Math.abs(Math.sin(km * Math.PI * 2)) * 26 * (1 - km), 1, lerp(-6, 0, km));
    op('mai', prog(t, T.arr - .35, .2));
    // the friend had left at 7:00 (mint bubble = earlier)
    const kb = K.spring(t, T.had - .1, 11);
    tf('bub', 572, 935 + (1 - kb) * 50 + Math.sin(t * 1.6) * 5, .82 + .18 * kb); op('bub', clamp(kb * 1.6)); op('bubT', prog(t, T.had + .2, .3));
    const kf = prog(t, T.had + .1, 2.2);
    tf('friend', lerp(48, -80, eIO(kf)), 66); op('friend', 1 - prog(kf, .8, .18));
    set('fBody', 'transform', `translate(0 ${(-Math.abs(Math.sin(kf * Math.PI * 7)) * 5).toFixed(1)})`);
    // order: 1 before, 2 after
    KIT.springIn('q1', t, T.tr, 590, 722);
    KIT.springIn('q2', t, T.sau, 850, 628);
    op('clkGlow', .35 + .45 * prog(t, T.sau, .3));
    op('arr', .85 * prog(t, T.sau + .1, .3)); op('arrH', prog(t, T.sau + .3, .2));
    KIT.roomFocus(K, 0);
  };
  return { seek, camera, headlines };
});

// ---------------------------------------------------------------- use-2 / use-2b · the path through the years
const roadSVG = K => {
  let stars = '';
  for (let i = 0; i < 50; i++) stars += `<circle class="tw" data-ph="${(K.rnd() * 6).toFixed(2)}" cx="${(-200 + K.rnd() * 1480).toFixed(0)}" cy="${(-300 + K.rnd() * 1100).toFixed(0)}" r="${(1.3 + K.rnd() * 2.2).toFixed(1)}" fill="#EDEBFF"/>`;
  const marker = (id, yr, x, y) => `<g id="${id}">${K.pill(id + 'p', yr, x, y, { bg: '#EDEBFF', size: 40, ink: '#251E66' })}</g>`;
  return `
  <rect data-vg-bg="1" x="-400" y="-600" width="1880" height="3200" fill="#1A1550"/>
  <rect data-vg-bg="1" x="-400" y="-200" width="1880" height="1500" fill="url(#gInd)"/>
  ${stars}
  <circle data-vg-bg="1" cx="860" cy="240" r="70" fill="#FFF6D8" opacity=".9"/><circle data-vg-bg="1" cx="860" cy="240" r="160" fill="url(#gWhite)" opacity=".25"/>
  <path data-vg-bg="1" d="M-400 820 Q 100 700 520 790 T 1480 760 V 2400 H -400 Z" fill="#2B2378"/>
  <path data-vg-bg="1" d="M-400 1000 Q 300 900 700 990 T 1480 940 V 2400 H -400 Z" fill="#231C66"/>
  <path data-vg-bg="1" d="M-400 1180 Q 400 1100 1480 1170 V 2400 H -400 Z" fill="#1C1656"/>
  <path id="road" data-vg-bg="1" d="M560 1300 C 560 1200, 330 1160, 330 1060 C 330 950, 640 930, 640 840 C 640 760, 470 740, 470 660" fill="none" stroke="#5B4FC4" stroke-width="86" stroke-linecap="round"/>
  <path data-vg-bg="1" d="M560 1300 C 560 1200, 330 1160, 330 1060 C 330 950, 640 930, 640 840 C 640 760, 470 740, 470 660" fill="none" stroke="#8C82E8" stroke-width="6" stroke-dasharray="20 24" opacity=".6"/>
  ${marker('y17', '2017', 300, 1210)}${marker('y18', '2018', 690, 1010)}${marker('y19', '2019', 230, 840)}
  <!-- the time point: 2020 -->
  <g id="line20" data-key="mốc 2020">
    <rect data-vg-bg="1" x="150" y="560" width="780" height="76" fill="${C.yel}" opacity=".14"/>
    <path id="l20" data-vg-bg="1" d="M150 598 H930" stroke="${C.yel}" stroke-width="10" stroke-dasharray="26 16" fill="none"/>
    ${K.pill('p20', '2020', 236, 598, { bg: C.yel, size: 46, ink: '#4A3500' })}
  </g>
  <!-- he graduates -->
  <g id="grad" data-key="anh ấy">
    <ellipse data-vg-bg="1" cx="0" cy="4" rx="70" ry="13" fill="#0A0830" opacity=".55"/>
    <g id="gBody">
      <rect x="-30" y="-60" width="22" height="60" rx="10" fill="#1B1640"/><rect x="8" y="-60" width="22" height="60" rx="10" fill="#1B1640"/>
      <path d="M-62 -40 Q-66 -170 0 -176 Q66 -170 62 -40 Q0 -26 -62 -40 Z" fill="#3A2F9E"/>
      <path d="M-34 -172 L0 -40 L34 -172 Q0 -150 -34 -172 Z" fill="${C.mint}"/>
      <path d="M-22 -174 Q0 -160 22 -174 L14 -150 Q0 -142 -14 -150 Z" fill="#F4ECDC"/>
      <rect x="40" y="-128" width="54" height="22" rx="10" fill="#FFFDF6" transform="rotate(-24 40 -118)"/><rect x="58" y="-130" width="8" height="24" fill="${C.red}" transform="rotate(-24 40 -118)"/>
      <circle cx="0" cy="-206" r="34" fill="#F3C7A4"/>
      <path d="M-35 -206 Q-36 -246 0 -246 Q36 -246 35 -206 Q24 -228 0 -230 Q-24 -228 -35 -206 Z" fill="#2A1A14"/>
      <circle cx="-11" cy="-204" r="3.5" fill="#2A1A14"/><circle cx="11" cy="-204" r="3.5" fill="#2A1A14"/><path d="M-10 -190 Q0 -183 10 -190" fill="none" stroke="#8A3B2A" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g id="gCap"><polygon points="-56,-244 0,-262 56,-244 0,-226" fill="#15122E"/><rect x="-24" y="-246" width="48" height="16" fill="#15122E"/>
      <path d="M40 -246 Q52 -230 50 -212" fill="none" stroke="${C.yel}" stroke-width="5"/><circle cx="50" cy="-210" r="6" fill="${C.yel}"/></g>
  </g>
  <g id="burst" opacity="0">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path data-vg-bg="1" d="M0 -40 V -80" transform="rotate(${i * 45})" stroke="${C.mint}" stroke-width="8" stroke-linecap="round"/>`).join('')}</g>
  ${K.pill('pDone', 'hoàn thành trước', 470, 742, { bg: C.mint, size: 38 })}
  ${K.pill('pTp', 'một thời điểm', 700, 520, { bg: C.yel, size: 40, ink: '#4A3500' })}
  `;
};
const roadPos = (K, u) => { const p = K.$('road'), L = p.getTotalLength(), a = p.getPointAtLength(L * K.clamp(u)), b = p.getPointAtLength(L * K.clamp(u + .01)); return { x: a.x, y: a.y, dir: b.x >= a.x ? 1 : -1 }; };

KIT.scene('use-2', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  K.world(roadSVG(K));
  const T = { th: at('thứ hai'), ht: at('hoàn thành trước'), td: at('thời điểm'), xd: at('xác định'), qk: at('trong quá khứ') };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 1010, s: 1.08 }, [{ t: .1, d: 2.6, x: 540, y: 960, s: 1 }]);
  const headlines = [
    K.headline('h1', 'thứ hai', [[['Thứ hai', 2, 's y']], [['', 5], ['Xong trước', 4, 'm']]], { size: 108, y: 230 }),
  ];
  let P0 = null;
  const seek = t => {
    // he stands at 2017, the 2020 line draws across on "thời điểm", a mint flag of "done" sits before it
    const g = P0 || { x: 560, y: 1290 };
    tf('grad', g.x, g.y, .82); set('gBody', 'transform', `translate(0 ${(Math.sin(t * 2.2) * 2).toFixed(1)})`); set('gCap', 'transform', '');
    ['y17', 'y18', 'y19'].forEach((id, i) => KIT.springIn(id, t, .3 + i * .15, 0, 0));
    const kl = eOut(prog(t, T.td - .05, .6));
    set('l20', 'stroke-dasharray', kl < 1 ? `${(26 * kl).toFixed(1)} ${(16 + 26 * (1 - kl)).toFixed(1)}` : '26 16');
    op('line20', clamp(kl * 1.5));
    KIT.springIn('p20', t, T.td, 236, 598); KIT.springIn('pTp', t, T.xd, 700, 520);
    KIT.springIn('pDone', t, T.ht, 470, 742);
    op('burst', 0);
  };
  const ready = () => { P0 = roadPos(K, 0); };
  return { seek, camera, headlines, ready };
});

KIT.scene('use-2b', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  K.world(roadSVG(K));
  const T = { vd: at('ví dụ'), by: at('by'), gr: at('had graduated'), un: at('university'), cn: at('có nghĩa'), tn: at('trước năm') };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 1000, s: 1.04 }, [{ t: T.gr - .4, d: 1.4, x: 520, y: 900, s: 1.0 }, { t: T.tn - .2, d: 1.2, x: 540, y: 960, s: 1.0 }]);
  const headlines = [
    card(K, 'c1', 'by 2020', [[['By 2020,', 2, 'y'], ['he', 1], ['had graduated', 2, 'm'], ['from university.', 2]],
      sub([['', 3], ['Trước năm 2020,', 3, 'y'], ['anh ấy đã tốt nghiệp đại học.', 7, 'm']])], { size: 54 }),
  ];
  const seek = t => {
    op('line20', 1); set('l20', 'stroke-dasharray', '26 16'); tf('p20', 236, 598); op('p20', 1); op('pTp', 0);
    // he walks up the path: 2017 → 2019, graduates there (cap toss, mint burst), stops just below 2020
    const u = .78 * eIO(prog(t, .2, Math.max(1, T.gr - .1)));
    const p = roadPos(K, u), walking = u > .001 && u < .779;
    tf('grad', p.x, p.y, .82);
    set('gBody', 'transform', `translate(0 ${(walking ? -Math.abs(Math.sin(t * 9)) * 7 : Math.sin(t * 2.2) * 2).toFixed(1)})`);
    const kc = prog(t, T.gr, 1.1);
    const cy = kc > 0 ? -Math.sin(Math.PI * kc) * 190 : 0;
    set('gCap', 'transform', kc > 0 && kc < 1 ? `translate(0 ${cy.toFixed(1)}) rotate(${(kc * 540).toFixed(0)} 0 -244)` : '');
    const kb = prog(t, T.gr + .05, .7);
    tf('burst', p.x, p.y - 330 * .82, .6 + .8 * eOut(kb)); op('burst', kb > 0 ? 1 - kb : 0);
    KIT.springIn('pDone', t, T.gr + .3, 350, 742);
    ['y17', 'y18', 'y19'].forEach(id => op(id, 1));
    // "trước năm 2020": the line pulses
    op('line20', 1 - .35 * Math.abs(K.bounce(t, T.tn, 4, 10)));
  };
  return { seek, camera, headlines };
});

// ---------------------------------------------------------------- use-3 · cause → result
KIT.scene('use-3', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  const BX = 420, BY = 700, BR = 170;
  let stars = '';
  for (let i = 0; i < 16; i++) stars += `<circle class="tw" data-ph="${(K.rnd() * 6).toFixed(2)}" cx="${(830 + K.rnd() * 110).toFixed(0)}" cy="${(980 + K.rnd() * 160).toFixed(0)}" r="${(1.2 + K.rnd() * 1.6).toFixed(1)}" fill="#fff"/>`;
  K.world(`
  <g id="room">
    <rect data-vg-bg="1" x="-400" y="-400" width="1880" height="2800" fill="#1C2A5E"/>
    <rect data-vg-bg="1" x="-400" y="-400" width="1880" height="1640" fill="url(#gNight)" opacity=".55"/>
    <rect data-vg-bg="1" x="-400" y="1240" width="1880" height="1200" fill="#2A2350"/>
    <rect data-vg-bg="1" x="-400" y="1236" width="1880" height="10" fill="#120E2E" opacity=".6"/>
    <!-- night window (right, decorative) -->
    <rect data-vg-bg="1" x="810" y="960" width="160" height="200" rx="8" fill="#0E1640"/>${stars}
    <circle data-vg-bg="1" cx="915" cy="1010" r="26" fill="#FFF6D8"/>
    <rect data-vg-bg="1" x="802" y="952" width="176" height="216" rx="10" fill="none" stroke="#3B4C8E" stroke-width="12"/>
    <!-- floor lamp: the yellow light of the result -->
    <circle data-vg-bg="1" id="lampGlow" cx="789" cy="960" r="230" fill="url(#gYel)" opacity=".2"/>
    <rect data-vg-bg="1" x="784" y="960" width="10" height="280" fill="#2E2A55"/><ellipse data-vg-bg="1" cx="789" cy="1242" rx="44" ry="9" fill="#2E2A55"/>
    <path data-vg-bg="1" d="M738 960 L840 960 L818 900 L760 900 Z" fill="${C.yel}"/>
    <!-- sofa + the friend asleep (she WAS TIRED) -->
    <g id="sofa">
      <ellipse data-vg-bg="1" cx="440" cy="1250" rx="320" ry="20" fill="#000" opacity=".3" filter="url(#soft6)"/>
      <rect x="150" y="1030" width="560" height="150" rx="40" fill="#C2456A"/>
      <rect x="130" y="1110" width="600" height="110" rx="34" fill="#D9557C"/>
      <rect x="130" y="1060" width="80" height="160" rx="34" fill="#B23A5E"/><rect x="650" y="1060" width="80" height="160" rx="34" fill="#B23A5E"/>
      <rect x="170" y="1216" width="22" height="34" fill="#5A2A3A"/><rect x="670" y="1216" width="22" height="34" fill="#5A2A3A"/>
      <g id="sleeper">
        <rect x="246" y="1062" width="120" height="58" rx="26" fill="#FFF3D8"/>
        <path d="M300 1116 Q330 1070 420 1074 L600 1078 Q640 1084 640 1112 Z" fill="${C.red}"/>
        <path d="M420 1074 L620 1080 Q650 1100 630 1116 L420 1116 Z" fill="#2B2350"/>
        <circle cx="300" cy="1074" r="34" fill="#F6C9A8"/>
        <path d="M266 1074 Q262 1032 302 1030 Q336 1032 334 1064 Q312 1046 286 1056 Q274 1066 266 1074 Z" fill="#2A1A14"/>
        <path d="M290 1084 q6 4 12 0" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/><path d="M308 1082 q6 4 12 0" fill="none" stroke="#2A1A14" stroke-width="3" stroke-linecap="round"/>
      </g>
      <g id="zzz" font-weight="900" fill="#DDE3FF"><text id="z1" x="318" y="1014" font-size="24">z</text><text id="z2" x="342" y="1001" font-size="30">z</text><text id="z3" x="370" y="988" font-size="36">Z</text></g>
    </g>
  </g>
  <!-- memory bubble: the long work day (earlier, mint on indigo) -->
  <g id="bub" data-key="bong bóng làm việc">
    <circle data-vg-bg="1" cx="${BX}" cy="${BY}" r="${BR + 80}" fill="url(#gMint)" opacity=".4"/>
    <clipPath id="wbClip"><circle cx="${BX}" cy="${BY}" r="${BR}"/></clipPath>
    <g clip-path="url(#wbClip)">
      <rect data-vg-bg="1" x="${BX - BR}" y="${BY - BR}" width="${BR * 2}" height="${BR * 2}" fill="url(#gInd)"/>
      <rect data-vg-bg="1" x="${BX - BR}" y="${BY + 70}" width="${BR * 2}" height="110" fill="#120E3A"/>
      <!-- desk, laptop, the friend working -->
      <rect x="${BX - 120}" y="${BY + 50}" width="240" height="20" rx="6" fill="#8E5230"/>
      <rect x="${BX - 108}" y="${BY + 70}" width="14" height="90" fill="#6E3B20"/><rect x="${BX + 94}" y="${BY + 70}" width="14" height="90" fill="#6E3B20"/>
      <path d="M${BX + 6} ${BY + 50} L${BX + 92} ${BY + 50} L${BX + 80} ${BY - 14} L${BX + 18} ${BY - 14} Z" fill="#C9CED6"/>
      <rect id="scr" x="${BX + 24}" y="${BY - 8}" width="50" height="40" rx="3" fill="${C.mint}" opacity=".7"/>
      <g id="worker">
        <path d="M${BX - 76} ${BY + 50} Q${BX - 80} ${BY - 30} ${BX - 40} ${BY - 34} Q${BX - 6} ${BY - 30} ${BX - 10} ${BY + 50} Z" fill="${C.red}"/>
        <path d="M${BX - 16} ${BY - 6} L${BX + 22} ${BY + 22}" stroke="${C.red}" stroke-width="14" stroke-linecap="round"/>
        <circle cx="${BX - 42}" cy="${BY - 58}" r="24" fill="#F6C9A8"/>
        <path d="M${BX - 67} ${BY - 54} Q${BX - 70} ${BY - 88} ${BX - 40} ${BY - 88} Q${BX - 14} ${BY - 86} ${BX - 18} ${BY - 60} Q${BX - 36} ${BY - 74} ${BX - 67} ${BY - 54} Z" fill="#2A1A14"/>
      </g>
      <g transform="translate(${BX + 96} ${BY - 96})">${K.clock('wclk', 30, '#EDEBFF', '#1B1650', C.mint)}</g>
    </g>
    <circle data-vg-bg="1" cx="${BX}" cy="${BY}" r="${BR}" fill="none" stroke="${C.mint}" stroke-width="11"/>
    <path data-vg-bg="1" d="M${BX - 134} ${BY - 84} A158 158 0 0 1 ${BX - 50} ${BY - 150}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>
  </g>
  <!-- energy: drains during the day -->
  <g id="bat" data-key="năng lượng">
    <rect data-vg-bg="1" x="740" y="590" width="96" height="220" rx="18" fill="#0E1640" stroke="#EDEBFF" stroke-width="8"/>
    <rect data-vg-bg="1" x="768" y="572" width="40" height="20" rx="6" fill="#EDEBFF"/>
    <rect data-vg-bg="1" id="batL" x="754" y="604" width="68" height="192" rx="10" fill="${C.mint}"/>
    <path data-vg-bg="1" d="M796 650 L770 706 L792 706 L780 756 L812 690 L790 690 Z" fill="#fff" opacity=".85"/>
  </g>
  ${K.pill('pNn', 'nguyên nhân', 272, 912, { bg: C.mint, size: 36 })}
  <path id="cArr" data-vg-bg="1" d="M436 912 H 506" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0"/>
  <path id="cArrH" data-vg-bg="1" d="M494 898 L512 912 L494 926" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0"/>
  ${K.pill('pKq', 'kết quả', 622, 912, { bg: C.yel, size: 36, ink: '#4A3500' })}
  `);
  const T = { tb: at('thứ ba'), xr: at('xảy ra trước'), nn: at('nguyên nhân'), kq: at('kết quả'), vd: at('ví dụ'), tired: at('was tired'), wk: at('had worked'), met: at('cô ấy mệt') };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 990, s: 1.05 }, [{ t: .1, d: 2.5, x: 540, y: 960, s: 1 }]);
  const headlines = [
    K.headline('h1', 'thứ ba', [[['Thứ ba', 2, 's y']], [['', 10], ['Nguyên nhân', 2, 'm']], [['', 3], ['→ kết quả', 2, 'y']]], { size: 92, y: 230, until: T.vd - .12 }),
    card(K, 'c1', 'she was tired', [[['She', 1], ['was tired', 2, 'y'], ['because', 1], ['she', 1], ['had worked all day.', 4, 'm']],
      sub([['Cô ấy mệt', 3, 'y'], ['vì đã làm việc cả ngày.', 6, 'm']])], { size: 52 }),
  ];
  const seek = t => {
    // the cause: a long work day (clock 8:00 → 17:00, battery drains)
    const kb = K.spring(t, T.xr - .1, 11);
    tf('bub', 0, (1 - kb) * 40, 1); op('bub', clamp(kb * 1.6));
    const day = eIO(prog(t, T.xr, Math.max(2, K.D - T.xr - .5)));
    K.setClock('wclk', 8 + 9 * day, (9 * 60 * day) % 60);
    set('wclk-ring', 'stroke-dasharray', `${(day * 100).toFixed(1)} 100`);
    set('worker', 'transform', `translate(0 ${(Math.abs(Math.sin(t * 6)) * 3 * (1 - day) + day * 10).toFixed(1)}) rotate(${(day * 8).toFixed(1)} ${BX - 40} ${BY + 50})`);
    op('scr', .5 + .3 * Math.sin(t * 7) ** 2);
    const kbat = K.spring(t, T.xr + .1, 11);
    tf('bat', 0, (1 - kbat) * 40); op('bat', clamp(kbat * 1.6));
    const lvl = 1 - .85 * day;
    set('batL', 'y', (604 + 192 * (1 - lvl)).toFixed(1)); set('batL', 'height', (192 * lvl).toFixed(1));
    set('batL', 'fill', lvl > .5 ? C.mint : lvl > .25 ? C.yel : C.red);
    // the result: asleep on the sofa, lamp glows yellow
    op('lampGlow', .2 + .35 * prog(t, T.kq, .4));
    ['z1', 'z2', 'z3'].forEach((id, i) => {
      const ph = ((t * .8 + i / 3) % 1);
      op(id, prog(t, T.kq + i * .15, .2) * Math.sin(Math.PI * ph));
      set(id, 'transform', `translate(${(ph * 20).toFixed(1)} ${(-ph * 5).toFixed(1)})`);
    });
    set('sleeper', 'transform', `translate(0 ${(Math.sin(t * 2) * 2).toFixed(1)})`);
    KIT.springIn('pNn', t, T.nn, 272, 912);
    op('cArr', prog(t, T.kq - .1, .25)); op('cArrH', prog(t, T.kq + .05, .2));
    KIT.springIn('pKq', t, T.kq, 622, 912);
  };
  return { seek, camera, headlines };
});
})();
