"""A small original score for the 62.45 s film. No recorded samples."""
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, chirp
import soundfile as sf
R=48000
TAU=2*np.pi
rng=np.random.default_rng(84)
mix=np.zeros((63*R,2))
time=lambda d:np.arange(round(R*d))/R
def add(start,y,pan=0,send=0):
    i=round(R*start)
    n=min(len(mix)-i,len(y))
    if n<=0:return
    mix[i:i+n]+=y[:n,None]*np.sqrt([1-pan,1+pan])
    if send:
        for delay,f in [(.079,.16),(.136,.105),(.271,.087),(.441,.037)]:
            add(start+delay,y*(send*f),-.86*pan)
def env(x,a,b):
    return np.minimum(1,x/a)*np.clip((x[-1]-x)/b,0,1)
def piano(start,note,d=2.2,a=.142,pan=0):
    x=time(d)
    p=x*TAU*440*2**((note-69)/12)
    y=(np.sin(p+.29*np.sin(2*p)*np.exp(-x*12))+.28*np.sin(p*1.003)
       +np.exp(-x*2.64)*(.24*np.sin(2.003*p)+.11*np.sin(3.016*p))
       +.053*np.sin(5.014*p)*np.exp(-x*7))
    add(start,a*y*env(x,.008,.32)*np.exp(-3.4*x/d),pan,.8)
def bow(t,notes,d=3.4,a=.036):
    x=time(d)
    for j,n in enumerate(notes):
        p=x*TAU*440*2**((n-69)/12)+.04*np.sin(x*28+j)
        y=np.sin(p)+.6*np.sin(p*1.0061)+.21*np.sin(2*p)+.11*np.sin(3*p)
        add(t,a*y*(.85+.15*np.cos(4*x+j))*env(x,.37,.68)**1.5,(-1)**j*.48,.45)
def rustle(t,d,band,a=.03,pan=0,attack=.13,release=.44):
    x=time(d)
    y=sosfilt(butter(3,band,btype='bandpass',fs=R,output='sos'),rng.normal(size=len(x)))
    add(t,a*y/np.std(y)*env(x,attack,release),pan)
def glint(t,note,pan=.34):
    piano(t,note,1.27,.096,pan);piano(t+.065,note+7,1.3,.065,-pan)
def knock(t,f=462,pan=0):
    x=time(.134)
    add(t,.104*chirp(x,f,.134,f*.82)*env(x,.002,.128)**3,pan,.5)
    rustle(t,.06,(1800,4830),.032,pan,.002,.05)
def pulse(t,v=.11):
    x=time(.39)
    add(t,v*np.sin(TAU*(49*x+4.2*(1-np.exp(-31*x))))*env(x,.007,.31)*np.exp(-x*4))
# Birthday motif, short answer, room and a plate sliding across the table.
for t0 in [0,55.94]:
    rustle(t0,5.66,(210,670),.011,-.25,.5,.7)
    for j,n in enumerate([69,76,73,71,68,69]):
        piano(t0+[.02,.76,1.22,2.34,3,3.42][j],n,2.12,.125 if j%2 else .103,.53*np.sin(2*j))
    bow(t0,[45,52,59,61],3.38,.031)
    bow(t0+2.91,[42,54,57,61],3.65,.032)
    rustle(t0+.42,.96,(478,1307),.028,-.46,.25,.58)
    knock(t0+1.65,760);knock(t0+1.7,1023)
bow(5.55,[40,47,52,59],3.5,.033)
piano(5.75,68,2.6,.12,.09)
rustle(6.27,1.41,(168,1200),.035,-.4,.75,.61)
# Night outside. Rains on the pane, an almost absent motif.
for t0 in [7.27,10.54,13.66,16.88]:
    rustle(t0,3.64,(340,940),.014,.4,.61,.97)
    rustle(t0,3.74,(2148,4000),.009,-.68,.52,.86)
for j,n in enumerate([38,35,33]):
    t0=7.26+3.45*j
    piano(t0,n,3.57,.14,-.15)
    bow(t0,[n+12,n+19,n+26],3.96,.027)
    piano(t0+.41,66-2*j,3.38,.086,.56)
    piano(t0+1.96,62-2*j,3.5,.065,-.53)
for s in [9.67,14.41,17.69]: pulse(s,.14)
# Poster brush, footsteps, voices embodied by the rhythm of the crowd.
for s in [18.07,19.52,20.74,21.72,22.65]:
    rustle(s,.36,(871,3561),.028,-.51,.081,.198)
for i,(n,ch) in enumerate([(42,[54,57,61]),(38,[50,57,64]),(45,[52,57,61]),(40,[52,56,59]),(38,[54,57,62]),(40,[52,59,63])]):
    s=18.15+i*2.45
    bow(s,ch,2.89,.038)
    for k in range(4):
        p=s+k*.6125
        pulse(p,.107)
        if i in [2,3]:
            rustle(p,.24,(105,580),.055,(-1)**k*.43,.021,.2)
            rustle(p+.017,.15,(1550,2370),.018,.12,.024,.12)
        if k%2==0:piano(p,n,1.12,.134)
        piano(p+.14,ch[k%3]+12,.9,.055,.47*np.cos(k*3))
for k in range(6):knock(30.11+k*.24,1380-120*k,-.56+.15*k)
rustle(32.64,1.33,(223,1270),.037,-.32,.876,.411)
# Three timbres placed separately at the three gate closures.
for k in range(3):
    s=37.61+k*.31
    glint(s,[76,81,85][k],-.44+k*.44)
    knock(s,685+163*k,-.46+k*.46)
for i,(n,ch) in enumerate([(42,[54,61,64]),(40,[52,56,59]),(38,[50,57,61]),(35,[47,54,57]),(38,[50,57,62]),(40,[52,56,59])]):
    s=33.12+i*2.34
    piano(s,n,2.22,.138)
    bow(s,ch,2.64,.036)
    for k in range(8):
        if i==3 and k%3:continue
        piano(s+k*.2925,[ch[0],ch[1],ch[2],ch[1]][k%4]+12,.83,.067 if k%2 else .053,.56*np.sin(k))
for i in range(6):
    pulse(40.13+i*1.08,.145);pulse(40.37+i*1.08,.091)
glint(46.87,81)
# Freewheel tick, air, bicycle bell and front door.
rustle(46.89,5.84,(280,2000),.024,.2,.36,.77)
for i in range(69):
    rustle(47.09+i*.079,.027,(1850,4555),.011,(-1)**i*.39,.003,.024)
for i,ch in enumerate([[45,57,61,66],[42,54,57,64],[38,50,57,61],[40,52,56,59]]):
    s=47.02+i*2.17
    bow(s,ch[1:],2.75,.034);piano(s,ch[0],1.99,.139)
    for j in range(4):
        piano(s+.52*j,ch[[2,3,1,3][j]]+12,1.29,.083,.2*(-1)**j)
glint(49.35,87);glint(49.68,87)
glint(53.39,82);knock(53.45,363,.33)
rustle(59.53,.66,(760,4700),.03,.41,.15,.48)
piano(60.93,45,1.48,.16)
for j,n in enumerate([69,73,76,81]):piano(60.95+.086*j,n,1.45,.135,.28*(-1)**j)
mix*=np.clip((62.43-time(63))/.47,0,1)[:,None]
sf.write(Path(__file__).with_name('table.wav'),mix*.88/abs(mix).max(),R,subtype='PCM_16')
