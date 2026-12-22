from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import base64,io,sys
root=Path(__file__).resolve().parents[2]
ts=list(map(float,sys.argv[1:]))
with sync_playwright() as pw:
 b=pw.chromium.launch(channel="chrome",headless=True)
 page=b.new_page(viewport={"width":1080,"height":1920})
 page.on("pageerror",lambda e: print(str(e)))
 page.goto((root/'work/tia-nang-cuoi/scenes/sunny.html').as_uri())
 page.wait_for_function("window.__vgReady===true",timeout=6500)
 page.evaluate("""async()=>{for (let w of [600,700,800,900]) await document.fonts.load(w+' 70px "Be Vietnam Pro"','MẶT TRỜI');await document.fonts.ready}""")
 w=260;h=round(w*16/9);cols=min(len(ts),5)
 sheet=Image.new('RGB',(w*cols,(h+18)*((len(ts)+cols-1)//cols)),'#1b1930')
 d=ImageDraw.Draw(sheet)
 for n,t in enumerate(ts):
  buff=base64.b64decode(page.evaluate("t=>{window.paintBeach(t);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]}",t))
  im=Image.open(io.BytesIO(buff));x=n%cols*w;y=n//cols*(h+18);sheet.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y+18))
  d.text((x+6,y+1),str(t),'white')
 sheet.save(root/'tmp/tia-nang-preview.jpg',quality=95)
 b.close()
