"""VOICE=final|nhap  python render.py stills ra.jpg "t1,t2" [cột=6] [phủ=1] | sheet ra.jpg t0 t1 bước [cột] | seq ra.mp4 [tiến trình=4] | info ra.json"""
import sys,os,io,json,base64,subprocess,threading,http.server,functools,math,time,pathlib,concurrent.futures as cf
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent;V=os.environ.get('VOICE','nhap');WK=R.parents[1]/'work'/R.name/V;WK.mkdir(parents=True,exist_ok=True);FPS=30;AA=os.environ.get('AA','1.5');PG=os.environ.get('PG','index.html')
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a):pass
class S0(http.server.ThreadingHTTPServer):request_queue_size=256;daemon_threads=True
def srv():
    s=S0(('127.0.0.1',0),functools.partial(Q,directory=str(R/'web')));threading.Thread(target=s.serve_forever,daemon=True).start();return s.server_address[1]
def page(p):
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':540,'height':960})
    g.on('console',lambda m:'GPU stall' in m.text or 'favicon' in m.text or '404' in m.text or print('[trang]',m.text[:400],flush=True));g.on('pageerror',lambda e:(print('[lỗi]',str(e)[:700],flush=True),os._exit(3)))
    g.goto(f'http://127.0.0.1:{srv()}/{PG}?v={V}&aa={AA}');g.wait_for_function('window.ready===true',timeout=60000);return b,g
grab=lambda g,t:base64.b64decode(g.evaluate(f"(renderAt({t}),document.getElementById('c').toDataURL('image/jpeg',.95))").split(',',1)[1])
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
    elif m in('stills','sheet'):
        from PIL import Image,ImageDraw
        if m=='sheet':
            a,z,d=map(float,sys.argv[3:6]);ts=[a+i*d for i in range(int((z-a)/d+.001)+1)];c=int(sys.argv[6]) if len(sys.argv)>6 else 7;phu=os.environ.get('PHU','1')!='0'
        else:ts=[float(x) for x in sys.argv[3].split(',')];c=int(sys.argv[4]) if len(sys.argv)>4 else 6;phu=len(sys.argv)<6 or sys.argv[5]!='0'
        c=min(c,len(ts));w=min(1080,2100//c);h=w*16//9;S=Image.new('RGB',(c*w,math.ceil(len(ts)/c)*h))
        with sync_playwright() as p:
            b,g=page(p)
            for k,t in enumerate(ts):
                im=Image.open(io.BytesIO(grab(g,t))).convert('RGB').resize((w,h),Image.LANCZOS);d=ImageDraw.Draw(im,'RGBA');q=w/1080
                if phu:[d.rectangle([v*q for v in r],fill=(0,0,0,70)) for r in((0,0,1080,297),(895,753,1080,1403),(0,1403,1080,1920),(0,297,48,1403),(1032,297,1080,753))]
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
