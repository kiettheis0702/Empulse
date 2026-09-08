"""Capture actual scene frames and collect basic browser layout checks."""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.render import Renderer

BATCH = Path(__file__).resolve().parent
manifest = json.loads((BATCH / "manifest.json").read_text(encoding="utf-8"))
font = ImageFont.truetype(str(ROOT / "templates/_shared/fonts/BeVietnamPro-Medium.ttf"), 22)
checks = []
with Renderer(1080, 1920, 30, preview=True) as renderer:
    for project in manifest:
        slug = project["slug"]
        report = json.loads((ROOT / "work" / slug / "build.json").read_text(encoding="utf-8"))
        out = BATCH / "review" / slug
        out.mkdir(parents=True, exist_ok=True)
        sheets = {name: Image.new("RGB", (1620, 2000), "#e8e8e8") for name in ("3s", "late")}
        for i, scene in enumerate(report["scenes"]):
            ctx, page = renderer._page(ROOT / "work" / slug / "scenes" / (scene["id"] + ".html"))
            try:
                for name, t in (("1s", 1), ("3s", 3), ("late", scene["duration"] - .65)):
                    page.evaluate("t => window.__seek(t)", t)
                    target = out / f"{scene['id']}-{name}.png"
                    page.screenshot(path=str(target), type="png")
                check = page.evaluate("""() => ({
                  images: [...document.images].map(i=>({loaded:i.complete && i.naturalWidth>0,src:i.getAttribute('src')?.slice(0,80)})),
                  overflow: [...document.querySelectorAll('h1,h2,h3,p,.title,.headline,.point,.verdict,.vg-sub-line')].filter(e=>{
                    const r=e.getBoundingClientRect(); return r.width>0 && r.height>0 && (r.left<0 || r.right>1081 || r.bottom>1921);
                  }).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.slice(0,110)}))
                })""")
                checks.append({"slug": slug, "scene": scene["id"], **check})
                for name, sheet in sheets.items():
                    screenshot = Image.open(out / f"{scene['id']}-{name}.png").convert("RGB")
                    x, y = (i % 3) * 540, (i // 3) * 1000
                    sheet.paste(screenshot, (x, y + 40))
                    ImageDraw.Draw(sheet).text((x + 10, y + 6), f"{i+1}. {scene['id']} @{name}", fill="#222222", font=font)
            finally:
                ctx.close()
        for name, sheet in sheets.items():
            sheet.save(BATCH / "review" / f"{slug}-{name}.jpg", quality=95)
        print(slug, "captured", flush=True)
(BATCH / "review" / "browser-checks.json").write_text(json.dumps(checks, ensure_ascii=False, indent=2), encoding="utf-8")
print("Image failures:", sum(not i["loaded"] for c in checks for i in c["images"]))
print("Viewport issues:", [(c["slug"], c["scene"], c["overflow"]) for c in checks if c["overflow"]])
