/* Mai Tiếng Anh · Video 4 — v2 art direction (2026-12-19), after the user said the draft did not look like the reference.
 *
 * Re-analysis (STYLE.md §6): the reference fills the frame with ONE big illustrated object that physically goes through
 * the process being explained (cell wraps proteins, gauge needle drops); text = a two-tone headline + a few leader labels.
 * The v1 draft showed grammar as text buttons on an empty gradient. v2 rules:
 *  - one hero object ≥ 45 % of the frame, rendered like the reference: top-lit gradient body, darker same-hue rim,
 *    top-left gloss, bottom shade crescent, coloured glow behind, fine detail (ticks, bolts);
 *  - the grammar rule is a PROCESS the object performs (verb orb goes into the HAD machine, comes out as V3);
 *  - the world continues past the frame (cropped neighbour clocks), blurred dark foreground, dust, vignette;
 *  - text only: headline (word by word with the voice) + leader labels + words that live ON objects.
 */
(function () {
'use strict';
const { C } = KIT;

const DEFS2 = `<defs>
  <radialGradient id="v2Bg" cx="540" cy="760" r="1250" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#4236B4"/><stop offset=".38" stop-color="#2A2286"/><stop offset=".75" stop-color="#18135A"/><stop offset="1" stop-color="#0D0A38"/></radialGradient>
  <radialGradient id="v2Vig" cx="540" cy="820" r="1150" gradientUnits="userSpaceOnUse">
    <stop offset=".55" stop-color="#07051F" stop-opacity="0"/><stop offset="1" stop-color="#07051F" stop-opacity=".75"/></radialGradient>
  <radialGradient id="v2GlowM"><stop offset="0" stop-color="#9DFFE0" stop-opacity=".75"/><stop offset=".45" stop-color="#4FE0B8" stop-opacity=".22"/><stop offset="1" stop-color="#4FE0B8" stop-opacity="0"/></radialGradient>
  <radialGradient id="v2GlowL"><stop offset="0" stop-color="#D8CCFF" stop-opacity=".7"/><stop offset="1" stop-color="#9C86FF" stop-opacity="0"/></radialGradient>
  <radialGradient id="v2GlowY"><stop offset="0" stop-color="#FFF0B8" stop-opacity=".8"/><stop offset="1" stop-color="#FFC94A" stop-opacity="0"/></radialGradient>
  <linearGradient id="v2Body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7466EE"/><stop offset=".55" stop-color="#4A3DC2"/><stop offset="1" stop-color="#2C2388"/></linearGradient>
  <linearGradient id="v2Bezel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#211A6E"/><stop offset="1" stop-color="#140F4A"/></linearGradient>
  <radialGradient id="v2Face" cx=".42" cy=".32" r=".8"><stop offset="0" stop-color="#FFFCF2"/><stop offset=".7" stop-color="#F4EAD4"/><stop offset="1" stop-color="#DCCDAE"/></radialGradient>
  <radialGradient id="v2OrbY" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#FFF8D6"/><stop offset=".45" stop-color="#FFD866"/><stop offset="1" stop-color="#E4962A"/></radialGradient>
  <radialGradient id="v2OrbM" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#E2FFF5"/><stop offset=".45" stop-color="#6FE8C6"/><stop offset="1" stop-color="#1F9C84"/></radialGradient>
  <linearGradient id="v2Slab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4436B8"/><stop offset=".25" stop-color="#2A2184"/><stop offset="1" stop-color="#120E48"/></linearGradient>
  <linearGradient id="v2Plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E2590"/><stop offset="1" stop-color="#1A145C"/></linearGradient>
  <filter id="v2b4" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="v2b20" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>
  <filter id="v2maiTone" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#0A0730" flood-opacity=".6"/></filter>
</defs>`;

/** background: deep radial gradient, slow time rings, cropped neighbour clocks (world goes on past the frame), dust */
const bgV2 = K => {
  let rings = '';
  [[330, .1, ''], [450, .07, '4 22'], [600, .055, ''], [780, .04, '2 30']].forEach(([r, o, d], i) => {
    rings += `<circle data-vg-bg="1" class="v2ring" data-sp="${[-4, 3, -2, 1.5][i]}" cx="540" cy="760" r="${r}" fill="none" stroke="#B3AAFF" stroke-opacity="${o}" stroke-width="${i % 2 ? 4 : 3}"${d ? ` stroke-dasharray="${d}" stroke-linecap="round"` : ''}/>`;
  });
  const ghost = (x, y, r, o) => {
    let t = '';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; t += `<line x1="${(x + r * .7 * Math.sin(a)).toFixed(0)}" y1="${(y - r * .7 * Math.cos(a)).toFixed(0)}" x2="${(x + r * .82 * Math.sin(a)).toFixed(0)}" y2="${(y - r * .82 * Math.cos(a)).toFixed(0)}" stroke="#8E84F0" stroke-width="${r * .04}" stroke-linecap="round"/>`; }
    return `<g data-vg-bg="1" opacity="${o}" filter="url(#v2b4)"><circle cx="${x}" cy="${y}" r="${r}" fill="#2E2694"/><circle cx="${x}" cy="${y}" r="${r * .9}" fill="none" stroke="#4639B8" stroke-width="${r * .06}"/>${t}</g>`;
  };
  return `<rect data-vg-bg="1" x="-500" y="-500" width="2080" height="2920" fill="url(#v2Bg)"/>
    <g id="v2rings">${rings}</g>
    ${ghost(-30, 1150, 250, .55)}${ghost(1110, 1430, 330, .5)}${ghost(1040, 170, 170, .45)}${ghost(80, 300, 120, .35)}
    ${K.motes(46, [60, 160, 1020, 1500], '#CFC8FF', 2.4)}`;
};
/** blurred dark foreground shapes + vignette (depth like the reference's dark leaves) */
const fgV2 = () => `<g data-vg-bg="1">
    <circle cx="980" cy="1780" r="300" fill="#08061F" opacity=".92" filter="url(#v2b20)"/>
    <circle cx="70" cy="1880" r="230" fill="#08061F" opacity=".9" filter="url(#v2b20)"/>
    <circle cx="1060" cy="40" r="170" fill="#08061F" opacity=".7" filter="url(#v2b20)"/>
    <rect x="-500" y="-500" width="2080" height="2920" fill="url(#v2Vig)"/></g>`;

/** full-width ground: soft hill top lit from above, darker below, pebbles + specks (texture like the reference floor) */
const groundV2 = (y, K) => {
  let peb = '';
  for (let i = 0; i < 26; i++) {
    const x = -60 + K.rnd() * 1200, yy = y + 70 + K.rnd() * 560, rx = 8 + K.rnd() * 26;
    peb += `<ellipse cx="${x.toFixed(0)}" cy="${yy.toFixed(0)}" rx="${rx.toFixed(1)}" ry="${(rx * .55).toFixed(1)}" fill="${K.rnd() < .5 ? '#2C2390' : '#1B1566'}" opacity=".9"/>`;
  }
  let dash = '';
  for (let i = 0; i < 40; i++) { const x = -60 + K.rnd() * 1200, yy = y + 40 + K.rnd() * 600; dash += `<rect x="${x.toFixed(0)}" y="${yy.toFixed(0)}" width="${(10 + K.rnd() * 22).toFixed(0)}" height="4" rx="2" fill="#5D50D8" opacity="${(.25 + K.rnd() * .3).toFixed(2)}" transform="rotate(${(-20 + K.rnd() * 40).toFixed(0)} ${x.toFixed(0)} ${yy.toFixed(0)})"/>`; }
  return `<g data-vg-bg="1">
    <path d="M-300 ${y + 30} Q 540 ${y - 34} 1380 ${y + 30} L1380 2400 L-300 2400Z" fill="url(#v2Slab)"/>
    <path d="M-300 ${y + 30} Q 540 ${y - 34} 1380 ${y + 30}" fill="none" stroke="#8C80FF" stroke-width="6" opacity=".55"/>
    ${peb}${dash}</g>`;
};

/** glossy sphere with a word on it (centre origin). Reference look: top-left lit gradient, darker rim, gloss, glow. */
const orb = (id, r, grad, glow, rim, txt, size, ink, tag = '') => `<g id="${id}" opacity="0">
    <circle data-vg-bg="1" r="${r * 1.7}" fill="url(#${glow})" opacity=".55"/>
    <circle data-key="quả ${txt}" r="${r}" fill="url(#${grad})"/>
    <g data-vg-bg="1"><circle r="${r - 3}" fill="none" stroke="${rim}" stroke-width="6" opacity=".55"/>
    <ellipse cx="${-r * .28}" cy="${-r * .52}" rx="${r * .42}" ry="${r * .17}" fill="#fff" opacity=".55" transform="rotate(-18 ${-r * .28} ${-r * .52})"/></g>
    <text${tag ? '' : ' data-qa-pass="1"'} y="${(tag ? size * .36 - r * .22 : size * .36).toFixed(1)}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${ink}" letter-spacing="-1">${txt}</text>
    ${tag ? `<text id="${id}-tag" y="${(r * .58).toFixed(1)}" font-size="${Math.round(size * .66)}" font-weight="900" text-anchor="middle" fill="#fff" opacity="0">${tag}</text>` : ''}</g>`;

/** the HAD machine: a big time clock that turns verbs into their past participle. Centre (cx, cy), radius R. */
const machine = (cx, cy, R) => {
  let ticks = '', face = '';
  for (let i = 0; i < 60; i++) {
    const a = i * 6;
    ticks += `<rect x="-4" y="${-R * .9}" width="8" height="${i % 5 ? 14 : 26}" rx="4" fill="#A79DFF" opacity="${i % 5 ? .45 : .8}" transform="rotate(${a})"/>`;
  }
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    face += `<rect x="${i % 3 ? -3 : -5}" y="${-R * .6}" width="${i % 3 ? 6 : 10}" height="${i % 3 ? 16 : 28}" rx="3" fill="#2A2280" opacity=".8" transform="rotate(${a})"/>`;
  }
  const bolts = [45, 135, 225, 315].map(a => { const x = R * .96 * Math.cos(a * Math.PI / 180), y = R * .96 * Math.sin(a * Math.PI / 180); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#2A2186"/><circle cx="${(x - 2).toFixed(1)}" cy="${(y - 3).toFixed(1)}" r="4" fill="#9E94FF" opacity=".7"/>`; }).join('');
  const bell = a => { const x = R * .9 * Math.cos(a * Math.PI / 180), y = R * .9 * Math.sin(a * Math.PI / 180);
    return `<g data-vg-bg="1" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a + 90})">
      <rect x="-9" y="-4" width="18" height="40" rx="6" fill="#2A2186"/>
      <path d="M${-R * .3} 0 A${R * .3} ${R * .3} 0 0 1 ${R * .3} 0 Z" fill="url(#v2Body)" transform="translate(0 -6)"/>
      <rect x="${-R * .33}" y="-10" width="${R * .66}" height="14" rx="7" fill="#231B78"/>
      <ellipse cx="${-R * .1}" cy="${-R * .2}" rx="${R * .12}" ry="${R * .05}" fill="#fff" opacity=".35"/></g>`; };
  const foot = a => { const x = R * .86 * Math.cos(a * Math.PI / 180), y = R * .86 * Math.sin(a * Math.PI / 180);
    return `<g data-vg-bg="1" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a - 90})"><rect x="-16" y="0" width="32" height="${R * .3}" rx="12" fill="#231B78"/><ellipse cx="0" cy="${R * .3}" rx="34" ry="14" fill="#2E2590"/></g>`; };
  return `<g id="mach" transform="translate(${cx} ${cy})">
    <circle data-vg-bg="1" id="machGlow" r="${R * 2}" fill="url(#v2GlowM)" opacity=".15"/>
    ${bell(-128)}${bell(-52)}${foot(125)}${foot(55)}
    <ellipse data-vg-bg="1" cx="0" cy="${R * 1.02}" rx="${R * .8}" ry="${R * .1}" fill="#07051F" opacity=".5" filter="url(#v2b4)"/>
    <circle data-vg-bg="1" r="${R}" fill="url(#v2Body)"/>
    <circle data-vg-bg="1" r="${R - 7}" fill="none" stroke="#231B78" stroke-width="14" opacity=".8"/>
    <path data-vg-bg="1" d="M${-R * .93} ${R * .2} A${R * .95} ${R * .95} 0 0 0 ${R * .93} ${R * .2} A${R * .82} ${R * .7} 0 0 1 ${-R * .93} ${R * .2}Z" fill="#1A1462" opacity=".45"/>
    <g id="machTicks" data-vg-bg="1">${ticks}</g>
    <g id="machArcs" data-vg-bg="1" opacity=".0">
      <circle r="${R * .8}" fill="none" stroke="#7FE8C9" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="18 15.33"/>
    </g>
    ${bolts}
    <circle data-vg-bg="1" r="${R * .72}" fill="url(#v2Bezel)"/>
    <circle data-key="máy HAD" r="${R * .64}" fill="url(#v2Face)"/>
    <circle data-vg-bg="1" id="faceTint" r="${R * .64}" fill="#7FE8C9" opacity="0"/>
    ${face}
    <path id="rewind" data-vg-bg="1" d="M0 ${-R * .42} A${R * .42} ${R * .42} 0 1 0 ${R * .36} ${-R * .22}" fill="none" stroke="#1F9C84" stroke-width="10" stroke-linecap="round" opacity="0"/>
    <path id="rewindHead" data-vg-bg="1" d="M${R * .36} ${-R * .22} l-28 -4 l10 26z" fill="#1F9C84" opacity="0"/>
    <g id="mH"><rect x="-7" y="${-R * .34}" width="14" height="${R * .4}" rx="7" fill="#1A1550"/></g>
    <g id="mM"><rect x="-5" y="${-R * .52}" width="10" height="${R * .58}" rx="5" fill="#1A1550"/></g>
    <circle r="12" fill="#E8434F"/>
    <ellipse data-vg-bg="1" cx="${-R * .2}" cy="${-R * .42}" rx="${R * .36}" ry="${R * .13}" fill="#fff" opacity=".5" transform="rotate(-14 ${-R * .2} ${-R * .42})"/>
    <ellipse data-vg-bg="1" cx="${-R * .3}" cy="${-R * .78}" rx="${R * .4}" ry="${R * .09}" fill="#fff" opacity=".22" transform="rotate(-20 ${-R * .3} ${-R * .78})"/>
    <g id="plate" transform="translate(0 ${-R - 42})">
      <rect data-vg-bg="1" x="-96" y="-38" width="192" height="76" rx="22" fill="url(#v2Plate)" stroke="#5B4FD8" stroke-width="5"/>
      <rect data-vg-bg="1" x="-80" y="-30" width="160" height="12" rx="6" fill="#fff" opacity=".14"/>
      <text id="plateT" y="17" font-size="50" font-weight="900" text-anchor="middle" fill="#7FE8C9" letter-spacing="1">HAD</text>
    </g>
    <circle data-vg-bg="1" id="shock" r="${R}" fill="none" stroke="#9DFFE0" stroke-width="10" opacity="0"/>
  </g>`;
};

/** glass tube along a path: wide faint body + inner + highlight streak */
const tube = (id, d) => `<g data-vg-bg="1"><path d="${d}" fill="none" stroke="#9C92FF" stroke-opacity=".16" stroke-width="190" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#0E0A3A" stroke-opacity=".28" stroke-width="160" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="7" stroke-linecap="round" transform="translate(-40 -52)"/>
    <path id="${id}" d="${d}" fill="none" stroke="none"/></g>`;

// ---------------------------------------------------------------- v2 form-1 · the HAD machine
KIT.scene('v2-form-1', K => {
  const { at, prog, eOut, eIn, eIO, lerp, clamp, tf, op, set, $, spring } = K;
  const MX = 540, MY = 760, R = 250;
  const SLAB = 1250;                       // top of the ledge Mai and the results stand on
  const OUT = [[436, SLAB - 86], [656, SLAB - 86]];
  K.world(`${DEFS2}${bgV2(K)}
    ${tube('inPath', 'M1080 170 C 900 230, 860 470, 790 660')}
    <g data-vg-bg="1"><rect x="${MX - 100}" y="${MY + R - 30}" width="200" height="${SLAB - MY - R + 40}" rx="40" fill="#9C92FF" fill-opacity=".14"/>
      <rect x="${MX - 72}" y="${MY + R}" width="12" height="${SLAB - MY - R - 20}" rx="6" fill="#fff" opacity=".16"/></g>
    ${orb('oA', 74, 'v2OrbY', 'v2GlowY', '#C77A16', 'leave', 40, '#5A3300')}
    ${orb('oB', 74, 'v2OrbY', 'v2GlowY', '#C77A16', 'work', 40, '#5A3300')}
    <ellipse data-vg-bg="1" id="shA" cx="${OUT[0][0]}" cy="${SLAB - 4}" rx="66" ry="12" fill="#07051F" opacity="0" filter="url(#v2b4)"/>
    <ellipse data-vg-bg="1" id="shB" cx="${OUT[1][0]}" cy="${SLAB - 4}" rx="66" ry="12" fill="#07051F" opacity="0" filter="url(#v2b4)"/>
    ${orb('rA', 86, 'v2OrbM', 'v2GlowM', '#178270', 'left', 46, '#063A31', 'V3')}
    ${orb('rB', 86, 'v2OrbM', 'v2GlowM', '#178270', 'worked', 38, '#063A31', 'V-ed')}
    ${machine(MX, MY, R)}
    <!-- ground: Mai (the subject) and the results stand on it; it runs past the frame like the reference's nest/floor -->
    ${groundV2(SLAB, K)}
    <circle data-vg-bg="1" id="maiGlow" cx="234" cy="${SLAB - 150}" r="210" fill="url(#v2GlowL)" opacity="0"/>
    <g data-key="sticker Mai">${K.sticker('mai', 'mai-thuoc.png', 300, true)}</g>
    ${K.label('lS', 'chủ ngữ', 234, SLAB - 296, 234, SLAB - 340, { anchor: 'middle', size: 38, col: '#D9CCFF' })}
    ${fgV2()}`);
  document.querySelectorAll('[data-vg-bg] *').forEach(e => e.setAttribute('data-vg-bg', '1'));
  // Mai's sticker shadow tone: indigo, not green
  document.querySelectorAll('#mai image').forEach(im => im.setAttribute('filter', 'url(#v2maiTone)'));
  const st = document.createElement('style');
  st.textContent = `.khead .l { color: #C9BBFF; } .khead { text-shadow: 0 .4rem 0 rgba(8,5,40,.45), 0 1rem 3rem rgba(8,5,40,.6); }
    #kcap { text-shadow: 0 .2rem .2rem rgba(8,5,40,.8), 0 0 1.8rem rgba(8,5,40,.8), 0 0 .4rem rgba(8,5,40,.9); }`;
  document.head.appendChild(st);

  const T = {
    ct: at('công thức chung'), cn: at('chủ ngữ'), had: at('hét'), dt: at('động từ'),
    pt: at('phân từ'), v3: at('vê ba'), ved: at('vê e đê'),
  };
  window.__T = T;
  // timeline of the two verbs through the machine
  const A = { sp: T.dt - .1, u: [.26, .68], go: T.pt - .15, in1: T.pt + .45, out0: T.v3 - .55 };
  const B = { sp: T.dt + .25, u: [.16, .45], go: T.pt + .2 };
  B.in1 = Math.max(T.v3 - .1, A.in1 + .5); B.out0 = Math.max(T.ved - .5, B.in1 + .15);
  A.land = A.out0 + .6; B.land = B.out0 + .6;
  const camera = K.camera({ x: 540, y: 960, s: 1.0 }, [
    { t: .2, d: Math.max(3, T.dt - .2), x: 540, y: 935, s: 1.035, e: K.eSine },
    { t: T.dt, d: 2.2, x: 546, y: 925, s: 1.045, e: K.eSine },
    { t: T.v3 - .4, d: 2.4, x: 524, y: 945, s: 1.02, e: K.eSine },
  ]);
  const headlines = [
    K.headline('h1', 'công thức chung', [[['Công thức chung', 3, 's']], [['', 1], ['S', 2, 'l'], ['+', 1], ['had', 1, 'm'], ['+', 1], ['', 10], ['V3', 2, 'm']]], { size: 106, y: 186 }),
  ];
  let inPath, inLen;
  const ready = () => { inPath = $('inPath'); inLen = inPath.getTotalLength(); };
  const along = u => { const p = inPath.getPointAtLength(clamp(u) * inLen); return [p.x, p.y]; };

  const verbIn = (id, t, s, bTail) => {
    if (!inPath) return;
    // spawn and slide to a waiting spot; B first moves up to A's spot, then both get sucked in
    let u = lerp(s.u[0], s.u[1], clamp(spring(t, s.sp, 9), 0, 1.04));
    if (bTail) u = lerp(u, .68, eIO(prog(t, s.go, .5)));
    const g = eIn(prog(t, bTail ? s.in1 - .45 : s.go, bTail ? .45 : s.in1 - s.go));
    u = lerp(u, 1.1, g);
    const [x, y] = along(u);
    tf(id, x, y + Math.sin(t * 4 + (bTail ? 1.3 : 0)) * 4 * (1 - g), (1 - .3 * prog(g, .8, .2)) * (.8 + .2 * clamp(spring(t, s.sp, 12))));
    op(id, prog(t, s.sp, .2) * (1 - prog(g, .9, .1)));
  };
  const verbOut = (id, t, s, [x1, y1]) => {
    // drop straight down behind the machine, then out of the column on a diagonal to its own spot (never through the other)
    const k = prog(t, s.out0, s.land - s.out0), k1 = eIn(clamp(k / .45)), k2 = eOut(clamp((k - .45) / .55));
    const yMid = MY + R + 10;
    let x = MX, y = lerp(MY + R * .5, yMid, k1);
    if (k > .45) { x = lerp(MX, x1, k2); y = lerp(yMid, y1, k2); }
    const sq = K.bounce(t, s.land, 8, 26) * .06;            // tiny squash on landing
    set(id, 'transform', `translate(${x.toFixed(1)} ${(y + Math.sin(t * 2.2 + x) * 2 * prog(t, s.land + .3, .5)).toFixed(1)}) scale(${(1 + sq).toFixed(3)} ${(1 - sq).toFixed(3)})`);
    op(id, prog(t, s.out0 + .1, .2));
  };


  const seek = (t, cam) => {
    // ambient: rings + ticks drift (world never freezes)
    document.querySelectorAll('.v2ring').forEach(c => c.setAttribute('transform', `rotate(${(t * +c.dataset.sp).toFixed(2)} 540 760)`));
    const power = eOut(prog(t, T.had - .05, .5));
    const busyA = prog(t, A.in1 - .15, .2) * (1 - prog(t, A.out0 + .2, .3));
    const busyB = prog(t, B.in1 - .15, .2) * (1 - prog(t, B.out0 + .2, .3));
    const busy = Math.max(busyA, busyB);
    set('machTicks', 'transform', `rotate(${(-t * (3 + 10 * power)).toFixed(2)})`);
    set('machArcs', 'transform', `rotate(${(-t * 50 * power - 400 * (prog(t, A.in1, 1.2) + prog(t, B.in1, 1.2))).toFixed(2)})`);
    op('machArcs', power * (.75 + .25 * Math.sin(t * 4)));
    op('machGlow', .15 + .3 * power + .35 * busy);
    // clock hands: slow forward drift, then REWIND (anticlockwise) while a verb is inside
    const rew = 720 * (eIO(prog(t, A.in1 - .2, A.out0 - A.in1 + .4)) + eIO(prog(t, B.in1 - .2, B.out0 - B.in1 + .4)));
    const m = t * 12 - rew;
    set('mM', 'transform', `rotate(${(m + 40).toFixed(2)})`);
    set('mH', 'transform', `rotate(${((m + 40) / 12 + 250).toFixed(2)})`);
    op('rewind', busy * .9); op('rewindHead', busy * .9);
    op('faceTint', busy * .18);
    op('plateT', .55 + .45 * power);
    const pb = Math.abs(K.bounce(t, T.had, 6, 16)) * .1;
    tf('plate', 0, -R - 42, 1 + pb);
    // shock ring when a V3 comes out
    const sh = Math.max(prog(t, A.out0, .6) * (t < A.out0 + .6 ? 1 : 0), prog(t, B.out0, .6) * (t < B.out0 + .6 ? 1 : 0));
    set('shock', 'r', (R * (1 + .35 * sh)).toFixed(1)); op('shock', sh > 0 ? (1 - sh) * .8 : 0);
    // verbs
    verbIn('oA', t, A, false); verbIn('oB', t, B, true);
    verbOut('rA', t, A, OUT[0]); verbOut('rB', t, B, OUT[1]);
    op('shA', .5 * prog(t, A.land - .15, .2)); op('shB', .5 * prog(t, B.land - .15, .2));
    op('rA-tag', prog(t, A.land + .05, .3)); op('rB-tag', prog(t, B.land + .05, .3));
    // Mai = the subject
    KIT.springIn('mai', t, .05, 234, SLAB + 4);
    K.showLabel('lS', t, T.cn);
    op('maiGlow', .65 * eOut(prog(t, T.cn, .4)) * (1 - .35 * prog(t, T.cn + 1.2, .8)));
  };
  return { seek, camera, headlines, ready };
});
})();
