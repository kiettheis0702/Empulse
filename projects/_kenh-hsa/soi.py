"""P=<slug> VOICE=… python soi.py: quét cả video 0,1 s/lần: chữ ngoài vùng an toàn, tràn ô, đè nhau, quá nhỏ, biến mất trước khi kịp đọc. Thoát 1 nếu có lỗi."""
import render as R,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b,g=R.page(p);end=g.evaluate('INFO().end');bad={};seen={}
    for t,hs in g.evaluate(f"(()=>{{const o=[];for(let t=0;t<{end};t+=.1)o.push([t,HITS(t)]);return o}})()"):
        for i,h in enumerate(hs):
            x0,y0,x1,y1,s,sc,tr,fs=h
            if x0<70 or x1>893 or y0<296 or y1>1403:bad.setdefault(('NGOÀI VÙNG',s,tuple(map(round,h[:4]))),t)
            if tr:bad.setdefault(('TRÀN Ô',s),t)
            if fs<19:bad.setdefault(('CHỮ NHỎ',s,fs),t)
            k=seen.setdefault((sc,s),[t,t]);k[1]=t
            for q in hs[i+1:]:
                if min(x1,q[2])-max(x0,q[0])>5 and min(y1,q[3])-max(y0,q[1])>6:bad.setdefault(('ĐÈ',s,q[4]),t)
    for (sc,s),(a,z) in seen.items():
        if z-a+.1<len(s)/17+.3 and not s.replace('.','').replace('/','').replace('%','').isdigit():bad.setdefault(('ĐỌC KHÔNG KỊP',s,round(z-a+.1,1)),a)
    for k,t in bad.items():print(f'{t:.1f}',*k)
    print('SẠCH' if not bad else f'{len(bad)} lỗi','· dài',round(end,1));b.close();sys.exit(bool(bad))
