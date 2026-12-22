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

# ---- Hai thế giới âm thanh trên cùng một vòng hợp âm, cùng nhịp: ẢO = chip 8-bit tự tổng hợp, THẬT = nhạc cụ gỗ/dây ----
B=.492;BAR=4*B
CH=[['A2','E3','A3','C4','E4'],['F2','C3','A3','C4','F4'],['C3','G3','C4','E4','G4'],['G2','D3','B3','D4','G4']]
MEL=['A4','C5','E5','C5','A4','E5','D5','C5', 'A4','C5','F5','C5','A4','F5','E5','C5', 'G4','C5','E5','G5','E5','C5','D5','E5', 'G4','B4','D5','G5','D5','B4','C5','D5']
sh=info['shots'];W=info['worlds'];pull=A('L07','nỗ')-.34;l09=L['L09']['start'];good=A('L10','hãy')-.1;tense=L['L11']['start']-.1;sai=A('L11','sai');fol=L['L12']['start']-.1;peak=L['L12']['end']+1.2;fin=L['L12']['end']+1.35;bang=fin+.7
segs=[]                                             # (t0,t1,thế giới)
for i,(t0,w) in enumerate(zip(sh,W)):
    t1=sh[i+1] if i+1<len(sh) else END
    if t0<pull<t1:t1=pull
    if t0<l09<t1-.5:t1=l09-.1
    if w=='V':segs.append((t0,t1,'V'))
def world(t):return 'V' if any(a<=t<b for a,b,_ in segs) else 'R'
NN=dict(zip(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],range(12)))
hz=lambda n:440*2**((NN[n[:-1]]+12*(int(n[-1])+1)-69)/12)
CP=np.zeros((int(END*SR)+SR*3,2));rng=np.random.default_rng(5)
def chip(t,n,d,v,kind='sq',pan=0,duty=.25,slide=0):
    m=int(d*SR);x=np.arange(m)/SR;f=hz(n) if isinstance(n,str) else n;ph=np.cumsum(f*2**(slide*x/12))/SR
    y={'sq':lambda:np.where(ph%1<duty,1.,-1.)*.6,'tri':lambda:np.round(7*(2*np.abs(2*(ph%1)-1)-1))/7,'nz':lambda:np.repeat(rng.uniform(-1,1,m//6+1),6)[:m]}[kind]()
    env=np.minimum(1,x/.003)*np.exp(-x*(26 if kind=='nz' else 4.5))*np.minimum(1,(d-x)/.012);y=y*env*v;i=int(t*SR);CP[i:i+m,0]+=y*(1-pan*.5);CP[i:i+m,1]+=y*(1+pan*.5)
k=0;t=.0;stuck=['A3','E3','A3','C4']
while t<END-.05:                                    # lưới móc đơn chung, mỗi ô chơi theo thế giới tại thời điểm đó
    q=k%8;bar=(k//8)%4;c=CH[bar];h=B/2;beat=k%2==0
    if t<pull-.05 or (sh[10]-.05<=t<l09-.1):
        if world(t)=='V':
            fast=t>pull;chip(t,MEL[k%32],h*.95,.5,'sq',.25);chip(t+h/2,c[2+k%3],h*.5,.26,'sq',-.4,.5)
            chip(t,c[0] if q%4!=3 else c[1],h*.95,.75,'tri');chip(t+h/2,c[0],h*.45,.5,'tri') if fast else None
            chip(t,3000,.06 if beat else .03,.34 if q in(2,6) else .16,'nz',.3)
            if beat and k%4==0:chip(t,150,.12,.9,'tri',slide=-160)
        else:                                       # đời thật: thưa, hơi quê, có khoảng lặng
            if q in(0,3,6):e(t,'marimba',c[0],.4,.56,-.1)
            if q in(2,5):e(t,'marimba',c[3],.25,.42,.15);e(t,'marimba',c[2],.25,.36,.1)
            if q in(0,4):e(t,'cajon','bass',.4,.42)
            if q in(2,6):e(t,'woodblock','a' if q==2 else 'b',.1,.3,.3)
            if q==7 and bar%2:e(t,'tenor_sax_stac',c[0].replace('2','3'),.2,.34,-.2)
            if q in(1,4,7):e(t,'mbira',c[4],.6,.24,.35)
    elif l09-.1<=t<good:                            # máy chạy bộ: giai điệu mắc kẹt một chỗ
        e(t,'marimba',stuck[k%4],.25,.5 if beat else .38,-.1);e(t,'woodblock','a' if beat else 'b',.1,.3 if beat else .18,.25)
        if q==0:e(t,'frame_drum','large',.6,.45);e(t,'marimba',['A2','G2','F2','E2'][bar],.8,.55)
        if q==6:e(t,'xylophone','E5',.2,.2,.3)
    elif good<=t<tense or fol<=t<bang-.12:          # đếm đúng thứ: nhịp vui đầy đủ
        g=1.0 if t<peak else 1.12;c=[CH[2],CH[3],CH[0],CH[1]][bar]
        if q in(0,3,4,7):e(t,'marimba',c[0],.4,.56*g,-.1)
        e(t,'strumstick',c[2+k%3],.5,(.4 if beat else .3)*g,.25)
        if q in(0,4,5):e(t,'cajon','bass',.4,.52*g)
        if q in(2,6):e(t,'claps','group',.3,.32*g);e(t,'cajon','slap',.2,.32*g)
        e(t,'shaker','down' if beat else 'up',.1,.22*g,.35)
        T2=['E5','G5','C6','G5','E5','G5','D5','E5','D5','G5','B5','G5','D5','G5','A5','B5','C5','E5','A5','E5','C5','E5','G5','A5','C5','F5','A5','F5','C6','A5','G5','F5'][k%32]
        if q not in(1,5):e(t,'glockenspiel',T2,.7,.2*g,.3)
        if t>=fol and beat:e(t,'mbira',T2.replace('6','5').replace('5','4'),.9,.32*g,-.3)
        if q==0 and t>=fol:
            for n in c[1:]:e(t,'harp',n,1.6,.24,-.2)
    elif tense<=t<sai-.05:                          # ngày nhận điểm: nín thở
        c=['D3','A3','F4','A3','E3','B3','G#4','B3'];e(t,'marimba',c[q],.3,.4);e(t,'woodblock','a' if beat else 'b',.1,.22)
        if q in(0,1,4,5):e(t,'frame_drum','large',.5,.4 if q in(0,4) else .26)
    t+=h;k+=1
# điểm nhấn
chip(0.02,220,.4,.5,'sq',slide=60);[chip(.44+i*.055,n,.12,.5,'sq') for i,n in enumerate(['A4','C5','E5','A5','C6'])]
f0=A('L07','rơi');[chip(f0+i*.07,hz('A5')*2**(-i*1.5/12),.1,.42,'sq',(-1)**i*.5) for i in range(int((pull-f0)/.07))]
nn=A('L07','nỗ');e(nn,'gran_cassa','hit',1.6,.8);[e(nn+.02,'vibraphone',n,2.2,.34) for n in('A3','E4','B4')];e(nn+.5,'vibraphone','C5',1.6,.26)
for i,n in enumerate(['G3','B3','D4','G4','B4','D5','G5']):e(good-.4+i*.055,'harp',n,1.1,.36+.04*i)
e(sai,'gran_cassa','hit',1.4,.6);[e(sai,'vibraphone',n,1.6,.34) for n in('G#3','D4','F4')]
for i,n in enumerate(['G3','C4','E4','G4','C5','E5']):e(fol-.33+i*.05,'harp',n,1.1,.36+.04*i)
for n in['C3','G3','C4','E4','G4','C5','E5']:e(peak,'marimba',n,1.4,.5);e(peak,'harp',n,2.2,.45)
e(peak,'clash','a',1.6,.3)
for i,n in enumerate(['C3','G3','C4','E4','G4','C5','E5','G5','C6']):e(bang+i*.04,'harp',n,2.4,.5)
for n in['C3','C4','E4','G4','C5']:e(bang,'marimba',n,1.6,.55);e(bang,'hand_chimes',n if n!='C3' else 'C5',2.2,.3)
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
sos=signal.butter(2,7500,fs=SR,output='sos');CP=signal.sosfilt(sos,CP,axis=0)
BP=signal.butter(4,[1000,4000],'band',fs=SR,output='sos');dbb=lambda x:20*np.log10(np.sqrt((signal.sosfilt(BP,x,axis=0)**2).mean())+1e-6)
v=sys.argv[1];M=setl(fit(load(mus)),-18)+setl(fit(CP),-20.5);S=np.zeros((N,2))
idx={p.stem:p for p in (ROOT/'assets/sfx').rglob('*.wav')}
V=setl(fit(load(R/f'voice/{v}.wav')),-15.5) if v!='none' else None
LV={k:dbb(V[int(l['start']*SR):int(l['end']*SR)]) for k,l in L.items()} if V is not None else {}
for s in info['sfx']:
    x=load(idx[s['id']])*s['gain'];i=max(0,int(s['t']*SR))
    if V is not None:                                # đoạn SFX nằm dưới lời: cửa sổ to nhất phải thấp hơn giọng cả câu >= 5 dB ở dải 1-4 kHz
        h=int(.2*SR);nl=[l for l in L.values() if l['start']-.1<s['t']+1.2 and l['end']>s['t']];w=[(dbb(x[j:j+h]*.42),s['t']+j/SR) for j in range(0,min(len(x),int(1.6*SR)),h)]
        ov=[(q-LV[l['id']]) for q,t in w for l in nl if l['start']-.2<t+.2 and t<l['end']]
        if ov:x=x*10**(np.clip(-5-max(ov),-16,0)/20)
    n=min(len(x),N-i,int(2.6*SR));f=np.ones(n);k=min(n,int(.25*SR));f[-k:]=np.linspace(1,0,k);S[i:i+n]+=x[:n]*f[:,None]
if v!='none':
    env=np.abs(V).max(1);sos=signal.butter(2,5,fs=SR,output='sos');env=np.clip(signal.sosfiltfilt(sos,env)/.09,0,1)
    M=setl(M,-23)*(1-.45*env)[:,None];ride=np.zeros(N)
    for l in L.values():                             # câu nào nhạc dày thì tự hạ để giọng hơn nhạc >= 11 dB ở dải 1-4 kHz
        a,b=int(l['start']*SR),int(l['end']*SR);ride[max(0,a-int(.15*SR)):b+int(.12*SR)]=min(0,dbb(V[a:b])-dbb(M[a:b])-11)
    ride=signal.sosfiltfilt(signal.butter(1,3,fs=SR,output='sos'),ride);M=M*10**(ride/20)[:,None];S*=.42;X=V+M+S*(1-.3*env)[:,None]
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
