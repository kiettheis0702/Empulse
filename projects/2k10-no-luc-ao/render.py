"""python render.py stills 1.2,3.4 [ra.jpg] | video ra.mp4 [workers]  — chạy bằng .venv của repo."""
import os,sys,base64,subprocess,pathlib,math,json,concurrent.futures as cf,io
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).parent.resolve();V=os.environ.get('VOICE','nhap');N=os.environ.get('NEN','');URL=(R/'web/index.html').as_uri()+'?v='+V+('&t='+N if N else '');WK=R.parents[1]/'work'/R.name/(V+('-'+N if N else ''));WK.mkdir(parents=True,exist_ok=True)
def page(p):
    b=p.chromium.launch(channel='chrome',args=['--allow-file-access-from-files']);g=b.new_page(viewport={'width':540,'height':960});errs=[]
    g.on('pageerror',lambda e:print('[JS]',e));g.on('console',lambda m:print('[page]',m.text));g.goto(URL);g.evaluate('ready');return b,g
def seg(a):
    i,f0,f1=a;out=WK/f'seg{i:02d}.mp4'
    with sync_playwright() as p:
        b,g=page(p);ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-threads','3','-preset','medium','-crf','15','-pix_fmt','yuv420p','-color_range','tv','-vf','scale=in_range=pc:out_range=tv',str(out)],stdin=subprocess.PIPE)
        for f in range(f0,f1): ff.stdin.write(base64.b64decode(g.evaluate(f'frame({f})').split(',',1)[1]))
        ff.stdin.close();ff.wait();b.close();assert ff.returncode==0
    return out
if __name__=='__main__':
    if sys.argv[1]=='stills':
        from PIL import Image,ImageDraw
        ts=[float(x) for x in sys.argv[2].split(',')];ims=[]
        with sync_playwright() as p:
            b,g=page(p)
            for t in ts: im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f'(renderAt({t}),cv.toDataURL("image/jpeg",.9))').split(',',1)[1])));ims.append(im)
            b.close()
        w=int(sys.argv[4]) if len(sys.argv)>4 else 360;c=min(len(ts),5);h=w*16//9;S=Image.new('RGB',(c*w,math.ceil(len(ts)/c)*h))
        for i,im in enumerate(ims):
            im=im.resize((w,h),Image.LANCZOS);ImageDraw.Draw(im).text((6,4),f'{ts[i]:.2f}',fill='red');S.paste(im,(i%c*w,i//c*h))
        S.save(sys.argv[3] if len(sys.argv)>3 else WK/'stills.jpg',quality=88)
    elif sys.argv[1]=='info':
        with sync_playwright() as p:
            b,g=page(p);print(json.dumps(g.evaluate('({end:END,total:TOTAL,shots:SH.map(s=>+s.t0.toFixed(3)),worlds:SH.map(s=>s.w),sfx:SFX,cues:CUE})'),ensure_ascii=False));b.close()
    else:
        n=int(sys.argv[3]) if len(sys.argv)>3 else 6
        with sync_playwright() as p: b,g=page(p);tot=g.evaluate('TOTAL');b.close()
        J=[(i,tot*i//n,tot*(i+1)//n) for i in range(n)]
        with cf.ProcessPoolExecutor(n) as ex: S=list(ex.map(seg,J))
        (WK/'list.txt').write_text(''.join(f"file '{s.as_posix()}'\n" for s in S));subprocess.check_call(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(WK/'list.txt'),'-c','copy',sys.argv[2]]);print(tot,'khung')
