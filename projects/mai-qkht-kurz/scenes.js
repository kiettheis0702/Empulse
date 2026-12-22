/* Mai Tiếng Anh · Video 4 — scenes (world + camera + beats anchored on spoken words).
 * World story used through the whole video: the Christmas party room.
 * Mai ARRIVES at 8:00 (yellow = later, quá khứ đơn); her friend HAD LEFT at 7:00 (mint on indigo = earlier, QKHT).
 */
(function () {
'use strict';
const { C } = KIT;

// ---------- the party room (shared by every scene set in it) ----------
/** returns the SVG of the room: <g id="room"> (wall, lights, door + sign notes, clock, tree, table, chair,
 *  memory bubble #bub, Mai #mai) and the formula board #frm (kept outside #room so it can stay sharp) */
KIT.roomSVG = K => {
  let lights = '';
  for (let i = 0; i <= 22; i++) {
    const x = -60 + i * 55, y = 150 + 46 * Math.sin(Math.PI * ((i % 11) / 11)) ** 1;
    const col = [C.yel, C.red, C.mint, C.pink][i % 4];
    lights += `<g transform="translate(${x} ${y + 10})"><circle data-vg-bg="1" r="26" fill="${col}" opacity=".22" filter="url(#soft6)" class="tw" data-ph="${i * 1.3}"/><ellipse data-vg-bg="1" rx="8" ry="11" fill="${col}"/><ellipse data-vg-bg="1" cx="-2" cy="-4" rx="3" ry="4" fill="#fff" opacity=".6"/></g>`;
  }
  let planks = '';
  for (let i = 0; i < 9; i++) planks += `<line data-vg-bg="1" x1="-400" y1="${1272 + i * i * 9 + i * 30}" x2="1480" y2="${1272 + i * i * 9 + i * 30}" stroke="#2A1309" stroke-width="3" opacity=".35"/>`;
  let ornaments = '';
  [[920, 860, C.red], [985, 935, C.yel], [880, 990, C.pink], [960, 1060, C.mint], [900, 1130, C.yel], [1010, 1170, C.red], [940, 1210, C.pink]].forEach(([x, y, c], i) =>
    ornaments += `<circle cx="${x}" cy="${y}" r="13" fill="${c}"/><circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#fff" opacity=".7"/><circle cx="${x}" cy="${y}" r="26" fill="${c}" opacity=".25" class="tw" data-ph="${i * 2.1}"/>`);

  return `<g id="room">
  <rect data-vg-bg="1" x="-500" y="-500" width="2080" height="1770" fill="url(#gWall)"/>
  <pattern id="wp" width="90" height="90" patternUnits="userSpaceOnUse"><path d="M45 8 L58 45 L45 82 L32 45 Z" fill="#fff" opacity=".035"/><circle cx="0" cy="0" r="4" fill="#fff" opacity=".05"/><circle cx="90" cy="90" r="4" fill="#fff" opacity=".05"/></pattern>
  <rect data-vg-bg="1" x="-500" y="-500" width="2080" height="1540" fill="url(#wp)"/>
  <circle data-vg-bg="1" cx="215" cy="900" r="620" fill="url(#gWarm)" opacity=".55"/>
  <circle cx="850" cy="430" r="300" fill="url(#gWarm)" opacity=".18" data-vg-bg="1"/>
  <rect data-vg-bg="1" x="-500" y="1010" width="2080" height="230" fill="url(#gWains)"/>
  <rect data-vg-bg="1" x="-500" y="1002" width="2080" height="12" fill="#2F8A70" opacity=".8"/>
  <rect data-vg-bg="1" x="-500" y="1236" width="2080" height="1200" fill="url(#gFloor)"/>
  ${planks}
  <rect data-vg-bg="1" x="-500" y="1236" width="2080" height="10" fill="#140904" opacity=".5"/>

  <!-- fairy lights -->
  <path data-vg-bg="1" d="M-80 150 Q 220 250 520 160 T 1160 160" fill="none" stroke="#0A2A23" stroke-width="4" opacity=".7"/>
  ${lights}

  <!-- door with warm hallway light (left) -->
  <g id="door">
    <polygon data-vg-bg="1" points="95,1240 335,1240 640,1560 -120,1560" fill="#FFC56B" opacity=".22" filter="url(#soft14)"/>
    <rect data-vg-bg="1" x="80" y="626" width="270" height="620" rx="8" fill="#F2E3C4"/>
    <rect data-vg-bg="1" x="98" y="644" width="234" height="596" fill="url(#gDoor)"/>
    <ellipse data-vg-bg="1" cx="215" cy="1120" rx="130" ry="120" fill="#FFF3D1" opacity=".6" filter="url(#soft14)"/>
    <polygon points="98,644 40,612 40,1272 98,1240" fill="#7A4A2A"/>
    <polygon points="98,644 40,612 40,1272 98,1240" fill="#000" opacity=".2"/>
    <circle cx="62" cy="960" r="7" fill="url(#gGold)"/>
    <g class="cull"><g id="n1" transform="translate(212 690) rotate(-7)"><rect data-vg-bg="1" x="-42" y="-28" width="84" height="56" rx="3" fill="#FFE97A"/><rect data-vg-bg="1" x="-42" y="-28" width="84" height="10" fill="#000" opacity=".08"/><text y="8" font-size="20" font-weight="800" text-anchor="middle" fill="${C.ink}">before</text></g></g>
    <g class="cull"><g id="n3" transform="translate(302 686) rotate(-4)"><rect data-vg-bg="1" x="-46" y="-28" width="92" height="56" rx="3" fill="#A8F5DC"/><rect data-vg-bg="1" x="-46" y="-28" width="92" height="10" fill="#000" opacity=".08"/><text y="8" font-size="20" font-weight="800" text-anchor="middle" fill="${C.ink}">already</text></g></g>
    <g class="cull"><g id="n2" transform="translate(258 752) rotate(3)"><rect data-vg-bg="1" x="-66" y="-26" width="132" height="52" rx="3" fill="#FFB3CE"/><rect data-vg-bg="1" x="-66" y="-26" width="132" height="10" fill="#000" opacity=".08"/><text y="8" font-size="20" font-weight="800" text-anchor="middle" fill="${C.ink}">by the time</text></g></g>
  </g>

  <!-- formula frame + sign notes (centre wall) -->


  <!-- wall clock, top right: 8:00 = when Mai arrives -->
  <circle data-vg-bg="1" cx="850" cy="430" r="150" fill="url(#gYel)" opacity="0" id="clkGlow"/>
  <g data-key="đồng hồ" transform="translate(850 430)">${K.clock('clk', 70, C.cream, '#0B2F28', C.yel)}</g>
  <text class="cull" id="t800" x="850" y="566" font-size="40" font-weight="800" text-anchor="middle" fill="${C.yel}" filter="url(#lblsh)">8:00</text>

  <!-- Christmas tree (right, decorative) -->
  <g id="tree" transform="translate(20 100)">
    <ellipse data-vg-bg="1" cx="950" cy="1290" rx="150" ry="22" fill="#000" opacity=".35" filter="url(#soft6)"/>
    <rect x="930" y="1210" width="40" height="80" fill="#5A2E1A"/>
    <polygon points="950,770 1060,960 1000,955 1090,1110 1020,1105 1110,1250 790,1250 880,1105 810,1110 900,955 840,960" fill="url(#gTree)"/>
    <polygon points="950,770 1000,860 950,850" fill="#fff" opacity=".18"/>
    ${ornaments}
    <path d="${K.STAR || 'M950 718 L962 750 L996 752 L970 772 L980 806 L950 786 L920 806 L930 772 L904 752 L938 750 Z'}" fill="url(#gGold)"/>
    <circle cx="950" cy="762" r="46" fill="url(#gYel)" opacity=".6" class="tw" data-ph="1"/>
  </g>

  <!-- party table: the party is OVER (empty plate, burnt-out candle, knocked hat) -->
  <g id="table" transform="translate(0 -90)">
    <ellipse data-vg-bg="1" cx="505" cy="1362" rx="290" ry="26" fill="#000" opacity=".35" filter="url(#soft6)"/>
    <rect x="300" y="1300" width="22" height="58" fill="#4A2614"/><rect x="690" y="1300" width="22" height="58" fill="#4A2614"/>
    <path d="M262 1222 H748 V1318 Q722 1336 696 1318 Q670 1336 644 1318 Q618 1336 592 1318 Q566 1336 540 1318 Q514 1336 488 1318 Q462 1336 436 1318 Q410 1336 384 1318 Q358 1336 332 1318 Q306 1336 280 1318 Q262 1330 262 1318 Z" fill="url(#gCloth)"/>
    <ellipse cx="505" cy="1222" rx="243" ry="30" fill="#F0606C"/>
    <ellipse cx="505" cy="1216" rx="220" ry="16" fill="#fff" opacity=".12"/>
    <ellipse cx="470" cy="1214" rx="86" ry="20" fill="#000" opacity=".18"/>
    <ellipse cx="470" cy="1208" rx="84" ry="19" fill="#FFFDF6"/><ellipse cx="470" cy="1207" rx="58" ry="11" fill="#EFE5D2"/>
    <circle cx="452" cy="1205" r="4" fill="#9A5A33"/><circle cx="478" cy="1210" r="3" fill="#9A5A33"/><circle cx="494" cy="1203" r="3.5" fill="#C98A5A"/><circle cx="440" cy="1211" r="2.5" fill="#9A5A33"/>
    <rect x="512" y="1196" width="56" height="5" rx="2" fill="#C9CED6" transform="rotate(-14 540 1198)"/>
    <rect x="466" y="1178" width="9" height="24" rx="2" fill="#FF8AB3"/><rect x="469" y="1172" width="3" height="7" fill="#333"/>
    <g id="smoke" opacity=".7"><path d="M470 1168 q-14 -20 0 -40 t0 -40" fill="none" stroke="#DDE7E4" stroke-width="5" stroke-linecap="round" opacity=".5"/></g>
    <g transform="translate(620 1188)"><rect x="-18" y="-34" width="36" height="44" rx="5" fill="#9FE7FF" opacity=".55"/><rect x="-18" y="-10" width="36" height="20" rx="4" fill="#9FE7FF" opacity=".35"/><rect x="-14" y="-30" width="6" height="34" rx="3" fill="#fff" opacity=".5"/></g>
    <g transform="translate(366 1206) rotate(-68)"><polygon points="0,-44 26,18 -26,18" fill="${C.mint}"/><polygon points="0,-44 8,-22 -8,-22" fill="#fff" opacity=".45"/><circle cx="0" cy="-46" r="7" fill="${C.yel}"/><rect x="-26" y="12" width="52" height="7" rx="3" fill="${C.yel}"/></g>
  </g>

  <!-- the friend's empty chair -->
  <g id="chair" transform="translate(0 -96)">
    <rect x="748" y="1080" width="18" height="250" rx="6" fill="#8E5230"/>
    <rect x="752" y="1084" width="6" height="240" fill="#fff" opacity=".12"/>
    <rect x="740" y="1238" width="120" height="18" rx="6" fill="#A8643C"/>
    <rect x="752" y="1256" width="14" height="104" fill="#6E3B20"/><rect x="838" y="1256" width="14" height="104" fill="#6E3B20"/>
    <ellipse data-vg-bg="1" cx="800" cy="1364" rx="76" ry="10" fill="#000" opacity=".3" filter="url(#soft6)"/>
  </g>

  <!-- MEMORY BUBBLE: one level deeper in the past (indigo, mint ring, 7:00) -->
  <g id="bubT">
    <circle cx="762" cy="976" r="9" fill="${C.mint}"/><circle cx="748" cy="1040" r="13" fill="${C.mint}"/>
  </g>
  <g id="bub" transform="translate(590 935)">
    <circle data-vg-bg="1" r="250" fill="url(#gMint)" opacity=".45"/>
    <clipPath id="bubClip"><circle r="165"/></clipPath>
    <g clip-path="url(#bubClip)" data-key="bong bóng ký ức"><g transform="scale(1.18)">
      <rect data-vg-bg="1" x="-150" y="-150" width="300" height="300" fill="url(#gInd)"/>
      <rect data-vg-bg="1" x="-150" y="62" width="300" height="100" fill="#120E3A"/>
      <rect x="-112" y="-62" width="64" height="126" rx="3" fill="#EEDCF7" opacity=".9"/>
      <rect x="-104" y="-54" width="48" height="118" fill="#FFC97A"/>
      <polygon points="-56,64 -48,64 10,140 -140,140" fill="#FFC97A" opacity=".25"/>
      <g transform="translate(62 -62)">${K.clock('clk2', 28, '#EDEBFF', '#1B1650', C.mint)}</g>
      <g id="friend" transform="translate(40 66)"><g transform="scale(1.15)">
        <ellipse cx="0" cy="2" rx="26" ry="5" fill="#000" opacity=".35"/>
        <g id="fBody">
          <rect x="-13" y="-38" width="10" height="38" rx="5" fill="#2B2350"/><rect x="3" y="-38" width="10" height="38" rx="5" fill="#2B2350"/>
          <path d="M-24 -40 Q-26 -96 0 -98 Q26 -96 24 -40 Z" fill="#E8434F"/>
          <path d="M-18 -92 Q0 -100 18 -92 L18 -84 Q0 -90 -18 -84 Z" fill="${C.mint}"/>
          <circle cx="0" cy="-116" r="21" fill="#F6C9A8"/>
          <path d="M-23 -112 Q-24 -142 0 -142 Q24 -142 23 -112 L23 -100 Q20 -122 0 -124 Q-20 -122 -23 -100 Z" fill="#2A1A14"/>
          <rect x="-40" y="-62" width="22" height="26" rx="4" fill="${C.yel}"/><path d="M-36 -62 q7 -12 14 0" fill="none" stroke="${C.yel}" stroke-width="3"/>
        </g>
      </g></g>
      <text x="62" y="8" font-size="24" font-weight="800" text-anchor="middle" fill="${C.mint}">7:00</text>
    </g></g>
    <circle r="165" fill="none" stroke="${C.mint}" stroke-width="11"/>
    <path d="M-130 -82 A153 153 0 0 1 -47 -146" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>
    <g transform="translate(-122 -116)"><circle r="26" fill="${C.mint}"/><path d="M8 -9 A12 12 0 1 0 11 5" fill="none" stroke="#123A31" stroke-width="5" stroke-linecap="round"/><path d="M2 -16 L10 -8 L0 -3 Z" fill="#123A31"/></g>
  </g>

  <!-- chị Mai arrives (8:00) -->
  <g id="mai" data-key="sticker Mai">${K.sticker('maiS', 'mai-tuan-loc-hop-qua.png', 470)}</g>
  ${K.motes(26, [60, 640, 520, 1300], '#FFE9B8', 3.5)}

  </g>
  <g class="cull"><g id="frm" data-key="khung công thức">
    <rect data-vg-bg="1" x="384" y="514" width="352" height="182" rx="10" fill="#000" opacity=".3" filter="url(#soft6)" transform="translate(0 10)"/>
    <rect data-vg-bg="1" x="384" y="514" width="352" height="182" rx="10" fill="url(#gGold)"/>
    <rect data-vg-bg="1" x="400" y="530" width="320" height="150" rx="5" fill="#0B302A"/>
    <text x="560" y="620" font-size="44" font-weight="800" text-anchor="middle" fill="#fff" letter-spacing="-1">S + <tspan fill="${C.mint}">had + V3</tspan></text>
  </g></g>`;
};

/** resting state of the room after the hook: 8:00 on the clock, Mai inside, bubble hidden (override with o) */
KIT.roomRest = (K, t, o = {}) => {
  K.setClock('clk', 8, 0); K.set('clk-ring', 'stroke-dasharray', '100 100'); K.op('clkGlow', o.clkGlow ?? .35); K.op('t800', 1);
  [['n1', 212, 690, -7], ['n2', 258, 752, 3], ['n3', 302, 686, -4]].forEach(([id, x, y, r]) => K.tf(id, x, y, 1, r));
  K.tf('mai', o.maiX ?? 324, 1268); K.op('mai', o.mai ?? 1);
  K.tf('bub', 590, 935 + Math.sin(t * 1.6) * 5); K.op('bub', o.bub ?? 0); K.op('bubT', o.bub ?? 0);
  K.setClock('clk2', 7, 0); K.set('clk2-ring', 'stroke-dasharray', '100 100');
  K.tf('friend', -80, 66); K.op('friend', 0);
  K.set('smoke', 'transform', `translate(${(Math.sin(t * 1.3) * 6).toFixed(1)} ${(-((t * 18) % 30)).toFixed(1)})`);
};
/** depth of field: f = 0 sharp room, 1 = room dimmed + blurred behind the subject */
KIT.roomFocus = (K, f) => {
  K.op('room', 1 - .78 * f);
  K.set('room', 'filter', f > .02 ? `blur(${(f * 5).toFixed(1)}px)` : 'none');
};

KIT.scene('hook', K => {
  const { at, prog, pop, eOut, eIn, eIO, lerp, clamp, tf, op, set, $ } = K;

  // ---------- world (1080x1920 at camera s=1, centred on 540,960) ----------
  const world = K.roomSVG(K) + `
  <!-- labels (spoken words) -->
  ${K.label('lCT', 'cấu trúc', 736, 606, 748, 630, { anchor: 'start', size: 40, tx: 756, ty: 646 })}
  ${K.label('lCD', 'cách dùng', 712, 830, 840, 782, { anchor: 'end', size: 42, col: C.mint, tx: 930, ty: 770 })}
  ${K.label('lDH', 'dấu hiệu nhận biết', 258, 662, 258, 514, { anchor: 'start', size: 42, col: C.yel, tx: 180, ty: 500 })}

  <!-- the test paper (rises in front) -->
  <g class="cull"><g id="paper" data-key="tờ bài kiểm tra" transform="translate(470 2400)">
    <rect data-vg-bg="1" x="-300" y="-272" width="600" height="560" rx="16" fill="#000" opacity=".35" filter="url(#soft14)" transform="translate(0 18)"/>
    <rect data-vg-bg="1" x="-300" y="-280" width="600" height="560" rx="16" fill="url(#gPaper)"/>
    <g><rect data-vg-bg="1" x="-300" y="-280" width="600" height="86" rx="16" fill="#E8F3EF"/><rect data-vg-bg="1" x="-300" y="-210" width="600" height="16" fill="#E8F3EF"/></g>
    <text x="-266" y="-226" font-size="32" font-weight="800" fill="${C.ink}" letter-spacing="-.5">BÀI KIỂM TRA · TIẾNG ANH</text>
    ${[['1. When I came, she', '.', 'had left'], ['2. By 8 p.m., we', '.', 'had eaten'], ['3. He', 'the film before.', 'had seen']].map(([a, b, ans], i) => {
      const y = -110 + i * 120;
      return `<g id="q${i}"><text class="a" x="-246" y="${y}" font-size="29" font-weight="600" fill="#2B3550">${a}</text>
        <line data-vg-bg="1" class="bl" y1="${y + 8}" y2="${y + 8}" stroke="#9AA3B5" stroke-width="3" stroke-dasharray="8 7"/>
        <text class="b" y="${y}" font-size="29" font-weight="600" fill="#2B3550">${b}</text>
        <text class="ans" y="${y - 2}" font-size="40" font-family="Hand" text-anchor="middle" fill="#0E9C76" opacity="0">${ans}</text>
        <path class="tick" d="M-284 ${y - 16} l10 12 l20 -26" fill="none" stroke="${C.red}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0"/></g>`;
    }).join('')}
    <g id="stamp" transform="translate(-100 206) rotate(-8)" opacity="0">
      <rect data-vg-bg="1" x="-140" y="-38" width="280" height="76" rx="10" fill="none" stroke="${C.red}" stroke-width="7"/>
      <text y="13" font-size="34" font-weight="900" text-anchor="middle" fill="${C.red}" letter-spacing="1">QUAN TRỌNG</text>
    </g>
  </g></g>

  <!-- blurred foreground for depth (in the bottom band TikTok covers anyway) -->
  <g filter="url(#fg)" opacity=".95">
    <rect x="-40" y="1640" width="260" height="220" rx="16" fill="#7A1E2A"/><rect x="70" y="1640" width="40" height="220" fill="#C9A24A"/>
    <rect x="230" y="1720" width="200" height="190" rx="16" fill="#0F4A3A"/><rect x="230" y="1790" width="200" height="34" fill="#C9A24A"/>
    <image href="${window.__PROJ_URL}/media/stickers/deco-nhanh-o-ro.png" x="760" y="1590" width="380" height="330" opacity=".9"/>
  </g>`;
  K.world(world);

  // ---------- the deeper level behind the portal: structure ----------
  const tile = (id, x, w, fill, txt, size = 92, ink = '#0B2F28') => `<g id="${id}" data-key="ô ${txt}" transform="translate(${x} 690)">
    <rect data-vg-bg="1" x="${-w / 2}" y="-74" width="${w}" height="148" rx="26" fill="#000" opacity=".3" filter="url(#soft6)" transform="translate(0 12)"/>
    <rect data-vg-bg="1" x="${-w / 2}" y="-80" width="${w}" height="148" rx="26" fill="url(#${fill})"/>
    ${K.glossRect(-w / 2, -80, w, 148, 26, .35).replace('<rect ', '<rect data-vg-bg="1" ')}
    <text y="${size * .33 - 6}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${ink}" letter-spacing="-2">${txt}</text></g>`;
  const plus = (id, x) => `<text id="${id}" x="${x}" y="722" font-size="84" font-weight="900" text-anchor="middle" fill="#fff" opacity=".9">+</text>`;
  K.deep(`<rect data-vg-bg="1" width="1080" height="1920" fill="url(#gInd)"/>
    <circle data-vg-bg="1" cx="540" cy="700" r="560" fill="url(#gMint)" opacity=".28"/>
    <circle data-vg-bg="1" cx="180" cy="1500" r="420" fill="#2E2580" opacity=".8"/><circle data-vg-bg="1" cx="930" cy="1250" r="260" fill="#2A2276" opacity=".9"/><circle data-vg-bg="1" cx="880" cy="1180" r="160" fill="#fff" opacity=".04"/>
    <circle data-vg-bg="1" cx="560" cy="1800" r="380" fill="#1A1550"/>
    ${(() => { let s = ''; for (let i = 0; i < 46; i++) s += `<circle class="tw" data-ph="${(K.rnd() * 6).toFixed(2)}" cx="${(K.rnd() * 1080).toFixed(0)}" cy="${(K.rnd() * 1920).toFixed(0)}" r="${(1.4 + K.rnd() * 2.6).toFixed(1)}" fill="#E8E4FF"/>`; return s; })()}
    ${tile('tS', 265, 130, 'gTileS', 'S', 88)}${plus('p1', 360)}${tile('tH', 515, 230, 'gTileM', 'HAD', 84)}${plus('p2', 665)}${tile('tV', 790, 200, 'gTileM', 'V3', 88)}
    <text id="tVed" x="790" y="826" font-size="40" font-weight="800" text-anchor="middle" fill="${C.mint}" opacity="0">hoặc V-ed</text>`);
  // the formula tiles only start here; they carry on unchanged into form-1, where they are read
  document.querySelectorAll('#kportal text').forEach(e => e.setAttribute('data-qa-pass', '1'));

  // ---------- beats (all anchored on the spoken words) ----------
  const T = {
    p2: at('hai phút'), mai: at('chị mai'), qkht: at('quá khứ hoàn thành'),
    ct: at('cấu trúc'), cd: at('cách dùng'), dh: at('dấu hiệu'),
    day: at('đây là'), qt: at('quan trọng'), xh: at('thường xuất hiện'), kt: at('bài kiểm tra'),
    go: at('cùng bắt đầu'), first: at('đầu tiên'), ct2: at('cấu trúc', 1),
  };
  window.__T = T;

  const camera = K.camera({ x: 850, y: 470, s: 2.6 }, [
    { t: T.mai - .35, d: 1.5, x: 540, y: 960, s: 1 },
    { t: T.ct - .25, d: 2.4, x: 560, y: 972, s: 1.06 },
    { t: T.day - .2, d: .9, x: 556, y: 1010, s: 1.0 },
    { t: T.go - .1, d: 1.0, x: 560, y: 766, s: 2.1 },
    { t: T.first - .05, d: 1.15, x: 560, y: 600, s: 7.5, e: eIn },
  ]);

  const headlines = [
    K.headline('h1', 'chỉ với hai phút', [[['Chỉ với', 2, 's']], [['2 phút', 2, 'y']]], { size: 150, y: 230, until: T.mai + .6 }),
    K.headline('h2', 'quá khứ hoàn thành', [[['Quá khứ', 2]], [['hoàn thành', 2, 'm']]], { size: 96, y: 230, until: T.dh - .1 }),
    K.headline('h3', 'thường xuất hiện', [[['thường xuất hiện', 3]], [['trong các', 2, 's'], ['bài kiểm tra', 3, 'y']]], { size: 78, y: 230, until: T.go - .05 }),
    K.headline('h4', 'đầu tiên là cấu trúc', [[['Đầu tiên là', 3, 's']], [['Cấu trúc', 2, 'm']]], { size: 128, y: 230 }),
  ];

  const seek = (t, cam) => {
    // A · "Chỉ với 2 phút": the clock literally runs two minutes, yellow ring fills
    const k2 = eIO(prog(t, T.p2 - .1, 1.0));
    set('clk-ring', 'stroke-dasharray', `${(k2 * 100).toFixed(2)} 100`);
    K.setClock('clk', 7, 58 + 2 * k2);
    op('clkGlow', .25 + .5 * k2);
    op('t800', prog(t, T.p2 + .75, .3));
    // B · Mai arrives through the door (pull back happens on the camera)
    const km = prog(t, T.mai - .2, .8);
    tf('mai', lerp(210, 324, eOut(km)), 1268 - Math.abs(Math.sin(km * Math.PI * 2)) * 26 * (1 - km), 1, lerp(-6, 0, km));
    op('mai', prog(t, T.mai - .2, .2));
    // memory bubble = the earlier past: pops on "quá khứ hoàn thành", the friend walks out (she HAD LEFT)
    const kb = K.spring(t, T.qkht - .05, 11);
    tf('bub', 590, 935 + (1 - kb) * 50 + Math.sin(t * 1.6) * 5, .82 + .18 * kb);
    op('bub', clamp(kb * 1.6) * (1 - prog(t, T.day - .2, .35)));
    op('bubT', prog(t, T.qkht + .25, .3));
    K.setClock('clk2', 7, 0);
    set('clk2-ring', 'stroke-dasharray', '100 100');
    const kf = prog(t, T.qkht + .2, 2.4);
    tf('friend', lerp(48, -80, eIO(kf)), 66, 1);
    set('fBody', 'transform', `translate(0 ${(-Math.abs(Math.sin(kf * Math.PI * 7)) * 5).toFixed(1)})`);
    op('friend', 1 - prog(kf, .78, .2));
    // candle smoke keeps rising: the party just ended
    set('smoke', 'transform', `translate(${(Math.sin(t * 1.3) * 6).toFixed(1)} ${(-((t * 18) % 30)).toFixed(1)})`);
    // C · labels on the spoken words, objects light up
    K.showLabel('lCT', t, T.ct, T.day + .3);
    K.showLabel('lCD', t, T.cd, T.day + .3);
    K.showLabel('lDH', t, T.dh, T.day + .3);
    [['n1', 0], ['n2', .12], ['n3', .24]].forEach(([id, d]) => {
      const b = K.bounce(t, T.dh + d, 6, 24) * 6;
      const base = { n1: [212, 690, -7], n2: [258, 752, 3], n3: [302, 686, -4] }[id];
      tf(id, base[0], base[1] - Math.abs(b) * 2, 1 + Math.abs(b) * .02, base[2] + b);
    });
    // D · the test paper rises; answers appear on "thường xuất hiện", stamp on "quan trọng"
    const kp = eOut(prog(t, T.day - .15, .7)), kpo = eIn(prog(t, T.go - .45, .4));
    tf('paper', 462, lerp(2300, 1000, kp) + kpo * 1300, 1, -1);
    const ks = K.spring(t, T.qt, 16, .6);
    set('stamp', 'transform', `translate(-100 206) rotate(-8) scale(${(1.5 - .5 * ks).toFixed(3)})`);
    op('stamp', prog(t, T.qt, .12));
    [0, 1, 2].forEach(i => {
      const g = $('q' + i), t0 = T.xh + .05 + i * .32;
      op(g.querySelector('.ans'), prog(t, t0, .2));
      op(g.querySelector('.tick'), prog(t, t0 + .18, .15));
    });
    const foc = Math.max(eIO(prog(t, T.day - .2, .6)) * (1 - eIO(prog(t, T.go - .45, .45))), eIO(prog(t, T.go - .1, .8)));
    op('room', 1 - .78 * foc);
    set('room', 'filter', foc > .02 ? `blur(${(foc * 5).toFixed(1)}px)` : 'none');
    // F · portal: through the formula frame into the structure level
    const ki = eIO(prog(t, T.first + .05, .95));
    const r = lerp(60, 1450, ki);
    // the iris opens from the board's centre wherever the camera has put it
    const ic = K.toScreen(cam, 560, 612);
    ['iris', 'irisRim'].forEach(id => { set(id, 'cx', ic.x.toFixed(1)); set(id, 'cy', ic.y.toFixed(1)); });
    set('iris', 'r', ki > 0 ? r.toFixed(1) : 0);
    set('irisRim', 'r', ki > 0 ? r.toFixed(1) : 0);
    op('irisRim', ki > 0 ? 1 - prog(ki, .75, .25) : 0);
    K.root.style.visibility = ki >= .999 ? 'hidden' : 'visible';
    op('frm', 1 - prog(ki, .2, .2));   // covered by the opening iris: drop it so it never reads through
    [['tS', 0], ['p1', .08], ['tH', .16], ['p2', .24], ['tV', .32]].forEach(([id, d]) => {
      const kk = K.spring(t, T.ct2 - .05 + d, 13);
      const el = $(id);
      if (id[0] === 'p') { op(el, clamp(kk)); return; }
      const x = +el.getAttribute('transform').match(/translate\(([\d.]+)/)[1];
      tf(el, x, 690 + (1 - kk) * 46, .86 + .14 * kk); op(el, clamp(kk * 1.5));
    });
    op('tVed', prog(t, T.ct2 + .6, .3));
  };

  const ready = () => {
    [0, 1, 2].forEach(i => {
      const g = $('q' + i), a = g.querySelector('.a'), x0 = -246 + a.getComputedTextLength() + 10, w = Math.max(130, g.querySelector('.ans').getComputedTextLength() + 20);
      const ln = g.querySelector('.bl'); set(ln, 'x1', x0); set(ln, 'x2', x0 + w);
      set(g.querySelector('.b'), 'x', x0 + w + 10); set(g.querySelector('.ans'), 'x', x0 + w / 2);
    });
  };
  return { seek, camera, headlines, ready };
});
})();
