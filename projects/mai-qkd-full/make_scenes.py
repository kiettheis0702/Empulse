"""Generate project.json + custom/<id>.html for "Hệ thống toàn bộ kiến thức thì quá khứ đơn" (Mai Tiếng Anh, Video 2).

Concept "Album ảnh hôm qua": past-simple examples are polaroids, time markers are date stamps.
Colours: Video 1 (HTHT) green #216151 -> #124036 -> #0C3730. Every element stays inside the TikTok safe zone
(1080x1920: x 120-960, y 160-1440; x > 780 is blocked from y 840 down). In rem (1rem = 10px):
  top area     x 15-93, y 16-84
  bottom area  x 15-75, y 86-131
  subtitles    x 14-76, bottom edge at y 143

Run:  .venv\\Scripts\\python projects/mai-qkd-full/make_scenes.py
"""
from __future__ import annotations

import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent

# --------------------------------------------------------------------------------------------- shared kit
KIT_CSS = r"""
:root {
  --paper: #F6F1E3; --ink: #10291F; --mint: #BFE8CF; --yellow: #FFD84D; --stamp: #E5533D; --ok: #3DDC84;
  --deep: #0C3730; --mid: #124036; --hi: #216151;
  --vg-sub-color: #F6F1E3; --vg-sub-accent: #FFD84D; --vg-sub-bg: transparent; --vg-sub-font: 'Be Vietnam Pro';
  --vg-sub-bottom: 49rem;
}
#vg-subs { left: 14rem !important; right: 32rem !important; padding: 0 !important; }
.vg-cue { text-wrap: balance; }
body {
  background:
    radial-gradient(ellipse 80rem 60rem at 20% 10%, rgba(52,140,112,.30), transparent 70%),
    radial-gradient(circle, rgba(191,232,207,.06) .25rem, transparent .3rem) 0 0 / 4.8rem 4.8rem,
    linear-gradient(175deg, #216151 0%, #124036 48%, #0C3730 100%);
  color: var(--paper); font-family: 'Be Vietnam Pro';
}
body::after { content: ''; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse at 50% 40%, transparent 62%, rgba(0,0,0,.18) 100%); }
.abs { position: absolute; }

/* progress strip */
.strip { position: absolute; top: 17rem; left: 0; right: 0; display: flex; justify-content: center; gap: 1.8rem; }
.slot { width: 9.6rem; height: 7.4rem; border-radius: .6rem; display: grid; place-items: center; font: 800 2.6rem/1 'Be Vietnam Pro'; letter-spacing: .05em; }
.slot.done { background: var(--paper); color: var(--mid); box-shadow: 0 .6rem 1.4rem rgba(0,0,0,.35); transform: rotate(-3deg); }
.slot.now { background: var(--yellow); color: var(--ink); box-shadow: 0 0 0 .5rem rgba(255,216,77,.25), 0 .6rem 1.4rem rgba(0,0,0,.35); transform: rotate(2deg); }
.slot.todo { border: .35rem dashed rgba(191,232,207,.35); color: rgba(191,232,207,.45); }

/* headers */
.bighead { position: absolute; left: 15rem; top: 27rem; }
.bighead .num { font: 900 13rem/0.9 'Be Vietnam Pro'; color: var(--yellow); display: inline-block; vertical-align: top; }
.bighead .ttl { display: inline-block; margin-left: 2.4rem; vertical-align: top; padding-top: 1.2rem; }
.bighead .ttl b { display: block; font: 900 8.4rem/1 'Be Vietnam Pro'; letter-spacing: -.01em; }
.bighead .ttl i { display: block; font: 400 5.2rem/1.15 'Patrick Hand'; color: var(--mint); font-style: normal; margin-top: 1.6rem; }
.head { position: absolute; left: 15rem; top: 27.5rem; display: flex; align-items: center; gap: 1.6rem; }
.head .n { background: var(--yellow); color: var(--ink); font: 900 3.8rem/1 'Be Vietnam Pro'; padding: 1rem 1.4rem; border-radius: 1rem; }
.head b { font: 900 5.2rem/1 'Be Vietnam Pro'; }
.head i { font: 400 4.6rem/1 'Patrick Hand'; color: var(--mint); font-style: normal; }

/* text blocks */
.lbl { position: absolute; left: 15rem; right: 15rem; font: 800 4.6rem/1.25 'Be Vietnam Pro'; }
.lbl em { font-style: normal; color: var(--yellow); }
.sen { position: absolute; left: 15rem; font: 400 6.2rem/1.2 'Patrick Hand'; white-space: nowrap; }
.sen .w { display: inline-block; margin-right: 1.6rem; }
.mean { position: absolute; left: 15rem; right: 15rem; font: 400 4rem/1.25 'Patrick Hand'; color: var(--mint); }
.hl { position: relative; z-index: 0; padding: 0 1rem; color: var(--ink); }
.hl::before { content: ''; position: absolute; z-index: -1; left: 0; right: 0; top: .8rem; bottom: .3rem; border-radius: 1rem; background: var(--yellow); }
.hl.vars { animation: inkOn .3s linear var(--t) both; }
.hl.vars::before { transform-origin: 0 50%; animation: marker .45s ease-out var(--t) both; }
.ul { position: relative; }
.ul::after { content: ''; position: absolute; left: 0; right: 0; bottom: .3rem; height: .7rem; border-radius: .4rem; background: var(--mint); }
.ul.vars::after { transform-origin: 0 50%; animation: marker .4s ease-out var(--t) both; }
.chipw { display: inline-block; padding: 0 1.4rem; border-radius: 1.2rem; background: var(--stamp); color: var(--paper); }

/* formula chips */
.fx { position: absolute; left: 15rem; display: flex; align-items: center; gap: 1.2rem; font: 800 4.4rem/1 'Be Vietnam Pro'; }
.fx .sign { width: 6.4rem; height: 6.4rem; border-radius: 50%; display: grid; place-items: center; font: 900 4.6rem/1 'Be Vietnam Pro'; flex: none; }
.fx .sign.p { background: var(--ok); color: var(--ink); } .fx .sign.m { background: var(--stamp); color: var(--paper); } .fx .sign.q { background: var(--yellow); color: var(--ink); }
.tk { padding: .9rem 1.6rem; border-radius: 1.2rem; white-space: nowrap; }
.tk.s { border: .35rem solid rgba(246,241,227,.6); } .tk.v2 { background: var(--yellow); color: var(--ink); }
.tk.did { background: var(--stamp); color: var(--paper); } .tk.v0 { background: var(--mint); color: var(--ink); }
.tk.be { background: #7FD3FF; color: var(--ink); }
.plus { color: rgba(246,241,227,.6); }

/* polaroid + stamps */
.pola { position: absolute; padding: 1.6rem 1.6rem 4.8rem; background: var(--paper); border-radius: .6rem;
  box-shadow: 0 2.4rem 4rem rgba(0,0,0,.45), 0 .3rem .6rem rgba(0,0,0,.3); transform: rotate(-4deg); }
.pola .photo { width: 100%; border-radius: .3rem; overflow: hidden; background: #123A2D; }
.pola .photo svg { width: 100%; height: 100%; display: block; }
.pola .cap { position: absolute; left: 2.4rem; bottom: .9rem; font: 400 3.2rem/1 'Patrick Hand'; color: var(--ink); opacity: .75; white-space: nowrap; }
.tape { position: absolute; top: -1.8rem; left: 50%; width: 12rem; height: 3.6rem; margin-left: -6rem; transform: rotate(-4deg);
  background: rgba(191,232,207,.75); box-shadow: 0 .3rem .6rem rgba(0,0,0,.15); }
.stamp { position: absolute; padding: .6rem 1.2rem; border: .4rem solid var(--stamp); border-radius: .8rem; color: var(--stamp);
  font: 900 2.8rem/1 'Be Vietnam Pro'; letter-spacing: .08em; background: rgba(246,241,227,.94); box-shadow: 0 .6rem 1.2rem rgba(0,0,0,.25);
  white-space: nowrap; transform: rotate(-8deg); }
.stamp.big { font-size: 4.4rem; border-width: .6rem; padding: .8rem 1.8rem; }
.stamp.ok { border-color: #1E9E5A; color: #1E9E5A; }
.drop { animation: drop .9s cubic-bezier(.22,1.2,.36,1) both; }
.stampin { animation: stampIn .45s cubic-bezier(.2,1.4,.4,1) both; }

/* Mai */
.mai { position: absolute; filter: drop-shadow(0 2rem 2.4rem rgba(0,0,0,.4)); animation: slideIn .8s cubic-bezier(.22,1,.36,1) .3s both; }

/* sticky note */
.note { position: absolute; background: var(--yellow); color: var(--ink); padding: 1.6rem 2rem; font: 400 4.2rem/1.15 'Patrick Hand';
  box-shadow: 0 1.2rem 2rem rgba(0,0,0,.3); transform: rotate(-3deg); }

/* reveal helpers */
.rv { animation: up .6s cubic-bezier(.22,1,.36,1) both; }
.pop { animation: pop .5s cubic-bezier(.34,1.56,.64,1) both; }
.fade { animation: fade .5s ease-out both; }

/* flying "ed" */
.fly { position: absolute; z-index: 5; color: var(--yellow); text-shadow: 0 .6rem 1.4rem rgba(0,0,0,.45); opacity: 0;
  animation: flight .8s cubic-bezier(.45,0,.3,1) var(--tf) both; }
.tail { display: inline-block; overflow: hidden; color: var(--yellow); white-space: nowrap; max-width: 8rem; vertical-align: bottom;
  animation: collapse .5s cubic-bezier(.65,0,.35,1) var(--tf) both; }

@keyframes up { from { opacity: 0; transform: translateY(2.4rem); } to { opacity: 1; transform: none; } }
@keyframes pop { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes inkOn { from { color: var(--paper); } to { color: var(--ink); } }
@keyframes marker { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes drop { 0% { opacity: 0; transform: translateY(-30rem) rotate(8deg); } 60% { opacity: 1; transform: translateY(1rem) rotate(-6deg); } 100% { opacity: 1; transform: translateY(0) rotate(-4deg); } }
@keyframes stampIn { 0% { opacity: 0; transform: rotate(-8deg) scale(2.2); } 70% { opacity: 1; transform: rotate(-8deg) scale(.92); } 100% { opacity: 1; transform: rotate(-8deg) scale(1); } }
@keyframes slideIn { from { opacity: 0; transform: translateX(10rem); } to { opacity: 1; transform: none; } }
@keyframes collapse { 0% { max-width: 8rem; opacity: 1; } 30% { opacity: 0; } 100% { max-width: 0; opacity: 0; } }
@keyframes flight {
  0% { opacity: 0; transform: translate(0,0) scale(1); } 2% { opacity: 1; transform: translate(0,0) scale(1); }
  50% { opacity: 1; transform: translate(calc(var(--dx) * .5), calc(var(--dy) * .5 - 5rem)) scale(1.45) rotate(-12deg); }
  90% { opacity: 1; transform: translate(var(--dx), var(--dy)) scale(.7); } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.4); }
}
@keyframes glow { 0% { box-shadow: 0 0 0 0 rgba(255,216,77,0); } 30% { box-shadow: 0 0 0 1.4rem rgba(255,216,77,.55); } 100% { box-shadow: 0 0 0 2.4rem rgba(255,216,77,0); } }
@keyframes flipY { from { transform: rotateY(0); } to { transform: rotateY(180deg); } }
@keyframes faceOff { from { opacity: 1; } to { opacity: 0; } }
@keyframes faceOn { from { opacity: 0; } to { opacity: 1; } }
"""

KIT_JS = r"""
const KIT = (() => {
  const norm = (s) => VG.ascii(String(s)).replace(/[^a-z0-9]/g, '');
  const W = VG.words.map((w) => norm(w.text));
  const vs = VG.voiceStart || 0, vd = VG.timing.voice_duration || VG.timing.duration || 8;
  function at(phrase, nth, fb) {
    const p = String(phrase).split(/\s+/).map(norm).filter(Boolean);
    let seen = 0;
    for (let i = 0; i + p.length <= W.length; i++) {
      let ok = true;
      for (let j = 0; j < p.length; j++) if (W[i + j] !== p[j]) { ok = false; break; }
      if (ok) { if (seen === (nth || 0)) return VG.words[i].t0; seen++; }
    }
    return vs + vd * (fb == null ? 0.5 : fb);
  }
  function when(spec, nth, off, fb) {
    let t = String(spec).startsWith('@') ? parseFloat(String(spec).slice(1)) : at(spec, +(nth || 0), fb == null ? null : +fb);
    return Math.max(0, t + (+(off || 0)));
  }
  function apply() {
    document.querySelectorAll('[data-at]').forEach((el) => {
      const d = el.dataset, t = when(d.at, d.nth, d.off, d.fb);
      el.style.setProperty('--t', t.toFixed(3) + 's');
      if (d.at2) el.style.setProperty('--t2', when(d.at2, d.nth2, d.off2, d.fb).toFixed(3) + 's');
      if (!el.classList.contains('vars')) el.style.animationDelay = t.toFixed(3) + 's';
    });
  }
  function pos(el) { let x = 0, y = 0; while (el && el !== document.body) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; }
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
  /* a copy of `src` (the "ed" tail) flies into `dst` at time t; src collapses meanwhile */
  function fly(src, dst, t, cls) {
    const r = rem(), a = pos(src), b = pos(dst);
    const f = document.createElement('div'); f.className = 'fly ' + (cls || ''); f.textContent = src.textContent;
    const cs = getComputedStyle(src); f.style.font = cs.font;
    f.style.left = (a.x / r) + 'rem'; f.style.top = (a.y / r) + 'rem';
    f.style.setProperty('--dx', ((b.x + dst.offsetWidth / 2 - src.offsetWidth / 2 - a.x) / r) + 'rem');
    f.style.setProperty('--dy', ((b.y - a.y) / r) + 'rem');
    f.style.setProperty('--tf', t.toFixed(3) + 's');
    src.style.setProperty('--tf', t.toFixed(3) + 's');
    document.body.appendChild(f);
  }
  /* subtitles: show the written form of words that are spelled phonetically for the voice */
  const SUBMAP = [
    [['ve', 'hai', 'hoac', 've', 'e', 'de'], 'V2/V-ed'],
    [['ve', 'e', 'de'], 'V-ed'], [['ve', 'hai'], 'V2'], [['e', 'de'], 'ED'], [['tu', 'bi'], 'to be'],
    [['nineteen', 'ninetyfour'], '1994'], [['two', 'thousand', 'four'], '2004'],
    [['did', 'not', 'or', 'didnt'], "did not / didn't"], [['did', 'or', 'didnt'], "did / didn't"],
    [['was', 'not', 'or', 'were', 'not'], 'was not / were not'], [['was', 'or', 'were'], 'was / were'], [['was', 'and', 'were'], 'was / were'],
  ];
  function fixSubs() {
    // match across cue boundaries: a phrase split over two subtitle lines is merged into the first line
    const refs = [];
    (VG.cues || []).forEach((cue) => cue.words.forEach((w, i) => refs.push({ cue, i })));
    const drop = new Set();
    for (let k = 0; k < refs.length; k++) {
      for (const [pat, rep] of SUBMAP) {
        if (k + pat.length > refs.length) continue;
        let ok = true;
        for (let j = 0; j < pat.length; j++) {
          const r = refs[k + j];
          if (drop.has(r) || norm(r.cue.words[r.i].text) !== pat[j]) { ok = false; break; }
        }
        if (!ok) continue;
        const first = refs[k], lastR = refs[k + pat.length - 1], lastW = lastR.cue.words[lastR.i];
        const punct = (lastW.text.match(/[.,:;!?]+$/) || [''])[0];
        first.cue.words[first.i] = Object.assign({}, first.cue.words[first.i], { text: rep + punct, t1: lastW.t1 });
        for (let j = 1; j < pat.length; j++) drop.add(refs[k + j]);
        k += pat.length - 1;
        break;
      }
    }
    (VG.cues || []).forEach((cue) => { cue.words = cue.words.filter((w, i) => !refs.some((r) => r.cue === cue && r.i === i && drop.has(r))); });
    VG.cues = (VG.cues || []).filter((c) => c.words.length);
  }
  return { at, when, apply, fly, fixSubs, pos };
})();
KIT.fixSubs();
(function resegment() {
  const PAIRS = new Set(["bài tập", "bất quy", "bốn lỗi", "chia động", "chinh phục", "chị mai", "chủ ngữ", "chủ điểm", "cách đây", "câu hỏi", "còn lại", "công thức", "cơ bản", "cấu trúc", "cụm từ", "da nang", "did you", "dạng quá", "dấu hiệu", "follow mai", "ghi nhớ", "hiện tại", "hành động", "hôm qua", "hệ thống", "i didn't", "khẳng định", "kiến thức", "kết thúc", "last month", "last night", "last summer", "last week", "last year", "liên quan", "liên tiếp", "lưu video", "lỗi sai", "mai tiếng", "mắc phải", "mốc năm", "nghi vấn", "nguyên mẫu", "ngữ pháp", "nhầm lẫn", "nhận biết", "nâng cao", "năm ngoái", "nắm chắc", "phân biệt", "phía sau", "phủ định", "quan trọng", "quy tắc", "quá khứ", "she didn't", "sử dụng", "tháng trước", "thường gặp", "thật chắc", "thời điểm", "thức dậy", "tiếng anh", "to be", "toàn bộ", "tránh bốn", "trường hợp", "trọng tâm", "trở về", "trợ động", "tuần trước", "ví dụ", "vận dụng", "xảy ra", "đi học", "đuôi ed", "đánh răng", "đầu câu", "đặc biệt", "động từ", "đứng đầu"]);
  const ws = [].concat(...(VG.cues || []).map((c) => c.words));
  if (!ws.length) return;
  const low = (t) => t.toLowerCase().replace(/[.,!?:;"“”()…]/g, '');
  const isEn = (t) => /^[A-Za-z'’\/-]+[.,!?:;]*$/.test(t);
  const len = (a, b) => { let n = 0; for (let k = a; k < b; k++) n += ws[k].text.length + 1; return n - 1; };
  const pen = (j) => {
    const a = ws[j - 1].text, b = ws[j].text;
    if (/[,:;]$/.test(a)) return 0;
    if (PAIRS.has(low(a) + ' ' + low(b))) return 40;
    if (isEn(a) && isEn(b)) return 8;
    return 3;
  };
  const MAX = 44, IDEAL = 30;
  const sents = []; let s0 = 0;
  ws.forEach((w, i) => { if (/[.!?]$/.test(w.text)) { sents.push([s0, i + 1]); s0 = i + 1; } });
  if (s0 < ws.length) sents.push([s0, ws.length]);
  let segs = [];
  for (const [a, b] of sents) {
    if (len(a, b) <= MAX) { segs.push([a, b]); continue; }
    const n = b - a, best = new Array(n + 1).fill(Infinity), prev = new Array(n + 1).fill(-1); best[0] = 0;
    for (let j = 1; j <= n; j++) for (let i = 0; i < j; i++) {
      const L = len(a + i, a + j); if (L > MAX && j - i > 1) continue;
      const c = best[i] + (L - IDEAL) * (L - IDEAL) / 60 + (j - i <= 2 ? 12 : 0) + (a + j < b ? pen(a + j) : 0);
      if (c < best[j]) { best[j] = c; prev[j] = i; }
    }
    const cut = []; for (let j = n; j > 0; j = prev[j]) cut.unshift([a + prev[j], a + j]);
    segs = segs.concat(cut);
  }
  // a cue of 1-2 words joins a neighbour when the pair still fits
  for (let k = 0; k < segs.length; k++) {
    const [a, b] = segs[k];
    if (b - a > 2) continue;
    if (k > 0 && len(segs[k - 1][0], b) <= MAX + 4) { segs[k - 1][1] = b; segs.splice(k, 1); k--; }
    else if (k + 1 < segs.length && len(a, segs[k + 1][1]) <= MAX + 4) { segs[k + 1][0] = a; segs.splice(k, 1); k--; }
  }
  VG.cues = segs.map(([a, b]) => ({ t0: ws[a].t0, t1: ws[b - 1].t1, words: ws.slice(a, b) }));
  VG.cues.forEach((c, k) => { const nx = VG.cues[k + 1]; c.t1 = nx ? Math.min(nx.t0, c.t1 + 0.35) : c.t1 + 0.4; });
})();
"""

CROWN = """<svg viewBox="0 0 160 110" width="100%" height="100%"><path d="M14 92 L8 26 L50 60 L80 12 L110 60 L152 26 L146 92 Z" fill="#FFD84D" stroke="#0C3730" stroke-width="6" stroke-linejoin="round"/>
<rect x="14" y="88" width="132" height="14" rx="4" fill="#FFD84D" stroke="#0C3730" stroke-width="6"/>
<circle cx="8" cy="22" r="9" fill="#FFD84D" stroke="#0C3730" stroke-width="5"/><circle cx="80" cy="10" r="9" fill="#FFD84D" stroke="#0C3730" stroke-width="5"/><circle cx="152" cy="22" r="9" fill="#FFD84D" stroke="#0C3730" stroke-width="5"/></svg>"""

SVG = {
    "tv": """<svg viewBox="0 0 460 330" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g1" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#BFE8CF" stop-opacity=".55"/><stop offset="1" stop-color="#BFE8CF" stop-opacity="0"/></radialGradient></defs>
<rect width="460" height="330" fill="#123A2D"/><rect x="300" y="30" width="120" height="110" rx="6" fill="#0B2A20" stroke="#2C6B53" stroke-width="6"/><line x1="360" y1="30" x2="360" y2="140" stroke="#2C6B53" stroke-width="5"/><line x1="300" y1="85" x2="420" y2="85" stroke="#2C6B53" stroke-width="5"/>
<circle cx="392" cy="58" r="14" fill="#FFD84D"/><circle cx="398" cy="53" r="12" fill="#0B2A20"/><ellipse cx="160" cy="160" rx="170" ry="120" fill="url(#g1)"/>
<rect x="70" y="95" width="180" height="128" rx="18" fill="#E5533D"/><rect x="86" y="110" width="128" height="98" rx="12" fill="#BFE8CF"/><path d="M100 190 Q130 150 160 175 T205 160" stroke="#3DDC84" stroke-width="7" fill="none" stroke-linecap="round"/>
<circle cx="232" cy="130" r="7" fill="#FFD84D"/><circle cx="232" cy="155" r="7" fill="#F6F1E3"/><line x1="125" y1="95" x2="100" y2="60" stroke="#F6F1E3" stroke-width="5" stroke-linecap="round"/><line x1="190" y1="95" x2="215" y2="60" stroke="#F6F1E3" stroke-width="5" stroke-linecap="round"/>
<rect x="50" y="223" width="220" height="70" rx="8" fill="#0B2A20"/><rect x="62" y="236" width="94" height="44" rx="5" fill="#17543F"/><rect x="164" y="236" width="94" height="44" rx="5" fill="#17543F"/>
<path d="M300 330 L300 240 Q300 215 330 215 L440 215 Q460 215 460 240 L460 330 Z" fill="#0B2A20"/><circle cx="372" cy="198" r="26" fill="#0B2A20"/><rect x="0" y="293" width="460" height="37" fill="#0E3125"/></svg>""",
    "beach": """<svg viewBox="0 0 460 330" preserveAspectRatio="xMidYMid slice"><rect width="460" height="330" fill="#9ED8E8"/><circle cx="350" cy="80" r="42" fill="#FFD84D"/>
<rect y="180" width="460" height="80" fill="#2E9CB8"/><path d="M0 200 Q40 190 80 200 T160 200 T240 200 T320 200 T400 200 T480 200" stroke="#BFE8F5" stroke-width="6" fill="none"/>
<path d="M0 230 Q40 220 80 230 T160 230 T240 230 T320 230 T400 230 T480 230" stroke="#BFE8F5" stroke-width="5" fill="none" opacity=".7"/><rect y="255" width="460" height="75" fill="#F2D9A0"/>
<path d="M95 300 Q100 220 120 160" stroke="#7A5230" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M120 160 Q80 140 50 160 M120 160 Q150 120 190 135 M120 160 Q110 120 80 110 M120 160 Q160 160 175 190" stroke="#1E9E5A" stroke-width="14" fill="none" stroke-linecap="round"/>
<path d="M300 300 L330 250 L360 300 Z" fill="#E5533D"/><line x1="330" y1="250" x2="330" y2="310" stroke="#7A5230" stroke-width="5"/></svg>""",
    "bed": """<svg viewBox="0 0 200 160"><rect width="200" height="160" fill="#FCE9B8"/><rect x="20" y="80" width="160" height="40" rx="8" fill="#7FD3FF"/><rect x="20" y="70" width="50" height="22" rx="10" fill="#F6F1E3"/><rect x="14" y="60" width="12" height="80" rx="4" fill="#7A5230"/><rect x="174" y="90" width="12" height="50" rx="4" fill="#7A5230"/>
<circle cx="150" cy="38" r="22" fill="#F6F1E3" stroke="#E5533D" stroke-width="6"/><line x1="150" y1="38" x2="150" y2="24" stroke="#10291F" stroke-width="5" stroke-linecap="round"/><line x1="150" y1="38" x2="160" y2="44" stroke="#10291F" stroke-width="5" stroke-linecap="round"/></svg>""",
    "brush": """<svg viewBox="0 0 200 160"><rect width="200" height="160" fill="#D6F0E2"/><rect x="40" y="70" width="120" height="18" rx="9" fill="#7FD3FF" transform="rotate(-25 100 80)"/><rect x="128" y="40" width="34" height="22" rx="6" fill="#F6F1E3" transform="rotate(-25 145 50)"/>
<circle cx="60" cy="120" r="8" fill="#F6F1E3"/><circle cx="80" cy="132" r="6" fill="#F6F1E3"/><circle cx="48" cy="138" r="5" fill="#F6F1E3"/></svg>""",
    "school": """<svg viewBox="0 0 200 160"><rect width="200" height="160" fill="#FFE1D6"/><path d="M40 70 L100 35 L160 70 Z" fill="#E5533D"/><rect x="50" y="70" width="100" height="70" fill="#F6F1E3"/><rect x="88" y="100" width="24" height="40" fill="#124036"/>
<rect x="60" y="82" width="20" height="16" fill="#7FD3FF"/><rect x="120" y="82" width="20" height="16" fill="#7FD3FF"/><line x1="100" y1="35" x2="100" y2="14" stroke="#10291F" stroke-width="4"/><path d="M100 14 L122 20 L100 26 Z" fill="#FFD84D"/></svg>""",
    "tired": """<svg viewBox="0 0 460 330" preserveAspectRatio="xMidYMid slice"><rect width="460" height="330" fill="#1B4A3D"/><circle cx="230" cy="175" r="95" fill="#FFD84D"/>
<path d="M180 160 Q195 172 210 160 M250 160 Q265 172 280 160" stroke="#10291F" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M205 225 Q230 210 255 225" stroke="#10291F" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M318 70 h26 l-26 28 h26 M352 44 h18 l-18 20 h18 M378 22 h12 l-12 14 h12" stroke="#BFE8CF" stroke-width="5" fill="none" stroke-linejoin="round"/></svg>""",
}


def strip(active: int, all_done: bool = False) -> str:
    out = []
    for i in range(1, 6):
        cls = "done" if all_done or i < active else ("now" if i == active else "todo")
        out.append(f'<div class="slot {cls}">0{i}</div>')
    return '<div class="strip">' + "".join(out) + "</div>"


def head(n: int, title: str, sub: str = "") -> str:
    s = f'<i>· {sub}</i>' if sub else ""
    return f'<div class="head"><span class="n">0{n}</span><b>{title}</b>{s}</div>'


def bighead(n: int, title: str, sub: str, sub_at: str | None = None, size: float = 8.4) -> str:
    sa = f' class="rv" data-at="{sub_at}"' if sub_at else ' class="rv" data-at="@0.5"'
    return (f'<div class="bighead"><span class="num pop" data-at="@0.05">0{n}</span><span class="ttl">'
            f'<b class="rv" data-at="@0.15" style="font-size:{size}rem">{title}</b><i{sa}>{sub}</i></span></div>')


def mai(pose: str) -> str:
    pos = {
        "books": "left:57rem;top:87rem;width:18rem",
        "desk": "left:49rem;top:98rem;width:26rem",
        "chibi": "left:45rem;top:101rem;width:30rem",
        "test": "left:50.6rem;top:87rem;width:24.4rem",
        "grad": "left:45.5rem;top:87rem;width:29.5rem",
    }[pose]
    return f'<img class="mai" id="mai" style="{pos}" alt="">'


def pola(svg: str, x, y, w, h, cap: str = "", extra: str = "", at: str = "@0.25", rot: float = -4) -> str:
    c = f'<div class="cap">{cap}</div>' if cap else ""
    return (f'<div class="pola drop" data-at="{at}" style="left:{x}rem;top:{y}rem;width:{w}rem;transform:rotate({rot}deg)">'
            f'<div class="tape"></div><div class="photo" style="height:{h}rem">{SVG[svg]}</div>{c}{extra}</div>')


def W(text: str, cls: str = "w", attrs: str = "") -> str:
    return f'<span class="{cls}" {attrs}>{text}</span>'


# --------------------------------------------------------------------------------------------- scenes
# each: id, image (Mai pose file), narration (voice markup), sfx, body (html), css (extra), js (extra)
S: list[dict] = []


def scene(id, pose, narration, body, sfx=(), css="", js=""):
    S.append(dict(id=id, pose=pose, narration=narration, body=body, sfx=list(sfx), css=css, js=js))


POSE_FILE = {"books": "mai-books.png", "desk": "mai-desk.png", "chibi": "mai-chibi-desk.png", "test": "mai-test10.png", "grad": "mai-grad.png"}

# 1 ── hook
scene("s01-hook", "books",
      "Hệ thống toàn bộ kiến thức thì quá khứ đơn.",
      f"""
<div class="abs" style="left:15rem;top:17rem;width:12rem;height:8.4rem">{CROWN}</div>
<div class="abs" style="left:29rem;top:20rem;font:900 3.4rem/1 'Be Vietnam Pro';letter-spacing:.32em">EMPIRE TEAM</div>
<div class="abs stamp big" style="left:74rem;top:18rem;background:var(--stamp);color:var(--paper);border-color:var(--paper)">2K12</div>
<div class="abs card drop" data-at="@0" style="left:15rem;top:31rem;width:78rem;height:50rem">
  <div class="tape" style="left:20%"></div>
  <div class="pill rv" data-at="@0.15">HỆ THỐNG TOÀN BỘ</div>
  <div class="t1 rv" data-at="@0.3">Thì</div>
  <div class="t2 rv" data-at="@0.45"><span class="mk">Quá khứ đơn</span></div>
  <div class="t3 rv" data-at="@0.7">Past Simple</div>
</div>
{pola('tv', 16, 89, 34, 21, 'yesterday · 9 p.m.', '<div class="stamp stampin" data-at="@0.9" style="right:-1.4rem;top:2rem">YESTERDAY</div>', at='@0.5', rot=-6)}
{mai('books')}
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}, {"type": "shutter", "t": 0.55, "volume": 0.5}, {"type": "impact", "t": 0.9, "volume": 0.3}],
      css="""
.card { background: var(--paper); color: var(--ink); border-radius: 1.2rem; transform: rotate(-1.5deg); box-shadow: 0 2.4rem 4rem rgba(0,0,0,.4); }
.card .pill { position: absolute; left: 5rem; top: 5rem; background: var(--mid); color: var(--paper); font: 900 4.4rem/1 'Be Vietnam Pro'; padding: 1.4rem 2.6rem; border-radius: 4rem; }
.card .t1 { position: absolute; left: 5rem; top: 13rem; line-height: 1.15; font: 900 6.6rem/1 'Be Vietnam Pro'; color: var(--mid); }
.card .t2 { position: absolute; left: 5rem; top: 26.2rem; line-height: 1.15; font: 900 9.6rem/1 'Be Vietnam Pro'; color: var(--mid); white-space: nowrap; }
.card .t2 .mk { background: linear-gradient(transparent 62%, #B6E35A 62%, #B6E35A 92%, transparent 92%); padding: 0 .6rem; }
.card .t3 { position: absolute; left: 5.4rem; top: 40.8rem; font: 400 6.4rem/1 'Patrick Hand'; color: var(--hi); }
""")

# 2 ── problem + roadmap
scene("s02-intro", "books",
      "Thì quá khứ đơn là chủ điểm ngữ pháp quan trọng nhưng cũng khiến nhiều bạn dễ nhầm lẫn về công thức, cách dùng và cách chia động từ. "
      "Cùng chị Mai hệ thống lại những kiến thức trọng tâm để chinh phục thì này nhé!",
      f"""
{strip(0)}
<div class="lbl rv" data-at="@0.1" style="top:28rem">Dễ nhầm ở đâu?</div>
<div class="note q vars" data-at="công thức" data-at2="hệ thống lại" style="left:15rem;top:38rem">Công thức?</div>
<div class="note q vars" data-at="cách dùng" data-at2="hệ thống lại" data-off2="0.08" style="left:46rem;top:40rem;transform:rotate(3deg);background:var(--mint)">Cách dùng?</div>
<div class="note q vars" data-at="cách chia" data-at2="hệ thống lại" data-off2="0.16" style="left:26rem;top:52rem;transform:rotate(-1deg);background:#FFC9B8">Chia động từ?</div>
<div class="road">
  <div class="row rv" data-at="hệ thống lại" data-off="0.25"><span class="k">01</span>Cách dùng</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.4"><span class="k">02</span>Công thức</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.55"><span class="k">03</span>Chia động từ V2/ed</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.7"><span class="k">04</span>Dấu hiệu nhận biết</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.85"><span class="k">05</span>Lỗi sai thường gặp</div>
</div>
<div class="abs rv" data-at="hệ thống lại" data-off="1.2" style="left:15rem;top:92rem;font:400 5rem/1.2 'Patrick Hand';color:var(--yellow)">5 phần ·<br>chinh phục<br>quá khứ đơn!</div>
{mai('books')}
""",
      sfx=[{"type": "pop", "at": "công thức", "volume": 0.35}, {"type": "pop", "at": "cách dùng", "volume": 0.35},
           {"type": "pop", "at": "cách chia", "volume": 0.35}, {"type": "swish", "at": "hệ thống lại", "volume": 0.45}],
      css="""
.note.q { animation: pop .45s cubic-bezier(.34,1.56,.64,1) var(--t) both, away .45s ease-in var(--t2) forwards; }
@keyframes away { to { opacity: 0; transform: translateY(-6rem) rotate(-12deg) scale(.6); } }
.road { position: absolute; left: 15rem; top: 37rem; width: 70rem; }
.road .row { display: flex; align-items: center; gap: 2rem; height: 8.6rem; font: 800 4.6rem/1 'Be Vietnam Pro'; border-bottom: .3rem dashed rgba(191,232,207,.3); }
.road .k { background: var(--yellow); color: var(--ink); font: 900 3.6rem/1 'Be Vietnam Pro'; padding: 1rem 1.3rem; border-radius: 1rem; }
""")

# 3 ── part 1 open
scene("s03-p1", "books",
      "Thứ nhất, các em cần nắm chắc cách dùng của thì quá khứ đơn. Thì quá khứ đơn được sử dụng trong hai trường hợp chính.",
      f"""
{strip(1)}
{bighead(1, 'CÁCH DÙNG', '2 trường hợp chính')}
<div class="case pop" data-at="@1.0" style="left:15rem;top:52rem;transform:rotate(-3deg)"><b>TH1</b><span>Đã xảy ra<br>&amp; kết thúc</span></div>
<div class="case pop" data-at="@1.3" style="left:55rem;top:53rem;transform:rotate(3deg)"><b>TH2</b><span>Liên tiếp<br>nhau</span></div>
<div class="abs rv" data-at="nắm chắc" style="left:15rem;top:96rem;font:400 5rem/1.2 'Patrick Hand';color:var(--mint)">Nắm chắc<br>cách dùng<br>trước nhé!</div>
{mai('books')}
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}, {"type": "pop", "at": "hai trường hợp", "volume": 0.4}],
      css="""
.case { position: absolute; width: 36rem; height: 27rem; background: var(--paper); color: var(--ink); border-radius: .8rem; padding: 2.6rem 3rem;
  box-shadow: 0 2rem 3.4rem rgba(0,0,0,.4); }
.case b { display: block; font: 900 7rem/1 'Be Vietnam Pro'; color: var(--stamp); }
.case span { display: block; margin-top: 2rem; font: 400 5.4rem/1.15 'Patrick Hand'; }
""")

# 4 ── TH1
scene("s04-th1", "books",
      "Trường hợp một: diễn tả hành động đã xảy ra và kết thúc tại một thời điểm trong quá khứ, không còn liên quan đến hiện tại. "
      "Ví dụ như sau: <en>I visited Da Nang last summer.</en> Tôi đã đến Đà Nẵng vào mùa hè năm ngoái.",
      f"""
{strip(1)}{head(1, 'CÁCH DÙNG', 'TH1')}
<div class="lbl rv" data-at="@0.15" style="top:37rem">Đã xảy ra &amp; <em>kết thúc</em></div>
<div class="lbl rv" data-at="@0.3" style="top:43rem">tại 1 thời điểm trong quá khứ</div>
<div class="tl rv" data-at="kết thúc tại" style="left:15rem;top:53.5rem;width:78rem">
  <div class="line"></div><div class="dash vars" data-at="không còn liên quan"></div>
  <div class="dot"></div>
  <div class="past">QUÁ KHỨ</div><div class="now">HIỆN TẠI</div>
  <div class="gap vars" data-at="không còn liên quan">✗ không liên quan</div>
</div>
<div class="sen rv" data-at="I visited" style="top:64.5rem">
  {W('I')}<span class="w hl vars" data-at="visited" data-off="0.1">visited</span>{W('Da')}{W('Nang')}{W('last')}{W('summer.')}
</div>
<div class="mean rv" data-at="I visited" data-off="1.0" style="top:74rem">(Tôi đã đến Đà Nẵng vào mùa hè năm ngoái.)</div>
{pola('beach', 16, 90, 34, 21, 'Da Nang ☀', '<div class="stamp stampin" data-at="last summer" style="right:-1.4rem;top:2rem">LAST SUMMER</div>', at='I visited', rot=-5)}
{mai('books')}
""",
      sfx=[{"type": "click", "at": "kết thúc tại", "volume": 0.35}, {"type": "shutter", "at": "I visited", "volume": 0.5},
           {"type": "impact", "at": "last summer", "volume": 0.3}],
      css="""
.tl { position: absolute; height: 9rem; }
.tl .line { position: absolute; left: 0; width: 34%; top: 4rem; height: .7rem; background: var(--paper); border-radius: .4rem; }
.tl .dash { position: absolute; left: 34%; right: 0; top: 4.1rem; border-top: .5rem dashed rgba(246,241,227,.45); animation: fade .4s ease-out var(--t) both; }
.tl .dot { position: absolute; left: 34%; top: 2.6rem; width: 3.6rem; height: 3.6rem; margin-left: -1.8rem; border-radius: 50%; background: var(--yellow); box-shadow: 0 0 0 .8rem rgba(255,216,77,.3); }
.tl .past, .tl .now { position: absolute; top: -1.8rem; font: 800 2.8rem/1 'Be Vietnam Pro'; color: var(--mint); }
.tl .past { left: 0; } .tl .now { right: 0; }
.tl .gap { position: absolute; left: 50%; top: 6.4rem; font: 400 3.6rem/1 'Patrick Hand'; color: #FFB4A3; animation: up .5s ease-out var(--t) both; }
""")

# 5 ── TH2
scene("s05-th2", "books",
      "Trường hợp hai: diễn tả các hành động xảy ra liên tiếp trong quá khứ. "
      "Ví dụ như sau: <en>She got up, brushed her teeth and went to school.</en> Cô ấy thức dậy, đánh răng rồi đi học.",
      f"""
{strip(1)}{head(1, 'CÁCH DÙNG', 'TH2')}
<div class="lbl rv" data-at="@0.15" style="top:37rem">Các hành động <em>liên tiếp</em></div>
<div class="mini pop" data-at="got up" style="left:15rem;top:45rem;transform:rotate(-4deg)"><div class="ph">{SVG['bed']}</div><b>1 · got up</b></div>
<div class="arr fade" data-at="brushed" style="left:39.6rem;top:53rem">➜</div>
<div class="mini pop" data-at="brushed" style="left:43.5rem;top:46rem;transform:rotate(2deg)"><div class="ph">{SVG['brush']}</div><b>2 · brushed</b></div>
<div class="arr fade" data-at="went" style="left:68.1rem;top:53rem">➜</div>
<div class="mini pop" data-at="went" style="left:72rem;top:45rem;transform:rotate(-2deg)"><div class="ph">{SVG['school']}</div><b>3 · went</b></div>
<div class="sen rv" data-at="she got" style="top:66rem">
  {W('She')}<span class="w hl vars" data-at="got up">got up,</span><span class="w hl vars" data-at="brushed">brushed</span>{W('her')}{W('teeth')}
</div>
<div class="sen rv" data-at="she got" style="top:74rem">{W('and')}<span class="w hl vars" data-at="went">went</span>{W('to')}{W('school.')}</div>
<div class="mean rv" data-at="she got" data-off="1.4" style="top:88rem;right:45rem">(Cô ấy thức dậy,<br>đánh răng rồi đi học.)</div>
{mai('books')}
""",
      sfx=[{"type": "pop", "at": "got up", "volume": 0.35}, {"type": "pop", "at": "brushed", "volume": 0.35}, {"type": "pop", "at": "went", "volume": 0.35}],
      css="""
.mini { position: absolute; width: 21rem; background: var(--paper); padding: 1.2rem 1.2rem 1rem; border-radius: .6rem; box-shadow: 0 1.6rem 2.6rem rgba(0,0,0,.4); }
.mini .ph { height: 13rem; overflow: hidden; border-radius: .3rem; } .mini .ph svg { width: 100%; height: 100%; display: block; }
.mini b { display: block; margin-top: .8rem; font: 400 3.6rem/1 'Patrick Hand'; color: var(--ink); text-align: center; }
.arr { position: absolute; font: 900 4rem/1 'Be Vietnam Pro'; color: var(--yellow); }
""")

# 6 ── part 2 open: formulas (ordinary verbs)
scene("s06-p2", "desk",
      "Thứ hai, các em phải ghi nhớ công thức của thì quá khứ đơn nhé! Công thức gồm ba dạng. "
      "Với động từ thường: khẳng định là chủ ngữ cộng vê hai hoặc vê e đê. "
      "Phủ định là chủ ngữ cộng <en>did not, or didn't</en>, rồi động từ nguyên mẫu. "
      "Nghi vấn thì trợ động từ đứng đầu câu, rồi đến chủ ngữ và động từ nguyên mẫu, như <en>Did you go?</en>",
      f"""
{strip(2)}
{bighead(2, 'CÔNG THỨC', 'Động từ thường', 'động từ thường')}
<div class="fx rv" data-at="khẳng định" style="top:50rem"><span class="sign p">+</span><span class="tk s">S</span><span class="plus">+</span><span class="tk v2">V2/ed</span></div>
<div class="fx rv" data-at="phủ định" style="top:60rem"><span class="sign m">–</span><span class="tk s">S</span><span class="plus">+</span><span class="tk did">did not</span><span class="plus">+</span><span class="tk v0">V nguyên mẫu</span></div>
<div class="fx rv" data-at="nghi vấn" style="top:70rem"><span class="sign q">?</span><span class="tk did">Did</span><span class="plus">+</span><span class="tk s">S</span><span class="plus">+</span><span class="tk v0">V nguyên mẫu</span><span>?</span></div>
<div class="note pop" data-at="ba dạng" style="left:16rem;top:96rem">3 dạng:<br>( + )  ( – )  ( ? )</div>
{mai('desk')}
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}, {"type": "pop", "at": "khẳng định", "volume": 0.35},
           {"type": "pop", "at": "phủ định", "volume": 0.35}, {"type": "pop", "at": "nghi vấn", "volume": 0.35}])

# 7 ── examples with the flying "ed"
scene("s07-ex", "desk",
      "Ví dụ như sau: <en>She watched TV last night. She didn't watch TV last night. Did she watch TV last night?</en>",
      f"""
{strip(2)}{head(2, 'CÔNG THỨC', 'Ví dụ')}
<div class="ex rv" data-at="she watched" style="top:38rem"><span class="sign p">+</span>
  <div class="sx">{W('She')}<span class="w hl vars" data-at="watched" data-off="0.1">watch<u>ed</u></span>{W('TV')}{W('last')}{W('night.')}</div></div>
<div class="ex rv" data-at="she didn't" data-off="-0.15" style="top:52rem"><span class="sign m">–</span>
  <div class="sx">{W('She')}<span class="w chipw pop" id="d1" data-at="didn't" data-off="0.05">didn't</span><span class="w"><span class="ul vars" id="v1" data-at="didn't" data-off="1.0">watch</span><span class="tail" id="t1">ed</span></span>{W('TV')}{W('last')}{W('night.')}</div></div>
<div class="ex rv" data-at="did she" data-off="-0.15" style="top:66rem"><span class="sign q">?</span>
  <div class="sx"><span class="w chipw pop" id="d2" data-at="did she">Did</span>{W('she')}<span class="w"><span class="ul vars" data-at="did she" data-off="1.0">watch</span><span class="tail" id="t2">ed</span></span>{W('TV')}{W('last')}{W('night?')}</div></div>
<div class="abs rv" data-at="she didn't" data-off="0.2" style="left:15rem;top:78rem;font:400 4rem/1 'Patrick Hand';color:var(--mint)">did đã mang quá khứ → động từ về nguyên mẫu</div>
{pola('tv', 16, 89, 30, 19, 'she · TV · 9 p.m.', '<div class="stamp stampin" data-at="last night" style="right:-1.4rem;top:1.6rem">LAST NIGHT</div>', at='@0.2', rot=-5)}
{mai('desk')}
""",
      sfx=[{"type": "shutter", "t": 0.25, "volume": 0.45}, {"type": "impact", "at": "last night", "volume": 0.3},
           {"type": "swish", "at": "didn't", "volume": 0.45}, {"type": "ding", "at": "did she", "volume": 0.35}],
      css="""
.ex { position: absolute; left: 15rem; display: flex; align-items: center; gap: 1.8rem; }
.ex .sign { width: 6.4rem; height: 6.4rem; border-radius: 50%; display: grid; place-items: center; font: 900 4.6rem/1 'Be Vietnam Pro'; flex: none; }
.ex .sign.p { background: var(--ok); color: var(--ink); } .ex .sign.m { background: var(--stamp); color: var(--paper); } .ex .sign.q { background: var(--yellow); color: var(--ink); }
.ex .sx { font: 400 6rem/1.2 'Patrick Hand'; white-space: nowrap; }
.ex .sx .w { display: inline-block; margin-right: 1.4rem; }
.ex u { text-decoration: underline; text-decoration-thickness: .5rem; text-underline-offset: .9rem; text-decoration-color: var(--stamp); }
#d1, #d2 { animation: pop .45s cubic-bezier(.34,1.56,.64,1) var(--t) both; }
""",
      js="""
const tD = KIT.at("didn't", 0, 0.45), tQ = KIT.at('did she', 0, 0.75);
KIT.fly(document.getElementById('t1'), document.getElementById('d1'), tD + 0.4);
KIT.fly(document.getElementById('t2'), document.getElementById('d2'), tQ + 0.4);
""")

# 8 ── to be
scene("s08-tobe", "desk",
      "Với động từ tu bi, câu khẳng định dùng như <en>He was tired yesterday.</en> "
      "Câu phủ định thì thêm từ phủ định ngay sau, như <en>He wasn't tired yesterday.</en> "
      "Câu hỏi thì đảo lên đầu câu, ví dụ <en>Was he tired yesterday?</en>",
      f"""
{strip(2)}{head(2, 'CÔNG THỨC', 'Động từ To be')}
<div class="fx rv" data-at="khẳng định" style="top:37rem"><span class="sign p">+</span><span class="tk s">S</span><span class="plus">+</span><span class="tk be">was / were</span></div>
<div class="fx rv" data-at="phủ định" style="top:45.5rem"><span class="sign m">–</span><span class="tk s">S</span><span class="plus">+</span><span class="tk be">was / were</span><span class="plus">+</span><span class="tk did">not</span></div>
<div class="fx rv" data-at="câu hỏi" style="top:54rem"><span class="sign q">?</span><span class="tk be">Was / Were</span><span class="plus">+</span><span class="tk s">S</span><span>…?</span></div>
<div class="sen rv" data-at="he was" style="top:64rem;font-size:5.6rem">{W('He')}<span class="w hl vars" data-at="he was" data-off="0.2">was</span>{W('tired')}{W('yesterday.')}</div>
<div class="sen rv" data-at="he wasn't" style="top:71rem;font-size:5.6rem">{W('He')}<span class="w hl vars" data-at="he wasn't" data-off="0.2">wasn't</span>{W('tired')}{W('yesterday.')}</div>
<div class="sen rv" data-at="was he" style="top:78rem;font-size:5.6rem"><span class="w hl vars jump" data-at="was he">Was</span>{W('he')}{W('tired')}{W('yesterday?')}</div>
{pola('tired', 16, 90, 30, 19, 'so tired…', '<div class="stamp stampin" data-at="yesterday" style="right:-1.4rem;top:1.6rem">YESTERDAY</div>', at='he was', rot=-4)}
{mai('desk')}
""",
      sfx=[{"type": "pop", "at": "khẳng định", "volume": 0.35}, {"type": "pop", "at": "phủ định", "volume": 0.35},
           {"type": "pop", "at": "câu hỏi", "volume": 0.35}, {"type": "shutter", "at": "he was", "volume": 0.4}, {"type": "swish", "at": "was he", "volume": 0.4}],
      css=""".jump { animation: inkOn .3s linear var(--t) both, jump .6s cubic-bezier(.34,1.4,.64,1) var(--t) both; }
@keyframes jump { from { transform: translate(14rem, -3rem) rotate(8deg); } to { transform: none; } }""")

# 9 ── was/were + did rule
scene("s09-note", "desk",
      "Các em lưu ý nhé, chúng ta nói <en>I was, he was, she was, it was</en>. Còn với các chủ ngữ còn lại thì nói <en>You were late. We were late. They were late.</en> "
      "Đặc biệt, trong câu phủ định và câu hỏi, động từ luôn phải ở dạng nguyên mẫu nhé!",
      f"""
{strip(2)}{head(2, 'CÔNG THỨC', 'Lưu ý')}
<div class="box" style="left:15rem"><div class="bh">WAS</div>
  <span class="pr pop" data-at="I was">I</span><span class="pr pop" data-at="he was">He</span><span class="pr pop" data-at="she was">She</span><span class="pr pop" data-at="it was">It</span></div>
<div class="box" style="left:55rem"><div class="bh">WERE</div>
  <span class="pr pop" data-at="you were">You</span><span class="pr pop" data-at="we were">We</span><span class="pr pop" data-at="they were">They</span></div>
<div class="rule rv" data-at="đặc biệt" style="top:63rem">
  <div class="r1"><span class="chipw">Did</span> / <span class="chipw">Didn't</span> <span class="plus">+</span> <span class="tk v0">V nguyên mẫu</span></div>
  <div class="stamp big stampin" data-at="nguyên mẫu" style="right:3rem;top:-3rem">NHỚ KĨ!</div>
</div>
{mai('desk')}
""",
      sfx=[{"type": "pop", "at": "I was", "volume": 0.3}, {"type": "pop", "at": "you were", "volume": 0.3},
           {"type": "impact", "at": "nguyên mẫu", "volume": 0.4}],
      css="""
.box { position: absolute; top: 37rem; width: 38rem; height: 22rem; box-sizing: border-box; border: .4rem solid rgba(246,241,227,.5); border-radius: 1.6rem; padding: 8rem 1.6rem 2rem;
  display: flex; flex-wrap: nowrap; gap: 1rem; align-content: flex-start; background: rgba(12,55,48,.35); }
.box .bh { position: absolute; left: 2rem; top: 1.8rem; font: 900 4.6rem/1 'Be Vietnam Pro'; color: var(--yellow); letter-spacing: .06em; }
.pr { background: var(--paper); color: var(--ink); font: 800 3.6rem/1 'Be Vietnam Pro'; padding: 1.2rem 1.3rem; border-radius: 1rem; height: fit-content; }
.rule { position: absolute; left: 15rem; width: 78rem; height: 17rem; border: .5rem solid var(--yellow); border-radius: 1.8rem; background: rgba(12,55,48,.5); }
.rule .r1 { position: absolute; left: 0; right: 0; top: 5.6rem; text-align: center; font: 800 4.4rem/1 'Be Vietnam Pro'; white-space: nowrap; }
.rule .r1 .chipw { padding: .6rem 1.4rem; }
""")

# 10 ── part 3 open
scene("s10-p3", "chibi",
      "Thứ ba, các em cần phân biệt động từ có quy tắc và động từ bất quy tắc. Đây là phần rất quan trọng khi làm bài tập về thì quá khứ đơn.",
      f"""
{strip(3)}
{bighead(3, 'CHIA ĐỘNG TỪ', 'sang dạng V2 / V-ed', size=6.4)}
<div class="col pop" data-at="có quy tắc" style="left:15rem;transform:rotate(-2deg)"><b>CÓ QUY TẮC</b><div class="big">+ed</div><i>watch → watched</i></div>
<div class="col pop" data-at="bất quy tắc" style="left:55rem;transform:rotate(2deg)"><b>BẤT QUY TẮC</b><div class="big" style="color:var(--stamp)">V2</div><i>go → went</i></div>
<div class="note pop" data-at="rất quan trọng" style="left:16rem;top:93rem;transform:rotate(-4deg)">Rất quan<br>trọng!</div>
{mai('chibi')}
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}, {"type": "pop", "at": "có quy tắc", "volume": 0.35},
           {"type": "pop", "at": "bất quy tắc", "volume": 0.35}, {"type": "ding", "at": "rất quan trọng", "volume": 0.35}],
      css="""
.col { position: absolute; top: 50rem; width: 38rem; height: 30rem; background: var(--paper); color: var(--ink); border-radius: 1rem; padding: 3rem; box-shadow: 0 2rem 3.4rem rgba(0,0,0,.4); }
.col b { display: block; font: 900 4rem/1 'Be Vietnam Pro'; color: var(--mid); }
.col .big { font: 900 10rem/1.1 'Be Vietnam Pro'; color: #1E9E5A; margin-top: 2.8rem; }
.col i { display: block; font: 400 4.4rem/1 'Patrick Hand'; font-style: normal; margin-top: 2.6rem; }
""")

# 11 ── regular verbs
scene("s11-regular", "chibi",
      "Với động từ có quy tắc, các em thường thêm đuôi e đê vào sau động từ. Ví dụ như sau: <en>watch, watched. play, played. study, studied.</en>",
      f"""
{strip(3)}{head(3, 'CÓ QUY TẮC')}
<div class="lbl rv" data-at="@0.15" style="top:37rem">Thêm <em>-ED</em> vào sau động từ</div>
<div class="vrow rv" data-at="watch watched" style="top:47rem"><span class="v0">watch</span><span class="ar">→</span><span class="v0">watch</span><span class="edc stampin" data-at="watched">ed</span></div>
<div class="vrow rv" data-at="play played" style="top:58rem"><span class="v0">play</span><span class="ar">→</span><span class="v0">play</span><span class="edc stampin" data-at="played">ed</span></div>
<div class="vrow rv" data-at="study studied" style="top:69rem"><span class="v0">study</span><span class="ar">→</span><span class="v0">stud</span><span class="edc stampin" data-at="studied">ied</span>
  <span class="hint rv" data-at="studied" data-off="0.3">y → ied</span></div>
<div class="abs press" style="left:16rem;top:92rem">
  <div class="plate pop" data-at="thêm đuôi">+ED</div>
</div>
{mai('chibi')}
""",
      sfx=[{"type": "key", "at": "watched", "volume": 0.45}, {"type": "key", "at": "played", "volume": 0.45}, {"type": "key", "at": "studied", "volume": 0.45}],
      css="""
.vrow { position: absolute; left: 15rem; display: flex; align-items: baseline; gap: 0; font: 400 7rem/1.1 'Patrick Hand'; }
.vrow .ar { margin: 0 2.6rem; color: var(--mint); font: 800 5rem/1 'Be Vietnam Pro'; }
.vrow .edc { display: inline-block; background: var(--yellow); color: var(--ink); padding: 0 1rem; border-radius: .8rem; margin-left: .4rem; transform: none; }
.vrow .edc.stampin { animation: edIn .4s cubic-bezier(.2,1.4,.4,1) both; }
@keyframes edIn { 0% { opacity: 0; transform: translateY(-5rem) scale(1.6); } 70% { opacity: 1; transform: translateY(.4rem) scale(.95); } 100% { opacity: 1; transform: none; } }
.vrow .hint { margin-left: 3rem; font: 400 4.4rem/1 'Patrick Hand'; color: #FFB4A3; }
.press { width: 26rem; height: 28rem; }
.press .arm { position: absolute; left: 9rem; top: 0; width: 8rem; height: 14rem; background: #7FD3FF; border-radius: 1rem; animation: punch .6s ease-in-out 3 both; animation-delay: var(--pd, 3s); }
.press .plate { position: absolute; left: 0; top: 15rem; width: 26rem; height: 11rem; background: var(--paper); color: var(--ink); border-radius: 1.2rem; display: grid; place-items: center; font: 900 6rem/1 'Be Vietnam Pro'; box-shadow: 0 1.4rem 2.4rem rgba(0,0,0,.35); }
@keyframes punch { 0%,100% { transform: none; } 50% { transform: translateY(2.2rem); } }
""",
      js="""document.querySelector('.press').style.setProperty('--pd', (KIT.at('watched', 0, 0.6) - 0.3).toFixed(3) + 's');""")

# 12 ── irregular verbs
scene("s12-irregular", "chibi",
      "Còn với động từ bất quy tắc, các em phải ghi nhớ dạng quá khứ vê hai của từng từ. "
      "Ví dụ như sau: <en>go, went. eat, ate. buy, bought. see, saw.</en> "
      "Các em nhớ nhé, không phải động từ nào cũng chỉ cần thêm e đê là chuyển được sang quá khứ đâu!",
      f"""
{strip(3)}{head(3, 'BẤT QUY TẮC')}
<div class="lbl rv" data-at="@0.15" style="top:37rem">Học thuộc <em>V2</em> của từng từ</div>
<div class="fc vars" data-at="went" style="left:15rem;top:45rem"><div class="in"><div class="f">go</div><div class="b"><span>go → <b>went</b></span></div></div></div>
<div class="fc vars" data-at="ate" style="left:55rem;top:45rem"><div class="in"><div class="f">eat</div><div class="b"><span>eat → <b>ate</b></span></div></div></div>
<div class="fc vars" data-at="bought" style="left:15rem;top:59rem"><div class="in"><div class="f">buy</div><div class="b"><span>buy → <b>bought</b></span></div></div></div>
<div class="fc vars" data-at="saw" style="left:55rem;top:59rem"><div class="in"><div class="f">see</div><div class="b"><span>see → <b>saw</b></span></div></div></div>
<div class="goed rv" data-at="không phải" style="top:74rem">go + ed = <s>goed</s>
  <span class="stamp stampin" data-at="không phải" data-off="0.6" style="position:relative;display:inline-block;margin-left:2rem;top:-.6rem">SAI</span></div>
{mai('chibi')}
""",
      sfx=[{"type": "swish", "at": "went", "volume": 0.35}, {"type": "swish", "at": "ate", "volume": 0.35}, {"type": "swish", "at": "bought", "volume": 0.35},
           {"type": "swish", "at": "saw", "volume": 0.35}, {"type": "impact", "at": "không phải", "volume": 0.35}],
      css="""
.fc { position: absolute; width: 37rem; height: 12rem; perspective: 120rem; }
.fc .in { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; animation: flipY .6s cubic-bezier(.4,0,.2,1) var(--t) both; }
.fc .f, .fc .b { position: absolute; inset: 0; border-radius: 1.2rem; display: grid; place-items: center; font: 400 7rem/1 'Patrick Hand'; backface-visibility: hidden; box-shadow: 0 1.2rem 2rem rgba(0,0,0,.3); }
.fc .f { background: var(--paper); color: var(--ink); }
.fc .b { background: var(--yellow); color: var(--ink); transform: rotateY(180deg); font-size: 5rem; white-space: nowrap; }
.fc .b b { font-weight: 400; color: var(--stamp); margin-left: .8rem; }
.fc .f { animation: faceOff .01s linear calc(var(--t) + .3s) both; } .fc .b { animation: faceOn .01s linear calc(var(--t) + .3s) both; }
.goed { position: absolute; left: 15rem; font: 400 6rem/1.2 'Patrick Hand'; white-space: nowrap; }
.goed s { text-decoration-color: var(--stamp); text-decoration-thickness: .5rem; color: #FFB4A3; }
""")

# 13 ── signs
SIGNS = [("yesterday", "hôm qua", "yesterday"), ("last night", "tối hôm qua", "last night"), ("last week", "tuần trước", "last week"),
         ("last month", "tháng trước", "last month"), ("last year", "năm ngoái", "last year"), ("… ago", "cách đây", "ago")]
tiles = []
for i, (en, vi, ph) in enumerate(SIGNS):
    x = 15 if i % 2 == 0 else 55
    y = 44 + (i // 2) * 13.2
    rot = [-2, 1.5, 1, -1.5, -1, 2][i]
    tiles.append(f'<div class="sg stampin" data-at="{ph}" style="left:{x}rem;top:{y}rem;transform:rotate({rot}deg)"><b>{en.upper()}</b><i>{vi}</i></div>')
scene("s13-signs", "chibi",
      "Thứ tư, đừng quên những dấu hiệu nhận biết của thì quá khứ đơn. Một số từ và cụm từ thường gặp bao gồm: "
      "<en>yesterday</en>, hôm qua. <en>Last night</en>, tối hôm qua. <en>Last week</en>, tuần trước. <en>Last month</en>, tháng trước. "
      "<en>Last year</en>, năm ngoái. <en>Ago</en>, cách đây. Và mốc năm trong quá khứ, ví dụ <en>in nineteen ninety-four, in two thousand four</en>.",
      f"""
{strip(4)}
<div class="head"><span class="n">04</span><b>DẤU HIỆU</b><i>· nhận biết</i></div>
<div class="lbl rv" data-at="@0.2" style="top:37rem">Gặp các từ này → <em>quá khứ đơn</em></div>
{''.join(tiles)}
<div class="sg wide stampin" data-at="mốc năm" style="left:15rem;top:86rem;transform:rotate(-1deg)"><b>IN + NĂM QUÁ KHỨ</b><i>in 1994, in 2004</i></div>
<img class="mai" id="mai" style="left:47rem;top:104rem;width:28rem" alt="">
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}] + [{"type": "impact", "at": ph, "volume": 0.22} for _, _, ph in SIGNS] + [{"type": "impact", "at": "mốc năm", "volume": 0.22}],
      css="""
.sg { position: absolute; width: 37rem; height: 13rem; border: .5rem solid var(--stamp); border-radius: 1.2rem; background: var(--paper); color: var(--ink);
  padding: 1.3rem 2.2rem 0; box-shadow: 0 1rem 1.8rem rgba(0,0,0,.3); box-sizing: border-box; }
.sg b { display: block; font: 900 3.8rem/1.1 'Be Vietnam Pro'; color: var(--stamp); letter-spacing: .04em; }
.sg i { display: block; font: 400 3.8rem/1.1 'Patrick Hand'; font-style: normal; margin-top: 1.5rem; }
.sg.wide { width: 58rem; }
@keyframes stampIn { 0% { opacity: 0; transform: scale(2); } 70% { opacity: 1; transform: scale(.94); } 100% { opacity: 1; } }
""")

# 14 ── part 5 open
scene("s14-p5", "test",
      "Thứ năm, các em cần tránh bốn lỗi sai thường gặp.",
      f"""
{strip(5)}
{bighead(5, 'LỖI SAI', 'thường gặp · tránh ngay!')}
<div class="eb pop" data-at="@0.3" style="left:15rem;top:51rem;transform:rotate(-3deg)">Lỗi 1<s>was/were</s></div>
<div class="eb pop" data-at="@0.4" style="left:55rem;top:52rem;transform:rotate(2deg)">Lỗi 2<s>quên V2/ed</s></div>
<div class="eb pop" data-at="@0.5" style="left:15rem;top:66rem;transform:rotate(2deg)">Lỗi 3<s>did + V2</s></div>
<div class="eb pop" data-at="@0.6" style="left:55rem;top:67rem;transform:rotate(-2deg)">Lỗi 4<s>câu hỏi</s></div>
{mai('test')}
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}, {"type": "pop", "at": "bốn lỗi", "volume": 0.4}],
      css="""
.eb { position: absolute; width: 37rem; height: 13rem; background: var(--paper); color: var(--stamp); border-radius: 1rem; padding: 1.8rem 2.4rem; box-sizing: border-box;
  font: 900 4.4rem/1 'Be Vietnam Pro'; box-shadow: 0 1.4rem 2.4rem rgba(0,0,0,.35); }
.eb s { display: block; margin-top: 1rem; font: 400 4.2rem/1 'Patrick Hand'; color: var(--ink); text-decoration: none; }
""")


def err(n, title, narration, wrong, right, hint_html="", sfx_extra=()):
    scene(f"s{14 + n}-e{n}", "test", narration,
          f"""
{strip(5)}{head(5, 'LỖI SAI', f'Lỗi {n}/4')}
<div class="lbl rv" data-at="@0.15" style="top:37rem">{title}</div>
<div class="card3d vars" data-at="câu sai" data-at2="phải sửa" style="top:48rem">
  <div class="in">
    <div class="f"><div class="s">{wrong}</div><div class="stamp big stampin" data-at="câu sai" data-off="1.0" style="right:3rem;top:-2.4rem">SAI</div></div>
    <div class="b"><div class="s">{right}</div><div class="stamp big ok okin" style="right:3rem;top:-2.4rem">ĐÚNG</div></div>
  </div>
</div>
{hint_html}
<div class="abs dots" style="left:16rem;top:96rem">{''.join(f'<span class="{"on" if i <= n else ""}"></span>' for i in range(1, 5))}</div>
{mai('test')}
""",
          sfx=[{"type": "beep", "at": "câu sai", "volume": 0.35}, {"type": "ding", "at": "phải sửa", "volume": 0.4}, *sfx_extra],
          css="""
.card3d { position: absolute; left: 15rem; width: 78rem; height: 24rem; perspective: 160rem; }
.card3d .in { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; animation: flipX .7s cubic-bezier(.4,0,.2,1) var(--t2) both; }
.card3d .f, .card3d .b { position: absolute; inset: 0; border-radius: 1.6rem; backface-visibility: hidden; box-shadow: 0 2rem 3.4rem rgba(0,0,0,.4); }
.card3d .f { background: #FFF0EA; animation: faceOff .01s linear calc(var(--t2) + .35s) both; }
.card3d .b { background: var(--paper); transform: rotateX(180deg); animation: faceOn .01s linear calc(var(--t2) + .35s) both; }
.card3d .s { position: absolute; left: 4rem; top: 7.6rem; font: 400 6.6rem/1 'Patrick Hand'; color: var(--ink); white-space: nowrap; }
.card3d .bad { color: var(--stamp); text-decoration: underline wavy var(--stamp); text-decoration-thickness: .35rem; text-underline-offset: 1rem; }
.card3d .good { background: var(--yellow); padding: 0 .8rem; border-radius: .8rem; }
.okin { animation: stampIn .45s cubic-bezier(.2,1.4,.4,1) both; animation-delay: calc(var(--t2) + .5s); }
@keyframes flipX { from { transform: rotateX(0); } to { transform: rotateX(180deg); } }
.dots { display: flex; gap: 1.4rem; } .dots span { width: 3rem; height: 3rem; border-radius: 50%; border: .4rem solid var(--paper); }
.dots span.on { background: var(--stamp); border-color: var(--stamp); }
""")


err(1, "Nhầm lẫn <em>was</em> và <em>were</em>",
    "Lỗi một: dùng nhầm động từ tu bi ở quá khứ. Ví dụ câu sai như sau: <en>She were happy.</en> Phải sửa thành <en>She was happy</en>.",
    'She <span class="bad">were</span> happy.', 'She <span class="good">was</span> happy.')
err(2, "Quên chia <em>V2/ed</em> ở câu (+)",
    "Lỗi hai: quên chuyển động từ sang dạng vê hai hoặc vê e đê trong câu khẳng định. "
    "Ví dụ câu sai như sau: <en>I go to school yesterday.</en> Phải sửa thành <en>I went to school yesterday</en>.",
    'I <span class="bad">go</span> to school <span class="ys">yesterday</span>.', 'I <span class="good">went</span> to school yesterday.',
    hint_html='<div class="abs rv" data-at="câu sai" data-off="0.8" style="left:16rem;top:75rem;font:400 4.4rem/1 \'Patrick Hand\';color:#FFB4A3">yesterday → phải chia quá khứ!</div>')
err(3, "Sau <em>did / didn't</em> vẫn chia quá khứ",
    "Lỗi ba: trong câu phủ định vẫn chia động từ ở dạng quá khứ. "
    "Ví dụ câu sai như sau: <en>She didn't went to school.</en> Phải sửa thành <en>She didn't go to school</en>.",
    "She didn't <span class=\"bad\">went</span> to school.", "She didn't <span class=\"good\">go</span> to school.")
err(4, "Sai cấu trúc câu hỏi",
    "Lỗi bốn: dùng sai cấu trúc câu hỏi. Ví dụ câu sai như sau: <en>Did you watched TV?</en> Động từ vẫn còn đuôi e đê là sai. Phải sửa thành <en>Did you watch TV?</en>",
    'Did you <span class="bad">watched</span> TV?', 'Did you <span class="good">watch</span> TV?')

# 19 ── did rule recap
scene("s19-rule", "test",
      "Các em nhớ nhé, trong câu phủ định và câu hỏi, động từ phía sau phải trở về dạng nguyên mẫu, như <en>I didn't go. Did you go?</en> "
      "Đây là lỗi rất nhiều bạn dễ mắc phải khi làm bài tập đấy!",
      f"""
{strip(5)}{head(5, 'LỖI SAI', 'Nhớ kĩ')}
<div class="rule pop" data-at="@0.2">
  <div class="k">Sau</div>
  <div class="r1"><span class="chipw">Did</span> / <span class="chipw">Didn't</span></div>
  <div class="ar"><svg viewBox="0 0 40 60" width="4rem" height="6rem"><path d="M20 4 V46 M8 34 L20 52 L32 34" stroke="#FFD84D" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  <div class="r2"><span class="tk v0">V nguyên mẫu</span></div>
  <div class="stamp big stampin" data-at="nguyên mẫu" style="right:3rem;top:-3rem">NHỚ KĨ!</div>
</div>
<div class="ex2 rv" data-at="rất nhiều bạn" style="top:77.5rem">didn't <s>went</s> → didn't <b>go</b></div>
{mai('test')}
""",
      sfx=[{"type": "impact", "at": "nguyên mẫu", "volume": 0.4}, {"type": "ding", "at": "rất nhiều bạn", "volume": 0.3}],
      css="""
.rule { position: absolute; left: 15rem; top: 37rem; width: 78rem; height: 37rem; border: .6rem solid var(--yellow); border-radius: 2rem; background: rgba(12,55,48,.5); text-align: center; }
.rule .k { margin-top: 3rem; font: 400 5rem/1 'Patrick Hand'; color: var(--mint); }
.rule .r1 { margin-top: 1.6rem; font: 900 7rem/1 'Be Vietnam Pro'; } .rule .r1 .chipw { padding: .6rem 2rem; }
.rule .ar { height: 6rem; margin: 1.6rem 0 1.4rem; display: flex; justify-content: center; }
.rule .r2 { font: 900 5.6rem/1 'Be Vietnam Pro'; } .rule .r2 .tk { display: inline-block; padding: 1.2rem 2.6rem; }
.rule .r1 .chipw { display: inline-block; }
.ex2 { position: absolute; left: 15rem; font: 400 6rem/1 'Patrick Hand'; white-space: nowrap; }
.ex2 s { color: #FFB4A3; text-decoration-color: var(--stamp); text-decoration-thickness: .5rem; } .ex2 b { font-weight: 400; color: var(--yellow); }
""")

# 20 ── recap
scene("s20-recap", "grad",
      "Cuối cùng, hãy ghi nhớ thật chắc cách dùng, công thức, cách chia động từ và những lỗi sai thường gặp để vận dụng tốt thì quá khứ đơn vào bài tập nhé!",
      f"""
{strip(0, all_done=True)}
<div class="head"><span class="n">✓</span><b>TỔNG KẾT</b><i>· quá khứ đơn</i></div>
<div class="ck rv" data-at="cách dùng" style="top:38rem"><span class="bx vars" data-at="cách dùng" data-off="0.3"></span>Cách dùng <small>(2 trường hợp)</small></div>
<div class="ck rv" data-at="công thức" style="top:49rem"><span class="bx vars" data-at="công thức" data-off="0.3"></span>Công thức <small>(+ – ?)</small></div>
<div class="ck rv" data-at="cách chia" style="top:60rem"><span class="bx vars" data-at="cách chia" data-off="0.3"></span>Chia động từ <small>(V2/ed)</small></div>
<div class="ck rv" data-at="lỗi sai" style="top:71rem"><span class="bx vars" data-at="lỗi sai" data-off="0.3"></span>Lỗi sai thường gặp</div>
{mai('grad')}
""",
      sfx=[{"type": "tick", "at": "cách dùng", "volume": 0.4}, {"type": "tick", "at": "công thức", "volume": 0.4},
           {"type": "tick", "at": "cách chia", "volume": 0.4}, {"type": "tick", "at": "lỗi sai", "volume": 0.4}, {"type": "ding", "at": "vận dụng", "volume": 0.35}],
      css="""
.ck { position: absolute; left: 15rem; display: flex; align-items: center; gap: 2.4rem; font: 800 5rem/1 'Be Vietnam Pro'; white-space: nowrap; }
.ck small { font: 400 4.2rem/1 'Patrick Hand'; color: var(--mint); }
.ck .bx { width: 7rem; height: 7rem; border-radius: 1.2rem; border: .5rem solid var(--paper); position: relative; flex: none; }
.ck .bx::after { content: '✓'; position: absolute; inset: 0; display: grid; place-items: center; font: 900 5.4rem/1 'Be Vietnam Pro'; color: var(--ink);
  background: var(--ok); border-radius: .7rem; animation: pop .4s cubic-bezier(.34,1.56,.64,1) var(--t) both; }
""")

# 21 ── CTA
scene("s21-cta", "grad",
      "Đừng quên lưu video và <en>follow</en> Mai Tiếng Anh để cùng chị Mai chinh phục kiến thức ngữ pháp từ cơ bản đến nâng cao!",
      f"""
<div class="abs" style="left:39rem;top:18rem;width:16rem;height:11rem">{CROWN}</div>
<div class="abs" style="left:15rem;right:15rem;top:31rem;text-align:center;font:900 3.4rem/1 'Be Vietnam Pro';letter-spacing:.32em">EMPIRE TEAM</div>
<div class="cta pop" data-at="lưu video" style="top:39rem"><span class="ic">🔖</span>LƯU VIDEO</div>
<div class="cta pop" data-at="follow" style="top:53rem;background:var(--stamp);color:var(--paper)"><span class="ic">＋</span>FOLLOW Mai Tiếng Anh</div>
<div class="abs rv" data-at="chinh phục" style="left:15rem;right:15rem;top:68rem;text-align:center;font:400 6rem/1 'Patrick Hand';color:var(--yellow)">Cơ bản → Nâng cao</div>
{mai('grad')}
""",
      sfx=[{"type": "pop", "at": "lưu video", "volume": 0.45}, {"type": "pop", "at": "follow", "volume": 0.45}, {"type": "ding", "at": "nâng cao", "volume": 0.35}],
      css="""
.cta { position: absolute; left: 17rem; width: 74rem; height: 11rem; border-radius: 6rem; background: var(--yellow); color: var(--ink);
  display: flex; align-items: center; justify-content: center; gap: 1.6rem; font: 900 4.4rem/1 'Be Vietnam Pro'; box-shadow: 0 1.6rem 3rem rgba(0,0,0,.35); }
.cta .ic { font-size: 5rem; }
""")


# --------------------------------------------------------------------------------------------- write
def norm(s: str) -> str:
    s = s.replace("đ", "d").replace("Đ", "D")
    s = "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")
    return re.sub(r"[^a-z0-9]", "", s.lower())


def tokens(narr: str) -> list[str]:
    clean = re.sub(r"</?en>", "", narr)
    return [t for t in (norm(x) for x in clean.split()) if t]


def count(toks, phrase):
    p = [t for t in (norm(x) for x in phrase.split()) if t]
    return sum(1 for i in range(len(toks) - len(p) + 1) if toks[i:i + len(p)] == p)


def check(sc) -> list[str]:
    toks = tokens(sc["narration"])
    errs = []
    html = sc["body"]
    for m in re.finditer(r'data-at2?="([^"@][^"]*)"(?:[^>]*?data-nth="(\d+)")?', html):
        ph, nth = m.group(1), int(m.group(2) or 0)
        if count(toks, ph) <= nth:
            errs.append(f"{sc['id']}: data-at '{ph}' not in narration")
    for m in re.finditer(r"""KIT\.at\((?:"([^"]+)"|'([^']+)')""", sc["js"]):
        ph = m.group(1) or m.group(2)
        if count(toks, ph) == 0:
            errs.append(f"{sc['id']}: js at '{ph}' not in narration")
    for c in sc["sfx"]:
        if "at" in c and count(toks, c["at"]) == 0:
            errs.append(f"{sc['id']}: sfx at '{c['at']}' not in narration")
    return errs


def page(sc, xmas: bool = False) -> str:
    body = xmasify(sc, sc['body']) if xmas else sc['body']
    extra = XMAS_CSS if xmas else ''
    return f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<style>{KIT_CSS}
{sc['css']}
{extra}</style>
</head>
<body>
{body}
<script>
{KIT_JS}
const _m = document.getElementById('mai'); if (_m) _m.src = (VG.image && VG.image.url) || '';
document.querySelectorAll('.photo svg *').forEach((e) => e.setAttribute('data-vg-bg', '1'));
KIT.apply();
{sc['js']}
</script>
</body>
</html>
"""


# --------------------------------------------------------------------------------------------- Christmas variant
# `make_scenes.py --xmas` writes projects/mai-qkd-xmas: same scenes, voice and layout, plus light decoration that sits
# behind the content or outside the safe zone (snow, light garland, snow caps, candy-cane tape, Santa hats, pine corners).
import random as _rnd

XMAS_CSS = r"""
.xm-snow { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
.xm-snow i { position: absolute; top: -3rem; border-radius: 50%; background: #fff; opacity: var(--o);
  animation: xmFall var(--d) linear var(--dl) infinite; }
@keyframes xmFall { from { transform: translate(0, 0); } to { transform: translate(var(--dx), 200rem); } }
.xm-garland { position: absolute; left: 0; top: 0; width: 108rem; height: 13rem; pointer-events: none; }
.xm-garland .b { animation: xmTw 1.6s ease-in-out var(--tw) infinite alternate; }
@keyframes xmTw { from { opacity: 1; } to { opacity: .35; } }
.xm-pine { position: absolute; bottom: 0; width: 34rem; height: 30rem; pointer-events: none; }
.slot { position: relative; }
.slot::before { content: ''; position: absolute; left: -.5rem; right: -.5rem; top: -1.3rem; height: 2.2rem; background: #FFFFFF;
  border-radius: 1.2rem 1.2rem .8rem .8rem; box-shadow: 0 .3rem .4rem rgba(0,0,0,.12); }
.slot::after { content: ''; position: absolute; left: 20%; top: .6rem; width: 1.2rem; height: 1.4rem; background: #FFFFFF; border-radius: 0 0 .7rem .7rem; }
.tape { background: repeating-linear-gradient(45deg, #FFFFFF 0 1.1rem, #E5533D 1.1rem 2.2rem) !important; opacity: .92; }
.maiw { position: absolute; filter: drop-shadow(0 2rem 2.4rem rgba(0,0,0,.4)); animation: slideIn .8s cubic-bezier(.22,1,.36,1) .3s both; }
.maiw img { display: block; width: 100%; }
.maiw .hat { position: absolute; transform: rotate(-14deg); transform-origin: 50% 90%; }
"""

HAT = """<svg viewBox="0 0 100 90" width="100%" height="100%" style="overflow:visible"><path d="M8 70 C 20 30, 55 2, 88 18 C 70 30, 70 52, 92 70 Z" fill="#E5533D"/>
<path d="M30 40 C 45 22, 62 16, 80 20" stroke="#B83A28" stroke-width="3" fill="none" opacity=".6"/>
<rect x="0" y="64" width="100" height="22" rx="11" fill="#FFFFFF"/><circle cx="90" cy="16" r="11" fill="#FFFFFF"/></svg>"""

CROWN_HAT = """<g transform="translate(66 -46) rotate(14)"><path d="M0 52 C 8 24, 30 4, 52 14 C 40 24, 40 38, 56 52 Z" fill="#E5533D" stroke="#0C3730" stroke-width="4"/>
<rect x="-6" y="46" width="66" height="14" rx="7" fill="#FFFFFF" stroke="#0C3730" stroke-width="4"/><circle cx="54" cy="12" r="8" fill="#FFFFFF" stroke="#0C3730" stroke-width="4"/></g>"""

# head centre / width as fractions of the image width (measured from the alpha mask); grad pose already wears a cap
HEAD = {"books": (0.448, 0.385), "desk": (0.534, 0.19), "chibi": (0.517, 0.184), "test": (0.513, 0.32)}


def _snow(seed: int = 7, n: int = 26) -> str:
    r = _rnd.Random(seed)
    out = []
    for _ in range(n):
        size = r.uniform(.5, 1.1); d = r.uniform(24, 36)
        out.append(f'<i style="left:{r.uniform(0, 106):.1f}rem;width:{size:.2f}rem;height:{size:.2f}rem;--o:{r.uniform(.18, .38):.2f};'
                   f'--d:{d:.1f}s;--dl:-{r.uniform(0, d):.2f}s;--dx:{r.uniform(-4, 4):.1f}rem"></i>')
    return '<div class="xm-snow">' + "".join(out) + "</div>"


def _garland() -> str:
    pts, bulbs = [], []
    cols = ["#E5533D", "#FFD84D", "#BFE8CF", "#FFFFFF", "#7FD3FF"]
    arcs = [(0, 30, 270, 34, 135, 95), (270, 34, 540, 30, 405, 92), (540, 30, 810, 34, 675, 95), (810, 34, 1080, 30, 945, 92)]
    path = "M0 30 " + " ".join(f"Q{cx} {cy} {x1} {y1}" for (_, _, x1, y1, cx, cy) in arcs)
    k = 0
    for (x0, y0, x1, y1, cx, cy) in arcs:
        for i in range(1, 7):
            t = i / 7
            x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
            y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1
            c = cols[k % len(cols)]
            bulbs.append(f'<g transform="translate({x:.0f} {y:.0f})"><rect x="-4" y="-2" width="8" height="7" rx="2" fill="#2D3B35"/>'
                         f'<ellipse class="b" style="--tw:-{(k * 0.37) % 1.6:.2f}s" cx="0" cy="15" rx="8" ry="12" fill="{c}"/></g>')
            k += 1
    return (f'<svg class="xm-garland" viewBox="0 0 1080 130"><path d="{path}" stroke="#2D3B35" stroke-width="4" fill="none"/>'
            + "".join(bulbs) + "</svg>")


def _pine(side: str) -> str:
    r = _rnd.Random(3 if side == "l" else 5)
    flip = "" if side == "l" else ' transform="translate(340 0) scale(-1 1)"'
    lines = []
    # two branches from the corner
    for (x0, y0, x1, y1) in [(0, 300, 300, 170), (0, 250, 200, 60)]:
        lines.append(f'<path d="M{x0} {y0} L{x1} {y1}" stroke="#5B3A22" stroke-width="7" stroke-linecap="round"/>')
        for i in range(1, 22):
            t = i / 22
            x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            for s in (-1, 1):
                L = 34 * (1 - t * .5)
                ang = r.uniform(.5, .9)
                dx = L * (0.6 if s > 0 else -0.2); dy = -s * L * ang
                c = r.choice(["#1E6B45", "#2A8A57", "#17553A"])
                lines.append(f'<path d="M{x:.0f} {y:.0f} l{dx:.0f} {dy:.0f}" stroke="{c}" stroke-width="5" stroke-linecap="round"/>')
    for (x, y, c) in [(150, 215, "#E5533D"), (95, 150, "#FFD84D"), (230, 190, "#E5533D")]:
        lines.append(f'<line x1="{x}" y1="{y - 22}" x2="{x}" y2="{y - 10}" stroke="#C9A227" stroke-width="3"/>'
                     f'<circle cx="{x}" cy="{y}" r="15" fill="{c}"/><circle cx="{x - 5}" cy="{y - 5}" r="4" fill="#FFFFFF" opacity=".7"/>')
    pos = "left:0" if side == "l" else "right:0"
    return (f'<svg class="xm-pine" style="{pos}" viewBox="0 0 340 300"><g{flip}>' + "".join(lines) + "</g></svg>")


XMAS_HTML = _snow() + _garland() + _pine("l") + _pine("r")


def xmasify(sc: dict, html_body: str) -> str:
    body = html_body.replace(CROWN, CROWN.replace("<svg ", '<svg style="overflow:visible" ').replace("</svg>", CROWN_HAT + "</svg>"))
    m = re.search(r'<img class="mai" id="mai" style="left:([\d.]+)rem;top:([\d.]+)rem;width:([\d.]+)rem" alt="">', body)
    if m and sc["pose"] in HEAD:
        x, y, w = (float(v) for v in m.groups())
        cx, hw = HEAD[sc["pose"]]
        hat_w = hw * w * 1.25
        hat_l = cx * w - hat_w / 2
        hat_t = hat_w * 0.18 - hat_w * 0.9 * 0.8
        wrap = (f'<div class="maiw" style="left:{x}rem;top:{y}rem;width:{w}rem"><img id="mai" alt="">'
                f'<div class="hat" style="left:{hat_l:.2f}rem;top:{hat_t:.2f}rem;width:{hat_w:.2f}rem;height:{hat_w * .9:.2f}rem">{HAT}</div></div>')
        body = body.replace(m.group(0), wrap)
    if sc["id"] == "s19-rule":  # keep the Santa hat clear of the example line
        body = body.replace('data-at="rất nhiều bạn" style="top:77.5rem"', 'data-at="rất nhiều bạn" style="top:75.4rem;font-size:5.4rem"')
        body = body.replace('<div class="maiw" style="left:50.6rem;top:87rem;', '<div class="maiw" style="left:50.6rem;top:89rem;')
    return XMAS_HTML + body


def main(xmas: bool = False):
    problems = [e for sc in S for e in check(sc)]
    if problems:
        raise SystemExit("\n".join(problems))
    out = ROOT.parent / "mai-qkd-xmas" if xmas else ROOT
    (out / "custom").mkdir(parents=True, exist_ok=True)
    if xmas:
        import shutil
        shutil.copytree(ROOT / "media", out / "media", dirs_exist_ok=True)
    for sc in S:
        (out / "custom" / f"{sc['id']}.html").write_text(page(sc, xmas), encoding="utf-8")
    project = {
        "title": "Hệ thống toàn bộ kiến thức thì quá khứ đơn" + (" (Giáng sinh)" if xmas else ""),
        "slug": "mai-qkd-xmas" if xmas else "mai-qkd-full",
        "template": "creative",
        "aspect": "9:16",
        "fps": 30,
        "voice": {"provider": "studio", "name": "ngoc-huyen-2-0", "model": "voxcpm2", "style": "tiktok-viral", "rate": "+15%"},
        "music": {"file": "calm-synth.mp3", "volume": 0.12},
        "sfx": "rich",
        "brand": {"name": "Mai Tiếng Anh", "handle": "@mai.ting.anh"},
        "scenes": [
            {"id": sc["id"], "kind": "custom", "narration": sc["narration"], "image": f"media/{POSE_FILE[sc['pose']]}", "sfx_cues": sc["sfx"]}
            for sc in S
        ],
    }
    # recorded 48 kHz library sounds (assets/sfx) instead of the synthesized defaults
    lib = {"beep": "error-buzzer-clean", "shutter": "camera-shutter", "paper": "page-turn-crisp", "impact": "wood-hit-medium",
           "ding": "confirm-bright", "key": "click-mechanical", "tick": "tick-single", "swish": "swipe-organic", "pop": "pop-hand",
           "click": "click-mouse-1"}
    for s in project["scenes"]:
        for c in s["sfx_cues"]:
            c["type"] = lib.get(c["type"], c["type"])
    (out / "project.json").write_text(json.dumps(project, ensure_ascii=False, indent=2), encoding="utf-8")
    words = sum(len(tokens(sc["narration"])) for sc in S)
    print(f"{len(S)} scenes, {words} spoken words -> {out / 'project.json'}")


SRT_MAP = [
    (r"vê hai hoặc vê e đê", "V2/V-ed"), (r"vê e đê", "V-ed"), (r"vê hai", "V2"), (r"e đê", "ED"), (r"tu bi", "to be"),
    (r"nineteen ninety-four", "1994"), (r"two thousand four", "2004"),
    (r"did not, or didn't", "did not / didn't"), (r"was not or were not", "was not / were not"),
    (r"was or were", "was / were"), (r"was and were", "was / were"), (r"did or didn't", "did / didn't"),
]


def fix_srt(path: Path) -> None:
    """Rewrite the sidecar .srt with the written forms the burned-in subtitles show (phrases may span two cues)."""
    blocks = path.read_text(encoding="utf-8").strip().split("\n\n")
    parts = [b.split("\n", 2) for b in blocks]
    texts = [pp[2] if len(pp) > 2 else "" for pp in parts]
    sep = "\u2063"
    joined = sep.join(texts)
    for pat, rep in SRT_MAP:
        rx = r"(?<![\w])" + "[ \u2063]+".join(re.escape(w) for w in pat.split(" ")) + r"(?![\w])"
        joined = re.sub(rx, lambda m: rep + sep * m.group(0).count(sep), joined, flags=re.IGNORECASE)
    new = joined.split(sep)
    for i in range(1, len(new)):  # punctuation left at the start of a cue belongs to the previous one
        lead = re.match(r"^\s*([.,:;!?]+)", new[i])
        if lead:
            new[i - 1] = new[i - 1].rstrip() + lead.group(1)
            new[i] = new[i][lead.end():]
    def secs(ts):
        h, m, rest = ts.split(":"); sec, ms = rest.split(",")
        return int(h) * 3600 + int(m) * 60 + int(sec) + int(ms) / 1000
    cues = []
    for pp, t in zip(parts, new):
        t = " ".join(t.split())
        if not t:
            continue
        a0, a1 = [x.strip() for x in pp[1].split("-->")]
        cues.append([a0, a1, t])
    i = 0
    while i < len(cues):
        c = cues[i]
        if len(c[2].split()) <= 2:
            prev = cues[i - 1] if i > 0 else None
            nxt = cues[i + 1] if i + 1 < len(cues) else None
            if prev and secs(c[0]) - secs(prev[1]) < 0.8 and len(prev[2]) + len(c[2]) <= 48:
                prev[1] = c[1]; prev[2] += " " + c[2]; cues.pop(i); continue
            if nxt and secs(nxt[0]) - secs(c[1]) < 0.8 and len(nxt[2]) + len(c[2]) <= 48:
                nxt[0] = c[0]; nxt[2] = c[2] + " " + nxt[2]; cues.pop(i); continue
        i += 1
    out = [f"{k}\n{a0} --> {a1}\n{t}" for k, (a0, a1, t) in enumerate(cues, 1)]
    path.write_text("\n\n".join(out) + "\n", encoding="utf-8")



SUB_PAIRS = set(["bài tập", "bất quy", "bốn lỗi", "chia động", "chinh phục", "chị mai", "chủ ngữ", "chủ điểm", "cách đây", "câu hỏi", "còn lại", "công thức", "cơ bản", "cấu trúc", "cụm từ", "da nang", "did you", "dạng quá", "dấu hiệu", "follow mai", "ghi nhớ", "hiện tại", "hành động", "hôm qua", "hệ thống", "i didn't", "khẳng định", "kiến thức", "kết thúc", "last month", "last night", "last summer", "last week", "last year", "liên quan", "liên tiếp", "lưu video", "lỗi sai", "mai tiếng", "mắc phải", "mốc năm", "nghi vấn", "nguyên mẫu", "ngữ pháp", "nhầm lẫn", "nhận biết", "nâng cao", "năm ngoái", "nắm chắc", "phân biệt", "phía sau", "phủ định", "quan trọng", "quy tắc", "quá khứ", "she didn't", "sử dụng", "tháng trước", "thường gặp", "thật chắc", "thời điểm", "thức dậy", "tiếng anh", "to be", "toàn bộ", "tránh bốn", "trường hợp", "trọng tâm", "trở về", "trợ động", "tuần trước", "ví dụ", "vận dụng", "xảy ra", "đi học", "đuôi ed", "đánh răng", "đầu câu", "đặc biệt", "động từ", "đứng đầu"])
SUBMAP_PY = [(["ve", "hai", "hoac", "ve", "e", "de"], "V2/V-ed"), (["ve", "e", "de"], "V-ed"), (["ve", "hai"], "V2"), (["e", "de"], "ED"),
             (["tu", "bi"], "to be"), (["nineteen", "ninetyfour"], "1994"), (["two", "thousand", "four"], "2004")]


def _ascii(t: str) -> str:
    t = t.replace("đ", "d").replace("Đ", "D")
    t = "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", t.lower())


def segment_words(ws: list[dict]) -> list[list[dict]]:
    """Same rules as the in-page `resegment()`: one cue per sentence when it fits, otherwise split at commas,
    never inside a listed compound or an English run, no 1-2 word cues."""
    low = lambda t: re.sub(r'[.,!?:;"“”()…]', "", t.lower())
    is_en = lambda t: re.fullmatch(r"[A-Za-z'’/-]+[.,!?:;]*", t) is not None
    def ln(a, b): return sum(len(ws[k]["text"]) + 1 for k in range(a, b)) - 1
    def pen(j):
        a, b = ws[j - 1]["text"], ws[j]["text"]
        if re.search(r"[,:;]$", a): return 0
        if f"{low(a)} {low(b)}" in SUB_PAIRS: return 40
        if is_en(a) and is_en(b): return 8
        return 3
    MAX, IDEAL = 44, 30
    sents, s0 = [], 0
    for i, w in enumerate(ws):
        if re.search(r"[.!?]$", w["text"]): sents.append((s0, i + 1)); s0 = i + 1
    if s0 < len(ws): sents.append((s0, len(ws)))
    segs = []
    for a, b in sents:
        if ln(a, b) <= MAX: segs.append([a, b]); continue
        n = b - a; best = [float("inf")] * (n + 1); prev = [-1] * (n + 1); best[0] = 0
        for j in range(1, n + 1):
            for i in range(j):
                L = ln(a + i, a + j)
                if L > MAX and j - i > 1: continue
                c = best[i] + (L - IDEAL) ** 2 / 60 + (12 if j - i <= 2 else 0) + (pen(a + j) if a + j < b else 0)
                if c < best[j]: best[j] = c; prev[j] = i
        cut, j = [], n
        while j > 0: cut.insert(0, [a + prev[j], a + j]); j = prev[j]
        segs += cut
    k = 0
    while k < len(segs):
        a, b = segs[k]
        if b - a <= 2:
            if k > 0 and ln(segs[k - 1][0], b) <= MAX + 4: segs[k - 1][1] = b; segs.pop(k); continue
            if k + 1 < len(segs) and ln(a, segs[k + 1][1]) <= MAX + 4: segs[k + 1][0] = a; segs.pop(k); continue
        k += 1
    return [ws[a:b] for a, b in segs]


def build_srt(slug: str) -> Path:
    """Write output/<slug>.srt from the composed scenes' word timings, with the same text fixes and cue splits as the video."""
    repo = ROOT.parents[1]
    build = json.loads((repo / "work" / slug / "build.json").read_text(encoding="utf-8"))
    cues = []
    for sc in build["scenes"]:
        html = (repo / "work" / slug / "scenes" / f"{sc['id']}.html").read_text(encoding="utf-8")
        i = html.index('"words":'); words, _ = json.JSONDecoder().raw_decode(html[i + 8:])
        ws = [dict(w) for w in words]
        k = 0
        while k < len(ws):  # written forms for phonetic spellings
            for pat, rep in SUBMAP_PY:
                if [_ascii(w["text"]) for w in ws[k:k + len(pat)]] == pat:
                    punct = re.search(r"[.,:;!?]*$", ws[k + len(pat) - 1]["text"]).group(0)
                    ws[k] = {"text": rep + punct, "t0": ws[k]["t0"], "t1": ws[k + len(pat) - 1]["t1"]}
                    del ws[k + 1:k + len(pat)]
                    break
            k += 1
        segs = segment_words(ws)
        for n, seg in enumerate(segs):
            t0 = sc["start"] + seg[0]["t0"]; t1 = sc["start"] + seg[-1]["t1"]
            nxt = sc["start"] + segs[n + 1][0]["t0"] if n + 1 < len(segs) else sc["start"] + sc["duration"]
            cues.append((t0, min(nxt, t1 + 0.35), " ".join(w["text"] for w in seg)))
    fmt = lambda t: f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"
    out = repo / "output" / f"{slug}.srt"
    out.write_text("\n\n".join(f"{k}\n{fmt(a)} --> {fmt(b)}\n{t}" for k, (a, b, t) in enumerate(cues, 1)) + "\n", encoding="utf-8")
    return out

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 2 and sys.argv[1] == "--srt":
        print(build_srt(sys.argv[2]))
    elif len(sys.argv) > 2 and sys.argv[1] == "--fix-srt":
        fix_srt(Path(sys.argv[2]))
    else:
        main(xmas="--xmas" in sys.argv)
