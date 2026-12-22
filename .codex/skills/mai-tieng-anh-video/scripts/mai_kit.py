"""Mai Tiếng Anh video kit: shared look, components, checks and subtitle tools for the series.

Copy this file next to `projects/<slug>/make_scenes.py`, then in make_scenes.py:

    from mai_kit import *          # scene, strip, head, bighead, mai, pola, W, SVG, CROWN, err-card CSS, cli ...
    scene("s01-hook", "books", "Hệ thống toàn bộ kiến thức thì ...", f\"\"\"...html...\"\"\", sfx=[...])
    ...
    if __name__ == "__main__":
        cli(Path(__file__).resolve().parent, slug="mai-xxx", title="...")

Layout (1080x1920, 1rem = 10px). TikTok safe zone: x 120-960, y 160-1440; x > 780 is blocked from y 840 down.
  top area     x 15-93 rem, y 16-84 rem   (progress strip at y 17, headers at y 27-28)
  bottom area  x 15-75 rem, y 86-131 rem  (Mai sits at x 45-75, notes/polaroids at x 15-50)
  subtitles    x 14-76 rem, bottom edge at y 143 rem (set by --vg-sub-bottom: 49rem)
Colours: #216151 (top) -> #124036 -> #0C3730 (bottom); paper #F6F1E3, yellow #FFD84D, stamp red #E5533D, mint #BFE8CF.
"""
from __future__ import annotations

import json
import random as _rnd
import re
import shutil
import sys
import unicodedata
from pathlib import Path

__all__ = ["scene", "strip", "head", "bighead", "mai", "pola", "W", "SVG", "CROWN", "POSES", "S", "ERR_CSS", "cli",
           "write_project", "build_srt", "fix_srt", "check"]

# --------------------------------------------------------------------------------------------- shared look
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

# SAI -> ĐÚNG flip card used by the "lỗi sai" scenes (see the err() helper in the example). Add it to a scene's css.
ERR_CSS = """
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
"""

# --------------------------------------------------------------------------------------------- subtitle maps
# Spoken form (exactly as written in the narration for the voice) -> written form shown in subtitles and the .srt.
# A phrase may span two subtitle cues; it is merged into the first. Longer phrases are matched first.
SUBS_BASE: list[tuple[str, str]] = [
    ("vê hai hoặc vê e đê", "V2/V-ed"), ("vê e đê", "V-ed"), ("vê hai", "V2"), ("e đê", "ED"), ("tu bi", "to be"),
    ("did not, or didn't", "did not / didn't"), ("did or didn't", "did / didn't"),
    ("was not or were not", "was not / were not"), ("was or were", "was / were"), ("was and were", "was / were"),
]

# Word pairs a subtitle line must never split (lower case, punctuation stripped). Add the video's own compounds.
PAIRS_BASE: set[str] = {
    "bài tập", "bất quy", "bốn lỗi", "chia động", "chinh phục", "chị mai", "chủ ngữ", "chủ điểm", "cách đây", "câu hỏi",
    "còn lại", "công thức", "cơ bản", "cấu trúc", "cụm từ", "did you", "dạng quá", "dấu hiệu", "follow mai", "ghi nhớ",
    "hiện tại", "hành động", "hôm qua", "hệ thống", "i didn't", "khẳng định", "kiến thức", "kết thúc", "last month",
    "last night", "last week", "last year", "liên quan", "liên tiếp", "lưu video", "lỗi sai", "mai tiếng", "mắc phải",
    "mốc năm", "nghi vấn", "nguyên mẫu", "ngữ pháp", "nhầm lẫn", "nhận biết", "nâng cao", "năm ngoái", "nắm chắc",
    "phân biệt", "phía sau", "phủ định", "quan trọng", "quy tắc", "quá khứ", "she didn't", "sử dụng", "tháng trước",
    "thường gặp", "thật chắc", "thời điểm", "tiếng anh", "to be", "toàn bộ", "trường hợp", "trọng tâm", "trở về",
    "trợ động", "tuần trước", "ví dụ", "vận dụng", "xảy ra", "đuôi ed", "đầu câu", "đặc biệt", "động từ", "đứng đầu",
    "hoàn thành", "tiếp diễn", "tương lai", "thời gian", "khoảng thời", "mốc thời", "tổng ôn", "tất tần", "tần tật",
    "đã từng", "bao giờ", "gần đây", "đến nay", "bài kiểm", "kiểm tra", "ngữ cảnh", "chính xác", "các em", "nhiều bạn",
}


def _ascii(t: str) -> str:
    t = t.replace("đ", "d").replace("Đ", "D")
    t = "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", t.lower())


def _sub_tokens(subs):
    """[(spoken, written)] -> [([ascii tokens], written)], longest first."""
    out = [([t for t in (_ascii(w) for w in sp.split()) if t], wr) for sp, wr in subs]
    return sorted(out, key=lambda p: -len(p[0]))


def kit_js(subs, pairs) -> str:
    submap = json.dumps([[p, r] for p, r in _sub_tokens(subs)], ensure_ascii=False)
    pairset = json.dumps(sorted(pairs), ensure_ascii=False)
    return r"""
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
  const SUBMAP = """ + submap + r""";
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
const KIT_PAIRS = new Set(""" + pairset + r""");
(function resegment() {
  const PAIRS = KIT_PAIRS;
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
/* Inside one cue the browser wraps the second line wherever it fits. Glue word pairs, written forms ("to be") and
   short English sentences with no-break spaces so the wrap cannot split them. The runtime builds every cue once,
   so this runs on the first frame that has the subtitle layer. */
(function glueSubs() {
  const MAX_EN = 22;
  const low = (t) => t.toLowerCase().replace(/[.,!?:;"“”()…]/g, '');
  const isEn = (t) => /^[A-Za-z'’\/-]+[.,!?:;]*$/.test(t);
  function glue() {
    const box = document.getElementById('vg-subs');
    if (!box || box.dataset.glued) return;
    box.dataset.glued = '1';
    box.querySelectorAll('.vg-cue').forEach((cue) => {
      const ws = Array.from(cue.querySelectorAll('.vg-w'));
      ws.forEach((s) => { if (s.textContent.includes(' ')) s.textContent = s.textContent.replace(/ /g, ' '); });
      const tx = ws.map((s) => s.textContent);
      const keep = new Set();
      for (let i = 0; i < ws.length;) {
        if (!isEn(tx[i])) { i++; continue; }
        let j = i;
        while (j + 1 < ws.length && isEn(tx[j + 1]) && !/[.!?]$/.test(tx[j])) j++;
        if (j > i && tx.slice(i, j + 1).join(' ').length <= MAX_EN) for (let k = i; k < j; k++) keep.add(k);
        i = j + 1;
      }
      for (let k = 0; k + 1 < ws.length; k++) {
        const a = tx[k], b = tx[k + 1];
        const pair = !/[,.!?:;]$/.test(a) && KIT_PAIRS.has(low(a.split(' ').pop()) + ' ' + low(b.split(' ')[0]));
        const sep = ws[k].nextSibling;
        if ((pair || keep.has(k)) && sep && sep.nodeType === 3) sep.nodeValue = ' ';
      }
    });
  }
  VG.addSeek(glue);
})();
"""


# --------------------------------------------------------------------------------------------- brand + props
CROWN = """<svg viewBox="0 0 160 110" width="100%" height="100%"><path d="M14 92 L8 26 L50 60 L80 12 L110 60 L152 26 L146 92 Z" fill="#FFD84D" stroke="#0C3730" stroke-width="6" stroke-linejoin="round"/>
<rect x="14" y="88" width="132" height="14" rx="4" fill="#FFD84D" stroke="#0C3730" stroke-width="6"/>
<circle cx="8" cy="22" r="9" fill="#FFD84D" stroke="#0C3730" stroke-width="5"/><circle cx="80" cy="10" r="9" fill="#FFD84D" stroke="#0C3730" stroke-width="5"/><circle cx="152" cy="22" r="9" fill="#FFD84D" stroke="#0C3730" stroke-width="5"/></svg>"""

# Flat illustrations for polaroids / mini cards, drawn in the series palette. Add your own topic props the same way:
# a viewBox, flat fills only, colours from the palette.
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

# Mai poses: image file (copy from the skill's assets/ into projects/<slug>/media/), default position inside the
# bottom-right of the safe zone, and head centre/width as fractions of the image width (for the Christmas hat).
POSES = {
    "books": {"file": "mai-books.png", "pos": "left:57rem;top:87rem;width:18rem", "head": (0.448, 0.385)},
    "desk": {"file": "mai-desk.png", "pos": "left:49rem;top:98rem;width:26rem", "head": (0.534, 0.19)},
    "chibi": {"file": "mai-chibi-desk.png", "pos": "left:45rem;top:101rem;width:30rem", "head": (0.517, 0.184)},
    "test": {"file": "mai-test10.png", "pos": "left:50.6rem;top:87rem;width:24.4rem", "head": (0.513, 0.32)},
    "grad": {"file": "mai-grad.png", "pos": "left:45.5rem;top:87rem;width:29.5rem", "head": None},  # already wears a cap
}


# --------------------------------------------------------------------------------------------- components
def strip(active: int, all_done: bool = False) -> str:
    """Progress strip 01-05 at the top. active=0 before part 1; all_done=True for the recap."""
    out = []
    for i in range(1, 6):
        cls = "done" if all_done or i < active else ("now" if i == active else "todo")
        out.append(f'<div class="slot {cls}">0{i}</div>')
    return '<div class="strip">' + "".join(out) + "</div>"


def head(n: int, title: str, sub: str = "") -> str:
    """Small part header for scenes inside a part: [0n] TITLE · sub."""
    s = f'<i>· {sub}</i>' if sub else ""
    return f'<div class="head"><span class="n">0{n}</span><b>{title}</b>{s}</div>'


def bighead(n: int, title: str, sub: str, sub_at: str | None = None, size: float = 8.4) -> str:
    """Big part opener: huge yellow 0n + TITLE + handwritten subtitle. Use on the first scene of each part."""
    sa = f' class="rv" data-at="{sub_at}"' if sub_at else ' class="rv" data-at="@0.5"'
    return (f'<div class="bighead"><span class="num pop" data-at="@0.05">0{n}</span><span class="ttl">'
            f'<b class="rv" data-at="@0.15" style="font-size:{size}rem">{title}</b><i{sa}>{sub}</i></span></div>')


def mai(pose: str, pos: str | None = None) -> str:
    """Mai cutout. The image itself comes from the scene's `image` (set from the pose); one per scene."""
    style = pos or POSES[pose]["pos"]
    return f'<img class="mai" id="mai" style="{style}" alt="">'


def pola(svg: str, x, y, w, h, cap: str = "", extra: str = "", at: str = "@0.25", rot: float = -4) -> str:
    """Polaroid with tape that drops in at `at`. `extra` usually holds a date stamp."""
    c = f'<div class="cap">{cap}</div>' if cap else ""
    return (f'<div class="pola drop" data-at="{at}" style="left:{x}rem;top:{y}rem;width:{w}rem;transform:rotate({rot}deg)">'
            f'<div class="tape"></div><div class="photo" style="height:{h}rem">{SVG[svg]}</div>{c}{extra}</div>')


def W(text: str, cls: str = "w", attrs: str = "") -> str:
    """One word of an on-screen example sentence."""
    return f'<span class="{cls}" {attrs}>{text}</span>'


# --------------------------------------------------------------------------------------------- scenes
S: list[dict] = []


def scene(id, pose, narration, body, sfx=(), css="", js="", xmas_replace=()):
    """Register a scene. pose: key of POSES. narration: voice text (<en>...</en> for English).
    body: HTML. sfx: [{"type", "t"|"at", "volume"}]. xmas_replace: [(old, new)] applied to the body in the Christmas variant."""
    S.append(dict(id=id, pose=pose, narration=narration, body=body, sfx=list(sfx), css=css, js=js, xmas_replace=list(xmas_replace)))


def norm(s: str) -> str:
    return _ascii(s)


def tokens(narr: str) -> list[str]:
    clean = re.sub(r"</?en>", "", narr)
    return [t for t in (norm(x) for x in clean.split()) if t]


def count(toks, phrase):
    p = [t for t in (norm(x) for x in phrase.split()) if t]
    return sum(1 for i in range(len(toks) - len(p) + 1) if toks[i:i + len(p)] == p)


_FUNCTION = {"did", "didnt", "do", "does", "dont", "doesnt", "was", "were", "wasnt", "werent", "is", "are", "am", "isnt",
             "arent", "has", "have", "had", "hasnt", "havent", "been", "not", "or", "and", "will", "wont", "to", "be"}


def check(sc) -> tuple[list[str], list[str]]:
    """Errors stop the build; warnings point at lines that often go wrong with the voice."""
    toks = tokens(sc["narration"])
    errs, warns = [], []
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
    if sc["pose"] not in POSES:
        errs.append(f"{sc['id']}: unknown pose '{sc['pose']}' (have: {', '.join(POSES)})")
    for span in re.findall(r"<en>(.*?)</en>", sc["narration"]):
        words = [w for w in (norm(x) for x in span.split()) if w]
        if words and all(w in _FUNCTION for w in words):
            warns.append(f"{sc['id']}: <en>{span}</en> is only short function words; the voice often garbles these. "
                         "Prefer a full sentence, or probe it with en_probe.py")
        if re.search(r"\d", span):
            warns.append(f"{sc['id']}: <en>{span}</en> has digits; write numbers/years as English words and add a subs mapping")
    bare = re.sub(r"<en>.*?</en>", "", sc["narration"])
    for sym in re.findall(r"\bV2\b|\bV-?ed\b|\bS\s*\+|\+|\s/\s|→", bare):
        warns.append(f"{sc['id']}: '{sym.strip()}' outside <en> is read literally; write the spoken form (vê hai, chủ ngữ cộng ...)")
    return errs, warns


# --------------------------------------------------------------------------------------------- Christmas variant
# Same scenes, voice and layout, plus light decoration that sits behind the content or outside the safe zone
# (snow, light garland, snow caps on the strip, candy-cane tape, Santa hats, pine corners).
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


def _snow(seed: int = 7, n: int = 26) -> str:
    r = _rnd.Random(seed)
    out = []
    for _ in range(n):
        size = r.uniform(.5, 1.1); d = r.uniform(24, 36)
        out.append(f'<i style="left:{r.uniform(0, 106):.1f}rem;width:{size:.2f}rem;height:{size:.2f}rem;--o:{r.uniform(.18, .38):.2f};'
                   f'--d:{d:.1f}s;--dl:-{r.uniform(0, d):.2f}s;--dx:{r.uniform(-4, 4):.1f}rem"></i>')
    return '<div class="xm-snow">' + "".join(out) + "</div>"


def _garland() -> str:
    bulbs = []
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
    hd = POSES.get(sc["pose"], {}).get("head")
    if m and hd:
        x, y, w = (float(v) for v in m.groups())
        cx, hw = hd
        hat_w = hw * w * 1.25
        hat_l = cx * w - hat_w / 2
        hat_t = hat_w * 0.18 - hat_w * 0.9 * 0.8
        wrap = (f'<div class="maiw" style="left:{x}rem;top:{y}rem;width:{w}rem"><img id="mai" alt="">'
                f'<div class="hat" style="left:{hat_l:.2f}rem;top:{hat_t:.2f}rem;width:{hat_w:.2f}rem;height:{hat_w * .9:.2f}rem">{HAT}</div></div>')
        body = body.replace(m.group(0), wrap)
    for old, new in sc.get("xmas_replace", ()):
        body = body.replace(old, new)
    return XMAS_HTML + body


# --------------------------------------------------------------------------------------------- write
def page(sc, js_kit: str, xmas: bool = False) -> str:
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
{js_kit}
const _m = document.getElementById('mai'); if (_m) _m.src = (VG.image && VG.image.url) || '';
document.querySelectorAll('.photo svg *').forEach((e) => e.setAttribute('data-vg-bg', '1'));
KIT.apply();
{sc['js']}
</script>
</body>
</html>
"""


# Short SFX names used in scenes -> recorded 48 kHz library sounds in assets/sfx.
SFX_LIB = {"beep": "error-buzzer-clean", "shutter": "camera-shutter", "paper": "page-turn-crisp", "impact": "wood-hit-medium",
           "ding": "confirm-bright", "key": "click-mechanical", "tick": "tick-single", "swish": "swipe-organic", "pop": "pop-hand",
           "click": "click-mouse-1"}

VOICE = {"provider": "studio", "name": "ngoc-huyen-2-0", "model": "voxcpm2", "style": "tiktok-viral", "rate": "+15%"}
MUSIC = {"file": "calm-synth.mp3", "volume": 0.12}
BRAND = {"name": "Mai Tiếng Anh", "handle": "@mai.ting.anh"}


def write_project(project_dir: Path, slug: str, title: str, *, xmas: bool = False, xmas_slug: str | None = None,
                  xmas_title_suffix: str = " (Giáng sinh)", brand: dict | None = None, voice: dict | None = None,
                  music: dict | None = None, extra_subs=(), extra_pairs=(), only: list[str] | None = None) -> Path:
    """Check every scene, then write custom/<id>.html and project.json. Returns the folder written."""
    scenes = [sc for sc in S if not only or sc["id"] in only]
    if not scenes:
        raise SystemExit("no scenes registered" + (f" matching {only}" if only else ""))
    ids = [sc["id"] for sc in S]
    dup = {i for i in ids if ids.count(i) > 1}
    problems, warnings = [f"duplicate scene id {i}" for i in sorted(dup)], []
    for sc in scenes:
        e, w = check(sc)
        problems += e; warnings += w
    for w in warnings:
        print("WARN", w)
    if problems:
        raise SystemExit("\n".join(problems))
    out_slug = (xmas_slug or f"{slug}-xmas") if xmas else slug
    if only:  # a test cut never overwrites the full project
        out_slug += "-test"
    out = project_dir.parent / out_slug if out_slug != slug else project_dir
    (out / "custom").mkdir(parents=True, exist_ok=True)
    if out != project_dir and (project_dir / "media").is_dir():
        shutil.copytree(project_dir / "media", out / "media", dirs_exist_ok=True)
    missing = sorted({POSES[sc["pose"]]["file"] for sc in scenes if not (out / "media" / POSES[sc["pose"]]["file"]).is_file()})
    if missing:
        raise SystemExit(f"missing pose images in {out / 'media'}: {', '.join(missing)} (copy them from the skill's assets/)")
    js = kit_js(list(SUBS_BASE) + list(extra_subs), set(PAIRS_BASE) | set(extra_pairs))
    for sc in scenes:
        (out / "custom" / f"{sc['id']}.html").write_text(page(sc, js, xmas), encoding="utf-8")
    project = {
        "title": title + (xmas_title_suffix if xmas else "") + (" (test)" if only else ""),
        "slug": out_slug,
        "template": "creative",
        "aspect": "9:16",
        "fps": 30,
        "voice": dict(voice or VOICE),
        "music": dict(music or MUSIC),
        "sfx": "rich",
        "brand": dict(brand or BRAND),
        "scenes": [
            {"id": sc["id"], "kind": "custom", "narration": sc["narration"], "image": f"media/{POSES[sc['pose']]['file']}",
             "sfx_cues": [dict(c, type=SFX_LIB.get(c["type"], c["type"])) for c in sc["sfx"]]}
            for sc in scenes
        ],
    }
    (out / "project.json").write_text(json.dumps(project, ensure_ascii=False, indent=2), encoding="utf-8")
    words = sum(len(tokens(sc["narration"])) for sc in scenes)
    print(f"{len(scenes)} scenes, {words} spoken words (~{words / 4.1:.0f}s at 1.15x) -> {out / 'project.json'}")
    return out


# --------------------------------------------------------------------------------------------- subtitles (.srt)
def segment_words(ws: list[dict], pairs: set[str]) -> list[list[dict]]:
    """Same rules as the in-page `resegment()`: one cue per sentence when it fits, otherwise split at commas,
    never inside a listed compound or an English run, no 1-2 word cues."""
    low = lambda t: re.sub(r'[.,!?:;"“”()…]', "", t.lower())
    is_en = lambda t: re.fullmatch(r"[A-Za-z'’/-]+[.,!?:;]*", t) is not None
    def ln(a, b): return sum(len(ws[k]["text"]) + 1 for k in range(a, b)) - 1
    def pen(j):
        a, b = ws[j - 1]["text"], ws[j]["text"]
        if re.search(r"[,:;]$", a): return 0
        if f"{low(a)} {low(b)}" in pairs: return 40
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


def build_srt(project_dir: Path, slug: str, extra_subs=(), extra_pairs=(), out: Path | None = None) -> Path:
    """Write output/<slug>.srt (or `out`) from the built scenes' word timings, with the same text fixes and cue
    splits as the video."""
    repo = project_dir.resolve().parents[1]
    build = json.loads((repo / "work" / slug / "build.json").read_text(encoding="utf-8"))
    subs = _sub_tokens(list(SUBS_BASE) + list(extra_subs))
    pairs = set(PAIRS_BASE) | set(extra_pairs)
    cues = []
    for sc in build["scenes"]:
        html = (repo / "work" / slug / "scenes" / f"{sc['id']}.html").read_text(encoding="utf-8")
        i = html.index('"words":'); words, _ = json.JSONDecoder().raw_decode(html[i + 8:])
        ws = [dict(w) for w in words]
        k = 0
        while k < len(ws):  # written forms for phonetic spellings
            for pat, rep in subs:
                if [_ascii(w["text"]) for w in ws[k:k + len(pat)]] == pat:
                    punct = re.search(r"[.,:;!?]*$", ws[k + len(pat) - 1]["text"]).group(0)
                    ws[k] = {"text": rep + punct, "t0": ws[k]["t0"], "t1": ws[k + len(pat) - 1]["t1"]}
                    del ws[k + 1:k + len(pat)]
                    break
            k += 1
        segs = segment_words(ws, pairs)
        for n, seg in enumerate(segs):
            t0 = sc["start"] + seg[0]["t0"]; t1 = sc["start"] + seg[-1]["t1"]
            nxt = sc["start"] + segs[n + 1][0]["t0"] if n + 1 < len(segs) else sc["start"] + sc["duration"]
            cues.append((t0, min(nxt, t1 + 0.35), " ".join(w["text"] for w in seg)))
    fmt = lambda t: f"{int(t // 3600):02d}:{int(t % 3600 // 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"
    out = Path(out) if out else repo / "output" / f"{slug}.srt"
    out.write_text("\n\n".join(f"{k}\n{fmt(a)} --> {fmt(b)}\n{t}" for k, (a, b, t) in enumerate(cues, 1)) + "\n", encoding="utf-8")
    return out


def fix_srt(path: Path, extra_subs=()) -> None:
    """Rewrite an existing .srt (e.g. vidgen's) with the written forms the burned-in subtitles show."""
    blocks = path.read_text(encoding="utf-8").strip().split("\n\n")
    parts = [b.split("\n", 2) for b in blocks]
    texts = [pp[2] if len(pp) > 2 else "" for pp in parts]
    sep = "⁣"
    joined = sep.join(texts)
    for spoken, rep in sorted(list(SUBS_BASE) + list(extra_subs), key=lambda p: -len(p[0].split())):
        rx = r"(?<![\w])" + "[ ⁣]+".join(re.escape(w) for w in spoken.split(" ")) + r"(?![\w])"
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


# --------------------------------------------------------------------------------------------- command line
def cli(project_dir: Path, slug: str, title: str, **cfg) -> None:
    """make_scenes.py                 check + write project.json and custom/*.html
       make_scenes.py --only s01,s06  write projects/<slug>-test with just these scenes (10-20 s test cut)
       make_scenes.py --xmas          write the Christmas variant to projects/<xmas_slug>
       make_scenes.py --srt [slug]    after `vidgen build`: write output/<slug>.srt with the video's subtitle rules
       make_scenes.py --fix-srt FILE  rewrite an existing .srt with the written forms"""
    sys.stdout.reconfigure(encoding="utf-8")
    a = sys.argv[1:]
    subs_pairs = {k: cfg[k] for k in ("extra_subs", "extra_pairs") if k in cfg}
    if a and a[0] == "--srt":
        print(build_srt(project_dir, a[1] if len(a) > 1 else slug, **subs_pairs))
    elif a and a[0] == "--fix-srt":
        fix_srt(Path(a[1]), cfg.get("extra_subs", ()))
    else:
        only = a[a.index("--only") + 1].split(",") if "--only" in a else None
        write_project(project_dir, slug, title, xmas="--xmas" in a, only=only, **cfg)
