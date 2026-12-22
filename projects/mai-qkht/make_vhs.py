"""Video 4 (`mai-qkht`, thì quá khứ hoàn thành) in the style the user picked on 2026-12-17: D "Tua băng VHS".

The whole lesson is one tape: VHS OSD (▶ PLAY / ◀◀ REWIND), scanlines, a tracking band, RGB-split titles,
chapters CH.1 cấu trúc / CH.2 cách dùng / CH.3 dấu hiệu. Teaching device: whenever the narration says the
earlier action (had + V3), the tape REWINDS and the earlier clip ① appears left of the later clip ②.

- writes custom/<id>.html for all 12 scenes of project.json and sets their sfx_cues (narration untouched:
  the studio voice cache is keyed on it)
- writes nhap-giong-tam.json: the same 12 scenes with a TEMPORARY Edge voice (slug mai-qkht-nhap-giong-tam),
  only so the user can watch the full visuals before Codex makes the real voice. Never a timeline for the voice.

Usage:  python projects/mai-qkht/make_vhs.py
        vidgen build projects/mai-qkht/nhap-giong-tam.json      (draft, Edge voice)
        vidgen build projects/mai-qkht/project.json             (final, studio voice, after Codex)
"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SUBS = (HERE / "styles" / "_subs.js").read_text(encoding="utf-8")

CSS = r"""
  :root {
    --g1: #216151; --g2: #124036; --g3: #0C3730; --board: #08241F; --cream: #F4F1E6; --yel: #FFD84D; --mint: #8FE3B6;
    --red: #E2574A; --salmon: #F5A08F;
    --vg-sub-color: #F4F1E6; --vg-sub-accent: #FFD84D; --vg-sub-size: 4.4rem; --vg-sub-weight: 800;
    --vg-sub-bg: transparent; --vg-sub-shadow: none; --vg-sub-dim: .6;
  }
  body { background: radial-gradient(ellipse at 50% 40%, #1f5e4e 0%, #113f35 55%, #08221d 100%); color: var(--cream); }
  .tiles { position: absolute; inset: 0; opacity: .5;
    background-image: linear-gradient(rgba(143,227,182,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(143,227,182,.06) 1px, transparent 1px);
    background-size: 6rem 6rem; }
  #stage { position: absolute; inset: 0; }

  /* subtitle dock: same edges as the content column x 12–78rem, bottom at y 144rem (TikTok safe zone) */
  #vg-subs { left: 12rem; right: 30rem; bottom: 48rem; height: 12.6rem; padding: 0 2.6rem; box-sizing: border-box; align-items: center; z-index: 6;
    background: var(--board); border: .3rem solid rgba(143,227,182,.45); border-radius: 1.6rem; box-shadow: 0 1.2rem 2.4rem rgba(0,0,0,.3); }
  .vg-cue { text-wrap: balance; padding: 0; background: transparent; line-height: 1.24; }

  /* VHS layer */
  .jit { position: absolute; inset: 0; }
  .scan { position: absolute; inset: 0; z-index: 4; pointer-events: none; background: repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 .3rem, transparent .3rem .6rem); }
  .band { position: absolute; left: 0; width: 108rem; height: 7rem; z-index: 4; pointer-events: none;
    background: linear-gradient(180deg, transparent, rgba(244,241,230,.14) 40%, rgba(143,227,182,.2) 50%, transparent); filter: blur(.3rem); }
  .noise { position: absolute; inset: 0; z-index: 4; pointer-events: none; opacity: 0;
    background: repeating-linear-gradient(0deg, rgba(244,241,230,.5) 0 .2rem, transparent .2rem 1.1rem), repeating-linear-gradient(90deg, rgba(0,0,0,.25) 0 .5rem, transparent .5rem 1.7rem); }
  .osd { position: absolute; font: 800 4.2rem/1 'Be Vietnam Pro'; letter-spacing: .08em; color: var(--cream); white-space: nowrap;
    text-shadow: -.35rem 0 rgba(255,60,120,.55), .35rem 0 rgba(60,240,220,.5); }
  .osd.r { font-size: 3.2rem; color: var(--mint); top: 18rem; }
  .osd.rw { color: var(--yel); }

  .vt { position: absolute; font: 900 9.6rem/1.06 'Be Vietnam Pro'; letter-spacing: .02em; color: var(--cream);
    text-shadow: -.5rem 0 rgba(255,60,120,.5), .5rem 0 rgba(60,240,220,.45), 0 1rem 2rem rgba(0,0,0,.4); }
  .vt .y, .ch .y { color: var(--yel); }
  .caret { display: inline-block; width: .5em; height: .1em; margin-left: .06em; background: var(--cream); }
  .ch { position: absolute; font: 900 9rem/1.04 'Be Vietnam Pro'; letter-spacing: .01em; color: var(--cream); white-space: nowrap;
    text-shadow: -.5rem 0 rgba(255,60,120,.5), .5rem 0 rgba(60,240,220,.45), 0 1rem 2rem rgba(0,0,0,.4);
    animation: glitchIn .6s steps(1, end) both, fadeIn .01s both; }
  @keyframes glitchIn {
    0% { transform: translateX(-3rem) skewX(-14deg); clip-path: inset(0 0 62% 0); opacity: 1; }
    20% { transform: translateX(2.4rem); clip-path: inset(38% 0 0 0); }
    40% { transform: translateX(-1.2rem) skewX(8deg); clip-path: inset(0 0 22% 0); }
    60% { transform: translateX(.8rem); clip-path: inset(12% 0 0 0); }
    80%, 100% { transform: none; clip-path: inset(-20% -5% -20% -5%); } }
  @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
  .popin { animation: popIn .45s cubic-bezier(.2,1.6,.4,1) both; }
  @keyframes popIn { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
  .fadein { animation: fadeIn .4s both; }
  .slidein { animation: slideIn .45s cubic-bezier(.2,1.3,.4,1) both; }
  @keyframes slideIn { from { opacity: 0; transform: translateX(-7rem); } to { opacity: 1; transform: none; } }

  .stk { position: absolute; filter: drop-shadow(0 1.2rem 1.6rem rgba(0,0,0,.35)); }

  /* chapter chips ① ② ③ */
  .num { position: absolute; width: 7.4rem; height: 7.4rem; border-radius: 1.4rem; display: grid; place-items: center; box-sizing: border-box;
    font: 900 4.2rem/1 'Be Vietnam Pro'; color: rgba(244,241,230,.55); border: .3rem solid rgba(143,227,182,.35); background: rgba(8,36,31,.6); }
  .num.on { background: var(--yel); color: var(--g3); border-color: var(--yel); animation: popIn .4s cubic-bezier(.2,1.6,.4,1) both; }
  .numlab { position: absolute; font: 400 4rem/7.4rem 'Pangolin'; color: var(--mint); white-space: nowrap; }

  .rule { position: absolute; font: 900 5rem/1.22 'Be Vietnam Pro'; letter-spacing: -.01em; color: var(--cream); text-wrap: balance; }
  .rule .w { display: inline-block; animation: wIn .4s cubic-bezier(.2,1.2,.4,1) both; }
  .rule .w.y { color: var(--yel); } .rule .w.m { color: var(--mint); }
  @keyframes wIn { from { opacity: 0; transform: translateY(1.6rem); } to { opacity: 1; transform: none; } }

  /* tape clips */
  .clip { position: absolute; border-radius: 1.6rem; overflow: hidden; background: #0a2a23; border: .35rem solid var(--c); box-sizing: border-box;
    box-shadow: 0 1.4rem 2.6rem rgba(0,0,0,.35); animation: popIn .4s cubic-bezier(.2,1.4,.4,1) both; }
  .clip .hd { position: absolute; left: 0; right: 0; top: 0; height: 6.4rem; background: var(--c); color: var(--g3);
    font: 900 3rem/6.4rem 'Be Vietnam Pro'; padding-left: 1.8rem; white-space: nowrap; letter-spacing: .02em; }
  .clip .bd { position: absolute; left: 2.2rem; right: 2rem; top: 9rem; font: 800 4.6rem/1.2 'Be Vietnam Pro'; color: var(--cream); text-wrap: balance; }
  .clip .ft { position: absolute; left: 2.2rem; right: 2rem; bottom: 2rem; font: 400 3.6rem/1.1 'Pangolin'; color: var(--c); }
  .clip .bd .y { color: var(--yel); } .clip .bd .m { color: var(--mint); } .clip .bd .s { color: var(--salmon); }
  .clip.dim { filter: saturate(.3) brightness(.6); }
  .arrow { position: absolute; font: 900 6rem/1 'Be Vietnam Pro'; color: rgba(244,241,230,.65); animation: fadeIn .4s both; }

  .counter { position: absolute; font: 900 7rem/1 'Be Vietnam Pro'; letter-spacing: .06em; color: var(--yel); white-space: nowrap;
    text-shadow: -.4rem 0 rgba(255,60,120,.5), .4rem 0 rgba(60,240,220,.45); }

  /* example sentence card */
  .sent { position: absolute; border-radius: 2rem; background: var(--cream); color: var(--g3); padding: 2.2rem 2.6rem; box-sizing: border-box;
    font: 800 4.8rem/1.3 'Be Vietnam Pro'; box-shadow: 0 1.4rem 2.6rem rgba(0,0,0,.35); animation: slideIn .45s cubic-bezier(.2,1.3,.4,1) both; }
  .sent .tag { display: inline-block; margin-right: 1.4rem; padding: .5rem 1.1rem; border-radius: .8rem; background: var(--g3); color: var(--yel);
    font: 900 2.6rem/1 'Be Vietnam Pro'; letter-spacing: .06em; vertical-align: .6rem; }
  mark, .vi b, .vi i, .sent .nw { white-space: nowrap; }
  mark { color: inherit; padding: 0 .1em; border-radius: .5rem; background: no-repeat 0 0 / 0% 100%; animation: hl .45s both; }
  mark.y { background-image: linear-gradient(rgba(255,216,77,.95), rgba(255,216,77,.95)); }
  mark.m { background-image: linear-gradient(rgba(143,227,182,.95), rgba(143,227,182,.95)); }
  @keyframes hl { to { background-size: 100% 100%; } }
  .vi { position: absolute; border-radius: 1.6rem; background: rgba(8,36,31,.85); border: .25rem solid rgba(143,227,182,.35); padding: 1.8rem 2.4rem;
    box-sizing: border-box; font: 400 4.2rem/1.25 'Pangolin'; color: var(--cream); animation: slideIn .45s cubic-bezier(.2,1.3,.4,1) both; }
  .vi b { font-weight: 400; color: var(--mint); } .vi i { font-style: normal; color: var(--yel); }

  /* formula blocks */
  .blk { position: absolute; height: 13rem; border-radius: 1.8rem; display: grid; place-items: center; box-sizing: border-box;
    font: 900 5.4rem/1 'Be Vietnam Pro'; color: var(--g3); box-shadow: inset 0 -.9rem 0 rgba(0,0,0,.14), 0 1.2rem 2rem rgba(0,0,0,.3);
    animation: popIn .45s cubic-bezier(.2,1.5,.4,1) both; }
  .blk.c { background: var(--cream); } .blk.m { background: var(--mint); } .blk.y { background: var(--yel); }
  .plus { position: absolute; font: 900 6rem/13rem 'Be Vietnam Pro'; color: var(--mint); animation: fadeIn .3s both; }
  .blab { position: absolute; font: 400 3.6rem/1 'Pangolin'; color: var(--cream); white-space: nowrap; animation: fadeIn .4s both; }

  .tok { position: absolute; top: 9.4rem; height: 8.4rem; padding: 0 2.2rem; border-radius: 1.4rem; display: grid; place-items: center; box-sizing: border-box;
    font: 900 4.8rem/1 'Be Vietnam Pro'; color: var(--g3); white-space: nowrap; }
  .tok.c { background: var(--cream); } .tok.m { background: var(--mint); } .tok.y { background: var(--yel); } .tok.q { background: none; color: var(--yel); font-size: 7rem; }
  ins { text-decoration: none; display: inline-block; color: var(--salmon); animation: insIn .5s cubic-bezier(.2,1.5,.4,1) both; }
  @keyframes insIn { from { opacity: 0; transform: scale(1.3); } to { opacity: 1; transform: none; } }
  ins { transform-origin: 50% 100%; }

  .pill { position: absolute; padding: 1.4rem 2.4rem; border-radius: 99rem; font: 900 5rem/1 'Be Vietnam Pro'; white-space: nowrap; color: var(--g3);
    box-shadow: 0 .8rem 1.6rem rgba(0,0,0,.3); animation: popIn .45s cubic-bezier(.2,1.6,.4,1) both; }
  .pill.y { background: var(--yel); } .pill.m { background: var(--mint); } .pill.c { background: var(--cream); }
  .pill.sm { font-size: 3.4rem; padding: 1.1rem 1.8rem; }

  .subj { position: absolute; height: 8rem; padding: 0 2rem; border-radius: 1.4rem; display: grid; place-items: center; box-sizing: border-box;
    background: rgba(244,241,230,.12); border: .3rem solid rgba(244,241,230,.4); font: 800 4rem/1 'Be Vietnam Pro'; color: var(--cream);
    animation: popIn .35s cubic-bezier(.2,1.6,.4,1) both; }
  .strike { position: absolute; font: 800 4rem/1 'Be Vietnam Pro'; color: var(--salmon); white-space: nowrap; animation: fadeIn .4s both; }
  .strike s { text-decoration-thickness: .5rem; text-decoration-color: var(--red); }

  /* tape timeline */
  .tape { position: absolute; height: 7rem; border-radius: 1rem; background: linear-gradient(180deg, #3b2a20, #2a1d16); box-sizing: border-box;
    border: .3rem solid rgba(244,241,230,.25); transform-origin: 0 50%; animation: grow .7s cubic-bezier(.3,.8,.3,1) both; }
  .tape::before { content: ''; position: absolute; left: 0; right: 0; top: 1.2rem; height: 3.4rem;
    background: repeating-linear-gradient(90deg, rgba(244,241,230,.18) 0 .3rem, transparent .3rem 4rem); }
  @keyframes grow { from { transform: scaleX(0); } to { transform: none; } }
  .mk { position: absolute; width: 5.8rem; height: 5.8rem; margin: -2.9rem 0 0 -2.9rem; border-radius: 50%; display: grid; place-items: center;
    font: 900 3.4rem/1 'Be Vietnam Pro'; color: var(--g3); box-shadow: 0 .5rem 1rem rgba(0,0,0,.35); animation: popIn .45s cubic-bezier(.2,1.6,.4,1) both; }
  .mk.y { background: var(--yel); } .mk.m { background: var(--mint); }
  .tlab { position: absolute; font: 800 3.4rem/1 'Be Vietnam Pro'; white-space: nowrap; translate: -50% 0; animation: fadeIn .4s both; }
  .tlab.y { color: var(--yel); } .tlab.m { color: var(--mint); } .tlab.c { color: rgba(244,241,230,.75); font: 400 3.6rem/1 'Pangolin'; }
  .head { position: absolute; width: .6rem; margin-left: -.3rem; background: var(--yel); box-shadow: 0 0 1.6rem var(--yel); border-radius: .3rem; }
  .flag { position: absolute; width: .7rem; margin-left: -.35rem; background: var(--red); border-radius: .3rem; animation: fadeIn .3s both; }

  /* cassette */
  .cass { position: absolute; border-radius: 2rem; background: #16473c; border: .4rem solid rgba(244,241,230,.35); box-shadow: 0 1.6rem 3rem rgba(0,0,0,.4); }
  .cass .lab { position: absolute; left: 4rem; right: 4rem; top: 2.4rem; height: 7rem; border-radius: 1rem; background: var(--cream); color: var(--g3);
    font: 900 3rem/7rem 'Be Vietnam Pro'; text-align: center; letter-spacing: .06em; }
  .cass .win { position: absolute; left: 10rem; right: 10rem; top: 12.4rem; height: 11rem; border-radius: 5.5rem; background: #0a2620; }
  .reel { position: absolute; top: 13.2rem; width: 9.4rem; height: 9.4rem; border-radius: 50%; background: radial-gradient(circle, #0a2620 0 18%, #F4F1E6 20% 30%, #3b2a20 32% 100%); }
  .reel i { position: absolute; left: 50%; top: 50%; width: 1rem; height: 4.6rem; margin: -2.3rem 0 0 -.5rem; background: var(--cream); border-radius: .5rem; }

  /* chapter menu rows */
  .mrow { position: absolute; height: 10rem; border-radius: 1.4rem; display: flex; align-items: center; gap: 2.4rem; padding: 0 2.4rem; box-sizing: border-box;
    background: rgba(8,36,31,.75); border: .25rem solid rgba(143,227,182,.25); font: 900 3.8rem/1 'Be Vietnam Pro'; color: rgba(244,241,230,.45);
    animation: slideIn .45s cubic-bezier(.2,1.3,.4,1) both; }
  .mrow b { font: 900 2.8rem/1 'Be Vietnam Pro'; padding: .8rem 1.2rem; border-radius: .8rem; background: rgba(143,227,182,.18); color: rgba(244,241,230,.55); letter-spacing: .04em; }
  .mrow.lit { color: var(--cream); border-color: rgba(143,227,182,.6); } .mrow.lit b { background: var(--mint); color: var(--g3); }
  .mrow.sel { background: var(--yel); color: var(--g3); border-color: var(--yel); } .mrow.sel b { background: var(--g3); color: var(--yel); }
  .mrow .tick { margin-left: auto; width: 5.4rem; height: 5.4rem; border-radius: 50%; display: grid; place-items: center; background: var(--mint); color: var(--g3);
    font: 900 3.4rem/1 'Be Vietnam Pro'; animation: popIn .35s cubic-bezier(.2,1.6,.4,1) both; }
  .mrow .sub { font: 400 3.4rem/1 'Pangolin'; color: rgba(244,241,230,.7); margin-left: auto; white-space: nowrap; }

  .stamp { position: absolute; padding: 1.1rem 1.6rem; border-radius: 1rem; border: .45rem solid var(--salmon); color: var(--salmon); white-space: nowrap;
    font: 900 2.9rem/1.1 'Be Vietnam Pro'; letter-spacing: .04em; rotate: -5deg; animation: stampIn .4s cubic-bezier(.2,1.6,.4,1) both; }
  @keyframes stampIn { from { opacity: 0; transform: scale(2.2); } to { opacity: 1; transform: none; } }

  /* verb table */
  .vcol { position: absolute; }
  .vcol h4 { margin: 0 0 1.8rem; font: 900 4rem/1 'Be Vietnam Pro'; white-space: nowrap; }
  .vcol h4 small { font: 400 3.4rem/1 'Pangolin'; margin-left: .6rem; }
  .vcol p { margin: 0 0 1.4rem; font: 800 3.8rem/1 'Be Vietnam Pro'; color: var(--cream); white-space: nowrap; animation: slideIn .4s cubic-bezier(.2,1.3,.4,1) both; }
  .vcol p span { color: var(--c); }

  /* spines (keyword tapes) */
  .spine { position: absolute; height: 9.4rem; border-radius: 1.2rem; display: flex; align-items: center; box-sizing: border-box; overflow: hidden;
    background: #0a2a23; border: .3rem solid rgba(244,241,230,.3); box-shadow: 0 .8rem 1.6rem rgba(0,0,0,.3); animation: slideIn .4s cubic-bezier(.2,1.4,.4,1) both; }
  .spine i { width: 2.4rem; align-self: stretch; background: var(--c); flex: none; }
  .spine span { margin-left: 1.6rem; height: 6.4rem; padding: 0 1.6rem; border-radius: .8rem; display: grid; place-items: center; background: var(--cream); color: var(--g3);
    font: 900 4.4rem/1 'Be Vietnam Pro'; white-space: nowrap; }

  .warn { position: absolute; border-radius: 2rem; background: rgba(8,36,31,.9); border: .4rem solid var(--salmon); padding: 2.4rem 2.6rem 2.4rem 11rem; box-sizing: border-box;
    font: 900 4.6rem/1.25 'Be Vietnam Pro'; color: var(--cream); animation: popIn .45s cubic-bezier(.2,1.4,.4,1) both; }
  .warn .ic { position: absolute; left: 2.6rem; top: 2.4rem; width: 6.4rem; height: 6.4rem; color: var(--salmon); }
  .warn .ic svg { width: 100%; height: 100%; }
  .warn p { margin: 1.4rem 0 0; font: 400 4.2rem/1.25 'Pangolin'; color: var(--cream); animation: fadeIn .4s both; }
  .warn p b { font-weight: 400; color: var(--mint); }

  .batt { position: absolute; width: 10rem; height: 4.8rem; border: .45rem solid currentColor; border-radius: 1rem; box-sizing: border-box; padding: .45rem; }
  .batt::after { content: ''; position: absolute; right: -1.4rem; top: 1.1rem; width: .9rem; height: 1.8rem; background: currentColor; border-radius: 0 .4rem .4rem 0; }
  .batt i { display: block; height: 100%; border-radius: .4rem; background: currentColor; }
  .ico { position: absolute; color: var(--g3); }
  .ico svg { width: 100%; height: 100%; }

  .bigbtn { position: absolute; display: flex; align-items: center; gap: 2.4rem; padding: 2.4rem 2.4rem; border-radius: 2.4rem; box-sizing: border-box;
    font: 900 4.6rem/1.08 'Be Vietnam Pro'; white-space: nowrap; color: var(--g3); box-shadow: inset 0 -1rem 0 rgba(0,0,0,.14), 0 1.4rem 2.6rem rgba(0,0,0,.35);
    animation: popIn .5s cubic-bezier(.2,1.5,.4,1) both; }
  .bigbtn.y { background: var(--yel); } .bigbtn.m { background: var(--mint); }
  .bigbtn .ic { width: 9rem; height: 9rem; flex: none; border-radius: 2rem; background: var(--g3); color: var(--cream); display: grid; place-items: center; }
  .bigbtn .ic svg { width: 6rem; height: 6rem; }
  .bigbtn small { display: block; margin-top: .8rem; font: 400 3.8rem/1 'Pangolin'; }
"""

KIT = r"""
const T = VG.duration;
const STAGE = document.getElementById('stage');
let ROOT = STAGE;
const nrm = (s) => String(s).normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
/* first time the narration says `p` at or after `after` seconds (VG.timeOf only finds the first one) */
function atAfter(p, after, fb) {
  const ph = String(p).split(/\s+/).map(nrm).filter(Boolean), W = VG.words || [];
  for (let i = 0; i + ph.length <= W.length; i++) {
    if (W[i].t0 < after) continue;
    let ok = true;
    for (let j = 0; j < ph.length; j++) if (nrm(W[i + j].text) !== ph[j]) { ok = false; break; }
    if (ok) return W[i].t0;
  }
  return fb;
}
const at = (p, fb) => atAfter(p, -1, fb);
const add = (tag, cls, html, parent) => { const e = VG.el(tag, cls, html); (parent || ROOT).appendChild(e); return e; };
const pos = (e, x, y, w, h) => { if (x != null) e.style.left = x + 'rem'; if (y != null) e.style.top = y + 'rem'; if (w != null) e.style.width = w + 'rem'; if (h != null) e.style.height = h + 'rem'; return e; };
const delay = (e, t) => { e.style.animationDelay = (+t).toFixed(3) + 's'; return e; };
const stickerUrl = (cap) => { const g = (VG.gallery || []).find((x) => x.caption === cap) || (VG.gallery || [])[0]; return g ? g.url : ''; };
function sticker(cap, x, y, h, t0) {
  const im = add('img', 'stk popin'); im.src = stickerUrl(cap); pos(im, x, y); im.style.height = h + 'rem'; delay(im, t0 == null ? 0.15 : t0);
  return im;
}
function icon(name, parent, cls) { const w = add('div', cls || 'ico', '', parent); w.appendChild(VG.icon(name, { stroke: 2.4 })); return w; }

/* the VHS frame: OSD status (PLAY / REWIND / custom), chapter label, scanlines, tracking band, noise.
   rws = [[t0, t1], ...] rewind windows; status = [[t, 'TEXT'], ...] overrides after t. Everything added after this jitters. */
function frame(right, rws, status) {
  const J = add('div', 'jit', '', STAGE);
  const play = add('div', 'osd', '', J); pos(play, 12, 17.4); play.dataset.qaPass = '1';  // status flips on purpose (PLAY ↔ REWIND)
  const R = add('div', 'osd r', right, J); R.style.right = '12rem';
  add('div', 'scan', '', STAGE); const band = add('div', 'band', '', STAGE); const nz = add('div', 'noise', '', STAGE);
  rws = rws || []; status = status || [];
  if (typeof xmasSky === 'function') xmasSky(rws);
  VG.addSeek((t) => {
    const r = rws.find(([a, b]) => t >= a && t < b);
    let txt = r ? '◀◀ REWIND' : '▶ PLAY';
    status.forEach(([ts, s]) => { if (!r && t >= ts) txt = s; });
    if (play.textContent !== txt) play.textContent = txt;
    play.classList.toggle('rw', !!r);
    J.style.transform = r ? 'translate(' + (Math.sin(t * 90) * 0.8).toFixed(2) + 'rem,' + (Math.sin(t * 57) * 0.6).toFixed(2) + 'rem) skewX(' + (Math.sin(t * 40) * 1.6).toFixed(2) + 'deg)' : '';
    band.style.top = (r ? ((t * 260) % 200) - 10 : 150 + Math.sin(t * 1.3) * 30).toFixed(1) + 'rem';
    band.style.opacity = r ? 1 : 0.45;
    nz.style.opacity = r ? (0.1 + 0.08 * Math.abs(Math.sin(t * 50))).toFixed(3) : 0;
  });
  ROOT = J;
  return J;
}
/* typewriter: '\n' = line break, [..] = yellow */
function typeOn(el, src, t0, dur) {
  const chars = []; let y = false;
  for (const c of src) { if (c === '[') { y = true; continue; } if (c === ']') { y = false; continue; } chars.push([c, y]); }
  el.dataset.qaPass = '1';
  let last = -1;
  VG.addSeek((t) => {
    const n = Math.round(VG.clamp((t - t0) / dur, 0, 1) * chars.length);
    if (n === last) return; last = n;
    let h = '', cur = false;
    for (let i = 0; i < n; i++) { const [c, yy] = chars[i]; if (yy !== cur) { h += yy ? '<span class="y">' : '</span>'; cur = yy; } h += c === '\n' ? '<br>' : VG.esc(c); }
    if (cur) h += '</span>';
    el.innerHTML = h + (n < chars.length ? '<i class="caret"></i>' : '');
  });
}
function chapter(html, x, y, t0, size) { const c = add('div', 'ch', html); pos(c, x, y); if (size) c.style.fontSize = size + 'rem'; delay(c, t0 == null ? 0.05 : t0); return c; }
/* ① ② ③ chips; `on` = index lit at time tOn */
function nums(x, y, on, tOn, label) {
  ['1', '2', '3'].forEach((n, i) => {
    const e = add('div', 'num', n); pos(e, x + i * 8.8, y);
    if (i === on) { VG.addSeek((t) => e.classList.toggle('on', t >= tOn)); }
  });
  if (label) { const l = add('div', 'numlab fadein', label); pos(l, x + 27.6, y); delay(l, tOn); }
}
function rule(el, html, t0, step) {
  const tmp = document.createElement('div'); tmp.innerHTML = html; let i = 0;
  tmp.childNodes.forEach((nd) => {
    const cls = nd.nodeName === 'I' ? ' y' : nd.nodeName === 'B' ? ' m' : '';
    String(nd.textContent).split(/\s+/).filter(Boolean).forEach((wd) => {
      const s = VG.el('span', 'w' + cls, VG.esc(wd)); delay(s, t0 + i * step); el.appendChild(s); el.appendChild(document.createTextNode(' ')); i++;
    });
  });
  return el;
}
function clip(x, y, w, h, color, hd, bd, ft, t) {
  const c = add('div', 'clip', '<div class="hd">' + hd + '</div><div class="bd">' + bd + '</div>' + (ft ? '<div class="ft">' + ft + '</div>' : ''));
  pos(c, x, y, w, h); c.style.setProperty('--c', color); delay(c, t); return c;
}
function sent(x, y, w, html, t) { const s = add('div', 'sent', html); pos(s, x, y, w); delay(s, t); return s; }
function marks(el, times) { el.querySelectorAll('mark').forEach((m, i) => delay(m, times[i])); }
function cassette(x, y, w, h, label) {
  const cs = add('div', 'cass'); pos(cs, x, y, w, h);
  add('div', 'lab', label, cs); add('div', 'win', '', cs);
  const reels = [10.6, w - 20].map((rx) => { const r = add('div', 'reel', '', cs); r.style.left = rx + 'rem'; for (let k = 0; k < 3; k++) { const s = add('i', '', '', r); s.style.transform = 'rotate(' + k * 60 + 'deg)'; } return r; });
  return { cs, reels };
}
"""

# ------------------------------------------------------------------------------- Christmas layer (preview)
# Level 1 "nhẹ": snow + a string of fairy lights along the top. Level 2 "đậm": + warm bokeh, twinkles, two ornaments
# hanging from the wire, snow caps on the cards and on the subtitle dock. The REWIND device carries over: during a
# rewind the snow flies back up and the light chase runs backwards. Only injected when level > 0.
XCSS = r"""
  .xsky { position: absolute; left: 0; top: 0; width: 108rem; height: 192rem; pointer-events: none; }
  .orn { position: absolute; translate: -50% 0; transform-origin: 50% 0; filter: drop-shadow(0 .8rem 1rem rgba(0,0,0,.35)); pointer-events: none; }
  .clip { overflow: visible; } .clip .hd { border-radius: 1.25rem 1.25rem 0 0; }
  .cap { position: absolute; left: .6rem; right: .6rem; top: -2.3rem; height: 2.6rem; border-radius: 1.6rem 1.6rem 1.1rem 1.1rem;
    background: linear-gradient(180deg, #fff 0 55%, #dfeee8); box-shadow: 0 .35rem .5rem rgba(0,0,0,.18); pointer-events: none; z-index: 2; }
  .cap::before { content: ''; position: absolute; left: 6%; right: 8%; top: -1rem; height: 1.8rem;
    background: radial-gradient(ellipse 18% 100% at 14% 100%, #fff 96%, transparent), radial-gradient(ellipse 22% 100% at 47% 100%, #fff 96%, transparent),
                radial-gradient(ellipse 16% 90% at 83% 100%, #fff 96%, transparent); }
  .cap::after { content: ''; position: absolute; left: 0; right: 0; top: 2.2rem; height: 1.1rem;
    background: radial-gradient(ellipse 1.1rem 1.1rem at 22% 0, #f4faf7 96%, transparent), radial-gradient(ellipse .8rem .8rem at 58% 0, #f4faf7 96%, transparent),
                radial-gradient(ellipse 1rem 1.05rem at 86% 0, #f4faf7 96%, transparent); }
  .cap.flat::after { display: none; }
  .cap.dock { left: 13rem; right: auto; width: 64rem; top: 129.2rem; z-index: 7; }
"""

XKIT = r"""
/* sky canvas behind the content: bokeh, twinkles, snow, fairy lights. Snow runs on its own clock that goes
   backwards (fast) during the tape's rewind windows. */
function xmasSky(rws) {
  const L = XMAS;
  const cv = document.createElement('canvas'); cv.className = 'xsky'; cv.width = 1080; cv.height = 1920;
  STAGE.insertBefore(cv, STAGE.firstChild);
  const g = cv.getContext('2d');
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const F = Array.from({ length: L > 1 ? 120 : 75 }, () => { const r = 2 + rnd() * rnd() * 9; return { x: rnd() * 1080, y: rnd() * 2100, r, v: 34 + r * 13, a: .3 + rnd() * .55, ph: rnd() * 6.28, sw: 8 + rnd() * 22 }; });
  const COL = ['226,87,74', '255,216,77', '143,227,182', '244,241,230'];
  const BOK = L > 1 ? Array.from({ length: 10 }, (_, i) => ({ x: rnd() * 1080, y: 260 + rnd() * 1250, r: 70 + rnd() * 120, c: COL[i % 4], ph: rnd() * 6.28 })) : [];
  const SP = L > 1 ? Array.from({ length: 12 }, () => ({ x: 60 + rnd() * 960, y: 220 + rnd() * 1200, s: 9 + rnd() * 12, ph: rnd() * 6.28, f: .9 + rnd() * 1.4 })) : [];
  const wireY = (x) => 9.4 + 4.6 * Math.sin(Math.PI * (((x % 54) + 54) % 54) / 54);   // rem; anchors at x 0 / 54 / 108
  const BUL = []; for (let x = 2.5; x < 108; x += 6.6) BUL.push(x);
  const back = (t) => rws.reduce((s, [a, b]) => s + Math.max(0, Math.min(t, b) - a), 0);
  const ORN = [];
  if (L > 1) [['deco-ngoi-sao', 45.6, 2.4, 6.6, 0], ['deco-keo-gay', 54.8, 1.4, 8.4, 1.9]].forEach(([cap, x, str, h, ph]) => {
    const g0 = (VG.gallery || []).find((q) => q.caption === cap); if (!g0) return;
    const im = document.createElement('img'); im.className = 'orn'; im.src = g0.url; im.style.height = h + 'rem';
    STAGE.insertBefore(im, cv.nextSibling); ORN.push({ im, x, str, ph, y0: wireY(x) });
  });
  VG.addSeek((t) => {
    const s = t - 7 * back(t), rw = rws.some(([a, b]) => t >= a && t < b);
    g.clearRect(0, 0, 1080, 1920);
    BOK.forEach((b) => {
      const cy = b.y + Math.sin(t * .35 + b.ph) * 26, al = .1 + .06 * Math.sin(t * .9 + b.ph);
      const gr = g.createRadialGradient(b.x, cy, 0, b.x, cy, b.r); gr.addColorStop(0, 'rgba(' + b.c + ',' + al.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + b.c + ',0)');
      g.fillStyle = gr; g.fillRect(b.x - b.r, cy - b.r, 2 * b.r, 2 * b.r);
    });
    SP.forEach((p) => {
      const k = Math.max(0, Math.sin(t * p.f * 2.2 + p.ph)); if (k < .05) return;
      const r = p.s * k; g.globalAlpha = .85 * k; g.fillStyle = '#FFE98A'; g.beginPath();
      g.moveTo(p.x, p.y - r); g.quadraticCurveTo(p.x, p.y, p.x + r * .36, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y + r);
      g.quadraticCurveTo(p.x, p.y, p.x - r * .36, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y - r); g.fill();
      g.beginPath(); g.moveTo(p.x - r * .7, p.y); g.quadraticCurveTo(p.x, p.y, p.x, p.y - r * .25); g.quadraticCurveTo(p.x, p.y, p.x + r * .7, p.y);
      g.quadraticCurveTo(p.x, p.y, p.x, p.y + r * .25); g.quadraticCurveTo(p.x, p.y, p.x - r * .7, p.y); g.fill();
    });
    g.fillStyle = '#F4F1E6'; g.strokeStyle = '#F4F1E6';
    F.forEach((f) => {
      let y = (f.y + f.v * s) % 2100; if (y < 0) y += 2100; y -= 90;
      const x = f.x + Math.sin(s * .9 + f.ph) * f.sw;
      g.globalAlpha = f.a;
      if (rw) { g.lineWidth = f.r * 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + f.v * .22); g.stroke(); }
      else { g.beginPath(); g.arc(x, y, f.r, 0, 6.2832); g.fill(); }
    });
    g.globalAlpha = 1;
    // ornament strings (drawn here, the PNGs are DOM images above the canvas)
    ORN.forEach((o) => {
      const sw = Math.sin(t * 1.7 + o.ph) * (rw ? 14 : 6), a = sw * Math.PI / 180;
      const x1 = o.x + Math.sin(a) * o.str, y1 = o.y0 + Math.cos(a) * o.str;
      g.strokeStyle = 'rgba(244,241,230,.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(o.x * 10, o.y0 * 10); g.lineTo(x1 * 10, y1 * 10); g.stroke();
      o.im.style.left = x1.toFixed(2) + 'rem'; o.im.style.top = y1.toFixed(2) + 'rem'; o.im.style.transform = 'rotate(' + (-sw).toFixed(2) + 'deg)';
    });
    // fairy lights: wire, then bulbs with a chase that runs on the snow clock (backwards in a rewind)
    g.strokeStyle = '#3d7a69'; g.lineWidth = 4; g.beginPath();
    for (let x = -2; x <= 110; x += 1) { const X = x * 10, Y = wireY(x) * 10; if (x === -2) g.moveTo(X, Y); else g.lineTo(X, Y); }
    g.stroke();
    BUL.forEach((x, i) => {
      const X = x * 10, Y = wireY(x) * 10 + 6, c = COL[i % 4], on = .5 + .5 * Math.sin(s * 4.2 - i * 1.15), hot = .35 + .65 * on;
      const gr = g.createRadialGradient(X, Y + 16, 0, X, Y + 16, 52); gr.addColorStop(0, 'rgba(' + c + ',' + (.55 * on).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)');
      g.fillStyle = gr; g.fillRect(X - 52, Y - 36, 104, 104);
      g.fillStyle = '#2c4a42'; g.fillRect(X - 6, Y - 4, 12, 10);
      g.fillStyle = 'rgba(' + c + ',' + hot.toFixed(3) + ')'; g.beginPath(); g.ellipse(X, Y + 18, 9.5, 14, 0, 0, 6.2832); g.fill();
      g.fillStyle = 'rgba(255,255,255,' + (.25 + .6 * on).toFixed(3) + ')'; g.beginPath(); g.ellipse(X - 3, Y + 13, 3, 5, 0, 0, 6.2832); g.fill();
    });
  });
}
/* level 2: snow caps on every card, a flat one on the subtitle dock */
function xmasCaps() {
  if (XMAS < 2) return;
  STAGE.querySelectorAll('.clip, .sent, .vi, .cass, .bigbtn, .warn, .blk').forEach((e) => e.appendChild(VG.el('div', 'cap')));
  document.body.appendChild(VG.el('div', 'cap flat dock'));
}
"""

# ---------------------------------------------------------------------------------------------- scenes
HOOK = r"""
const tTwo = at('hai phút', 0.3), tCT = at('cấu trúc', T * 0.3), tCD = at('cách dùng', tCT + 0.7), tDH = at('dấu hiệu', tCD + 0.7);
const tKT = at('kiểm tra', T * 0.65), tGo = at('cùng bắt đầu', T - 1.4);
frame('17.12.2026', [], [[tGo, '▶ PLAY · CH.1']]);
const vt = add('div', 'vt'); pos(vt, 12, 26.6, 84);
typeOn(vt, 'QUÁ KHỨ\n[HOÀN THÀNH]', 0.05, 1.1);
const chip = add('div', 'osd fadein', 'TỔNG ÔN 2 PHÚT'); pos(chip, 12, 50.2); chip.style.color = '#FFD84D'; delay(chip, tTwo);
const st = add('div', 'stamp', 'HAY GẶP TRONG ĐỀ'); pos(st, 57, 49.4); delay(st, tKT);
const C = cassette(12, 58.4, 56, 26, 'MAI TIẾNG ANH · VIDEO 4'); C.cs.classList.add('popin'); delay(C.cs, 0.3);
sticker('mai-cay-thong', 72, 56.6, 26, 0.5);
VG.addSeek((t) => { const a = t * 160 * (t > tGo ? 2.4 : 1); C.reels.forEach((r) => { r.style.transform = 'rotate(' + a.toFixed(1) + 'deg)'; }); });
const M = [['CH.1', 'CẤU TRÚC', tCT], ['CH.2', 'CÁCH DÙNG', tCD], ['CH.3', 'DẤU HIỆU NHẬN BIẾT', tDH]];
M.forEach(([n, txt, t0], i) => {
  const r = add('div', 'mrow', '<b>' + n + '</b><span>' + txt + '</span>'); pos(r, 12, 88.6 + i * 11.8, 66); delay(r, 0.6 + i * 0.12);
  VG.addSeek((t) => { r.classList.toggle('lit', t >= t0 - 0.05); r.classList.toggle('sel', i === 0 && t >= tGo); });
});
"""

FORM1 = r"""
const tCT = at('công thức', 1.4), tS = atAfter('subject', tCT, tCT + 0.8), tHad = atAfter('had', tS, tS + 0.7), tV = atAfter('động từ', tHad, tHad + 0.7);
const tV3 = atAfter('vê ba', tV, T - 2.4), tVed = atAfter('vê e đê', tV3, tV3 + 0.8);
frame('CH.1 · CẤU TRÚC');
chapter('CẤU TRÚC', 12, 26.4);
sticker('mai-thuoc', 77, 22.4, 22);
const cc = add('div', 'blab', 'công thức chung'); pos(cc, 12, 39.6); delay(cc, tCT); cc.style.color = '#8FE3B6'; cc.style.fontSize = '4rem';
const B = [['S', 'c', 12, 13, tS, 'chủ ngữ'], ['had', 'm', 31.4, 20, tHad, 'luôn là had'], ['V3/V-ed', 'y', 57.8, 28, tV, 'quá khứ phân từ']];
B.forEach(([txt, c, x, w, t0, lab]) => {
  const b = add('div', 'blk ' + c, txt); pos(b, x, 46.4, w); delay(b, t0);
  const l = add('div', 'blab', lab); pos(l, x, 62.6); delay(l, t0 + 0.15);
});
[[25.4, tHad], [51.8, tV]].forEach(([x, t0]) => { const p = add('div', 'plus', '+'); pos(p, x, 46.4); delay(p, t0 - 0.05); });
const cl = clip(12, 72.4, 66, 49, '#FFD84D', 'V3 / V-ed = QUÁ KHỨ PHÂN TỪ', '', '', Math.min(tV3, tV + 0.5));
const c1 = add('div', 'vcol', '<h4 style="color:#FFD84D">V3 <small>bất quy tắc</small></h4>', cl); pos(c1, 2.2, 9.4); c1.style.setProperty('--c', '#FFD84D');
const c2 = add('div', 'vcol', '<h4 style="color:#8FE3B6">V-ed <small>có quy tắc</small></h4>', cl); pos(c2, 34, 9.4); c2.style.setProperty('--c', '#8FE3B6');
[['go', 'gone'], ['leave', 'left'], ['see', 'seen']].forEach(([a, b], i) => { const p = add('p', '', a + ' → <span>' + b + '</span>', c1); delay(p, Math.min(tV3, tV + 0.9) + i * 0.15); });
[['work', 'worked'], ['play', 'played'], ['end', 'ended']].forEach(([a, b], i) => { const p = add('p', '', a + ' → <span>' + b + '</span>', c2); delay(p, Math.min(tVed, tV3 + 0.3) + i * 0.15); });
"""

FORM2 = r"""
const tKD = at('khẳng định', 0.3), tF1 = atAfter('chủ ngữ', tKD, tKD + 1), tPD = at('phủ định', T * 0.5);
const tNot = atAfter('nót', tPD, tPD + 1.2), tHN = atAfter('had not', tNot + 0.2, T - 1.2);
frame('CH.1 · CẤU TRÚC');
sticker('mai-kinh', 79, 22.4, 23);
const a = clip(12, 26.4, 66, 30, '#8FE3B6', '( + ) KHẲNG ĐỊNH', 'S + <span class="m">had</span> + <span class="y">V3/V-ed</span>', 'vd: She had left.', tKD);
const b = clip(12, 60.4, 66, 30, '#F5A08F', '( − ) PHỦ ĐỊNH', 'S + <span class="m">had</span> <ins>not</ins> + <span class="y">V3/V-ed</span>', 'vd: She had not left.', tPD);
delay(b.querySelector('ins'), tNot);
const p1 = add('div', 'pill y', 'had not = hadn’t'); pos(p1, 12, 96.4); delay(p1, Math.min(tHN, tNot + 0.6));
"""

FORM3 = r"""
const tNV = at('nghi vấn', 0.3), tMove = atAfter('trợ động từ', tNV, tNV + 0.9), tSV = atAfter('chủ ngữ', tMove, tMove + 1);
const tOne = at('một điều', T * 0.55), tAll = atAfter('tất cả', tOne, tOne + 1), tSo = atAfter('số ít', tAll, tAll + 1);
frame('CH.1 · CẤU TRÚC');
sticker('mai-tuyet-tuan-loc-v2', 77, 22.4, 23);
const q = clip(12, 26.4, 66, 34, '#FFD84D', '( ? ) NGHI VẤN', '', 'vd: Had she left?', tNV);
// tokens: "S had V3" → "Had S V3 ?" — had jumps to the front of the sentence
const tS = add('div', 'tok c', 'S', q), tH = add('div', 'tok m', 'had', q), tV = add('div', 'tok y', 'V3/V-ed', q), tQ = add('div', 'tok q', '?', q);
tV.style.left = '31rem'; tQ.style.left = '58rem';
VG.addSeek((t) => {
  const k = VG.ease(VG.clamp((t - tMove) / 0.7, 0, 1));
  tS.style.left = (2 + k * 15.6).toFixed(2) + 'rem';
  tH.style.left = (11 - k * 9).toFixed(2) + 'rem'; tH.style.transform = 'translateY(' + (-Math.sin(Math.PI * k) * 6).toFixed(2) + 'rem)';
  const ht = k > 0.5 ? 'Had' : 'had'; if (tH.textContent !== ht) tH.textContent = ht;
  tQ.style.opacity = VG.clamp((t - tSV) / 0.3, 0, 1);
});
// "had" for every subject
const S1 = [['I', 8], ['you', 11.4], ['we', 10.2], ['they', 12.2]], S2 = [['he', 9.6], ['she', 11], ['it', 8]];
[[S1, 66.4], [S2, 76.4]].forEach(([row, y], r) => {
  let x = 12;
  row.forEach(([s, w], i) => { const e = add('div', 'subj', s); pos(e, x, y, w); delay(e, tOne + (r * 4 + i) * 0.08); x += w + 1.2; });
});
const ar = add('div', 'arrow', '→'); pos(ar, 59.4, 73.4); delay(ar, tAll);
const hb = add('div', 'blk m', 'had'); pos(hb, 64.6, 68.4, 13.4); hb.style.height = '14rem'; hb.style.fontSize = '5rem'; delay(hb, tAll);
const l1 = add('div', 'pill sm c', 'số ít hay số nhiều → đều là had'); pos(l1, 12, 90.4); delay(l1, Math.min(tSo, tAll + 0.4));
const l2 = add('div', 'strike', 'không đổi thành <s>has</s> / <s>have</s>'); pos(l2, 12, 101.4); delay(l2, Math.min(tSo, tAll + 0.4) + 0.5);
"""

USE1 = r"""
const tTN = at('thứ nhất', T * 0.3), tVD = at('ví dụ', T * 0.62), tArr = atAfter('arrived', tVD, tVD + 0.8), tLeft = atAfter('had left', tArr, tArr + 0.8);
// 'had left' is the last thing said in this scene: short rewind so ① lands before the cut
const tRw = tLeft - 0.35, tRw1 = tRw + 0.5;
frame('CH.2 · CÁCH DÙNG', [[tRw, tRw1]]);
chapter('CÁCH DÙNG', 12, 26.4);
sticker('mai-tuan-loc-hop-qua', 80, 22.4, 24);
nums(12, 38.6, 0, tTN, '3 cách dùng');
const R = add('div', 'rule'); pos(R, 12, 48.4, 66); rule(R, 'Xảy ra <i>TRƯỚC</i> một việc khác trong quá khứ', tTN + 0.2, 0.07);
const S = sent(12, 64.4, 66, 'When I <mark class="y">arrived</mark>, she <mark class="m">had left</mark>.', tVD); marks(S, [tArr, tLeft]);
// ② said first; the tape rewinds and ① (earlier) appears on its left
const c2 = clip(47, 80.4, 31, 29, '#FFD84D', '② 19:30 · SAU', 'I arrived', 'quá khứ đơn', tArr);
const c1 = clip(12, 80.4, 31, 29, '#8FE3B6', '① 19:00 · TRƯỚC', 'she had left', 'QK hoàn thành', tRw1 - 0.1);
[c1, c2].forEach((c) => { c.querySelector('.bd').style.fontSize = '4.2rem'; });
const ar = add('div', 'arrow', '→'); pos(ar, 43.4, 92.4); delay(ar, tRw1); ar.style.fontSize = '3.4rem';
const ctr = add('div', 'counter'); pos(ctr, 12, 113.4);
const fmt = (m) => 'REC ' + Math.floor(m / 60) + ':' + String(Math.floor(m % 60)).padStart(2, '0') + ':' + String(Math.floor((m * 60) % 60)).padStart(2, '0');
VG.addSeek((t) => {
  const k = VG.clamp((t - tRw) / (tRw1 - tRw), 0, 1);
  const txt = t < tArr - 0.1 ? '' : fmt(19 * 60 + 30 - 30 * VG.ease(k));
  if (ctr.textContent !== txt) ctr.textContent = txt;
});
"""

USE1B = r"""
const tNL = at('nghĩa là', 0.2), tNV = at('như vậy', T * 0.42), tA1 = atAfter('cô ấy rời đi', tNV, tNV + 0.8), tTr = atAfter('xảy ra trước', tA1, tA1 + 1);
const tA2 = atAfter('tôi đến', tTr, tTr + 0.8), tSau = atAfter('xảy ra sau', tA2, T - 0.8);
const tRw = tA1 - 0.15, tRw1 = tRw + 0.8;
frame('CH.2 · CÁCH DÙNG', [[tRw, tRw1]]);
sticker('mai-tuan-loc-hop-qua', 80, 22.4, 24);
const V = add('div', 'vi', 'Khi tôi <i>đến</i>, cô ấy <b>đã rời đi</b> rồi.'); pos(V, 12, 26.4, 66); delay(V, tNL);
// tape timeline 19:00 → 19:30
const tp = add('div', 'tape'); pos(tp, 12, 66.4, 66); delay(tp, tNV - 0.3);
const tl0 = add('div', 'tlab c', '19:00'); pos(tl0, 26, 76.4); delay(tl0, tNV);
const tl1 = add('div', 'tlab c', '19:30'); pos(tl1, 60, 76.4); delay(tl1, tNV);
const m1 = add('div', 'mk m', '1'); pos(m1, 26, 69.9); delay(m1, tRw1);
const m2 = add('div', 'mk y', '2'); pos(m2, 60, 69.9); delay(m2, tA2);
const c1 = clip(12, 42.4, 30, 20, '#8FE3B6', '① TRƯỚC', 'cô ấy rời đi', '', tRw1);
const c2 = clip(46, 42.4, 30, 20, '#FFD84D', '② SAU', 'tôi đến', '', tA2);
const head = add('div', 'head'); pos(head, null, 64.4, null, 11);
VG.addSeek((t) => {
  // play head: runs forward, snaps back to 19:00 on the rewind, then forward to 19:30
  let x;
  if (t < tRw) x = 14 + VG.clamp((t - (tNV - 0.3)) / 1.4, 0, 1) * 46;
  else if (t < tRw1) x = 60 - VG.ease((t - tRw) / (tRw1 - tRw)) * 34;
  else x = 26 + VG.ease(VG.clamp((t - tA2 + 0.6) / 0.6, 0, 1)) * 34;
  head.style.left = x.toFixed(2) + 'rem'; head.style.opacity = t < tNV - 0.3 ? 0 : 1;
});
const p1 = add('div', 'pill sm m', 'had + V3/V-ed'); pos(p1, 12, 84.4); delay(p1, tTr);
const p2 = add('div', 'pill sm y', 'quá khứ đơn'); pos(p2, 46, 84.4); delay(p2, tSau);
const fin = add('div', 'vi', 'Việc nào xảy ra <b>trước</b> → chia <b>quá khứ hoàn thành</b>'); pos(fin, 12, 98.4, 66); delay(fin, tTr + 0.6);
"""

USE2 = r"""
const tTH = at('thứ hai', 0.2), tVD = at('ví dụ', T * 0.35), tBy = atAfter('by twenty twenty', tVD, tVD + 0.5), tHad = atAfter('had graduated', tBy, tBy + 1.2);
const tCN = at('có nghĩa là', T * 0.7);
const tRw = tHad - 0.1, tRw1 = tRw + 0.9;
frame('CH.2 · CÁCH DÙNG', [[tRw, tRw1]]);
sticker('mai-banh-gung', 81, 22.4, 25);
nums(12, 26.4, 1, tTH, 'cách dùng 2');
const R = add('div', 'rule'); pos(R, 12, 36.4, 66); rule(R, 'Hoàn thành <i>TRƯỚC</i> một <i>mốc thời gian</i>', tTH + 0.2, 0.07);
const S = sent(12, 52.4, 66, '<mark class="y">By 2020</mark>, he <mark class="m">had graduated</mark> from university.', tVD); marks(S, [tBy, tHad]); S.style.fontSize = '4.4rem';
// timeline: the 2020 flag first (it is said first), the rewind finds the graduation before it
const tp = add('div', 'tape'); pos(tp, 12, 93.4, 66); delay(tp, tBy - 0.2);
const fl = add('div', 'flag'); pos(fl, 64, 88.4, null, 17); delay(fl, tBy);
const fy = add('div', 'pill sm y', 'MỐC 2020'); pos(fy, 51, 76.4); delay(fy, tBy);
const ev = add('div', 'mk m', ''); pos(ev, 28, 96.9); delay(ev, tRw1 - 0.1);
const cap = icon('graduation-cap', ev); cap.style.cssText = 'position:relative;width:3.6rem;height:3.6rem;';
const fm = add('div', 'pill sm m', 'had graduated'); pos(fm, 12, 76.4); delay(fm, tRw1);
const lb = add('div', 'tlab c', '← xảy ra trước 2020'); pos(lb, 46, 103.6); delay(lb, tRw1 + 0.3);
const V = add('div', 'vi', '<i>Trước năm 2020</i>, anh ấy <b>đã tốt nghiệp</b> đại học.'); pos(V, 12, 110.4, 66); delay(V, tCN);
"""

USE3 = r"""
const tTB = at('thứ ba', 0.2), tVD = at('ví dụ', T * 0.4), tWas = atAfter('was tired', tVD, tVD + 0.5), tHW = atAfter('had worked', tWas, tWas + 1.2);
const tVi = atAfter('cô ấy mệt', tHW, T - 2);
const tRw = tHW - 0.1, tRw1 = tRw + 0.9;
frame('CH.2 · CÁCH DÙNG', [[tRw, tRw1]]);
sticker('mai-tuyet-mu-hong-v2', 79, 22.4, 24);
nums(12, 26.4, 2, tTB, 'cách dùng 3');
const R = add('div', 'rule'); pos(R, 12, 36.4, 66); rule(R, 'Việc trước là <b>NGUYÊN NHÂN</b> của <i>KẾT QUẢ</i>', tTB + 0.2, 0.07);
const S = sent(12, 52.4, 66, 'She <mark class="y">was tired</mark> because she <mark class="m">had worked all day</mark>.', tVD); marks(S, [tWas, tHW]);
// ② (said first) sits below; after the rewind ① (earlier) appears above it
const c2 = clip(12, 92.4, 66, 17, '#FFD84D', '② KẾT QUẢ · SAU', 'she was tired', '', tWas);
const c1 = clip(12, 73.4, 66, 17, '#8FE3B6', '① NGUYÊN NHÂN · TRƯỚC', 'she had worked all day', '', tRw1 - 0.2);
const b2 = add('div', 'batt', '<i></i>', c2); b2.style.right = '3rem'; b2.style.top = '.8rem'; b2.style.color = '#0C3730'; b2.querySelector('i').style.width = '18%';
const b1 = add('div', 'batt', '<i></i>', c1); b1.style.right = '3rem'; b1.style.top = '.8rem'; b1.style.color = '#0C3730';
VG.addSeek((t) => { const k = VG.clamp((t - tRw1) / 2.2, 0, 1); b1.querySelector('i').style.width = (100 - 82 * k).toFixed(1) + '%'; });
const V = add('div', 'vi', 'Cô ấy <i>mệt</i> vì <b>đã làm việc cả ngày</b>.'); pos(V, 12, 112.4, 66); delay(V, tVi);
"""

SIGNS1 = r"""
const tNB = at('nhận biết', 0.4), tGN = at('ghi nhớ', T * 0.4);
frame('CH.3 · DẤU HIỆU');
chapter('DẤU HIỆU<br><span class="y">NHẬN BIẾT</span>', 12, 26.4, 0.05, 8);
sticker('mai-kinh', 77, 22.4, 24);
const lb = add('div', 'blab', 'từ khoá hay đi với quá khứ hoàn thành'); pos(lb, 12, 46.6); delay(lb, tGN); lb.style.color = '#8FE3B6'; lb.style.fontSize = '3.8rem';
const K = [['before', '#8FE3B6'], ['after', '#8FE3B6'], ['by the time', '#FFD84D'], ['until then', '#8FE3B6'], ['already', '#F5A08F'], ['just', '#F5A08F'], ['never', '#F5A08F']];
let prev = tGN + 1;
K.forEach(([w, c], i) => {
  const t0 = atAfter(w.replace('the time', 'the'), prev - 0.05, prev + 0.45); prev = t0;
  const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
  const s = add('div', 'spine', '<i></i><span>' + w + '</span>'); s.style.setProperty('--c', c);
  pos(s, 12 + col * 34, 53.4 + row * 11.4, 32); delay(s, t0);
});
"""

SIGNS2 = r"""
const tBT = at('by the time', 0.6), tQKD = atAfter('quá khứ đơn', tBT, tBT + 1.6), tKD = at('khi đó', T * 0.3);
const tTr = atAfter('xảy ra trước', tKD, tKD + 0.8), tQKHT = atAfter('quá khứ hoàn thành', tTr, tTr + 1);
const tTN = at('tuy nhiên', T * 0.55), tNC = atAfter('hãy chú ý', tTN + 0.5, T - 3);
const tRw = tTr - 0.1, tRw1 = tRw + 0.8;
frame('CH.3 · DẤU HIỆU', [[tRw, tRw1]]);
sticker('mai-yeu-tinh', 81, 22.4, 25);
const c = clip(12, 26.4, 66, 28, '#FFD84D', 'ĐẶC BIỆT · BY THE TIME', '', '', 0.1);
const r1 = add('div', 'bd', '<span class="y">By the time</span> + S + V2/ed,', c); r1.classList.add('slidein'); delay(r1, tBT);
const r2 = add('div', 'bd', 'S + <span class="m">had</span> + <span class="m">V3/V-ed</span>', c); r2.style.top = '16.6rem'; [r1, r2].forEach((r) => { r.style.fontSize = '4.2rem'; r.style.whiteSpace = 'nowrap'; }); r2.classList.add('slidein'); delay(r2, tRw1);
const g1 = add('div', 'pill sm y', '② quá khứ đơn · sau'); pos(g1, 12, 57.4); delay(g1, tQKD);
const g2 = add('div', 'pill sm m', '① QK hoàn thành · trước'); pos(g2, 12, 66.4); delay(g2, tRw1 + 0.1);
const ex = sent(12, 75.4, 66, '<span class="tag">VD</span>By the time we <mark class="y">arrived</mark>, the film <mark class="m">had started</mark>.', tQKHT);
ex.style.fontSize = '4.2rem'; marks(ex, [tQKHT + 0.3, tQKHT + 0.7]);
// the warning takes over: dim the formula part
VG.addSeek((t) => { const d = t >= tTN; [c, g1, g2, ex].forEach((e) => { e.style.filter = d ? 'saturate(.3) brightness(.45)' : ''; }); });
const w = add('div', 'warn', 'Đừng chỉ nhìn từ khoá!'); pos(w, 12, 95.4, 66); delay(w, tTN);
const ic = icon('triangle-alert', w, 'ic');
const wp = add('p', '', 'Xem <b>ngữ cảnh</b> và <b>thứ tự</b>: việc nào xảy ra trước?', w); delay(wp, tNC);
"""

RECAP = r"""
const tCT = at('cấu trúc', T * 0.55), tCD = atAfter('cách dùng', tCT, tCT + 0.6), tDH = atAfter('dấu hiệu', tCD, tCD + 0.6);
frame('TỔNG KẾT', [[0.05, 0.85]]);
chapter('TỔNG KẾT', 12, 26.4, 0.85);
sticker('mai-qua-noel', 76, 22.4, 22, 0.9);
const R = [['CH.1', 'CẤU TRÚC', tCT], ['CH.2', 'CÁCH DÙNG', tCD], ['CH.3', 'DẤU HIỆU', tDH]];
R.forEach(([n, txt, t0], i) => {
  const r = add('div', 'mrow', '<b>' + n + '</b><span>' + txt + '</span>'); pos(r, 12, 48.4 + i * 13, 66, 11); delay(r, 0.9 + i * 0.12);
  const tk = add('div', 'tick', '✓', r); delay(tk, t0);
  VG.addSeek((t) => r.classList.toggle('lit', t >= t0 - 0.05));
});
const C = cassette(12, 90.4, 56, 26, 'QUÁ KHỨ HOÀN THÀNH ✓'); C.cs.classList.add('popin'); delay(C.cs, 1.1);
VG.addSeek((t) => { const a = t < 0.85 ? -t * 1400 : (t - 0.85) * 160; C.reels.forEach((r) => { r.style.transform = 'rotate(' + a.toFixed(1) + 'deg)'; }); });
"""

CTA = r"""
const tLuu = at('lưu video', 0.2), tTD = at('theo dõi', T * 0.4), tEnd = Math.max(T - 1.1, tTD + 1.5);
frame('MAI TIẾNG ANH', [], [[tEnd, '⏏ EJECT']]);
const b1 = add('div', 'bigbtn y', '<div class="ic"></div><div>LƯU VIDEO<small>để ôn tập thường xuyên</small></div>'); pos(b1, 12, 28.4, 66); delay(b1, tLuu);
b1.querySelector('.ic').appendChild(VG.icon('bookmark', { stroke: 2.4 }));
const b2 = add('div', 'bigbtn m', '<div class="ic"></div><div>THEO DÕI CHỊ MAI<small>@mai.ting.anh</small></div>'); pos(b2, 12, 52.4, 66); delay(b2, tTD);
b2.querySelector('.ic').appendChild(VG.icon('user-plus', { stroke: 2.4 }));
sticker('mai-cay-thong', 12, 82.4, 30, 0.4);
sticker('mai-banh-gung', 38, 82.4, 30, 0.55);
sticker('mai-tuyet-mu-hong-v2', 56, 82.4, 30, 0.7);
"""

BODY = {"hook": HOOK, "form-1": FORM1, "form-2": FORM2, "form-3": FORM3, "use-1": USE1, "use-1b": USE1B,
        "use-2": USE2, "use-3": USE3, "signs-1": SIGNS1, "signs-2": SIGNS2, "recap": RECAP, "cta": CTA}

SFX = {
    "hook": [("click-mechanical", 0.05), ("typing-burst", 0.3), ("ding-airplane", "hai phút"), ("pop-hand", "cấu trúc"), ("pop-hand", "cách dùng"),
             ("pop-hand", "dấu hiệu"), ("card-place", "kiểm tra"), ("click-mechanical", "cùng bắt đầu")],
    "form-1": [("glitch-logo", 0.05), ("pop-rubber", "subject"), ("pop-rubber", "had"), ("pop-rubber", "động từ"), ("card-slide-1", "vê ba")],
    "form-2": [("card-slide-1", "khẳng định"), ("card-slide-1", "phủ định"), ("pop-hand", "nót"), ("ding-airplane", "had not")],
    "form-3": [("card-slide-1", "nghi vấn"), ("swipe-organic", "đầu câu"), ("pop-hand", "một điều"), ("confirm-bright", "tất cả")],
    "use-1": [("glitch-logo", 0.05), ("pop-organic", "thứ nhất"), ("card-slide-1", "ví dụ"), ("pop-hand", "arrived"), ("tape-stop-brake", "had left")],
    "use-1b": [("card-slide-1", "nghĩa là"), ("tape-stop-brake", "cô ấy rời đi xảy"), ("pop-hand", "tôi đến xảy")],
    "use-2": [("pop-organic", "thứ hai"), ("card-slide-1", "ví dụ"), ("tape-stop-brake", "had graduated"), ("card-place", "có nghĩa là")],
    "use-3": [("pop-organic", "thứ ba"), ("card-slide-1", "ví dụ"), ("tape-stop-brake", "had worked"), ("card-place", "cô ấy mệt")],
    "signs-1": [("glitch-logo", 0.05), ("pop-rubber", "before"), ("pop-rubber", "after"), ("pop-rubber", "by"), ("pop-rubber", "until"),
                ("pop-rubber", "already"), ("pop-rubber", "just"), ("pop-rubber", "never")],
    "signs-2": [("card-slide-1", "by the time"), ("tape-stop-brake", "xảy ra trước"), ("warning-alert", "tuy nhiên"), ("pop-hand", "ngữ cảnh")],
    "recap": [("tape-stop-brake", 0.05), ("confirm-bright", "cấu trúc"), ("confirm-bright", "cách dùng"), ("confirm-bright", "dấu hiệu")],
    "cta": [("pop-hand", "lưu video"), ("pop-hand", "theo dõi"), ("click-mechanical", "sắp tới")],
}
VOL = {"warning-alert": 0.25, "tape-stop-brake": 0.45, "glitch-logo": 0.35, "typing-burst": 0.3}

PAGE = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<script src="{{SHARED}}/icons.js"></script>
<!-- generated by projects/mai-qkht/make_vhs.py — edit there, not here -->
<style>__CSS__</style>
</head>
<body>
<div class="tiles"></div>
<div id="stage"></div>
<script>
__KIT__
(function () {
__BODY__
__XTAIL__
})();
__SUBS__
</script>
</body>
</html>
"""


def page(sid: str, xmas: int = 0) -> str:
    """Scene HTML; xmas 1/2 adds the Christmas layer (preview only, the approved scenes use 0)."""
    css, kit, tail = CSS, KIT, ""
    if xmas:
        css, kit, tail = CSS + XCSS, f"const XMAS = {xmas};\n" + KIT + XKIT, "xmasCaps();"
    return (PAGE.replace("__CSS__", css).replace("__KIT__", kit).replace("__BODY__", BODY[sid])
            .replace("__XTAIL__", tail).replace("__SUBS__", SUBS))


def sfx_cues(sid: str) -> list[dict]:
    out = []
    for kind, when in SFX.get(sid, []):
        cue = {"type": kind, "volume": VOL.get(kind, 0.4)}
        cue["t" if isinstance(when, (int, float)) else "at"] = when
        out.append(cue)
    return out


def main() -> None:
    pj = HERE / "project.json"
    project = json.loads(pj.read_text(encoding="utf-8"))
    custom = HERE / "custom"
    custom.mkdir(exist_ok=True)
    for sc in project["scenes"]:
        sid = sc["id"]
        (custom / f"{sid}.html").write_text(page(sid), encoding="utf-8")
        sc["sfx_cues"] = sfx_cues(sid)
    pj.write_text(json.dumps(project, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # full-length visual draft with a TEMPORARY Edge voice: for the user to watch, never a timeline for the real voice
    draft = dict(project)
    draft.update({"title": project["title"] + " — bản nháp giọng Edge tạm", "slug": "mai-qkht-nhap-giong-tam",
                  "voice": {"provider": "edge", "name": "hoaimy", "rate": "+10%"}})
    (HERE / "nhap-giong-tam.json").write_text(json.dumps(draft, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(project['scenes'])} VHS scenes written; project.json sfx + nhap-giong-tam.json updated")


XMAS_SCENES = ["hook", "use-3", "recap", "cta"]
XMAS_LEVELS = {0: ("goc", "bản gốc"), 1: ("nhe", "Noel nhẹ"), 2: ("dam", "Noel đậm")}


def xmas_preview() -> None:
    """Preview of the Christmas layer: the same 4 scenes as 3 projects (gốc / nhẹ / đậm), Edge voice, for the user to
    compare side by side. Writes custom/x1-*.html, custom/x2-*.html and xmas-<level>.json; never touches project.json."""
    project = json.loads((HERE / "project.json").read_text(encoding="utf-8"))
    by_id = {sc["id"]: sc for sc in project["scenes"]}
    deco = [{"path": f"media/stickers/{n}.png", "caption": n} for n in ("deco-ngoi-sao", "deco-keo-gay")]
    for lvl, (tag, name) in XMAS_LEVELS.items():
        scenes = []
        for sid in XMAS_SCENES:
            sc = json.loads(json.dumps(by_id[sid]))
            sc["sfx_cues"] = sfx_cues(sid)
            if lvl:
                sc["id"] = f"x{lvl}-{sid}"
                sc["images"] = sc.get("images", []) + deco
                (HERE / "custom" / f"{sc['id']}.html").write_text(page(sid, lvl), encoding="utf-8")
            if lvl == 2 and sid in ("hook", "cta"):
                sc["sfx_cues"].append({"type": "shimmer-aha", "volume": 0.22, "t": 0.35})
            scenes.append(sc)
        pj = {k: v for k, v in project.items() if k != "scenes"}
        pj.update({"title": f"Video 4 — thử hiệu ứng Giáng sinh: {name} (giọng Edge tạm)", "slug": f"mai-qkht-xmas-{tag}",
                   "voice": {"provider": "edge", "name": "hoaimy", "rate": "+10%"}, "scenes": scenes})
        (HERE / f"xmas-{tag}.json").write_text(json.dumps(pj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("xmas preview: xmas-goc.json, xmas-nhe.json, xmas-dam.json")


if __name__ == "__main__":
    import sys
    xmas_preview() if "--xmas-preview" in sys.argv else main()
