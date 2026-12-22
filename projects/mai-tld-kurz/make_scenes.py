"""Mai Tiếng Anh · Video 5 (thì Tương lai đơn, phong cách Kurzgesagt).

Writes from ONE scene list:
  custom/<id>.html        — tiny shells: fonts + kit.js + scenes.js + KIT.run(id)
  project.json            — final build, studio voice (Codex makes the voice)
  nhap-giong-tam.json     — draft with a TEMPORARY Edge voice (separate slug), for checking the visuals

Narration spelling (voice source of truth): guyl = WILL, guôn = WON'T, nót = NOT, ét / e ét / e đê = S/ES/ED,
vê = V, whole English sentences in <en>…</en>. kit.js maps these back to the written forms in the captions.
Run:  .venv\\Scripts\\python projects/mai-tld-kurz/make_scenes.py
"""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).resolve().parent

S = lambda type_, at=None, t=None, vol=0.4: {k: v for k, v in (("type", type_), ("volume", vol), ("at", at), ("t", t)) if v is not None}

SCENES = [
    ("hook", "mai-kinh.png",
     "Làm sao để ghi nhớ nhanh công thức và cách sử dụng thì tương lai đơn? Những dấu hiệu nào giúp em nhận biết chính xác "
     "thì này trong bài tập? Cùng chị Mai dành hai phút hệ thống lại toàn bộ kiến thức trọng tâm về thì tương lai đơn "
     "để ôn thi hiệu quả hơn nhé!",
     [S("double-hit-hook", t=0.05, vol=0.35), S("pop-hand", at="công thức", vol=0.32), S("pop-hand", at="cách sử dụng", vol=0.32),
      S("whoosh-fast", at="những dấu hiệu", vol=0.28), S("question-curious", at="nhận biết", vol=0.28),
      S("error-buzzer-clean", at="trong bài tập", vol=0.2), S("pop-rubber", at="cùng chị mai", vol=0.32),
      S("clock-countdown-3s", at="hai phút", vol=0.18), S("confirm-bright", at="hệ thống", vol=0.25),
      S("confirm-bright", at="kiến thức", vol=0.22), S("confirm-bright", at="trọng tâm", vol=0.22)]),
    ("form-1", "mai-kinh.png",
     "Đầu tiên là cấu trúc. Thì tương lai đơn có công thức chung là chủ ngữ, cộng Guyl, cộng động từ nguyên mẫu.",
     [S("pop-rubber", t=0.2, vol=0.3), S("sci-fi-powerup", at="thì tương lai", vol=0.2),
      S("pop-hand", at="chủ ngữ", vol=0.35), S("pop-hand", at="cộng", vol=0.35), S("confirm-bright", at="nguyên mẫu", vol=0.3)]),
    ("form-2", "mai-kinh.png",
     "Với câu khẳng định, ta có: ét, cộng Guyl, cộng vê nguyên mẫu. Với câu phủ định, các em thêm nót sau Guyl, "
     "tạo thành Guyl nót, viết tắt là guôn.",
     [S("confirm-bright", at="khẳng định", vol=0.28), S("pop-hand", at="ta có", vol=0.3),
      S("error-buzzer-clean", at="phủ định", vol=0.2), S("thud-dull", at="thêm", vol=0.35),
      S("suckback-vacuum", at="viết tắt", vol=0.3)]),
    ("form-3", "mai-kinh.png",
     "Còn với câu nghi vấn, đưa Guyl lên đầu câu, sau đó đến chủ ngữ và động từ nguyên mẫu.",
     [S("question-curious", at="nghi vấn", vol=0.3), S("whip-snap", at="đưa", vol=0.3),
      S("pop-rubber", at="đầu câu", vol=0.35), S("pop-hand", at="sau đó", vol=0.3), S("ding-notification", at="nguyên mẫu", vol=0.25)]),
    ("note", "mai-thuoc.png",
     "Các em lưu ý: Guyl được sử dụng với tất cả các chủ ngữ, và động từ phía sau luôn ở dạng nguyên mẫu. "
     "Không thêm ét, e ét hay e đê nhé!",
     [S("warning-alert", t=0.15, vol=0.2), S("pop-organic", at="tất cả", vol=0.3),
      S("pop-hand", at="động từ", vol=0.3), S("error-buzzer-clean", at="không thêm", vol=0.22)]),
    ("use-1", "mai-tui-xach.png",
     "Tiếp theo, các em hãy cùng chị Mai tìm hiểu ba cách dùng quan trọng của thì tương lai đơn nhé! Thứ nhất, diễn tả một hành động hoặc sự việc "
     "sẽ xảy ra trong tương lai.",
     [S("page-turn-crisp", t=0.15, vol=0.3), S("card-place", at="ba cách dùng", vol=0.35),
      S("ding-airplane", at="thứ nhất", vol=0.3), S("riser-short-1s", at="sẽ xảy ra", vol=0.2)]),
    ("use-1b", "mai-tui-xach.png",
     "Ví dụ: <en>I will visit my grandmother tomorrow</en>, có nghĩa là ngày mai tôi sẽ đến thăm bà.",
     [S("card-slide-1", at="ví dụ", vol=0.3), S("book-flip-1", at="tomorrow", vol=0.35), S("shimmer-aha", at="ngày mai", vol=0.3)]),
    ("use-2", "mai-kinh.png",
     "Thứ hai, diễn tả một quyết định được đưa ra ngay tại thời điểm nói. Ví dụ: <en>The phone is ringing. "
     "I will answer it</en>, điện thoại đang reo, tôi sẽ nghe máy.",
     [S("ding-airplane", at="thứ hai", vol=0.3), S("snap-studio", at="ngay tại", vol=0.35),
      S("ding-notification", at="the phone", vol=0.35), S("click-mouse-1", at="i will answer", vol=0.4)]),
    ("use-3", "mai-ban-hoc.png",
     "Thứ ba, diễn tả một lời hứa, lời đề nghị hoặc lời dự đoán về tương lai. Ví dụ: <en>I will help you with your "
     "homework.</en> Có nghĩa là tôi sẽ giúp bạn làm bài tập về nhà.",
     [S("ding-airplane", at="thứ ba", vol=0.3), S("pop-hand", at="lời hứa", vol=0.3), S("pop-hand", at="lời đề nghị", vol=0.3),
      S("pop-hand", at="lời dự đoán", vol=0.3), S("book-open", at="ví dụ", vol=0.35), S("success-studio", at="có nghĩa", vol=0.22)]),
    ("signs-1", "mai-kinh.png",
     "Vậy làm thế nào để nhận biết thì tương lai đơn? Các em hãy ghi nhớ những từ và cụm từ thường gặp như: "
     "<en>Tomorrow.</en> Ngày mai.",
     [S("question-curious", at="làm thế nào", vol=0.3), S("whoosh-fast", at="những từ", vol=0.3), S("card-place", at="tomorrow", vol=0.35)]),
    ("signs-2", "mai-kinh.png",
     "<en>Next week, next month, next year</en>, tuần tới, tháng tới, năm tới. <en>Soon</en>, sớm. "
     "<en>In the future</en>, trong tương lai. <en>Someday</en>, một ngày nào đó.",
     [S("whoosh-fast", at="next week", vol=0.25), S("whoosh-fast", at="next month", vol=0.22), S("whoosh-fast", at="next year", vol=0.22),
      S("whoosh-swish-large", at="soon", vol=0.25), S("whoosh-swish-large", at="in the future", vol=0.25), S("whoosh-swish-large", at="someday", vol=0.25)]),
    ("signs-3", "mai-kinh.png",
     "Đặc biệt, các em cần chú ý những cụm từ như <en>I think, I hope, I believe, probably and perhaps.</en> "
     "Đây cũng là những dấu hiệu thường xuất hiện trong câu diễn tả dự đoán về tương lai.",
     [S("reverse-shimmer-swell", at="đặc biệt", vol=0.25), S("pop-message", at="i think", vol=0.3), S("pop-message", at="i hope", vol=0.3),
      S("pop-message", at="i believe", vol=0.3), S("pop-message", at="probably", vol=0.3), S("pop-message", at="perhaps", vol=0.3),
      S("card-slide-1", at="dự đoán", vol=0.3)]),
    ("recap", "mai-kinh.png",
     "Vậy là chỉ trong hai phút, chúng ta đã nắm được cấu trúc, ba cách dùng và các dấu hiệu nhận biết thì tương lai đơn.",
     [S("confirm-bright", at="cấu trúc", vol=0.3), S("confirm-bright", at="ba cách dùng", vol=0.3),
      S("confirm-bright", at="dấu hiệu", vol=0.3), S("success-studio", at="tương lai đơn", vol=0.3)]),
    ("cta", "mai-cong-chua.png",
     "Hãy lưu video này lại để ôn tập và luyện tập thường xuyên nhé! Đừng quên theo dõi chị Mai để học thêm nhiều "
     "kiến thức tiếng Anh trung học cơ sở quan trọng và chinh phục các kỳ thi sắp tới!",
     [S("click-mouse-2", at="lưu video", vol=0.4), S("pop-message", at="theo dõi", vol=0.35), S("crowd-applause-short", at="kỳ thi", vol=0.18)]),
]

HTML = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<!-- generated by projects/mai-tld-kurz/make_scenes.py — edit kit.js / scenes.js / make_scenes.py, not this file -->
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


def scenes_json():
    return [{"id": sid, "kind": "custom", "images": [{"path": f"media/stickers/{st}", "caption": st[:-4]}],
             "narration": nar, "sfx_cues": sfx} for sid, st, nar, sfx in SCENES]


def main():
    (HERE / "custom").mkdir(exist_ok=True)
    for sid, *_ in SCENES:
        (HERE / "custom" / f"{sid}.html").write_text(HTML % sid, encoding="utf-8")
    final = {"title": "Bí kíp ghi nhớ thì tương lai đơn trong 2 phút", "slug": "mai-tld-kurz", **BASE,
             "voice": {"provider": "studio", "name": "ngoc-huyen-2-0", "model": "voxcpm2", "style": "tiktok-viral", "rate": "+15%"},
             "scenes": scenes_json()}
    draft = {"title": "Bí kíp ghi nhớ thì tương lai đơn trong 2 phút — bản nháp giọng Edge tạm", "slug": "mai-tld-kurz-nhap-giong-tam",
             **BASE, "voice": {"provider": "edge", "name": "hoaimy", "rate": "+10%"}, "scenes": scenes_json()}
    final = {k: final[k] for k in ["title", "slug", "template", "aspect", "fps", "voice", "music", "sfx", "brand", "scenes"]}
    draft = {k: draft[k] for k in ["title", "slug", "template", "aspect", "fps", "voice", "music", "sfx", "brand", "scenes"]}
    (HERE / "project.json").write_text(json.dumps(final, ensure_ascii=False, indent=2), encoding="utf-8")
    (HERE / "nhap-giong-tam.json").write_text(json.dumps(draft, ensure_ascii=False, indent=2), encoding="utf-8")
    words = sum(len(n.replace("<en>", "").replace("</en>", "").split()) for _, _, n, _ in SCENES)
    print(f"{len(SCENES)} scenes, {words} words of narration -> custom/*.html, project.json, nhap-giong-tam.json")


if __name__ == "__main__":
    main()
