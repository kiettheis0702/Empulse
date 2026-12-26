"""python soi.py — quét cả video: chữ ngoài vùng an toàn, chữ đè chữ"""
import render as R
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b,g=R.page(p);end=g.evaluate('INFO().end');bad={}
    H=g.evaluate(f"(()=>{{const o=[];for(let t=0;t<{end};t+=.1)o.push([t,HITS(t)]);return o}})()")
    for t,hs in H:
        for h in hs:
            if h[4]=='KHÍT!' or h[0]==h[1]==0: continue
            if h[0]<70 or h[2]>892 or h[1]<300 or h[3]>1400: bad.setdefault(('ngoài vùng',h[4],tuple(round(v) for v in h[:4])),t)
        for i,a in enumerate(hs):
            for q in hs[i+1:]:
                if a[4]!=q[4] and min(a[2],q[2])-max(a[0],q[0])>6 and min(a[3],q[3])-max(a[1],q[1])>9: bad.setdefault(('đè',a[4],q[4]),t)
    for k,t in bad.items(): print(f'{t:.1f}',k)
    print('xong',len(H),'mốc, cuối',end);b.close()
