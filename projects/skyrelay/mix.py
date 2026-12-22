"""Offline stereo mix for the 10-second short. Times can be conformed after animation."""
from pathlib import Path
import numpy as np
import scipy.signal as sig
import soundfile as sf
import math
import subprocess

ROOT = Path(__file__).resolve().parents[2]
B = ROOT/'work'/'skyrelay'
HZ = 48000
R = np.random.default_rng(995)
track = np.zeros((HZ*10,2),dtype=float)
def put(x,sec,level,pan=0):
    i=round(sec*HZ)
    x=x[:len(track)-i]
    if x.ndim==1: x=np.column_stack((x,x))
    p=np.broadcast_to(pan,(len(x),))
    track[i:i+len(x)] += level*x*np.sqrt(np.column_stack((1-p,1+p)))
def wash(sec,dur,lower,upper,lvl,pan=(0,0),env=None):
    x=R.normal(size=(round(dur*HZ),2))
    x=sig.sosfilt(sig.butter(3,[lower,upper],'bandpass',fs=HZ,output='sos'),x,axis=0)
    x=(x+x.mean(axis=1)[:,None])*.5
    t=np.linspace(0,1,len(x))
    a=np.sin(t*np.pi)**2 if env is None else np.interp(t,*zip(*env))
    put((x/np.std(x))*a[:,None],sec,lvl,np.linspace(*pan,len(x)))
def sfx(name,time,amp,speed=1,pan=0):
    x,rate=sf.read(next((ROOT/'assets'/'sfx').rglob(name+'.wav')))
    if rate!=HZ or speed!=1:
        x=sig.resample(x,int(len(x)*HZ/rate/speed),axis=0)
    put(x,time,amp,pan)
def gem(sec,base,vol,pan):
    t=np.arange(0,1.4,1/HZ)
    a=sum(np.sin(2*np.pi*base*h*t)*np.exp(-d*t)*v for h,d,v in [(1.,3,.66),(2.004,7,.4),(3.994,7.7,.24),(5.403,16,.22),(8.1,22,.11)])
    put(a*np.clip(t/.003,0,1)*np.clip((1.4-t)/.06,0,1),sec,vol,pan)
def hit(sec,freq,level):
    t=np.arange(0,.74,1/HZ)
    x=np.sin(2*np.pi*(freq*t+4.3*(1-np.exp(-36*t))))*np.exp(-7*t)*np.clip(t*400,0,1)
    put(x,sec,level)
music,rate=sf.read(B/'sky-score.wav')
assert rate==HZ
t=np.arange(len(track))/HZ
duck=np.interp(t,[0,.5,1.45,1.67,2.45,3.35,3.9,4.02,4.42,6.9,7.19,7.43,7.75,9.7,10],[.73,.85,.73,.39,.78,.79,.52,.1,.87,.82,.65,.05,.73,.76,0])
put(music*duck[:,None],0,.7)
# Soft rushing pressure of wind high above the sea. Angled swishes follow the throw.
wash(0,10,85,420,.016,env=[(0,0),(.01,.8),(.3,.6),(.48,1),(.6,.68),(.8,.83),(.82,0),(.91,.56),(1,0)])
wash(0,.75,480,2800,.035,(.7,-.4))
sfx('cloth-swoosh',.045,.32,.83,-.37)
gem(.18,880,.125,-.52)
gem(.372,1318.5,.075,-.25)
sfx('thud-dull',.737,.34,1.28,.1)
sfx('whoosh-deep',1.019,.43,.94,-.16)
wash(1.04,1.38,125,1150,.067,(-.85,.83))
sfx('whip-snap',1.48,.5,.95,.39)
hit(1.664,51,.66)
sfx('punch-heavy',1.66,.4,1.06)
sfx('swipe-cinematic',1.79,.33,.86,.38)
sfx('shimmer-aha',2.02,.19,1.12,.31)
for at in [2.34,3.02,3.38,4.01]:
    wash(at,.46,710,4400,.026,(.83,-.72))
wash(2.3,2.3,125,900,.035,(.55,-.52))
sfx('whoosh-swish-large',2.31,.42,.79,-.22)
gem(3.71,1318.5,.155,.24)
sfx('suckback-vacuum',3.52,.23,1.13,.01)
wash(3.49,1.05,170,1600,.054,(-.85,.86))
sfx('bass-impact',4.16,.35,1.04)
hit(4.12,58,.56)
wash(4.12,3.26,110,680,.043,(.82,-.42))
sfx('whoosh-fast',4.91,.29,.85,.32)
sfx('swipe-organic',5.69,.3,.88,-.38)
sfx('cloth-swoosh',6.5,.4,.88,.44)
wash(6.19,1.24,430,2900,.053,(-.5,.63))
sfx('riser-short-1s',6.17,.16,.95,.15)
sfx('snap-glass',7.44,.37,.83)
hit(7.5,45,.74)
sfx('sub-boom-cinema',7.49,.3,1.37)
sfx('reveal-glass',7.52,.23,1.06)
gem(7.53,587.33,.22,-.16)
gem(7.57,880,.145,.13)
gem(7.67,1174.66,.095,.26)
wash(7.5,2.42,150,1450,.043,(-.21,.21))
sfx('cloth-swoosh',7.94,.16,.9,.13)
gem(8.72,1318.51,.064,.3)
track*=np.clip(t[:,None]/.011,0,1)*np.clip((10-t[:,None])/.39,0,1)
sf.write(B/'mix-float.wav',track,HZ,subtype='FLOAT')
subprocess.run(['ffmpeg','-v','error','-y','-i',str(B/'mix-float.wav'),'-af','loudnorm=I=-15:TP=-1.5:LRA=8','-ar','48000','-c:a','pcm_s24le',str(B/'mix.wav')],check=True)
