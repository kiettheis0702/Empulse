"""python soi.py ra.jpg [cột] [t0 t1 bước] — bảng khung có lớp phủ giao diện TikTok (gộp app và trang mở bằng link trên điện thoại; đặt PHU=0 để tắt)"""
import os,sys,io,base64,math;import render;from playwright.sync_api import sync_playwright;from PIL import Image,ImageDraw
with sync_playwright() as p:
    b,g=render.page(p);c=int(sys.argv[2]) if len(sys.argv)>2 else 7
    if len(sys.argv)>4:a,z,d=map(float,sys.argv[3:6]);ts=[a+i*d for i in range(int((z-a)/d+.001)+1)]
    elif len(sys.argv)>3:ts=[float(x) for x in sys.argv[3].split(',')]
    else:s=g.evaluate('SH.map(s=>s.t0)')+[g.evaluate('END')];ts=[a+(q-a)*.8 for a,q in zip(s,s[1:])]
    w=2100//c;h=w*16//9;S=Image.new('RGB',(c*w,math.ceil(len(ts)/c)*h))
    for k,t in enumerate(ts):
        im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(f'(renderAt({t}),cv.toDataURL("image/jpeg",.9))').split(',',1)[1]))).convert('RGB')
        if os.environ.get('PHU','1')!='0':
            d=ImageDraw.Draw(im,'RGBA');R=(255,60,160,60);[d.rectangle(q,fill=R) for q in((0,0,1080,297),(895,753,1080,1403),(0,1403,1080,1920),(0,297,48,1403),(1032,297,1080,753))]
        im=im.resize((w,h),Image.LANCZOS);ImageDraw.Draw(im).text((w*.7,4),f'{t:.2f}',fill='blue');S.paste(im,(k%c*w,k//c*h))
    S.save(sys.argv[1],quality=88);b.close()
