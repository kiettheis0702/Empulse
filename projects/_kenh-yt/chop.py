"""Đo chớp sáng: python -X utf8 projects/_kenh-yt/chop.py <mp4…>. Từ 7 lần đảo/giây trở lên là NGHI NGỜ, phải xem khung liên tiếp vì vật chạy qua cũng bị báo. Công cụ tự làm, không phải chứng nhận."""
# Chop ca vung: do sang trung binh cua tung 1/4 khung (va o giua) dao len/xuong >=10%, >3 cap trong 1 giay
import subprocess,sys,os,numpy as np
W,H=32,18
for f in sys.argv[1:]:
    p=subprocess.run(['ffmpeg','-v','error','-threads','3','-i',f,'-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    L=(np.frombuffer(p,np.uint8).reshape(-1,H,W)/255.)**2.2
    R={'TT':L[:,:9,:16],'TP':L[:,:9,16:],'DT':L[:,9:,:16],'DP':L[:,9:,16:],'GIUA':L[:,4:13,8:24]}
    bad={}; mx=0
    for k,a in R.items():
        x=a.mean((1,2)); lo=hi=x[0]; d=0; t=[]
        for i,v in enumerate(x):
            if d<=0: lo=min(lo,v)
            if d>=0: hi=max(hi,v)
            if d<=0 and v-lo>=.1 and lo<.8: d=1;hi=v;t.append(i)
            elif d>=0 and hi-v>=.1 and v<.8: d=-1;lo=v;t.append(i)
        for j in range(len(t)):
            n=sum(1 for q in t[j:j+12] if q-t[j]<=30); mx=max(mx,n)
            if n>=7: bad.setdefault(round(t[j]/30,1),[]).append(k)
    print(os.path.basename(f).split('.')[0],'| dao chieu nhieu nhat trong 1 giay:',mx,'|',bad or 'DAT',flush=True)
