"""Đoạn chuyển động thử hướng áp phích phẳng, câu L16. python clip.py ra.mp4 [tờ-khung.jpg]"""
import sys,json,http.server,functools,threading,base64,subprocess,pathlib,io
from playwright.sync_api import sync_playwright
from PIL import Image
R=pathlib.Path(__file__).parent;P=R.parent
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(R)));threading.Thread(target=s.serve_forever,daemon=True).start()
L={l['id']:l for l in json.loads((P/'voice/ngoc-huyen.timing.json').read_text('utf8'))['lines']}['L16'];w=L['words'];O=L['start']-.45;D=L['end']-O+.55
t=lambda i:w[i]['start']-O
m=dict(t0=t(0)-.3,g0=t(11)-.08,r0=t(21)-.1,end=D,cap=[dict(a=t(0)-.05,b=t(11)-.05,s=['Dấu hợp là *gộp các phần tử*','của hai tập hợp,']),dict(a=t(11)-.05,b=t(21)-.05,s=['dấu giao là *phần tử chung*','của hai tập hợp,']),dict(a=t(21)-.05,b=99,s=['còn tập rỗng là tập hợp','*không có phần tử nào*.'])])
sh=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']);g=b.new_page();g.on('pageerror',lambda e:print('LOI',e))
    g.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html');g.wait_for_function('window.ready===true')
    ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-ss',str(O),'-t',str(D),'-i',str(P/'voice/ngoc-huyen.wav'),'-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',sys.argv[1]],stdin=subprocess.PIPE)
    N=int(D*30)
    for f in range(N):
        d=base64.b64decode(g.evaluate("([t,m])=>(clip(t,m),document.getElementById('c').toDataURL('image/jpeg',.95))",[f/30,m]).split(',')[1]);ff.stdin.write(d)
        if f%12==4:sh.append(Image.open(io.BytesIO(d)).convert('RGB').resize((248,441)))
    ff.stdin.close();ff.wait();b.close()
S=Image.new('RGB',(8*248,-(-len(sh)//8)*441));[S.paste(im,(i%8*248,i//8*441)) for i,im in enumerate(sh)];S.save(sys.argv[2])
print(N,'khung',round(D,2),'giây')
