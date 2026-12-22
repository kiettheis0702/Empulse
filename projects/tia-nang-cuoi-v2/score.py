"""Regenerate the original score before vidgen build. No recorded samples."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
R=48000
rng=np.random.default_rng(27)
TAU=np.pi*2
bus=np.zeros((R*46,2))
def place(start,x,pan=0.0):
    i=round(start*R);n=min(len(x),len(bus)-i)
    if n<=0:return
    bus[i:i+n]+=x[:n,None]*np.sqrt([1-pan,1+pan])
def tr(d):return np.arange(round(d*R))/R
def env(t,a,b):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/b)
def bell(s,m,g=.14,d=1.1,p=0.0):
    t=tr(d);f=440*2**((m-69)/12);z=TAU*f*t
    x=(np.sin(z)+.28*np.sin(2.004*z)*np.exp(-6*t)+.14*np.sin(3.01*z)*np.exp(-13*t)+.064*np.sin(z*5.14)*np.exp(-9*t))
    x*=g*env(t,.007,.128)*np.exp(-3.9*t/d)
    place(s,x,p);place(s+.194,x*.15,-p);place(s+.381,x*.07,p)
def low(s,m,d,g=.126):
    t=tr(d);z=TAU*t*440*2**((m-69)/12)
    x=(np.sin(z)+.31*np.sin(2*z)+.13*np.sin(3*z))*np.exp(-1.9*t/d)*env(t,.021,.20)*g
    place(s,x)
def chord(s,notes,d,amp=.045):
    t=tr(d)
    for j,m in enumerate(notes):
        z=TAU*t*440*2**((m-69)/12)
        u=env(t,.32,.5)**1.4*(.81+.15*np.sin(3.4*t+j))
        x=(np.sin(z)+.42*np.sin(z*1.002)+.12*np.cos(z*2.004))*u*amp
        place(s,x,(-1)**j*.47)
def noise(s,d,l,h,g,a=.12,rel=.42,pan=0):
    t=tr(d)
    x=signal.sosfilt(signal.butter(3,[l,h],fs=R,btype='bandpass',output='sos'),rng.standard_normal(t.size))
    x=x/(x.std()+1e-8)
    place(s,x*env(t,a,rel)**1.3*g,pan)
def glide(s,f1,f2,g,d,pan=0):
    t=tr(d);a=signal.chirp(t,f1,d,f2,method='logarithmic')*env(t,d*.15,d*.85)*g
    place(s,a,pan)

# Compose the shore and the space cues on different clocks. Reverb is on notes only.
for s in [0,2.06,4.63,7.1,9.7,29.91,35.03,36.45,39.49,41.59,43.48]:
    noise(s,2.47,334,2180,.017,.81,1.36,-.50)
    noise(s+.18,2.29,148,905,.026,.67,1.22,.58)
def tap(s,n,p=.35):
    noise(s,.044,1900,5920,.053,.002,.038,p)
    glide(s,n*1.28,n,.115,.078,p)
def bird(t,p):
    glide(t,1620,2300,.032,.11,p)
    glide(t+.085,2230,1970,.031,.19,p)
    glide(t+.33,1700,1920,.022,.098,p)
# Motif A. Mandolin-like plucks over a syncopated warm bass.
for i,(root,ch) in enumerate([(38,[54,57,61,64]),(35,[54,57,62,66]),(31,[50,54,57,59]),
                               (38,[54,57,61,64]),(31,[50,54,57,59]),(33,[52,56,59,64])]):
    s=i*2.0
    low(s,root,1.40);chord(s,ch,2.28,.035)
    if i!=0:low(s+1.21,root+7,.65,.09)
    for j in range(4):
        if j%2:noise(s+j*.5,.101,880,3500,.018,.005,.096,-.33)
        else:glide(s+j*.5,147,49,.098,.141)
    for j,m in enumerate([ch[0]+12,ch[2]+12,ch[1]+12,ch[3]+12]):
        bell(s+[.02,.37,.87,1.34][j],m,.125 if i%2 else .096,1.075,(-1)**j*.4)
# Sun switch, crab's feet, two claws, squeaky glasses.
tap(1.42,540);glide(1.48,240,44,.23,.30)
for i in range(8):
    noise(1.98+i*.166,.057,1150,2400,.03,.004,.048,-.64)
tap(3.18,867,-.5);tap(3.28,1207,-.49);tap(4.83,600,-.34);tap(4.94,794,-.40)
bird(5.9,-.69)
bell(7.24,85,.076,1.64,.53)
noise(10.68,.25,1400,4700,.026,.049,.14,.35)
tap(10.83,988);tap(11.46,625,.23)
noise(11.55,.83,160,1820,.046,.55,.28)
# A broad chord during the cut to the Sun. Switch it off at the instant of darkness.
chord(11.81,[38,45,54,57,61],3.06,.047)
low(12.04,30,2.52,.16)
for i in range(4):bell(12.20+i*.102,[62,66,69,76][i],.084,1.53,.35-.18*i)
noise(14.57,.14,450,2600,.043,.004,.134)
glide(14.60,313,54,.221,.382)
# Motif B. The passing ray and a pulse corresponding to the travelling clock.
progression=[(35,[54,57,61,62]),(31,[50,54,57,59]),(38,[54,57,61,64]),(33,[52,56,59,64])]
for i in range(10):
    base,ch=progression[i%4]
    s=15.04+i*1.92
    low(s,base,1.72,.127)
    chord(s,ch,2.21,.042)
    for j in range(8):
        if i in [0,7,8] and j%2: continue
        m=ch[[0,2,1,2,3,1,2,1][j]]+12
        bell(s+j*.24,m,.078 if j%2 else .060,.87,.61*np.sin(j*1.3))
    for j in range(2):
        glide(s+j*.96,101,50,.099,.24)
        noise(s+j*.96+.48,.11,1000,4600,.011,.013,.09)
for s in [18.57,19.58,23.36,24.27,25.27,26.31,27.32,28.38,32.90]:
    tap(s,1110 if s>24 else 891,.4)
# A straw slurp connected to the drink, a clink, an answering melody.
for i in range(7):
    glide(31.49+i*.084,393+i*43,797+i*96,.048,.094,.18)
noise(31.56,.47,720,1600,.023,.10,.29,.32)
tap(32.54,688,.28)
for j,m in enumerate([74,78,81,86]):bell(33.92+j*.045,m,.125,1.47,-.23)
chord(34.07,[38,50,57,61,66],3.94,.05)
for j,m in enumerate([69,74,78]):bell(35.17+j*.314,m,.092,1.35,.2)
bell(36.81,86,.18,1.09,.54)
# Drop music before 'tối om'. An audible pause precedes the new conclusion.
k=round(37.53*R);h=round(39.43*R)
bus[k:h]*=np.clip(1-np.arange(h-k)[:,None]/(.435*R),0,1)
tap(38.41,530);glide(38.42,336,57,.139,.205)
for s in [38.99,39.49,42.39,43.95]:
    for j in range(3):glide(s+.069*j,3695,4240,.011,.061,.63)
tap(39.34,1003);tap(40.10,644)
chord(39.89,[50,57,61,66],3.25,.044);chord(42.77,[50,57,62,66,69],2.73,.044)
for s,m in [(40.30,74),(40.68,78),(41.17,76),(41.97,73),(42.33,69),(43.28,74),(43.96,78),(44.07,81),(44.22,86)]:
    bell(s,m,.145,1.36,.35*np.sin(s*9))
low(43.15,38,2.06,.173)
bus*=np.clip((45.55-tr(46))/.47,0,1)[:,None]
sf.write(Path(__file__).with_name('tide.wav'),bus*.90/abs(bus).max(),R,subtype='PCM_16')
