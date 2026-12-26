"""Phần giấy riêng của phim này, viết trên collage.py (skill paper-collage-film của @Aygramm_)."""
import json,os,textwrap
from collage import *
F='web/fonts/';W='C:/Windows/Fonts/'
SP=[None,F+'BeVietnamPro-Black.ttf',W+'palab.ttf',W+'bahnschrift.ttf',W+'timesbd.ttf',W+'seguibl.ttf',F+'Lalezar-Regular.ttf',W+'courbd.ttf']
def font(p,s):
    f=ImageFont.truetype(p,s)
    if 'bahn' in p:f.set_variation_by_name('Bold Condensed')
    if 'Playfair' in p:f.set_variation_by_axes([900])
    return f
def _cat(im,name,pad,seed,j0=.12,j1=.7):
    """cắt 4 nhát kéo quanh một mẩu giấy in"""
    a=np.array(im).astype(np.float32);h,w=a.shape[:2];a+=noise(h,w,(30,4,2),seed)[...,None]*11
    r=np.random.default_rng(seed);j=lambda:int(r.integers(2,max(4,int(pad*j1))))
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array([(j(),j()),(w-j(),j()),(w-j(),h-j()),(j(),h-j())])],255,cv2.LINE_AA);sv(a,m,name)
def chu(text,pre,size=420,seed=0):
    """chữ cắt rời từng con, đủ dấu"""
    LK=[(SP[2],PAPER,INK),(SP[1],INK,PAPER),(SP[3],RED,PAPER),(SP[4],PAPER,INK),(SP[6],INK,PAPER),(SP[5],PAPER,RED)]
    for i,ch in enumerate(text.replace(' ','')):
        p,b,k=LK[(i+len(text)+seed)%6];f=font(p,size);x0,y0,x1,y1=f.getbbox(ch);m=int(size*.13)
        x1=max(x1,x0+int(size*.3));im=Image.new('RGB',(x1-x0+2*m,y1-y0+2*m),b);ImageDraw.Draw(im).text((m-x0,m-y0),ch,font=f,fill=k);_cat(im,f'{pre}{i}',m,500+i+seed+ord(pre[0]))
def dai(text,name,st=0,size=150,ft=1,seed=0,w=None):
    """một dải giấy in cả cụm chữ. st 0 giấy/mực, 1 mực/giấy, 2 đỏ/giấy, 3 giấy/đỏ. '|' xuống dòng"""
    b,k=[(PAPER,INK),(INK,PAPER),(RED,PAPER),(PAPER,RED)][st];f=font(SP[ft],size);L=text.split('|');m=int(size*.28);bb=[(q[0],q[1],q[2]+(int(size*1.06)-f.getlength('★ ') if s[0]=='★' else 0),q[3]) for s in L for q in [f.getbbox(s)]];lh=int(size*1.22);a,d=f.getmetrics()
    y0=min(b_[1] for b_ in bb[:1]);y1=bb[-1][3];W_=int(max(q[2]-q[0] for q in bb))+2*m;H_=(len(L)-1)*lh+y1-y0+2*m;im=Image.new('RGB',(W_,H_),b);D=ImageDraw.Draw(im)
    for i,s in enumerate(L):
        x=(W_-(bb[i][2]-bb[i][0]))//2-bb[i][0]
        if s[0]=='★':
            r=size*.42;cx,cy=m+r,m-y0+a*.66+i*lh;D.polygon([(cx+(r if q%2==0 else r*.4)*np.sin(q*np.pi/5),cy-(r if q%2==0 else r*.4)*np.cos(q*np.pi/5)) for q in range(10)],fill=(247,196,38));s=s[2:];x=m+r*2+size*.22
        D.text((x,m-y0+i*lh),s,font=f,fill=k)
    _cat(im,name,m,900+sum(map(ord,name))+seed,j1=.5)
# ---------- bản đồ
NU=json.loads(open('raw/nuoc.js',encoding='utf8').read().split('=',1)[1].split(';\n')[0].rstrip().rstrip(';'))
def pj(lo,la,k,ox,oy):return ((lo-102.1)*k*.956+ox,(23.45-la)*k+oy)
DAO=[(111.6,16.5,.17),(112.3,16.9,.15),(112.75,16.35,.13),(111.2,15.8,.11),(112.4,15.95,.09),(114.3,11.4,.13),(114.35,10.35,.16),(112.95,8.65,.13),(111.95,8.65,.1),(113.3,9.6,.12),(114.7,9.7,.12),(115.7,10.7,.11),(115.8,8.9,.1),(113.8,7.9,.1)]
def hinh(ma,h,w,k,ox,oy,dao=True):
    m=np.zeros((h,w),np.uint8)
    for p in NU[ma]:cv2.fillPoly(m,[np.array([pj(p[i],p[i+1],k,ox,oy) for i in range(0,len(p),2)]).round().astype(np.int32)],255)
    if dao and ma=='VNM':
        for lo,la,r in DAO:cv2.circle(m,tuple(int(v) for v in pj(lo,la,k,ox,oy)),int(r*k*.95),255,-1)
    return m
PW_,PH_=1716,2288;KD=PW_*.93/((115.95-102.1)*.956)      # áp phích 2.4 x 3.2
OX,OY=PW_*.035,(PH_-14.95*KD)/2
def xe(img,pre):
    """áp phích -> full / piece / hole / back, đường xé theo hình Việt Nam (đất liền, Hoàng Sa, Trường Sa)"""
    im=img.astype(np.float32);h,w=im.shape[:2];b=(hinh('VNM',h,w,KD,OX,OY)>0).astype(np.uint8)
    d=cv2.distanceTransform(1-b,2,5)-cv2.distanceTransform(b,2,5)-15
    d=np.maximum(np.maximum(np.maximum(d,x_(w,h)-(w-20)),20-x_(w,h)),0*d-999)+noise(h,w,(60,22),11)*9+noise(h,w,(9,4),12)*4
    w1=np.clip(9+noise(h,w,(110,40),13)*12,3,30)+noise(h,w,(7,3),14)*3;w2=np.clip(11+noise(h,w,(120,45),15)*13,4,34)+noise(h,w,(7,3),16)*3
    fib=np.clip(236+noise(h,w,(5,2),17)*16,190,255)[...,None]*np.array((1,.985,.95));pa=aa(w1-d)[...,0]*255
    sv(im*aa(-d)+fib*(1-aa(-d)),pa,pre+'piece');sv(im*aa(d)+fib*(1-aa(d)),aa(d+w2)[...,0]*255,pre+'hole');sv(im,np.full((h,w),255),pre+'full')
    g=cv2.cvtColor(img.astype(np.uint8),cv2.COLOR_RGB2GRAY);sv(np.clip(226+noise(h,w,(4,2),18)*8-(255-cv2.GaussianBlur(g,(0,0),6).astype(np.float32))*.08,0,255)[...,None]*np.array((1,.965,.89)),pa,pre+'back')
def x_(w,h):return np.mgrid[0:h,0:w][1].astype(np.float32)
def phu(g,w,h):
    s=max(w/g.shape[1],h/g.shape[0]);g=cv2.resize(g,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC);y=(g.shape[0]-h)//2;x=(g.shape[1]-w)//2;return g[y:y+h,x:x+w]
def apphich(src,pre,box=None,gam=.85,vien=46):
    g=phu(grey(src,box),PW_-2*vien,PH_-2*vien);k=halftone(lev(cv2.GaussianBlur(g,(0,0),1.6),gam=gam),9,mix=.5);o=np.tile(np.array(PAPER,np.uint8),(PH_,PW_,1));o[vien:-vien,vien:-vien]=k;xe(o,pre)
def to_vn(name,mau,h=2100,vien=16,sao=False,ma='VNM',nhan=None):
    """mảnh bìa cắt theo hình nước"""
    k=h/14.95;ox=40 if ma=='VNM' else 40+int(2.2*k*.956);w=int(k*.956*14.4)+80+ox;m=hinh(ma,h+80,w,k,ox,40)
    o=cv2.dilate(m,cv2.getStructuringElement(2,(2*vien-1,)*2));cs,_=cv2.findContours(o,cv2.RETR_EXTERNAL,1);al=np.zeros_like(m)
    for c in cs:cv2.fillPoly(al,[cv2.approxPolyDP(c,2.2,True)],255,cv2.LINE_AA)
    H,Wd=m.shape;c=flat(mau,H,Wd,41,12);e=cv2.GaussianBlur(m,(0,0),1.2)[...,None]/255.;rgb=c*e+CREAM*(1-e);im=Image.fromarray(rgb.clip(0,255).astype(np.uint8));D=ImageDraw.Draw(im)
    if nhan:
        for t,lo,la,s,co in nhan:x,y=pj(lo,la,k,ox,40);D.text((x,y),t,font=font(SP[1],s),fill=co,anchor='mm')
    a=np.array(im);ys,xs=np.where(al>0);b=(xs.min(),ys.min(),xs.max()+1,ys.max()+1);sv(a[b[1]:b[3],b[0]:b[2]],al[b[1]:b[3],b[0]:b[2]],name);return [int(v) for v in(b[0]-ox,b[1]-40,b[2]-ox,b[3]-40)],k
def da_giac(name,pts,mau,s=700,vien=16,net=0):
    m=np.zeros((s,s),np.uint8);cv2.fillPoly(m,[(np.array(pts)*s).astype(np.int32)],255);al=cv2.dilate(m,cv2.getStructuringElement(2,(2*vien-1,)*2));e=cv2.GaussianBlur(m,(0,0),1)[...,None]/255.;sv(flat(mau,s,s,71,10)*e+CREAM*(1-e),al,name)
def canh(n,r0,r1,ph=-np.pi/2,c=.5):return [(c+(r0 if i%2==0 else r1)*np.cos(ph+i*np.pi/n),c+(r0 if i%2==0 else r1)*np.sin(ph+i*np.pi/n)) for i in range(2*n)]
def trang(name,text,seed,size=34,w=1000,h=1300,tieu=None):
    """trang bài học xé ra: chữ là chính lời của tài liệu"""
    im=Image.new('RGB',(w,h),(233,225,206));D=ImageDraw.Draw(im);y=60
    if tieu:
        f=font(SP[2],84)
        for s in tieu.split('|'):D.text((60,y),s,font=f,fill=INK);y+=100
        D.line((60,y+6,w-60,y+6),fill=INK,width=5);y+=36
    f=font(W+'times.ttf',size);n=int((w-120)/(size*.44));L=textwrap.wrap(text,n)
    i=0
    while y<h-40 and L:D.text((60,y),L[i%len(L)],font=f,fill=(48,43,40));y+=int(size*1.32);i+=1
    torn(np.array(im),name,seed=seed,colour=True)
def hang(name,tieu,o,nong=False,w=1640,h=256):
    """một hàng bảng so sánh: nhãn bên trên, ba ô bên dưới"""
    im=Image.new('RGB',(w,h),RED if nong else INK);D=ImageDraw.Draw(im);D.text((w//2,35),tieu,font=font(SP[1],44),fill=PAPER,anchor='mm');c=w//3
    for i,t in enumerate(o):
        D.rectangle((i*c+8,72,(i+1)*c-8,h-12),fill=PAPER);L=t.split('|');s=74 if len(L)==1 else 66 if max(map(len,L))<=10 else 60 if max(map(len,L))<=13 else 50
        for k,q in enumerate(L):D.text((i*c+c//2,(72+h-12)//2+(k-(len(L)-1)/2)*s*1.12),q,font=font(SP[1],s),fill=RED if nong and i==1 else INK,anchor='mm')
    _cat(im,name,26,77+len(tieu),j1=.35)
def the(name,src,t1,t2,w=1500,h=560,box=None):
    """thẻ ảnh + tên chiến lược, dùng ở mở đầu và lúc 'thất bại'"""
    g=phu(grey(src,box),w-60,h-60);k=halftone(lev(g,gam=.8),7,mix=.5);o=np.tile(np.array(CREAM,np.uint8),(h,w,1));o[30:-30,30:-30]=k;im=Image.fromarray(o);D=ImageDraw.Draw(im);f=font(SP[1],82);f2=font(SP[1],150)
    while f2.getlength(t2)>w-180:f2=font(SP[1],f2.size-6)
    D.rectangle((30,h-330,30+f.getlength(t1)+60,h-222),fill=INK);D.text((60,h-276),t1,font=f,fill=PAPER,anchor='lm');D.rectangle((30,h-222,30+f2.getlength(t2)+70,h-30),fill=RED);D.text((62,h-128),t2,font=f2,fill=PAPER,anchor='lm');_cat(im,name,30,60+len(t2),j1=.6)
