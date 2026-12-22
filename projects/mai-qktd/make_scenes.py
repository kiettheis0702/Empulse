"""Build every scene page of `mai-qktd` (style C, "vở ghi chú") and keep the project files in sync.

- writes custom/<id>.html for all 17 scenes (hook comes from styles/hook-note.src.html)
- updates project.json scenes[].images / sfx_cues (narration is never touched: the voice cache is keyed on it)
- writes draft.json: same scenes, temporary Edge voice, slug mai-qktd-draft (until Codex delivers the studio voice)

Usage:  python projects/mai-qktd/make_scenes.py
"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
COMMON = (HERE / "styles" / "_common.js").read_text(encoding="utf-8")
SUBS = (HERE / "styles" / "_subs.js").read_text(encoding="utf-8")

CSS = r"""
  :root {
    --ink: #124036; --ink2: #2B7A62; --paper: #FBF6E9; --hl: #FFE45C; --red: #E2574A; --mint: #BFF0D4; --green: #2E9B67;
    --vg-sub-color: #F4F1E6; --vg-sub-accent: #FFE45C; --vg-sub-size: 4.4rem; --vg-sub-weight: 800;
    --vg-sub-bg: transparent; --vg-sub-shadow: none; --vg-sub-dim: .6;
  }
  body { background: radial-gradient(circle at 30% 20%, #23705C, #124036 60%, #0C3730); }
  .desk { position: absolute; inset: 0; background-image: radial-gradient(rgba(244,241,230,.08) 1.5px, transparent 1.5px); background-size: 3rem 3rem; }
  .page { position: absolute; left: 6rem; right: 6rem; top: 10.5rem; bottom: 40rem; border-radius: 1.4rem; background-color: var(--paper);
    background-image: linear-gradient(rgba(33,97,81,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(33,97,81,.13) 1px, transparent 1px);
    background-size: 3.6rem 3.6rem; box-shadow: 0 3rem 7rem rgba(0,0,0,.45); transform: rotate(-.6deg); }
  .page::before { content: ''; position: absolute; left: 4.4rem; top: 0; bottom: 0; width: .35rem; background: rgba(226,87,74,.55); }
  .rings { position: absolute; left: 10rem; right: 10rem; top: 8.6rem; display: flex; justify-content: space-between; }
  .rings i { width: 2.4rem; height: 4.6rem; border-radius: 1.2rem; background: linear-gradient(90deg, #8A8F8C, #E6E8E6 45%, #7A7F7C); box-shadow: 0 .4rem .6rem rgba(0,0,0,.35); }
  svg.ink { position: absolute; left: 0; top: 0; width: 108rem; height: 192rem; overflow: visible; pointer-events: none; }
  #stage { position: absolute; inset: 0; }

  /* subtitle dock: same edges as the content column x 12–78rem, bottom at y 144rem */
  #vg-subs { left: 12rem; right: 30rem; bottom: 48rem; height: 12.6rem; padding: 0 2.6rem; box-sizing: border-box; align-items: center;
    background: var(--ink); border-radius: 1.6rem; box-shadow: 0 1.2rem 2.4rem rgba(0,0,0,.25); }
  .vg-cue { text-wrap: balance; padding: 0; background: transparent; line-height: 1.24; }

  .sec { position: absolute; left: 12rem; top: 16.4rem; font: 400 4.2rem/1 'Pangolin'; color: var(--ink2); }
  .chip { position: absolute; right: 12rem; top: 15.6rem; font: 800 3.2rem/1 'Be Vietnam Pro'; padding: 1rem 1.8rem; border-radius: 1rem;
    background: var(--ink); color: var(--paper); rotate: 2deg; }
  .rule { position: absolute; left: 12rem; width: 84rem; font: 900 6.2rem/1.22 'Be Vietnam Pro'; letter-spacing: -.02em; color: var(--ink); text-wrap: balance; }
  mark { color: inherit; background: linear-gradient(transparent 52%, var(--hl) 52%, var(--hl) 92%, transparent 92%) no-repeat 0 0 / 0% 100%;
    animation: hlIn .5s both; padding: 0 .08em; white-space: nowrap; }
  mark.g { background-image: linear-gradient(transparent 52%, rgba(79,191,138,.55) 52%, rgba(79,191,138,.55) 92%, transparent 92%); }
  mark.r { background-image: linear-gradient(transparent 52%, rgba(226,87,74,.35) 52%, rgba(226,87,74,.35) 92%, transparent 92%); }
  .num { position: absolute; width: 13rem; height: 13rem; border: .5rem solid var(--ink); border-radius: 50%; box-sizing: border-box;
    display: grid; place-items: center; font: 400 8rem/1 'Pangolin'; color: var(--ink); animation: pop .45s cubic-bezier(.2,1.5,.4,1) both, fade .3s forwards; }
  .lab { position: absolute; font: 400 4.4rem/1.1 'Pangolin'; color: var(--ink2); white-space: nowrap; }
  .lab.c { translate: -50% 0; } .lab.g { color: var(--green); } .lab.r { color: var(--red); } .lab.big { font-size: 5.4rem; }
  .ico { position: absolute; }
  .pin { position: absolute; width: 1.2rem; height: 12rem; border-radius: .6rem; background: var(--c); animation: pinDrop .45s cubic-bezier(.3,1.5,.5,1) both; }
  .pin::before { content: ''; position: absolute; left: -1.5rem; top: -2.4rem; width: 4.2rem; height: 4.2rem; border-radius: 50%; background: var(--c); box-shadow: inset -.6rem -.6rem 0 rgba(0,0,0,.18); }
  .note { position: absolute; display: grid; place-items: center; height: 11rem; box-sizing: border-box; font: 800 4.8rem/1 'Be Vietnam Pro'; color: var(--ink);
    box-shadow: .4rem .8rem 1.4rem rgba(0,0,0,.18); animation: slap .4s cubic-bezier(.2,1.5,.4,1) both; white-space: nowrap; }
  .note.s { background: #fff; rotate: -3deg; } .note.be { background: #FFE680; rotate: 2deg; } .note.v { background: var(--mint); rotate: -2deg; }
  .note.no { background: #FFC9BF; rotate: 3deg; } .note.slot { background: transparent; box-shadow: none; border: .35rem dashed rgba(18,64,54,.4); rotate: 0deg; animation: fadeIn .4s both; }
  .note.dim { animation: slap .4s cubic-bezier(.2,1.5,.4,1) both, dim .4s forwards; }
  .plus { position: absolute; font: 400 5.4rem/11rem 'Pangolin'; color: var(--ink2); animation: fadeIn .3s both; }
  .kinds { position: absolute; left: 12rem; top: 23.5rem; display: flex; gap: 1.8rem; }
  .kind { font: 800 3.6rem/1 'Be Vietnam Pro'; padding: 1.4rem 2.2rem; border-radius: 1.2rem; border: .3rem solid rgba(18,64,54,.3); color: rgba(18,64,54,.55);
    animation: fadeIn .35s both; }
  .kind.on { animation: fadeIn .35s both, kindOn .35s both; }
  .card { position: absolute; border-radius: 1.4rem; padding: 3.4rem 2.6rem 2.4rem; box-sizing: border-box; box-shadow: .4rem .8rem 1.6rem rgba(0,0,0,.12);
    animation: slap .4s cubic-bezier(.2,1.4,.4,1) both; }
  .card p { margin: 0; font: 700 4.2rem/1.3 'Be Vietnam Pro'; color: var(--ink); }
  .card .tag { position: absolute; left: 2rem; top: -2.2rem; font: 800 2.8rem/1 'Be Vietnam Pro'; padding: 1rem 1.6rem; border-radius: .8rem; background: var(--ink); color: var(--paper); }
  .card.ex { background: #FFFDF6; border: .3rem solid rgba(18,64,54,.18); }
  .card.bad { padding-right: 19rem; }
  .card.bad { background: #FFF1EE; border: .3rem solid rgba(226,87,74,.5); } .card.bad .tag { background: var(--red); }
  .card.good { background: #EEFBF3; border: .3rem solid rgba(46,155,103,.5); } .card.good .tag { background: var(--green); }
  .card .stamp { position: absolute; right: 2.4rem; top: 50%; margin-top: -3.4rem; font: 900 4.4rem/1 'Be Vietnam Pro'; color: var(--red); border: .5rem solid var(--red);
    border-radius: 1rem; padding: .8rem 1.4rem; rotate: -12deg; animation: stampIn .35s cubic-bezier(.2,1.6,.4,1) both; }
  .card .stamp.ok { color: var(--green); border-color: var(--green); }
  ins { text-decoration: none; color: var(--green); border-bottom: .5rem solid var(--green); }
  .card b.r { color: var(--red); text-decoration: line-through; text-decoration-thickness: .5rem; }
  .tip { position: absolute; background: #FFE680; padding: 2.4rem 2.6rem; box-sizing: border-box; font: 400 4.4rem/1.2 'Pangolin'; color: var(--ink); rotate: -2deg;
    box-shadow: .4rem .8rem 1.4rem rgba(0,0,0,.16); animation: slap .4s cubic-bezier(.2,1.5,.4,1) both; }
  .tip.r { background: #FFC9BF; rotate: 1.5deg; } .tip.g { background: var(--mint); }
  .etag { position: absolute; font: 700 4.4rem/1 'Be Vietnam Pro'; color: var(--ink); background: #fff; padding: 1.6rem 2.4rem; border-radius: 1rem;
    border-left: 1rem solid var(--green); box-shadow: .3rem .6rem 1.2rem rgba(0,0,0,.12); white-space: nowrap; animation: slideIn .4s cubic-bezier(.2,1.3,.4,1) both; }
  .row { position: absolute; left: 12rem; display: flex; align-items: center; gap: 2.2rem; font: 400 5.4rem/1 'Pangolin'; color: var(--ink); white-space: nowrap; animation: write .35s both; }
  .row svg { width: 5.4rem; height: 5.4rem; flex: none; overflow: visible; }
  .btn { position: absolute; left: 12rem; display: flex; align-items: center; gap: 2rem; padding: 2rem 3rem; border-radius: 2rem; font: 800 5rem/1 'Be Vietnam Pro';
    color: var(--paper); background: var(--ink); box-shadow: .4rem .8rem 1.4rem rgba(0,0,0,.2); animation: slap .45s cubic-bezier(.2,1.5,.4,1) both; white-space: nowrap; }
  .btn.alt { background: var(--red); } .btn svg { width: 5.6rem; height: 5.6rem; }
  .stk { position: absolute; animation: stkIn .6s cubic-bezier(.2,1.5,.4,1) both; }
  .stk.swap { animation: stkIn .6s cubic-bezier(.2,1.5,.4,1) both, stkOut .3s ease-in forwards; }
  .stk img { display: block; width: 100%; filter: drop-shadow(0 1rem 1.6rem rgba(0,0,0,.25)); animation: bob 2.6s ease-in-out infinite; }
  .stk .tape { position: absolute; left: 50%; top: -1.4rem; width: 11rem; height: 3.4rem; margin-left: -5.5rem; rotate: -6deg; opacity: .92;
    background: repeating-linear-gradient(90deg, #D9433A 0 1.6rem, #F4F1E6 1.6rem 2.4rem, #2E8B57 2.4rem 4rem, #F4F1E6 4rem 4.8rem); }

  .in { animation: write .45s both; }
  .pop { animation: pop .4s cubic-bezier(.2,1.5,.4,1) both; }
  .inout { animation: write .45s both, fade .3s forwards; }
  @keyframes write { from { opacity: 0; clip-path: inset(-40% 100% -40% -5%); } to { opacity: 1; clip-path: inset(-40% -5% -40% -5%); } }
  @keyframes fade { to { opacity: 0; } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes dim { to { opacity: .3; } }
  @keyframes pop { from { opacity: 0; scale: .4; } to { opacity: 1; scale: 1; } }
  @keyframes slap { from { opacity: 0; scale: 1.4; } to { opacity: 1; scale: 1; } }
  @keyframes slideIn { from { opacity: 0; translate: -4rem 0; } to { opacity: 1; translate: 0 0; } }
  @keyframes hlIn { to { background-size: 100% 100%; } }
  @keyframes kindOn { to { background: var(--ink); color: var(--paper); border-color: var(--ink); } }
  @keyframes pinDrop { from { opacity: 0; translate: 0 -8rem; } to { opacity: 1; translate: 0 0; } }
  @keyframes stampIn { from { opacity: 0; scale: 2.2; } to { opacity: 1; scale: 1; } }
  @keyframes stkIn { from { opacity: 0; translate: 0 5rem; scale: .7; } to { opacity: 1; translate: 0 0; scale: 1; } }
  @keyframes stkOut { to { opacity: 0; scale: .6; } }
  @keyframes bob { 0%, 100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-1rem) rotate(1.5deg); } }
"""

KIT = r"""
const stage = document.getElementById('stage');
const ink = document.getElementById('ink');
(function () { const r = document.getElementById('rings'); for (let i = 0; i < 9; i++) r.appendChild(VG.el('i')); })();
const fx = (t) => (+t).toFixed(3) + 's';
function delays(e, ...ts) { e.style.animationDelay = ts.map(fx).join(', '); return e; }
function el(cls, html, css, t, parent) {
  const e = VG.el('div', cls, html == null ? '' : html);
  if (css) e.style.cssText = css;
  if (t != null) e.style.animationDelay = fx(t);
  (parent || stage).appendChild(e); return e;
}
function marks(root, t0) {
  root.querySelectorAll('mark').forEach((m, i) => { const ph = m.dataset.at; m.style.animationDelay = fx(ph ? at(ph, t0 + i * 0.35) : t0 + i * 0.35); });
}
function sec(label, chip, tChip) { el('sec in', VG.esc(label), '', 0); if (chip) el('chip pop', VG.esc(chip), '', tChip == null ? 0.15 : tChip); }
function rule(html, t, top, tOut) {
  const e = el(tOut != null ? 'rule inout' : 'rule in', html, `top:${top == null ? 23 : top}rem`);
  delays(e, t, ...(tOut != null ? [tOut] : [])); marks(e, t + 0.45); return e;
}
function pen(d, color, w, t, dur) {
  const p = VG.svg('path', { d, stroke: color, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-vg-bg': '1' });
  ink.appendChild(p); drawPath(p, t, dur); return p;
}
function axis(y, t, x0, x1) { x0 = x0 || 120; x1 = x1 || 930; pen(`M${x0} ${y} L${x1} ${y} M${x1 - 30} ${y - 20} L${x1 + 2} ${y} L${x1 - 30} ${y + 21}`, '#124036', 6, t, 0.6); }
function bar(x0, x1, y, t, dur, color, w) { return pen(`M${x0} ${y} L${x1} ${y}`, color || 'rgba(79,191,138,.6)', w || 28, t, dur); }
function pin(x, y, t, label, color, tLab) {
  color = color || '#E2574A';
  el('pin', '', `left:${x / 10 - 0.6}rem;top:${y / 10 - 8.6}rem;--c:${color}`, t);
  if (label) el('lab c in', VG.esc(label), `left:${x / 10}rem;top:${y / 10 + 4.2}rem;color:${color}`, tLab == null ? t + 0.3 : tLab);
}
function lab(text, x, y, t, cls) { return el('lab in ' + (cls || ''), VG.esc(text), `left:${x}rem;top:${y}rem`, t); }
function ico(name, x, y, size, t, color) {
  const e = el('ico pop', '', `left:${x}rem;top:${y}rem;width:${size}rem;height:${size}rem;color:${color || '#124036'}`, t);
  e.appendChild(VG.icon(name, { size: '100%', stroke: 2 })); return e;
}
function card(kind, html, x, y, w, t, tag) {
  const e = el('card ' + kind, '', `left:${x}rem;top:${y}rem;width:${w}rem`, t);
  if (tag) e.appendChild(VG.el('b', 'tag', tag));
  const p = VG.el('p', null, html); e.appendChild(p); marks(p, t + 0.45); return e;
}
function example(html, x, y, w, t) { return card('ex', html, x, y, w, t, 'Ví dụ'); }
function stamp(cardEl, t, ok) { const s = VG.el('div', 'stamp' + (ok ? ' ok' : ''), ok ? 'ĐÚNG' : 'SAI'); s.style.animationDelay = fx(t); cardEl.appendChild(s); }
function tip(html, x, y, w, t, kind) { return el('tip ' + (kind || ''), html, `left:${x}rem;top:${y}rem;width:${w}rem`, t); }
function sticker(cap, x, y, w, t, tOut, tape) {
  const e = el(tOut != null ? 'stk swap' : 'stk', '', `left:${x}rem;top:${y}rem;width:${w}rem`);
  delays(e, t, ...(tOut != null ? [tOut] : []));
  const img = VG.el('img'); img.src = stickerUrl(cap); img.alt = ''; e.appendChild(img);
  if (tape) e.appendChild(VG.el('div', 'tape'));
  return e;
}
/* formula as sticky notes with fixed slots: [{cls, text, x, w, t}] on one row */
function notes(list, y) {
  return list.map((n) => {
    if (n.cls === 'plus') return el('plus', n.text || '+', `left:${n.x}rem;top:${y}rem`, n.t);
    const e = el('note ' + n.cls, VG.esc(n.text || ''), `left:${n.x}rem;top:${y}rem;width:${n.w}rem`);
    delays(e, n.t, ...(n.tDim != null ? [n.tDim] : [])); return e;
  });
}
function kinds(active, tOn) {
  const box = el('kinds', '', '');
  ['Khẳng định', 'Phủ định', 'Nghi vấn'].forEach((k, i) => {
    const e = el('kind' + (i === active ? ' on' : ''), VG.esc(k), i < active ? 'opacity:.55' : '', null, box);
    delays(e, 0.1 + i * 0.1, ...(i === active ? [tOn] : []));
  });
}
function checkRow(label, y, t, tTick) {
  const r = el('row', '', `top:${y}rem`, t);
  const sv = VG.svg('svg', { viewBox: '0 0 54 54' });
  const box = VG.svg('path', { d: 'M6 7 Q27 4 48 6 Q50 27 48 48 Q27 50 5 48 Q4 27 6 7', stroke: '#124036', 'stroke-width': 4, fill: 'none' });
  const tick = VG.svg('path', { d: 'M8 26 L23 44 L60 -8', stroke: '#2E9B67', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  sv.appendChild(box); sv.appendChild(tick); r.appendChild(sv); r.appendChild(VG.el('span', null, VG.esc(label)));
  drawPath(box, t, 0.35); drawPath(tick, tTick == null ? t + 0.4 : tTick, 0.35);
  return r;
}
"""

# ---------------------------------------------------------------- scenes (JS bodies)
S = {}

S["use-1"] = r"""
sec('Phần 1 · Cách dùng');
const tTH = at('trường hợp một', T * 0.35);
rule('Dùng trong <mark>4 trường hợp</mark>', 0.15, 23, tTH - 0.35);
for (let i = 0; i < 4; i++) delays(el('num', String(i + 1), `left:${13 + i * 21}rem;top:42rem`), at('bốn trường hợp', 1.6) + i * 0.15, tTH - 0.35);
el('chip pop', 'TH1', '', tTH);
rule('Hành động <mark>đang xảy ra</mark> tại một thời điểm trong quá khứ', tTH + 0.1);
axis(700, tTH + 0.6);
const tBar = at('đang xảy ra', tTH + 1);
bar(220, 820, 700, tBar, 1.8);
ico('tv', 27, 57, 7, tBar + 0.3, '#2E9B67');
pin(540, 700, at('thời điểm cụ thể', tBar + 1.2), '8 p.m.');
example('At 8 p.m. yesterday, I <mark>was watching</mark> TV.', 12, 89, 44, at('ví dụ', T - 4));
sticker('thuoc', 58, 87, 19, 0.3);
"""

S["use-2"] = r"""
sec('Phần 1 · Cách dùng', 'TH2');
rule('Đang xảy ra thì có hành động khác <mark>xen vào</mark>', 0.15);
axis(700, 0.5);
const tBar = at('đang xảy ra', 0.8), tPin = at('xen vào', tBar + 1.2);
bar(150, 840, 700, tBar, 2.6);
ico('book-open', 16, 57, 7, tBar + 0.2, '#2E9B67');
lab('QK tiếp diễn', 25, 58.6, at('chia quá khứ tiếp diễn', tPin + 1.5), 'g');
pin(620, 700, tPin, 'QK đơn', null, at('chia quá khứ đơn', tPin + 2.5));
ico('phone', 59, 48, 6, tPin + 0.25, '#E2574A');
example('I <mark>was studying</mark> when my mother <mark class="r">called</mark> me.', 12, 89, 44, at('ví dụ', T - 4));
sticker('tuyet-tuan-loc', 58, 86, 19, 0.3);
"""

S["use-3"] = r"""
sec('Phần 1 · Cách dùng', 'TH3');
rule('Hai hành động xảy ra <mark>song song</mark>', 0.15);
const tS = at('song song', 1);
lab('While', 12, 61.6, tS, 'r big');
pen('M296 585 Q272 585 272 612 L272 638 Q272 652 258 652 Q272 652 272 666 L272 692 Q272 718 296 718', '#E2574A', 5, tS, 0.5);
bar(314, 820, 612, tS + 0.1, 1.6);
bar(314, 820, 692, tS + 0.35, 1.6, 'rgba(255,214,77,.8)');
ico('cooking-pot', 84, 57.6, 6.4, tS + 0.4, '#2E9B67');
ico('notebook-pen', 84, 65.6, 6.4, tS + 0.6, '#B8860B');
axis(770, 0.5, 280, 930);
example('<mark>While</mark> I <mark class="g">was cooking</mark>, my sister <mark>was doing</mark> her homework.', 12, 88, 44, at('ví dụ', T - 4.5));
sticker('qua-noel', 58, 89, 20, 0.3);
"""

S["use-4"] = r"""
sec('Phần 1 · Cách dùng', 'TH4');
rule('Kéo dài suốt <mark>một khoảng thời gian</mark>', 0.15);
const tK = at('kéo dài', 0.6);
axis(700, 0.4);
ico('sun', 13, 57, 7, tK, '#E0A100');
ico('moon', 84, 57, 7, tK + 2.2, '#124036');
bar(220, 820, 700, tK + 0.2, 2.6);
const tL = at('liên tục', tK + 2.2);
pen('M220 655 Q220 632 260 632 L480 632 Q520 632 520 612 Q520 632 560 632 L780 632 Q820 632 820 655', '#124036', 4, tL, 0.6);
lab('all day yesterday', 52, 54, tL + 0.3, 'c');
example('They <mark>were working</mark> all day yesterday.', 12, 89, 44, at('ví dụ', T - 4));
sticker('tuyet-mu-nau', 58, 86, 19, 0.3);
"""

FORM_ROW = r"""
const F = (t, tDim) => notes([
  { cls: 's', text: 'S', x: 12, w: 10, t },
  { cls: 'plus', x: 23.4, t: t + 0.1 },
  { cls: 'be', text: 'was/were', x: 28, w: 27, t: t + 0.2, tDim },
  { cls: 'plus', x: 56.4, t: t + 0.3 },
  { cls: 'v', text: 'V-ing', x: 61, w: 19, t: t + 0.4 },
], 40);
"""

S["form-pos"] = FORM_ROW + r"""
sec('Phần 2 · Cấu trúc');
const tK = at('ba dạng câu', 1.2), tF = at('câu khẳng định', tK + 1);
kinds(0, tF);
F(tF + 0.2);
lab('chủ ngữ', 12.5, 55, at('chủ ngữ', tF + 0.8));
lab('to be quá khứ', 41.5, 55, at('tu bi', tF + 1.4), 'c');
lab('động từ + -ing', 70.5, 55, at('đuôi inh', tF + 2), 'c g');
example('She <mark>was reading</mark> a book.', 12, 89, 44, at('ví dụ', T - 3));
sticker('ban-hoc', 58, 85, 20, 0.3);
"""

S["form-neg"] = r"""
sec('Phần 2 · Cấu trúc');
kinds(1, 0.2);
const tN = at('thêm nót', 1.2);
notes([
  { cls: 's', text: 'S', x: 12, w: 9, t: 0.3 },
  { cls: 'plus', x: 22, t: 0.35 },
  { cls: 'be', text: 'was/were', x: 26, w: 25, t: 0.4 },
  { cls: 'plus', x: 52, t: 0.45 },
  { cls: 'slot', x: 56, w: 14, t: 0.5 },
  { cls: 'no', text: 'not', x: 56, w: 14, t: tN },
  { cls: 'plus', x: 71, t: 0.55 },
  { cls: 'v', text: 'V-ing', x: 75, w: 18, t: 0.6 },
], 40);
lab("wasn't / weren't", 63, 55, tN + 0.6, 'c r');
example("She <mark class='r'>wasn't</mark> reading a book.", 12, 89, 44, at('ví dụ', T - 3));
sticker('ban-hoc', 58, 85, 20, 0.3);
"""

S["form-q"] = FORM_ROW.replace("], 40);", "], y);").replace("const F = (t, tDim) =>", "const F = (t, tDim, y) =>") + r"""
sec('Phần 2 · Cấu trúc');
kinds(2, 0.2);
const tQ = at('lên đầu câu', 1.6);
F(0.3, tQ, 36);
notes([
  { cls: 'be', text: 'Was/Were', x: 12, w: 27, t: tQ + 0.15 },
  { cls: 'plus', x: 40.4, t: tQ + 0.25 },
  { cls: 's', text: 'S', x: 45, w: 10, t: tQ + 0.35 },
  { cls: 'plus', x: 56.4, t: tQ + 0.45 },
  { cls: 'v', text: 'V-ing ?', x: 61, w: 23, t: tQ + 0.55 },
], 52.5);
pen('M300 472 Q140 492 170 520', '#E2574A', 5, tQ, 0.4);
const tA = at('trả lời', T - 3);
tip('Yes, she was.', 12, 69, 34, tA + 0.2, 'g');
tip("No, she wasn't.", 49, 69, 38, at('no', tA + 1.2), 'r');
example('<mark>Was</mark> she reading a book?', 12, 89, 44, at('ví dụ', tA - 2));
sticker('ban-hoc', 58, 85, 20, 0.3);
"""

S["signs-1"] = r"""
sec('Phần 3 · Dấu hiệu');
rule('Mốc <mark>thời điểm</mark> trong quá khứ', 0.15);
const t1 = at('at eight', 3), t2 = at('at this time', t1 + 2), t3 = at('vào thời điểm đó', t2 + 2);
el('etag', 'at 8 p.m. yesterday', 'left:12rem;top:40rem', t1);
el('etag', 'at this time last night', 'left:12rem;top:51.5rem', t2);
el('etag', 'at that moment', 'left:12rem;top:63rem', t3);
lab('= vào thời điểm đó', 52, 64.6, t3 + 0.4, 'g');
ico('alarm-clock', 80, 42, 12, t1 + 0.2, '#E2574A');
sticker('kinh', 12, 87, 20, 0.3);
ico('search', 40, 94, 14, 0.6, '#2B7A62');
lab('soi mốc giờ!', 53, 99, 0.9);
"""

S["signs-2"] = r"""
sec('Phần 3 · Dấu hiệu');
const t1 = at('while i was cooking', 2), t2 = at('when my mother called', t1 + 2), t3 = at('all day yesterday', t2 + 2);
el('etag', 'while I was cooking', 'left:12rem;top:23rem', t1); lab('trong khi', 15, 31.6, t1 + 0.3, 'g');
el('etag', 'when my mother called', 'left:12rem;top:38.5rem', t2); lab('khi', 15, 47.1, t2 + 0.3, 'g');
el('etag', 'all day yesterday', 'left:12rem;top:54rem', t3); lab('suốt cả ngày hôm qua', 15, 62.6, t3 + 0.3, 'g');
tip('⚠ when, while: không phải dấu hiệu cố định', 12, 70.5, 64, at('lưu ý', t3 + 2), 'r');
sticker('tuyet-mu-hong', 12, 87, 19, 0.3);
tip('Đọc kỹ ngữ cảnh để chọn thì!', 35, 94, 42, at('dựa vào ngữ cảnh', T - 3), 'g');
"""


def err(n: int, title: str, wrong: str, right: str, tip_html: str, loi: str, w_at: str, sai_at: str, r_at: str,
        intro: bool = False, two_lines: bool = False) -> str:
    wy, ry = (43, 63.5) if two_lines else (42, 61)
    intro_js = "rule('<mark>5 lỗi</mark> thường gặp', 0.15, 23, tL - 0.35);\n" if intro else ""
    return f"""
sec('Phần 4 · Lỗi sai');
const tL = at({loi!r}, 1);
{intro_js}el('chip pop', 'Lỗi {n}/5', '', tL);
rule({title!r}, tL + 0.1);
const tW = at({w_at!r}, tL + 1.6), tSai = at({sai_at!r}, tW + 1.2), tR = at({r_at!r}, tSai + 1);
const w = card('bad', {wrong!r}, 12, {wy}, 84, tW, '✗ Sai'); stamp(w, tSai);
card('good', {right!r}, 12, {ry}, 84, tR, '✓ Đúng');
sticker('alien', 12, 89, 19, tSai - 0.1, tR - 0.15);
sticker('tuyet-mu-noel', 12, 86, 19, tR);
tip({tip_html!r}, 35, 94, 42, tR + 0.4);
"""


S["err-1"] = err(1, 'Quên động từ <mark>to be</mark>', 'She reading a book.', 'She <ins>was</ins> reading a book.',
                 'to be đứng trước V-ing', 'lỗi một', 'viết', 'là sai', 'phải sửa', intro=True)
S["err-2"] = err(2, 'Nhầm <mark>was</mark> và <mark>were</mark>', 'They was playing football.', 'They <ins>were</ins> playing football.',
                 'They, We, You → were', 'lỗi hai', 'câu', 'là sai', 'phải sửa')
S["err-3"] = err(3, 'Thêm <mark>-ing</mark> sai chính tả', 'make → Mak<b class="r">e</b>ing', 'make → <ins>Making</ins>',
                 'Bỏ e cuối rồi thêm <nobr>-ing</nobr>', 'lỗi ba', 'với động từ', 'giữ nguyên', 'bỏ chữ e')
S["err-4"] = err(4, 'Chia sai khi có <mark>hành động xen vào</mark>', 'I watched TV when my mother was calling me.',
                 'I <ins>was watching</ins> TV when my mother <ins>called</ins> me.',
                 'Đang xem → <nobr>tiếp diễn</nobr><br>Gọi xen vào → <nobr>QK đơn</nobr>', 'lỗi bốn', 'câu', 'là sai', 'phải sửa', two_lines=True)

S["err-5"] = r"""
sec('Phần 4 · Lỗi sai');
const tL = at('lỗi năm', 0.6);
el('chip pop', 'Lỗi 5/5', '', tL);
rule('Nhầm <mark>QK đơn</mark> và <mark class="g">QK tiếp diễn</mark>', tL + 0.1);
const tE = at('đã kết thúc', T * 0.55), tD = at('đang diễn ra', tE + 1);
lab('QK đơn', 12, 40.5, tE - 0.2, 'r');
pen('M250 520 L560 520', '#E2574A', 9, tE, 0.5);
pen('M250 504 L250 536 M560 504 L560 536', '#E2574A', 7, tE + 0.4, 0.3);
lab('đã kết thúc', 62, 49.6, tE + 0.5, 'r');
lab('QK tiếp diễn', 12, 59.5, tD - 0.2, 'g');
axis(710, tD - 0.2, 120, 930);
bar(250, 880, 710, tD, 1.4);
pin(560, 710, tD + 0.6, 'đang diễn ra', '#2E9B67');
sticker('kinh', 12, 87, 20, 0.3);
tip('Đã kết thúc hay đang diễn ra?', 35, 94, 42, at('xác định', tD - 1.5));
"""

S["recap"] = r"""
sec('Tổng kết');
rule('Ghi nhớ <mark>4 nội dung</mark> trọng tâm', 0.15);
[['Cách dùng', 'cách dùng'], ['Cấu trúc', 'cấu trúc'], ['Quy tắc thêm -ing', 'quy tắc'], ['Phân biệt với QK đơn', 'phân biệt']].forEach(([l, ph], i) => {
  const t = at(ph, 2 + i * 1.2); checkRow(l, 41.5 + i * 11, t - 0.1, t + 0.35);
});
sticker('cong-chua', 12, 88, 25, 0.3);
ico('heart', 44, 95, 11, at('phân biệt', T - 2) + 0.8, '#E2574A');
"""

S["cta"] = r"""
sec('Mai Tiếng Anh');
rule('<mark>Lưu video</mark> để ôn tập thường xuyên nhé!', 0.15);
const tS = at('lưu video', 0.4), tF = at('theo dõi', tS + 2.5);
const b1 = el('btn', '', 'top:41rem', tS + 0.3); b1.appendChild(VG.icon('bookmark', { stroke: 2.4 })); b1.appendChild(VG.el('span', null, 'Lưu video'));
const b2 = el('btn alt', '', 'top:55rem', tF); b2.appendChild(VG.icon('user-plus', { stroke: 2.4 })); b2.appendChild(VG.el('span', null, 'Theo dõi chị Mai'));
lab('@mai.ting.anh', 13, 70.5, tF + 0.4, 'big');
const tC = at('chinh phục', tF + 2);
sticker('yeu-tinh', 12, 87, 17, 0.3);
sticker('tuyet-mu-noel', 30, 95, 15, tF + 0.6);
sticker('tuyet-tuan-loc', 46, 95, 15, tF + 0.9);
sticker('tuyet-mu-hong', 62, 95, 15, tC);
"""

SCENE_STICKERS = {
    "hook": ["tui-xach"], "use-1": ["thuoc"], "use-2": ["tuyet-tuan-loc"], "use-3": ["qua-noel"], "use-4": ["tuyet-mu-nau"],
    "form-pos": ["ban-hoc"], "form-neg": ["ban-hoc"], "form-q": ["ban-hoc"], "signs-1": ["kinh"], "signs-2": ["tuyet-mu-hong"],
    "err-1": ["alien", "tuyet-mu-noel"], "err-2": ["alien", "tuyet-mu-noel"], "err-3": ["alien", "tuyet-mu-noel"],
    "err-4": ["alien", "tuyet-mu-noel"], "err-5": ["kinh"], "recap": ["cong-chua"],
    "cta": ["yeu-tinh", "tuyet-mu-noel", "tuyet-tuan-loc", "tuyet-mu-hong"],
}
SCENE_SFX = {
    "err-1": [("pop", "là sai"), ("ding", "phải sửa")], "err-2": [("pop", "là sai"), ("ding", "phải sửa")],
    "err-3": [("pop", "giữ nguyên"), ("ding", "bỏ chữ e")], "err-4": [("pop", "là sai"), ("ding", "phải sửa")],
    "use-2": [("impact", "xen vào")], "recap": [("tick", "cách dùng"), ("tick", "cấu trúc"), ("tick", "quy tắc"), ("ding", "phân biệt")],
    "cta": [("pop", "lưu video"), ("pop", "theo dõi")],
}

PAGE = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<script src="{{SHARED}}/icons.js"></script>
<!-- generated by projects/mai-qktd/make_scenes.py — edit there, not here -->
<style>__CSS__</style>
</head>
<body>
<div class="desk"></div>
<div class="page"></div>
<div class="rings" id="rings"></div>
<svg class="ink" id="ink" viewBox="0 0 1080 1920"></svg>
<div id="stage"></div>
<script>
__COMMON__
__KIT__
(function () {
__BODY__
})();
__SUBS__
</script>
</body>
</html>
"""


def main() -> None:
    custom = HERE / "custom"
    hook = (HERE / "styles" / "hook-note.src.html").read_text(encoding="utf-8")
    (custom / "hook.html").write_text(hook.replace("/*__COMMON__*/", COMMON).replace("/*__SUBS__*/", SUBS), encoding="utf-8")
    for sid, body in S.items():
        html = (PAGE.replace("__CSS__", CSS).replace("__COMMON__", COMMON).replace("__KIT__", KIT)
                .replace("__BODY__", body).replace("__SUBS__", SUBS))
        (custom / f"{sid}.html").write_text(html, encoding="utf-8")

    pj = HERE / "project.json"
    proj = json.loads(pj.read_text(encoding="utf-8"))
    ids = [s["id"] for s in proj["scenes"]]
    missing = [i for i in ids if i != "hook" and i not in S]
    assert not missing, f"no scene design for {missing}"
    for sc in proj["scenes"]:
        sc["images"] = [{"path": f"media/stickers/mai-{c}.png", "caption": c} for c in SCENE_STICKERS[sc["id"]]]
        if sc["id"] in SCENE_SFX:
            sc["sfx_cues"] = [{"type": ty, "at": ph, "volume": 0.35} for ty, ph in SCENE_SFX[sc["id"]]]
    pj.write_text(json.dumps(proj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    draft = dict(proj, slug="mai-qktd-draft", title=proj["title"] + " (bản nháp giọng Edge)",
                 voice={"provider": "edge", "name": "hoaimy", "rate": "+12%"})
    (HERE / "draft.json").write_text(json.dumps(draft, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(S) + 1} scenes written; project.json + draft.json updated")


if __name__ == "__main__":
    main()
