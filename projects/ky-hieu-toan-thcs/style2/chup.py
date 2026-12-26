"""python chup.py ra.jpg a1,a2,... [cột]"""
import sys,http.server,functools,threading,base64,io,pathlib,math
from playwright.sync_api import sync_playwright
from PIL import Image
R=pathlib.Path(__file__).parent
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(R)));threading.Thread(target=s.serve_forever,daemon=True).start()
ks=sys.argv[2].split(',');c=int(sys.argv[3]) if len(sys.argv)>3 else len(ks);w=2000//c if c>2 else 800;h=w*16//9
S=Image.new('RGB',(c*w+(c-1)*12,math.ceil(len(ks)/c)*(h+12)-12),'white')
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page()
    g.on('console',lambda m:'GPU stall' in m.text or print(m.text[:300]));g.on('pageerror',lambda e:print('LOI',e))
    g.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html');g.wait_for_function('window.ready===true',timeout=30000)
    for i,k in enumerate(ks):
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f"(draw('{k}'),document.getElementById('c').toDataURL('image/png'))").split(',')[1]))).convert('RGB');im.save(R/f'{k}.png');S.paste(im.resize((w,h),Image.LANCZOS),(i%c*(w+12),i//c*(h+12)))
    b.close()
S.save(sys.argv[1],quality=90)
