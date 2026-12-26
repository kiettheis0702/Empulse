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

NHAC,SFX_=-26.5,.34   # mức nhạc nền (LUFS) và hiệu ứng dưới lời
# ---- dàn dây + piano + đàn tranh, trống lớn điểm mốc. Rê thứ (đi tìm) -> Fa trưởng (tìm thấy, 1920) -> Rê trưởng (1945) ----
S_=lambda l:L[l]['start'];Z_=lambda l:L[l]['end']
CH={'Dm':['D2','A2','D3','F3','A3','D4','F4'],'Bb':['A#1','F2','D3','F3','A#3','D4','F4'],'F':['F2','C3','F3','A3','C4','F4','A4'],'C':['C2','G2','E3','G3','C4','E4','G4'],'Gm':['G2','D3','G3','A#3','D4','G4','A#4'],'Am':['A2','E3','A3','C4','E4','A4','C5'],'D':['D2','A2','D3','F#3','A3','D4','F#4'],'G':['G2','D3','G3','B3','D4','G4','B4'],'A':['A1','E2','C#3','E3','A3','C#4','E4'],'Bm':['B1','F#2','D3','F#3','B3','D4','F#4']}
def doan(t0,t1,prog,bar=3.0,g=1.0,buoc=0,viol=None,rai=(0,2,3,4,5,4,3,2)):
    n=max(1,round((t1-t0)/bar));bar=(t1-t0)/n
    for i in range(n):
        t=t0+i*bar;c=CH[prog[i%len(prog)]]
        e(t,'cellos',c[1],bar*1.18,.34*g,-.2);e(t,'contrabass',c[0],bar*1.12,.32*g,0)
        for k,p in enumerate(c[2:4]):e(t+.03*k,'violas',p,bar*1.18,.24*g,.2)
        if viol:e(t,'violins',viol[i%len(viol)],bar*1.18,.1*g,.3)
        for k,j in enumerate(rai):
            if j is not None:e(t+bar*k/len(rai),'upright',c[j],bar*.5,(.34 if k==0 else .23+.02*(k%2))*g,.08)
        if buoc:                                  # nhịp bước hành quân: cello gảy đều, trống lớn rất nhẹ đầu ô
            for k in range(8):e(t+bar*k/8,'cellos_pizz',c[1] if k%2==0 else c[2],.3,(.32 if k%4==0 else .2)*g,-.1)
            e(t,'gran_cassa','hit',1.2,.16*g);e(t+bar/2,'gran_cassa','hit',1.2,.1*g)
def nen(t,c,v=.42):
    e(t,'gran_cassa','hit',2.0,v*.8)
    for p in CH[c][:4]:e(t,'upright',p,2.6,v)
def tranh(t,c,v=.3):
    for k,p in enumerate(CH[c][2:]):e(t+k*.085,'dan_tranh',p,1.6,v,.25)
nen(.04,'Dm',.5);doan(.3,S_('L02')-.1,['Dm','Bb'],2.5,.85,rai=(0,None,3,None,4,None,3,None))
doan(S_('L02')-.1,S_('L03')-.35,['Bb','C'],2.5,.95,1)
nen(S_('L03')-.35,'Dm');tranh(S_('L03')-.1,'Dm');doan(S_('L03')-.35,S_('L04')-.15,['Dm','Gm','Bb','Am'],3.0,1.0)
tranh(S_('L04')-.1,'Gm');doan(S_('L04')-.15,S_('L05')-.2,['Gm','Dm','Bb','Am'],3.0,1.0,1)
tranh(S_('L05')-.1,'Dm');doan(S_('L05')-.2,A('L05','tìm')-.1,['Dm','Gm'],2.8,.95);nen(A('L05','tìm')-.1,'F',.34);doan(A('L05','tìm')-.1,S_('L07')-.2,['F','C','Dm','Bb'],3.0,1.0,viol=['A4','G4','A4','F4'])
tranh(S_('L07')-.1,'F');doan(S_('L07')-.2,S_('L08')-.2,['F','Gm','Bb','C'],3.0,1.0,1)
tranh(S_('L08')-.1,'Dm');doan(S_('L08')-.2,A('L08','thành')-.08,['Dm','Gm','C'],2.8,1.0,1);nen(A('L08','thành')-.08,'F',.46);doan(A('L08','thành')-.08,S_('L09')-.2,['F','Bb','C'],2.8,1.1,1,viol=['C5','D5','E5'])
tranh(S_('L09')-.1,'F');doan(S_('L09')-.2,S_('L10')-.15,['F','C'],3.0,1.0,viol=['A4','C5']);doan(S_('L10')-.15,S_('L11')-.2,['Dm','Bb','Gm','A'],2.8,1.05,1)
nen(S_('L11')-.2,'D',.4);doan(S_('L11')-.2,A('L11','khai')-.1,['D','G','Bm','A'],2.8,1.05,viol=['F#4','G4','F#4','E4'])
k_=A('L11','khai')-.1;nen(k_,'D',.6);doan(k_,S_('L12')-.2,['D','G'],2.4,1.25,1,viol=['A5','B5'])
for p in('D3','A3','F#4'):e(k_,'horn',p,Z_('L11')-k_+.2,.24,-.1)
doan(S_('L12')-.2,Z_('L13')+.1,['G','D','G','A'],2.8,.95,viol=['D5','D5','D5','C#5'])
for k,p in enumerate(CH['D']):e(Z_('L13')+.25+k*.08,'upright',p,2.4,.42-.02*k)
tranh(Z_('L13')+.3,'D',.26)
for p in CH['D'][:2]:e(Z_('L13')+.25,'cellos',p,1.6,.34)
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
v=sys.argv[1];M=setl(signal.sosfilt(signal.butter(1,2600,fs=SR,output='sos'),fit(load(mus)),axis=0),-18);S=np.zeros((N,2))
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
