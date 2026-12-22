/* Mai Tiếng Anh · Video 5 (thì Tương lai đơn) — Kurzgesagt-style kit on the vidgen runtime.
 * Every scene HTML (custom/<id>.html, written by make_scenes.py) loads this file + scenes.js and calls KIT.run().
 * All motion is a pure function of scene time t (VG.addSeek), anchored on the voice's word times (K.at).
 * Layout: 1080x1920 px, TikTok safe zone x 120–960 / y 160–1440, below y 840 nothing past x 780; axis x = 450.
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
const eBack = (x, s = 1.7) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const pop = (t, t0, d = .42, s) => t <= t0 ? 0 : t >= t0 + d ? 1 : eBack(prog(t, t0, d), s);
const bounce = (t, t0, k = 7, w = 22) => t < t0 ? 0 : Math.exp(-k * (t - t0)) * Math.sin(w * (t - t0));
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const reseed = s => { seed = s; };
const $ = id => document.getElementById(id);
const set = (el, k, v) => { el = typeof el === 'string' ? $(el) : el; if (el) el.setAttribute(k, v); };
const tf = (el, x, y, s = 1, r = 0) => set(el, 'transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${Math.max(0, s).toFixed(4)})`);
const op = (el, o) => set(el, 'opacity', clamp(o).toFixed(3));
Object.assign(KIT, { clamp, lerp, prog, eOut, eIn, eIO, eBack, pop, bounce, rnd, reseed, $, set, tf, op, NS });

// ---------- palette ----------
KIT.C = {
  deep: '#0A3B34', deep2: '#06231F', green: '#216151', mint: '#7FE8C9',
  cyan: '#2EE6D6', pink: '#FF4F8B', yel: '#FFE53B', pur: '#8A6CFF', ora: '#FF9A3D', red: '#E8204F', lime: '#7BE36A', white: '#FFFFFF', cream: '#FFFDF6',
};
const C = KIT.C;

// ---------- shared <defs> (one copy per page) ----------
const DEFS = `
  <filter id="softS" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="blur14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
  <filter id="blur30" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="stk" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#062A24" flood-opacity=".45"/></filter>
  <radialGradient id="glowW"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#FFF6C8" stop-opacity=".45"/><stop offset="1" stop-color="#FFF6C8" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowC"><stop offset="0" stop-color="#9DFFF4" stop-opacity=".8"/><stop offset="1" stop-color="#2EE6D6" stop-opacity="0"/></radialGradient>
  <radialGradient id="glowP"><stop offset="0" stop-color="#FF9CC0" stop-opacity=".8"/><stop offset="1" stop-color="#FF4F8B" stop-opacity="0"/></radialGradient>
  <linearGradient id="gY" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF27A"/><stop offset="1" stop-color="#FFC21F"/></linearGradient>
  <linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B5FFF6"/><stop offset="1" stop-color="#3FE3D0"/></linearGradient>
  <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF9CC0"/><stop offset="1" stop-color="#FF4F8B"/></linearGradient>
  <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A18AFF"/><stop offset="1" stop-color="#5B3FD6"/></linearGradient>
  <linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6FFF5"/><stop offset="1" stop-color="#1FC3B2"/></linearGradient>
  <linearGradient id="gV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF27A"/><stop offset="1" stop-color="#FFC21F"/></linearGradient>
  <linearGradient id="gN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8DB6"/><stop offset="1" stop-color="#D42A6B"/></linearGradient>
  <linearGradient id="gPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFDF6"/><stop offset="1" stop-color="#EFE7D6"/></linearGradient>
  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE36A"/><stop offset="1" stop-color="#E09A00"/></linearGradient>
`;

// ---------- building blocks (return SVG strings) ----------
/** layered Kurzgesagt title: soft drop + thick deep outline + (gradient) fill; shrinks to maxw after fonts load */
KIT.ktitle = function (id, txt, x, y, size, fill, outline = C.deep, maxw = 660, opt = {}) {
  const sw = opt.sw ?? Math.round(size * .2);
  const a = `x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="${opt.anchor || 'middle'}" letter-spacing="${opt.ls ?? -1}"`;
  return `<g id="${id}" class="kt" data-maxw="${maxw}" data-size="${size}" data-sw="${sw}">
    <text ${a} dy="${size * .08}" fill="${outline}" stroke="${outline}" stroke-width="${sw}" stroke-linejoin="round" opacity=".55" filter="url(#softS)">${txt}</text>
    <text class="main" ${a} fill="${fill}" stroke="${outline}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke">${txt}</text>
  </g>`;
};
/** rectangular label (Kurzgesagt tag); width measured after fonts load. opt: q (?), ok (✓), no (✗), r, w, pad */
KIT.tag = function (id, txt, size, fill, ink, opt = {}) {
  const badge = opt.q ? `<g class="q"><circle r="23" fill="${C.yel}" stroke="${C.deep}" stroke-width="4"/><text x="0" y="11" font-size="32" font-weight="900" text-anchor="middle" fill="${C.deep}">?</text></g>`
    : opt.ok ? `<g class="q"><circle r="23" fill="${C.lime}" stroke="${C.deep}" stroke-width="4"/><path d="M-10 1 L-3 8 L11 -7" stroke="${C.deep}" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`
    : opt.no ? `<g class="q"><circle r="23" fill="${C.red}" stroke="${C.deep}" stroke-width="4"/><path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="#fff" stroke-width="5.5" stroke-linecap="round"/></g>` : '';
  return `<g id="${id}" class="tag" data-pad="${opt.pad ?? Math.round(size * .55)}" data-h="${Math.round(size * (opt.hk ?? 1.5))}" data-r="${opt.r ?? 12}">
    <rect class="sh" fill="#000" opacity=".22" filter="url(#softS)"/>
    <rect class="bg" fill="${fill}" ${opt.stroke ? `stroke="${opt.stroke}" stroke-width="5"` : ''}/>
    <rect class="hi" fill="#fff" opacity=".16"/>
    <text x="0" y="${(size * .35).toFixed(1)}" font-size="${size}" font-weight="${opt.w ?? 800}" text-anchor="middle" fill="${ink}" letter-spacing="-.5" ${opt.font ? `font-family="${opt.font}"` : ''}>${txt}</text>
    ${badge}
  </g>`;
};
/** white speech bubble with tail (dir: 'bl','br','b') */
KIT.bubble = function (id, txt, size = 46, opt = {}) {
  return `<g id="${id}" class="bub" data-size="${size}" data-tail="${opt.tail || 'b'}">
    <path class="sh" fill="#000" opacity=".2" filter="url(#softS)" transform="translate(0 10)"/>
    <path class="bg" fill="${opt.fill || '#fff'}"/>
    <text x="0" y="${(size * .35).toFixed(1)}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${opt.ink || '#14121F'}" ${opt.font ? `font-family="${opt.font}"` : ''}>${txt}</text>
  </g>`;
};
/** example-sentence card: white rounded card, English sentence with highlighted spans [[text|class]] */
KIT.card = function (id, sentence, size = 50, opt = {}) {
  const html = sentence.replace(/\[\[(.+?)\|(\w+)\]\]/g, (_, w, c) => `<tspan class="hl-${c}">${w}</tspan>`);
  return `<g id="${id}" class="card" data-pad="${opt.pad ?? 40}" data-h="${Math.round(size * 1.9)}" data-maxw="${opt.maxw || 660}">
    <rect class="sh" fill="#000" opacity=".25" filter="url(#softS)"/>
    <rect class="bg" fill="${opt.fill || C.cream}"/>
    <rect class="hb" fill="${opt.edge || C.cyan}"/>
    <text x="0" y="${(size * .36).toFixed(1)}" font-size="${size}" font-weight="700" text-anchor="middle" fill="#14213D">${html}</text>
  </g>`;
};
KIT.rays = (n, R, fill, o) => Array.from({ length: n }, (_, i) => {
  const a0 = i * 2 * Math.PI / n, a1 = a0 + Math.PI / n;
  return `<path d="M0 0 L${(R * Math.cos(a0)).toFixed(0)} ${(R * Math.sin(a0)).toFixed(0)} L${(R * Math.cos(a1)).toFixed(0)} ${(R * Math.sin(a1)).toFixed(0)} Z" fill="${fill}" opacity="${o}"/>`;
}).join('');
KIT.star4 = k => `M0 ${-k}Q0 0 ${k} 0Q0 0 0 ${k}Q0 0 ${-k} 0Q0 0 0 ${-k}Z`;
KIT.sparkles = function (n, box, col = '#FFFBE0') {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = box[0] + rnd() * (box[2] - box[0]), y = box[1] + rnd() * (box[3] - box[1]), k = 8 + rnd() * 14;
    s += `<path class="spk" data-ph="${(rnd() * 6.28).toFixed(2)}" data-x="${x.toFixed(0)}" data-y="${y.toFixed(0)}" d="${KIT.star4(k)}" fill="${col}"/>`;
  }
  return s;
};
KIT.stars = function (n, h = 1920, col = '#E8FFF8') {
  let s = '';
  for (let i = 0; i < n; i++) s += `<circle class="tw" data-ph="${(rnd() * 6.28).toFixed(2)}" cx="${(rnd() * 1080).toFixed(0)}" cy="${(rnd() * h).toFixed(0)}" r="${(1.2 + rnd() * 2.6).toFixed(1)}" fill="${col}"/>`;
  return s;
};
/** sticker of chị Mai: origin at the feet (bottom centre); keeps the white sticker outline, adds a Kurzgesagt drop shadow */
KIT.sticker = (id, file, h) => {
  const asp = (KIT.STICKERS[file] || [1, 1.4]);
  const w = Math.round(h * asp[0] / asp[1]);
  return `<g id="${id}"><ellipse cx="0" cy="4" rx="${(w * .45).toFixed(0)}" ry="${(h * .05).toFixed(0)}" fill="#062A24" opacity=".45" filter="url(#softS)"/><image href="${PROJ}/media/stickers/${file}" x="${-w / 2}" y="${-h}" width="${w}" height="${h}" filter="url(#stk)"/></g>`;
};
KIT.STICKERS = { 'mai-kinh.png': [536, 742], 'mai-tui-xach.png': [353, 669], 'mai-thuoc.png': [479, 658], 'mai-ban-hoc.png': [582, 859], 'mai-cong-chua.png': [662, 653], 'mai-qua-noel.png': [549, 660] };
/** gradient background helpers */
KIT.sunburst = (id, cx, cy, stops, n = 24) => `
  <defs><radialGradient id="${id}" cx="${(cx / 1080).toFixed(3)}" cy="${(cy / 1920).toFixed(3)}" r=".8">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient></defs>
  <rect width="1080" height="1920" fill="url(#${id})"/>
  <g class="rays" data-cx="${cx}" data-cy="${cy}" transform="translate(${cx} ${cy})">${KIT.rays(n, 2600, '#FFFFFF', .075)}</g>
  <circle cx="${cx}" cy="${cy}" r="420" fill="url(#glowW)" opacity=".5"/>`;
KIT.vgrad = (id, stops) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs><rect width="1080" height="1920" fill="url(#${id})"/>`;

// ---------- layout passes (after fonts load) ----------
function rr(el, x, y, w, h, r) { set(el, 'x', x); set(el, 'y', y); set(el, 'width', w); set(el, 'height', h); set(el, 'rx', r); }
KIT.layout = function (root) {
  root.querySelectorAll('.kt').forEach(g => {
    const w = g.querySelector('text.main').getComputedTextLength(), maxw = +g.dataset.maxw;
    if (w <= maxw) return;
    const k = maxw / w;
    g.querySelectorAll('text').forEach(t => { set(t, 'font-size', (+g.dataset.size * k).toFixed(1)); set(t, 'stroke-width', (+g.dataset.sw * k).toFixed(1)); });
  });
  root.querySelectorAll('.tag').forEach(g => {
    const tx = g.querySelector('text'), pad = +g.dataset.pad, h = +g.dataset.h, r = +g.dataset.r;
    const w = tx.getComputedTextLength() + pad * 2;
    rr(g.querySelector('.sh'), -w / 2, -h / 2 + 8, w, h, r); rr(g.querySelector('.bg'), -w / 2, -h / 2, w, h, r);
    rr(g.querySelector('.hi'), -w / 2 + 8, -h / 2 + 6, w - 16, h * .28, 6);
    const q = g.querySelector('.q'); if (q) { q.dataset.b = `translate(${w / 2 + 4} ${-h / 2 - 4})`; set(q, 'transform', q.dataset.b); }
    g.dataset.w = w;
  });
  root.querySelectorAll('.bub').forEach(g => {
    const tx = g.querySelector('text'), size = +g.dataset.size, w = tx.getComputedTextLength() + size * 1.3, h = size * 1.9, r = h / 2;
    const L = -w / 2, R = w / 2, T = -h / 2, B = h / 2, tail = g.dataset.tail;
    const tx0 = tail === 'bl' ? L + w * .22 : tail === 'br' ? R - w * .22 : 0, dir = tail === 'bl' ? -1 : 1;
    const d = `M${L + r} ${T} H${R - r} A${r} ${r} 0 0 1 ${R - r} ${B} H${tx0 + 26} L${tx0 + dir * 34} ${B + 46} L${tx0 - 26} ${B} H${L + r} A${r} ${r} 0 0 1 ${L + r} ${T} Z`;
    g.querySelectorAll('path').forEach(p => set(p, 'd', d));
    g.dataset.w = w;
  });
  root.querySelectorAll('.card').forEach(g => {
    const tx = g.querySelector('text'), pad = +g.dataset.pad, h = +g.dataset.h;
    let tw = tx.getComputedTextLength();
    const maxw = (+g.dataset.maxw || 660) - pad * 2;
    if (tw > maxw) { set(tx, 'font-size', (parseFloat(tx.getAttribute('font-size')) * maxw / tw).toFixed(1)); tw = maxw; }
    const w = tw + pad * 2;
    rr(g.querySelector('.sh'), -w / 2, -h / 2 + 10, w, h, 22); rr(g.querySelector('.bg'), -w / 2, -h / 2, w, h, 22);
    rr(g.querySelector('.hb'), -w / 2, -h / 2, 14, h, 7);
    g.dataset.w = w;
  });
};

// ---------- timing: phrase anchors on the real voice ----------
const norm = s => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
/** time (scene seconds) when `phrase` is spoken; falls back to its position in the narration text */
KIT.at = function (phrase, nth = 0) {
  const ph = String(phrase).split(/\s+/).map(norm).filter(Boolean);
  const w = (VG.words || []).map(x => norm(x.text));
  let hit = 0;
  for (let i = 0; i + ph.length <= w.length; i++) {
    let ok = true;
    for (let j = 0; j < ph.length; j++) if (w[i + j] !== ph[j]) { ok = false; break; }
    if (ok && hit++ === nth) return VG.words[i].t0;
  }
  const text = String(VG.scene.narration || '').replace(/<[^>]+>/g, '');
  const toks = text.split(/\s+/).map(norm).filter(Boolean);
  let idx = -1, h2 = 0;
  for (let i = 0; i + ph.length <= toks.length; i++) {
    let ok = true;
    for (let j = 0; j < ph.length; j++) if (toks[i + j] !== ph[j]) { ok = false; break; }
    if (ok && h2++ === nth) { idx = i; break; }
  }
  const v0 = VG.voiceStart || 0, vd = (VG.timing && VG.timing.voice_duration) || Math.max(1, (VG.duration || 6) - .6);
  if (idx < 0) { console.warn('KIT.at: phrase not found', phrase); return v0; }
  return v0 + vd * idx / Math.max(1, toks.length);
};
/** end time of the spoken phrase */
KIT.atEnd = function (phrase, nth = 0) {
  const t0 = KIT.at(phrase, nth), n = String(phrase).split(/\s+/).filter(Boolean).length;
  const ws = VG.words || [];
  const i = ws.findIndex(w => Math.abs(w.t0 - t0) < 1e-6);
  return i >= 0 && ws[i + n - 1] ? ws[i + n - 1].t1 : t0 + .3 * n;
};

// ---------- captions: written forms for phonetic voice spellings + sentence-aware cues ----------
const MAP = [
  [['trung', 'học', 'cơ', 'sở'], 'THCS'],
  [['uiu', 'nót'], 'WILL NOT'], [['uyl', 'nót'], 'WILL NOT'], [['guyl', 'nót'], 'WILL NOT'],
  [['hai', 'phút'], '2 phút'], [['ba', 'cách', 'dùng'], '3 cách dùng'],
  [['e', 'ét'], 'ES'], [['e', 'đê'], 'ED'], [['ét'], 'S'],
  [['uiu'], 'WILL'], [['uyl'], 'WILL'], [['guyl'], 'WILL'], [['will'], 'WILL'],
  [['uôn'], 'WON’T'], [['guôn'], 'WON’T'], [['wont'], 'WON’T'],
  [['nót'], 'NOT'], [['vê'], 'V'],
];
const PAIRS = new Set(['tương lai', 'lai đơn', 'cấu trúc', 'cách dùng', 'dấu hiệu', 'nhận biết', 'chị mai', 'kiến thức', 'động từ', 'nguyên mẫu',
  'chủ ngữ', 'công thức', 'khẳng định', 'phủ định', 'nghi vấn', 'đầu câu', 'sử dụng', 'tất cả', 'các em', 'hành động', 'sự việc', 'xảy ra',
  'quyết định', 'thời điểm', 'lời hứa', 'lời đề', 'đề nghị', 'dự đoán', 'ví dụ', 'ngày mai', 'tuần tới', 'tháng tới', 'năm tới',
  'một ngày', 'ngày nào', 'nào đó', 'cụm từ', 'thường gặp', 'chú ý', 'ghi nhớ', 'điện thoại', 'nghe máy', 'bài tập', 'về nhà', 'thăm bà',
  'ôn tập', 'luyện tập', 'thường xuyên', 'theo dõi', 'kỳ thi', 'sắp tới', 'chinh phục', 'quan trọng', 'tiếng anh', 'nhầm lẫn', 'ôn lại',
  'toàn bộ', 'viết tắt', 'tạo thành', 'cách sử', 'cách sử dụng', 'trọng tâm', 'hệ thống', 'ôn thi', 'hiệu quả', 'chính xác', 'ghi nhớ nhanh', 'thì này', 'bài tập', 'có nghĩa', 'nghĩa là', 'có nghĩa là', 'will not', 'next week', 'next month', 'next year', 'in the', 'the future', 'i think', 'i hope',
  'i believe', 'the phone', 'answer it', 'is ringing', 'my grandmother', 'with your', 'your homework', 'help you']);
const low = t => t.toLowerCase().replace(/[.,!?:;"“”()…]/g, '').replace(/\s+/g, ' ');
function buildCaptions() {
  const ws = (VG.words || []).map(w => Object.assign({}, w));
  if (!ws.length) return [];
  const out = [];
  for (let k = 0; k < ws.length; k++) {
    let hit = null;
    for (const [pat, rep] of MAP) if (pat.every((p, j) => ws[k + j] && norm(ws[k + j].text) === norm(p))) { hit = [pat.length, rep]; break; }
    if (!hit) { out.push(ws[k]); continue; }
    const last = ws[k + hit[0] - 1], punct = (last.text.match(/[.,:;!?]+$/) || [''])[0];
    const lead = (ws[k].text.match(/^[“"(]+/) || [''])[0];
    let rep = hit[1];
    if (/^[A-ZĐ]/.test(ws[k].text) && rep === 'WILL') rep = 'WILL';
    out.push({ text: lead + rep + punct, t0: ws[k].t0, t1: last.t1, kw: true });
    k += hit[0] - 1;
  }
  for (let k = 0; k + 1 < out.length; k++) {
    const a = out[k], b = out[k + 1];
    if (/[.,:;!?]$/.test(a.text) || !PAIRS.has(low(a.text) + ' ' + low(b.text))) continue;
    out.splice(k, 2, { text: a.text + '\u00A0' + b.text, t0: a.t0, t1: b.t1, kw: a.kw || b.kw });
    k = Math.max(-1, k - 2);
  }
  const isEn = t => /^[A-Za-z0-9'’\/.\u00A0-]+[.,!?:;]*$/.test(t);
  const len = (a, b) => { let n = 0; for (let k = a; k < b; k++) n += out[k].text.length + 1; return n - 1; };
  const pen = j => {
    const a = out[j - 1].text, b = out[j].text;
    if (/[,:;]$/.test(a)) return 0;
    if (PAIRS.has(low(a) + ' ' + low(b))) return 40;
    if (isEn(a) && isEn(b)) return /[.,!?]$/.test(b) && !(out[j + 1] && isEn(out[j + 1].text)) ? 30 : 12; // don't strand the last word of an English run
    return 9;
  };
  const MAX = 38, IDEAL = 26;
  const sents = []; let s0 = 0;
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
    const [a, b] = segs[k];
    if (b - a > 2) continue;
    if (k > 0 && len(segs[k - 1][0], b) <= MAX + 4) { segs[k - 1][1] = b; segs.splice(k, 1); k--; }
    else if (k + 1 < segs.length && len(a, segs[k + 1][1]) <= MAX + 4) { segs[k + 1][0] = a; segs.splice(k, 1); k--; }
  }
  const colour = w => {
    const t = VG.esc(w.text);
    if (!w.kw) return t;
    if (/WON|NOT/.test(w.text)) return `<b class="p">${t}</b>`;
    if (/WILL/.test(w.text)) return `<b class="c">${t}</b>`;
    if (/phút/.test(w.text)) return `<b class="y">${t}</b>`;
    return `<b>${t}</b>`;
  };
  const cues = segs.map(([a, b]) => ({ t0: out[a].t0, t1: out[b - 1].t1, html: out.slice(a, b).map(colour).join(' '), text: out.slice(a, b).map(w => w.text).join(' ') }));
  cues.forEach((c, k) => { const nx = cues[k + 1]; c.t1 = nx ? Math.min(nx.t0, c.t1 + .35) : Math.max(c.t1 + .4, (VG.duration || c.t1) - .05); });
  return cues;
}
KIT.captions = buildCaptions;

// ---------- page skeleton + camera ----------
const CSS = `
  body { background: #0A3B34; }
  #kroot { position: absolute; inset: 0; transform-origin: 450px 900px; will-change: transform, filter; }
  #kroot > svg { position: absolute; inset: 0; display: block; }
  svg text { font-family: 'Mont', 'Be Vietnam Pro', sans-serif; }
  #kcap { position: absolute; left: 130px; width: 640px; bottom: 488px; text-align: center; z-index: 20;
          font: 600 46px/1.3 'Mont', 'Be Vietnam Pro', sans-serif; color: #fff; text-wrap: balance; letter-spacing: -.2px;
          text-shadow: 0 2px 2px rgba(4,28,24,.6), 0 0 18px rgba(4,28,24,.6); }
  #kcap b { font-weight: 800; } #kcap .c { color: #6FF5E6; } #kcap .p { color: #FF7DAE; } #kcap .y { color: #FFE53B; }
  .hl-c { fill: #0FA897; font-weight: 900; } .hl-p { fill: #E8205F; font-weight: 900; } .hl-y { fill: #D99800; font-weight: 900; } .hl-u { text-decoration: underline; }
  #kzone { position: absolute; inset: 0; pointer-events: none; display: none; z-index: 30; }
  body.zone #kzone { display: block; }
`;
/** enter/exit camera moves; next scene's enter mirrors the previous scene's exit so the cut reads as one move */
const MOVES = {
  push: { in: k => ({ s: lerp(1.25, 1, k), blur: (1 - k) * 14 }), out: k => ({ s: 1 + k * 1.3, blur: k * 20 }) },
  up: { in: k => ({ y: (1 - k) * 760, blur: (1 - k) * 16 }), out: k => ({ y: -k * 760, blur: k * 16 }) },
  left: { in: k => ({ x: (1 - k) * 700, blur: (1 - k) * 16 }), out: k => ({ x: -k * 700, blur: k * 16 }) },
  zoom: { in: k => ({ s: lerp(.8, 1, k), blur: (1 - k) * 12 }), out: k => ({ s: 1 - k * .2, blur: k * 12 }) },
  none: { in: () => ({}), out: () => ({}) },
};

/** register a scene: build(K) writes K.svg(...) and returns a seek function f(t) */
const SCENES = {};
KIT.scene = (id, opts, build) => { SCENES[id] = { opts, build }; };

KIT.run = function (id) {
  id = id || VG.scene.id;
  const def = SCENES[id] || SCENES[(VG.scene.data || {}).scene];
  if (!def) throw new Error('KIT: no scene ' + id);
  VG.subtitles = false;
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${DEFS}</defs></svg>`);
  const root = document.createElement('div'); root.id = 'kroot'; document.body.appendChild(root);
  const cap = document.createElement('div'); cap.id = 'kcap'; document.body.appendChild(cap);
  document.body.insertAdjacentHTML('beforeend', `<svg id="kzone" viewBox="0 0 1080 1920"><path d="M120 160H960V840H780V1440H120Z" fill="none" stroke="#ff0" stroke-width="4" stroke-dasharray="16 10"/></svg>`);
  if (/zone/.test(location.search)) document.body.classList.add('zone');
  const K = Object.assign({}, KIT, {
    D: VG.duration, V0: VG.voiceStart, V1: VG.voiceEnd,
    svg: inner => { root.innerHTML = `<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="${NS}">${inner}</svg>`; return root.firstChild; },
    root,
  });
  reseed(7 + id.length * 13);
  const seekFn = def.build(K);
  const o = Object.assign({ enter: 'push', exit: 'push', drift: .006, ox: 450, oy: 900 }, def.opts || {});
  const cues = buildCaptions();
  let capIdx = -2;
  window.__setup = async () => {
    await Promise.all([document.fonts.load("900 100px 'Mont'", 'ĐƯỚ'), document.fonts.load("600 46px 'Mont'"), document.fonts.load("800 46px 'Mont'"), document.fonts.load("46px 'Hand'")]);
    await Promise.all([...root.querySelectorAll('image')].map(im => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = im.getAttribute('href'); })));
    KIT.layout(root);
    if (typeof K.afterLayout === 'function') K.afterLayout();
  };
  const ENTER = .45, EXIT = Math.min(.42, Math.max(.22, (VG.duration - VG.voiceEnd) + .18));
  VG.addSeek(t => {
    const D = VG.duration;
    const kin = eOut(prog(t, 0, ENTER)), kout = eIn(prog(t, D - EXIT, EXIT));
    const a = o.enter === 'cut' ? {} : (MOVES[o.enter] || MOVES.push).in(kin);
    const b = o.exit === 'cut' ? {} : (MOVES[o.exit] || MOVES.push).out(kout);
    const s = (a.s ?? 1) * (b.s ?? 1) * (1 + t * o.drift), x = (a.x || 0) + (b.x || 0), y = (a.y || 0) + (b.y || 0), blur = (a.blur || 0) + (b.blur || 0);
    root.style.transformOrigin = `${o.ox}px ${o.oy}px`;
    root.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
    root.style.filter = blur > .3 ? `blur(${blur.toFixed(1)}px)` : 'none';
    // ambient life
    root.querySelectorAll('.tw').forEach(c => op(c, .5 + .45 * Math.sin(t * 2.4 + +c.dataset.ph)));
    root.querySelectorAll('.spk').forEach(p => {
      const k = .5 + .5 * Math.sin(t * 3.1 + +p.dataset.ph);
      set(p, 'transform', `translate(${p.dataset.x} ${p.dataset.y}) rotate(${(t * 40 + +p.dataset.ph * 30).toFixed(1)}) scale(${(.35 + .75 * k).toFixed(3)})`); op(p, .25 + .75 * k);
    });
    root.querySelectorAll('.rays').forEach(r => set(r, 'transform', `translate(${r.dataset.cx} ${r.dataset.cy}) rotate(${(t * 4 * (+r.dataset.dir || 1)).toFixed(2)})`));
    seekFn(t);
    // captions
    const k = cues.findIndex(c => t >= c.t0 && t < c.t1);
    if (k !== capIdx) { cap.innerHTML = k >= 0 ? cues[k].html : ''; capIdx = k; }
    if (k >= 0) { const a2 = prog(t, cues[k].t0, .12); cap.style.opacity = a2; cap.style.transform = `translateY(${((1 - a2) * 10).toFixed(1)}px)`; }
  });
};
// SRT helper for make_scenes.py --srt (node-free): expose captions on window for the snapshot tool
KIT.dumpCaptions = () => JSON.stringify(buildCaptions().map(c => ({ t0: c.t0, t1: c.t1, text: c.text })));
})();
