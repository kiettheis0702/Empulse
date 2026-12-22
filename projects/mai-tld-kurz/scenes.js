/* Mai Tiếng Anh · Video 5 — the 14 scenes. Each KIT.scene(id, camera, build) returns seek(t).
 * Anchors use Vietnamese words of the narration (K.at), so they survive a change of the phonetic spelling of WILL. */
(function () {
'use strict';
const K0 = window.KIT, C = K0.C;
const { clamp, lerp, prog, eOut, eIn, eIO, pop, bounce, rnd, reseed, $, set, tf, op } = K0;
const AX = 450;
const wOf = id => { const g = $(id); if (g && g.dataset.w && !g.classList.length) return +g.dataset.w; const t = g && (g.classList.contains('tag') || g.classList.contains('card') || g.classList.contains('bub') ? g : g.querySelector('.tag,.card,.bub')); return t ? +(t.dataset.w || 160) : 160; };
/** x centres for a row of wrapped tags, centred on cx */
const rowX = (ids, cx = AX, gap = 18) => { const ws = ids.map(wOf), tot = ws.reduce((a, b) => a + b, 0) + gap * (ids.length - 1); let x = cx - tot / 2; return ws.map(w => { const c = x + w / 2; x += w + gap; return c; }); };
const wig = (t, ph = 0, a = 1) => Math.sin(t * 1.9 + ph) * 2.5 * a;
const bob = (t, ph = 0, a = 8) => Math.sin(t * 2.3 + ph) * a;
const qWiggle = (id, t, t0) => { const q = $(id) && $(id).querySelector('.q'); if (q) set(q, 'transform', `${q.dataset.b || ''} rotate(${(Math.sin(t * 7) * 12 * prog(t, t0, .2)).toFixed(1)})`); };
/** multi-layer scenes (hook): one absolutely positioned div + svg per shot, each with its own CSS camera */
function layers(K, n) {
  K.root.innerHTML = Array.from({ length: n }, (_, i) => `<div class="kl" id="L${i}" style="position:absolute;inset:0;will-change:transform,filter,opacity"><svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="${K0.NS}"></svg></div>`).join('');
  return Array.from({ length: n }, (_, i) => $('L' + i));
}
function cam(el, vis, { x = 0, y = 0, s = 1, blur = 0, o = 1, ox = 450, oy = 900 } = {}) {
  vis = vis && o > .003;
  el.style.display = vis ? '' : 'none';
  if (!vis) return false;
  el.style.transformOrigin = `${ox}px ${oy}px`;
  el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
  el.style.filter = blur > .3 ? `blur(${blur.toFixed(1)}px)` : 'none';
  el.style.opacity = o.toFixed(3);
  return true;
}

// ---------------------------------------------------------------- shared props
function doorSVG(id, cx, frameA, frameB, leafCol, inner) {
  const w = 190, h = 330, x0 = cx - w / 2, y0 = 1010 - h;
  return `<g id="${id}">
    <ellipse cx="${cx}" cy="1014" rx="150" ry="20" fill="#06231F" opacity=".55" filter="url(#softS)"/>
    <defs><linearGradient id="${id}F" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${frameA}"/><stop offset="1" stop-color="${frameB}"/></linearGradient></defs>
    <path d="M${x0 - 26} 1012 V${y0 + 40} Q${x0 - 26} ${y0 - 26} ${cx} ${y0 - 30} Q${x0 + w + 26} ${y0 - 26} ${x0 + w + 26} ${y0 + 40} V1012 Z" fill="url(#${id}F)"/>
    <path d="M${x0 - 26} 1012 V${y0 + 40} Q${x0 - 26} ${y0 - 26} ${cx} ${y0 - 30} L${cx} ${y0 - 14} Q${x0 - 10} ${y0 - 10} ${x0 - 10} ${y0 + 40} V1012 Z" fill="#fff" opacity=".16"/>
    <path d="M${x0} 1010 V${y0 + 34} Q${x0} ${y0} ${cx} ${y0 - 4} Q${x0 + w} ${y0} ${x0 + w} ${y0 + 34} V1010 Z" fill="${inner}"/>
    <path id="${id}Leaf" fill="${leafCol}"/>
  </g>`;
}
function padlockSVG(id) {
  return `<g id="${id}"><circle r="110" fill="#FF3D6E" opacity=".35" filter="url(#blur30)"/>
    <path d="M-34 -30 V-62 A34 34 0 0 1 34 -62 V-30" fill="none" stroke="#D5DEEA" stroke-width="16"/>
    <rect x="-58" y="-36" width="116" height="94" rx="20" fill="url(#gGold)"/><rect x="-50" y="-30" width="100" height="22" rx="10" fill="#fff" opacity=".3"/>
    <circle cy="6" r="12" fill="#5A3500"/><rect x="-5" y="8" width="10" height="26" rx="4" fill="#5A3500"/></g>`;
}
/** the WILL gate (structure metaphor) centred at x=450, floor at y=floor */
function gateSVG(id, floor = 1214, label = 'WILL') {
  const f = floor, top = f - 468;
  return `<g id="${id}">
    <circle cx="450" cy="${f - 214}" r="420" fill="#2EE6D6" opacity=".16" filter="url(#blur30)"/>
    <ellipse cx="450" cy="${f}" rx="300" ry="40" fill="#2EE6D6" opacity=".18"/><ellipse cx="450" cy="${f}" rx="210" ry="24" fill="#0A2E2A"/>
    <defs><linearGradient id="${id}A" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A08BFF"/><stop offset="1" stop-color="#4B34B8"/></linearGradient>
      <linearGradient id="${id}Fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D6FFFA"/><stop offset=".45" stop-color="#58EFDD"/><stop offset="1" stop-color="#0E9E95"/></linearGradient>
      <clipPath id="${id}In"><path d="M342 ${f - 14} V${top + 154} Q342 ${top + 54} 450 ${top + 50} Q558 ${top + 54} 558 ${top + 154} V${f - 14} Z"/></clipPath></defs>
    <path d="M300 ${f} V${top + 154} Q300 ${top + 6} 450 ${top} Q600 ${top + 6} 600 ${top + 154} V${f} H558 V${top + 154} Q558 ${top + 54} 450 ${top + 50} Q342 ${top + 54} 342 ${top + 154} V${f} Z" fill="url(#${id}A)"/>
    <path d="M300 ${f} V${top + 154} Q300 ${top + 6} 450 ${top} L450 ${top + 22} Q318 ${top + 30} 318 ${top + 154} V${f} Z" fill="#fff" opacity=".18"/>
    <g clip-path="url(#${id}In)"><rect id="${id}Field" x="342" y="${top + 44}" width="216" height="${f - top - 44}" fill="url(#${id}Fd)" opacity=".9"/>
      ${Array.from({ length: 9 }, (_, i) => `<rect class="${id}line" data-i="${i}" x="342" width="216" height="6" rx="3" fill="#fff" opacity=".45"/>`).join('')}</g>
    <g transform="translate(450 ${top - 6})">${K0.tag(id + 'T', label, 56, C.cyan, C.deep)}</g>
  </g>`;
}
function gateTick(id, t, floor = 1214) {
  document.querySelectorAll('.' + id + 'line').forEach(l => { const i = +l.dataset.i, k = ((t * .45 + i / 9) % 1); set(l, 'y', (floor - 9 - k * 420).toFixed(1)); op(l, Math.sin(k * Math.PI) * .5); });
}
/** the test paper (hook + recap). sentences are measured in afterLayout */
const SENT = [
  { id: 'q1', pre: '1. She will ', bad: 'visits', good: 'visit', post: ' her grandma.' },
  { id: 'q2', pre: '2. I will ', bad: 'answered', good: 'answer', post: ' the phone.' },
  { id: 'q3', pre: '3. We will ', bad: 'helping', good: 'help', post: ' you.' },
];
function paperSVG(pfx) {
  reseed(77);
  const grain = Array.from({ length: 26 }, (_, i) => { const y = -200 + i * 90 + rnd() * 40; return `<path d="M-200 ${y.toFixed(0)} Q300 ${(y + 30 - rnd() * 60).toFixed(0)} 700 ${(y + 10).toFixed(0)} T1400 ${(y - 10).toFixed(0)}" stroke="#B4561C" stroke-width="${(2 + rnd() * 4).toFixed(1)}" fill="none" opacity="${(.12 + rnd() * .15).toFixed(2)}"/>`; }).join('');
  return `
  <defs>
    <linearGradient id="${pfx}wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7B54E"/><stop offset=".55" stop-color="#E58E33"/><stop offset="1" stop-color="#B85A20"/></linearGradient>
    <radialGradient id="${pfx}lamp" cx=".2" cy=".08" r=".7"><stop offset="0" stop-color="#FFF8D8" stop-opacity=".75"/><stop offset="1" stop-color="#FFF8D8" stop-opacity="0"/></radialGradient>
    <radialGradient id="${pfx}vig" cx=".45" cy=".42" r=".78"><stop offset=".55" stop-color="#4A1A08" stop-opacity="0"/><stop offset="1" stop-color="#3A1206" stop-opacity=".7"/></radialGradient>
    <linearGradient id="${pfx}pen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE15A"/><stop offset=".5" stop-color="#FFC21F"/><stop offset="1" stop-color="#E09A00"/></linearGradient>
  </defs>
  <rect x="-300" y="-300" width="1680" height="2520" fill="url(#${pfx}wood)"/><g>${grain}</g>
  <g id="${pfx}paper" transform="translate(450 770) rotate(-6)">
    <rect x="-322" y="-404" width="644" height="830" rx="10" fill="#6E2E0E" opacity=".45" filter="url(#blur14)" transform="translate(22 30)"/>
    <rect x="-322" y="-430" width="644" height="830" rx="10" fill="url(#gPaper)"/>
    ${Array.from({ length: 10 }, (_, i) => `<line x1="-290" x2="290" y1="${-245 + i * 72}" y2="${-245 + i * 72}" stroke="#BFD8F2" stroke-width="3"/>`).join('')}
    <line x1="-235" x2="-235" y1="-430" y2="400" stroke="#FFB3B3" stroke-width="3"/>
    <text x="-215" y="-345" font-size="40" font-weight="800" fill="#2B2350">BÀI KIỂM TRA</text>
    <text x="-215" y="-298" font-size="25" font-weight="600" fill="#6C6A86">Thì Tương lai đơn · 15 phút</text>
    ${SENT.map((s, i) => `<text id="${pfx}${s.id}" x="-215" y="${-150 + i * 144}" font-family="Hand" font-size="46" fill="#1E3A8A">${s.pre}<tspan>${s.bad}</tspan>${s.post}</text>`).join('')}
    ${SENT.map(s => `<path id="${pfx}${s.id}c" fill="none" stroke="#E8204F" stroke-width="6" stroke-linecap="round"/>
      <g id="${pfx}${s.id}x"><path d="M-17 -17 L17 17 M17 -17 L-17 17" stroke="#E8204F" stroke-width="8" stroke-linecap="round"/></g>
      <path id="${pfx}${s.id}s" stroke="#1F9D55" stroke-width="7" stroke-linecap="round" fill="none"/>
      <text id="${pfx}${s.id}g" font-family="Hand" font-size="46" fill="#1F9D55" text-anchor="middle">${s.good}</text>
      <g id="${pfx}${s.id}k"><path d="M-18 0 L-5 13 L20 -16" stroke="#1F9D55" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`).join('')}
    <g id="${pfx}score" transform="translate(205 -340)">
      <path id="${pfx}ring" d="M-70 10 C -70 -50, 70 -55, 72 0 C 74 50, -60 60, -72 12" fill="none" stroke="#E8204F" stroke-width="6" stroke-linecap="round"/>
      <text id="${pfx}scoreT" x="0" y="22" font-family="Hand" font-size="70" text-anchor="middle" fill="#E8204F">0/3</text>
    </g>
    <g id="${pfx}score2" transform="translate(205 -340)">
      <path d="M-70 10 C -70 -50, 70 -55, 72 0 C 74 50, -60 60, -72 12" fill="none" stroke="#1F9D55" stroke-width="7" stroke-linecap="round"/>
      <text x="0" y="22" font-family="Hand" font-size="74" text-anchor="middle" fill="#1F9D55">3/3</text>
    </g>
  </g>
  <rect x="-300" y="-300" width="1680" height="2520" fill="url(#${pfx}lamp)"/>
  <g id="${pfx}hand" transform="translate(790 1290) rotate(-28)">
    <g><rect x="-16" y="-330" width="32" height="300" rx="6" fill="url(#${pfx}pen)"/><rect x="-16" y="-48" width="32" height="34" fill="#C9D2E0"/>
      <rect x="-16" y="-16" width="32" height="40" rx="8" fill="#FF7DAE"/><path d="M-16 -330 L0 -392 L16 -330 Z" fill="#F6D2A5"/><path id="${pfx}nib" d="M-6 -368 L0 -392 L6 -368 Z" fill="#3A3A4A"/></g>
    <path d="M-70 -150 C -110 -120, -110 -40, -80 10 L -60 260 L 120 260 L 110 0 C 120 -60, 70 -130, 20 -150 C -10 -160, -40 -165, -70 -150 Z" fill="#F2B48C"/>
    <path d="M40 -140 C 90 -110, 120 -60, 110 0 L 120 260 L 70 260 L 70 0 C 80 -60, 70 -110, 40 -140 Z" fill="#D98C64" opacity=".6"/>
    <path d="M-74 -142 C -40 -200, 20 -200, 34 -168 C 20 -150, -20 -140, -50 -120 Z" fill="#F7C6A2"/>
    <path d="M-60 260 L -70 120 L 130 120 L 120 260 Z" fill="#6A4BE0"/>
  </g>
  <rect x="-300" y="-300" width="1680" height="2520" fill="url(#${pfx}vig)"/>`;
}
function paperMeasure(pfx) {
  SENT.forEach(q => {
    const el = $(pfx + q.id), w = el.getComputedTextLength();
    if (w > 500) set(el, 'font-size', (46 * 500 / w).toFixed(1));
    const n0 = q.pre.length, n1 = n0 + q.bad.length - 1;
    q[pfx] = { a: el.getExtentOfChar(n0), b: el.getExtentOfChar(n1), fs: el.getAttribute('font-size') };
  });
}
function paperMark(pfx, q, t, t0) {
  const { a, b } = q[pfx];
  const cx = (a.x + b.x + b.width) / 2, cy = a.y + a.height * .52, rx = (b.x + b.width - a.x) / 2 + 16, ry = a.height * .55;
  const ring = $(pfx + q.id + 'c');
  set(ring, 'd', `M${cx - rx} ${cy} A${rx} ${ry} 0 1 1 ${cx - rx + 2} ${cy + 8}`);
  const L = 2 * Math.PI * rx; set(ring, 'stroke-dasharray', L.toFixed(0)); set(ring, 'stroke-dashoffset', (L * (1 - eOut(prog(t, t0, .3)))).toFixed(0));
  tf(pfx + q.id + 'x', -262, a.y + a.height * .5, pop(t, t0 + .18, .3, 2.4), -10);
  return { cx, cy, rx, a, b };
}
/** perspective road to the future (use-1, signs-*) */
function roadSVG(pfx, opt = {}) {
  reseed(31);
  const hz = opt.horizon || 760;
  return `
  <defs>
    <linearGradient id="${pfx}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B2B3C"/><stop offset=".55" stop-color="#1D6D73"/><stop offset=".85" stop-color="#FFB86B"/><stop offset="1" stop-color="#FFE6A0"/></linearGradient>
    <linearGradient id="${pfx}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D7A62"/><stop offset="1" stop-color="#0A3B34"/></linearGradient>
    <linearGradient id="${pfx}rd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4B5E8C"/><stop offset="1" stop-color="#2B3555"/></linearGradient>
  </defs>
  <rect width="1080" height="${hz + 2}" fill="url(#${pfx}sky)"/>
  <g>${K0.stars(40, hz * .55)}</g>
  <circle cx="450" cy="${hz}" r="190" fill="#FFF3C4" opacity=".9" filter="url(#blur30)"/>
  <circle cx="450" cy="${hz}" r="92" fill="#FFF7D6"/>
  <g class="rays" data-cx="450" data-cy="${hz}" transform="translate(450 ${hz})">${K0.rays(20, 1400, '#FFF3C4', .07)}</g>
  <path d="M-40 ${hz} Q160 ${hz - 70} 330 ${hz - 20} Q450 ${hz + 4} 560 ${hz - 36} Q760 ${hz - 110} 1120 ${hz - 10} V${hz + 2} H-40 Z" fill="#2B8C78"/>
  <rect y="${hz}" width="1080" height="${1920 - hz}" fill="url(#${pfx}gr)"/>
  <path d="M432 ${hz} L468 ${hz} L760 1920 L140 1920 Z" fill="url(#${pfx}rd)"/>
  <path d="M432 ${hz} L440 ${hz} L170 1920 L140 1920 Z M460 ${hz} L468 ${hz} L760 1920 L730 1920 Z" fill="#FFE9A8" opacity=".6"/>
  <g id="${pfx}dash"></g>`;
}
function roadDashes(pfx, t, speed = .5, hz = 760) {
  const g = $(pfx + 'dash');
  if (!g.childNodes.length) for (let i = 0; i < 9; i++) g.appendChild(document.createElementNS(K0.NS, 'path'));
  [...g.childNodes].forEach((p, i) => {
    const z = ((i / 9 + t * speed) % 1), k = z * z;           // 0 = horizon, 1 = bottom
    const y0 = hz + k * (1920 - hz), y1 = hz + Math.min(1, (z + .05) * (z + .05)) * (1920 - hz), w0 = 3 + 22 * k;
    set(p, 'd', `M${450 - w0 / 2} ${y0.toFixed(1)} L${450 + w0 / 2} ${y0.toFixed(1)} L${450 + w0 / 2 * 1.2} ${y1.toFixed(1)} L${450 - w0 / 2 * 1.2} ${y1.toFixed(1)} Z`);
    set(p, 'fill', '#FFF7D6'); op(p, .85 * Math.min(1, z * 4));
  });
}
function signSVG(id, en, vi, col = '#1F8F5F') {
  return `<g id="${id}"><rect x="-10" y="0" width="20" height="260" fill="#5A6680"/><rect x="-10" y="0" width="7" height="260" fill="#fff" opacity=".15"/>
    <g transform="translate(0 -40)">
      <rect x="-190" y="-80" width="380" height="170" rx="18" fill="#000" opacity=".25" filter="url(#softS)" transform="translate(0 10)"/>
      <rect class="sb" x="-190" y="-80" width="380" height="170" rx="18" fill="${col}" stroke="#fff" stroke-width="7"/>
      <text class="se" x="0" y="-2" font-size="58" font-weight="900" text-anchor="middle" fill="#fff">${en}</text>
      <text class="sv" x="0" y="54" font-size="36" font-weight="700" text-anchor="middle" fill="#FFF3B0">${vi}</text></g></g>`;
}
function fitSign(id) {
  const g = $(id); const en = g.querySelector('.se'), vi = g.querySelector('.sv');
  const w = Math.max(en.getComputedTextLength(), vi.getComputedTextLength()) + 70, W = Math.max(300, w);
  g.querySelectorAll('rect').forEach(r => { if (+r.getAttribute('width') === 380) { set(r, 'x', -W / 2); set(r, 'width', W); } });
}

// ================================================================ 1. HOOK
// Sheet 2026-12-20: "Làm sao để ghi nhớ nhanh công thức và cách sử dụng…? Những dấu hiệu nào… trong bài tập?
// Cùng chị Mai dành 2 phút hệ thống lại toàn bộ kiến thức trọng tâm…" → A question card · C test paper · D title card.
K0.scene('hook', { enter: 'cut', exit: 'left', drift: 0 }, K => {
  const L = layers(K, 3), at = K.at;
  const tCT = at('công thức'), tCD = at('cách sử dụng'), tB = at('những dấu hiệu'), tNB = at('nhận biết'), tCX = at('chính xác'),
    tBT = at('trong bài tập'), tD = at('cùng chị mai'), t2 = at('hai phút'), tHT = at('hệ thống'), tKT = at('kiến thức'), tTT = at('trọng tâm');
  reseed(21);
  L[0].firstChild.innerHTML = `
    ${K.sunburst('h1bg', 450, 1000, [[0, '#FFF4B0'], [.16, '#8FF2CF'], [.46, '#1F9A7E'], [1, '#0A3B34']], 22)}
    <g>${K.sparkles(16, [140, 640, 780, 1380])}</g>
    <g id="h1mai">${K.sticker('h1m', 'mai-kinh.png', 520)}</g>
    <g id="h1t1">${K.tag('h1v1', 'S + will + V', 40, C.cyan, C.deep, { q: 1 })}</g>
    <g id="h1t2">${K.tag('h1v2', 'won’t', 42, C.pink, '#fff', { q: 1 })}</g>
    <g id="h1t3">${K.tag('h1v3', 'Will + S + V', 40, C.yel, C.deep, { q: 1 })}</g>
    <g id="h1t4">${K.tag('h1v4', 'sẽ…', 42, C.pur, '#fff', { q: 1 })}</g>
    <g id="h1title">
      ${K.ktitle('h1a', 'Ghi nhớ nhanh', AX, 292, 64, '#FFFFFF', C.deep, 640)}
      <g id="h1lb">${K.ktitle('h1b', 'CÔNG THỨC', AX, 420, 128, 'url(#gY)', C.deep, 560, { ls: 1 })}</g>
      ${K.ktitle('h1c', 'và', AX, 492, 52, '#FFFFFF', C.deep, 640)}
      <g id="h1lc">${K.ktitle('h1d', 'CÁCH DÙNG?', AX, 610, 120, 'url(#gC)', C.deep, 560, { ls: 1 })}</g>
    </g>`;
  const TAGS = [['h1t1', 250, 748, -8, 0, tCT + .15], ['h1t2', 700, 760, 7, 1.1, tCT + .4], ['h1t3', 215, 1222, 6, 2.2, tCD + .1], ['h1t4', 712, 1060, -6, 3.0, tCD + .35]];
  L[1].firstChild.innerHTML = paperSVG('h3') + `
    <g id="h3lens"><circle r="118" fill="#BFF7FF" opacity=".22"/><circle r="118" fill="none" stroke="#2B2350" stroke-width="22"/><circle r="118" fill="none" stroke="#5B6478" stroke-width="10"/>
      <path d="M-60 -60 A86 86 0 0 1 20 -84" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/><rect x="74" y="74" width="44" height="150" rx="20" fill="#2B2350" transform="rotate(-45 96 96)"/></g>
    <g id="h3bub">${K.bubble('h3b', 'Dấu hiệu ở đâu ta?', 46)}</g>`;
  reseed(9);
  L[2].firstChild.innerHTML = `
    ${K.sunburst('h4bg', 620, 840, [[0, '#FFF1A0'], [.14, '#7EEBC4'], [.45, '#1D9078'], [1, '#093A33']], 26)}
    <g>${K.sparkles(18, [150, 620, 900, 1300])}</g>
    <g id="h4watch">
      <defs><linearGradient id="h4sw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9DFFF4"/><stop offset="1" stop-color="#14A898"/></linearGradient></defs>
      <circle r="150" fill="#FFFBE0" opacity=".45" filter="url(#blur30)"/>
      <rect x="-24" y="-150" width="48" height="40" rx="10" fill="#0B6B60"/><rect x="-40" y="-170" width="80" height="26" rx="12" fill="${C.pink}"/>
      <rect x="80" y="-112" width="34" height="26" rx="8" fill="#0B6B60" transform="rotate(42 97 -99)"/>
      <circle r="118" fill="url(#h4sw)"/><circle r="92" fill="#FFFDF6"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${(78 * Math.sin(a)).toFixed(1)}" y1="${(-78 * Math.cos(a)).toFixed(1)}" x2="${(88 * Math.sin(a)).toFixed(1)}" y2="${(-88 * Math.cos(a)).toFixed(1)}" stroke="${C.deep}" stroke-width="${i % 3 ? 4 : 8}" stroke-linecap="round"/>`; }).join('')}
      <path id="h4arc" fill="${C.yel}" opacity=".85"/><line id="h4hand" x1="0" y1="10" x2="0" y2="-74" stroke="${C.red}" stroke-width="7" stroke-linecap="round"/><circle r="10" fill="${C.red}"/>
    </g>
    ${['Công thức', 'Cách dùng', 'Dấu hiệu'].map((s, i) => `<g id="h4k${i}">${K.tag('h4kt' + i, s, 38, '#FFFFFF', C.deep, { r: 10, ok: 1 })}</g>`).join('')}
    <g id="h4mai">${K.sticker('h4m', 'mai-thuoc.png', 560)}</g>
    <g id="h4title" transform="translate(464 420) rotate(-7)">
      <g id="h4b1">${K.tag('h4t1', 'BÍ KÍP GHI NHỚ THÌ', 44, '#FFFFFF', C.deep, { r: 6 })}</g>
      <g id="h4b2">${K.tag('h4t2', 'TƯƠNG LAI', 100, C.yel, C.deep, { r: 6, w: 900, pad: 34 })}</g>
      <g id="h4b3">${K.tag('h4t3', 'ĐƠN', 120, C.yel, C.deep, { r: 6, w: 900, pad: 34 })}</g>
      <g id="h4b4">${K.tag('h4t4', '2 PHÚT', 62, C.pink, '#FFFFFF', { r: 6, w: 900, pad: 26 })}</g>
    </g>`;
  K.afterLayout = () => paperMeasure('h3');
  const kick = (t, t0) => t > t0 ? Math.exp(-(t - t0) * 5) * Math.sin((t - t0) * 20) : 0;
  return t => {
    const D = K.D;
    // shot A — the question: công thức & cách dùng (all of it readable at frame 0; each line kicks on its word)
    { const out = eIn(prog(t, tB - .5, .5));
      if (cam(L[0], t < tB + .05, { s: 1 + out * 1.6 + t * .012, blur: out * 22, o: 1 - prog(t, tB - .35, .35), oy: 470 })) {
        tf('h1mai', 450, 1340 + bob(t, 0, 9), 1, Math.sin(t * 1.7) * 1.6);
        TAGS.forEach(([id, x, y, r, ph, t0]) => { const hw = wOf(id) / 2, cx = y > 840 ? clamp(x, 128 + hw, 742 - hw) : clamp(x, 128 + hw, 922 - hw), p = pop(t, t0, .42, 2.2);
          tf(id, cx + Math.sin(t * 1.6 + ph) * 6, y + Math.sin(t * 2.1 + ph) * 12, p, r + Math.sin(t * 1.9 + ph) * 3 + (1 - p) * 12); qWiggle(id, t + ph, t0 + .4); });
        const br = 1 + Math.sin(t * 2) * .012; set('h1title', 'transform', `translate(450 460) scale(${br.toFixed(4)}) translate(-450 -460)`);
        const kb = 1 + .07 * kick(t, tCT), kc = 1 + .07 * kick(t, tCD);
        set('h1lb', 'transform', `translate(450 380) scale(${kb.toFixed(4)}) translate(-450 -380)`);
        set('h1lc', 'transform', `translate(450 570) scale(${kc.toFixed(4)}) translate(-450 -570)`);
      } }
    // shot C — the exercise: a magnifier hunts for the signs, then the typical mistakes are marked 0/3
    { const inn = eOut(prog(t, tB - .05, .45)), out = eIn(prog(t, tD - .4, .4));
      if (cam(L[1], t > tB - .07 && t < tD + .02, { s: lerp(1.25, 1, inn) + (t - tB) * .03 + out * 2.4, blur: (1 - inn) * 16 + out * 20, o: prog(t, tB - .07, .2) * (1 - prog(t, tD - .18, .18)), ox: 600, oy: 460 })) {
        const m0 = Math.max(tCX, tBT - 1.1), gap = Math.min(.32, Math.max(.18, (tBT + .2 - m0) / 3));
        SENT.forEach((q, i) => paperMark('h3', q, t, m0 + i * gap));
        const ts = Math.min(tBT + .3, tD - .75), sc = pop(t, ts, .35, 2.2); tf('h3score', 205, -340, sc, -8); op('h3score2', 0);
        ['q1', 'q2', 'q3'].forEach(q => { op('h3' + q + 'g', 0); op('h3' + q + 'k', 0); });
        set('h3ring', 'stroke-dasharray', 470); set('h3ring', 'stroke-dashoffset', (470 * (1 - eOut(prog(t, ts + .1, .35)))).toFixed(0));
        // lens: sweeps the three lines while "những dấu hiệu nào giúp em nhận biết", then leaves
        const k = prog(t, tB + .1, Math.max(.8, m0 - tB - .2)), seg = Math.min(2, Math.floor(k * 3)), f = eIO(k * 3 - seg);
        const P = [[300, 600], [640, 640], [330, 770], [650, 900]], a = P[seg], b = P[seg + 1], gone = eIn(prog(t, m0 - .15, .35));
        tf('h3lens', lerp(a[0], b[0], f) + gone * 520, lerp(a[1], b[1], f) - gone * 300, pop(t, tB + .05, .4) * .66, -10);
        const writing = t > m0 - .1 && t < m0 + 3 * gap + .2, jit = writing ? Math.sin(t * 26) * 5 : 0, back = eOut(prog(t, ts - .1, .5)) * 70;
        tf('h3hand', 790 + jit + back * .3, 1290 + Math.cos(t * 21) * 3 + back + (1 - eOut(prog(t, m0 - .5, .4))) * 260, 1, -28 + jit * .4);
        const pb = pop(t, tNB, .4) * (1 - prog(t, ts + .2, .25)); tf('h3bub', 420, 1150, pb, (1 - pb) * 6);
      } }
    // shot D — title card; "hệ thống lại toàn bộ kiến thức trọng tâm" ticks the three parts of the lesson
    { const inn = eOut(prog(t, tD - .05, .5));
      if (cam(L[2], t > tD - .07, { s: lerp(.82, 1, inn) + (t - tD) * .008, blur: (1 - inn) * 12, o: prog(t, tD - .07, .3), oy: 800 })) {
        const box = [['h4b1', -60, -170, tD + .15], ['h4b2', 0, -40, tD + .3], ['h4b3', -140, 110, tD + .5], ['h4b4', 175, 118, Math.max(tD + .6, t2)]];
        box.forEach(([id, x, y, t0], i) => { const p = pop(t, t0, .38, 2.2), w2 = Math.sin(t * 3 + i) * 1.2 + kick(t, tHT) * 3; tf(id, x, y + Math.sin(t * 2 + i) * 3, p, (1 - p) * 14 * (i % 2 ? 1 : -1) + w2); });
        const pw = pop(t, Math.max(tD + .6, t2), .45); tf('h4watch', 650, 820 + Math.sin(t * 2.3) * 6, pw * .9, Math.sin(t * 1.5) * 3);
        const sw = prog(t, t2 + .1, Math.max(1.2, D - t2 - .3)), ang = sw * 359.9 * Math.PI / 180;
        set('h4arc', 'd', sw > .002 ? `M0 0 L0 -88 A88 88 0 ${sw > .5 ? 1 : 0} 1 ${(88 * Math.sin(ang)).toFixed(1)} ${(-88 * Math.cos(ang)).toFixed(1)} Z` : ''); set('h4hand', 'transform', `rotate(${(sw * 360).toFixed(1)})`);
        [tHT, tKT, tTT].forEach((t0, i) => { const p = pop(t, t0, .4, 2.4); tf('h4k' + i, 624, 1010 + i * 86 + Math.sin(t * 2 + i) * 3, p, (1 - p) * 10 - 3); qWiggle('h4k' + i, t, t0 + .3); });
        const pm = eOut(prog(t, tD - .1, .5)); tf('h4mai', 290 - (1 - pm) * 520, 1265 + bob(t, 0, 7) * pm, .86, Math.sin(t * 1.8) * 1.5 - (1 - pm) * 12);
      } }
  };
});

// ================================================================ 2. FORM-1 — the WILL gate
K0.scene('form-1', { enter: 'left', exit: 'push', drift: -.004 }, K => {
  const at = K.at;
  const tGate = at('thì tương lai'), tS = at('chủ ngữ'), tW = at('cộng', 0) + .3, tP2 = at('cộng', 1), tV = at('động từ'), tNg = at('nguyên mẫu');
  const VERBS = [{ a: 'visits', drop: '-s', col: C.pink }, { a: 'visited', drop: '-ed', col: C.ora }, { a: 'visiting', drop: '-ing', col: C.pur }];
  const gap = Math.min(.75, Math.max(.45, (tS - tGate - .4) / 3));
  VERBS.forEach((v, i) => { v.t0 = tGate - .1 + i * gap; });
  reseed(5);
  K.svg(`
    ${K.vgrad('f1bg', [[0, '#082633'], [.5, '#0B3F3A'], [1, '#062520']])}
    <g>${K.stars(90)}</g>
    <defs><clipPath id="f1L"><rect x="-400" y="0" width="850" height="1920"/></clipPath><clipPath id="f1R"><rect x="450" y="0" width="900" height="1920"/></clipPath></defs>
    <g id="f1in" clip-path="url(#f1L)">${VERBS.map((v, i) => `<g id="f1vi${i}">${K.tag('f1vit' + i, v.a, 50, v.col, '#fff')}</g>`).join('')}</g>
    <g id="f1gate" transform="translate(0 60)">${gateSVG('g1')}</g>
    <g id="f1out" clip-path="url(#f1R)">${VERBS.map((v, i) => `<g id="f1vo${i}">${K.tag('f1vot' + i, 'visit', 50, C.yel, C.deep, { ok: 1 })}</g>`).join('')}</g>
    <g>${VERBS.map((v, i) => `<g id="f1vd${i}">${K.tag('f1vdt' + i, v.drop, 54, v.col, '#fff')}</g>`).join('')}</g>
    <g id="f1sec" transform="translate(450 230)">${K.tag('f1st', '1. CẤU TRÚC', 64, C.yel, C.deep, { r: 6, w: 900 })}</g>
    <g id="f1bS"><rect x="-65" y="-70" width="130" height="140" rx="26" fill="url(#gS)"/><rect x="-53" y="-61" width="106" height="32" rx="14" fill="#fff" opacity=".16"/><text y="36" font-size="100" font-weight="900" text-anchor="middle" fill="#fff">S</text></g>
    <g id="f1p1">${K.ktitle('f1p1t', '+', 0, 30, 96, '#fff', '#0A2E2A', 200)}</g>
    <g id="f1bW"><rect x="-100" y="-70" width="200" height="140" rx="26" fill="url(#gW)"/><rect x="-88" y="-61" width="176" height="32" rx="14" fill="#fff" opacity=".2"/><text y="27" font-size="70" font-weight="900" text-anchor="middle" fill="${C.deep}">WILL</text></g>
    <g id="f1p2">${K.ktitle('f1p2t', '+', 0, 30, 96, '#fff', '#0A2E2A', 200)}</g>
    <g id="f1bV"><rect x="-65" y="-70" width="130" height="140" rx="26" fill="url(#gV)"/><rect x="-53" y="-61" width="106" height="32" rx="14" fill="#fff" opacity=".25"/><text y="36" font-size="100" font-weight="900" text-anchor="middle" fill="${C.deep}">V</text></g>
    <text id="f1lS" x="190" y="545" font-size="34" font-weight="700" text-anchor="middle" fill="#CFC4FF">chủ ngữ</text>
    <text id="f1lV" x="710" y="545" font-size="34" font-weight="700" text-anchor="middle" fill="#FFE98A">nguyên mẫu</text>
    <g id="f1eS">${K.tag('f1es', 'She', 46, C.pur, '#fff')}</g>
    <g id="f1eW">${K.tag('f1ew', 'will', 46, C.cyan, C.deep)}</g>`);
  return t => {
    const ps = pop(t, .15, .45, 2.2); tf('f1sec', 450, 230, ps, (1 - ps) * -12 - 4);
    const gp = eOut(prog(t, Math.min(.5, tGate - .6), .6));
    set('f1gate', 'transform', `translate(0 60) translate(450 1214) scale(${(gp * 1.12 * (1 + Math.sin(t * 3) * .006)).toFixed(4)}) translate(-450 -1214)`);
    gateTick('g1', t);
    const flash = Math.max(...VERBS.map(v => Math.exp(-Math.pow((t - v.t0 - .8) * 9, 2))));
    op('g1Field', .82 + .1 * Math.sin(t * 6) + .18 * flash);
    VERBS.forEach((v, i) => {
      const tG = v.t0 + .8, xin = lerp(-200, 450, eIO(prog(t, v.t0, .8)));
      tf('f1vi' + i, xin, 1030 + Math.sin(t * 6 + i) * 4, 1, Math.sin(t * 6 + i) * 2); op('f1vi' + i, t < v.t0 ? 0 : 1 - prog(t, v.t0 + .72, .1));
      const xo = lerp(450, 700, eOut(prog(t, tG, .5)));
      if (i < 2) { const up = eIO(prog(t, tG + .45, .45)); tf('f1vo' + i, xo, 1030 - up * 90, 1, 0); op('f1vo' + i, (t >= tG ? 1 : 0) * (1 - up)); }
      else { const fly = eIO(prog(t, Math.max(tG + .5, tNg - .2), .6)); tf('f1vo' + i, lerp(xo, 710, fly), lerp(1030, 628, fly) - Math.sin(fly * Math.PI) * 160, lerp(1, .92, fly), Math.sin(fly * Math.PI) * -8); op('f1vo' + i, t >= tG ? 1 : 0); }
      const k = t - tG; if (k < 0) op('f1vd' + i, 0); else { tf('f1vd' + i, 560 + k * 110, 1010 + 300 * k * k - 150 * k, 1, k * 120 - 10); op('f1vd' + i, 1 - prog(k, .75, .3)); }
    });
    [['f1bS', 190, tS], ['f1p1', 300, tS + .45], ['f1bW', 450, tW], ['f1p2', 600, tP2], ['f1bV', 710, tV]].forEach(([id, x, t0]) => { const p = pop(t, t0, .42, 2); tf(id, x, 430 + Math.sin(t * 2 + x) * 3, p, (1 - p) * 10); });
    op('f1lS', prog(t, tS + .25, .3)); op('f1lV', prog(t, tNg, .3));
    tf('f1eS', 190, 628, pop(t, tS + .3, .4)); tf('f1eW', 450, 628, pop(t, tW + .25, .4));
  };
});

// ================================================================ 3. FORM-2 — khẳng định / phủ định
K0.scene('form-2', { enter: 'push', exit: 'up', drift: .005 }, K => {
  const at = K.at;
  const tA = at('khẳng định'), tS = at('ta có') + .3, tW = at('cộng', 0) + .2, tV = at('cộng', 1) + .2, tN = at('phủ định'), tNot = at('thêm'), tTao = at('tạo thành'), tTat = at('viết tắt');
  reseed(12);
  const chip = (id, txt, fill, ink, sz = 62) => `<g id="${id}">${K.tag(id + 't', txt, sz, fill, ink, { r: 14 })}</g>`;
  K.svg(`
    ${K.vgrad('f2bg', [[0, '#0B2E3A'], [.5, '#0E4740'], [1, '#07261F']])}
    <g>${K.stars(60)}</g>
    <circle cx="450" cy="470" r="330" fill="${C.cyan}" opacity=".12" filter="url(#blur30)"/>
    <circle id="f2pg" cx="450" cy="1000" r="330" fill="${C.pink}" opacity="0" filter="url(#blur30)"/>
    <g id="f2mai">${K.sticker('f2m', 'mai-kinh.png', 300)}</g>
    <g id="f2tA">${K.tag('f2ta', 'KHẲNG ĐỊNH', 54, C.cyan, C.deep, { ok: 1, r: 8 })}</g>
    ${chip('a1', 'She', C.pur, '#fff')}${chip('a2', 'will', C.cyan, C.deep)}${chip('a3', 'visit', C.yel, C.deep)}
    <text id="f2fa" x="450" y="560" font-size="38" font-weight="700" text-anchor="middle" fill="#BFF7EE">S + will + V nguyên mẫu</text>
    <rect id="f2div" x="160" y="650" width="580" height="4" rx="2" fill="#fff" opacity=".15"/>
    <g id="f2tN">${K.tag('f2tn', 'PHỦ ĐỊNH', 54, C.pink, '#fff', { no: 1, r: 8 })}</g>
    ${chip('b1', 'She', C.pur, '#fff', 50)}${chip('b2', 'will', C.cyan, C.deep, 50)}${chip('b3', 'not', C.pink, '#fff', 50)}${chip('b4', 'visit', C.yel, C.deep, 50)}${chip('b5', 'won’t', C.pink, '#fff', 50)}
    <g id="f2lock" transform="translate(0 0) scale(.42)">${padlockSVG('f2lk')}</g>
    <text id="f2fb" x="450" y="1120" font-size="38" font-weight="700" text-anchor="middle" fill="#FFC4DA">S + will not (won’t) + V</text>
    <g id="f2eq">${K.ktitle('f2eqt', 'will not = won’t', 450, 1240, 72, 'url(#gP)', '#3A0B22', 640)}</g>`);
  let XA, XB, XB2;
  K.afterLayout = () => { XA = rowX(['a1', 'a2', 'a3']); XB = rowX(['b1', 'b2', 'b3', 'b4'], AX, 12); XB2 = rowX(['b1', 'b5', 'b4'], AX, 12); };
  return t => {
    tf('f2mai', 842, 830 + bob(t, 0, 6), 1, Math.sin(t * 1.6) * 2 + (t > tN ? Math.sin((t - tN) * 14) * 5 * Math.exp(-(t - tN) * 3) : 0));
    const pa = pop(t, .15, .42); tf('f2tA', 450, 300, pa, (1 - pa) * -10 - 3);
    [['a1', Math.min(tS - .3, 1.2)], ['a2', tW], ['a3', tV]].forEach(([id, t0], i) => { const p = pop(t, t0, .4, 2.2); tf(id, XA[i], 440 + Math.sin(t * 2 + i) * 3, p, (1 - p) * 12); });
    op('f2fa', prog(t, tV + .4, .4));
    op('f2div', prog(t, tN - .3, .3) * .9);
    const pn = pop(t, tN, .42); tf('f2tN', 450, 740, pn, (1 - pn) * 10 + 3); op('f2pg', prog(t, tN, .6) * .14);
    // negative row: copy of the sentence slides down, NOT drops in, then will+not squeeze into won't
    const slide = eIO(prog(t, tN + .2, .6)), room = eIO(prog(t, tNot - .1, .4)), drop = prog(t, tNot + .1, .3), sq = eIO(prog(t, tTat, .55));
    const yB = 920, TG = [[XA[0], XB[0], XB2[0]], [XA[1], XB[1], XB2[1]], [XA[2], XB[3], XB2[2]]];
    ['b1', 'b2', 'b4'].forEach((id, j) => {
      const x = lerp(lerp(TG[j][0], TG[j][1], room), TG[j][2], sq), y = lerp(440, yB, slide);
      tf(id, x, y + Math.sin(t * 2 + j) * 3, 1, 0); op(id, t > tN + .2 ? 1 : 0);
    });
    const ny = drop <= 0 ? -200 : lerp(560, yB, eIn(drop)) - bounce(t, tNot + .4) * 20;
    const nx = lerp(XB[2], (XB2[1]), sq);
    tf('b3', nx, ny, 1 - sq * .6, bounce(t, tNot + .4) * 8); op('b3', (t > tNot + .1 ? 1 : 0) * (1 - sq));
    const glow = prog(t, tTao, .3) * (1 - sq); set('b2', 'filter', glow > .05 ? 'url(#softS)' : ''); op('b2', (t > tN + .2 ? 1 : 0) * (1 - sq));
    const pw = pop(t, tTat + .4, .45, 2.4); tf('b5', XB2[1], yB, pw, (1 - pw) * -14); op('b5', t > tTat + .38 ? 1 : 0);
    tf('f2lock', XB2[1] + wOf('b5') / 2 - 6, yB - 46, pop(t, tTat + .65, .4) * .42, bounce(t, tTat + 1.05) * 10);
    op('f2fb', prog(t, tTat + .7, .4));
    const pe = pop(t, tTat + .95, .45); tf('f2eq', 0, (1 - pe) * 30, 1); op('f2eq', clamp(pe));
  };
});

// ================================================================ 4. FORM-3 — nghi vấn
K0.scene('form-3', { enter: 'up', exit: 'left', drift: .005 }, K => {
  const at = K.at;
  const tQ = at('nghi vấn'), tMove = at('đưa'), tHead = at('đầu câu'), tAfter = at('sau đó'), tS = at('chủ ngữ'), tV = at('động từ');
  reseed(17);
  K.svg(`
    ${K.vgrad('f3bg', [[0, '#1A1F4D'], [.55, '#123F48'], [1, '#08261F']])}
    <g>${K.stars(70)}</g>
    <g opacity=".07" font-weight="900" fill="#fff"><text x="80" y="760" font-size="520">?</text><text x="560" y="1300" font-size="420" transform="rotate(14 700 1100)">?</text></g>
    <circle cx="450" cy="640" r="320" fill="${C.yel}" opacity=".10" filter="url(#blur30)"/>
    <g id="f3tQ">${K.tag('f3tq', 'NGHI VẤN', 56, C.yel, C.deep, { q: 1, r: 8 })}</g>
    <g id="c1">${K.tag('c1t', 'She', 64, C.pur, '#fff', { r: 14 })}</g>
    <g id="c2">${K.tag('c2t', 'will', 64, C.cyan, C.deep, { r: 14 })}</g>
    <g id="c2b">${K.tag('c2bt', 'Will', 64, C.cyan, C.deep, { r: 14 })}</g>
    <g id="c1b">${K.tag('c1bt', 'she', 64, C.pur, '#fff', { r: 14 })}</g>
    <g id="c3">${K.tag('c3t', 'visit', 64, C.yel, C.deep, { r: 14 })}</g>
    <g id="c4">${K.ktitle('c4t', '.', 0, 20, 90, '#fff', C.deep, 200)}</g>
    <g id="c5">${K.ktitle('c5t', '?', 0, 34, 130, 'url(#gP)', '#3A0B22', 200)}</g>
    <path id="f3arc" fill="none" stroke="${C.cyan}" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" opacity="0"/>
    <g id="f3f">
      <g id="f3fw">${K.tag('f3fwt', 'Will', 54, C.cyan, C.deep)}</g><g id="f3fp1" data-w="40"><text font-size="54" font-weight="900" fill="#fff" text-anchor="middle" y="18">+</text></g>
      <g id="f3fs">${K.tag('f3fst', 'S', 54, C.pur, '#fff')}</g><g id="f3fp2" data-w="40"><text font-size="54" font-weight="900" fill="#fff" text-anchor="middle" y="18">+</text></g>
      <g id="f3fv">${K.tag('f3fvt', 'V', 54, C.yel, C.deep)}<text y="78" font-size="30" font-weight="700" text-anchor="middle" fill="#FFE98A">nguyên mẫu</text></g><g id="f3fq"><text font-size="64" font-weight="900" fill="${C.pink}" text-anchor="middle" y="22">?</text></g>
    </g>
    <g id="f3mai">${K.sticker('f3m', 'mai-kinh.png', 430)}</g>
    <g id="f3bub">${K.bubble('f3b', 'Yes, she will!', 44, { tail: 'bl' })}</g>`);
  let X1, X2, XF;
  K.afterLayout = () => { X1 = rowX(['c1', 'c2', 'c3'], AX, 20); X2 = rowX(['c2b', 'c1b', 'c3'], AX, 20); XF = rowX(['f3fw', 'f3fp1', 'f3fs', 'f3fp2', 'f3fv'], AX - 30, 14); };
  return t => {
    const pq = pop(t, .15, .42); tf('f3tQ', 450, 280, pq, (1 - pq) * -10 - 3); qWiggle('f3tQ', t, tQ + .4);
    const y = 620, mv = eIO(prog(t, tMove, Math.max(.6, tHead - tMove + .2)));
    const in1 = pop(t, .25, .4), in2 = pop(t, .4, .4), in3 = pop(t, .55, .4);
    const endDot = X1[2] + wOf('c3') / 2 + 26;
    // she slides right, will jumps over in an arc
    tf('c1', lerp(X1[0], X2[1], mv), y + Math.sin(t * 2) * 3, in1 * (1 - (mv >= 1 ? 1 : 0)), 0);
    const wx = lerp(X1[1], X2[0], mv), wy = y - Math.sin(mv * Math.PI) * 230;
    tf('c2', wx, wy, in2 * (mv >= 1 ? 0 : 1), -Math.sin(mv * Math.PI) * 18);
    tf('c2b', X2[0], y + Math.sin(t * 2) * 3, mv >= 1 ? 1 + bounce(t, tMove + Math.max(.6, tHead - tMove + .2)) * .08 : 0, 0);
    tf('c1b', X2[1], y + Math.sin(t * 2 + 1) * 3, mv >= 1 ? 1 : 0, 0);
    tf('c3', X1[2] + (X2[2] - X1[2]) * mv, y + Math.sin(t * 2 + 2) * 3, in3, 0);
    const qd = prog(t, tHead + .3, .35);
    tf('c4', endDot, y + 10, 1 - qd); op('c4', in3);
    const pq2 = pop(t, tHead + .45, .45, 2.4); tf('c5', X2[2] + wOf('c3') / 2 + 46, y + 4, pq2, (1 - pq2) * 30 + Math.sin(t * 3) * 4);
    const arcK = prog(t, tMove - .2, .3) * (1 - prog(t, tHead + .6, .3));
    set('f3arc', 'd', `M${X1[1]} ${y - 50} Q${(X1[1] + X2[0]) / 2} ${y - 330} ${X2[0]} ${y - 50}`); op('f3arc', arcK * .8);
    // formula row
    const parts = [['f3fw', tAfter], ['f3fp1', tAfter + .1], ['f3fs', tS], ['f3fp2', tS + .2], ['f3fv', tV], ['f3fq', tV + .5]];
    parts.forEach(([id, t0], i) => { const p = pop(t, t0, .4, 2); const x = i < 5 ? XF[i] : XF[4] + wOf('f3fv') / 2 + 34; tf(id, x, 860, p, 0); });
    tf('f3mai', 270, 1330 + bob(t, 0, 7), 1, Math.sin(t * 1.7) * 2);
    const pb = pop(t, Math.min(K.D - .9, tV + .9), .4); tf('f3bub', 560, 1080, pb, (1 - pb) * 8);
  };
});

// ================================================================ 5. NOTE — mọi chủ ngữ / không thêm s, es, ed
K0.scene('note', { enter: 'left', exit: 'push', drift: .004 }, K => {
  const at = K.at;
  const tAll = at('tất cả'), tV = at('động từ'), tNo = at('không thêm'), tEnd = K.V1;
  const SUBJ = ['I', 'You', 'He', 'She', 'It', 'We', 'They'];
  reseed(23);
  K.svg(`
    ${K.vgrad('ntbg', [[0, '#0A2C38'], [.5, '#0D433C'], [1, '#062520']])}
    <g>${K.stars(70)}</g>
    <g id="ntT">${K.tag('ntt', 'LƯU Ý', 60, C.yel, C.deep, { r: 8 })}<g id="ntBang"><circle r="30" fill="${C.pink}" stroke="${C.deep}" stroke-width="5"/><text y="14" font-size="42" font-weight="900" text-anchor="middle" fill="#fff">!</text></g></g>
    <g id="ntLines"></g>
    <g id="ntCore"><circle r="170" fill="${C.cyan}" opacity=".3" filter="url(#blur30)"/><circle r="118" fill="url(#gW)"/><circle r="118" fill="none" stroke="#fff" stroke-width="6" opacity=".4"/>
      <text y="26" font-size="72" font-weight="900" text-anchor="middle" fill="${C.deep}">will</text></g>
    ${SUBJ.map((s, i) => `<g id="nts${i}">${K.tag('ntst' + i, s, 48, C.pur, '#fff', { r: 30 })}</g>`).join('')}
    <g id="ntWills">${K.tag('ntw', 'wills', 52, C.pink, '#fff', { no: 1 })}</g>
    <path id="ntWx" d="M-70 0 L70 0" stroke="${C.red}" stroke-width="9" stroke-linecap="round"/>
    <g id="ntV">${K.tag('ntv', 'visit', 64, C.yel, C.deep, { r: 14 })}</g>
    ${['-s', '-es', '-ed'].map((s, i) => `<g id="ntx${i}">${K.tag('ntxt' + i, s, 46, C.pink, '#fff', { no: 1 })}</g>`).join('')}
    <g id="ntMai">${K.sticker('ntm', 'mai-thuoc.png', 400)}</g>`);
  const lines = $('ntLines');
  SUBJ.forEach(() => { const l = document.createElementNS(K0.NS, 'line'); set(l, 'stroke', '#CFC4FF'); set(l, 'stroke-width', 5); set(l, 'stroke-dasharray', '2 12'); set(l, 'stroke-linecap', 'round'); lines.appendChild(l); });
  const cx = 450, cy = 680, R = 250;
  K.afterLayout = () => tf('ntBang', -wOf('ntT') / 2 - 22, 0);
  return t => {
    const pT = pop(t, .15, .42); tf('ntT', 470, 250, pT, (1 - pT) * -8 - 2);
    const pc = pop(t, .35, .5); tf('ntCore', cx, cy, pc * (1 + Math.sin(t * 3) * .02), 0);
    const span = Math.max(1.2, (tV - tAll) * .8);
    SUBJ.forEach((s, i) => {
      const a = -Math.PI / 2 + i * 2 * Math.PI / SUBJ.length + t * .12, x = cx + R * Math.cos(a), y = cy + R * .82 * Math.sin(a);
      const t0 = Math.min(tAll - .6 + i * span / SUBJ.length, K.D - 1), p = pop(t, t0, .4);
      tf('nts' + i, x, y, p, 0);
      const l = lines.childNodes[i]; set(l, 'x1', x.toFixed(1)); set(l, 'y1', y.toFixed(1)); set(l, 'x2', (cx + (x - cx) * .45).toFixed(1)); set(l, 'y2', (cy + (y - cy) * .45).toFixed(1)); op(l, prog(t, t0 + .2, .3) * .8);
    });
    const pw = pop(t, tAll + span * .7, .4); tf('ntWills', 660, 410, pw, 8); tf('ntWx', 660, 410, 1, 8);
    set('ntWx', 'stroke-dasharray', 140); set('ntWx', 'stroke-dashoffset', (140 * (1 - prog(t, tAll + span * .7 + .35, .25))).toFixed(0));
    const pv = pop(t, tV, .45); tf('ntV', 600, 1080, pv, 0);
    const homes = [[414, 1222], [546, 1252], [692, 1222]];
    [0, 1, 2].forEach(i => {
      const t0 = tNo + i * .35, k = prog(t, t0, .35), back = eOut(prog(t, t0 + .35, .35));
      const [hx, hy] = homes[i], tx = 600 + wOf('ntV') / 2 + 30, ty = 1080;
      const x = lerp(lerp(hx, tx, eIn(k)), hx, back), y = lerp(lerp(hy, ty, eIn(k)), hy + 20, back);
      tf('ntx' + i, x, y + (back > 0 ? bounce(t, t0 + .35) * -20 : 0), pop(t, Math.min(t0, tV + .3 + i * .1), .3), back * (i - 1) * 14);
      qWiggle('ntx' + i, t, t0 + .3);
    });
    tf('ntMai', 255, 1335 + bob(t, 0, 7), 1, Math.sin(t * 1.7) * 2);
  };
});

// ================================================================ 6. USE-1 — 3 cách dùng, road to the future
K0.scene('use-1', { enter: 'push', exit: 'push', drift: .01, oy: 760 }, K => {
  const at = K.at;
  const t3 = at('ba cách dùng'), t1 = at('thứ nhất'), tFut = at('trong tương lai');
  K.svg(`
    ${roadSVG('u1')}
    <g id="u1s3">${signSVG('u1sg3', '3', ' ', '#7B5CFF')}</g>
    <g id="u1s2">${signSVG('u1sg2', '2', ' ', '#7B5CFF')}</g>
    <g id="u1s1">${signSVG('u1sg1', '1', ' ', '#7B5CFF')}</g>
    <path id="u1arrow" d="M450 1300 L450 800" stroke="${C.yel}" stroke-width="16" stroke-linecap="round" fill="none"/>
    <path id="u1head" d="M-30 20 L0 -24 L30 20 Z" fill="${C.yel}"/>
    <g id="u1now">${K.tag('u1nt', 'BÂY GIỜ', 40, '#fff', C.deep, { r: 8 })}</g>
    <g id="u1fut">${K.tag('u1ft', 'TƯƠNG LAI', 50, C.yel, C.deep, { r: 8 })}</g>
    <g id="u1sec">${K.tag('u1st', '2. CÁCH DÙNG', 64, C.yel, C.deep, { r: 6, w: 900 })}</g>
    <g id="u1card">${K.tag('u1c', '① Việc SẼ xảy ra trong tương lai', 38, '#fff', C.deep, { r: 10 })}</g>
    <g id="u1mai">${K.sticker('u1m', 'mai-tui-xach.png', 380)}</g>`);
  K.afterLayout = () => ['u1sg1', 'u1sg2', 'u1sg3'].forEach(id => { const g = $(id); g.querySelectorAll('.sv').forEach(s => s.remove()); const e = g.querySelector('.se'); set(e, 'font-size', 120); set(e, 'y', 38); });
  return t => {
    roadDashes('u1', t, .35);
    const ps = pop(t, .15, .45, 2.2); tf('u1sec', 450, 250, ps, (1 - ps) * -12 - 4);
    [['u1s1', 612, 1010, .75, t3], ['u1s2', 290, 890, .56, t3 + .3], ['u1s3', 610, 800, .4, t3 + .6]].forEach(([id, x, y, s, t0], i) => {
      const p = pop(t, t0, .45, 2.2), lit = i === 0 ? prog(t, t1, .3) : 0;
      tf(id, x, y + (1 - clamp(p)) * 60, s * p * (1 + lit * .12), Math.sin(t * 2 + i) * 1.5);
      set($(id).querySelector('.sb'), 'fill', lit > .5 ? C.yel : '#7B5CFF'); set($(id).querySelector('.se'), 'fill', lit > .5 ? C.deep : '#fff');
    });
    const pc = pop(t, t1 + .2, .45); tf('u1card', 540, 400, pc, (1 - pc) * -6 - 2);
    const ar = eIO(prog(t, tFut - .2, .7)); const ay = lerp(1150, 800, ar);
    set('u1arrow', 'd', `M450 1150 L450 ${ay.toFixed(1)}`); op('u1arrow', ar > 0 ? .95 : 0); tf('u1head', 450, ay - 10, ar > 0 ? 1 : 0); op('u1head', ar > 0 ? 1 : 0);
    tf('u1now', 450, 1205, pop(t, .5, .4)); const pf = pop(t, tFut, .45); tf('u1fut', 450, 690, pf, 0);
    tf('u1mai', 222, 1340 + Math.abs(Math.sin(t * 5)) * -10, 1, Math.sin(t * 5) * 2.5);
  };
});

// ================================================================ 7. USE-1B — I will visit my grandmother tomorrow
K0.scene('use-1b', { enter: 'push', exit: 'left', drift: .006 }, K => {
  const at = K.at;
  const tEx = at('ví dụ'), tWill = at('will visit'), tTom = at('tomorrow'), tMean = at('có nghĩa'), tNM = at('ngày mai');
  reseed(41);
  K.svg(`
    ${K.vgrad('u1bbg', [[0, '#123B5A'], [.45, '#2C7F84'], [.62, '#FFC27A'], [.63, '#2E8C6E'], [1, '#0B3B34']])}
    <g>${K.stars(30, 500)}</g>
    <circle cx="700" cy="1150" r="200" fill="#FFE29A" opacity=".55" filter="url(#blur30)"/>
    <path d="M-40 1210 Q200 1140 420 1180 Q640 1220 1120 1150 V1920 H-40 Z" fill="#2E8C6E" opacity=".0"/>
    <path d="M140 1920 Q240 1500 470 1330 Q560 1260 660 1240 L700 1250 Q600 1290 540 1360 Q380 1560 400 1920 Z" fill="#E9C27A" opacity=".85"/>
    <g id="u1bhouse" transform="translate(700 1250)">
      <ellipse cx="0" cy="6" rx="170" ry="22" fill="#062A24" opacity=".45" filter="url(#softS)"/>
      <rect x="-130" y="-190" width="260" height="190" rx="10" fill="#F3E3C2"/><rect x="40" y="-190" width="90" height="190" fill="#D9C29A"/>
      <path d="M-160 -180 L0 -330 L160 -180 Z" fill="#E8546F"/><path d="M0 -330 L160 -180 L110 -180 L0 -290 Z" fill="#B83A55"/>
      <rect x="70" y="-310" width="40" height="80" fill="#8C4A3A"/>
      <g id="u1bsmoke">${[0, 1, 2].map(i => `<circle class="u1bsm" data-i="${i}" cx="90" r="20" fill="#fff" opacity=".6"/>`).join('')}</g>
      <rect x="-30" y="-100" width="60" height="100" rx="8" fill="#7A4A9A"/><circle cx="18" cy="-50" r="5" fill="${C.yel}"/>
      <rect id="u1bw1" x="-110" y="-150" width="60" height="56" rx="8" fill="#FFE27A"/><rect id="u1bw2" x="55" y="-150" width="60" height="56" rx="8" fill="#FFE27A"/>
      <g id="u1bheart" transform="translate(0 -380)"><path d="M0 18 C -40 -10, -28 -46, 0 -26 C 28 -46, 40 -10, 0 18 Z" fill="${C.pink}"/></g>
      <g transform="translate(0 -230)">${K.tag('u1bht', 'Nhà bà', 34, '#fff', C.deep, { r: 8 })}</g>
    </g>
    <g id="u1bcal" transform="translate(250 700)">
      <rect x="-120" y="-120" width="240" height="250" rx="22" fill="#000" opacity=".25" filter="url(#softS)" transform="translate(0 12)"/>
      <rect x="-120" y="-120" width="240" height="250" rx="22" fill="#fff"/>
      <rect x="-120" y="-120" width="240" height="70" rx="22" fill="${C.pink}"/><rect x="-120" y="-80" width="240" height="30" fill="${C.pink}"/>
      <circle cx="-60" cy="-120" r="10" fill="#5A6680"/><circle cx="60" cy="-120" r="10" fill="#5A6680"/>
      <text id="u1bcm" y="-70" font-size="34" font-weight="800" text-anchor="middle" fill="#fff">HÔM NAY</text>
      <text id="u1bcd" y="60" font-size="110" font-weight="900" text-anchor="middle" fill="${C.deep}">18</text>
      <g id="u1bflip"><rect x="-120" y="-50" width="240" height="180" fill="#fff"/><text y="60" font-size="110" font-weight="900" text-anchor="middle" fill="${C.deep}">19</text></g>
      <rect id="u1bcm2" x="-120" y="-120" width="240" height="70" rx="22" fill="${C.cyan}" opacity="0"/>
      <text id="u1bcm2t" y="-70" font-size="34" font-weight="800" text-anchor="middle" fill="${C.deep}" opacity="0">NGÀY MAI</text>
    </g>
    <g id="u1bcard">${K.card('u1bc', 'I [[will visit|c]] my grandmother [[tomorrow|y]].', 48)}</g>
    <g id="u1btag">${K.tag('u1bt', '① Việc sẽ xảy ra', 40, C.pur, '#fff', { r: 8 })}</g>
    <g id="u1bmai">${K.sticker('u1bm', 'mai-tui-xach.png', 420)}</g>`);
  return t => {
    tf('u1btag', 450, 230, pop(t, .1, .4));
    const pc = pop(t, Math.max(.3, tEx), .45); tf('u1bcard', 450, 380, pc, (1 - pc) * -6);
    // calendar flips to tomorrow
    const fl = eIO(prog(t, tTom - .1, .5));
    set('u1bflip', 'transform', `translate(0 -50) scale(1 ${fl.toFixed(3)}) translate(0 50)`); op('u1bflip', fl > .02 ? 1 : 0);
    op('u1bcm2', fl); op('u1bcm2t', fl); op('u1bcm', 1 - fl); op('u1bcd', fl > .97 ? 0 : 1);
    const pcal = pop(t, .35, .45); tf('u1bcal', 250, 700 + bob(t, 1, 5), pcal, -6 + bounce(t, tTom + .4) * 6);
    // Mai walks to grandma's house
    const wk = eIO(prog(t, tWill, Math.max(1.5, K.D - tWill - .5))), mx = lerp(260, 520, wk), my = lerp(1450, 1300, wk), ms = lerp(1, .62, wk);
    tf('u1bmai', mx, my - Math.abs(Math.sin(t * 7)) * 12 * (wk < 1 ? 1 : .2), ms, Math.sin(t * 7) * 3);
    tf('u1bhouse', 700, 1250, pop(t, .5, .5), 0);
    document.querySelectorAll('.u1bsm').forEach(c => { const i = +c.dataset.i, k = ((t * .4 + i / 3) % 1); set(c, 'cy', (-320 - k * 120).toFixed(1)); set(c, 'cx', (90 + Math.sin(k * 6 + i) * 14).toFixed(1)); set(c, 'r', (14 + k * 26).toFixed(1)); op(c, .6 * (1 - k)); });
    const ph = pop(t, tNM, .45, 2.4); tf('u1bheart', 0, -380 + bob(t, 0, 6), ph * (1 + .08 * Math.sin(t * 8)));
    ['u1bw1', 'u1bw2'].forEach((w, i) => op(w, .8 + .2 * Math.sin(t * 3 + i)));
  };
});

// ================================================================ 8. USE-2 — quyết định ngay lúc nói (phone)
K0.scene('use-2', { enter: 'left', exit: 'push', drift: .006 }, K => {
  const at = K.at;
  const t2 = at('thứ hai'), tQd = at('quyết định'), tNow = at('ngay tại'), tRing = at('the phone'), tAns = at('i will answer'), tVi = at('điện thoại');
  reseed(52);
  K.svg(`
    ${K.vgrad('u2bg', [[0, '#1E1A4F'], [.6, '#3A2A7A'], [1, '#1B1540']])}
    <circle cx="200" cy="300" r="260" fill="#FFE29A" opacity=".2" filter="url(#blur30)"/>
    <path d="M-40 1060 L1120 1000 V1920 H-40 Z" fill="#5B3FA8"/><path d="M-40 1060 L1120 1000 V1030 L-40 1090 Z" fill="#7A5CD0"/>
    <g id="u2tag">${K.tag('u2t', '② Quyết định ngay lúc nói', 42, C.pur, '#fff', { r: 8 })}</g>
    <g id="u2bolt"><circle r="70" fill="${C.yel}" opacity=".4" filter="url(#blur30)"/><path d="M14 -70 L-40 10 L-4 10 L-18 70 L42 -14 L6 -14 Z" fill="${C.yel}" stroke="${C.deep}" stroke-width="6" stroke-linejoin="round"/></g>
    <g id="u2card">${K.card('u2c', 'The phone is ringing. I [[will answer|c]] it.', 46, { edge: C.pur })}</g>
    <g id="u2rings">${[0, 1, 2].map(i => `<path class="u2r" data-i="${i}" fill="none" stroke="#FFE53B" stroke-width="10" stroke-linecap="round"/>`).join('')}</g>
    <g id="u2phone">
      <ellipse cx="0" cy="170" rx="170" ry="26" fill="#120C30" opacity=".5" filter="url(#softS)"/>
      <rect x="-130" y="-250" width="260" height="440" rx="44" fill="#1C1A2E"/><rect x="-118" y="-238" width="236" height="416" rx="34" fill="url(#gW)"/>
      <rect x="-40" y="-226" width="80" height="16" rx="8" fill="#1C1A2E"/>
      <circle cy="-110" r="56" fill="#fff" opacity=".9"/><circle cy="-126" r="22" fill="${C.pur}"/><path d="M-36 -78 Q0 -112 36 -78 Z" fill="${C.pur}"/>
      <text id="u2calling" y="-20" font-size="34" font-weight="800" text-anchor="middle" fill="${C.deep}">Bà gọi…</text>
      <circle cx="-60" cy="110" r="34" fill="${C.red}"/><circle cx="60" cy="110" r="34" fill="#23C16B"/>
      <path d="M-74 104 Q-60 92 -46 104" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M46 104 Q60 92 74 104" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" transform="rotate(180 60 104)"/>
      <g id="u2on"><rect x="-118" y="-238" width="236" height="416" rx="34" fill="#23C16B"/>
        <circle cy="-110" r="56" fill="#fff" opacity=".9"/><circle cy="-126" r="22" fill="${C.pur}"/><path d="M-36 -78 Q0 -112 36 -78 Z" fill="${C.pur}"/>
        <text y="-10" font-size="34" font-weight="800" text-anchor="middle" fill="#fff">Bà</text>
        <text id="u2clock" y="40" font-size="30" font-weight="700" text-anchor="middle" fill="#E6FFF0">00:00</text>
        <circle cy="110" r="34" fill="${C.red}"/></g>
    </g>
    <g id="u2ring1">${K.tag('u2r1', 'RING!', 44, C.yel, C.deep, { r: 8 })}</g>
    <g id="u2bub">${K.bubble('u2b', 'I will answer it!', 40, { tail: 'bl' })}</g>
    <g id="u2mai">${K.sticker('u2m', 'mai-kinh.png', 300)}</g>`);
  return t => {
    const pt = pop(t, .15, .42); tf('u2tag', 450, 230, pt, (1 - pt) * -8);
    const pb = pop(t, tNow, .4, 2.4); tf('u2bolt', 450 + wOf('u2t') / 2 + 50, 220, pb * (1 + .08 * Math.sin(t * 12)), Math.sin(t * 9) * 6);
    const pc = pop(t, tRing - .2, .45); tf('u2card', 450, 400, pc);
    const PX = 590, PY = 800;
    const ringing = t > tRing - .1 && t < tAns + .25, ph = pop(t, tAns, .35);
    const jit = ringing ? Math.sin(t * 60) * 5 : 0;
    tf('u2phone', PX + jit, PY - ph * 30, 1 + ph * .04, ringing ? Math.sin(t * 55) * 3 : 0);
    op('u2on', ph); op('u2calling', 1 - ph); $('u2clock').textContent = '00:0' + Math.min(9, Math.max(0, Math.floor(t - tAns)));
    document.querySelectorAll('.u2r').forEach(r => { const i = +r.dataset.i, k = ((t * 1.4 + i / 3) % 1), R = 170 + k * 120; set(r, 'd', `M${PX - R} ${PY - R * .3} A${R} ${R} 0 0 1 ${PX - R * .55} ${PY - R * .9} M${PX + R * .55} ${PY - R * .9} A${R} ${R} 0 0 1 ${PX + R} ${PY - R * .3}`); op(r, ringing ? (1 - k) * .9 : 0); });
    tf('u2ring1', 770, 520, ringing ? pop(t, tRing, .3) : 0, 10 + Math.sin(t * 20) * 6);
    const pbub = pop(t, tAns + .1, .4); tf('u2bub', 310, 930, pbub, (1 - pbub) * -6);
    tf('u2mai', 230, 1340 + bob(t, 0, 6), 1.15, Math.sin(t * 1.6) * 2);
  };
});

// ================================================================ 9. USE-3 — hứa / đề nghị / dự đoán
K0.scene('use-3', { enter: 'push', exit: 'up', drift: .005 }, K => {
  const at = K.at;
  const t3 = at('thứ ba'), tH = at('lời hứa'), tD = at('lời đề nghị'), tP = at('lời dự đoán'), tEx = at('ví dụ'), tM = at('có nghĩa');
  reseed(61);
  const icon = (id, inner, label, col) => `<g id="${id}"><rect x="-98" y="-98" width="196" height="196" rx="36" fill="#000" opacity=".2" filter="url(#softS)" transform="translate(0 10)"/>
    <rect x="-98" y="-98" width="196" height="196" rx="36" fill="${col}"/><rect x="-86" y="-88" width="172" height="40" rx="18" fill="#fff" opacity=".16"/>${inner}
    <text y="150" font-size="38" font-weight="800" text-anchor="middle" fill="#fff">${label}</text></g>`;
  K.svg(`
    ${K.sunburst('u3bg', 450, 760, [[0, '#BFF7E8'], [.2, '#3FC6A8'], [.55, '#13665A'], [1, '#082A25']], 22)}
    <g>${K.sparkles(12, [150, 450, 900, 1000])}</g>
    <g id="u3tag">${K.tag('u3t', '③ Hứa · Đề nghị · Dự đoán', 42, C.pur, '#fff', { r: 8 })}</g>
    <g id="u3icons">
      ${icon('u3i1', `<path d="M0 46 C -70 0, -52 -60, 0 -26 C 52 -60, 70 0, 0 46 Z" fill="#fff"/><path d="M-18 -4 L-4 10 L22 -18" stroke="${C.pink}" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`, 'lời hứa', C.pink)}
      ${icon('u3i2', `<rect x="-50" y="-20" width="100" height="70" rx="8" fill="#fff"/><rect x="-58" y="-40" width="116" height="26" rx="6" fill="#FFE29A"/><rect x="-8" y="-40" width="16" height="90" fill="${C.ora}"/><path d="M0 -40 C -30 -80, -50 -50, 0 -40 C 50 -50, 30 -80, 0 -40 Z" fill="${C.ora}"/>`, 'đề nghị', C.ora)}
      ${icon('u3i3', `<circle cy="-8" r="52" fill="#D9F3FF" opacity=".9"/><circle cx="-16" cy="-26" r="14" fill="#fff"/><path d="M-30 -4 Q0 -24 30 -4" stroke="${C.pur}" stroke-width="6" fill="none" opacity=".6"/><rect x="-44" y="40" width="88" height="22" rx="8" fill="#FFC21F"/>`, 'dự đoán', '#5B6DE0')}
    </g>
    <g id="u3card">${K.card('u3c', 'I [[will help|c]] you with your homework.', 48, { edge: C.pink })}</g>
    <g id="u3book">
      <ellipse cx="0" cy="120" rx="170" ry="22" fill="#062A24" opacity=".45" filter="url(#softS)"/>
      <rect x="-150" y="-110" width="300" height="220" rx="14" fill="#2E6BE6"/><rect x="-136" y="-100" width="272" height="200" rx="10" fill="#fff"/>
      <line x1="0" y1="-100" x2="0" y2="100" stroke="#C9D2E0" stroke-width="5"/>
      ${[0, 1, 2, 3].map(i => `<line x1="-120" x2="-16" y1="${-60 + i * 40}" y2="${-60 + i * 40}" stroke="#BFD8F2" stroke-width="5"/><line x1="16" x2="120" y1="${-60 + i * 40}" y2="${-60 + i * 40}" stroke="#BFD8F2" stroke-width="5"/>`).join('')}
      <text x="-68" y="-44" font-family="Hand" font-size="30" fill="#1E3A8A" text-anchor="middle">2+3=?</text>
      <text x="68" y="-44" font-family="Hand" font-size="21" fill="#E8204F" text-anchor="middle">HOMEWORK</text>
      <g id="u3star" transform="translate(110 -110)"><path d="${K.star4(34)}" fill="${C.yel}"/></g>
    </g>
    <g id="u3mai">${K.sticker('u3m', 'mai-ban-hoc.png', 500)}</g>
    <g id="u3bub">${K.bubble('u3b', 'Để chị giúp em!', 44, { tail: 'bl' })}</g>`);
  return t => {
    const pt = pop(t, .15, .42); tf('u3tag', 450, 230, pt, (1 - pt) * -8);
    const leave = eIO(prog(t, tEx - .2, .5));
    [['u3i1', 230, tH], ['u3i2', 450, tD], ['u3i3', 670, tP]].forEach(([id, x, t0], i) => { const lit = prog(t, t0, .25), p = pop(t, .3 + i * .15, .42, 2.2) * (.86 + .14 * lit + bounce(t, t0, 7, 22) * .1); op(id, .38 + .62 * lit); tf(id, x, lerp(700, 360, leave) + bob(t, i, 6), p * lerp(1, .62, leave), (1 - p) * 10 + Math.sin(t * 2 + i) * 2); });
    const pc = pop(t, tEx + .15, .45); tf('u3card', 450, 560, pc);
    tf('u3book', 596, 1060 + (1 - eOut(prog(t, tEx + .1, .5))) * 500, 1, -4 + Math.sin(t * 1.5) * 1.5); op('u3book', prog(t, tEx + .05, .15));
    tf('u3star', 110, -110, pop(t, tM, .4, 2.4) * (1 + .1 * Math.sin(t * 9)), t * 60);
    const pm = eOut(prog(t, tEx, .5)); tf('u3mai', 270, 1335 + (1 - pm) * 600 + bob(t, 0, 6) * pm, 1, Math.sin(t * 1.6) * 1.5); op('u3mai', prog(t, tEx - .05, .15));
    const pb = pop(t, tM + .2, .4); tf('u3bub', 330, 790, pb, (1 - pb) * -6);
  };
});

// ================================================================ 10. SIGNS-1 — detective + tomorrow
const SIGN_LIST = [['tomorrow', 'ngày mai'], ['next week', 'tuần tới'], ['next month', 'tháng tới'], ['next year', 'năm tới'], ['soon', 'sớm'], ['in the future', 'trong tương lai'], ['someday', 'một ngày nào đó']];
function listSVG(K, pfx) {
  return SIGN_LIST.map((s, i) => `<g id="${pfx}l${i}">${K.tag(pfx + 'lt' + i, s[0], 34, '#fff', C.deep, { r: 8, ok: 0 })}</g>`).join('');
}
function listLayout(pfx, n) {   // flow layout in the top band (y 330–470), returns positions
  const pos = []; let x = 140, y = 350; const maxX = 940;
  for (let i = 0; i < n; i++) { const w = wOf(pfx + 'l' + i); if (x + w > maxX) { x = 140; y += 66; } pos.push([x + w / 2, y]); x += w + 12; }
  return pos;
}
K0.scene('signs-1', { enter: 'push', exit: 'push', drift: .008, oy: 760 }, K => {
  const at = K.at;
  const tHow = at('làm thế nào'), tWords = at('những từ'), tTom = at('tomorrow');
  K.svg(`
    ${roadSVG('s1')}
    <g id="s1sec">${K.tag('s1st', '3. DẤU HIỆU NHẬN BIẾT', 50, C.yel, C.deep, { r: 6, w: 900 })}</g>
    ${listSVG(K, 's1')}
    <g id="s1sign" transform="translate(300 1000)">${signSVG('s1sg', 'tomorrow', 'ngày mai')}</g>
    <g id="s1mai">${K.sticker('s1m', 'mai-kinh.png', 420)}</g>
    <g id="s1lens"><circle r="118" fill="#BFF7FF" opacity=".25"/><circle r="118" fill="none" stroke="#2B2350" stroke-width="22"/><circle r="118" fill="none" stroke="#5B6478" stroke-width="10"/>
      <path d="M-60 -60 A86 86 0 0 1 20 -84" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/><rect x="74" y="74" width="44" height="150" rx="20" fill="#2B2350" transform="rotate(-45 96 96)"/></g>
    <g id="s1q">${K.bubble('s1qb', 'Nhận biết thế nào?', 42, { tail: 'br' })}</g>`);
  let POS;
  K.afterLayout = () => { fitSign('s1sg'); POS = listLayout('s1', SIGN_LIST.length); };
  return t => {
    roadDashes('s1', t, .3);
    const ps = pop(t, .15, .45, 2.2); tf('s1sec', 540, 230, ps, (1 - ps) * -10 - 3);
    const pq = pop(t, Math.max(.4, tHow), .4) * (1 - prog(t, tWords + .3, .3)); tf('s1q', 560, 640, pq);
    const pS = pop(t, tTom - .15, .5, 2.2); tf('s1sign', 300, 1000 + (1 - clamp(pS)) * 80, .95 * pS, Math.sin(t * 2) * 1.5);
    const lx = lerp(360, 300, eIO(prog(t, tWords, .8))), ly = lerp(860, 960, eIO(prog(t, tWords, .8)));
    tf('s1lens', lx + Math.sin(t * 2.5) * 40, ly + Math.cos(t * 2.1) * 24, pop(t, .6, .4) * .9, 0);
    tf('s1mai', 620, 1335 + bob(t, 0, 7), 1, Math.sin(t * 1.7) * 2);
    SIGN_LIST.forEach((s, i) => { const p = i === 0 ? pop(t, tTom + .3, .4) : 0; tf('s1l' + i, POS[i][0], POS[i][1], p); });
  };
});

// ================================================================ 11. SIGNS-2 — signs fly past on the road
K0.scene('signs-2', { enter: 'push', exit: 'push', drift: 0, oy: 760 }, K => {
  const at = K.at;
  const T = [at('next week'), at('next month'), at('next year'), at('soon'), at('in the future'), at('someday')];
  K.svg(`
    ${roadSVG('s2')}
    <g id="s2sec">${K.tag('s2st', '3. DẤU HIỆU NHẬN BIẾT', 50, C.yel, C.deep, { r: 6, w: 900 })}</g>
    ${listSVG(K, 's2')}
    <g id="s2mai">${K.sticker('s2m', 'mai-tui-xach.png', 380)}</g>
    ${SIGN_LIST.slice(1).map((s, i) => `<g id="s2g${i}">${signSVG('s2sg' + i, s[0], s[1], ['#1F8F5F', '#2C7BD9', '#7B5CFF', '#E8546F', '#1F8F5F', '#D98A1F'][i])}</g>`).join('')}`);
  let POS;
  K.afterLayout = () => { SIGN_LIST.slice(1).forEach((s, i) => fitSign('s2sg' + i)); POS = listLayout('s2', SIGN_LIST.length); };
  return t => {
    roadDashes('s2', t, .9);
    tf('s2sec', 540, 230, 1);
    tf('s2mai', 222, 1340 - Math.abs(Math.sin(t * 5)) * 10, 1, Math.sin(t * 5) * 2.5);
    SIGN_LIST.forEach((s, i) => { const p = i === 0 ? 1 : pop(t, T[i - 1] + .25, .4); tf('s2l' + i, POS[i][0], POS[i][1], p); });
    T.forEach((t0, i) => {
      const p = (t - (t0 - 1.3)) / 2.2;   // 0 far … 0.41 reading position … 1 past the camera
      if (p <= 0 || p >= 1) { op('s2g' + i, 0); return; }
      const side = i % 2 ? 1 : -1, z = p * .8 + eIn(p) * .2;
      const x = 450 + side * lerp(40, 330, z), y = lerp(780, 1250, z), s = lerp(.22, 1.5, z);
      const xc = side > 0 && y > 840 ? Math.min(x, 780 - 190 * s) : x;
      tf('s2g' + i, xc, y, s, side * -3); op('s2g' + i, Math.min(1, p * 6) * (1 - prog(p, .82, .18)));
    });
  };
});

// ================================================================ 12. SIGNS-3 — crystal ball of predictions
K0.scene('signs-3', { enter: 'push', exit: 'zoom', drift: .005 }, K => {
  const at = K.at;
  const tDb = at('đặc biệt'), W = [at('i think'), at('i hope'), at('i believe'), at('probably'), at('perhaps')], tDu = at('dự đoán');
  const WORDS = ['I think', 'I hope', 'I believe', 'probably', 'perhaps'], COLS = [C.cyan, C.pink, C.yel, C.ora, '#B9A6FF'];
  reseed(73);
  K.svg(`
    ${K.vgrad('s3bg', [[0, '#1B1442'], [.55, '#2B1F63'], [1, '#0E0B26']])}
    <g>${K.stars(110)}</g>
    <defs><radialGradient id="s3ball" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#F4FBFF"/><stop offset=".35" stop-color="#B9A6FF"/><stop offset=".8" stop-color="#5B3FD6"/><stop offset="1" stop-color="#2B1F63"/></radialGradient></defs>
    <circle cx="450" cy="830" r="360" fill="#8A6CFF" opacity=".35" filter="url(#blur30)"/>
    <g id="s3tag">${K.tag('s3t', 'Đặc biệt: câu DỰ ĐOÁN', 46, C.pink, '#fff', { r: 8 })}</g>
    <g id="s3ballG" transform="translate(450 830)">
      <ellipse cx="0" cy="250" rx="200" ry="30" fill="#000" opacity=".4" filter="url(#softS)"/>
      <path d="M-150 200 L150 200 L110 250 L-110 250 Z" fill="url(#gGold)"/><rect x="-170" y="180" width="340" height="34" rx="14" fill="#E09A00"/>
      <circle r="210" fill="url(#s3ball)"/>
      <g id="s3mist" opacity=".55">${[0, 1, 2].map(i => `<path class="s3m" data-i="${i}" fill="#fff" opacity=".35"/>`).join('')}</g>
      <path d="M-120 -110 A170 170 0 0 1 20 -176" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" opacity=".75"/>
      <circle cx="-70" cy="-60" r="20" fill="#fff" opacity=".7"/>
      <text id="s3q" y="40" font-size="120" font-weight="900" text-anchor="middle" fill="#fff" opacity=".85">?</text>
    </g>
    ${WORDS.map((w, i) => `<g id="s3w${i}">${K.bubble('s3wb' + i, w, 44, { tail: i % 2 ? 'bl' : 'br', fill: COLS[i] })}</g>`).join('')}
    <g id="s3card">${K.card('s3c', 'I think it [[will rain|c]] tomorrow.', 46, { edge: C.pink })}</g>
    <g id="s3mai">${K.sticker('s3m', 'mai-kinh.png', 300)}</g>`);
  const ORB = [[-250, -260], [250, -250], [-280, 40], [270, 60], [0, -330]];
  return t => {
    const pt = pop(t, Math.max(.15, tDb - .1), .42); tf('s3tag', 450, 240, pt, (1 - pt) * -8);
    const pb = pop(t, .3, .5); tf('s3ballG', 450, 830 + bob(t, 0, 6), pb * (1 + .015 * Math.sin(t * 3)), 0);
    document.querySelectorAll('.s3m').forEach(m => { const i = +m.dataset.i, a = t * (.8 + i * .3) + i * 2; const r = 120 + i * 25; set(m, 'd', `M${(r * Math.cos(a)).toFixed(0)} ${(r * .5 * Math.sin(a)).toFixed(0)} Q0 ${(-60 + i * 40).toFixed(0)} ${(-r * Math.cos(a)).toFixed(0)} ${(-r * .5 * Math.sin(a)).toFixed(0)} Q0 ${(40 - i * 30).toFixed(0)} ${(r * Math.cos(a)).toFixed(0)} ${(r * .5 * Math.sin(a)).toFixed(0)} Z`); });
    op('s3q', .85 * (1 - prog(t, W[0], .3)));
    WORDS.forEach((w, i) => {
      const p = pop(t, W[i], .4, 2.2), [ox, oy] = ORB[i], a = t * .5 + i;
      const hw = wOf('s3w' + i) / 2, x = clamp(450 + ox + Math.sin(a) * 14, 125 + hw, 830 + 130 - hw), y = 830 + oy + Math.cos(a) * 10;
      const x2 = y > 800 ? Math.min(x, 775 - hw) : x;
      tf('s3w' + i, x2, y, p, Math.sin(a) * 3);
    });
    const pc = pop(t, tDu + .2, .45); tf('s3card', 450, 1205, pc);
    tf('s3mai', 860, 560 + bob(t, 0, 6), 1, Math.sin(t * 1.6) * 2);
  };
});

// ================================================================ 13. RECAP — the paper gets fixed: 0/3 → 3/3
K0.scene('recap', { enter: 'zoom', exit: 'push', drift: .01, ox: 500, oy: 700 }, K => {
  const at = K.at;
  const T = [at('cấu trúc'), at('ba cách dùng'), at('dấu hiệu')], tEnd = at('tương lai đơn');
  K.svg(paperSVG('rc') + `
    <g id="rcstamp">${K.tag('rcs', 'ĐÃ NẮM CHẮC!', 56, C.lime, C.deep, { r: 8, ok: 1 })}</g>
    <g id="rcsp">${K.sparkles(9, [600, 180, 930, 420], '#FFF3B0')}${K.sparkles(5, [160, 1110, 740, 1250], '#FFF3B0')}</g>
    <g id="rcchips">${['Cấu trúc', '3 cách dùng', 'Dấu hiệu'].map((s, i) => `<g id="rcc${i}">${K.tag('rcct' + i, s, 36, '#fff', C.deep, { r: 8, ok: 1 })}</g>`).join('')}</g>`);
  K.afterLayout = () => paperMeasure('rc');
  return t => {
    let tip = null;
    SENT.forEach((q, i) => {
      const m = paperMark('rc', q, 99, 0);   // fully drawn red marks from the hook
      const t0 = T[i], k = prog(t, t0, .35);
      const { a, b } = q.rc;
      set('rc' + q.id + 's', 'd', `M${a.x - 4} ${a.y + a.height * .55} L${(lerp(a.x - 4, b.x + b.width + 4, eOut(k))).toFixed(1)} ${a.y + a.height * .5}`);
      const g = $('rc' + q.id + 'g'); set(g, 'x', ((a.x + b.x + b.width) / 2).toFixed(1)); set(g, 'y', (a.y - 16).toFixed(1)); set(g, 'font-size', (q.rc.fs * .82).toFixed(1)); op(g, prog(t, t0 + .25, .25));
      op('rc' + q.id + 'c', 1 - prog(t, t0 + .2, .25)); op('rc' + q.id + 'x', 1 - prog(t, t0 + .2, .2));
      tf('rc' + q.id + 'k', -262, a.y + a.height * .5, pop(t, t0 + .35, .35, 2.4));
      if (t > t0 - .3 && t < t0 + .6) tip = [m.cx, a.y];
    });
    const tOk = Math.min(T[2] + .45, K.D - 1.4); op('rcscore', 1 - prog(t, tOk, .2)); const p3 = pop(t, tOk + .1, .45, 2.6); tf('rcscore2', 205, -340, p3, -8);
    tf('rcstamp', 450, 1180, pop(t, tOk + .45, .4, 2.6), -6);
    op('rcsp', prog(t, tOk + .2, .3));
    T.forEach((t0, i) => tf('rcc' + i, 0, 0, 0));
    const jit = tip ? Math.sin(t * 26) * 5 : 0;
    tf('rchand', 790 + jit, 1290 + Math.cos(t * 21) * 3 + (tip ? 0 : 40), 1, -28 + jit * .4);
    set('rcnib', 'fill', '#1F9D55');
  };
});

// ================================================================ 14. CTA — save + follow chị Mai
K0.scene('cta', { enter: 'push', exit: 'cut', drift: .006 }, K => {
  const at = K.at;
  const tSave = at('lưu video'), tFol = at('theo dõi'), tThi = at('kỳ thi');
  reseed(88);
  K.svg(`
    ${K.sunburst('ctbg', 450, 1000, [[0, '#FFF4B0'], [.16, '#8FF2CF'], [.46, '#1F9A7E'], [1, '#0A3B34']], 26)}
    <g>${K.sparkles(20, [130, 500, 900, 1350])}</g>
    <g id="ctT">${K.ktitle('ctt1', 'Mai Tiếng Anh', 450, 300, 108, 'url(#gY)', C.deep, 600)}</g>
    <g id="ctSave"><rect x="-80" y="-100" width="160" height="200" rx="16" fill="#000" opacity=".2" filter="url(#softS)" transform="translate(0 10)"/>
      <path d="M-70 -100 H70 Q80 -100 80 -90 V100 L0 50 L-80 100 V-90 Q-80 -100 -70 -100 Z" fill="${C.yel}" stroke="${C.deep}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M-40 -60 H40" stroke="${C.deep}" stroke-width="8" stroke-linecap="round" opacity=".35"/></g>
    <g id="ctSaveT">${K.tag('ctst', 'LƯU VIDEO', 40, '#fff', C.deep, { r: 8 })}</g>
    <g id="ctBurst">${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<line x1="${(110 * Math.cos(a)).toFixed(0)}" y1="${(110 * Math.sin(a)).toFixed(0)}" x2="${(150 * Math.cos(a)).toFixed(0)}" y2="${(150 * Math.sin(a)).toFixed(0)}" stroke="${C.yel}" stroke-width="10" stroke-linecap="round"/>`; }).join('')}</g>
    <g id="ctFol">${K.tag('ctf', '+ Theo dõi chị Mai', 50, C.pink, '#fff', { r: 40 })}</g>
    <g id="ctTap"><circle r="34" fill="#fff" opacity=".5"/><path d="M-6 -30 C -6 -46, 14 -46, 14 -30 V0 L30 -4 C 46 -6, 52 10, 40 20 L14 50 H-18 L-34 12 C -40 0, -28 -10, -18 -4 L-6 4 Z" fill="#F2B48C" stroke="#B9694A" stroke-width="4"/></g>
    <g id="ctThi">${K.tag('ctth', 'Chinh phục kỳ thi!', 46, C.cyan, C.deep, { r: 8, ok: 1 })}</g>
    <g id="ctMai">${K.sticker('ctm', 'mai-cong-chua.png', 470)}</g>`);
  return t => {
    const pT = pop(t, .1, .5); tf('ctT', 0, (1 - pT) * -40, 1); op('ctT', clamp(pT));
    const ps = pop(t, tSave - .1, .45, 2.4); tf('ctSave', 290, 560, ps * (1 + bounce(t, tSave + .35, 6, 30) * .12), -8);
    tf('ctSaveT', 290, 700, ps); tf('ctBurst', 290, 560, prog(t, tSave + .3, .3) > 0 && prog(t, tSave + .3, .3) < 1 ? .6 + prog(t, tSave + .3, .3) * .6 : 0); op('ctBurst', 1 - prog(t, tSave + .3, .4));
    const pf = pop(t, tFol - .1, .45, 2.2); tf('ctFol', 640, 600, pf * (1 + .04 * Math.sin(t * 6)), -4);
    const tapK = t < tFol + .2 ? eOut(prog(t, tSave - .3, .4)) : 1;
    const tx = t < tFol ? 320 : lerp(320, 700, eIO(prog(t, tFol, .4))), ty = t < tFol ? 610 : lerp(610, 650, eIO(prog(t, tFol, .4)));
    const press = Math.max(bounce(t, tSave + .3, 8, 25), bounce(t, tFol + .5, 8, 25)) * 8;
    tf('ctTap', tx + 30, ty + 30 + press, tapK * .9, -20); op('ctTap', tapK * (1 - prog(t, tThi, .3)));
    const pth = pop(t, tThi - .2, .45); tf('ctThi', 450, 790, pth, -5 + Math.sin(t * 3) * 1.5);
    tf('ctMai', 450, 1340 + bob(t, 0, 8), 1, Math.sin(t * 1.7) * 2);
  };
});
})();
