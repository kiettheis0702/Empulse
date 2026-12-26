"""python scripts/render.py stills ra.jpg "t1,t2,..." [cột=6] [phủ=1]   bảng khung (phủ = vùng giao diện TikTok)
python scripts/render.py seq ra.mp4 [t0 t1] [số tiến trình=3]        dựng hình câm; VOICE=final|nhap, FPS, N (số mẫu/khung), W
python scripts/render.py info ra.json"""
import sys,os,io,json,base64,subprocess,threading,http.server,functools,math,time,pathlib,concurrent.futures as cf
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parents[1];WK=R.parents[1]/'work'/R.name;V=os.environ.get('VOICE','nhap');FPS=int(os.environ.get('FPS',30));W=int(os.environ.get('W',1080));H=W*16//9
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
class S0(http.server.ThreadingHTTPServer):request_queue_size=256;daemon_threads=True
def srv():
    s=S0(('127.0.0.1',0),functools.partial(Q,directory=str(R/'web')));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_address[1]
def page(p,n):
    b=p.chromium.launch(channel='msedge',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':W,'height':H});err=[]
    g.on('console',lambda m:'404' in m.text or 'GPU stall' in m.text or (err.append(m.text),print('[trang]',m.text[:400],flush=True),(any(x in m.text for x in('INIT','MISSING','ERR_')) and os._exit(3))));g.on('pageerror',lambda e:(print('[lỗi]',str(e)[:600],flush=True),os._exit(3)));g.on('response',lambda r:r.status>=400 and 'favicon' not in r.url and print('[thiếu]',r.url,flush=True))
    g.goto(f'http://127.0.0.1:{srv()}/index.html?v={V}&n={n}&w={W}&h={H}&fps={FPS}');g.wait_for_function('window.ready',timeout=60000);return b,g
grab=lambda g,t:base64.b64decode(g.evaluate(f"(renderAt({t}),document.getElementById('out').toDataURL('image/jpeg',.95))").split(',',1)[1])
def seg(a):
    i,f0,f1,n=a;out=WK/f'seg-{V}-{i}.mp4'
    with sync_playwright() as p:
        b,g=page(p,n);ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709','-c:v','libx264','-threads','3','-preset','fast','-crf','17','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(out)],stdin=subprocess.PIPE)
        for f in range(f0,f1):ff.stdin.write(grab(g,f/FPS))
        ff.stdin.close();ff.wait();b.close();assert ff.returncode==0
    return out
if __name__=='__main__':
    m=sys.argv[1];T0=time.time()
    if m=='info':
        with sync_playwright() as p:b,g=page(p,1);pathlib.Path(sys.argv[2]).write_text(json.dumps(g.evaluate('INFO()'),ensure_ascii=False),'utf8');b.close()
    elif m=='stills':
        from PIL import Image,ImageDraw
        ts=[float(x) for x in sys.argv[3].replace(' ',',').split(',') if x];c=int(sys.argv[4]) if len(sys.argv)>4 else 6;phu=len(sys.argv)<6 or sys.argv[5]!='0';w=2160//c;h=w*16//9;S=Image.new('RGB',(c*w,math.ceil(len(ts)/c)*h))
        with sync_playwright() as p:
            b,g=page(p,int(os.environ.get('N',4)))
            for k,t in enumerate(ts):
                im=Image.open(io.BytesIO(grab(g,t))).convert('RGB').resize((w,h),Image.LANCZOS);d=ImageDraw.Draw(im,'RGBA');q=w/1080
                if phu:[d.rectangle([v*q for v in r],fill=(255,60,160,60)) for r in((0,0,1080,297),(895,753,1080,1403),(0,1403,1080,1920),(0,297,48,1403),(1032,297,1080,753))]
                d.rectangle((w*.72,0,w,16),fill=(0,0,0,200));d.text((w*.74,2),f'{t:.2f}',fill='yellow');S.paste(im,(k%c*w,k//c*h))
            b.close()
        S.save(sys.argv[2],quality=88)
    else:
        a=[float(x) for x in sys.argv[3:5]];n=int(sys.argv[5]) if len(sys.argv)>5 else 3;N=int(os.environ.get('N',16))
        if len(a)<2:
            with sync_playwright() as p:b,g=page(p,1);a=[0,g.evaluate('INFO().end')];b.close()
        f0,f1=round(a[0]*FPS),round(a[1]*FPS);J=[(i,f0+(f1-f0)*i//n,f0+(f1-f0)*(i+1)//n,N) for i in range(n)]
        with cf.ProcessPoolExecutor(n) as ex:L=list(ex.map(seg,J))
        (WK/f'list-{V}.txt').write_text(''.join(f"file '{s.as_posix()}'\n" for s in L));subprocess.check_call(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(WK/f'list-{V}.txt'),'-c','copy',sys.argv[2]]);print(f1-f0,'khung')
    print(m,round(time.time()-T0,1),'s')
