"""Recover and verify both one-off Colab exports. Never create a new runtime."""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import subprocess
from datetime import datetime, timezone
import time

here=Path(__file__).resolve().parent
W=here.parents[1]/'work'/'skyrelay'
parser=argparse.ArgumentParser()
parser.add_argument('--notebook',type=Path,default=Path('H:/My Drive/Colab Notebooks/Skyrelay-A100-CU30.ipynb'))
parser.add_argument('--until',default='')
parser.add_argument('--seconds',type=int,default=0)
parser.add_argument('--decode',action='store_true')
opts=parser.parse_args()
folder=opts.notebook
limit=time.monotonic()+opts.seconds
last_mtime=None
def read_out():
    nb=json.loads(folder.read_text(encoding='utf-8-sig'))
    rows, data=[],[]
    for cell in nb['cells']:
        for o in cell.get('outputs',[]):
            if o['output_type']=='stream':
                rows += [x.strip() for x in ''.join(o['text']).splitlines() if x.strip().startswith("SR ") or 'SKYRELAY COMPLETE' in x]
            if o['output_type']=='error':
                rows.append('ERROR '+o.get('ename','')+' '+str(o.get('evalue',''))[:150])
            if 'data' in o:data.append(o['data'])
    return rows,data

def collect(rows,data):
    # The synced notebook may replace a large output with a placeholder.
    stdout = W/'colab'/'exported.txt'
    for text in rows+(stdout.read_text(encoding='utf8').splitlines() if stdout.exists() else []):
        m=re.search(r'EXPORTED (skyrelay-(?:throw|dive)\.mp4) (\d+) ([a-f0-9]{64})',text)
        if not m:continue
        name,length,sha=m.groups()
        path=W/'colab'/name
        if path.exists() and hashlib.sha256(path.read_bytes()).hexdigest()==sha:continue
        candidates=[p.read_bytes() for p in (Path.home()/'Downloads').glob(name[:-4]+'*.mp4') if p.stat().st_size==int(length)]
        for out in data:
            if 'video/mp4' in out:
                candidates.append(base64.b64decode(''.join(out['video/mp4'])))
            html=''.join(out.get('text/html',''))
            for src in re.findall('data:video/mp4;base64,([A-Za-z0-9+/=\\s]+)',html):
                candidates.append(base64.b64decode(src))
        for raw in candidates:
            if len(raw)==int(length) and hashlib.sha256(raw).hexdigest()==sha:
                path.write_bytes(raw)
                print('SHA verified',name,sha)
                break
        else: print('Waiting for download',name)
    return rows

while True:
    try:
        mtime=folder.stat().st_mtime
        if mtime!=last_mtime:
            rows,data=read_out()
            collect(rows,data)
            last_mtime=mtime
            if opts.until and (any(re.search(opts.until,line) or 'ERROR ' in line for line in rows)):break
    except (OSError,ValueError):
        if not opts.seconds: raise
    if time.monotonic()>=limit:break
    time.sleep(max(0,min(limit-time.monotonic(),12)))
print('Saved',datetime.fromtimestamp(mtime).isoformat(timespec='seconds'),'now',datetime.now().isoformat(timespec='seconds'))
print('\n'.join(rows[-5:]))
(W/'colab'/'progress.log').write_text('\n'.join(rows),encoding='utf8')
if opts.decode:
    for name in ('throw','dive'):
        path=W/'colab'/f'skyrelay-{name}.mp4'
        if not path.is_file():continue
        desc=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=width,height,nb_read_frames,avg_frame_rate','-of','json',str(path)]))['streams'][0]
        print(name,desc)
        assert desc['nb_read_frames']=='81' and desc['width']==1280 and desc['height']==720
        out=W/'local'/'output'/('a100-'+name)
        out.mkdir(exist_ok=True,parents=True)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-threads','1','-i',str(path),'-fps_mode','passthrough','-threads','1',str(out/'raw_%05d_.png')],check=True)
        subprocess.run(['ffmpeg','-loglevel','error','-y','-threads','1','-i',str(path),'-vf',r'select=not(mod(n\,5)),scale=308:-2,tile=4x5','-threads','1','-frames:v','1','-q:v','2',str(W/'colab'/f'{name}-check.jpg')],check=True)
