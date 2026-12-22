"""Mai Tiếng Anh · Video 4 (thì Quá khứ hoàn thành) — phong cách Kurzgesagt, "một thế giới liên tục".

Writes from ONE scene list:
  custom/<id>.html     — tiny shells: fonts + kit.js + scenes.js + KIT.run(id)
  project.json         — final build, studio voice ngoc-huyen-2-0 (Codex makes the voice, see CODEX-VOICE.md)
  nhap-giong-tam.json  — full draft with a TEMPORARY Edge voice (separate slug), only to check the visuals
  test15.json          — the 15 s test (hook scene) with a TEMPORARY Edge voice, separate slug

Narration spelling (voice source of truth; since 2026-12-20 HAD is English inside a sentence-final <en> phrase, project.json was hand-edited by Codex, do not regenerate it blindly): hát = HAD, nót = NOT, vê ba = V3, vê e đê = V-ed; kit.js maps them back in captions.
Run:  .venv\\Scripts\\python projects/mai-qkht-kurz/make_scenes.py
"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent

S = lambda type_, at=None, t=None, vol=0.4: {k: v for k, v in (("type", type_), ("volume", vol), ("at", at), ("t", t)) if v is not None}

SCENES = [
    ("hook", "mai-tuan-loc-hop-qua.png",
     "Chỉ với hai phút, chị Mai sẽ giúp các em nắm trọn kiến thức về thì quá khứ hoàn thành, "
     "từ cấu trúc, cách dùng cho đến dấu hiệu nhận biết. "
     "[nghỉ 0.30s] Đây là một trong những thì quan trọng thường xuất hiện trong các bài kiểm tra tiếng Anh. "
     "Cùng bắt đầu nhé! Đầu tiên là cấu trúc.",
     [S("tick-single", t=0.05, vol=0.35), S("clock-countdown-3s", at="hai phút", vol=0.16),
      S("whoosh-deep", at="chị mai", vol=0.28), S("reveal-glass", at="quá khứ hoàn thành", vol=0.3),
      S("pop-hand", at="cấu trúc", vol=0.3), S("pop-hand", at="cách dùng", vol=0.3), S("pop-hand", at="dấu hiệu", vol=0.3),
      S("page-turn-crisp", at="đây là", vol=0.3), S("wood-hit-medium", at="quan trọng", vol=0.3),
      S("pluck-soft", at="thường xuất hiện", vol=0.3), S("whoosh-fast", at="cùng bắt đầu", vol=0.3),
      S("suckback-vacuum", at="đầu tiên", vol=0.28), S("confirm-bright", at="là cấu trúc", vol=0.25)]),
    # ---- 1. CẤU TRÚC (sheet row 33)
    ("form-1", "mai-thuoc.png",
     "Thì quá khứ hoàn thành có công thức chung là: <en>subject, plus had.</en> Theo sau là động từ ở dạng quá khứ phân từ, "
     "tức là vê ba hoặc vê e đê.",
     [S("sci-fi-powerup", at="công thức chung", vol=0.18), S("pop-hand", at="subject", vol=0.3), S("pop-hand", at="had", vol=0.3),
      S("card-place", at="động từ", vol=0.3), S("shimmer-aha", at="vê ba", vol=0.28), S("shimmer-aha", at="vê e đê", vol=0.25)]),
    ("form-2", "mai-thuoc.png",
     "Với câu khẳng định, ta có: <en>subject, plus had, plus past participle.</en> "
     "Với câu phủ định, ta thêm nót sau trợ động từ, tạo thành: <en>had not.</en>",
     [S("confirm-bright", at="câu khẳng định", vol=0.28), S("pop-hand", at="subject", vol=0.28), S("pop-hand", at="past participle", vol=0.28),
      S("error-buzzer-clean", at="câu phủ định", vol=0.18), S("thud-dull", at="thêm nót", vol=0.35), S("pop-rubber", at="tạo thành", vol=0.3)]),
    ("form-3", "mai-thuoc.png",
     "Còn với câu nghi vấn, ta đưa trợ động từ lên đầu câu, sau đó đến chủ ngữ và động từ dạng vê ba hoặc vê e đê. "
     "Ví dụ như sau: <en>Had she left?</en>",
     [S("question-curious", at="câu nghi vấn", vol=0.3), S("whip-snap", at="trợ động từ", vol=0.3),
      S("pop-rubber", at="đầu câu", vol=0.35), S("pop-hand", at="chủ ngữ", vol=0.28), S("ding-notification", at="vê ba", vol=0.22)]),
    ("note", "mai-thuoc.png",
     "Các em chỉ cần nhớ một điều: với tất cả các chủ ngữ, dù là số ít hay số nhiều, ta đều dùng: <en>had, not has or have.</en>",
     [S("warning-alert", at="chỉ cần nhớ", vol=0.18), S("pop-organic", at="tất cả", vol=0.3),
      S("pop-hand", at="số ít", vol=0.3), S("pop-hand", at="số nhiều", vol=0.3)]),
    # ---- 2. CÁCH DÙNG (sheet row 34)
    ("use-1", "mai-tuan-loc-hop-qua.png",
     "[nghỉ 2.65s] Tiếp theo là ba cách dùng quan trọng nhất của thì quá khứ hoàn thành. "
     "Thứ nhất, diễn tả một hành động đã xảy ra và hoàn thành trước một hành động khác trong quá khứ.",
     [S("whoosh-deep", t=0.1, vol=0.25), S("card-place", at="ba cách dùng", vol=0.32), S("ding-airplane", at="thứ nhất", vol=0.3),
      S("pop-hand", at="đã xảy ra", vol=0.3), S("pop-hand", at="hành động khác", vol=0.3)]),
    ("use-1b", "mai-tuan-loc-hop-qua.png",
     "Các em xem ví dụ sau: <en>When I arrived, she had left.</en> Nghĩa là khi tôi đến, cô ấy đã rời đi rồi. "
     "Như vậy, hành động cô ấy rời đi xảy ra trước, còn hành động tôi đến xảy ra sau.",
     [S("card-slide-1", at="ví dụ", vol=0.3), S("swipe-organic", at="had left", vol=0.3), S("shimmer-aha", at="nghĩa là", vol=0.25),
      S("pop-hand", at="xảy ra trước", vol=0.3), S("pop-hand", at="xảy ra sau", vol=0.3)]),
    ("use-2", "mai-tuan-loc-hop-qua.png",
     "Thứ hai, diễn tả một hành động đã hoàn thành trước một thời điểm xác định trong quá khứ.",
     [S("ding-airplane", at="thứ hai", vol=0.3), S("wood-hit-medium", at="thời điểm", vol=0.3), S("pop-hand", at="hoàn thành trước", vol=0.3)]),
    ("use-2b", "mai-tuan-loc-hop-qua.png",
     "Các em xem ví dụ sau: <en>By 2020, he had graduated from university.</en>\n\nCó nghĩa là trước năm 2020, anh ấy đã tốt nghiệp đại học.",
     [S("card-slide-1", at="ví dụ", vol=0.3), S("crowd-applause-short", at="had graduated", vol=0.16),
      S("shimmer-aha", at="có nghĩa", vol=0.25), S("wood-hit-medium", at="trước năm", vol=0.28)]),
    ("use-3", "mai-tuan-loc-hop-qua.png",
     "Thứ ba, diễn tả một hành động xảy ra trước và là nguyên nhân dẫn đến một kết quả trong quá khứ. "
     "Ví dụ: <en>She was tired because she had worked all day.</en> Cô ấy mệt vì đã làm việc cả ngày.",
     [S("ding-airplane", at="thứ ba", vol=0.3), S("pop-hand", at="nguyên nhân", vol=0.3), S("pop-hand", at="kết quả", vol=0.3),
      S("card-slide-1", at="ví dụ", vol=0.3), S("riser-short-1s", at="had worked", vol=0.18), S("pluck-soft", at="cô ấy mệt", vol=0.3)]),
    # ---- 3. DẤU HIỆU NHẬN BIẾT (sheet row 35)
    ("signs-1", "mai-kinh.png",
     "Vậy làm thế nào để nhận biết thì quá khứ hoàn thành? Các em hãy ghi nhớ một số từ và cụm từ thường gặp như: "
     "<en>before, after, by the time, until then, already, just and never.</en>",
     [S("question-curious", at="làm thế nào", vol=0.3), S("whoosh-fast", at="ghi nhớ", vol=0.25),
      S("pop-message", at="before", vol=0.3), S("pop-message", at="after", vol=0.3), S("pop-message", at="by the time", vol=0.3),
      S("pop-message", at="until then", vol=0.3), S("pop-message", at="already", vol=0.3), S("pop-message", at="just", vol=0.3),
      S("pop-message", at="never", vol=0.3)]),
    ("signs-2", "mai-kinh.png",
     "Đặc biệt, hãy chú ý cấu trúc <en>by the time</en> cộng với một mệnh đề ở thì quá khứ đơn. "
     "Khi đó, hành động xảy ra trước thường được chia ở thì quá khứ hoàn thành.",
     [S("reverse-shimmer-swell", at="đặc biệt", vol=0.25), S("card-place", at="by the time", vol=0.32),
      S("pop-hand", at="quá khứ đơn", vol=0.3), S("confirm-bright", at="xảy ra trước", vol=0.28)]),
    ("signs-3", "mai-kinh.png",
     "Tuy nhiên, các em đừng chỉ nhìn vào từ khóa để xác định thì nhé! "
     "Hãy chú ý đến ngữ cảnh và thứ tự xảy ra của các hành động.",
     [S("error-buzzer-clean", at="đừng chỉ", vol=0.2), S("whoosh-swish-large", at="hãy chú ý", vol=0.25),
      S("pop-hand", at="ngữ cảnh", vol=0.3), S("pop-hand", at="thứ tự", vol=0.3)]),
    # ---- TỔNG KẾT + CTA (sheet row 36)
    ("recap", "mai-cay-thong.png",
     "Vậy là chúng ta đã cùng nhau chinh phục ba nội dung quan trọng của thì quá khứ hoàn thành. "
     "Đó là cấu trúc, cách dùng và dấu hiệu nhận biết.",
     [S("whoosh-deep", t=0.1, vol=0.22), S("confirm-bright", at="cấu trúc", vol=0.3), S("confirm-bright", at="cách dùng", vol=0.3),
      S("success-studio", at="dấu hiệu", vol=0.3)]),
    ("cta", "mai-qua-noel.png",
     "Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! Đừng quên theo dõi chị Mai để học thêm nhiều "
     "kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới!",
     [S("click-mouse-2", at="lưu video", vol=0.4), S("pop-message", at="theo dõi", vol=0.35), S("crowd-applause-short", at="kỳ thi", vol=0.18)]),
]

HTML = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<!-- generated by projects/mai-qkht-kurz/make_scenes.py — edit kit.js / scenes.js / make_scenes.py, not this file -->
<style>
  @font-face { font-family: 'Mont'; src: url('{{PROJECT}}/fonts/Montserrat.ttf') format('truetype'); font-weight: 100 900; }
  @font-face { font-family: 'Hand'; src: url('{{PROJECT}}/fonts/PatrickHand-Regular.ttf') format('truetype'); }
  @font-face { font-family: 'Be Vietnam Pro'; src: url('{{PROJECT}}/fonts/BeVietnamPro-Bold.ttf') format('truetype'); font-weight: 700 900; }
  html, body { margin: 0; overflow: hidden; }
</style>
</head>
<body>
<script>window.__PROJ_URL = '{{PROJECT}}';</script>
<script src="{{PROJECT}}/kit.js"></script>
<script src="{{PROJECT}}/scenes.js"></script>
<script src="{{PROJECT}}/scenes-form.js"></script>
<script src="{{PROJECT}}/scenes-use.js"></script>
<script src="{{PROJECT}}/scenes-signs.js"></script>
<script>KIT.run('%s');</script>
</body>
</html>
"""

BASE = {
    "template": "creative",
    "aspect": "9:16",
    "fps": 30,
    "music": {"file": "calm-synth.mp3", "volume": 0.12},
    "sfx": "studio",
    "brand": {"name": "Mai Tiếng Anh", "handle": "@mai.ting.anh"},
}


def scenes_json(ids=None):
    return [{"id": sid, "kind": "custom", "images": [{"path": f"media/stickers/{st}", "caption": st[:-4]}],
             "narration": nar, "sfx_cues": sfx} for sid, st, nar, sfx in SCENES if ids is None or sid in ids]


def main():
    (HERE / "custom").mkdir(exist_ok=True)
    for sid, *_ in SCENES:
        (HERE / "custom" / f"{sid}.html").write_text(HTML % sid, encoding="utf-8")
    order = ["title", "slug", "template", "aspect", "fps", "voice", "music", "sfx", "brand", "scenes"]
    final = {"title": "2 phút chinh phục thì Quá khứ hoàn thành", "slug": "mai-qkht-kurz", **BASE,
             "voice": {"provider": "studio", "name": "ngoc-huyen-2-0", "model": "voxcpm2", "style": "tiktok-viral", "rate": "+15%"},
             "scenes": scenes_json()}
    # Short holds after speech keep labels readable. These lengths land on both
    # the 12 fps preview and 30 fps master frame grids, including after rounding
    # to four decimals. min_duration never stretches or cuts a voice take.
    holds = {
        "hook": 13, "form-1": 7.8333, "form-2": 8, "form-3": 5.5, "note": 6.8333,
        "use-1": 9, "use-2": 4.5, "use-2b": 8.3333, "use-3": 10.3333,
        "signs-1": 9.5, "recap": 6.8333, "cta": 8.3333,
    }
    for scene in final["scenes"]:
        if scene["id"] in holds:
            scene["min_duration"] = holds[scene["id"]]
    draft = {"title": "2 phút chinh phục thì Quá khứ hoàn thành — bản nháp giọng Edge TẠM", "slug": "mai-qkht-kurz-nhap-giong-tam",
             **BASE, "voice": {"provider": "edge", "name": "hoaimy", "rate": "+10%"}, "scenes": scenes_json()}
    test = {"title": "2 phút chinh phục thì Quá khứ hoàn thành — thử 15 giây, giọng Edge TẠM", "slug": "mai-qkht-kurz-test15",
            **BASE, "voice": {"provider": "edge", "name": "hoaimy", "rate": "+10%"}, "scenes": scenes_json(["hook"])}
    for name, d in (("project.json", final), ("nhap-giong-tam.json", draft), ("test15.json", test)):
        (HERE / name).write_text(json.dumps({k: d[k] for k in order}, ensure_ascii=False, indent=2), encoding="utf-8")
    chars = sum(len(n.replace("<en>", "").replace("</en>", "")) for _, _, n, _ in SCENES)
    print(f"{len(SCENES)} scenes, {chars} chars of narration -> custom/*.html, project.json, nhap-giong-tam.json, test15.json")


if __name__ == "__main__":
    main()
