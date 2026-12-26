"""P=<slug> VOICE=<nhap|hai-dang> python render.py stills ra.jpg "t1,t2" [cột] | sheet ra.jpg t0 t1 bước [cột] | full ra.png t | seq ra.mp4 [tiến trình=4] | info ra.json     PHU=0 bỏ lớp vùng TikTok che"""
import sys,os,io,json,base64,subprocess,threading,http.server,functools,math,time,pathlib,concurrent.futures as cf
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2];SL=os.environ['P'];V=os.environ.get('VOICE','nhap');WK=ROOT/'work'/SL/V;WK.mkdir(parents=True,exist_ok=True);FPS=int(os.environ.get('FPS','60'))
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a):pass
    def end_headers(s):s.send_header('Cache-Control','no-store');super().end_headers()
class S0(http.server.ThreadingHTTPServer):request_queue_size=256;daemon_threads=True
def srv():
    s=S0(('127.0.0.1',0),functools.partial(Q,directory=str(ROOT/'projects')));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_address[1]
def page(p):
    b=p.chromium.launch(channel='chrome');g=b.new_page(viewport={'width':1080,'height':1920})
    g.on('console',lambda m:'favicon' in m.text or '404' in m.text or print('[trang]',m.text[:400],flush=True));g.on('pageerror',lambda e:(print('[lỗi]',str(e)[:900],flush=True),os._exit(3)))
    g.on('response',lambda r:r.status>=400 and 'favicon' not in r.url and print('[thiếu]',r.url,flush=True))
    g.goto(f'http://127.0.0.1:{srv()}/_kenh-hsa/index.html?p={SL}&v={V}');g.wait_for_function('window.ready===true',timeout=60000);g.cdp=g.context.new_cdp_session(g);return b,g
def grab(g,t,q=95):
    g.evaluate(f'renderAt({t})');return base64.b64decode(g.cdp.send('Page.captureScreenshot',{'format':'jpeg','quality':q,'optimizeForSpeed':True})['data'])
def seg(a):
    i,f0,f1=a;out=WK/f'seg{i:02d}.mp4'
    with sync_playwright() as p:
        b,g=page(p);ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709','-c:v','libx264','-threads','3','-preset','medium','-crf','16','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(out)],stdin=subprocess.PIPE)
        for f in range(f0,f1):ff.stdin.write(grab(g,f/FPS))
        ff.stdin.close();ff.wait();b.close();assert ff.returncode==0
    return out
if __name__=='__main__':
    m=sys.argv[1];T0=time.time()
    if m=='info':
        with sync_playwright() as p:b,g=page(p);pathlib.Path(sys.argv[2]).write_text(json.dumps(g.evaluate('INFO()'),ensure_ascii=False),'utf8');b.close()
    elif m=='full':
        with sync_playwright() as p:b,g=page(p);g.evaluate(f'renderAt({sys.argv[3]})');g.screenshot(path=sys.argv[2]);b.close()
    elif m in('stills','sheet'):
        from PIL import Image,ImageDraw
        if m=='sheet':
            a,z,d=map(float,sys.argv[3:6]);ts=[a+i*d for i in range(int((z-a)/d+.001)+1)];c=int(sys.argv[6]) if len(sys.argv)>6 else 7
        else:ts=[float(x) for x in sys.argv[3].split(',')];c=int(sys.argv[4]) if len(sys.argv)>4 else 5
        phu=os.environ.get('PHU','1')!='0';c=min(c,len(ts));w=min(1080,2100//c);h=w*16//9;S=Image.new('RGB',(c*w,math.ceil(len(ts)/c)*h))
        with sync_playwright() as p:
            b,g=page(p)
            for k,t in enumerate(ts):
                im=Image.open(io.BytesIO(grab(g,t))).convert('RGB').resize((w,h),Image.LANCZOS);d=ImageDraw.Draw(im,'RGBA');q=w/1080
                if phu:[d.rectangle([v*q for v in r],outline=(255,60,60,160)) for r in((0,0,1080,297),(895,753,1080,1403),(0,1403,1080,1920))]
                d.text((w*.8,2),f'{t:.2f}',fill='white');S.paste(im,(k%c*w,k//c*h))
            b.close()
        S.save(sys.argv[2],quality=88)
    else:
        n=int(sys.argv[3]) if len(sys.argv)>3 else 4
        with sync_playwright() as p:b,g=page(p);tot=math.ceil(g.evaluate('INFO().end')*FPS);b.close()
        J=[(i,tot*i//n,tot*(i+1)//n) for i in range(n)]
        with cf.ProcessPoolExecutor(n) as x:S=list(x.map(seg,J))
        (WK/'list.txt').write_text(''.join(f"file '{s.as_posix()}'\n" for s in S));subprocess.check_call(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(WK/'list.txt'),'-c','copy',sys.argv[2]]);print(tot,'khung')
    print(f'{time.time()-T0:.0f}s')
