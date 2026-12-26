"""python kiem.py video.mp4 — khung nháy, khung tối, khung đen, đoạn đứng hình (chạy ~15 giây)"""
import sys,subprocess,numpy as np
w,h=108,192;b=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True,check=True).stdout
a=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(np.int16);n=len(a);d1=np.abs(a[1:]-a[:-1]).mean((1,2));d2=np.abs(a[2:]-a[:-2]).mean((1,2))
print('khung',n,'=',round(n/30,2),'s');print('nháy',[round((i+1)/30,2) for i in range(n-2) if d1[i]>9 and d1[i+1]>9 and d2[i]<.45*min(d1[i],d1[i+1])]);print('tối',[round(i/30,2) for i in np.where(a.mean((1,2))<22)[0]][:20])
print('đứng hình >0.5s',[round(i/30,2) for i in range(n-16) if d1[i:i+15].max()<.05][:20])
