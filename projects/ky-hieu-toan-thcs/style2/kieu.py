"""Video so 6 kiểu.  python kieu.py stills ra.jpg "t1,t2" [cột] | python kieu.py film|luoi ra.mp4 [tiến trình]"""
import sys,json,http.server,functools,threading,base64,subprocess,pathlib,io,math,concurrent.futures as cf,time
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent;P=R.parent;ROOT=P.parents[1];WK=ROOT/'work'/P.name/'kieu';WK.mkdir(parents=True,exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a):pass
L={l['id']:l for l in json.loads((P/'voice/ngoc-huyen.timing.json').read_text('utf8'))['lines']}['L16'];w=L['words'];O=L['start']-.45;D=round((L['end']-O+.5)*30)/30
t=lambda i:w[i]['start']-O
m=dict(t0=t(0)-.3,g0=t(11)-.08,r0=t(21)-.1,end=D,cap=[dict(a=t(0)-.05,b=t(11)-.05,s=['Dấu hợp là *gộp các phần tử*','của hai tập hợp,']),dict(a=t(11)-.05,b=t(21)-.05,s=['dấu giao là *phần tử chung*','của hai tập hợp,']),dict(a=t(21)-.05,b=99,s=['còn tập rỗng là tập hợp','*không có phần tử nào*.'])])
HAM='luoi' if 'luoi' in sys.argv else 'film'
HK=1.9;SEG=HK+D;END=SEG if HAM=='luoi' else 6*SEG+4
def page(p):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(R)));threading.Thread(target=s.serve_forever,daemon=True).start()
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page();g.on('pageerror',lambda e:print('LOI',e,flush=True));g.on('console',lambda c:c.type=='error' and '404' not in c.text and print(c.text[:300],flush=True))
    g.goto(f'http://127.0.0.1:{s.server_address[1]}/kieu.html#{HAM}');g.wait_for_function('window.ready===true');return b,g
grab=lambda g,t:base64.b64decode(g.evaluate("([t,m])=>(window[location.hash.slice(1)||'film'](t,m),document.getElementById('c').toDataURL('image/jpeg',.95))",[t,m]).split(',')[1])
def seg(a):
    i,f0,f1,h=a;global HAM;HAM=h;o=WK/f'{HAM}{i:02d}.mp4'
    with sync_playwright() as p:
        b,g=page(p);ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709','-c:v','libx264','-threads','3','-crf','17','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(o)],stdin=subprocess.PIPE)
        for f in range(f0,f1):ff.stdin.write(grab(g,f/30))
        ff.stdin.close();ff.wait();b.close();assert ff.returncode==0
    return o
if __name__=='__main__':
    T0=time.time()
    if sys.argv[1]=='stills':
        from PIL import Image
        ts=[float(eval(x,{'S':SEG,'H':HK,**m})) for x in sys.argv[3].split(',')];c=int(sys.argv[4]);W=1980//c;h=W*16//9;S=Image.new('RGB',(c*W,-(-len(ts)//c)*h))
        with sync_playwright() as p:
            b,g=page(p);[S.paste(Image.open(io.BytesIO(grab(g,x))).convert('RGB').resize((W,h),Image.LANCZOS),(i%c*W,i//c*h)) for i,x in enumerate(ts)];b.close()
        S.save(sys.argv[2],quality=88)
    else:
        n=int(sys.argv[3]);N=round(END*30);J=[(i,N*i//n,N*(i+1)//n,HAM) for i in range(n)]
        with cf.ProcessPoolExecutor(n) as x:A=list(x.map(seg,J))
        (WK/f'{HAM}.txt').write_text(''.join(f"file '{q.as_posix()}'\n" for q in A));subprocess.check_call(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(WK/f'{HAM}.txt'),'-c','copy',sys.argv[2]]);print(N,'khung',END)
    print(f'{time.time()-T0:.0f}s')
