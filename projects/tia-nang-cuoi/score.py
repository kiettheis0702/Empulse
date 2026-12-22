"""Regenerate the original score before vidgen build. No recorded samples."""
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
R=48000
rng=np.random.default_rng(27)
TAU=np.pi*2
bus=np.zeros((R*29,2))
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
# Seashore, warm wood and glass. A recurring four-note phrase returns at night.
for s in [.04,2.1,4.08,6.10,22.8,25.2,26.9]:
    noise(s,2.26,310,2060,.024,.74,1.11,-.54)
    noise(s+.13,2.24,140,930,.032,.92,1.1,.51)
for i,(base,ch) in enumerate([(38,[54,57,61,64]),(35,[54,57,62,66]),(31,[50,54,57,59]),(33,[52,56,59,64])]):
    s=i*2.0;low(s,base,1.1);low(s+1,base+7,.76,.073);chord(s,ch,2.26,.039)
    for j in range(4):
        noise(s+.24+j*.5,.07,4700,10300,.016,.002,.066,.34)
        if j%2:noise(s+j*.5,.11,920,3700,.021,.005,.10,-.23)
        else:glide(s+j*.5,147,49,.12,.152)
    for j,m in enumerate([ch[0]+12,ch[2]+12,ch[1]+12,ch[3]+12]):bell(s+[.05,.42,1,1.25][j],m,.12,.94,(-1)**j*.38)
for s in [1.34,4.78]:
    for i in range(4):glide(s+i*.07,590+i*50,1080+i*102,.057,.086,-.4)
for i in range(5):noise(6.07+.266*i,.044,1400,3200,.055,.003,.039)
noise(7.62,1.10,260,2500,.046,.69,.39)
glide(7.73,110,596,.104,.75)
# The solar chord switches off and gives way to a moving stereo arpeggio.
chord(8.27,[42,54,59,62,69],1.91,.065);low(8.35,30,1.82,.25)
for i in range(5):bell(8.32+i*.061,[57,62,66,69,78][i],.1,1.16,i*.2-.48)
noise(9.80,.19,390,3900,.081,.003,.18);glide(9.81,470,46,.292,.37)
for i,(base,ch) in enumerate([(35,[54,57,61,62]),(31,[50,54,57,59]),(38,[54,57,61,64]),(33,[52,56,59,64]),(35,[54,57,61,62]),(31,[50,54,57,59]),(33,[52,57,59,64]),(33,[52,56,59,64])]):
    s=10.43+i*1.65
    low(s,base,1.62,.177);chord(s,ch,1.96,.048)
    for j in range(8):
        m=ch[[0,2,1,2,3,1,2,1][j]]+12
        bell(s+j*.20625,m,.09 if j%2 else .054,.86,.62*np.sin(j*1.3))
    for j in range(2):
        glide(s+j*.825,120,48,.142,.266)
        noise(s+j*.825+.41,.12,1200,7000,.019,.009,.11)
for s in [10.64,13.27,16.64,20.59,22.87]:
    noise(s-.29,.62,260,3300,.032,.33,.27)
    glide(s-.22,119,543,.067,.32,-.54);glide(s+.045,541,99,.06,.3,.53)
for s in [11.08,12.64,14.23,15.34,16.13,17.88]:
    glide(s,1590,740,.045,.17,.64);noise(s-.02,.32,700,2500,.025,.08,.22,-.67)
for j in range(8):bell(20.54+.205*j,81+([0,2,4,5,7,9,11,12][j])%12,.11,.39,(-1)**j*.48)
for j,m in enumerate([74,78,81,86]):bell(22.17+j*.046,m,.104,1.16,-.15)
bus[round(23.77*R):]*=np.clip(1-tr(29-23.77)[:,None]/.115,0,1)
# Nightfall. Pull the music out for the reaction and glass tap.
glide(23.81,532,92,.24,.239);noise(23.82,.10,700,3200,.074,.002,.095)
noise(24.04,4.62,215,1450,.024,.68,1.12,.19)
for s in [24.22,24.72,25.27,27.86]:
    for j in range(3):glide(s+.074*j,3710,4350,.011,.053,.66)
chord(24.7,[50,57,61,66],3.69,.044)
glide(25.87,984,328,.07,.52,-.29);noise(26.43,.12,2900,6890,.037,.001,.111)
for s,m in [(25.09,78),(25.45,76),(25.84,73),(26.58,69),(26.97,74),(27.24,78),(27.56,81),(27.63,86)]:bell(s,m,.16,1.17,.32*np.sin(s*9))
low(26.97,38,1.42,.18)
bus*=np.clip((28.75-tr(29))/.36,0,1)[:,None]
sf.write(Path(__file__).with_name('tide.wav'),bus*.90/abs(bus).max(),R,subtype='PCM_16')
