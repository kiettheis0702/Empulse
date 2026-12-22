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
# ---- nhạc "sân khấu đồ chơi": đàn gảy + mộc cầm + ocarina, Sol trưởng / Mi thứ, đổi đoạn theo lời ----
S=lambda i:L[i]['start'];Z=lambda i:L[i]['end']
G_=[['G2','D3','G3','B3','D4'],['E3','B3','E4','G4','B4'],['C3','G3','C4','E4','G4'],['D3','A3','D4','F#4','A4']]
MI=[['E3','B3','E4','G4'],['C3','G3','C4','E4'],['A2','E3','A3','C4'],['B2','F#3','B3','D#4']]
TUNE=['B4','D5','G5','D5','B4','E5','G5','E5','C5','E5','G5','E5','D5','F#5','A5','F#5']
def sneak(t0,t1,bt=.46,g=1.0,ch=MI,tick=False):            # rón rén: mộc cầm + gõ gỗ
    t=t0;i=0
    while t<t1-.06:
        c=ch[(i//8)%4];e(t,'marimba',c[[0,2,1,3,2,3,1,2][i%8]],.35,(.52 if i%8==0 else .38)*g,-.1)
        if i%2==1:e(t+bt/2,'xylophone',c[3],.2,.2*g,.25)
        e(t,'woodblock','a' if i%2==0 else 'b',.1,(.3 if tick else .2)*g,.25 if i%2 else -.25)
        if i%4==0:e(t,'frame_drum','large',.8,.36*g)
        t+=bt;i+=1
def groove(t0,t1,bt=.48,g=1.0,lead='glockenspiel',claps=True):  # vui: gảy đảo phách + trống hộp
    n=max(1,round((t1-t0)/bt));bt=(t1-t0)/n
    for i in range(n):
        t=t0+i*bt;c=G_[(i//4)%4];q=i%4
        e(t,'marimba',c[0],.5,(.58 if q%2==0 else .36)*g,-.1)
        for h,v in((.5,.42),(.75,.26)):
            for k,p in enumerate(c[2:]):e(t+bt*h+k*.012,'strumstick',p,.5,v*g*.8,.2)
        if q==0:
            for k,p in enumerate(c[1:]):e(t+k*.014,'strumstick',p,.8,.36*g,.2)
        if q%2==0:e(t,'cajon','bass',.4,.5*g)
        else:
            e(t,'cajon','slap',.2,.28*g)
            if claps:e(t,'claps','group',.3,.28*g)
        for h in(0,.5):e(t+bt*h,'shaker','down' if h==0 else 'up',.1,.2*g,.35)
        if lead=='glockenspiel':e(t,lead,TUNE[i%16],.8,.2*g,.25)
        elif lead=='ocarina' and i%2==0:e(t,lead,TUNE[i%16],bt*1.7,.26*g,.15)
def hit(t,ns,v=.5):
    for k,n in enumerate(ns):e(t+k*.02,'marimba',n,1.4,v);e(t+k*.03,'harp',n,2,v*.9)
def run_up(t1,ns,v=.36,st=.065):
    for k,n in enumerate(ns):e(t1-st*(len(ns)-k),'harp',n,1.0,v+.02*k)
# 1. toà nhà sập / trứng vào giỏ: rón rén, mỗi toà nhà một nốt tụt xuống
sneak(.1,A('L01','phổ')-.05,.44);sneak(A('L01','là')-.05,S('L02')-.1,.44)
for k,w in enumerate(['đang','thu','cơ','hội']):e(A('L01',w)+.2,'xylophone',['B4','G4','E4','B3'][k],.6,.5)
for k,n in enumerate(['D#5','C5','A4','F#4']):e(A('L01','phổ')+k*.09,'xylophone',n,.4,.4)
# 2. một năm vác mũi tên: hành khúc nhỏ, tới lúc bắn thì ngưng
sneak(S('L02'),A('L02','trường')-.1,.5,.8);groove(A('L02','trường')-.1,S('L03')-.1,.5,.8,lead=None,claps=False)
run_up(A('L03','kết'),['E4','G4','B4','E5'],.3);e(A('L03','đạt')+.02,'frame_drum','large',1,.6);e(A('L03','đạt')+.1,'xylophone','B3',.5,.4)
sneak(A('L03','mức'),Z('L04')-.05,.48,.8)
# 3. hai đoàn tàu -> hai bìa vở: nhịp vui
groove(S('L05')-.12,S('L07')-.05,.47,1.0,lead='glockenspiel');hit(A('L06','thêm'),['G3','B3','D4','G4','B4'],.4)
groove(S('L07')-.05,Z('L08')+.05,.47,.95,lead='ocarina');hit(A('L08','hỗ'),['C4','E4','G4','C5'],.4)
# 4. võng -> bảng rơi -> kéo co, rách thì im
t=S('L09')
for k,n in enumerate(['G3','D4','B3','G4']):e(t+k*.33,'mbira',n,1.2,.4,-.2)
sneak(A('L09','mới'),A('L09','phân'),.4,1.0,tick=True);sneak(A('L09','phân'),A('L09','rất')-.02,.27,1.0,tick=True)
for n in['E2','B2','E3']:e(A('L09','rất'),'marimba',n,1.6,.6)
run_up(S('L10')-.02,['D4','G4','B4','D5','G5','B5'],.32)
# 5. lớp 11: mở ra, áp phích là đỉnh
groove(S('L10'),S('L11')-.1,.5,.9,lead='ocarina');groove(S('L11')-.1,A('L11','xuất'),.49,.95,lead=None)
run_up(A('L11','xuất'),['G4','B4','D5','G5'],.32);hit(A('L11','xuất'),['G3','D4','G4','B4','D5'],.5);groove(A('L11','xuất'),Z('L11')+.1,.47,1.0)
for w,ns in(('lấy',['G3','B3','D4']),('xây',['A3','D4','F#4']),('bứt',['B3','E4','G4','B4','E5'])):hit(A('L12',w),ns,.5)
groove(S('L12')-.05,A('L12','lấy')-.1,.46,.7,lead=None,claps=False);run_up(A('L12','bứt'),['D4','F#4','A4','D5'],.3,.05)
groove(S('L13')-.05,Z('L13')+.1,.48,.95,lead='ocarina')
# 6. đồng hồ cát
sneak(S('L14'),Z('L14')+.1,.25,.95,tick=True)
# 7. nhắn tin -> chúc: trở lại vui, kết
groove(S('L15')-.05,Z('L15')+.1,.47,.9,lead=None);run_up(S('L16'),['D4','G4','A4','B4','D5'],.32)
groove(S('L16'),A('L16','nguyện'),.47,.95,lead='ocarina');hit(A('L16','nguyện'),['G3','D4','G4','B4','D5','G5'],.55);groove(A('L16','nguyện'),Z('L16')+.3,.46,1.05)
fin=Z('L16')+.64
for k,n in enumerate(['G2','D3','G3','B3','D4','G4','B4','D5','G5']):e(fin+k*.04,'harp',n,2.4,.5)
for n in['G3','B3','D4','G4']:e(fin,'marimba',n,1.6,.55);e(fin,'strumstick',n,1.8,.4);e(fin,'hand_chimes',n.replace('3','4'),2.0,.26)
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
