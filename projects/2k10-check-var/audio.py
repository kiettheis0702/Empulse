"""python audio.py <van|toan> info.json ra.wav — nhạc nền vui nhẹ tự soạn (marimba) + SFX + giọng nháp, chuẩn -14 LUFS."""
import json,sys,re,subprocess,pathlib,math
import numpy as np, soundfile as sf
from scipy import signal
R=pathlib.Path(__file__).parent.resolve();ROOT=R.parents[1];de=sys.argv[1];I=json.loads(pathlib.Path(sys.argv[2]).read_text('utf8'));END=I['end'];t=I['t'];SR=48000;N=int(END*SR);WK=ROOT/'work'/R.name/de
ev=[];e=lambda T,i,p,d,v,pan=0:0<=T<END-.15 and ev.append(dict(t=round(T,4),inst=i,pitch=p,dur=d,vel=round(v,3),pan=pan))
CH=[['C3','G3','C4','E4','G4','C5'],['A2','E3','A3','C4','E4','A4'],['F2','C3','A3','C4','F4','A4'],['G2','D3','B3','D4','G4','B4']]
bt=60/112
for i in range(int(END/(bt*4))+1):
    c=CH[i%4]
    for k,(j,v) in enumerate([(0,.5),(3,.3),(4,.36),(None,0),(2,.34),(5,.4),(4,.3),(3,.26)]):
        if j is not None:e(i*bt*4+k*bt/2,'marimba',c[j],.4,v,.1)
    for k in(0,2):e((i*4+k)*bt,'cellos_pizz',c[0 if k==0 else 1],.35,.42,-.1)
WK.mkdir(parents=True,exist_ok=True);(WK/'score.json').write_text(json.dumps(dict(dur=END+.2,seed=7,room=dict(size=.3,mix=.12),fade_out=.6,events=sorted(ev,key=lambda q:q['t']),loops=[])),'utf8')
subprocess.run([sys.executable,'-m','vidgen','lemo','score',str(WK/'score.json'),'-o',str(WK/'music.wav')],cwd=ROOT,check=True,stdout=subprocess.DEVNULL)
def load(p):
    x,r=sf.read(p,always_2d=True,dtype='float64')
    if r!=SR:g=math.gcd(r,SR);x=signal.resample_poly(x,SR//g,r//g)
    return np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
def meas(x):return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True).stderr.decode('utf8','ignore'))[-1])
setl=lambda x,L:x*10**((L-meas(x))/20)
def put(X,x,T):i=int(T*SR);n=min(len(x),N-i);X[i:i+n]+=x[:n]
V=np.zeros((N,2))
for k,T in(('mo',t['mo']),('1',t['q'])):put(V,load(R/f'voice/{de}-{k}.wav'),T)
V=setl(V,-15.5);M=np.zeros((N,2));put(M,load(WK/'music.wav'),0);M=setl(M,-25)
env=np.clip(signal.sosfiltfilt(signal.butter(2,4,fs=SR,output='sos'),np.abs(V).max(1))/.09,0,1);M*=(1-.5*env)[:,None]
idx={p.stem:p for p in (ROOT/'assets/sfx').rglob('*.wav')};S=np.zeros((N,2));rng=np.random.default_rng(3)
for s in I['sfx']:
    if s['id']=='but': # tiếng dạ bút miết giấy, tự tổng hợp
        d=.5 if s['t']<1 else 1.3;n=int(d*SR);x=signal.sosfilt(signal.butter(2,[1800,6500],'band',fs=SR,output='sos'),rng.normal(0,.09,n))*(np.sin(np.linspace(0,np.pi,n))**.4)*(.7+.3*np.sin(np.linspace(0,d*38,n)));x=np.repeat(x[:,None],2,1)
    else:x=load(idx[s['id']]);x=x/np.abs(x).max()*.5
    x=x[:int(1.8*SR)].copy();k=min(len(x),int(.15*SR));x[-k:]*=np.linspace(1,0,k)[:,None];put(S,x*s['g'],s['t'])
X=V+M+S*.55;sf.write(WK/'mix.wav',np.clip(X*.7,-1,1),SR,subtype='PCM_24');g=-14-meas(X*.7)
for _ in range(3):
    subprocess.check_call(['ffmpeg','-y','-v','error','-i',str(WK/'mix.wav'),'-af',f'volume={g}dB,alimiter=limit=0.8:level=false:attack=3:release=60','-ar','48000','-c:a','pcm_s24le',sys.argv[3]]);l=meas(load(sys.argv[3]));g+=-14-l
    if abs(-14-l)<.15:break
print(de,'LUFS',l)
