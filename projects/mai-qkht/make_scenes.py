"""REJECTED 2026-12-17 (do not run; use make_vhs.py). Build every scene page of `mai-qkht` (Video 4, style "Ga Quá Khứ": split-flap station board) and the 10 s test.

- writes custom/<id>.html for every scene in project.json (designed: hook, use-1; the rest are labelled
  placeholders until the user approves the style)
- updates project.json scenes[].sfx_cues (narration is never touched: the voice cache is keyed on it)
- writes preview10.json: hook + use-1 with shortened narration and a TEMPORARY Edge voice (slug mai-qkht-test10)

Usage:  python projects/mai-qkht/make_scenes.py
"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SUBS = (HERE / "styles" / "_subs.js").read_text(encoding="utf-8")

CSS = r"""
  :root {
    --g1: #216151; --g2: #124036; --g3: #0C3730; --board: #08241F; --cream: #F4F1E6; --yel: #FFD84D; --mint: #8FE3B6; --red: #E2574A;
    --vg-sub-color: #F4F1E6; --vg-sub-accent: #FFD84D; --vg-sub-size: 4.4rem; --vg-sub-weight: 800;
    --vg-sub-bg: transparent; --vg-sub-shadow: none; --vg-sub-dim: .6;
  }
  body { background: linear-gradient(180deg, var(--g1) 0%, var(--g2) 55%, var(--g3) 100%); color: var(--cream); }
  .tiles { position: absolute; inset: 0; opacity: .5;
    background-image: linear-gradient(rgba(143,227,182,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(143,227,182,.07) 1px, transparent 1px);
    background-size: 6rem 6rem; }
  #stage { position: absolute; inset: 0; }

  /* subtitle dock: same edges as the content column x 12–78rem, bottom at y 144rem (TikTok safe zone) */
  #vg-subs { left: 12rem; right: 30rem; bottom: 48rem; height: 12.6rem; padding: 0 2.6rem; box-sizing: border-box; align-items: center;
    background: var(--board); border: .3rem solid rgba(143,227,182,.45); border-radius: 1.6rem; box-shadow: 0 1.2rem 2.4rem rgba(0,0,0,.3); }
  .vg-cue { text-wrap: balance; padding: 0; background: transparent; line-height: 1.24; }

  /* fairy lights */
  .wire { position: absolute; left: 0; top: 0; width: 108rem; height: 30rem; overflow: visible; }
  .bulb { position: absolute; width: 1.7rem; height: 2.3rem; border-radius: 50% 50% 45% 45%; background: var(--c);
    box-shadow: 0 0 1.6rem .3rem var(--c); animation: blink 1.6s ease-in-out infinite both; }
  .bulb::before { content: ''; position: absolute; left: .45rem; top: -.7rem; width: .8rem; height: .8rem; border-radius: .2rem; background: #2c3b36; }
  @keyframes blink { 50% { opacity: .45; box-shadow: 0 0 .4rem 0 var(--c); } }

  /* split-flap tiles */
  .flap { position: absolute; display: grid; place-items: center; border-radius: .7rem; overflow: hidden; color: var(--cream);
    font-family: 'Be Vietnam Pro'; font-weight: 900; letter-spacing: 0;
    background: linear-gradient(180deg, #164a3f 0%, #113d33 49.5%, #0a2c25 50.5%, #0c3129 100%);
    box-shadow: inset 0 .2rem 0 rgba(255,255,255,.07), 0 .5rem 1rem rgba(0,0,0,.35); }
  .flap::after { content: ''; position: absolute; left: 0; right: 0; top: calc(50% - .09rem); height: .18rem; background: rgba(0,0,0,.6); }
  .flap .ch { position: relative; line-height: 1; top: .05em; }
  .flap .fold { position: absolute; left: 0; right: 0; top: 0; height: 50%; transform-origin: 50% 100%; opacity: 0;
    background: linear-gradient(180deg, #2a6a5b, #164a3f); }
  .flap.y { color: var(--yel); } .flap.m { color: var(--mint); }
  .flap.solid-y { background: linear-gradient(180deg, #ffe27a 0%, #ffd84d 49.5%, #e9c43b 50.5%, #f2cd45 100%); color: var(--g3); }
  .flap.bare { background: none; box-shadow: none; overflow: visible; } .flap.bare::after, .flap.bare .fold { display: none; }

  .board { position: absolute; border-radius: 2rem; background: var(--board);
    box-shadow: inset 0 0 0 .5rem #0f3a31, inset 0 0 0 .8rem rgba(143,227,182,.18), 0 2.6rem 5rem rgba(0,0,0,.45); }
  .bolt { position: absolute; width: 1.2rem; height: 1.2rem; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #9fb5ad, #3d5650); }
  .cap { position: absolute; font: 800 2.6rem/1 'Be Vietnam Pro'; letter-spacing: .14em; color: var(--mint); white-space: nowrap; }
  .hr { position: absolute; height: .25rem; background: rgba(143,227,182,.25); }

  .badge { position: absolute; width: 7rem; height: 7rem; border-radius: 50%; display: grid; place-items: center; box-sizing: border-box;
    background: var(--yel); color: var(--g3); font: 900 4.4rem/1 'Be Vietnam Pro'; box-shadow: 0 .6rem 1.2rem rgba(0,0,0,.3); }
  .hd1 { position: absolute; font: 800 2.9rem/1 'Be Vietnam Pro'; letter-spacing: .14em; color: var(--mint); white-space: nowrap; }
  .hd2 { position: absolute; font: 400 4rem/1 'Pangolin'; color: var(--cream); white-space: nowrap; }

  .stk { position: absolute; filter: drop-shadow(0 1.2rem 1.6rem rgba(0,0,0,.35)); }

  .row { position: absolute; border-radius: 1.4rem; background: rgba(8,36,31,.82); border: .25rem solid rgba(143,227,182,.22);
    box-shadow: 0 1rem 2rem rgba(0,0,0,.25); animation: rowIn .45s cubic-bezier(.2,1.2,.4,1) both; }
  .row .badge { width: 7.6rem; height: 7.6rem; left: 1.6rem; top: 2.2rem; font-size: 4.2rem; }
  .row .ok { position: absolute; right: 1.4rem; top: 3.6rem; width: 4.8rem; height: 4.8rem; border-radius: 50%; display: grid; place-items: center;
    border: .35rem solid rgba(143,227,182,.35); color: transparent; font: 900 3.4rem/1 'Be Vietnam Pro'; box-sizing: border-box; }
  .row:not(.lit) { filter: saturate(.25) brightness(.62); }
  .row .ok.on { animation: okOn .35s cubic-bezier(.2,1.6,.4,1) both; }
  @keyframes rowIn { from { opacity: 0; transform: translateX(-6rem) rotateX(70deg); } to { opacity: 1; transform: none; } }
  @keyframes okOn { from { transform: scale(.4); } to { transform: none; background: var(--mint); border-color: var(--mint); color: var(--g3); } }

  .stamp { position: absolute; width: 21rem; height: 21rem; border-radius: 50%; display: grid; place-items: center; text-align: center; box-sizing: border-box;
    background: var(--yel); color: var(--g3); border: .5rem dashed rgba(12,55,48,.55); font: 900 2.3rem/1.15 'Be Vietnam Pro';
    box-shadow: 0 1.2rem 2.4rem rgba(0,0,0,.35); animation: stampIn .4s cubic-bezier(.2,1.6,.4,1) both; }
  @keyframes stampIn { from { opacity: 0; transform: scale(2.2) rotate(-30deg); } to { opacity: 1; transform: rotate(-12deg); } }

  /* train */
  .train { position: absolute; height: 11rem; }
  .car { position: absolute; bottom: 1.6rem; height: 6.6rem; border-radius: 1.2rem 1.2rem .6rem .6rem; background: var(--cream);
    box-shadow: inset 0 -1.3rem 0 var(--red), 0 .6rem 1rem rgba(0,0,0,.3); }
  .car .win { position: absolute; top: 1.2rem; width: 3rem; height: 2.4rem; border-radius: .5rem; background: #bdeed6; box-shadow: inset 0 -.5rem 0 rgba(12,55,48,.18); }
  .car.eng { background: var(--red); box-shadow: inset 0 -1.3rem 0 #a83a30, 0 .6rem 1rem rgba(0,0,0,.3); border-radius: 1.2rem 3.4rem .6rem .6rem; }
  .car.eng .win { background: var(--yel); }
  .cab { position: absolute; bottom: 7.6rem; width: 5.2rem; height: 3rem; border-radius: .8rem .8rem 0 0; background: #a83a30; }
  .stack { position: absolute; bottom: 7.6rem; width: 2rem; height: 3.2rem; background: #2c3b36; border-radius: .4rem .4rem 0 0; }
  .wheel { position: absolute; bottom: 0; width: 2.8rem; height: 2.8rem; border-radius: 50%; background: radial-gradient(circle, #9fb5ad 0 22%, #1d2a26 26% 100%); }
  .puff { position: absolute; width: 3rem; height: 3rem; border-radius: 50%; background: rgba(244,241,230,.75); animation: puff 1.4s ease-out infinite both; }
  @keyframes puff { from { transform: translate(0, 0) scale(.4); opacity: .9; } to { transform: translate(-3rem, -7rem) scale(1.6); opacity: 0; } }
  .rail { position: absolute; left: 0; width: 108rem; height: .5rem; background: #9fb5ad; border-radius: .3rem; }
  .sleepers { position: absolute; left: 0; width: 108rem; height: 1.4rem;
    background: repeating-linear-gradient(90deg, #3d5650 0 1.6rem, transparent 1.6rem 4.4rem); }

  .rule { position: absolute; font: 900 5.4rem/1.2 'Be Vietnam Pro'; letter-spacing: -.015em; color: var(--cream); text-wrap: balance; }
  .rule .w { display: inline-block; animation: wIn .4s cubic-bezier(.2,1.2,.4,1) both; }
  .rule .w.em { color: var(--yel); }
  @keyframes wIn { from { opacity: 0; transform: translateY(1.6rem); } to { opacity: 1; transform: none; } }

  .pill { position: absolute; padding: 1.1rem 1.8rem; border-radius: 99rem; font: 800 3.1rem/1 'Be Vietnam Pro'; white-space: nowrap;
    box-shadow: 0 .6rem 1.2rem rgba(0,0,0,.3); animation: pillIn .4s cubic-bezier(.2,1.6,.4,1) both; }
  .pill.y { background: var(--yel); color: var(--g3); } .pill.m { background: var(--mint); color: var(--g3); }
  @keyframes pillIn { from { opacity: 0; transform: translateY(1.5rem) scale(.6); } to { opacity: 1; transform: none; } }
  .train.ghost { filter: grayscale(1) brightness(1.6); animation: ghostIn .5s both; }
  .train.ghost .puff { display: none; }
  @keyframes ghostIn { from { opacity: 0; } to { opacity: .28; } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

  .tl { position: absolute; height: .6rem; border-radius: .3rem; background: rgba(244,241,230,.35); transform-origin: 0 50%; animation: grow .7s cubic-bezier(.3,.8,.3,1) both; }
  .tl::after { content: ''; position: absolute; right: -1.4rem; top: -1.1rem; border: 1.4rem solid transparent; border-left: 1.8rem solid rgba(244,241,230,.35); border-right: 0; }
  @keyframes grow { from { transform: scaleX(0); } to { transform: none; } }
  .dot { position: absolute; width: 6.4rem; height: 6.4rem; margin: -3.2rem 0 0 -3.2rem; border-radius: 50%; display: grid; place-items: center;
    font: 900 3.6rem/1 'Be Vietnam Pro'; color: var(--g3); box-shadow: 0 .5rem 1rem rgba(0,0,0,.3); animation: pop .45s cubic-bezier(.2,1.6,.4,1) both; }
  .dot.y { background: var(--yel); } .dot.m { background: var(--mint); }
  .dlab { position: absolute; font: 800 3.2rem/1 'Be Vietnam Pro'; white-space: nowrap; translate: -50% 0; animation: fadeIn .4s both; }
  .dlab.y { color: var(--yel); } .dlab.m { color: var(--mint); } .dlab.c { color: rgba(244,241,230,.7); font: 400 3.4rem/1 'Pangolin'; }
  @keyframes pop { from { transform: scale(0); } to { transform: none; } }

  .ticket { position: absolute; border-radius: 1.6rem; background: var(--cream); color: var(--g3); overflow: hidden;
    box-shadow: 0 1.4rem 2.6rem rgba(0,0,0,.35); animation: tkIn .5s cubic-bezier(.2,1.2,.4,1) both; }
  .ticket .stub { position: absolute; left: 0; top: 0; bottom: 0; width: 10rem; background: var(--yel); border-right: .45rem dashed rgba(12,55,48,.45);
    display: grid; place-items: center; }
  .ticket .stub b { writing-mode: vertical-rl; rotate: 180deg; font: 900 3.4rem/1 'Be Vietnam Pro'; letter-spacing: .14em; }
  .ticket .en { position: absolute; left: 13.6rem; right: 2.4rem; top: 2.6rem; font: 800 4.8rem/1.25 'Be Vietnam Pro'; letter-spacing: -.01em; }
  .ticket .key { position: absolute; left: 13.6rem; bottom: 2.4rem; display: flex; gap: 1.4rem; font: 700 2.7rem/1 'Be Vietnam Pro'; }
  .ticket .key span { padding: .8rem 1.2rem; border-radius: .8rem; }
  .ticket .key .y { background: rgba(255,216,77,.75); } .ticket .key .m { background: rgba(143,227,182,.85); }
  @keyframes tkIn { from { opacity: 0; transform: translateY(5rem) rotate(4deg); } to { opacity: 1; transform: rotate(-1deg); } }
  mark { color: inherit; padding: 0 .1em; border-radius: .4rem; background: no-repeat 0 0 / 0% 100%; animation: hl .45s both; white-space: nowrap; }
  mark.y { background-image: linear-gradient(rgba(255,216,77,.85), rgba(255,216,77,.85)); }
  mark.m { background-image: linear-gradient(rgba(143,227,182,.95), rgba(143,227,182,.95)); }
  @keyframes hl { to { background-size: 100% 100%; } }

  .todo { position: absolute; font: 400 3.4rem/1.3 'Pangolin'; color: rgba(244,241,230,.6); }
"""

KIT = r"""
const T = VG.duration;
const STAGE = document.getElementById('stage');
const at = (p, fb) => { const t = VG.timeOf(p); return t == null ? fb : t; };
const add = (tag, cls, html, parent) => { const e = VG.el(tag, cls, html); (parent || STAGE).appendChild(e); return e; };
const pos = (e, x, y, w, h) => { e.style.left = x + 'rem'; e.style.top = y + 'rem'; if (w != null) e.style.width = w + 'rem'; if (h != null) e.style.height = h + 'rem'; return e; };
const delay = (e, t) => { e.style.animationDelay = (+t).toFixed(3) + 's'; return e; };
const stickerUrl = (cap) => { const g = (VG.gallery || []).find((x) => x.caption === cap) || (VG.gallery || [])[0]; return g ? g.url : ''; };
function sticker(cap, x, y, h) {
  const im = add('img', 'stk'); im.src = stickerUrl(cap); im.style.left = x + 'rem'; im.style.top = y + 'rem'; im.style.height = h + 'rem';
  return im;
}

/* split-flap row. seq = [[t, 'TEXT'], [t2, 'OTHER'], ...]; every change spins the tiles, then they land left to right. */
const SPIN = 'AÁBCDĐEÊGHIKLNOÔƠPRSTUƯVXY0123456789';  // no M/Q: too wide for the bare 2.6rem cells
const TICK = 0.055;
function flaps(seq, o) {
  const n = Math.max(...seq.map((s) => [...s[1]].length));
  const tiles = [];
  for (let i = 0; i < n; i++) {
    const tile = add('div', 'flap' + (o.bare ? ' bare' : '') + (o.cls ? ' ' + o.cls : ''), '', o.parent);
    pos(tile, o.x + i * (o.w + o.gap), o.y, o.w, o.h); tile.style.fontSize = o.font + 'rem';
    tile.dataset.qaPass = '1';  // fixed grid of single glyphs that spin on purpose; checked by eye, not by the overlap QA
    const s = VG.el('span', 'ch'); tile.appendChild(s);
    const fold = VG.el('i', 'fold'); tile.appendChild(fold);
    tiles.push({ tile, s, fold, i });
    if (o.each) o.each(tile, i);
  }
  const chars = seq.map((s) => { const a = [...s[1]]; while (a.length < n) a.push(' '); return a; });
  const spin = o.spin == null ? 0.45 : o.spin, stag = o.stagger == null ? 0.045 : o.stagger;
  VG.addSeek((t) => {
    let j = -1; for (let k = 0; k < seq.length; k++) if (t >= seq[k][0]) j = k;
    for (const f of tiles) {
      if (j < 0) { f.s.textContent = ''; f.fold.style.opacity = 0; if (o.bare) f.tile.style.opacity = 0; continue; }
      const target = chars[j][f.i], prev = j > 0 ? chars[j - 1][f.i] : '';
      const land = seq[j][0] + spin + f.i * stag;
      f.tile.style.opacity = 1;
      if (t >= land || target === prev) {
        f.s.textContent = target === ' ' ? '' : target; f.fold.style.opacity = 0;
        if (o.bare && target === ' ') f.tile.style.opacity = 0;
        continue;
      }
      const ph = (t - seq[j][0]) / TICK;
      f.s.textContent = SPIN[(Math.floor(ph) * 7 + f.i * 11) % SPIN.length];
      f.fold.style.opacity = 1; f.fold.style.transform = 'scaleY(' + (1 - (ph % 1)).toFixed(3) + ')';
    }
  });
  return tiles;
}

/* fairy lights along the top edge (decoration, sits at y 15–21rem) */
function lights() {
  const svg = VG.svg('svg', { class: 'wire', viewBox: '0 0 1080 300' });
  const p = VG.svg('path', { d: 'M -20 150 Q 270 215 540 160 T 1100 165', fill: 'none', stroke: '#2c3b36', 'stroke-width': 4 });
  svg.appendChild(p); STAGE.appendChild(svg);
  const L = p.getTotalLength(), cols = ['#FFD84D', '#E2574A', '#8FE3B6', '#F4F1E6'];
  for (let i = 0; i < 12; i++) {
    const pt = p.getPointAtLength(L * (i + 0.5) / 12);
    const b = add('i', 'bulb'); b.style.setProperty('--c', cols[i % 4]);
    b.style.left = (pt.x / 10 - 0.85) + 'rem'; b.style.top = (pt.y / 10 + 0.4) + 'rem'; b.style.animationDelay = (-(i % 4) * 0.4) + 's';
  }
}

/* little train: engine + n cars. returns the wrapper (move it with style.transform) */
function train(x, y, cars) {
  const w = add('div', 'train'); pos(w, x, y, 18 + cars * 15);
  for (let c = 0; c < cars; c++) {
    const car = add('div', 'car', '', w); pos(car, c * 15, null, 13.6); car.style.top = 'auto';
    for (let k = 0; k < 3; k++) pos(add('i', 'win', '', car), 1.2 + k * 4, 1.2);
    pos(add('i', 'wheel', '', w), c * 15 + 1.4, null).style.top = 'auto';
    pos(add('i', 'wheel', '', w), c * 15 + 9.4, null).style.top = 'auto';
  }
  const ex = cars * 15;
  const eng = add('div', 'car eng', '', w); pos(eng, ex, null, 17); eng.style.top = 'auto';
  pos(add('i', 'win', '', eng), 2, 1.2);
  const cab = add('i', 'cab', '', w); pos(cab, ex + 1, null); cab.style.top = 'auto';
  const st = add('i', 'stack', '', w); pos(st, ex + 12.4, null); st.style.top = 'auto';
  for (let k = 0; k < 3; k++) { const pf = add('i', 'puff', '', w); pos(pf, ex + 11.9, -1.5); pf.style.animationDelay = (-k * 0.47) + 's'; }
  pos(add('i', 'wheel', '', w), ex + 2, null).style.top = 'auto';
  pos(add('i', 'wheel', '', w), ex + 8, null).style.top = 'auto';
  pos(add('i', 'wheel', '', w), ex + 13, null).style.top = 'auto';
  return w;
}
function track(y) {
  pos(add('i', 'sleepers'), 0, y - 0.2);
  pos(add('i', 'rail'), 0, y);
}
function words(el, html, t0, step) {
  // html with <em> marks; reveal word by word
  const tmp = document.createElement('div'); tmp.innerHTML = html;
  let i = 0;
  tmp.childNodes.forEach((nd) => {
    const em = nd.nodeName === 'EM';
    String(nd.textContent).split(/\s+/).filter(Boolean).forEach((wd) => {
      const s = VG.el('span', 'w' + (em ? ' em' : ''), VG.esc(wd)); delay(s, t0 + i * step); el.appendChild(s); el.appendChild(document.createTextNode(' ')); i++;
    });
  });
}
"""

# ---------------------------------------------------------------- scenes
HOOK = r"""
const tTwo = at('hai phút', 0.25);
const tCT = at('cấu trúc', T * 0.3), tCD = at('cách dùng', tCT + 0.7), tDH = at('dấu hiệu', tCD + 0.7);
const tKT = at('kiểm tra', T * 0.62), tGo = at('cùng bắt đầu', T - 1.4);
lights();
// header: platform badge + series line
const bd = add('div', 'badge', '4'); pos(bd, 12, 22.6);
pos(add('div', 'hd1', 'CHUYẾN TÀU NGỮ PHÁP'), 21.4, 23.4);
pos(add('div', 'hd2', 'cùng chị Mai'), 21.4, 28.3);
// chị Mai peeks over the board (body hidden behind it); right column, above y 84
sticker('mai-cay-thong', 72.4, 16.2, 34).style.transform = 'rotate(6deg)';
// the board
const B = add('div', 'board'); pos(B, 10, 34, 88, 37);
[[11.4, 35.4], [95.4, 35.4], [11.4, 68.4], [95.4, 68.4]].forEach(([x, y]) => pos(add('i', 'bolt'), x, y));
flaps([[0, 'QUÁ KHỨ']], { x: 14.3, y: 37.4, w: 7.4, h: 10.6, gap: 0.6, font: 6.6, spin: 0.3, stagger: 0.035 });
flaps([[0, 'HOÀN THÀNH']], { x: 14.3, y: 49.2, w: 7.4, h: 10.6, gap: 0.6, font: 6.6, spin: 0.75, cls: 'y' });
pos(add('div', 'cap', 'TỔNG ÔN'), 73, 38.2);
flaps([[tTwo, '2 PHÚT']], { x: 73, y: 41.6, w: 3.3, h: 6, gap: 0.24, font: 3.3, spin: 0.35, stagger: 0.04, cls: 'solid-y' });
pos(add('i', 'hr'), 14.3, 61.6).style.width = '79.4rem';
pos(add('div', 'cap', 'TRẠNG THÁI'), 14.3, 64.6);
flaps([[0, 'ĐANG CHỜ'], [tGo, 'LÊN TÀU!']], { x: 37.4, y: 63.2, w: 3.9, h: 5.6, gap: 0.3, font: 3.4, spin: 0.35, stagger: 0.035, cls: 'm' });
// "hay gặp trong đề" stamp
const sp = add('div', 'stamp', 'HAY GẶP<br>TRONG ĐỀ<br>KIỂM TRA'); pos(sp, 77, 61, 17, 17); delay(sp, tKT);
// train idles on the rail between board and list, leaves at "cùng bắt đầu"
track(80.2);
const tr = train(4, 69.6, 2);
VG.addSeek((t) => { const k = VG.clamp((t - tGo) / 2.2, 0, 1); tr.style.transform = 'translateX(' + (k * k * 120).toFixed(2) + 'rem)'; });
// three stops = the three parts of the video
const STOPS = [['1', 'CẤU TRÚC', tCT], ['2', 'CÁCH DÙNG', tCD], ['3', 'DẤU HIỆU NHẬN BIẾT', tDH]];
STOPS.forEach(([n, txt, t0], i) => {
  const y = 84 + i * 14;
  const r = add('div', 'row'); pos(r, 12, y, 66, 12); delay(r, 0.1 + i * 0.12);
  VG.addSeek((t) => r.classList.toggle('lit', t >= t0 - 0.1));
  const b = add('div', 'badge', n, r);
  flaps([[t0, txt]], { x: 23.2, y: y + 3.1, w: 2.6, h: 5.8, gap: 0, font: 3.2, spin: 0.3, stagger: 0.03, bare: true });
  const ok = add('div', 'ok', '✓', r); VG.addSeek((t) => ok.classList.toggle('on', t >= tGo + 0.25 + i * 0.25));
});
"""

USE1 = r"""
const tTN = at('thứ nhất', 0.15), tVD = at('ví dụ', 0.35);
const tArr = at('arrived', tVD + 0.9), tLeft = at('had left', tArr + 0.8);
lights();
// section header as small flaps
flaps([[0, 'CÁCH DÙNG']], { x: 12, y: 19.6, w: 5.4, h: 7.6, gap: 0.42, font: 4.6, spin: 0.4, stagger: 0.035 });
flaps([[0, '1']], { x: 12 + 10 * 5.82, y: 19.6, w: 5.4, h: 7.6, gap: 0, font: 4.6, spin: 0.6, cls: 'solid-y' });
// the rule
const R = add('div', 'rule'); pos(R, 12, 30.4, 84);
words(R, 'Hành động xảy ra <em>trước</em> một hành động khác trong quá khứ', tTN, 0.07);
// platform: train waiting, leaves just before chị Mai runs in
track(80.4);
const tr = train(40, 69.8, 2);
const tGoT = tArr - 1.0;
VG.addSeek((t) => { const k = VG.clamp((t - tGoT) / 1.3, 0, 1); tr.style.transform = 'translateX(' + (k * k * 80).toFixed(2) + 'rem)'; });
const mai = sticker('mai-tuan-loc-hop-qua', 0, 50.6, 30);
VG.addSeek((t) => {
  const k = VG.ease(VG.clamp((t - (tArr - 0.25)) / 0.75, 0, 1));
  const bob = k < 1 ? Math.sin(t * 22) * 0.6 : 0;
  mai.style.transform = 'translate(' + (-26 + k * 38).toFixed(2) + 'rem,' + bob.toFixed(2) + 'rem) rotate(' + (k < 1 ? -6 : 0) + 'deg)';
});
const p2 = add('div', 'pill y', '② tôi đến · sau'); pos(p2, 12, 45.4); delay(p2, tArr + 0.2);
const gh = train(40, 69.8, 2); gh.classList.add('ghost'); delay(gh, tLeft);
const p1 = add('div', 'pill m', '① cô ấy đã đi · trước'); pos(p1, 44, 60.6); delay(p1, tLeft + 0.1);
// timeline: order of events (① happened first even though it is said second)
const tl = add('i', 'tl'); pos(tl, 14, 91.4, 60); delay(tl, tVD);
const d1 = add('div', 'dot m', '1'); pos(d1, 26, 91.7); delay(d1, tLeft);
const l1 = add('div', 'dlab m', 'had left'); pos(l1, 26, 95.8); delay(l1, tLeft + 0.1);
const d2 = add('div', 'dot y', '2'); pos(d2, 52, 91.7); delay(d2, tArr);
const l2 = add('div', 'dlab y', 'arrived'); pos(l2, 52, 95.8); delay(l2, tArr + 0.1);
const l3 = add('div', 'dlab c', 'bây giờ'); pos(l3, 72, 85.2); delay(l3, tVD + 0.4);
// example ticket
const tk = add('div', 'ticket'); pos(tk, 12, 102, 66, 25); delay(tk, tVD);
add('div', 'stub', '<b>VÍ DỤ</b>', tk);
const en = add('div', 'en', 'When I <mark class="y">arrived</mark>, she <mark class="m">had left</mark>.', tk);
delay(en.querySelector('mark.y'), tArr); delay(en.querySelector('mark.m'), tLeft);
add('div', 'key', '<span class="m">QK hoàn thành: trước</span><span class="y">QK đơn: sau</span>', tk);
"""

SECTION = {"hook": "", "form": "CẤU TRÚC", "use": "CÁCH DÙNG", "signs": "DẤU HIỆU", "recap": "TỔNG KẾT", "cta": "LƯU VIDEO"}

PLACEHOLDER = r"""
lights();
flaps([[0, '__SEC__']], { x: 12, y: 19.6, w: 5.4, h: 7.6, gap: 0.42, font: 4.6, spin: 0.4, stagger: 0.035 });
const B = add('div', 'board'); pos(B, 10, 34, 88, 46);
pos(add('div', 'todo', 'Cảnh <b>__ID__</b>: hình sẽ dựng theo style<br>"Ga Quá Khứ" sau khi chốt bản 10 giây.<br>(Bản này chỉ để Codex chạy giọng.)'), 16, 40);
sticker(VG.gallery.length ? VG.gallery[0].caption : '', 14, 84, 40);
"""

BODY = {"hook": HOOK, "use-1": USE1}

SFX = {
    "hook": [("click-mechanical", 0.05), ("ding-airplane", "hai phút"), ("pop-hand", "cấu trúc"), ("pop-hand", "cách dùng"),
             ("pop-hand", "dấu hiệu"), ("card-place", "kiểm tra"), ("whoosh-fast", "cùng bắt đầu")],
    "use-1": [("click-mechanical", 0.05), ("pop-organic", "thứ nhất"), ("card-slide-1", "ví dụ"), ("whoosh-fast", "arrived"),
              ("pop-hand", "had left")],
}

PAGE = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<!-- generated by projects/mai-qkht/make_scenes.py — edit there, not here -->
<style>__CSS__</style>
</head>
<body>
<div class="tiles"></div>
<div id="stage"></div>
<script>
__KIT__
(function () {
__BODY__
})();
__SUBS__
</script>
</body>
</html>
"""


def sfx_cues(sid: str) -> list[dict]:
    out = []
    for kind, when in SFX.get(sid, []):
        cue = {"type": kind, "volume": 0.4}
        cue["t" if isinstance(when, (int, float)) else "at"] = when
        out.append(cue)
    return out


def main() -> None:
    raise SystemExit("Style \"Ga Quá Khứ\" bị bỏ 2026-12-17. Cảnh của video dựng bằng make_vhs.py; file này chỉ còn để make_styles.py import CSS/KIT.")
    pj = HERE / "project.json"
    project = json.loads(pj.read_text(encoding="utf-8"))
    custom = HERE / "custom"
    custom.mkdir(exist_ok=True)
    for sc in project["scenes"]:
        sid = sc["id"]
        body = BODY.get(sid)
        if body is None:
            sec = SECTION[sid.split("-")[0]]
            body = PLACEHOLDER.replace("__SEC__", sec).replace("__ID__", sid)
        html = PAGE.replace("__CSS__", CSS).replace("__KIT__", KIT).replace("__BODY__", body).replace("__SUBS__", SUBS)
        (custom / f"{sid}.html").write_text(html, encoding="utf-8")
        if sid in SFX:
            sc["sfx_cues"] = sfx_cues(sid)
    pj.write_text(json.dumps(project, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # 10 s style test: TEMPORARY Edge voice, shortened narration (not the final timeline, never reuse it for the voice)
    scenes = {s["id"]: s for s in project["scenes"]}
    test = {k: project[k] for k in ("title", "template", "aspect", "fps", "music", "sfx", "brand")}
    test.update({"title": project["title"] + " — thử 10 giây (giọng Edge tạm)", "slug": "mai-qkht-test10",
                 "voice": {"provider": "edge", "name": "hoaimy", "rate": "+10%"}})
    hook = dict(scenes["hook"], narration="Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn thì quá khứ hoàn thành, từ cấu trúc, cách dùng cho đến dấu hiệu nhận biết. Cùng bắt đầu nhé!")
    use1 = dict(scenes["use-1"], narration="Ví dụ: <en>When I arrived, she had left.</en>")
    test["scenes"] = [hook, use1]
    (HERE / "preview10.json").write_text(json.dumps(test, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(project['scenes'])} scenes written; project.json + preview10.json updated")


if __name__ == "__main__":
    main()
