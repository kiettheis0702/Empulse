"""python audio.py <giọng|none> ra.wav — soạn nhạc theo mốc lời, trộn giọng + SFX + nhạc, chuẩn -14 LUFS."""
import os,json,sys,re,subprocess,pathlib,math
import numpy as np, soundfile as sf
from scipy import signal
R=pathlib.Path(__file__).parent.resolve();ROOT=R.parents[1];T_=os.environ.get('VOICE','quoc-huy-pro');WK=ROOT/'work/2k10-mot-nam-sau'/T_;WK.mkdir(parents=True,exist_ok=True);SR=48000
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
drop=A('L08','thời');nite=L['L11']['start'];day=L['L12']['start'];wait=L['L13']['start'];fol=L['L14']['start'];vact=L['L14']['end']+1.1;fin=L['L14']['end']+1.3+.54
# 1. tích tắc hồi hộp: 0 -> trước "lợi thế"
b=.5;t=0;i=0;stop=A('L08','có');CH=[['A2','E3','A3','C4'],['F2','C3','F3','A3'],['D3','A3','D4','F4'],['E3','B3','E4','G#4']]
while t<stop:
    c=CH[(i//8)%4];e(t,'woodblock','a' if i%2==0 else 'b',.1,.34 if i%2==0 else .24,.25 if i%2 else -.25)
    e(t,'marimba',c[[0,2,1,3,2,3,1,2][i%8]],.35,.5 if i%8==0 else .36,-.1)
    if i>=16 and i%2==1:e(t+b/2,'marimba',c[3],.2,.26,.2)
    if i%8==0:e(t,'frame_drum','large',.8,.42)
    if i%8==4 and t>L['L03']['start']:e(t,'cajon','bass',.4,.4)
    if t>L['L04']['start'] and t<L['L07']['start']:e(t,'shaker','down' if i%2==0 else 'up',.1,.22,.3)
    t+=b;i+=1
e(L['L08']['start']+.02,'vibraphone','E4',2,.3);e(A('L08','lợi'),'vibraphone','G4',2,.34);e(A('L08','lợi')+.4,'vibraphone','B4',2,.36)
for k,n in enumerate(['G3','B3','D4','G4','B4','D5','G5']):e(drop-.5+k*.07,'harp',n,1.2,.4+.04*k)
# 2. đô trưởng, nhịp vui
MJ=[['C3','G3','C4','E4','G4'],['G2','D3','B3','D4','G4'],['A2','E3','A3','C4','E4'],['F2','C3','A3','C4','F4']];TUNE=['E5','G5','C6','G5','D5','G5','B5','G5','C5','E5','A5','E5','A4','C5','F5','A5']
def groove(t0,t1,lead=True,claps=True,g=1.0,bt=.492):
    t=t0;i=0
    while t<t1-.05:
        c=MJ[(i//4)%4];q=i%4
        e(t,'marimba',c[0],.5,(.6 if q%2==0 else .4)*g,-.1);e(t+bt/2,'marimba',c[2+q%3],.3,.4*g,.15);e(t+bt*.75,'marimba',c[3],.2,.28*g,.2)
        if q%2==0:e(t,'cajon','bass',.4,.55*g)
        elif claps:e(t,'claps','group',.3,.34*g);e(t,'cajon','slap',.2,.3*g)
        for h in(0,.5):e(t+bt*h,'shaker','down' if h==0 else 'up',.1,.24*g,.35)
        if lead:e(t,'glockenspiel',TUNE[i%16],.8,.24*g,.25)
        if i%4==0:
            for n in c[2:]:e(t,'mbira',n,1.2,.3*g,-.3)
        t+=bt;i+=1
for n in['C3','G3','C4','E4','G4','C5']:e(drop,'marimba',n,1.4,.6);e(drop,'harp',n,2,.5)
e(drop,'hand_chimes','C5',2,.4);groove(drop+.0,nite-.1)
# 3. ngày-đêm: rút còn tích tắc
t=nite;i=0
while t<day-.1:e(t,'woodblock','a' if i%2==0 else 'b',.1,.36);e(t,'marimba',['A3','E3','C4','E3'][i%4],.3,.4);t+=.246;i+=1
groove(day,wait-.1,g=.9)
t=wait;i=0;dd=A('L13','rồi')
while t<fol-.1:
    fast=t>dd;e(t,'woodblock','a' if i%2==0 else 'b',.1,.3);e(t,'marimba',['D3','A3','F4','A3','E3','B3','G#4','B3'][i%8],.3,.42 if fast else .32);t+=.246 if fast else .492;i+=1
groove(fol,vact-.02,claps=True,g=.95)
for n in['C3','G3','C4','E4','G4','C5','E5']:e(vact,'marimba',n,1.4,.6);e(vact,'harp',n,2.2,.5)
groove(vact,fin,g=1.05)
for k,n in enumerate(['C3','G3','C4','E4','G4','C5','E5','G5','C6']):e(fin+.12+k*.045,'harp',n,2.4,.5);
for n in['C3','C4','E4','G4','C5']:e(fin+.12,'marimba',n,1.6,.55);e(fin+.12,'hand_chimes',n if n!='C3' else 'C5',2.2,.3)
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
v=sys.argv[1];M=fit(load(mus));S=np.zeros((N,2))
idx={p.stem:p for p in (ROOT/'assets/sfx').rglob('*.wav')}
for s in info['sfx']:
    x=load(idx[s['id']])*s['gain'];i=max(0,int(s['t']*SR));n=min(len(x),N-i,int(2.6*SR));f=np.ones(n);k=min(n,int(.25*SR));f[-k:]=np.linspace(1,0,k);S[i:i+n]+=x[:n]*f[:,None]
if v!='none':
    V=setl(fit(load(R/f'voice/{v}.wav')),-15.5);env=np.abs(V).max(1);sos=signal.butter(2,5,fs=SR,output='sos');env=np.clip(signal.sosfiltfilt(sos,env)/.09,0,1)
    M=setl(M,-23)*(1-.45*env)[:,None];S*=.42;X=V+M+S*(1-.3*env)[:,None]
else: M=setl(M,-18);S*=.6;X=M+S
MX=WK/f'mix-{v}.wav'
sf.write(MX,np.clip(X*.7,-1,1),SR,subtype='PCM_24')
def m(x):return json.loads(re.search(r'\{[^{}]*\}',subprocess.run(['ffmpeg','-hide_banner','-i',str(x),'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-'],capture_output=True,text=True).stderr,re.S).group())
q=m(MX);gain=-14-float(q['input_i'])
subprocess.check_call(['ffmpeg','-y','-v','error','-i',str(MX),'-af',f'volume={gain}dB,aresample=192000,alimiter=limit=0.80:level=false:attack=3:release=60,aresample=48000','-c:a','pcm_s24le',sys.argv[2]])
z=m(sys.argv[2]);print(v,'LUFS',z['input_i'],'TP',z['input_tp'])
