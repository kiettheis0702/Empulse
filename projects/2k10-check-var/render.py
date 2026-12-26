"""python render.py <van|toan> stills 1,2.5 ra.jpg | anh thumb|cta ra.png | info ra.json | video ra.mp4 [workers]  (biến D=giây câu mở,giây câu 1)"""
import os,sys,base64,subprocess,pathlib,json,io,concurrent.futures as cf
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent.resolve();DE=sys.argv[1];URL=(R/'web/index.html').as_uri()+f"?de={DE}&d={os.environ.get('D','3.4,3')}";WK=R.parents[1]/'work'/R.name/DE;WK.mkdir(parents=True,exist_ok=True)
def page(p):
    b=p.chromium.launch(channel='chrome',args=['--allow-file-access-from-files']);g=b.new_page(viewport={'width':540,'height':960})
    g.on('pageerror',lambda e:print('[JS]',e));g.on('console',lambda m:print('[page]',m.text));g.goto(URL);g.evaluate('ready');return b,g
un=lambda s:base64.b64decode(s.split(',',1)[1])
def seg(a):
    i,f0,f1=a;out=WK/f'seg{i:02d}.mp4'
    with sync_playwright() as p:
        b,g=page(p);ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-threads','3','-preset','medium','-crf','16','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=in_range=pc:out_range=tv',str(out)],stdin=subprocess.PIPE)
        for f in range(f0,f1): ff.stdin.write(un(g.evaluate(f'frame({f})')))
        ff.stdin.close();ff.wait();b.close();assert ff.returncode==0
    return out
if __name__=='__main__':
    c=sys.argv[2]
    if c=='video':
        n=int(sys.argv[4]) if len(sys.argv)>4 else 4
        with sync_playwright() as p: b,g=page(p);tot=g.evaluate('TOTAL');b.close()
        with cf.ProcessPoolExecutor(n) as ex: S=list(ex.map(seg,[(i,tot*i//n,tot*(i+1)//n) for i in range(n)]))
        (WK/'list.txt').write_text(''.join(f"file '{s.as_posix()}'\n" for s in S));subprocess.check_call(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(WK/'list.txt'),'-c','copy',sys.argv[3]]);print(tot,'khung');sys.exit()
    with sync_playwright() as p:
        b,g=page(p)
        if c=='info': pathlib.Path(sys.argv[3]).write_text(json.dumps(g.evaluate('({end:END,t,sfx:SFX})')),'utf8')
        elif c=='anh': pathlib.Path(sys.argv[4]).write_bytes(un(g.evaluate(f"anh('{sys.argv[3]}')")))
        else:
            from PIL import Image,ImageDraw
            ts=[float(x) for x in sys.argv[3].split(',')];w=480;S=Image.new('RGB',(4*w,-(-len(ts)//4)*w*16//9))
            for i,t in enumerate(ts):
                im=Image.open(io.BytesIO(un(g.evaluate(f'(renderAt({t}),cv.toDataURL("image/jpeg",.9))'))));d=ImageDraw.Draw(im)
                if os.environ.get('VUNG'): d.rectangle((72,306,890,1400),outline='#00aaff',width=3)
                im=im.resize((w,w*16//9));ImageDraw.Draw(im).text((6,4),f'{t:.2f}',fill='red');S.paste(im,(i%4*w,i//4*w*16//9))
            S.save(sys.argv[4],quality=88)
        b.close()
