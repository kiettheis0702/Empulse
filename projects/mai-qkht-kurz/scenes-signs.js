/* Mai Tiếng Anh · Video 4 — part 3: DẤU HIỆU NHẬN BIẾT, then recap + CTA.
 * signs-1 the sign notes from the door, pinned on a corkboard one by one as they are read (Mai the detective)
 * signs-2 BY THE TIME + quá khứ đơn (yellow, later), quá khứ hoàn thành (mint, earlier) on the formula board
 * signs-3 a magnifier on the keyword alone is not enough: read the context and the order (1 mint → 2 yellow)
 * recap   pull out of the house into the snowy night: three lit windows = cấu trúc / cách dùng / dấu hiệu
 * cta     Mai in the snow, save + follow buttons. */
(function () {
'use strict';
const { C } = KIT;

/** green party-room wall as a plain backdrop (blurred), fairy lights on top */
const wallBg = K => {
  let lights = '';
  for (let i = 0; i <= 22; i++) {
    const x = -60 + i * 55, y = 150 + 46 * Math.sin(Math.PI * ((i % 11) / 11));
    const col = [C.yel, C.red, C.mint, C.pink][i % 4];
    lights += `<g transform="translate(${x} ${y + 10})"><circle data-vg-bg="1" r="26" fill="${col}" opacity=".22" filter="url(#soft6)" class="tw" data-ph="${i * 1.3}"/><ellipse data-vg-bg="1" rx="8" ry="11" fill="${col}"/></g>`;
  }
  return `<rect data-vg-bg="1" x="-400" y="-400" width="1880" height="2800" fill="url(#gWall)"/>
    <pattern id="wp2" width="90" height="90" patternUnits="userSpaceOnUse"><path d="M45 8 L58 45 L45 82 L32 45 Z" fill="#fff" opacity=".035"/></pattern>
    <rect data-vg-bg="1" x="-400" y="-400" width="1880" height="2800" fill="url(#wp2)"/>
    <circle data-vg-bg="1" cx="300" cy="900" r="640" fill="url(#gWarm)" opacity=".35"/>
    <path data-vg-bg="1" d="M-80 150 Q 220 250 520 160 T 1160 160" fill="none" stroke="#0A2A23" stroke-width="4" opacity=".7"/>${lights}
    <rect data-vg-bg="1" x="-400" y="1300" width="1880" height="1200" fill="url(#gFloor)"/>`;
};
/** sticky note, sized to its text at boot (class pill), origin = centre */
const note = (id, txt, x, y, col, size = 48) => `<g id="${id}" class="pill" data-pad="${size * .62}" data-key="${txt}" transform="translate(${x} ${y})">
    <rect data-vg-bg="1" class="pb" x="-60" y="${-size * .86}" width="120" height="${size * 1.72}" rx="6" fill="${col}"/>
    <rect data-vg-bg="1" x="-12" y="${-size * .86 - 6}" width="24" height="10" rx="3" fill="#000" opacity=".12"/>
    <text y="${(size * .36).toFixed(1)}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${C.ink}" letter-spacing="1">${txt}</text>
    <g class="pin"><circle data-vg-bg="1" cx="0" cy="${-size * .86 - 4}" r="9" fill="${C.red}"/><circle data-vg-bg="1" cx="-3" cy="${-size * .86 - 7}" r="3" fill="#fff" opacity=".7"/></g></g>`;

// ---------------------------------------------------------------- signs-1 · the sign words on the corkboard
KIT.scene('signs-1', K => {
  const { at, prog, eOut, lerp, clamp, tf, op, set, $ } = K;
  const NOTES = [
    ['nB', 'BEFORE', 290, 572, '#FFE97A', 'before', -4], ['nA', 'AFTER', 545, 572, '#A8F5DC', 'after', 3],
    ['nT', 'BY THE TIME', 405, 716, '#FFB3CE', 'by the time', -2], ['nU', 'UNTIL THEN', 405, 860, '#CFE3FF', 'until then', 2],
    ['nAl', 'ALREADY', 308, 1004, '#A8F5DC', 'already', 3], ['nJ', 'JUST', 560, 1004, '#FFE97A', 'just', -3],
    ['nN', 'NEVER', 410, 1148, '#FFB3CE', 'never', -2],
  ];
  K.world(`${wallBg(K)}
    <g id="board">
      <rect data-vg-bg="1" x="140" y="470" width="560" height="790" rx="18" fill="#000" opacity=".35" filter="url(#soft14)" transform="translate(0 16)"/>
      <rect data-vg-bg="1" x="140" y="470" width="560" height="790" rx="18" fill="#7A4A2A"/>
      <rect data-vg-bg="1" x="160" y="490" width="520" height="750" rx="8" fill="#C99A62"/>
      ${(() => { let d = ''; for (let i = 0; i < 70; i++) d += `<circle data-vg-bg="1" cx="${(170 + K.rnd() * 500).toFixed(0)}" cy="${(500 + K.rnd() * 730).toFixed(0)}" r="${(2 + K.rnd() * 3).toFixed(1)}" fill="#A87C48" opacity=".6"/>`; return d; })()}
    </g>
    <g id="qm" data-key="dấu hỏi"><circle data-vg-bg="1" cx="420" cy="865" r="170" fill="#000" opacity=".12"/><text x="420" y="935" font-size="230" font-weight="900" text-anchor="middle" fill="${C.yel}">?</text></g>
    ${NOTES.map(([id, txt, x, y, col]) => note(id, txt, x, y, col)).join('')}
    <g data-key="sticker Mai">${K.sticker('mai', 'mai-kinh.png', 360, true)}</g>`);
  const T = { ltn: at('làm thế nào'), gn: at('ghi nhớ'), ms: at('một số từ'), ...Object.fromEntries(NOTES.map(n => [n[0], at(n[5])])) };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 1000, s: 1.06 }, [{ t: .1, d: 2.4, x: 540, y: 960, s: 1 }]);
  const headlines = [
    K.headline('h1', 'làm thế nào', [[['Làm thế nào', 3, 's'], ['', 1]], [['nhận biết?', 2, 'y']]], { size: 112, y: 230, until: T.gn - .12 }),
    K.headline('h2', 'ghi nhớ', [[['Ghi nhớ', 2, 'y']], [['', 2], ['từ & cụm từ', 4, 's']]], { size: 112, y: 230 }),
  ];
  const seek = t => {
    KIT.springIn('mai', t, .15, 810, 812);
    const kq = K.spring(t, T.ltn, 10);
    tf('qm', 0, 0, 1); op('qm', clamp(kq * 2) * (1 - prog(t, T.ms - .2, .35)));
    set('qm', 'transform', `translate(420 865) scale(${(.6 + .4 * kq).toFixed(3)}) rotate(${(Math.sin(t * 2.2) * 5).toFixed(2)}) translate(-420 -865)`);
    NOTES.forEach(([id, , x, y, , , r], i) => {
      const k = K.spring(t, T.ms + i * .12, 14, .62);           // blank note pinned
      const w = K.spring(t, T[id] - .08, 16, .5);                // its word written in as it is read
      const bump = 1 + .14 * Math.max(0, Math.sin(Math.PI * clamp((t - T[id] + .08) / .45)));
      tf(id, x, y + (1 - k) * -60, (1.25 - .25 * k) * bump, r * k + (1 - k) * 14);
      op(id, clamp(k * 2));
      $(id).querySelector('text').setAttribute('opacity', clamp(w * 1.5).toFixed(3));
    });
  };
  return { seek, camera, headlines };
});

// ---------------------------------------------------------------- signs-2 · BY THE TIME + quá khứ đơn, quá khứ hoàn thành
KIT.scene('signs-2', K => {
  const { at, prog, eOut, lerp, clamp, tf, op, set, $ } = K;
  K.world(`${wallBg(K)}
    <g id="room"><rect data-vg-bg="1" x="-400" y="-400" width="1880" height="2800" fill="#0C3730" opacity=".35"/></g>
    <g id="frm2" data-key="bảng công thức">
      <rect data-vg-bg="1" x="146" y="470" width="610" height="800" rx="16" fill="#000" opacity=".35" filter="url(#soft14)" transform="translate(0 16)"/>
      <rect data-vg-bg="1" x="146" y="470" width="610" height="800" rx="16" fill="url(#gGold)"/>
      <rect data-vg-bg="1" x="162" y="488" width="578" height="764" rx="8" fill="#0B302A"/>
    </g>
    ${note('nT', 'BY THE TIME', 450, 572, '#FFB3CE', 50)}
    <g id="pl"><text x="450" y="682" font-size="64" font-weight="900" text-anchor="middle" fill="#fff">+</text></g>
    ${KIT.tile('tP', 330, 112, 'gTileY', 'S + V2/ed', 56, '#4A3500')}
    <text id="lP" x="450" y="866" font-size="30" font-weight="800" text-anchor="middle" fill="${C.yel}" opacity="0">quá khứ đơn · xảy ra sau</text>
    <g id="cm"><text x="450" y="944" font-size="52" font-weight="900" text-anchor="middle" fill="#fff">,</text></g>
    ${KIT.tile('tQ', 470, 112, 'gTileM', 'S + had + V3/ed', 54)}
    <text id="lQ" x="450" y="1114" font-size="30" font-weight="800" text-anchor="middle" fill="${C.mint}" opacity="0">quá khứ hoàn thành · xảy ra trước</text>
    <g id="ex" opacity="0" data-key="câu ví dụ">
      <text x="450" y="1182" font-size="36" font-weight="700" text-anchor="middle" fill="#fff">By the time I <tspan fill="${C.yel}">arrived</tspan>,</text>
      <text x="450" y="1228" font-size="36" font-weight="700" text-anchor="middle" fill="#fff">she <tspan fill="${C.mint}">had left</tspan>.</text>
    </g>`);
  const T = { db: at('đặc biệt'), btt: at('by the time'), cv: at('cộng với'), md: at('mệnh đề'), qkd: at('quá khứ đơn'), kd: at('khi đó'), tr: at('xảy ra trước'), qkht: at('quá khứ hoàn thành'), dc: at('được chia') };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 960, s: 1.04 }, [{ t: .1, d: 2.6, x: 540, y: 960, s: 1 }]);
  const headlines = [
    K.headline('h1', 'đặc biệt', [[['Đặc biệt', 2, 'p'], ['chú ý', 0, 's']]], { size: 120, y: 230 }),
  ];
  const seek = t => {
    const kn = K.spring(t, T.btt - .05, 14, .62);
    tf('nT', 450, 572 - (1 - kn) * 60, 1.25 - .25 * kn, -3 * kn + 10 * (1 - kn)); op('nT', clamp(kn * 2));
    op('pl', prog(t, T.cv, .3));
    KIT.springIn('tP', t, T.md, 450, 770);
    op('tP-ring', 0); op('lP', prog(t, T.qkd, .35));
    op('cm', prog(t, T.kd, .3));
    KIT.springIn('tQ', t, T.kd + .15, 450, 1020);
    op('lQ', prog(t, T.tr, .35));
    op('tQ-ring', .9 * prog(t, T.qkht, .3)); op('tQ-glow', .5 * prog(t, T.qkht, .3) * (1 - .6 * prog(t, T.qkht + .9, .6)));
    op('ex', prog(t, T.dc, .4));
  };
  return { seek, camera, headlines };
});

// ---------------------------------------------------------------- signs-3 · not the keyword alone: context + order
KIT.scene('signs-3', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  const W = [['I', '#2B3550'], ['arrived', '#2B3550'], ['after', '#2B3550'], ['she', '#2B3550'], ['had left.', '#2B3550']];
  K.world(`${wallBg(K)}
    <g id="room"><rect data-vg-bg="1" x="-400" y="-400" width="1880" height="2800" fill="#0C3730" opacity=".3"/></g>
    <g id="strip" data-key="câu ví dụ">
      <rect data-vg-bg="1" x="144" y="560" width="792" height="170" rx="22" fill="#000" opacity=".3" filter="url(#soft14)" transform="translate(0 14)"/>
      <rect data-vg-bg="1" x="144" y="560" width="792" height="170" rx="22" fill="url(#gPaper)"/>
      ${W.map(([w, c], i) => `<text id="w${i}" y="666" font-size="54" font-weight="800" text-anchor="middle" fill="${c}">${w}</text>`).join('')}
    </g>
    <g id="b1" opacity="0"><circle data-vg-bg="1" r="30" fill="${C.mint}"/><text y="12" font-size="34" font-weight="900" text-anchor="middle" fill="#0B2F28">1</text></g>
    <g id="b2" opacity="0"><circle data-vg-bg="1" r="30" fill="${C.yel}"/><text y="12" font-size="34" font-weight="900" text-anchor="middle" fill="#4A3500">2</text></g>
    <!-- the magnifier -->
    <g id="lens" data-key="kính lúp">
      <rect data-vg-bg="1" x="-14" y="96" width="28" height="150" rx="12" fill="#6B3F22" transform="rotate(-32)"/>
      <circle data-vg-bg="1" r="104" fill="#BFE9FF" opacity=".18"/>
      <circle data-vg-bg="1" r="104" fill="none" stroke="#EDEBFF" stroke-width="16"/>
      <path data-vg-bg="1" d="M-70 -40 A84 84 0 0 1 -30 -78" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".7"/>
    </g>
    <g id="xMark" opacity="0"><circle data-vg-bg="1" r="40" fill="${C.red}"/><path data-vg-bg="1" d="M-16 -16 L16 16 M16 -16 L-16 16" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>
    <!-- the order of the actions -->
    <g id="tl" opacity="0" data-key="thứ tự">
      <path data-vg-bg="1" d="M170 870 H740" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
      <path data-vg-bg="1" d="M722 852 L752 870 L722 888" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <circle data-vg-bg="1" cx="300" cy="870" r="26" fill="${C.mint}"/><circle data-vg-bg="1" cx="600" cy="870" r="26" fill="${C.yel}"/>
      ${K.pill('o1', '1 · she had left', 290, 952, { bg: C.mint, size: 32 })}${K.pill('o2', '2 · I arrived', 612, 952, { bg: C.yel, size: 32, ink: '#4A3500' })}
    </g>
    <g data-key="sticker Mai">${K.sticker('mai', 'mai-kinh.png', 250, false)}</g>`);
  const T = { tn: at('tuy nhiên'), dc: at('đừng chỉ'), tk: at('từ khóa'), xd: at('xác định'), cy: at('hãy chú ý'), nc: at('ngữ cảnh'), tt: at('thứ tự') };
  window.__T = T;
  let WX = [];
  const camera = K.camera({ x: 540, y: 980, s: 1.05 }, [{ t: .1, d: 2.4, x: 540, y: 960, s: 1 }]);
  const headlines = [
    K.headline('h1', 'đừng chỉ nhìn', [[['Đừng chỉ nhìn', 3, 's'], ['', 1]], [['từ khoá!', 2, 'p']]], { size: 116, y: 230, until: T.cy - .12 }),
    K.headline('h2', 'ngữ cảnh', [[['Ngữ cảnh', 2, 'm'], ['+', 1, 's']], [['thứ tự', 2, 'y']]], { size: 116, y: 230 }),
  ];
  const seek = t => {
    // only the keyword in the lens, the rest dims; then the whole sentence lights up in its time colours
    const kl = K.spring(t, T.dc - .1, 9);
    const after = WX[2] || 540;
    const kAway = eIO(prog(t, T.cy, .8));
    tf('lens', lerp(lerp(860, after, kl), 880, kAway), lerp(lerp(900, 645, kl), 420, kAway), lerp(1, .55, kAway));
    op('lens', clamp(kl * 2) * (1 - prog(t, T.cy + .5, .4)));
    const dim = prog(t, T.dc + .2, .3) * (1 - prog(t, T.nc, .3));
    const col = prog(t, T.nc, .3) > .5;
    W.forEach((w, i) => {
      set('w' + i, 'x', (WX[i] || 540).toFixed(1));
      op('w' + i, i === 2 ? 1 : 1 - .75 * dim);
      $('w' + i).setAttribute('fill', i === 2 && dim > .5 ? C.red : col && i === 1 ? '#B88400' : col && (i === 4) ? '#0E9C76' : '#2B3550');
    });
    const kx = K.spring(t, T.xd, 14);
    tf('xMark', after + 120, 560, .7 + .3 * kx); op('xMark', clamp(kx * 2) * (1 - prog(t, T.cy, .3)));
    const kb1 = K.spring(t, T.tt + .1, 13), kb2 = K.spring(t, T.tt + .35, 13);
    tf('b1', (WX[3] + WX[4]) / 2 || 700, 548, .7 + .3 * kb1); op('b1', clamp(kb1 * 2));
    tf('b2', WX[1] || 300, 548, .7 + .3 * kb2); op('b2', clamp(kb2 * 2));
    op('tl', prog(t, T.tt, .4));
    KIT.springIn('o1', t, T.tt + .1, 290, 952); KIT.springIn('o2', t, T.tt + .35, 612, 952);
    KIT.springIn('mai', t, .15, 235, 1290);
  };
  const ready = () => {
    const ws = W.map((w, i) => $('w' + i).getComputedTextLength());
    WX = KIT.rowX(ws, 18, 540);
  };
  return { seek, camera, headlines, ready };
});

// ---------------------------------------------------------------- the house in the snowy night (recap + cta)
const houseSVG = K => {
  let stars = '';
  for (let i = 0; i < 46; i++) stars += `<circle class="tw" data-ph="${(K.rnd() * 6).toFixed(2)}" cx="${(-200 + K.rnd() * 1480).toFixed(0)}" cy="${(-300 + K.rnd() * 900).toFixed(0)}" r="${(1.3 + K.rnd() * 2.2).toFixed(1)}" fill="#EDEBFF"/>`;
  const win = (id, x, inner) => `<g id="${id}">
      <rect data-vg-bg="1" data-key="cửa sổ ${id}" x="${x - 80}" y="660" width="160" height="170" rx="10" fill="#2A1F3E"/>
      <rect data-vg-bg="1" id="${id}L" x="${x - 70}" y="670" width="140" height="150" rx="6" fill="#FFD27A" opacity="0"/>
      <circle data-vg-bg="1" id="${id}G" cx="${x}" cy="745" r="150" fill="url(#gWarm)" opacity="0"/>
      <g id="${id}I" opacity="0">${inner}</g>
      <rect data-vg-bg="1" x="${x - 4}" y="670" width="8" height="150" fill="#5A3A2A"/><rect data-vg-bg="1" x="${x - 70}" y="741" width="140" height="8" fill="#5A3A2A"/>
      <rect data-vg-bg="1" x="${x - 92}" y="826" width="184" height="16" rx="6" fill="#F4F7FF"/></g>`;
  return `
  <rect data-vg-bg="1" x="-400" y="-600" width="1880" height="3200" fill="#141040"/>
  <rect data-vg-bg="1" x="-400" y="-200" width="1880" height="1400" fill="url(#gInd)"/>
  ${stars}
  <circle data-vg-bg="1" cx="890" cy="330" r="56" fill="#FFF6D8" opacity=".9"/><circle data-vg-bg="1" cx="890" cy="330" r="150" fill="url(#gWhite)" opacity=".22"/>
  <path data-vg-bg="1" d="M-400 1020 Q 200 940 700 1010 T 1480 990 V 2600 H -400 Z" fill="#5A5FB8"/>
  <path data-vg-bg="1" d="M-400 1020 Q 200 940 700 1010 T 1480 990" fill="none" stroke="#A9B0F0" stroke-width="8"/>
  <path data-vg-bg="1" d="M-400 1120 Q 300 1060 1480 1110 V 2600 H -400 Z" fill="#3F4396"/>
  <path data-vg-bg="1" d="M-400 1120 Q 300 1060 1480 1110" fill="none" stroke="#7C83D8" stroke-width="6"/>
  <g id="house">
    <rect data-vg-bg="1" x="170" y="600" width="600" height="440" fill="#B5473F"/>
    <rect data-vg-bg="1" x="170" y="600" width="600" height="40" fill="#000" opacity=".15"/>
    <polygon data-vg-bg="1" points="120,620 470,430 820,620" fill="#3B2B4A"/>
    <path data-vg-bg="1" d="M120 620 L470 430 L820 620 L800 632 L470 452 L140 632 Z" fill="#F4F7FF"/>
    <rect data-vg-bg="1" x="640" y="450" width="60" height="110" fill="#7A3A34"/><rect data-vg-bg="1" x="630" y="440" width="80" height="22" rx="6" fill="#F4F7FF"/>
    ${win('w1', 270, `<text x="270" y="728" font-size="30" font-weight="900" text-anchor="middle" fill="#0B302A">S+had</text><text x="270" y="790" font-size="30" font-weight="900" text-anchor="middle" fill="#0B302A">+V3</text>`)}
    ${win('w2', 470, `<g transform="translate(436 708)">${K.clock('mc1', 22, '#EDEBFF', '#1B1650', null)}</g><g transform="translate(504 784)">${K.clock('mc2', 22, '#FFF6E4', '#0B2F28', null)}</g>`)}
    ${win('w3', 670, `<rect x="612" y="686" width="52" height="40" rx="3" fill="#FFE97A"/><rect x="676" y="690" width="52" height="40" rx="3" fill="#A8F5DC"/><rect x="640" y="766" width="60" height="40" rx="3" fill="#FFB3CE"/>`)}
    <rect data-vg-bg="1" x="430" y="900" width="80" height="140" rx="8" fill="#5A2A24"/>
  </g>
  <g id="chimney"><circle class="mote" data-x="670" data-y="420" data-h="160" data-ph="1" data-v="16" r="16" fill="#C9D4F0" opacity=".5"/></g>
  ${K.motes(40, [-100, 0, 1180, 1300], '#FFFFFF', 3.2, 'snow')}`;
};
const winOn = (K, id, t, t0) => {
  const k = K.prog(t, t0, .35);
  K.op(id + 'L', k); K.op(id + 'I', k); K.op(id + 'G', .8 * k * (1 + .1 * Math.sin(t * 3)));
};

KIT.scene('recap', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  K.world(`${houseSVG(K)}
    ${K.pill('r1', 'cấu trúc', 270, 880, { bg: C.mint, size: 36 })}${K.pill('r2', 'cách dùng', 470, 960, { bg: C.yel, size: 36, ink: '#4A3500' })}${K.pill('r3', 'dấu hiệu', 670, 880, { bg: C.pink, size: 36, ink: '#4A0D24' })}
    <g data-key="sticker Mai">${K.sticker('mai', 'mai-cay-thong.png', 262, false)}</g>`);
  const T = { cp: at('chinh phục'), ct: at('cấu trúc'), cd: at('cách dùng'), dh: at('dấu hiệu') };
  window.__T = T;
  const camera = K.camera({ x: 470, y: 745, s: 2.6 }, [{ t: .05, d: 1.6, x: 540, y: 905, s: 1 }]);
  const headlines = [
    K.headline('h1', 'chinh phục', [[['Chinh phục', 2, 's']], [['3 nội dung', 3, 'y']]], { size: 120, y: 230 }),
  ];
  const seek = t => {
    K.setClock('mc1', 7, 0); K.setClock('mc2', 8, 0);
    winOn(K, 'w2', t, 0);       // we came out of the room: its window is already lit
    winOn(K, 'w1', t, T.ct); winOn(K, 'w3', t, T.dh);
    op('w2I', prog(t, T.cd, .3)); // the clocks appear on "cách dùng"
    KIT.springIn('r1', t, T.ct, 270, 880); KIT.springIn('r2', t, T.cd, 470, 960); KIT.springIn('r3', t, T.dh, 670, 880);
    const kj = Math.abs(K.bounce(t, T.dh + .2, 5, 13));
    KIT.springIn('mai', t, .9, 232, 1222 - kj * 40);
  };
  return { seek, camera, headlines };
});

KIT.scene('cta', K => {
  const { at, prog, eOut, eIO, lerp, clamp, tf, op, set, $ } = K;
  const btn = (id, label, x, y, bg, ink, icon) => `<g id="${id}" data-key="${label}">
      <rect data-vg-bg="1" x="-150" y="-50" width="300" height="100" rx="50" fill="#000" opacity=".3" filter="url(#soft6)" transform="translate(0 10)"/>
      <rect data-vg-bg="1" x="-150" y="-50" width="300" height="100" rx="50" fill="${bg}"/>
      <rect data-vg-bg="1" x="-130" y="-44" width="260" height="22" rx="11" fill="#fff" opacity=".3"/>
      ${icon}
      <text x="34" y="15" font-size="40" font-weight="900" text-anchor="middle" fill="${ink}">${label}</text></g>`;
  K.world(`${houseSVG(K)}
    <g data-key="sticker Mai">${K.sticker('mai', 'mai-qua-noel.png', 360, false)}</g>
    ${btn('bSave', 'Lưu video', 0, 0, C.yel, '#4A3500', `<path data-vg-bg="1" d="M-112 -26 H-82 V26 L-97 14 L-112 26 Z" fill="#4A3500"/>`)}
    ${btn('bFol', 'Theo dõi', 0, 0, C.pink, '#4A0D24', `<circle data-vg-bg="1" cx="-97" cy="0" r="24" fill="#4A0D24"/><path data-vg-bg="1" d="M-97 -12 V12 M-109 0 H-85" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`)}
    ${K.pill('pTh', 'THCS', 0, 0, { bg: C.mint, size: 40 })}
    <g id="star" data-key="ngôi sao">${K.sticker('starS', 'deco-ngoi-sao.png', 190, false, false)}</g>`);
  const T = { luu: at('lưu video'), dq: at('đừng quên'), td: at('theo dõi'), th: at('trung học'), kt: at('kỳ thi') };
  window.__T = T;
  const camera = K.camera({ x: 540, y: 905, s: 1 }, [{ t: .2, d: 3, x: 540, y: 925, s: 1.03 }]);
  const headlines = [
    K.headline('h1', 'lưu video', [[['Lưu video', 2, 'y']], [['', 3], ['ôn tập', 2, 's'], ['&', 1, 's'], ['luyện tập', 2, 's']]], { size: 116, y: 230, until: T.dq - .12 }),
    K.headline('h2', 'theo dõi chị mai', [[['Theo dõi', 2, 's']], [['chị Mai', 2, 'y']]], { size: 120, y: 230 }),
  ];
  const seek = t => {
    K.setClock('mc1', 7, 0); K.setClock('mc2', 8, 0);
    ['w1', 'w2', 'w3'].forEach(id => winOn(K, id, t, 0));
    KIT.springIn('mai', t, .15, 300, 1222);
    // save: pressed on "lưu video"
    const ks = KIT.springIn('bSave', t, T.luu - .25, 610, 980);
    const press = Math.abs(K.bounce(t, T.luu + .25, 7, 18));
    tf('bSave', 610, 980 + (1 - ks) * 40 + press * 10, (.86 + .14 * ks) * (1 - press * .06));
    KIT.springIn('bFol', t, T.td - .1, 610, 1140);
    KIT.springIn('pTh', t, T.th, 610, 860);
    const kst = K.spring(t, T.kt - .1, 10);
    tf('star', 830, 560 + (1 - kst) * 50, .7 + .3 * kst, Math.sin(t * 2) * 6); op('star', clamp(kst * 2));
  };
  return { seek, camera, headlines };
});
})();
