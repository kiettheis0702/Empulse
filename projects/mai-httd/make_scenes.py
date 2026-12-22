r"""Mai Tiếng Anh: "Hệ thống toàn bộ kiến thức thì hiện tại tiếp diễn" (slug mai-httd).

Concept "Máy quay đang REC": the present continuous is an action happening *now*, so every example is shot live.
Props: camera monitor with a blinking REC dot and a running timecode, viewfinder corner brackets, a clapperboard
that slams on each part opener, and "TAKE 1 -> TAKE 2" on the error scenes (the SAI -> ĐÚNG flip card stays).

Full narration for all 22 scenes: narration.md. This round builds the test-cut scenes only:
    s01-hook, s02-intro, s03-p1, s16-e1

    .venv\Scripts\python projects\mai-httd\make_scenes.py                                         # check + write project
    .venv\Scripts\python projects\mai-httd\make_scenes.py --only s01-hook,s02-intro,s03-p1,s16-e1  # -> projects/mai-httd-test
"""
from __future__ import annotations

from pathlib import Path

import json

from mai_kit import *  # noqa: F401,F403
from mai_kit import CROWN, ERR_CSS, PAIRS_BASE, bighead, cli, head, mai, scene, strip

# ───────────────────────────────────────────────────────────── subtitles (whole video, not only the test scenes)
# (spoken form in the narration, written form shown in the subtitles and the .srt)
EXTRA_SUBS = [("đuôi inh", "đuôi -ing"), ("vê inh", "V-ing"), ("i e", "ie"), ("i dài", "y")]
# word pairs a subtitle cue must never split
EXTRA_PAIRS = ["cách dùng", "cách thêm", "thêm đuôi", "đuôi inh", "vê inh", "bây giờ", "tạm thời", "xung quanh", "sắp xếp",
               "ông bà", "ôn thi", "đọc sách", "e câm", "âm tiết", "phụ âm", "nguyên âm", "gấp đôi", "nắm vững",
               "mệnh lệnh", "chú ý", "xe buýt", "nhìn kìa", "ngày mai", "lúc này", "tuần này", "số nhiều", "số ít",
               "trạng thái", "điểm oan", "mất điểm", "tránh bốn", "báo hiệu", "diễn ra", "đã được", "lên đầu", "câu mệnh",
               "thêm đuôi -ing", "bằng ie", "thành y", "từ phủ",
               "right now", "at present", "the moment"]

# The kit keeps PAIRS together only at cue boundaries. A cue longer than ~25 characters still wraps onto two lines
# inside the subtitle box (text-wrap: balance), and that visual break can fall inside a pair ("chinh | phục"), inside a
# written form ("to | be") or inside a short English sentence ("She | is reading a book."). On the first seek (after
# vidgen has built the subtitle DOM) turn those spaces into no-break spaces. Word spans stay separate, so the karaoke
# highlight still moves word by word.
GLUE_JS = """
(function () {
  const P = new Set(%s);
  const MAX_EN = 22;   // an English sentence up to this many characters stays on one subtitle line
  const low = (t) => t.toLowerCase().replace(/[.,!?:;"“”()…]/g, '');
  const isEn = (t) => /^[A-Za-z'’\\/-]+[.,!?:;]*$/.test(t);
  function glue() {
    const box = document.getElementById('vg-subs');
    if (!box || box.dataset.glued) return;
    box.dataset.glued = '1';
    box.querySelectorAll('.vg-cue').forEach((cue) => {
      const ws = Array.from(cue.querySelectorAll('.vg-w'));
      ws.forEach((s) => { if (s.textContent.includes(' ')) s.textContent = s.textContent.replace(/ /g, '\\u00a0'); });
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
        const pair = !/[,.!?:;]$/.test(a) && P.has(low(a.split('\\u00a0').pop()) + ' ' + low(b.split('\\u00a0')[0]));
        const sep = ws[k].nextSibling;
        if ((pair || keep.has(k)) && sep && sep.nodeType === 3) sep.nodeValue = '\\u00a0';
      }
    });
  }
  VG.addSeek(glue);
})();
""" % json.dumps(sorted(set(PAIRS_BASE) | set(EXTRA_PAIRS)), ensure_ascii=False)

# ───────────────────────────────────────────────────────────── concept props (camera / REC)
CAM_CSS = """
/* REC badge: blinking dot + running timecode */
.rec { position: absolute; display: flex; align-items: center; gap: 1.1rem; font: 900 3rem/1 'Be Vietnam Pro'; letter-spacing: .08em;
  color: var(--paper); white-space: nowrap; }
.rec .dot { width: 2.4rem; height: 2.4rem; border-radius: 50%; background: var(--stamp); box-shadow: 0 0 0 .5rem rgba(229,83,61,.25);
  animation: blink 1s linear infinite; flex: none; }
.rec .tc { margin-left: .4rem; font-weight: 800; letter-spacing: .03em; color: var(--mint); }
.rec.ink { color: var(--ink); } .rec.ink .tc { color: var(--hi); }
.rec.sm { font-size: 2.1rem; gap: .7rem; } .rec.sm .dot { width: 1.6rem; height: 1.6rem; box-shadow: none; }
.tc { display: inline-flex; font-variant-numeric: tabular-nums; }
.dg { display: inline-block; height: 1em; line-height: 1; overflow: hidden; vertical-align: top; }
.dg .col { display: block; line-height: 1; }
.dg .c6 { animation: roll6 60s steps(6) infinite; } .dg .c10 { animation: roll10 10s steps(10) infinite; }
@keyframes roll6 { to { transform: translateY(-6em); } }
@keyframes roll10 { to { transform: translateY(-10em); } }
@keyframes blink { 0%, 55% { opacity: 1; } 56%, 100% { opacity: .18; } }

/* viewfinder corner brackets */
.vf { position: absolute; pointer-events: none; color: rgba(246,241,227,.75); }
.vf i { position: absolute; width: 4.4rem; height: 4.4rem; border: 0 solid currentColor; }
.vf i:nth-child(1) { left: 0; top: 0; border-width: .5rem 0 0 .5rem; border-radius: .9rem 0 0 0; }
.vf i:nth-child(2) { right: 0; top: 0; border-width: .5rem .5rem 0 0; border-radius: 0 .9rem 0 0; }
.vf i:nth-child(3) { left: 0; bottom: 0; border-width: 0 0 .5rem .5rem; border-radius: 0 0 0 .9rem; }
.vf i:nth-child(4) { right: 0; bottom: 0; border-width: 0 .5rem .5rem 0; border-radius: 0 0 .9rem 0; }

/* camera monitor (the series' polaroid, as a live screen) */
.cam { position: absolute; padding: 1.2rem 1.2rem 5rem; background: var(--paper); border-radius: 1.4rem;
  box-shadow: 0 2.4rem 4rem rgba(0,0,0,.45), 0 .3rem .6rem rgba(0,0,0,.3); }
.cam .photo { position: relative; width: 100%; border-radius: .6rem; overflow: hidden; background: #123A2D; }
.cam .photo svg { width: 100%; height: 100%; display: block; }
.cam .vf { left: 1.2rem; right: 1.2rem; top: 1.2rem; bottom: 1.2rem; color: rgba(246,241,227,.85); }
.cam .vf i { width: 3rem; height: 3rem; }
.cam .rec { left: 2.4rem; top: 2.3rem; }
.cam .tcw { position: absolute; right: 2.4rem; top: 2.3rem; font: 800 2.1rem/1 'Be Vietnam Pro'; color: var(--paper); }
.cam .ctl { position: absolute; left: 2rem; right: 2rem; bottom: 1.1rem; height: 2.8rem; display: flex; align-items: center; gap: 1.2rem;
  font: 400 3.2rem/1 'Patrick Hand'; color: var(--ink); white-space: nowrap; }
.cam .ctl .btn { width: 2.4rem; height: 2.4rem; border-radius: 50%; background: var(--stamp); box-shadow: 0 0 0 .4rem rgba(229,83,61,.25); flex: none; }
.cam .ctl span { opacity: .8; }

/* clapperboard: arm open, slams shut at --t */
.clap { position: absolute; width: 30rem; }
.clap .arm, .clap .bar { position: relative; height: 4rem; border: .35rem solid var(--ink); border-radius: .6rem; box-sizing: border-box;
  background: repeating-linear-gradient(-55deg, var(--ink) 0 1.8rem, var(--paper) 1.8rem 3.6rem); }
.clap .arm { transform-origin: .6rem 100%; animation: clapShut .32s cubic-bezier(.6,0,.9,.4) var(--t) both; }
.clap .arm.re { animation: reClap .6s ease-in-out var(--t) both; }
.clap .bar { margin-top: .3rem; }
.clap .slate { background: var(--ink); border-radius: 0 0 1rem 1rem; padding: 1.6rem 2.2rem 1.8rem; color: var(--paper);
  box-shadow: 0 1.6rem 2.6rem rgba(0,0,0,.4); }
.clap .slate small { display: block; font: 800 2.2rem/1 'Be Vietnam Pro'; letter-spacing: .14em; color: var(--mint); }
.clap .slate b { display: block; margin-top: 1rem; font: 900 4.6rem/1 'Be Vietnam Pro'; color: var(--yellow); }
.clap .slate i { display: block; margin-top: .9rem; font: 400 3.8rem/1.05 'Patrick Hand'; font-style: normal; color: var(--paper); }
@keyframes clapShut { from { transform: rotate(-22deg); } to { transform: rotate(0); } }
@keyframes reClap { 0% { transform: rotate(0); } 45% { transform: rotate(-22deg); } 100% { transform: rotate(0); } }
"""


def tc(lead: str = "00:00:") -> str:
    """Running timecode: the seconds roll with CSS steps() so it stays frame-exact when vidgen seeks."""
    six = "<br>".join(str(i) for i in range(6))
    ten = "<br>".join(str(i) for i in range(10))
    return (f'<span class="tc">{lead}<span class="dg"><span class="col c6">{six}</span></span>'
            f'<span class="dg"><span class="col c10">{ten}</span></span></span>')


def rec(cls: str = "", style: str = "", at: str | None = None, time: bool = True) -> str:
    a = f' data-at="{at}"' if at else ""
    t = tc() if time else ""
    return f'<div class="rec {cls}"{a} style="{style}"><span class="dot"></span>REC{t}</div>'


VF = '<div class="vf"><i></i><i></i><i></i><i></i></div>'


def cam(svg: str, x, y, w, h, cap: str = "", extra: str = "", at: str = "@0.25", rot: float = -4) -> str:
    """Camera monitor that pops in at `at`: live screen with brackets, REC and timecode; `extra` usually holds a stamp."""
    return (f'<div class="cam pop" data-at="{at}" style="left:{x}rem;top:{y}rem;width:{w}rem;transform:rotate({rot}deg)">'
            f'<div class="photo" style="height:{h}rem">{ART[svg]}{VF}{rec("sm", time=False)}'
            f'<div class="tcw">{tc()}</div></div>'
            f'<div class="ctl"><span class="btn"></span><span>{cap}</span></div>{extra}</div>')


def clap(x, y, label: str, big: str, hand: str = "", at: str = "@0.3", shut_at: str = "@0.8", w: float = 30) -> str:
    """Clapperboard for part openers: pops in open at `at`, slams shut at `shut_at` (the handwritten line appears then).
    The error scenes build their own closed clapper that re-claps (class "arm re") and switches TAKE 1 -> TAKE 2."""
    arm = f'<div class="arm vars" data-at="{shut_at}"></div>'
    h = f'<i class="rv" data-at="{shut_at}">{hand}</i>' if hand else ""
    return (f'<div class="clap pop" data-at="{at}" style="left:{x}rem;top:{y}rem;width:{w}rem">{arm}<div class="bar"></div>'
            f'<div class="slate"><small>{label}</small><b>{big}</b>{h}</div></div>')


# Flat illustrations in the series palette (camera screens and case cards).
ART = {
    # a kid reading at a desk, lamp on: "I am reading a book now"
    "read": """<svg viewBox="0 0 460 330" preserveAspectRatio="xMidYMid slice"><rect width="460" height="330" fill="#123A2D"/>
<rect x="318" y="34" width="110" height="100" rx="6" fill="#0B2A20" stroke="#2C6B53" stroke-width="6"/><line x1="373" y1="34" x2="373" y2="134" stroke="#2C6B53" stroke-width="5"/><line x1="318" y1="84" x2="428" y2="84" stroke="#2C6B53" stroke-width="5"/>
<circle cx="398" cy="58" r="13" fill="#FFD84D"/><path d="M58 74 L10 250 L150 250 Z" fill="#FFD84D" opacity=".13"/>
<path d="M30 74 L44 40 L72 40 L86 74 Z" fill="#BFE8CF"/><line x1="58" y1="74" x2="58" y2="296" stroke="#BFE8CF" stroke-width="6"/>
<circle cx="232" cy="164" r="84" fill="#FFD84D"/><path d="M148 160 A84 84 0 0 1 316 160 Q300 112 232 108 Q164 112 148 160 Z" fill="#10291F"/>
<ellipse cx="204" cy="170" rx="8" ry="9" fill="#10291F"/><ellipse cx="260" cy="170" rx="8" ry="9" fill="#10291F"/>
<circle cx="180" cy="186" r="10" fill="#E5533D" opacity=".35"/><circle cx="284" cy="186" r="10" fill="#E5533D" opacity=".35"/>
<path d="M112 200 L232 214 L352 200 L352 296 L232 312 L112 296 Z" fill="#E5533D"/>
<path d="M122 202 L229 216 L229 302 L122 288 Z" fill="#F6F1E3"/><path d="M342 202 L235 216 L235 302 L342 288 Z" fill="#F6F1E3"/>
<path d="M138 222 L214 232 M138 240 L214 250 M138 258 L200 266 M326 222 L250 232 M326 240 L250 250 M326 258 L264 266" stroke="#BFE8CF" stroke-width="6" stroke-linecap="round"/>
<rect x="0" y="300" width="460" height="30" fill="#0B2A20"/></svg>""",
    # TH1: a dot right on "now"
    "now": """<svg viewBox="0 0 220 120"><rect width="220" height="120" fill="#123A2D"/>
<line x1="18" y1="78" x2="202" y2="78" stroke="#F6F1E3" stroke-width="5" stroke-linecap="round" opacity=".45"/>
<circle cx="110" cy="78" r="28" fill="none" stroke="#E5533D" stroke-width="4" opacity=".45"/><circle cx="110" cy="78" r="15" fill="#E5533D"/>
<text x="200" y="36" text-anchor="end" font-family="Be Vietnam Pro" font-weight="900" font-size="22" letter-spacing="2" fill="#FFD84D">NOW</text></svg>""",
    # TH2: the whole week around now
    "week": """<svg viewBox="0 0 220 120"><rect width="220" height="120" fill="#123A2D"/>
<rect x="36" y="50" width="148" height="44" rx="10" fill="#FFD84D" opacity=".9"/>
<g fill="#F6F1E3"><rect x="12" y="58" width="22" height="28" rx="4" opacity=".45"/><rect x="42" y="58" width="22" height="28" rx="4"/><rect x="70" y="58" width="22" height="28" rx="4"/>
<rect x="98" y="58" width="24" height="28" rx="4"/><rect x="128" y="58" width="22" height="28" rx="4"/><rect x="156" y="58" width="22" height="28" rx="4"/><rect x="186" y="58" width="22" height="28" rx="4" opacity=".45"/></g>
<circle cx="110" cy="72" r="8" fill="#E5533D"/>
<text x="206" y="34" text-anchor="end" font-family="Be Vietnam Pro" font-weight="900" font-size="17" letter-spacing="1" fill="#BFE8CF">THIS WEEK</text></svg>""",
    # TH3: a plan pinned on tomorrow's calendar page
    "plan": """<svg viewBox="0 0 220 120"><rect width="220" height="120" fill="#123A2D"/>
<circle cx="26" cy="68" r="9" fill="#E5533D"/><path d="M40 68 H92" stroke="#FFD84D" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 12"/><path d="M90 56 L106 68 L90 80" stroke="#FFD84D" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<rect x="118" y="24" width="84" height="84" rx="8" fill="#F6F1E3"/><path d="M118 32 Q118 24 126 24 H194 Q202 24 202 32 V46 H118 Z" fill="#E5533D"/>
<rect x="136" y="16" width="8" height="18" rx="4" fill="#10291F"/><rect x="176" y="16" width="8" height="18" rx="4" fill="#10291F"/>
<path d="M140 78 L154 92 L182 62" stroke="#1E9E5A" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>""",
}

# ───────────────────────────────────────────────────────────── 1 · hook
scene("s01-hook", "books",
      "Hệ thống toàn bộ kiến thức thì hiện tại tiếp diễn.",
      f"""
<div class="abs" style="left:15rem;top:17rem;width:12rem;height:8.4rem">{CROWN}</div>
<div class="abs" style="left:29rem;top:20rem;font:900 3.4rem/1 'Be Vietnam Pro';letter-spacing:.32em">EMPIRE TEAM</div>
<div class="abs stamp big" style="left:74rem;top:18rem;background:var(--stamp);color:var(--paper);border-color:var(--paper)">2K12</div>
<div class="abs card drop" data-at="@0" style="left:15rem;top:30.5rem;width:78rem;height:53.5rem">
  <div class="tape" style="left:20%"></div>
  <div class="pill rv" data-at="@0.15">HỆ THỐNG TOÀN BỘ</div>
  {rec('ink pop', 'right:4.6rem;top:15.6rem', at='@0.6')}
  <div class="t1 rv" data-at="@0.3">Thì</div>
  <div class="t2 rv" data-at="@0.45">Hiện tại</div>
  <div class="t2 rv" data-at="@0.6" style="top:31.8rem"><span class="mk">tiếp diễn</span></div>
  <div class="t3 rv" data-at="@0.85">Present Continuous</div>
</div>
{cam('read', 15.5, 88, 35, 21, 'đang đọc sách…', '<div class="stamp stampin" data-at="@1.0" style="right:-1.6rem;top:13.5rem">NOW</div>', at='@0.5', rot=-4)}
{mai('books')}
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}, {"type": "click", "t": 0.55, "volume": 0.4},
           {"type": "impact", "t": 1.0, "volume": 0.3}],
      css=CAM_CSS + """
.card { background: var(--paper); color: var(--ink); border-radius: 1.2rem; transform: rotate(-1.5deg); box-shadow: 0 2.4rem 4rem rgba(0,0,0,.4); }
.card .pill { position: absolute; left: 5rem; top: 4.6rem; background: var(--mid); color: var(--paper); font: 900 4.4rem/1 'Be Vietnam Pro'; padding: 1.4rem 2.6rem; border-radius: 4rem; }
.card .t1 { position: absolute; left: 5rem; top: 13.4rem; font: 900 6.6rem/1.15 'Be Vietnam Pro'; color: var(--mid); }
.card .t2 { position: absolute; left: 5rem; top: 21.4rem; font: 900 9.6rem/1.15 'Be Vietnam Pro'; color: var(--mid); white-space: nowrap; }
.card .t2 .mk { background: linear-gradient(transparent 60%, var(--yellow) 60%, var(--yellow) 92%, transparent 92%); padding: 0 .6rem; }
.card .t3 { position: absolute; left: 5.4rem; top: 44.6rem; font: 400 6.4rem/1 'Patrick Hand'; color: var(--hi); }
""")

# ───────────────────────────────────────────────────────────── 2 · problem + roadmap
scene("s02-intro", "books",
      "Thì hiện tại tiếp diễn là chủ điểm ngữ pháp quan trọng nhưng cũng khiến nhiều bạn dễ nhầm lẫn về công thức, cách dùng và cách thêm đuôi inh. "
      "Cùng chị Mai hệ thống lại những kiến thức trọng tâm để chinh phục thì này nhé!",
      f"""
{strip(0)}
<div class="lbl rv" data-at="@0.1" style="top:28rem;right:45rem">Dễ nhầm ở đâu?</div>
{rec('pop', 'right:15rem;top:29rem', at='hệ thống lại')}
<div class="topic vars" data-at="hiện tại" data-at2="hệ thống lại" style="left:15rem;top:38.5rem">
  <span class="dot"></span>Hiện tại tiếp diễn
  <div class="stamp stampin" data-at="quan trọng" style="right:-2.4rem;top:9.6rem;font-size:3.4rem">QUAN TRỌNG</div>
</div>
<div class="note q vars" data-at="công thức" data-at2="hệ thống lại" style="left:15rem;top:56rem">Công thức?</div>
<div class="note q vars" data-at="cách dùng" data-at2="hệ thống lại" data-off2="0.08" style="left:47rem;top:58rem;transform:rotate(3deg);background:var(--mint)">Cách dùng?</div>
<div class="note q vars" data-at="cách thêm" data-at2="hệ thống lại" data-off2="0.16" style="left:27rem;top:70rem;transform:rotate(-1deg);background:#FFC9B8">Thêm -ing?</div>
<div class="vf fade" data-at="hệ thống lại" data-off="0.15" style="left:15rem;top:36.5rem;width:78rem;height:46rem"><i></i><i></i><i></i><i></i></div>
<div class="road">
  <div class="row rv" data-at="hệ thống lại" data-off="0.25"><span class="k">01</span>Cách dùng</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.4"><span class="k">02</span>Công thức</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.55"><span class="k">03</span>Thêm đuôi -ing</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.7"><span class="k">04</span>Dấu hiệu nhận biết</div>
  <div class="row rv" data-at="hệ thống lại" data-off="0.85"><span class="k">05</span>Lỗi sai thường gặp</div>
</div>
<div class="abs rv" data-at="chinh phục" style="left:15rem;top:91rem;font:400 5rem/1.2 'Patrick Hand';color:var(--yellow)">5 phần ·<br>chinh phục<br>hiện tại<br>tiếp diễn!</div>
{mai('books')}
""",
      sfx=[{"type": "pop", "at": "hiện tại", "volume": 0.35}, {"type": "impact", "at": "quan trọng", "volume": 0.3},
           {"type": "pop", "at": "công thức", "volume": 0.35}, {"type": "pop", "at": "cách dùng", "volume": 0.35},
           {"type": "pop", "at": "cách thêm", "volume": 0.35}, {"type": "swish", "at": "hệ thống lại", "volume": 0.45}],
      css=CAM_CSS + """
.note.q, .topic { animation: pop .45s cubic-bezier(.34,1.56,.64,1) var(--t) both, away .45s ease-in var(--t2) forwards; }
.topic { position: absolute; display: flex; align-items: center; gap: 2rem; padding: 2rem 3.4rem 2rem 2.6rem; background: var(--paper); color: var(--ink);
  border-radius: 1.2rem; font: 900 5.4rem/1 'Be Vietnam Pro'; white-space: nowrap; transform: rotate(-2deg); box-shadow: 0 2rem 3.4rem rgba(0,0,0,.4); }
.topic .dot { width: 3.2rem; height: 3.2rem; border-radius: 50%; background: var(--stamp); box-shadow: 0 0 0 .6rem rgba(229,83,61,.25);
  animation: blink 1s linear infinite; flex: none; }
@keyframes away { to { opacity: 0; transform: translateY(-6rem) rotate(-12deg) scale(.6); } }
.road { position: absolute; left: 19.5rem; top: 38.4rem; width: 69rem; }
.road .row { display: flex; align-items: center; gap: 2rem; height: 8.6rem; font: 800 4.6rem/1 'Be Vietnam Pro'; border-bottom: .3rem dashed rgba(191,232,207,.3); }
.road .row:last-child { border-bottom: 0; }
.road .k { background: var(--yellow); color: var(--ink); font: 900 3.6rem/1 'Be Vietnam Pro'; padding: 1rem 1.3rem; border-radius: 1rem; }
""")

# ───────────────────────────────────────────────────────────── 3 · part 1 open (uses)
CASES = [("TH1", "Ngay lúc nói", "now", -2), ("TH2", "Quanh lúc nói", "week", 1.5), ("TH3", "Kế hoạch gần", "plan", -1.5)]
case_html = "".join(
    f'<div class="case pop" data-at="ba trường hợp" data-off="{0.15 + i * 0.3:.2f}" style="left:{15 + i * 26.8:.1f}rem;transform:rotate({rot}deg)">'
    f'<div class="photo scr">{ART[art]}{rec("sm", time=False)}</div><b>{k}</b><span>{txt}</span></div>'
    for i, (k, txt, art, rot) in enumerate(CASES))

scene("s03-p1", "books",
      "Thứ nhất, các em cần nắm chắc cách dùng của thì hiện tại tiếp diễn. Thì này được sử dụng trong ba trường hợp chính.",
      f"""
{strip(1)}
{bighead(1, 'CÁCH DÙNG', '3 trường hợp chính', 'ba trường hợp')}
{case_html}
{clap(15, 96, 'CẢNH 01', 'ACTION!', 'Nắm chắc cách dùng', at='@0.4', shut_at='nắm chắc', w=34)}
{mai('books')}
""",
      sfx=[{"type": "paper", "t": 0.05, "volume": 0.5}, {"type": "impact", "at": "nắm chắc", "volume": 0.35},
           {"type": "pop", "at": "ba trường hợp", "volume": 0.4}],
      css=CAM_CSS + """
.case { position: absolute; top: 51rem; width: 24.4rem; box-sizing: border-box; background: var(--paper); color: var(--ink); border-radius: .8rem;
  padding: 1.3rem 1.3rem 1.8rem; box-shadow: 0 2rem 3.4rem rgba(0,0,0,.4); }
.case .scr { position: relative; height: 11.6rem; border-radius: .5rem; overflow: hidden; background: #123A2D; }
.case .scr svg { width: 100%; height: 100%; display: block; }
.case .rec { left: 1.1rem; top: 1rem; font-size: 1.7rem; } .case .rec .dot { width: 1.3rem; height: 1.3rem; }
.case b { display: block; margin: 1.6rem 0 0 .4rem; font: 900 4.8rem/1 'Be Vietnam Pro'; color: var(--stamp); }
.case span { display: block; margin: 1rem 0 0 .4rem; font: 400 3.8rem/1 'Patrick Hand'; white-space: nowrap; }
""")


# ───────────────────────────────────────────────────────────── 16 · part 5, error 1 (test cut)
def err(n, title, narration, wrong, right, hint_html="", sfx_extra=()):
    """Error scene: SAI -> ĐÚNG flip card on "Phải sửa thành", clapper re-takes (TAKE 1 -> TAKE 2) at the same moment.
    The narration must contain "câu sai" and "phải sửa"."""
    take = ('<b class="take"><span class="k1 vars" data-at="phải sửa">TAKE 1</span>'
            '<span class="k2 vars" data-at="phải sửa">TAKE 2 ✓</span></b>')
    scene(f"s{15 + n}-e{n}", "test", narration,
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
<div class="abs dots" style="left:16rem;top:88rem">{''.join(f'<span class="{"on" if i <= n else ""}"></span>' for i in range(1, 5))}</div>
<div class="clap pop" data-at="@0.4" style="left:15rem;top:100rem;width:28rem"><div class="arm re vars" data-at="phải sửa"></div><div class="bar"></div>
  <div class="slate"><small>CẢNH 05</small>{take}</div></div>
{mai('test')}
""",
          sfx=[{"type": "beep", "at": "câu sai", "volume": 0.35}, {"type": "ding", "at": "phải sửa", "volume": 0.4}, *sfx_extra],
          css=ERR_CSS + CAM_CSS + """
.card3d .hole { display: inline-block; width: 8.4rem; height: 6.4rem; margin: 0 .4rem; vertical-align: -1rem; box-sizing: border-box;
  border: .45rem dashed var(--stamp); border-radius: .9rem; background: rgba(229,83,61,.08); color: var(--stamp);
  font: 900 4.4rem/5.5rem 'Be Vietnam Pro'; text-align: center; }
.clap .take { position: relative; height: 4.6rem; }
.clap .take span { position: absolute; left: 0; top: 0; white-space: nowrap; }
.clap .take .k1 { animation: faceOff .01s linear calc(var(--t) + .45s) both; }
.clap .take .k2 { color: var(--ok); animation: faceOn .01s linear calc(var(--t) + .45s) both; }
""")


err(1, "Quên động từ <em>to be</em>",
    "Lỗi một: quên động từ tu bi. Ví dụ câu sai như sau: <en>She reading a book.</en> Câu này thiếu động từ tu bi là sai. "
    "Phải sửa thành <en>She is reading a book.</en>",
    'She <span class="hole">?</span> reading a book.', 'She <span class="good">is</span> reading a book.',
    hint_html='<div class="abs rv" data-at="thiếu động từ" style="left:16rem;top:75.5rem;font:400 4.6rem/1 \'Patrick Hand\';color:#FFB4A3">'
              'thiếu am / is / are → sai!</div>',
    sfx_extra=[{"type": "pop", "at": "thiếu động từ", "volume": 0.3}])


for _sc in S:  # every scene: keep pairs and written forms on one subtitle line
    _sc["js"] += GLUE_JS

if __name__ == "__main__":
    cli(Path(__file__).resolve().parent, slug="mai-httd", title="Hệ thống toàn bộ kiến thức thì hiện tại tiếp diễn",
        extra_subs=EXTRA_SUBS, extra_pairs=EXTRA_PAIRS)
