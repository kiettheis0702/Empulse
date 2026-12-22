"""Compare first minute and second minute of user-provided local reference files.
Reproduce on Windows with python measure.py <path to local reference directory>
from the repo root. Expects ffmpeg, numpy, OpenCV and 640 x 360 / 30fps MKVs
named for the four IDs below. Does not fetch or save source footage.
"""
from pathlib import Path
import csv, sys, subprocess as sp, numpy as np, cv2 as cv
cv.setNumThreads(1)
out=Path(__file__).resolve().parent
refs=['I9hJ_Rux9y0','PqtggjVAi8M','lXfEK8G8CUI','pHJIhxZEoxg']
sources={'cafe':Path('exports/nam-sau-gap-lai/nam-sau-gap-lai.mp4'),**{x:Path(sys.argv[1])/(x+'.mkv') for x in refs}}
rows=[]
def calc(src,file):
    step,limit=(6,600) if src=='cafe' else (3,1200)
    cmd=['ffmpeg','-v','error','-threads','1','-filter_threads','1','-i',str(file),'-an','-vf',rf'select=not(mod(n\,{step})),scale=320:180:flags=area','-frames:v',str(limit),'-fps_mode','passthrough','-pix_fmt','rgb24','-threads','1','-f','rawvideo','pipe:1']
    p=sp.Popen(cmd,stdout=sp.PIPE)
    for i in range(limit):
        v=np.frombuffer(p.stdout.read(320*180*3),dtype='uint8').reshape(180,320,3)
        lum=cv.cvtColor(v,cv.COLOR_RGB2GRAY)
        sat=np.mean(cv.cvtColor(v,cv.COLOR_RGB2HSV)[...,1])/255
        # Fraction of fine luminance detail in the four busiest of 16 rectangles.
        detail=cv.absdiff(lum,cv.GaussianBlur(lum,(7,7),1.6)).astype(float)
        grid=detail.reshape(4,45,4,80).sum(axis=(1,3)).ravel()
        focus=sorted(grid)[-4:]
        ratio=sum(focus)/max(grid.sum(),1)
        delta=cv.absdiff(lum,prev) if i%600 else None
        changes=[float(np.mean(delta>n)) for n in (10,20,30)] if delta is not None else [np.nan]*3
        rows.append([src,i/10,*[round(x,5) for x in (sat,detail.mean(),ratio,*changes)]])
        prev=lum
    assert not p.wait()
    print('Measured',src,flush=True)
for src,file in sources.items():calc(src,file)
with (out/'samples-10hz.csv').open('w',newline='',encoding='utf8') as f:
    write=csv.writer(f)
    write.writerow(['clip','s','saturation','detail','top_quartile_detail_share','Y10','Y20','Y30'])
    write.writerows(rows)
with (out/'comparison.csv').open('w',newline='',encoding='utf8') as f:
    write=csv.writer(f)
    write.writerow(['clip','start_s','end_exclusive_s','n_images','mean_sat','mean_detail','mean_top_quartile_share','median_Y10','median_Y20','median_Y30','Y20_p10','Y20_p90','Y20_lt_0.02','Y20_gt_0.20'])
    for src in sources:
        windows=[(0,60),(60,120)] if src!='cafe' else [(0,60),(0,5.5),(7.3,10.5),(10.5,17.3),(18.5,23.1),(23.1,26.3),(26.4,29.5),(29.5,33),(33.7,39.9),(40,46.9),(46.9,52.9),(53,55.9),(56,60)]
        for a,b in windows:
            x=np.array([r[2:] for r in rows if r[0]==src and a<=r[1]<b])
            changes=x[1:,3:]
            y=changes[:,1]
            vals=[*x[:,:3].mean(axis=0),*np.median(changes,axis=0),*np.percentile(y,[10,90]),np.mean(y<.02),np.mean(y>.2)]
            write.writerow([src,a,b,len(x),*[round(i,5) for i in vals]])
