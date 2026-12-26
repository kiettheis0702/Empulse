"""python audio.py <giọng|none> ra.wav — soạn nhạc theo mốc lời, trộn giọng + SFX + nhạc, chuẩn -14 LUFS."""
import os,json,sys,re,subprocess,pathlib,math
import numpy as np, soundfile as sf
from scipy import signal
R=pathlib.Path(__file__).parent.resolve();ROOT=R.parents[1];T_=os.environ.get('VOICE','nhap');WK=ROOT/'work'/R.name/T_;WK.mkdir(parents=True,exist_ok=True);SR=48000
info=json.loads((WK/'info.json').read_text('utf8'));END=info['end'];tm=json.loads((R/f'web/timing-{T_}.js').read_text('utf8')[len('window.TIMING='):-1])
L={l['id']:l for l in tm['lines']}
def A(l,w,n=1):
    for q in L[l]['words']:
        if q['w'].strip(',.?!:;').lower()==w:
            n-=1
            if n==0:return q['start']
    raise SystemExit((l,w))
ev=[]
def e(t,i,p,d=.4,v=.5,pan=0,**k):
    if 0<=t<END-.1: ev.append(dict(t=round(t,4),inst=i,pitch=p,dur=d,vel=round(v,3),pan=pan,**k))

NHAC,SFX_=-27.5,.24   # mức nhạc nền (LUFS) và hiệu ứng dưới lời
# ---- nhạc vui kiểu đồ chơi gỗ; mỗi ký hiệu xuất hiện là một nốt đi lên thang âm ----
S_=lambda l:L[l]['start'];Z_=lambda l:L[l]['end']
CHD={'C':['C3','G3','C4','E4','G4'],'G':['G2','D3','B3','D4','G4'],'Am':['A2','E3','A3','C4','E4'],'F':['F2','C3','A3','C4','F4'],'Dm':['D3','A3','D4','F4','A4'],'Em':['E3','B3','E4','G4','B4'],'D':['D3','A3','D4','F#4','A4'],'Bm':['B2','F#3','B3','D4','F#4'],'A':['A2','E3','A3','C#4','E4']}
PEN={'C':['C5','D5','E5','G5','A5','C6','D6','E6','G6'],'G':['G4','A4','B4','D5','E5','G5','A5','B5','D6'],'F':['F4','G4','A4','C5','D5','F5','G5','A5','C6'],'D':['D5','E5','F#5','A5','B5','D6','E6','F#6','A6']}
def groove(t0,t1,prog,g=1.0,bt=.5,kick=True,claps=False,lead=None):
    n=max(1,round((t1-t0)/bt));bt=(t1-t0)/n
    for i in range(n):
        t=t0+i*bt;c=CHD[prog[(i//4)%len(prog)]];q=i%4
        e(t,'cellos_pizz',c[0] if q!=2 else c[1],.4,(.5 if q%2==0 else .3)*g,-.1);e(t,'marimba',c[2+[0,2,1,2][q]],.4,.34*g,-.15);e(t+bt/2,'marimba',c[2+[1,0,2,1][q]],.3,.24*g,.15)
        for k,p in enumerate(c[2:]):e(t+bt*.5+k*.01,'strumstick',p,.4,.2*g,.25)
        if kick:
            if q%2==0:e(t,'cajon','bass',.4,.42*g)
            else:e(t,'cajon','slap',.2,.2*g)
            if claps and q%2:e(t,'claps','group',.3,.22*g)
        for h in(0,.5):e(t+bt*h,'shaker','down' if h==0 else 'up',.1,.16*g,.35)
        if lead:e(t,'glockenspiel',lead[i%len(lead)],.7,.13*g,.3)
def hit(t,ns,v=.45):
    for k,n in enumerate(ns):e(t+k*.018,'marimba',n,1.2,v);e(t+k*.025,'harp',n,2,v*.8)
def run_up(t1,ns,v=.3,st=.06):
    for k,n in enumerate(ns):e(t1-st*(len(ns)-k),'harp',n,.9,v+.02*k)
KEY={1:('C',['C','Am','F','G']),2:('F',['F','Dm','F','C']),3:('G',['G','Em','C','D']),4:('C',['Am','F','C','G']),5:('D',['D','Bm','G','A']),6:('G',['G','C','Em','D'])}
CHs=info['ch'];TB=info['tb'];FLW=info['fl'];SYM=info['sym']
groove(.04,info['hi'],['C','F'],.9,.44);groove(info['hi'],info['rm'],['Am','Em'],.7,.44,kick=False);hit(info['rm'],['C4','E4','G4','C5'],.42);groove(info['rm'],CHs[0],['F','G'],.9,.5)
for c in range(1,7):
    t0=CHs[c-1];t1=CHs[c] if c<6 else TB[0];k,pr=KEY[c];run_up(t0+.1,PEN[k][:5]);hit(t0+.12,CHD[pr[0]][1:],.46)
    if c==2:
        z=next(q[0] for q in SYM if q[1]=='dongnhat');groove(t0+.12,info['cmp'],pr,.9);groove(info['cmp'],z,['Dm','Am'],.7,.55,kick=False);groove(z,t1,pr,.9)
    else:groove(t0+.12,t1,pr,.92+.02*c,claps=c>=4)
    for j,q in enumerate([q for q in SYM if q[2]==c]):n=PEN[k][j%9 if j<9 else 8-(j%9)];e(q[0]+.02,'glockenspiel',n,1.2,.27,.15);e(q[0]+.02,'xylophone',n,.4,.17,-.1)
run_up(TB[0]+.1,PEN['C'][:7]);hit(TB[0]+.12,['C4','E4','G4','C5'],.48);ZE=L['L35']['end']
groove(TB[0]+.12,FLW,['C','G','Am','F'],1.0,.48,claps=True,lead=['E5','G5','C6','G5','D5','G5','B5','G5']);hit(FLW+.1,['F3','A3','C4','F4'],.42);groove(FLW+.1,ZE+.1,['F','G','C','Am'],1.0,.48,claps=True,lead=['A5','C6','A5','F5','B5','D6','B5','G5'])
run_up(ZE+.22,['G4','C5','E5','G5']);hit(ZE+.24,['C3','G3','C4','E4','G4','C5'],.55);e(ZE+.24,'glockenspiel','C6',1.5,.4)
# ---- hiệu ứng ----
fx=lambda t,i,g_:info['sfx'].append(dict(t=round(max(0,t),3),id=i,gain=g_))
fx(.02,'pop-rubber',.5);fx(info['hi']-.05,'whoosh-fast',.5);[fx(info['hi']+.2+i*.28,'pop-organic',.45) for i in range(3)];fx(info['rm']-.05,'swipe-organic',.5)
for t in CHs:fx(t-.05,'whoosh-swish-large',.5);fx(t+.2,'thud-dull',.35)
for t,gl,c,z in SYM:
    fx(t-.05,'pop-organic',.4);fx(z+.52,'drop-bubble',.22)
    if gl in('khac','kthuoc','rong'):fx(t+.18,'whip-snap',.3)
    if gl in('x2','x3','can3','tt','phanso'):fx(t+.35,'click-mechanical',.35)
    if gl=='kthuoc':fx(t+.75,'pop-rubber',.45)
    if gl=='pi':fx(t+.4,'swipe-studio',.35)
fx(A('L10','dấu')+.3,'swipe-organic',.4);fx(A('L10','lớn',2)+.25,'confirm-bright',.35)
for t in TB:fx(t,'card-slide-1',.5)
fx(FLW,'whoosh-fast',.5);fx(A('L35','phô')+.95,'click-mouse-1',.8);fx(A('L35','phô')+1.05,'success-studio',.3)
ev.sort(key=lambda q:q['t'])
sc=json.dumps(dict(dur=round(END+.2,2),seed=7,room=dict(size=.22,mix=.1),fade_out=1.0,events=ev,loops=[]));mus=WK/'music.wav';old=WK/'score.json'
if not(mus.exists() and old.exists() and old.read_text('utf8')==sc):
  old.write_text(sc,'utf8')
  subprocess.run([sys.executable,'-m','vidgen','lemo','score',str(WK/'score.json'),'-o',str(mus)],cwd=ROOT,check=True,stdout=subprocess.DEVNULL)
N=int(END*SR)
def load(p):
    x,r=sf.read(p,always_2d=True,dtype='float64')
    if r!=SR:g=math.gcd(r,SR);x=signal.resample_poly(x,SR//g,r//g)
    return np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
def fit(x):y=np.zeros((N,2));n=min(N,len(x));y[:n]=x[:n];return y
def lufs(x):
    p=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True).stderr.decode('utf8','ignore')
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',p)[-1])
def setl(x,t):return x*10**((t-lufs(x))/20)
BP=signal.butter(4,[1000,4000],'band',fs=SR,output='sos');dbb=lambda x:20*np.log10(np.sqrt((signal.sosfilt(BP,x,axis=0)**2).mean())+1e-6)
v=sys.argv[1];M=setl(signal.sosfilt(signal.butter(1,5200,fs=SR,output='sos'),fit(load(mus)),axis=0),-18);S=np.zeros((N,2))
idx={p.stem:p for p in (ROOT/'assets/sfx').rglob('*.wav')}
V=setl(fit(load(R/f'voice/{v}.wav')),-15.5) if v!='none' else None
LV={k:dbb(V[int(l['start']*SR):int(l['end']*SR)]) for k,l in L.items()} if V is not None else {}
for s in info['sfx']:
    x=load(idx[s['id']])*s['gain'];i=max(0,int(s['t']*SR))
    if V is not None:                                # đoạn SFX nằm dưới lời: cửa sổ to nhất phải thấp hơn giọng cả câu >= 5 dB ở dải 1-4 kHz
        h=int(.2*SR);nl=[l for l in L.values() if l['start']-.1<s['t']+1.2 and l['end']>s['t']];w=[(dbb(x[j:j+h]*SFX_),s['t']+j/SR) for j in range(0,min(len(x),int(1.6*SR)),h)]
        ov=[(q-LV[l['id']]) for q,t in w for l in nl if l['start']-.2<t+.2 and t<l['end']]
        if ov:x=x*10**(np.clip(-float(os.environ.get("CACH","10"))-max(ov),-26,0)/20)
    n=min(len(x),N-i,int(2.6*SR));f=np.ones(n);k=min(n,int(.25*SR));f[-k:]=np.linspace(1,0,k);S[i:i+n]+=x[:n]*f[:,None]
if v!='none':
    env=np.abs(V).max(1);sos=signal.butter(2,5,fs=SR,output='sos');env=np.clip(signal.sosfiltfilt(sos,env)/.09,0,1)
    M=setl(M,NHAC)*(1-.45*env)[:,None];ride=np.zeros(N)
    for l in L.values():                             # câu nào nhạc dày thì tự hạ để giọng hơn nhạc >= 11 dB ở dải 1-4 kHz
        a,b=int(l['start']*SR),int(l['end']*SR);ride[max(0,a-int(.15*SR)):b+int(.12*SR)]=min(0,dbb(V[a:b])-dbb(M[a:b])-11)
    ride=signal.sosfiltfilt(signal.butter(1,3,fs=SR,output='sos'),ride);M=M*10**(ride/20)[:,None];S*=SFX_;X=V+M+S*(1-.3*env)[:,None]
else: M=setl(M,-18);S*=.6;X=M+S
MX=WK/f'mix-{v}.wav'
sf.write(MX,np.clip(X*.7,-1,1),SR,subtype='PCM_24')
def m(x):return json.loads(re.search(r'\{[^{}]*\}',subprocess.run(['ffmpeg','-hide_banner','-i',str(x),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr,re.S).group())
gain=-14-float(m(MX)['input_i'])
for _ in range(3):                                  # limiter ăn bớt độ lớn nên bù lại vài lượt
    subprocess.check_call(['ffmpeg','-y','-v','error','-i',str(MX),'-af',f'volume={gain}dB,aresample=192000,alimiter=limit=0.80:level=false:attack=3:release=60,aresample=48000','-c:a','pcm_s24le',sys.argv[2]])
    z=m(sys.argv[2]);er=-14-float(z['input_i'])
    if abs(er)<.12:break
    gain+=er
print(v,'LUFS',z['input_i'],'TP',z['input_tp'])
