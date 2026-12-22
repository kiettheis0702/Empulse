r"""Worked example: "Hệ thống toàn bộ kiến thức thì quá khứ đơn" (Mai Tiếng Anh, Video 2, 21 scenes, ~3 min).

Concept "Album ảnh hôm qua": past-simple examples are polaroids, time markers are date stamps.
Copy this file to projects/<slug>/make_scenes.py next to mai_kit.py, then:
    .venv\Scripts\python projects/<slug>/make_scenes.py          # writes project.json + custom/*.html
    .venv\Scripts\python projects/<slug>/make_scenes.py --xmas   # Christmas variant
"""
from __future__ import annotations

from pathlib import Path

from mai_kit import *  # noqa: F401,F403
from mai_kit import ERR_CSS, SVG, W, bighead, head, mai, pola, scene, strip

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
# `<en>did not, or didn't</en>` makes the kit print a WARN (only function words). It stayed because en_probe heard it right.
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
{mai('chibi', 'left:47rem;top:104rem;width:28rem')}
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
          css=ERR_CSS)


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
      # keep the Santa hat clear of the example line in the Christmas variant
      xmas_replace=[('data-at="rất nhiều bạn" style="top:77.5rem"', 'data-at="rất nhiều bạn" style="top:75.4rem;font-size:5.4rem"'),
                    ('<div class="maiw" style="left:50.6rem;top:87rem;', '<div class="maiw" style="left:50.6rem;top:89rem;')],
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


if __name__ == "__main__":
    cli(Path(__file__).resolve().parent, slug="mai-qkd-full", title="Hệ thống toàn bộ kiến thức thì quá khứ đơn",
        xmas_slug="mai-qkd-xmas",
        extra_subs=[("nineteen ninety-four", "1994"), ("two thousand four", "2004")],
        extra_pairs=["da nang", "last summer", "thức dậy", "đánh răng", "đi học", "tránh bốn"])
