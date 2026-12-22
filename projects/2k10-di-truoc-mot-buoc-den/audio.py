"""python audio.py <giọng|none> ra.wav — soạn nhạc theo mốc lời, trộn giọng + SFX + nhạc, chuẩn -14 LUFS."""
import os,json,sys,re,subprocess,pathlib,math
import numpy as np, soundfile as sf
from scipy import signal
R=pathlib.Path(__file__).parent.resolve();ROOT=R.parents[1];T_=os.environ.get('VOICE','nhap');WK=ROOT/'work'/R.name/T_;WK.mkdir(parents=True,exist_ok=True);SR=48000
info=json.loads((WK/'info.json').read_text('utf8'));END=info['end'];tm=json.loads((R/f'web/timing-{T_}.js').read_text('utf8')[len('window.TIMING='):-1])
L={l['id']:l for l in tm['lines']}
def A(l,w,n=1):
    for q in L[l]['words']:
        if q['w'].strip(',.?!:').lower()==w:
            n-=1
            if n==0:return q['start']
    raise SystemExit((l,w))
ev=[]
def e(t,i,p,d=.4,v=.5,pan=0,**k):
    if 0<=t<END-.1: ev.append(dict(t=round(t,4),inst=i,pitch=p,dur=d,vel=round(v,3),pan=pan,**k))

NHAC,SFX_=-29,0.32   # mức nhạc nền (LUFS, bản trước -23) và hiệu ứng (bản trước .42)
# Hành khúc lên đường (sol trưởng, ~118 nhịp/phút): đàn dây gảy + marimba -> tàu hoả -> đêm sao thưa -> lặng trước "có" -> rạng đông
S_=lambda l:L[l]['start'];E_=lambda l:L[l]['end'];bt=.508
CH={'G':['G2','D3','G3','B3','D4'],'C':['C3','G3','C4','E4','G4'],'D':['D3','A3','D4','F#4','A4'],'Em':['E3','B3','E4','G4','B4'],'Am':['A2','E3','A3','C4','E4'],'Bm':['B2','F#3','B3','D4','F#4']}
def roll(t,ns,i='harp',st=.045,v=.45,d=2):
    for k,n in enumerate(ns): e(t+k*st,i,n,d,v)
def walk(t0,t1,prog,v=1.0,perc=1,lead=None,train=False):
    t=t0;i=0
    while t<t1-.06:
        c=CH[prog[(i//4)%len(prog)]];q=i%4
        e(t,'strumstick',c[1 if q%2 else 0].replace('2','3'),.6,.5*v,-.2);e(t+bt/2,'strumstick',c[2+(i%3)],.4,.36*v,-.1);e(t+bt*.75,'strumstick',c[3],.3,.26*v,.05)
        e(t,'marimba',c[0],.5,(.55 if q%2==0 else .34)*v,.12)
        if perc:
            if q%2==0:e(t,'frame_drum','large',.7,.42*v)
            else:e(t,'cajon','slap',.2,.24*v)
            for h in((0,.25,.5,.75) if train else (0,.5)):e(t+bt*h,'shaker','down' if h in(0,.5) else 'up',.1,(.26 if h==0 else .17)*v,.35)
            if perc>1 and q%2==1:e(t,'claps','group',.3,.32*v)
        if lead:
            for k,n in enumerate(lead[(i)%len(lead)]):
                if n:e(t+bt*k/2,'ocarina' if perc>1 else 'glockenspiel',n,.42,(.34 if perc>1 else .2)*v,.25)
        t+=bt;i+=1
TU=[['D5','B4'],['G5',None],['E5','D5'],['B4',None],['C5','E5'],['G5',None],['F#5','E5'],['D5',None]]
step=A('L01','trước')+.1;gap_=A('L07','khoảng');dkk=A('L07','đáng');tr=S_('L08')-.2;top=A('L08','trong');dusk_=A('L09','người',2);nite=S_('L10')-.1;fan=[A('L11',w) for w in('nhiều','cơ','hội','lựa','chọn')]
draw=A('L12','để')-.45;hush=S_('L13')-.05;hit=A('L13','đầu')+.03;fol=S_('L14')-.1;peak=E_('L14')+.16;fin=E_('L14')+1.3
# 1. xuất phát -> cánh đồng
roll(.02,['G3','D4','G4','B4','D5'],v=.5);walk(.42,S_('L06')-.1,['G','Em','C','D'],lead=TU)
e(step,'marimba','G2',1,.6);e(step,'hand_chimes','D5',1.6,.3)
# 2. đồng lúa thưa dần, rồi một năm trôi qua
walk(S_('L06')-.05,A('L07','sáu')-.1,['C','G'],v=.62,perc=0)
t=A('L07','sáu')-.1;k=0;ld=['G3','A3','B3','D4','E4','G4','A4','B4','D5','E5','G5','A5','B5','D6'];n=len(ld);d_=(gap_-t)/n
for k in range(n):e(t+k*d_,'harp',ld[k],1.4,.2+.013*k,-.3+.05*k)
for x in['C3','G3','C4','E4','G4']:e(gap_,'marimba',x,1.4,.18)
e(gap_,'frame_drum','large',1,.28);roll(gap_,['C4','E4','G4','B4','D5'],v=.17);e(dkk,'vibraphone','D4',2,.35);e(dkk,'vibraphone','F#4',2,.33);e(dkk,'vibraphone','A4',2,.33)
# 3. đoàn tàu; rồi nhịp gõ lát nền
walk(tr,top-.08,['Em','C'],train=True,lead=TU[4:]);walk(top,S_('L09')-.15,['G','D'],v=.7,train=True)
for w in('dành','củng','kiến','nền'):e(A('L08',w)+.2,'marimba',['G3','A3','B3','D4'][('dành','củng','kiến','nền').index(w)],.8,.55)
walk(S_('L09')-.1,dusk_-.1,['C'],v=.8);roll(A('L09','rõ'),['G4','B4','D5','G5'],v=.4)
# 4. rừng chạng vạng: thưa, chưa ngã ngũ
t=dusk_;i=0
while t<nite-.15:
    e(t,'woodblock','a' if i%2==0 else 'b',.1,.2);e(t,'marimba',['E3','B3','G4','B3','A2','E3','C4','E3'][i%8],.5,.32);t+=bt;i+=1
for w,n in(('thi','B4'),('học','C5'),('trường','E5')):e(A('L09',w),'vibraphone',n,1.6,.36)
# 5. đêm sao
t=nite;i=0;PR=['G','Em','C','D']
while t<draw-.05:
    c=CH[PR[(i//4)%4]];e(t,'harp',c[[0,2,3,4][i%4]],1.8,.36,-.2);e(t+bt/2,'harp',c[[1,3,4,3][i%4]],1.4,.24,.2)
    if i%4==0:e(t,'hand_chimes',c[3],2.4,.26);e(t,'frame_drum','large',.8,.22)
    t+=bt;i+=1
for t,n in zip([A('L10','cho'),A('L10','bản'),S_('L11'),A('L11','thêm'),A('L11','gian')],['D5','B4','G4','A4','B4']):e(t,'ocarina',n,.7,.26)
for t,n in zip(fan,['G4','B4','D5','F#5','G5']):e(t+.1,'glockenspiel',n,1.4,.24);e(t+.1,'harp',n,1.8,.26)
# 6. vẽ con dốc: dồn lên; bước chân đầu tiên: lặng rồi đặt xuống
walk(draw,hush-.3,['C','D'],v=.9,lead=[['C5','D5'],['E5','F#5'],['G5','A5'],['B5',None]])
e(hush,'frame_drum','large',.8,.3);e(hush,'vibraphone','D4',1.2,.24);e(A('L13','các'),'frame_drum','large',.8,.26)
for x in['G2','D3','G3','B3','D4','G4']:e(hit,'marimba',x,1.5,.36)
roll(hit,['G3','B3','D4','G4','B4','D5','G5'],st=.03,v=.3);e(hit,'frame_drum','large',1,.42)
# 7. rạng đông
walk(fol,peak-.05,['G','C'],perc=2,lead=TU)
for x in['G3','B3','D4','G4']:e(peak,'marimba',x,1.4,.55)
roll(peak,['G3','D4','G4','B4','D5','G5'],st=.03,v=.52);walk(peak,fin-.05,['G','C','D','G'],perc=2,v=1.05,lead=TU)
roll(fin+.14,['G3','D4','G4','B4','D5','G5','B5','D6'],v=.5)
for x in['G2','G3','B3','D4','G4']:e(fin+.14,'marimba',x,1.6,.5)
e(fin+.66,'hand_chimes','G4',1.8,.34);e(fin+.66,'hand_chimes','D5',1.8,.3)
ev.sort(key=lambda q:q['t'])
sc=json.dumps(dict(dur=round(END+.2,2),seed=7,room=dict(size=.3,mix=.14),fade_out=1.0,events=ev,loops=[]));mus=WK/'music.wav';old=WK/'score.json'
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
v=sys.argv[1];M=setl(fit(load(mus)),-18);S=np.zeros((N,2))
idx={p.stem:p for p in (ROOT/'assets/sfx').rglob('*.wav')}
V=setl(fit(load(R/f'voice/{v}.wav')),-15.5) if v!='none' else None
LV={k:dbb(V[int(l['start']*SR):int(l['end']*SR)]) for k,l in L.items()} if V is not None else {}
for s in info['sfx']:
    x=load(idx[s['id']])*s['gain'];i=max(0,int(s['t']*SR))
    if V is not None:                                # đoạn SFX nằm dưới lời: cửa sổ to nhất phải thấp hơn giọng cả câu >= 5 dB ở dải 1-4 kHz
        h=int(.2*SR);nl=[l for l in L.values() if l['start']-.1<s['t']+1.2 and l['end']>s['t']];w=[(dbb(x[j:j+h]*SFX_),s['t']+j/SR) for j in range(0,min(len(x),int(1.6*SR)),h)]
        ov=[(q-LV[l['id']]) for q,t in w for l in nl if l['start']-.2<t+.2 and t<l['end']]
        if ov:x=x*10**(np.clip(-5-max(ov),-16,0)/20)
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
