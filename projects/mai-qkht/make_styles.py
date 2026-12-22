"""Video 4 style comparison (2026-12-17, after the user rejected "Ga Quá Khứ"): four trend-based openings, ~7 s each.

A  Tin nhắn 2016   — chat bubbles; the earlier message gets inserted ABOVE the later one (timestamps teach the order)
B  Chữ phồng       — puffy / squishy 3D kinetic type
C  Đố nhanh        — quiz-first: question, 3 s countdown, answer reveal
D  Tua băng VHS    — rewind tape: the example "rewinds" from 19:30 to 19:00

Writes custom/style-*.html and styles.json (TEMPORARY Edge voice, slug mai-qkht-styles).
Usage:  python projects/mai-qkht/make_styles.py  then  vidgen build projects/mai-qkht/styles.json
"""
from __future__ import annotations

import json
from pathlib import Path

import make_scenes as ms

HERE = Path(__file__).resolve().parent

BASE_CSS = ms.CSS + r"""
  .vlabel { position: absolute; left: 12rem; top: 16.4rem; padding: .7rem 1.4rem; border-radius: .8rem; background: rgba(8,36,31,.85);
    border: .2rem solid rgba(143,227,182,.5); font: 800 2.3rem/1 'Be Vietnam Pro'; letter-spacing: .08em; color: var(--mint); z-index: 5; }
  .popin { animation: popIn .45s cubic-bezier(.2,1.6,.4,1) both; }
  @keyframes popIn { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
  .fadein { animation: fadeIn .4s both; }
"""

# ------------------------------------------------------------------ A. chat bubbles
CSS_A = r"""
  .status { position: absolute; left: 12rem; right: 12rem; top: 22.6rem; display: flex; justify-content: space-between; font: 700 3rem/1 'Be Vietnam Pro'; color: var(--cream); }
  .status i { font-style: normal; letter-spacing: .2em; opacity: .8; }
  .avatar { position: absolute; width: 10rem; height: 10rem; border-radius: 50%; overflow: hidden; background: #FBF6E9; border: .35rem solid var(--mint); }
  .avatar img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 18%; transform: scale(1.5); transform-origin: 50% 25%; }
  .cname { position: absolute; font: 800 3.2rem/1 'Be Vietnam Pro'; color: var(--cream); translate: -50% 0; white-space: nowrap; }
  .cname small { display: block; margin-top: .6rem; font: 600 2.4rem/1 'Be Vietnam Pro'; color: rgba(244,241,230,.55); text-align: center; }
  .ts { position: absolute; font: 600 2.6rem/1 'Be Vietnam Pro'; color: rgba(244,241,230,.6); translate: -50% 0; white-space: nowrap; }
  .bub { position: absolute; max-width: 66rem; padding: 1.9rem 2.8rem; border-radius: 3.6rem; box-sizing: border-box;
    font: 700 4.8rem/1.22 'Be Vietnam Pro'; animation: bubIn .35s cubic-bezier(.2,1.5,.4,1) both; }
  .bub.me { background: #2E9B67; color: #fff; border-bottom-right-radius: .9rem; transform-origin: 100% 100%; }
  .bub.her { background: #ECEDEF; color: #14201c; border-bottom-left-radius: .9rem; transform-origin: 0 100%; }
  .bub b { color: var(--yel); }
  @keyframes bubIn { from { opacity: 0; transform: scale(.4); } to { opacity: 1; transform: none; } }
  .dots { display: inline-flex; gap: .9rem; } .dots i { width: 1.5rem; height: 1.5rem; border-radius: 50%; background: #fff; animation: dot .9s infinite both; }
  .dots i:nth-child(2) { animation-delay: .15s; } .dots i:nth-child(3) { animation-delay: .3s; }
  @keyframes dot { 50% { opacity: .3; transform: translateY(-.6rem); } }
  .grp { position: absolute; left: 0; top: 0; width: 108rem; }
  .tag { position: absolute; padding: .9rem 1.4rem; border-radius: 99rem; font: 900 2.8rem/1 'Be Vietnam Pro'; color: var(--g3); white-space: nowrap;
    animation: popIn .4s cubic-bezier(.2,1.6,.4,1) both; }
  .tag.m { background: var(--mint); } .tag.y { background: var(--yel); }
  .seen { position: absolute; font: 600 2.4rem/1 'Be Vietnam Pro'; color: rgba(244,241,230,.55); white-space: nowrap; }
  .lesson { position: absolute; border-radius: 2rem; background: rgba(8,36,31,.85); border: .25rem solid rgba(143,227,182,.4); padding: 2.2rem 2.6rem;
    box-sizing: border-box; font: 800 4rem/1.3 'Be Vietnam Pro'; color: var(--cream); animation: popIn .45s cubic-bezier(.2,1.4,.4,1) both; }
  .lesson em { font-style: normal; color: var(--mint); }
"""
BODY_A = r"""
const tVD = at('ví dụ', T * 0.55), tArr = at('arrived', tVD + 0.7), tLeft = at('had left', tArr + 0.7);
pos(add('div', 'vlabel', 'A · TIN NHẮN 2016'), 12, 16.4);
const st = add('div', 'status', '<span>19:30</span><i>▮▮▮ 4G ▭</i>');
const av = add('div', 'avatar'); pos(av, 48, 27.2); av.style.width = av.style.height = '12rem'; const im = add('img', '', '', av); im.src = stickerUrl('mai-tuan-loc-hop-qua');
const cn = add('div', 'cname', 'chị Mai<small>Mai Tiếng Anh · đang hoạt động</small>'); pos(cn, 54, 40.4);
// opening message: typing dots, then the title
const b0 = add('div', 'bub me'); b0.style.right = '30rem'; b0.style.top = '48.6rem';
let b0s = null;
VG.addSeek((t) => {
  const typing = t < 0.9;
  if (typing === b0s) return; b0s = typing;
  b0.innerHTML = typing ? '<span class="dots"><i></i><i></i><i></i></span>' : '2 phút nắm trọn thì <b>QUÁ KHỨ HOÀN THÀNH</b>';
});
// example: "I arrived" arrives first (it is said first)…
const late = add('div', 'grp');
const tsL = add('div', 'ts fadein', 'Hôm qua 19:30', late); pos(tsL, 45, 65.6); delay(tsL, tArr - 0.15);
const bMe = add('div', 'bub me', 'I arrived!', late); bMe.style.right = '30rem'; bMe.style.top = '69.8rem'; delay(bMe, tArr);
const tg2 = add('div', 'tag y', '② SAU', late); pos(tg2, 12, 72.2); delay(tg2, tArr + 0.25);
// …then the earlier message is inserted ABOVE it and pushes it down: had left = happened before
VG.addSeek((t) => { const k = VG.ease(VG.clamp((t - (tLeft - 0.1)) / 0.45, 0, 1)); late.style.transform = 'translateY(' + (k * 17.2).toFixed(2) + 'rem)'; });
const tsE = add('div', 'ts fadein', 'Hôm qua 19:00', null); pos(tsE, 45, 65.6); delay(tsE, tLeft);
const bHer = add('div', 'bub her', 'she had left'); pos(bHer, 12, 69.8); delay(bHer, tLeft + 0.1);
const tg1 = add('div', 'tag m', '① TRƯỚC'); pos(tg1, 46.5, 72.2); delay(tg1, tLeft + 0.35);
const seen = add('div', 'seen', 'Đã xem 19:30'); seen.style.right = '30rem'; seen.style.top = '98.6rem'; delay(seen, tLeft + 0.5); seen.classList.add('fadein');
const ls = add('div', 'lesson', 'Tin nhắn cũ hơn = việc xảy ra trước → <em>had + V3</em>'); pos(ls, 12, 104, 66); delay(ls, tLeft + 0.45);
"""

# ------------------------------------------------------------------ B. puffy type
CSS_B = r"""
  .blob { position: absolute; border-radius: 50%; filter: blur(4rem); opacity: .55; animation: drift 6s ease-in-out infinite alternate both; }
  @keyframes drift { to { transform: translate(4rem, -3rem) scale(1.12); } }
  .pf3 { position: absolute; display: flex; font-family: 'Be Vietnam Pro'; font-weight: 900; line-height: 1; letter-spacing: .02em; white-space: nowrap; }
  .pf3 span { display: inline-block; color: inherit; text-shadow: inherit; animation: squash .75s cubic-bezier(.2,1.2,.3,1) both; transform-origin: 50% 100%; }
  @keyframes squash { 0% { opacity: 0; transform: translateY(-6rem) scale(.6, 1.5); } 45% { opacity: 1; transform: translateY(0) scale(1.25, .72); }
    70% { transform: scale(.92, 1.1); } 100% { transform: none; } }
  .pill3 { position: absolute; height: 10rem; padding: 0 3.2rem; border-radius: 5rem; display: grid; place-items: center; box-sizing: border-box;
    font: 900 5.4rem/1 'Be Vietnam Pro'; color: var(--g3); box-shadow: inset 0 -1rem 0 rgba(0,0,0,.14), inset 0 1rem 1.4rem rgba(255,255,255,.55), 0 1.4rem 2rem rgba(0,0,0,.3);
    animation: squash .7s cubic-bezier(.2,1.2,.3,1) both; }
  .pill3.c { background: #F4F1E6; } .pill3.m { background: var(--mint); } .pill3.y { background: var(--yel); }
  .plus3 { position: absolute; font: 900 6rem/10rem 'Be Vietnam Pro'; color: var(--mint); animation: fadeIn .3s both; }
  .excard { position: absolute; border-radius: 3rem; background: #F4F1E6; color: var(--g3); padding: 3rem 3rem; box-sizing: border-box;
    font: 800 5rem/1.3 'Be Vietnam Pro'; box-shadow: inset 0 -1.2rem 0 rgba(0,0,0,.08), 0 1.6rem 2.6rem rgba(0,0,0,.35); animation: squash .7s cubic-bezier(.2,1.2,.3,1) both; }
  .excard .hl { display: inline-block; padding: 0 1.4rem; border-radius: 2rem; animation: inflate .6s cubic-bezier(.2,1.8,.4,1) both; }
  .excard .hl.m { background: var(--mint); } .excard .hl.y { background: var(--yel); }
  @keyframes inflate { 0% { transform: scale(1); } 50% { transform: scale(1.22); } 100% { transform: scale(1.06); } }
  .exlab { position: absolute; font: 400 3.6rem/1 'Pangolin'; color: var(--cream); white-space: nowrap; animation: fadeIn .4s both; }
"""
BODY_B = r"""
const tVD = at('ví dụ', T * 0.55), tArr = at('arrived', tVD + 0.7), tLeft = at('had left', tArr + 0.7);
pos(add('div', 'vlabel', 'B · CHỮ PHỒNG 3D'), 12, 16.4);
[[8, 30, 34, '#8FE3B6'], [62, 52, 30, '#FFD84D'], [20, 96, 40, '#2E9B67']].forEach(([x, y, s, c], i) => {
  const b = add('i', 'blob'); pos(b, x, y, s, s); b.style.background = c; b.style.animationDelay = (-i * 1.7) + 's';
});
function puffShadow(edge, d1, d2, fill) {
  const out = [];
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; out.push((Math.cos(a) * 1.1).toFixed(2) + 'rem ' + (Math.sin(a) * 1.1).toFixed(2) + 'rem 0 ' + edge); }
  for (let d = 1; d <= 6; d++) out.push('0 ' + (1.1 + d * 0.28).toFixed(2) + 'rem 0 ' + (d < 4 ? d1 : d2));
  out.push('0 3rem 3rem rgba(0,0,0,.45)');
  return out.join(',');
}
function puffy(txt, x, y, size, t0, cls) {
  const p = add('div', 'pf3' + (cls ? ' ' + cls : '')); pos(p, x, y); p.style.fontSize = size + 'rem';
  p.style.textShadow = cls === 'y' ? puffShadow('#E8B923', '#C99A12', '#8C6A08') : puffShadow('#2E9B67', '#23845A', '#135437');
  p.style.color = cls === 'y' ? '#FFF6CF' : '#EFFFF5';
  [...txt].forEach((ch, i) => { const s = VG.el('span', '', ch === ' ' ? '&nbsp;' : VG.esc(ch)); delay(s, t0 + i * 0.05); p.appendChild(s); });
  return p;
}
puffy('QUÁ KHỨ', 14, 27, 11.6, 0.05);
puffy('HOÀN THÀNH', 14, 42.6, 9.6, 0.4, 'y');
// formula as squishy pills
const P = [['S', 'c', 12, 0.9], ['had', 'm', 30.5, 1.1], ['V3/ed', 'm', 57, 1.3]];
P.forEach(([txt, c, x, t0]) => { const p = add('div', 'pill3 ' + c, txt); pos(p, x, 61.4); delay(p, t0); });
[[22.6, 1.0], [49, 1.2]].forEach(([x, t0]) => { const p = add('div', 'plus3', '+'); pos(p, x, 61.4); delay(p, t0); });
sticker('mai-banh-gung', 80.5, 58.6, 24).classList.add('popin');
// example card: the past perfect part inflates
const ex = add('div', 'excard', 'When I <span class="hl y">arrived</span>, she <span class="hl m">had left</span>.'); pos(ex, 12, 85, 66); delay(ex, tVD);
delay(ex.querySelector('.hl.y'), tArr); delay(ex.querySelector('.hl.m'), tLeft);
const l1 = add('div', 'exlab', '↑ xảy ra trước'); pos(l1, 46, 112.2); delay(l1, tLeft + 0.3);
"""

# ------------------------------------------------------------------ C. quiz first
CSS_C = r"""
  .qhead { position: absolute; padding: 1.2rem 2rem; border-radius: 99rem; background: var(--yel); color: var(--g3); font: 900 3.2rem/1 'Be Vietnam Pro'; letter-spacing: .04em; }
  .ring { position: absolute; width: 16rem; height: 16rem; }
  .ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
  .ring b { position: absolute; inset: 0; display: grid; place-items: center; font: 900 7rem/1 'Be Vietnam Pro'; color: var(--cream); }
  .qcard { position: absolute; border-radius: 2.4rem; background: var(--board); border: .3rem solid rgba(143,227,182,.4); padding: 3rem 3rem; box-sizing: border-box;
    font: 800 5rem/1.3 'Be Vietnam Pro'; color: var(--cream); animation: popIn .45s cubic-bezier(.2,1.4,.4,1) both; }
  .qcard u { text-decoration: none; display: inline-block; min-width: 12rem; border-bottom: .6rem solid var(--yel); }
  .qcard small { display: block; margin-top: 1rem; font: 400 3.6rem/1 'Pangolin'; color: rgba(244,241,230,.7); }
  .ans { position: absolute; height: 10.4rem; border-radius: 2rem; display: flex; align-items: center; gap: 2.4rem; padding: 0 2rem; box-sizing: border-box;
    background: #F4F1E6; color: var(--g3); font: 800 4.6rem/1 'Be Vietnam Pro'; box-shadow: inset 0 -.8rem 0 rgba(0,0,0,.1), 0 .8rem 1.4rem rgba(0,0,0,.3);
    animation: ansIn .4s cubic-bezier(.2,1.3,.4,1) both; }
  .ans i { width: 6.6rem; height: 6.6rem; border-radius: 50%; display: grid; place-items: center; font: 900 3.8rem/1 'Be Vietnam Pro'; font-style: normal; background: var(--g2); color: var(--cream); flex: none; }
  .ans.ok { background: var(--mint); animation: ansIn .4s cubic-bezier(.2,1.3,.4,1) both, okPulse .5s both; }
  .ans.ok i { background: var(--g3); }
  .ans.no { opacity: .45; } .ans.no s { text-decoration-thickness: .5rem; text-decoration-color: var(--red); }
  @keyframes ansIn { from { opacity: 0; transform: translateX(-8rem); } to { opacity: 1; transform: none; } }
  @keyframes okPulse { 50% { transform: scale(1.06); } }
  .pts { position: absolute; font: 900 5rem/1 'Be Vietnam Pro'; color: var(--yel); text-shadow: 0 .5rem 1rem rgba(0,0,0,.4); animation: ptsUp .8s cubic-bezier(.2,1.4,.4,1) both; }
  @keyframes ptsUp { from { opacity: 0; transform: translateY(3rem) scale(.5); } to { opacity: 1; transform: none; } }
  .why { position: absolute; border-radius: 1.8rem; background: rgba(8,36,31,.85); padding: 2rem 2.4rem; box-sizing: border-box; font: 800 3.8rem/1.3 'Be Vietnam Pro'; color: var(--cream);
    animation: popIn .45s cubic-bezier(.2,1.4,.4,1) both; }
  .why em { font-style: normal; color: var(--mint); }
"""
BODY_C = r"""
const tQ = at('chọn đáp án', T * 0.4), tA = at('đáp án đúng', T * 0.62), tWhy = at('vì', tA + 1.2);
pos(add('div', 'vlabel', 'C · ĐỐ NHANH 3 GIÂY'), 12, 16.4);
pos(add('div', 'qhead popin', 'BẠN CHỌN ĐÁP ÁN NÀO?'), 12, 23.4);
// countdown ring 3 → 0 until the answer
const rg = add('div', 'ring'); pos(rg, 79, 20.4);
rg.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="rgba(244,241,230,.18)" stroke-width="9"/><circle id="arc" cx="50" cy="50" r="44" fill="none" stroke="#FFD84D" stroke-width="9" stroke-linecap="round" stroke-dasharray="276.5"/></svg><b>3</b>';
const arc = rg.querySelector('#arc'), num = rg.querySelector('b');
const tc0 = 0.3, tc1 = Math.max(tA - 0.1, 1);
VG.addSeek((t) => {
  const k = VG.clamp((t - tc0) / (tc1 - tc0), 0, 1);
  arc.style.strokeDashoffset = (276.5 * k).toFixed(1);
  num.textContent = t >= tc1 ? '✓' : String(Math.max(1, 3 - Math.floor(k * 3)));
  num.style.color = t >= tc1 ? '#8FE3B6' : '';
});
const q = add('div', 'qcard', 'When I arrived,<br>she <u>&nbsp;</u> .<small>(leave)</small>'); pos(q, 12, 39.4, 66); delay(q, 0.15);
sticker('mai-kinh', 80.6, 40, 26).classList.add('popin');
const A = [['A', 'left'], ['B', 'has left'], ['C', 'had left']];
A.forEach(([l, txt], i) => {
  const a = add('div', 'ans', '<i>' + l + '</i><span>' + txt + '</span>'); pos(a, 12, 68 + i * 12.6, 66); delay(a, 0.5 + i * 0.15);
  let last = null;
  VG.addSeek((t) => {
    const on = t >= tA;
    if (on === last) return; last = on;
    a.classList.toggle('ok', on && l === 'C'); a.classList.toggle('no', on && l !== 'C');
    a.querySelector('span').innerHTML = on && l !== 'C' ? '<s>' + txt + '</s>' : txt;
  });
});
const pt = add('div', 'pts', '+10'); pos(pt, 64, 95.6); delay(pt, tA + 0.15);
const w = add('div', 'why', 'Cô ấy rời đi <em>trước</em> khi tôi đến → <em>had + V3</em>'); pos(w, 12, 108, 66); delay(w, tWhy);
"""

# ------------------------------------------------------------------ D. VHS rewind
CSS_D = r"""
  body.vhs { background: radial-gradient(ellipse at 50% 40%, #1d5a4b 0%, #0f3b32 55%, #071f1a 100%); }
  .scan { position: absolute; inset: 0; z-index: 4; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0,0,0,.18) 0 .3rem, transparent .3rem .6rem); }
  .band { position: absolute; left: 0; width: 108rem; height: 7rem; z-index: 4; pointer-events: none;
    background: linear-gradient(180deg, transparent, rgba(244,241,230,.16) 40%, rgba(143,227,182,.22) 50%, transparent); filter: blur(.3rem); }
  .osd { position: absolute; font: 800 4.2rem/1 'Be Vietnam Pro'; letter-spacing: .08em; color: var(--cream); white-space: nowrap;
    text-shadow: -.35rem 0 rgba(255,60,120,.55), .35rem 0 rgba(60,240,220,.5); }
  .vt { position: absolute; font: 900 9.6rem/1.06 'Be Vietnam Pro'; letter-spacing: .02em; color: var(--cream);
    text-shadow: -.5rem 0 rgba(255,60,120,.5), .5rem 0 rgba(60,240,220,.45), 0 1rem 2rem rgba(0,0,0,.4); }
  .vt .y { color: var(--yel); }
  .clip { position: absolute; border-radius: 1.6rem; overflow: hidden; background: #0a2a23; border: .35rem solid var(--c); box-sizing: border-box;
    animation: popIn .4s cubic-bezier(.2,1.4,.4,1) both; }
  .clip .hd { position: absolute; left: 0; right: 0; top: 0; height: 6.4rem; background: var(--c); color: var(--g3); font: 900 2.9rem/6.4rem 'Be Vietnam Pro'; padding-left: 1.6rem; white-space: nowrap; }
  .clip .bd { position: absolute; left: 2rem; right: 1.6rem; top: 9rem; font: 800 4.6rem/1.2 'Be Vietnam Pro'; color: var(--cream); }
  .clip .ft { position: absolute; left: 2rem; bottom: 1.8rem; font: 400 3.4rem/1 'Pangolin'; color: var(--c); }
  .arrow { position: absolute; font: 900 6rem/1 'Be Vietnam Pro'; color: rgba(244,241,230,.6); animation: fadeIn .4s both; }
  .counter { position: absolute; font: 900 7rem/1 'Be Vietnam Pro'; letter-spacing: .06em; color: var(--yel); white-space: nowrap;
    text-shadow: -.4rem 0 rgba(255,60,120,.5), .4rem 0 rgba(60,240,220,.45); }
  .jit { position: absolute; inset: 0; }
  .cass { position: absolute; border-radius: 2rem; background: #16473c; border: .4rem solid rgba(244,241,230,.35); box-shadow: 0 1.6rem 3rem rgba(0,0,0,.4); }
  .cass .lab { position: absolute; left: 4rem; right: 4rem; top: 2.4rem; height: 7rem; border-radius: 1rem; background: #F4F1E6; color: var(--g3);
    font: 900 3rem/7rem 'Be Vietnam Pro'; text-align: center; letter-spacing: .06em; }
  .cass .win { position: absolute; left: 10rem; right: 10rem; top: 12.4rem; height: 11rem; border-radius: 5.5rem; background: #0a2620; }
  .reel { position: absolute; top: 13.2rem; width: 9.4rem; height: 9.4rem; border-radius: 50%; background: radial-gradient(circle, #0a2620 0 18%, #F4F1E6 20% 30%, #3b2a20 32% 100%); }
  .reel i { position: absolute; left: 50%; top: 50%; width: 1rem; height: 4.6rem; margin: -2.3rem 0 0 -.5rem; background: #F4F1E6; border-radius: .5rem; }
"""
BODY_D = r"""
document.body.classList.add('vhs');
const tVD = at('ví dụ', T * 0.55), tArr = at('arrived', tVD + 0.7), tLeft = at('had left', tArr + 0.7);
const tRw = tLeft - 0.25, tRw1 = tRw + 0.9;
pos(add('div', 'vlabel', 'D · TUA BĂNG VHS'), 12, 16.4);
const J = add('div', 'jit');
const play = add('div', 'osd', '▶ PLAY', J); pos(play, 12, 23.6);
const date = add('div', 'osd', '17.12.2026', J); date.style.right = '12rem'; date.style.top = '23.6rem';
const vt = add('div', 'vt', '', J); pos(vt, 12, 33, 84);
const TITLE = 'QUÁ KHỨ\nHOÀN THÀNH';
const chip = add('div', 'osd', 'TỔNG ÔN 2 PHÚT', J); pos(chip, 12, 56.6); chip.style.color = '#FFD84D'; delay(chip, 1.2); chip.classList.add('fadein');
// two clips: ② plays first (said first), ① appears when the tape rewinds
const c2 = add('div', 'clip', '<div class="hd">② 19:30 · SAU</div><div class="bd">I arrived</div><div class="ft">quá khứ đơn</div>', J);
pos(c2, 46, 66, 32, 30); c2.style.setProperty('--c', '#FFD84D'); delay(c2, tArr);
const c1 = add('div', 'clip', '<div class="hd">① 19:00 · TRƯỚC</div><div class="bd">she had left</div><div class="ft">quá khứ hoàn thành</div>', J);
pos(c1, 12, 66, 32, 30); c1.style.setProperty('--c', '#8FE3B6'); delay(c1, tRw1 - 0.2);
const ar = add('div', 'arrow', '→', J); pos(ar, 42.2, 76); delay(ar, tRw1);
const ctr = add('div', 'counter', '', J); pos(ctr, 12, 103);
const cs = add('div', 'cass', '', J); pos(cs, 18, 66, 54, 28);
add('div', 'lab', 'MAI TIẾNG ANH · VIDEO 4', cs); add('div', 'win', '', cs);
const reels = [10.6, 34].map((x) => { const r = add('div', 'reel', '', cs); r.style.left = x + 'rem'; for (let k = 0; k < 3; k++) { const s = add('i', '', '', r); s.style.transform = 'rotate(' + k * 60 + 'deg)'; } return r; });
const scan = add('div', 'scan'); const band = add('div', 'band');
const fmt = (m) => { const h = Math.floor(m / 60), mm = Math.floor(m % 60), ss = Math.floor((m * 60) % 60); return 'REC ' + h + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0'); };
VG.addSeek((t) => {
  // typewriter title
  const n = Math.floor(VG.clamp(t / 1.1, 0, 1) * TITLE.length);
  if (vt.dataset.n !== String(n)) vt.dataset.n = n, vt.innerHTML = VG.esc(TITLE.slice(0, n)).replace('\n', '<br>').replace('HOÀN THÀNH', '<span class="y">HOÀN THÀNH</span>');
  // rewind: OSD, counter rolls back 19:30 → 19:00, picture jitters, tracking band races
  const rw = t >= tRw && t < tRw1;
  const pl = rw ? '◀◀ REWIND' : '▶ PLAY'; if (play.textContent !== pl) play.textContent = pl;
  const k = VG.clamp((t - tRw) / (tRw1 - tRw), 0, 1);
  const minutes = t < tArr ? 19 * 60 + 30 : 19 * 60 + 30 - 30 * VG.ease(k);
  ctr.textContent = t < tArr - 0.2 ? '' : fmt(minutes);
  J.style.transform = rw ? 'translate(' + (Math.sin(t * 90) * 0.8).toFixed(2) + 'rem,' + (Math.sin(t * 57) * 0.6).toFixed(2) + 'rem) skewX(' + (Math.sin(t * 40) * 2).toFixed(2) + 'deg)' : '';
  const by = rw ? ((t * 260) % 200) - 10 : 150 + Math.sin(t * 1.3) * 30;
  band.style.top = by.toFixed(1) + 'rem'; band.style.opacity = rw ? 1 : 0.5;
  const ang = t < tRw ? t * 140 : (t < tRw1 ? tRw * 140 - (t - tRw) * 1400 : tRw * 140 - 0.9 * 1400 + (t - tRw1) * 140);
  reels.forEach((r) => { r.style.transform = 'rotate(' + ang.toFixed(1) + 'deg)'; });
  cs.style.opacity = t < tArr - 0.3 ? 1 : Math.max(0, 1 - (t - (tArr - 0.3)) / 0.3);
});
"""

SAY = "Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn thì quá khứ hoàn thành. Ví dụ: <en>When I arrived, she had left.</en>"
SAY_C = ("Đố nhanh trong ba giây: <en>When I arrived, she...</en> chọn đáp án nào? "
         "Đáp án đúng là C, <en>had left</en>, vì cô ấy rời đi trước khi tôi đến.")

STYLES = [
    ("style-a", CSS_A, BODY_A, ["mai-tuan-loc-hop-qua"], SAY, [("pop-message", 0.9), ("pop-message", "arrived"), ("swipe-organic", "had left")]),
    ("style-b", CSS_B, BODY_B, ["mai-banh-gung"], SAY, [("pop-rubber", 0.1), ("pop-rubber", 0.45), ("drop-bubble", 1.0), ("pop-organic", "had left")]),
    ("style-c", CSS_C, BODY_C, ["mai-kinh"], SAY_C, [("clock-countdown-3s", 0.4), ("confirm-bright", "đáp án đúng")]),
    ("style-d", CSS_D, BODY_D, [], SAY, [("click-mechanical", 0.05), ("tape-stop-brake", "had left")]),
]


def main() -> None:
    custom = HERE / "custom"
    scenes = []
    for sid, css, body, stickers, say, sfx in STYLES:
        html = (ms.PAGE.replace("__CSS__", BASE_CSS + css).replace("__KIT__", ms.KIT).replace("__BODY__", body).replace("__SUBS__", ms.SUBS))
        (custom / f"{sid}.html").write_text(html, encoding="utf-8")
        cues = [dict(type=k, volume=0.4, **({"t": w} if isinstance(w, (int, float)) else {"at": w})) for k, w in sfx]
        scenes.append({"id": sid, "kind": "custom", "images": [{"path": f"media/stickers/{s}.png", "caption": s} for s in stickers],
                       "narration": say, "sfx_cues": cues})
    proj = {"title": "Video 4 – so sánh 4 style (giọng Edge tạm)", "slug": "mai-qkht-styles", "template": "creative", "aspect": "9:16", "fps": 30,
            "voice": {"provider": "edge", "name": "hoaimy", "rate": "+10%"}, "music": {"file": "calm-synth.mp3", "volume": 0.12}, "sfx": "rich",
            "brand": {"name": "Mai Tiếng Anh", "handle": "@mai.ting.anh"}, "scenes": scenes}
    (HERE / "styles.json").write_text(json.dumps(proj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(scenes)} style scenes written; styles.json updated")


if __name__ == "__main__":
    main()
