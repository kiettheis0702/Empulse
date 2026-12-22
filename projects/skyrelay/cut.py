"""Frame-accurate cuts and exposure timing. No pan/zoom, tweening or still substitutions."""
from pathlib import Path
import argparse,subprocess,json
from fractions import Fraction
import tempfile

here=Path(__file__).resolve().parent
w=here.parents[1]/'work'/'skyrelay'
local=w/'local'
args=argparse.ArgumentParser()
args.add_argument('edit')
args.add_argument('--proxy',action='store_true')
cfg=args.parse_args()
edit=json.loads(Path(cfg.edit).read_text(encoding='utf8'))
spin=w/edit['spin']
spin.mkdir(exist_ok=True)
if not (spin/'0035.png').exists() or (spin/'0035.png').stat().st_mtime<(w/(edit['spin']+'.mp4')).stat().st_mtime:
    subprocess.run(['ffmpeg','-v','error','-threads','1','-y','-i',str(w/(edit['spin']+'.mp4')),'-threads','1','-start_number','0',str(spin/'%04d.png')],check=True)
shots={}
frames=[]
for name,start,end,length in edit['edl']:
    if name not in shots:
        d=spin if name=='spin' else local/('output' if cfg.proxy else 'master')/name
        shots[name]=sorted(d.glob('*.png'))
    files=shots[name]
    if end is None:end=len(files)-1
    assert 0<=start<=end<len(files) and length>0 and (end-start)*2+2>=length, name
    for i in range(length):
        index=start+round(Fraction(i*(end-start),max(1,length-1)))
        frames.append((name,index,files[index]))
assert len(frames)==240
(w/'exposures.json').write_text(json.dumps([[n,i] for n,i,_ in frames]))
print([(key,len({i for n,i,_ in frames if n==key})) for key in shots])
with tempfile.TemporaryDirectory(dir=w) as stage:
    for i,(_,_,f) in enumerate(frames):
        (Path(stage)/('%04d.png'%i)).hardlink_to(f)
    h=540 if cfg.proxy else 1080
    out=w/('proxy.mp4' if cfg.proxy else 'edit.mp4')
    # A single encode directly from the selected PNGs of the same resolution.
    if cfg.proxy:
        import numpy as np
        from PIL import Image
        cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r','24','-i','pipe:0']
    else:
        cmd=['ffmpeg','-loglevel','error','-y','-threads','1','-framerate','24','-i',str(Path(stage)/'%04d.png')]
    cmd += ['-vf',edit.get('grade','null')+',setsar=1,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:v','libx264','-threads','1','-preset','veryfast' if cfg.proxy else 'medium','-crf','16' if cfg.proxy else '14','-movflags','+faststart',str(out)]
    if cfg.proxy:
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
            for n,i,f in frames:
                with Image.open(f) as im:
                    proc.stdin.write(np.asarray(im.convert('RGB').resize((960,540))).tobytes())
            proc.stdin.close()
            assert proc.wait()==0
    else:
        subprocess.run(cmd,check=True)
