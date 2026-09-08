"""Generate a local player gallery and a contact sheet for the four samples."""
import html
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
BATCH = Path(__file__).resolve().parent
OUT = ROOT / "output"
ASSETS = OUT / "director-showcase-assets"
ASSETS.mkdir(exist_ok=True)
manifest = json.loads((BATCH / "manifest.json").read_text(encoding="utf-8"))
details = [
    ("Khoa học · Bảng vẽ tay", "Thép chìm, tàu thép lại nổi?", "Nét bút xuất hiện từng bước, sơ đồ và giọng nam giải thích.", "buoyancy-3s.png", "#73d2c0"),
    ("Công nghệ · Nhân vật", "SSD và HDD khác nhau thế nào?", "Nhân vật hoạt hình nói, đổi biểu cảm và đối chiếu hai cột.", "inside-late.png", "#f2b591"),
    ("Địa lý · Bản đồ", "Suez: lối tắt giữa hai biển", "Zoom bản đồ, tô quốc gia, so sánh hành trình và mốc lịch sử.", "where-late.png", "#70d6d0"),
    ("Tản văn · Cinematic", "Một chút chậm giữa ngày dài", "Ảnh AI chuyển động chậm, tông phim ấm và giọng nữ nhẹ.", "forest-3s.png", "#e6cca0"),
]
font = ImageFont.truetype(str(ROOT / "templates/_shared/fonts/BeVietnamPro-SemiBold.ttf"), 25)
overview = Image.new("RGB", (1440, 720), "#0d1720")
draw = ImageDraw.Draw(overview)
cards = []
for i, (p, detail) in enumerate(zip(manifest, details)):
    style, title, description, shot, accent = detail
    slug = p["slug"]
    report = json.loads((ROOT / "work" / slug / "build.json").read_text(encoding="utf-8"))
    duration = round(report["total"])
    frame = Image.open(BATCH / "review" / slug / shot).convert("RGB")
    frame.save(ASSETS / (slug + ".jpg"), quality=95)
    overview.paste(frame.resize((342, 608), Image.Resampling.LANCZOS), (i * 360 + 9, 92))
    a, b = style.split(" · ")
    draw.text((i * 360 + 18, 14), f"{i+1}. {a.upper()}", font=font, fill=accent)
    draw.text((i * 360 + 18, 48), b, font=font, fill="#f7fafc")
    cards.append(f'''<article style="--accent:{accent}">
      <div class="tag">{i+1:02d} / {html.escape(style)}</div>
      <video controls playsinline preload="metadata" poster="director-showcase-assets/{slug}.jpg" aria-label="{html.escape(title)}">
        <source src="{slug}.mp4" type="video/mp4">
      </video>
      <div class="body"><h2>{html.escape(title)}</h2><p>{html.escape(description)}</p>
      <div class="foot"><span>{duration} giây · 6 cảnh</span><a href="{slug}.mp4" download>Tải MP4 ↗</a></div>
      <div class="links"><a href="{slug}.srt" download>Phụ đề SRT</a><a href="../projects/{slug}/DIRECTOR.md">Kịch bản &amp; nguồn</a></div></div>
    </article>''')
overview.save(OUT / "director-showcase.jpg", quality=95)
page = '''<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>4 phong cách video — Director Showcase</title>
<style>
@font-face{font-family:Be;src:url('../templates/_shared/fonts/BeVietnamPro-Regular.ttf')}@font-face{font-family:Be;src:url('../templates/_shared/fonts/BeVietnamPro-SemiBold.ttf');font-weight:600}
*{box-sizing:border-box}body{margin:0;background:#0b131b;color:#f7fafc;font-family:Be,system-ui,sans-serif}main{max-width:1580px;padding:40px 28px 28px;margin:auto}
.eyebrow{color:#91c9bb;font-size:12px;letter-spacing:.18em;text-transform:uppercase}h1{font-size:clamp(28px,4vw,44px);letter-spacing:-.04em;margin:12px 0 10px;font-weight:600}.intro{max-width:850px;color:#aebbca;line-height:1.8;font-size:14px;margin-bottom:26px}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}article{border:1px solid #283640;border-radius:15px;overflow:hidden;background:#121f2a}.tag{padding:14px 15px;font-size:12px;color:var(--accent);border-top:3px solid var(--accent)}video{display:block;width:100%;aspect-ratio:9/16;background:#000;object-fit:contain}.body{padding:17px}h2{font-size:17px;line-height:1.5;margin:0 0 9px;min-height:51px}p{font-size:12px;line-height:1.7;color:#adbdcc;margin:0 0 16px;min-height:42px}.foot{display:flex;justify-content:space-between;gap:10px;font-size:11px;align-items:center;color:#adbdcc}a{color:var(--accent,#91c9bb);text-decoration:none}a:hover{text-decoration:underline}a:focus-visible,video:focus-visible{outline:2px solid #91c9bb;outline-offset:3px}.links{display:flex;gap:14px;font-size:10px;margin-top:15px;padding-top:12px;border-top:1px solid #293742}footer{color:#91a3b3;font-size:11px;line-height:1.8;margin-top:25px}footer a{color:#bfd6d0}
@media(max-width:1000px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:560px){main{padding:25px 17px}.grid{grid-template-columns:1fr;gap:24px}video{max-height:75vh}h2,p{min-height:0}}
</style></head><body><main>
<div class="eyebrow">Gen Video / Chế độ đạo diễn</div><h1>Một bộ công cụ. Bốn cách kể chuyện.</h1>
<div class="intro">Bấm phát từng video để so sánh hình ảnh, nhịp dựng và giọng kể. Cả bốn bản đều ở định dạng dọc Full HD 1080 × 1920, 30 fps, có giọng tiếng Việt, phụ đề và nhạc nền.</div>
<div class="grid">''' + "\n".join(cards) + '''</div>
<footer>Ảnh minh họa được tạo bằng AI. Mẫu cinematic dùng ảnh có chuyển động pan/zoom. Nhạc nền là các bản tổng hợp sẵn có trong dự án.<br><a href="../projects/director-showcase-20260908/IMAGE_PROMPTS.md">Xem bộ prompt ảnh</a> · <a href="director-showcase.jpg" download>Tải ảnh tổng quan</a></footer>
</main><script>document.querySelectorAll('video').forEach(video=>video.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause()})));</script></body></html>'''
(OUT / "director-showcase.html").write_text(page, encoding="utf-8")
print(OUT / "director-showcase.html")
print(OUT / "director-showcase.jpg")
