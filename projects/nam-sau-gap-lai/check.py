from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
import base64,sys,io
root=Path(__file__).resolve().parents[2]
times=list(map(float,sys.argv[1:]))
w=426 if len(times)>4 else 670
h=round(w*9/16);cols=min(len(times),3 if len(times)>4 else 2)
board=Image.new("RGB",(w*cols,(h+18)*((len(times)+cols-1)//cols)),"#1c1238")
draw=ImageDraw.Draw(board)
with sync_playwright() as pw:
    b=pw.chromium.launch(headless=True,channel='chrome')
    p=b.new_page(viewport={'width':1920,'height':1080})
    p.on("pageerror",lambda e:print(str(e)))
    p.goto((root/'work/nam-sau-gap-lai/scenes/wish.html').as_uri())
    p.wait_for_function("window.__vgReady===true",timeout=15000)
    p.evaluate('async()=>await document.fonts.ready')
    for n,t in enumerate(times):
        r=p.evaluate("v=>{redraw(v); return document.querySelector('canvas').toDataURL('image/jpeg',.946).split(',')[1]}",t)
        im=Image.open(io.BytesIO(base64.b64decode(r)))
        x=n%cols*w;y=n//cols*(h+18)
        board.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,y+18))
        draw.text((x+3,y+1),f'{t:.2f} s','white')
    b.close()
board.save(root/'tmp/illust-596/boards.jpg',quality=94)
