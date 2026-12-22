/* Mai Tiếng Anh · Video 4 (thì Quá khứ hoàn thành) — "one continuous world" Kurzgesagt-style kit.
 *
 * Learned from the reference tutorial (YouTube Vypqe4PBUQY, see STYLE.md):
 *  - one illustrated WORLD per scene, a camera that travels through it (push in on the event, follow, pull back),
 *    almost no hard cuts; a circular PORTAL zoom goes one level deeper;
 *  - things are labelled with a dot + thin leader line + plain word, on the spoken word;
 *  - short two-tone headline, word by word with the voice, screen-fixed in the empty top area;
 *  - flat shapes, no outlines, a soft gloss highlight, glow behind the subject, blurred foreground for depth.
 * All motion is a pure function of scene time t (VG.addSeek), anchored on the voice's word times (K.at / K.words).
 * Layout: 1080x1920, TikTok safe zone x 120–960 / y 160–1440, below y 840 nothing important past x 780.
 */
(function () {
'use strict';
const KIT = (window.KIT = {});
const NS = 'http://www.w3.org/2000/svg';
const PROJ = window.__PROJ_URL || '';

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, x) => a + (b - a) * x;
const prog = (t, t0, d) => clamp((t - t0) / d);
const eOut = x => 1 - Math.pow(1 - x, 3);
const eIn = x => x * x * x;
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eSine = x => -(Math.cos(Math.PI * x) - 1) / 2;
const eBack = (x, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const pop = (t, t0, d = .42, s) => t <= t0 ? 0 : t >= t0 + d ? 1 : eBack(prog(t, t0, d), s);
/** damped spring 0→1 from t0 (pure function of t). zeta .72 ≈ 3% overshoot: settles, never bounces like a pop-in */
const spring = (t, t0, w = 13, zeta = .72) => {
  if (t <= t0) return 0;
  const x = t - t0, wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * x) * (Math.cos(wd * x) + (zeta * w / wd) * Math.sin(wd * x));
};
const bounce = (t, t0, k = 7, w = 22) => t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const reseed = s => { seed = s; };
const $ = id => document.getElementById(id);
const set = (el, k, v) => { el = typeof el === 'string' ? $(el) : el; if (el) el.setAttribute(k, v); };
const tf = (el, x, y, s = 1, r = 0) => set(el, 'transform', `translate(${(+x).toFixed(2)} ${(+y).toFixed(2)}) rotate(${(+r).toFixed(2)}) scale(${Math.max(0, s).toFixed(4)})`);
const op = (el, o) => set(el, 'opacity', clamp(o).toFixed(3));
Object.assign(KIT, { clamp, lerp, prog, eOut, eIn, eIO, eSine, eBack, pop, spring, bounce, rnd, reseed, $, set, tf, op, NS });

// ---------- palette: colour = time ----------
// green  = the brand room (now / the story's present), yellow = the LATER past action (quá khứ đơn),
// mint on indigo = the EARLIER past action (quá khứ hoàn thành: had + V3).
KIT.C = {
  wall0: '#2A7562', wall1: '#216151', wall2: '#124036', wall3: '#0C3730',
  ind0: '#3B2F8F', ind1: '#251E66', ind2: '#141040',
  mint: '#7FE8C9', mint2: '#3FCFA6', yel: '#FFE04A', amb: '#FFB43A', warm: '#FFD58A',
  red: '#E8434F', red2: '#B92636', pink: '#FF8AB3', cream: '#FFF6E4', wood0: '#9A5A33', wood1: '#5E321C', ink: '#14213D', white: '#FFFFFF',
};
const C = KIT.C;

// ---------- shared <defs> (ONE copy per page: duplicate ids resolve to hidden copies) ----------
const DEFS = `
  <filter id="soft6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="soft14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="soft28" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="28"/></filter>
  <filter id="fg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter>
  <filter id="stk" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#04201B" flood-opacity=".5"/></filter>
  <radialGradient id="gWarm"><stop offset="0" stop-color="#FFE7B0" stop-opacity=".9"/><stop offset=".5" stop-color="#FFB43A" stop-opacity=".28"/><stop offset="1" stop-color="#FFB43A" stop-opacity="0"/></radialGradient>
  <radialGradient id="gMint"><stop offset="0" stop-color="#B8FFE9" stop-opacity=".85"/><stop offset="1" stop-color="#7FE8C9" stop-opacity="0"/></radialGradient>
  <radialGradient id="gYel"><stop offset="0" stop-color="#FFF4B0" stop-opacity=".9"/><stop offset="1" stop-color="#FFE04A" stop-opacity="0"/></radialGradient>
  <radialGradient id="gWhite"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A7562"/><stop offset=".55" stop-color="#1B5646"/><stop offset="1" stop-color="#0E3A31"/></linearGradient>
  <linearGradient id="gWains" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#174C3F"/><stop offset="1" stop-color="#0B2F28"/></linearGradient>
  <linearGradient id="gFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A4527"/><stop offset="1" stop-color="#3E2112"/></linearGradient>
  <linearGradient id="gInd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B2F8F"/><stop offset="1" stop-color="#141040"/></linearGradient>
  <linearGradient id="gNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B2A6B"/><stop offset="1" stop-color="#3A4FA0"/></linearGradient>
  <linearGradient id="gCloth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EE5260"/><stop offset="1" stop-color="#A92233"/></linearGradient>
  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE38A"/><stop offset="1" stop-color="#C98A12"/></linearGradient>
  <linearGradient id="gPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#F1E8D6"/></linearGradient>
  <linearGradient id="gDoor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFE1A0"/><stop offset="1" stop-color="#FFB25A"/></linearGradient>
  <linearGradient id="gTileM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8FFE4"/><stop offset="1" stop-color="#3FCFA6"/></linearGradient>
  <linearGradient id="gTileS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9CCFF"/><stop offset="1" stop-color="#9A84F5"/></linearGradient>
  <linearGradient id="gTileY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF08A"/><stop offset="1" stop-color="#FFC21F"/></linearGradient>
  <linearGradient id="gTileP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC6DA"/><stop offset="1" stop-color="#FF7FAE"/></linearGradient>
  <linearGradient id="gTileC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#EADFC8"/></linearGradient>
  <linearGradient id="gTree" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E9E6E"/><stop offset="1" stop-color="#1D5A3E"/></linearGradient>
`;

// ---------- small builders (SVG strings) ----------
/** soft gloss highlight on top of a rounded shape (Kurzgesagt "plastic" light) */
KIT.glossRect = (x, y, w, h, r, o = .22) => `<rect x="${x + w * .08}" y="${y + h * .07}" width="${w * .84}" height="${Math.max(4, h * .2)}" rx="${Math.min(r, h * .1)}" fill="#fff" opacity="${o}"/>`;
/** analog clock, origin = centre; hands rotated by the scene via ids `${id}-h` / `${id}-m` */
KIT.clock = (id, r, face = C.cream, rim = '#0B2F28', ring = null) => {
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, r0 = r * (i % 3 ? .8 : .72), r1 = r * .88;
    ticks += `<line x1="${(r0 * Math.sin(a)).toFixed(1)}" y1="${(-r0 * Math.cos(a)).toFixed(1)}" x2="${(r1 * Math.sin(a)).toFixed(1)}" y2="${(-r1 * Math.cos(a)).toFixed(1)}" stroke="${C.ink}" stroke-width="${i % 3 ? r * .035 : r * .07}" stroke-linecap="round" opacity=".75"/>`;
  }
  return `<g id="${id}">
    <circle r="${r * 1.18}" fill="#000" opacity=".25" filter="url(#soft14)" transform="translate(0 ${r * .12})"/>
    ${ring ? `<circle id="${id}-ringbg" r="${r * 1.28}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="${r * .13}"/>
    <circle id="${id}-ring" r="${r * 1.28}" fill="none" stroke="${ring}" stroke-width="${r * .13}" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90)"/>` : ''}
    <circle r="${r * 1.06}" fill="${rim}"/>
    <circle r="${r * .94}" fill="${face}"/>
    <ellipse cx="0" cy="${-r * .5}" rx="${r * .62}" ry="${r * .28}" fill="#fff" opacity=".35"/>
    ${ticks}
    <g id="${id}-h"><rect x="${-r * .045}" y="${-r * .5}" width="${r * .09}" height="${r * .56}" rx="${r * .045}" fill="${C.ink}"/></g>
    <g id="${id}-m"><rect x="${-r * .03}" y="${-r * .74}" width="${r * .06}" height="${r * .8}" rx="${r * .03}" fill="${C.ink}"/></g>
    <circle r="${r * .07}" fill="${C.red}"/>
  </g>`;
};
/** set a clock to h:m (minutes may be fractional) */
KIT.setClock = (id, h, m) => {
  set(`${id}-m`, 'transform', `rotate(${(m * 6).toFixed(2)})`);
  set(`${id}-h`, 'transform', `rotate(${((h % 12) * 30 + m * .5).toFixed(2)})`);
};
/** leader label: dot on the thing (ax,ay), thin line to (lx,ly), word beyond it. anchor: start|end|middle */
KIT.label = (id, txt, ax, ay, lx, ly, opt = {}) => {
  const col = opt.col || '#fff', size = opt.size || 40, anchor = opt.anchor || (lx >= ax ? 'start' : 'end');
  const dx = anchor === 'start' ? 12 : anchor === 'end' ? -12 : 0, dy = anchor === 'middle' ? (ly < ay ? -14 : size + 6) : size * .34;
  const tx = opt.tx ?? (lx + dx), ty = opt.ty ?? (ly + dy);
  return `<g id="${id}" class="lbl" data-len="${Math.hypot(lx - ax, ly - ay).toFixed(1)}">
    <line data-vg-bg="1" x1="${ax}" y1="${ay}" x2="${lx}" y2="${ly}" stroke="${col}" stroke-width="3" stroke-linecap="round" opacity=".9"/>
    <circle cx="${ax}" cy="${ay}" r="7" fill="${col}"/><circle cx="${ax}" cy="${ay}" r="15" fill="${col}" opacity=".25"/>
    <text x="${tx}" y="${ty}" font-size="${size}" font-weight="700" fill="${col}" text-anchor="${anchor}"
      style="paint-order:stroke" stroke="#06221D" stroke-width="0" filter="url(#lblsh)">${txt}</text>
  </g>`;
};
/** reveal a leader label at t0: dot pops, line draws, word fades/slides in */
KIT.showLabel = (id, t, t0, t1 = 1e9) => {
  const g = $(id); if (!g) return;
  const out = 1 - prog(t, t1, .3);
  const line = g.querySelector('line'), len = +g.dataset.len;
  const k1 = eOut(prog(t, t0 + .08, .45));
  set(line, 'stroke-dasharray', `${(len * k1).toFixed(1)} ${len + 10}`);
  const dots = g.querySelectorAll('circle');
  const s = clamp(spring(t, t0, 15), 0, 1.1);
  dots.forEach(c => set(c, 'r', ((c.getAttribute('opacity') ? 15 : 7) * s).toFixed(2)));
  const tx = g.querySelector('text'); op(tx, eOut(prog(t, t0 + .2, .4)));
  op(g, out);
};
/** sticker of chị Mai, origin at the feet. Keeps the white sticker outline, adds a soft drop + ground shadow */
KIT.STICKERS = { 'mai-tuan-loc-hop-qua.png': [516, 828], 'mai-thuoc.png': [479, 658], 'mai-kinh.png': [536, 742], 'deco-nhanh-o-ro.png': [505, 438],
  'mai-qua-noel.png': [549, 660], 'mai-ban-hoc.png': [582, 859], 'mai-cay-thong.png': [660, 848], 'mai-tuyet-mu-noel.png': [653, 900],
  'deco-ngoi-sao.png': [295, 408], 'deco-tat-noel.png': [348, 384], 'deco-keo-gay.png': [246, 446] };
KIT.stickerW = (file, h) => { const a = KIT.STICKERS[file] || [1, 1.4]; return Math.round(h * a[0] / a[1]); };
/** sticker, origin at the feet; flip = mirror horizontally; shadow = ground shadow ellipse */
KIT.sticker = (id, file, h, flip = false, shadow = true) => {
  const w = KIT.stickerW(file, h);
  return `<g id="${id}">${shadow ? `<ellipse data-vg-bg="1" cx="0" cy="2" rx="${(w * .42).toFixed(0)}" ry="${(h * .045).toFixed(0)}" fill="#03140F" opacity=".5" filter="url(#soft6)"/>` : ''}
    <g class="body"${flip ? ' transform="scale(-1 1)"' : ''}><image href="${PROJ}/media/stickers/${file}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" filter="url(#stk)"/></g></g>`;
};
/** glossy word tile (centre origin). `${id}-ring` / `${id}-glow` = highlight, driven by the scene */
KIT.tile = (id, w, h, fill, txt, size, ink = '#0B2F28', key = true) => `<g id="${id}"${key ? ` data-key="ô ${txt}"` : ''}>
    <rect data-vg-bg="1" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${(h * .19).toFixed(1)}" fill="#000" opacity=".3" filter="url(#soft6)" transform="translate(0 12)"/>
    <rect data-vg-bg="1" id="${id}-glow" x="${-w / 2 - 26}" y="${-h / 2 - 26}" width="${w + 52}" height="${h + 52}" rx="${(h * .3).toFixed(1)}" fill="#fff" opacity="0" filter="url(#soft14)"/>
    <rect data-vg-bg="1" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${(h * .19).toFixed(1)}" fill="url(#${fill})"/>
    <rect data-vg-bg="1" x="${(-w / 2 + w * .08).toFixed(1)}" y="${(-h / 2 + h * .07).toFixed(1)}" width="${(w * .84).toFixed(1)}" height="${(h * .2).toFixed(1)}" rx="${(h * .1).toFixed(1)}" fill="#fff" opacity=".35"/>
    <rect data-vg-bg="1" id="${id}-ring" x="${-w / 2 - 9}" y="${-h / 2 - 9}" width="${w + 18}" height="${h + 18}" rx="${(h * .24).toFixed(1)}" fill="none" stroke="#fff" stroke-width="6" opacity="0"/>
    <text y="${(size * .35).toFixed(1)}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${ink}" letter-spacing="-2">${txt}</text></g>`;
/** centres for a row of widths with gaps (one number, or gaps[i] between item i and i+1) */
KIT.rowX = (ws, gap = 14, cx = 540) => {
  const g = i => Array.isArray(gap) ? gap[i] : gap;
  let tot = ws.reduce((a, b) => a + b, 0); for (let i = 0; i + 1 < ws.length; i++) tot += g(i);
  let x = cx - tot / 2; return ws.map((w, i) => { const c = x + w / 2; x += w + g(i); return c; });
};
/** text pill, rounded box sized to its text at boot (run(): .pill). origin = centre */
KIT.pill = (id, txt, x, y, opt = {}) => {
  const size = opt.size || 40, bg = opt.bg || C.mint, ink = opt.ink || '#0B2F28', pad = opt.pad ?? size * .55;
  return `<g id="${id}" class="pill" data-pad="${pad}" transform="translate(${x} ${y})"${opt.key ? ` data-key="${opt.key}"` : ''}>
    <rect data-vg-bg="1" class="pb" x="-60" y="${(-size * .78).toFixed(1)}" width="120" height="${(size * 1.56).toFixed(1)}" rx="${(size * .78).toFixed(1)}" fill="${bg}"${opt.stroke ? ` stroke="${opt.stroke}" stroke-width="4"` : ''}/>
    <text y="${(size * .35).toFixed(1)}" font-size="${size}" font-weight="${opt.weight || 800}" text-anchor="middle" fill="${ink}">${txt}</text></g>`;
};
/** spring-in for a group placed at (x,y): rises 40px, scale .86→1, fades in. returns k */
KIT.springIn = (id, t, t0, x, y, rot = 0, w = 13) => {
  const k = spring(t, t0, w);
  tf(id, x, y + (1 - k) * 40, .86 + .14 * k, rot);
  op(id, clamp(k * 1.6));
  return k;
};
KIT.out = (t, t1, d = .3) => 1 - prog(t, t1, d);
/** dust motes / snow: n dots in box with phase data, animated by run() */
KIT.motes = (n, box, col = '#FFF3CF', rmax = 4, cls = '') => {
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle class="mote ${cls}" data-x="${(box[0] + rnd() * (box[2] - box[0])).toFixed(0)}" data-y="${(box[1] + rnd() * (box[3] - box[1])).toFixed(0)}" data-h="${box[3] - box[1]}" data-ph="${(rnd() * 6.28).toFixed(2)}" data-v="${(10 + rnd() * 22).toFixed(1)}" r="${(1.2 + rnd() * rmax).toFixed(1)}" fill="${col}"/>`;
  return s;
};

// ---------- timing: anchors on the real voice ----------
const norm = s => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
// alternative voice spellings of the same English word match the same anchor (Codex may pick another spelling of HAD)
const ALIAS = { 'hẹt': 'hét', 'hed': 'hét', 'hát': 'hét', 'had': 'hét' };  // 2026-12-20: narration now says English <en>had</en>
const normA = s => { const n = norm(s); return ALIAS[n] || n; };
function findSeq(list, ph, nth) {
  let hit = 0;
  for (let i = 0; i + ph.length <= list.length; i++) {
    let ok = true;
    for (let j = 0; j < ph.length; j++) if (list[i + j] !== ph[j]) { ok = false; break; }
    if (ok && hit++ === nth) return i;
  }
  return -1;
}
function fallbackWords() {
  // no voice timings (snapshot of a bare page): spread the narration words over the voice span
  const text = String((VG.scene && VG.scene.narration) || '').replace(/<[^>]+>/g, '');
  const toks = text.split(/\s+/).filter(Boolean);
  const v0 = VG.voiceStart || .3, vd = (VG.timing && VG.timing.voice_duration) || Math.max(1, (VG.duration || 6) - .8);
  return toks.map((w, i) => ({ text: w, t0: v0 + vd * i / toks.length, t1: v0 + vd * (i + .9) / toks.length }));
}
KIT.W = () => (VG.words && VG.words.length ? VG.words : (KIT._fw || (KIT._fw = fallbackWords())));
/** index of the first word of `phrase` in the spoken words (nth occurrence) */
KIT.idx = (phrase, nth = 0) => {
  const ph = String(phrase).split(/\s+/).map(normA).filter(Boolean);
  const i = findSeq(KIT.W().map(w => normA(w.text)), ph, nth);
  if (i < 0) console.warn('KIT.at: phrase not found', phrase);
  return i;
};
KIT.at = (phrase, nth = 0) => { const i = KIT.idx(phrase, nth); return i < 0 ? (VG.voiceStart || 0) : KIT.W()[i].t0; };
KIT.atEnd = (phrase, nth = 0) => {
  const i = KIT.idx(phrase, nth), n = String(phrase).split(/\s+/).filter(Boolean).length;
  return i < 0 ? (VG.voiceStart || 0) : KIT.W()[Math.min(KIT.W().length - 1, i + n - 1)].t1;
};

// ---------- headline: screen-fixed, word by word with the voice ----------
/** rows: [[ [display, spokenWordCount, cls], ... ], ...]; starts at `anchor` (spoken phrase) */
KIT.headline = (id, anchor, rows, opt = {}) => ({ id, anchor, rows, opt });
function buildHeadlines(list, host) {
  const W = KIT.W();
  return list.map(h => {
    const fixed = typeof h.anchor === 'number';
    let i = fixed ? -1 : KIT.idx(h.anchor, h.opt.nth || 0), k = 0;
    const el = document.createElement('div');
    el.className = 'khead' + (h.opt.card ? ' kcard' : '') + (h.opt.cls ? ' ' + h.opt.cls : ''); el.id = h.id;
    el.style.top = (h.opt.y ?? 190) / 10 + 'rem';
    el.style.fontSize = (h.opt.size ?? 92) / 10 + 'rem';
    if (h.opt.align === 'center') { el.style.left = '12rem'; el.style.width = '84rem'; el.style.textAlign = 'center'; }
    if (h.opt.left != null) el.style.left = h.opt.left / 10 + 'rem';
    if (h.opt.width != null) el.style.width = h.opt.width / 10 + 'rem';
    el.innerHTML = h.rows.map(row => `<div class="row${row.sub ? ' sub' : ''}">` + row.map(([txt, n, cls]) => {
      const t0 = fixed ? h.anchor + (k++) * .09 : (i >= 0 && W[i] ? W[i].t0 : 0); if (i >= 0) i += (n ?? 1);
      if (txt === '') return '';
      return `<span class="w ${cls || ''}" data-t="${t0.toFixed(3)}">${txt}</span>`;
    }).join(' ') + '</div>').join('');
    host.appendChild(el);
    const spans = [...el.querySelectorAll('.w')];
    return { el, spans, t0: spans.length ? Math.min(...spans.map(s => +s.dataset.t)) : 0, t1: h.opt.until ?? 1e9, card: !!h.opt.card };
  });
}

// ---------- captions (TikTok subtitle dock, same rules as the series) ----------
const MAP = [
  [['trung', 'học', 'cơ', 'sở'], 'THCS'], [['hai', 'phút'], '2 phút'], [['ba', 'cách', 'dùng'], '3 cách dùng'], [['ba', 'nội', 'dung'], '3 nội dung'],
  [['hét', 'nót'], 'HAD NOT'], [['hét'], 'HAD'], [['hẹt'], 'HAD'], [['hed'], 'HAD'], [['hát'], 'HAD'], [['nót'], 'NOT'],
  [['vê', 'ba'], 'V3'], [['vê', 'e', 'đê'], 'V-ed'], [['vê', 'hai'], 'V2'], [['ét'], 'S'],
];
const PAIRS = new Set(['quá khứ', 'khứ hoàn', 'hoàn thành', 'cấu trúc', 'cách dùng', 'dấu hiệu', 'nhận biết', 'chị mai', 'kiến thức', 'động từ',
  'thì quá', 'chủ ngữ', 'công thức', 'khẳng định', 'phủ định', 'nghi vấn', 'đầu câu', 'sử dụng', 'tất cả', 'các em', 'hành động', 'xảy ra', 'bài kiểm',
  'kiểm tra', 'tiếng anh', 'quan trọng', 'xuất hiện', 'thường xuyên', 'bắt đầu', 'đầu tiên', 'nắm trọn', 'phân từ', 'số ít', 'số nhiều',
  'ví dụ', 'tốt nghiệp', 'đại học', 'nguyên nhân', 'kết quả', 'ngữ cảnh', 'thứ tự', 'ôn tập', 'luyện tập', 'theo dõi', 'kỳ thi', 'sắp tới', 'chinh phục',
  'thời điểm', 'xác định', 'cả ngày', 'làm việc', 'rời đi', 'từ khóa', 'cụm từ', 'ghi nhớ', 'chú ý', 'mệnh đề', 'nội dung', 'quá khứ', 'hoàn tất',
  'thường gặp', 'đề nghị', 'học thêm', 'trung học', 'học cơ', 'cơ sở', 'video này', 'nghĩa là', 'năm 2020']);
const low = t => t.toLowerCase().replace(/[.,!?:;"“”()…]/g, '').replace(/\s+/g, ' ');
function buildCaptions() {
  const ws = KIT.W().map(w => Object.assign({}, w));
  if (!ws.length) return [];
  const out = [];
  for (let k = 0; k < ws.length; k++) {
    let hit = null;
    for (const [pat, rep] of MAP) if (pat.every((p, j) => ws[k + j] && norm(ws[k + j].text) === norm(p))) { hit = [pat.length, rep]; break; }
    if (!hit) { out.push(ws[k]); continue; }
    const last = ws[k + hit[0] - 1], punct = (last.text.match(/[.,:;!?]+$/) || [''])[0];
    out.push({ text: hit[1] + punct, t0: ws[k].t0, t1: last.t1, kw: true });
    k += hit[0] - 1;
  }
  for (let k = 0; k + 1 < out.length; k++) {
    const a = out[k], b = out[k + 1];
    const lw = low(a.text).split(' ').pop(), fw = low(b.text).split(' ')[0];
    if (/[.,:;!?]$/.test(a.text) || !PAIRS.has(lw + ' ' + fw) || (a.text + b.text).length > 24) continue;
    out.splice(k, 2, { text: a.text + '\u00A0' + b.text, t0: a.t0, t1: b.t1, kw: a.kw || b.kw });
    k = Math.max(-1, k - 2);
  }
  const len = (a, b) => { let n = 0; for (let k = a; k < b; k++) n += out[k].text.length + 1; return n - 1; };
  const pen = j => { const a = out[j - 1].text, b = out[j].text; if (/[,:;]$/.test(a)) return 0; if (PAIRS.has(low(a).split(' ').pop() + ' ' + low(b).split(' ')[0])) return 40; return 9; };
  const MAX = 38, IDEAL = 26, sents = []; let s0 = 0;
  out.forEach((w, i) => { if (/[.!?]["”]?$/.test(w.text)) { sents.push([s0, i + 1]); s0 = i + 1; } });
  if (s0 < out.length) sents.push([s0, out.length]);
  let segs = [];
  for (const [a, b] of sents) {
    if (len(a, b) <= MAX) { segs.push([a, b]); continue; }
    const n = b - a, best = new Array(n + 1).fill(Infinity), prev = new Array(n + 1).fill(-1); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) {
      const L = len(a + i, a + j); if (L > MAX && j - i > 1) continue;
      const c = best[i] + (L - IDEAL) * (L - IDEAL) / 60 + (j - i <= 2 ? 14 : 0) + (a + j < b ? pen(a + j) : 0);
      if (c < best[j]) { best[j] = c; prev[j] = i; }
    }
    const cut = []; for (let j = n; j > 0; j = prev[j]) cut.unshift([a + prev[j], a + j]);
    segs = segs.concat(cut);
  }
  for (let k = 0; k < segs.length; k++) {
    const [a, b] = segs[k]; if (b - a > 2) continue;
    if (k > 0 && len(segs[k - 1][0], b) <= MAX + 4) { segs[k - 1][1] = b; segs.splice(k, 1); k--; }
    else if (k + 1 < segs.length && len(a, segs[k + 1][1]) <= MAX + 4) { segs[k + 1][0] = a; segs.splice(k, 1); k--; }
  }
  const colour = w => { const t = VG.esc(w.text); if (!w.kw) return t; if (/HAD|V3|V-ed|NOT/.test(w.text)) return `<b class="m">${t}</b>`; if (/phút/.test(w.text)) return `<b class="y">${t}</b>`; return `<b>${t}</b>`; };
  const cues = segs.map(([a, b]) => ({ t0: out[a].t0, t1: out[b - 1].t1, html: out.slice(a, b).map(colour).join(' '), text: out.slice(a, b).map(w => w.text).join(' ') }));
  cues.forEach((c, k) => { const nx = cues[k + 1]; c.t1 = nx ? Math.min(nx.t0, c.t1 + .35) : Math.max(c.t1 + .4, (VG.duration || c.t1) - .05); });
  return cues;
}
KIT.captions = buildCaptions;
KIT.dumpCaptions = () => JSON.stringify(buildCaptions().map(c => ({ t0: c.t0, t1: c.t1, text: c.text })));

// ---------- camera: a world point (x,y) at zoom s is centred on screen (540, 960) ----------
/** moves: [{t, d, x, y, s, e}] applied in order; returns {x,y,s} at time t */
KIT.camera = (start, moves) => t => {
  let c = Object.assign({}, start);
  for (const m of moves) {
    if (t <= m.t) break;
    const k = (m.e || eIO)(prog(t, m.t, m.d));
    const from = Object.assign({}, c);
    c.x = lerp(from.x, m.x ?? from.x, k); c.y = lerp(from.y, m.y ?? from.y, k);
    c.s = Math.exp(lerp(Math.log(from.s), Math.log(m.s ?? from.s), k));
    if (k < 1) { c.moving = k > 0; break; }
  }
  return c;
};
KIT.toScreen = (c, x, y) => ({ x: 540 + (x - c.x) * c.s, y: 960 + (y - c.y) * c.s });

// ---------- page skeleton ----------
const CSS = `
  body { background: #0C3730; }
  #kroot { position: absolute; inset: 0; will-change: transform; }
  #kroot > svg, #kportal > svg { position: absolute; left: 0; top: 0; width: 108rem; height: 192rem; display: block; overflow: visible; }
  #kportal { position: absolute; inset: 0; z-index: 8; }
  svg text { font-family: 'Mont', 'Be Vietnam Pro', sans-serif; }
  .khead { position: absolute; left: 12rem; width: 84rem; z-index: 15; font-family: 'Mont', sans-serif; font-weight: 800;
           line-height: 1.14; letter-spacing: -.2rem; color: #fff; text-shadow: 0 .4rem 0 rgba(4,28,24,.35), 0 1rem 3rem rgba(4,28,24,.55); }
  .khead .row { white-space: nowrap; }
  .khead .w { display: inline-block; opacity: 0; }
  .khead .y { color: #FFE04A; } .khead .m { color: #7FE8C9; } .khead .p { color: #FF8AB3; } .khead .s { font-size: .62em; font-weight: 700; letter-spacing: -.1rem; }
  .khead .row.sub { font-size: .6em; font-weight: 600; letter-spacing: 0; margin-top: .6rem; color: #DDF3EC; }
  .kcard { background: rgba(7,36,30,.94); border: .4rem solid rgba(255,227,138,.85); border-radius: 2.6rem; padding: 2.2rem 3rem 2.4rem;
           box-sizing: border-box; letter-spacing: -.1rem; text-shadow: none; box-shadow: 0 1.6rem 4rem rgba(2,20,16,.55); }
  .kcard .row { white-space: normal; text-wrap: balance; }
  .kcard.ind { background: rgba(26,20,80,.95); border-color: rgba(127,232,201,.85); }
  #kcap { position: absolute; left: 13rem; width: 64rem; bottom: 48.8rem; text-align: center; z-index: 20;
          font: 600 4.6rem/1.3 'Mont', 'Be Vietnam Pro', sans-serif; color: #fff; text-wrap: balance; letter-spacing: -.02rem;
          text-shadow: 0 .2rem .2rem rgba(4,28,24,.7), 0 0 1.8rem rgba(4,28,24,.75), 0 0 .4rem rgba(4,28,24,.9); }
  #kcap b { font-weight: 800; } #kcap .m { color: #8FF2D4; } #kcap .y { color: #FFE04A; }
  #kzone { position: absolute; left: 0; top: 0; width: 108rem; height: 192rem; pointer-events: none; display: none; z-index: 30; }
  body.zone #kzone { display: block; }
`;
const SCENES = {};
KIT.scene = (id, build) => { SCENES[id] = build; };

KIT.run = function (id) {
  id = id || VG.scene.id;
  const build = SCENES[id];
  if (!build) throw new Error('KIT: no scene ' + id);
  VG.subtitles = false;
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}
    <filter id="lblsh" x="-20%" y="-40%" width="140%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#04201B" flood-opacity=".75"/></filter></defs></svg>`);
  const root = document.createElement('div'); root.id = 'kroot'; document.body.appendChild(root);
  const portal = document.createElement('div'); portal.id = 'kportal'; document.body.appendChild(portal);
  const hostH = document.createElement('div'); document.body.appendChild(hostH);
  const cap = document.createElement('div'); cap.id = 'kcap'; cap.className = 'vg-caption-layer'; cap.setAttribute('data-qa-pass', '1'); document.body.appendChild(cap);
  document.body.insertAdjacentHTML('beforeend', `<svg id="kzone" viewBox="0 0 1080 1920"><path d="M120 160H960V840H780V1440H120Z" fill="none" stroke="#ff0" stroke-width="4" stroke-dasharray="16 10"/></svg>`);
  if (/zone/.test(location.search)) document.body.classList.add('zone');
  const K = Object.assign({}, KIT, {
    D: VG.duration, root, portal,
    world: inner => { root.innerHTML = `<svg viewBox="0 0 1080 1920" xmlns="${NS}"><g id="world">${inner}</g></svg>`; return $('world'); },
    deep: inner => { portal.innerHTML = `<svg viewBox="0 0 1080 1920" xmlns="${NS}"><defs><clipPath id="irisClip"><circle id="iris" cx="540" cy="960" r="0"/></clipPath></defs>
      <g id="deepG" clip-path="url(#irisClip)">${inner}</g><circle id="irisRim" cx="540" cy="960" r="0" fill="none" stroke="#7FE8C9" stroke-width="10" opacity="0"/></svg>`; },
  });
  reseed(11 + id.length * 17);
  const spec = build(K);              // { seek(t, cam), camera, headlines }
  const heads = buildHeadlines(spec.headlines || [], hostH);
  const cues = buildCaptions();
  let capIdx = -2;
  window.__setup = async () => {
    await Promise.all([document.fonts.load("800 92px 'Mont'", 'ĐƯỚ'), document.fonts.load("700 40px 'Mont'"), document.fonts.load("600 46px 'Mont'"), document.fonts.load("40px 'Hand'")]);
    await Promise.all([...document.querySelectorAll('image')].map(im => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = im.getAttribute('href'); })));
    document.querySelectorAll('.pill').forEach(g => {
      const tx = g.querySelector('text'), rc = g.querySelector('.pb'), pad = +g.dataset.pad, w = tx.getComputedTextLength() + 2 * pad;
      rc.setAttribute('x', (-w / 2).toFixed(1)); rc.setAttribute('width', w.toFixed(1));
    });
    if (spec.ready) spec.ready();
  };
  VG.addSeek(t => {
    const cam = spec.camera ? spec.camera(t) : { x: 540, y: 960, s: 1 };
    window.__camMoving = !!cam.moving;
    const s = cam.s * (1 + .004 * t);
    $('world').setAttribute('transform', `translate(540 960) scale(${s.toFixed(5)}) translate(${(-cam.x).toFixed(2)} ${(-cam.y).toFixed(2)})`);
    root.querySelectorAll('.mote').forEach(c => {
      const ph = +c.dataset.ph, v = +c.dataset.v, h = +c.dataset.h;
      const yy = +c.dataset.y + ((t * v + ph * 40) % h) * (c.classList.contains('snow') ? 1 : -.35);
      set(c, 'cx', (+c.dataset.x + Math.sin(t * .9 + ph) * 12).toFixed(1)); set(c, 'cy', yy.toFixed(1));
      op(c, .35 + .45 * Math.sin(t * 1.7 + ph * 3) ** 2);
    });
    root.querySelectorAll('.tw').forEach(c => op(c, .55 + .45 * Math.sin(t * 3 + +c.dataset.ph)));
    spec.seek(t, cam);
    root.querySelectorAll('.cull').forEach(g => {
      g.style.opacity = '';
      const r = g.getBoundingClientRect(), area = Math.max(1, r.width * r.height);
      const VW = innerWidth, VH = innerHeight;
      const iw = Math.max(0, Math.min(r.right, VW) - Math.max(r.left, 0)), ih = Math.max(0, Math.min(r.bottom, VH) - Math.max(r.top, 0));
      const f = iw * ih / area;
      g.style.opacity = f >= .999 ? '' : (eIO(prog(f, .75, .249))).toFixed(3);
    });
    heads.forEach(h => {
      const out = (1 - prog(t, h.t1, .25)) * (h.card ? eOut(prog(t, h.t0 - .12, .3)) : 1);
      h.el.style.opacity = out.toFixed(3);
      h.el.style.visibility = out < .005 ? 'hidden' : 'visible';
      h.spans.forEach(sp => {
        const k = eOut(prog(t, +sp.dataset.t - .06, .35));
        sp.style.opacity = k.toFixed(3);
        sp.style.transform = `translateY(${((1 - k) * 2.4).toFixed(2)}rem)`;
      });
    });
    const k = cues.findIndex(c => t >= c.t0 && t < c.t1);
    if (k !== capIdx) { cap.innerHTML = k >= 0 ? cues[k].html : ''; capIdx = k; }
    if (k >= 0) { const a2 = prog(t, cues[k].t0, .12); cap.style.opacity = a2; cap.style.transform = `translateY(${(1 - a2).toFixed(2)}rem)`; }
  });
};
})();
