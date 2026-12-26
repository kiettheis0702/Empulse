"""Tiếng cho video so 6 kiểu: python tieng.py ra.wav"""
import sys,subprocess,numpy as np,soundfile as sf
from scipy import signal
import kieu as K
SR=48000;P=K.P
def ld(p):
    x,r=sf.read(p,always_2d=True)
    if r!=SR:x=signal.resample_poly(x,SR,r,axis=0)
    return np.repeat(x,2,1) if x.shape[1]==1 else x[:,:2]
rms=lambda x:np.sqrt((x**2).mean());N=int(K.END*SR)
V=ld(P/'voice/ngoc-huyen.wav');M=ld(K.ROOT/'work'/P.name/'ngoc-huyen/music.wav');idx={p.stem:p for p in (K.ROOT/'assets/sfx').rglob('*.wav')}
a=int((K.L['start']-.1)*SR);b=int((K.L['end']+.15)*SR);v=V[a:b].copy();v[:480]*=np.linspace(0,1,480)[:,None];v[-960:]*=np.linspace(1,0,960)[:,None];v*=.11/rms(v)
s0=int((K.O-K.HK)*SR);n=int(K.SEG*SR);mu=M[s0:s0+n].copy();mu*=.05/rms(mu);h=int(.04*SR);mu[:h]*=np.linspace(0,1,h)[:,None];mu[-h*3:]*=np.linspace(1,0,h*3)[:,None]
env=np.full(n,1.);env[int((K.HK+K.t(0)-.2)*SR):int((K.HK+K.L['end']-K.O)*SR)]=.38;env=signal.sosfiltfilt(signal.butter(1,4,fs=SR,output='sos'),env);mu*=env[:,None]
X=np.zeros((N+SR,2))
def put(x,t,g=1):i=int(t*SR);X[i:i+len(x)]+=x[:len(X)-i]*g
def fx(i,t,g):
    x=ld(idx[i])[:int(1.5*SR)];put(x/max(1e-6,abs(x).max()),t,g)
for i in range(6):
    z=i*K.SEG;put(mu,z);put(v,z+K.HK+K.L['start']-.1-K.O);fx('whoosh-swish-large',max(0,z-.05),.16);[fx('pop-organic',z+K.HK+K.m[k]-.05,.07) for k in('t0','g0','r0')]
z=6*K.SEG;e=M[-int(4.6*SR):][:int(4*SR)].copy();e*=.06/rms(e);e[-SR:]*=np.linspace(1,0,SR)[:,None];put(e,z);fx('whoosh-swish-large',z-.05,.16);[fx('pop-organic',z+.12+j*.09,.12) for j in range(6)]
X=X[:N];X*=.8/abs(X).max();sf.write(sys.argv[1]+'.tam.wav',X,SR)
subprocess.check_call(['ffmpeg','-y','-v','error','-i',sys.argv[1]+'.tam.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000',sys.argv[1]])
