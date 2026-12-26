"""P=<slug> VOICE=… python mix.py ra.wav: giọng + hiệu ứng (không nhạc, như video mẫu), -14 LUFS"""
import os,json,re,subprocess,pathlib,sys,math,numpy as np,soundfile as sf
from scipy import signal
ROOT=pathlib.Path(__file__).resolve().parents[2];SL=os.environ['P'];V=os.environ.get('VOICE','nhap');WK=ROOT/'work'/SL/V;SR=48000;I=json.loads((WK/'info.json').read_text('utf8'));N=int(I['end']*SR)
def load(p):
    x,r=sf.read(p,always_2d=True,dtype='float64')
    if r!=SR:g=math.gcd(r,SR);x=signal.resample_poly(x,SR//g,r//g)
    return np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
def m(p):return json.loads(re.search(r'\{[^{}]*\}',subprocess.run(['ffmpeg','-hide_banner','-i',str(p),'-af','loudnorm=I=-14:TP=-1.5:print_format=json','-f','null','-'],capture_output=True,text=True,encoding='utf8',errors='ignore').stderr,re.S).group())
X=np.zeros((N,2));S=np.zeros((N,2));idx={p.stem:p for p in (ROOT/'assets/sfx').rglob('*.wav')};rg=np.random.default_rng(7)
if V!='nhap':
    v=load(ROOT/f'projects/{SL}/voice/{V}.wav')[:N];X[:len(v)]=v*10**((-16-float(m(ROOT/f'projects/{SL}/voice/{V}.wav')['input_i']))/20)
for s in I['sfx']:
    if s['id']=='NHIEU':
        n=int(.5*SR);e=np.interp(np.arange(n)/SR,[0,.16,.5],[0,1,0])**1.5;x=signal.sosfilt(signal.butter(2,[700,7000],'band',fs=SR,output='sos'),rg.normal(size=n))*e*.5;x=np.repeat(x[:,None],2,1)
    else:x=load(idx[s['id']]);x=x[:int(1.8*SR)]/max(.05,np.abs(x).max());k=min(len(x),int(.2*SR));x[-k:]*=np.linspace(1,0,k)[:,None]
    i=max(0,int(s['t']*SR));n=min(len(x),N-i)
    if n>0:S[i:i+n]+=x[:n]*s['g']
env=np.clip(signal.sosfiltfilt(signal.butter(2,5,fs=SR,output='sos'),np.abs(X).max(1))/.08,0,1);X=X+S*.3*(1-.45*env)[:,None]
t=WK/'mix.wav';sf.write(t,np.clip(X*.8,-1,1),SR,subtype='PCM_24')
if V=='nhap':subprocess.check_call(['ffmpeg','-y','-v','error','-i',str(t),sys.argv[1]]);sys.exit()
g=-14-float(m(t)['input_i'])
for _ in range(3):
    subprocess.check_call(['ffmpeg','-y','-v','error','-i',str(t),'-af',f'volume={g}dB,aresample=192000,alimiter=limit=0.80:level=false:attack=3:release=60,aresample=48000','-c:a','pcm_s24le',sys.argv[1]]);z=m(sys.argv[1]);er=-14-float(z['input_i'])
    if abs(er)<.12:break
    g+=er
print('LUFS',z['input_i'],'TP',z['input_tp'])
