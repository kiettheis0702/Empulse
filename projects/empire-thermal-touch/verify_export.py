"""Inspect the exported MP4 with ffmpeg/ffprobe, then optionally copy the reviewed file."""
from pathlib import Path
import hashlib
import json
import re
import shutil
import subprocess
import sys
from fractions import Fraction
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from vidgen.ffmpeg import ffmpeg_bin, ffprobe_bin

OUT=ROOT/'output/empire-thermal-touch-review'
VIDEO=ROOT/'output/empire-thermal-touch.mp4'
DELIVERY=Path('H:/My Drive/VIDEO GEN EMPIRE')
DEST=DELIVERY/'Empire-Cung-nhiet-do-kim-loai-va-go-v1.mp4'

def run(args):
    r=subprocess.run(args,capture_output=True,text=True,encoding='utf-8',errors='replace')
    if r.returncode:raise RuntimeError(r.stderr[-3000:])
    return r

def sha(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        while block:=f.read(1024*1024):h.update(block)
    return h.hexdigest()

def norm(s):return ' '.join(re.findall(r'\w+',s.lower(),re.UNICODE))

def main():
    if '--deliver' in sys.argv:
        prior=json.loads((OUT/'export-qa.json').read_text(encoding='utf-8'))
        assert prior['sha256']==sha(VIDEO), 'Export changed after inspection'
        assert DELIVERY.is_dir()
        shutil.copy2(VIDEO,DEST)
        shutil.copy2(ROOT/'output/empire-thermal-touch.srt',DEST.with_suffix('.srt'))
        assert sha(DEST)==sha(VIDEO)
        prior['delivery']={'path':str(DEST),'sha256':sha(DEST),'copy_matches':True}
        (OUT/'export-qa.json').write_text(json.dumps(prior,ensure_ascii=False,indent=2),encoding='utf-8')
        print('DELIVERED: '+str(DEST)+'\nSHA256: '+sha(DEST))
        return
    meta=json.loads(run([ffprobe_bin(),'-v','error','-show_streams','-show_format','-of','json',str(VIDEO)]).stdout)
    v=next(s for s in meta['streams'] if s['codec_type']=='video')
    a=next(s for s in meta['streams'] if s['codec_type']=='audio')
    assert (v['width'],v['height'],v['r_frame_rate'])==(1080,1920,'30/1'),v
    assert abs(float(Fraction(v['avg_frame_rate']))-30)<.01,v
    assert v['codec_name']=='h264' and a['codec_name']=='aac'
    assert abs(float(v['duration'])-float(a['duration']))<.12
    decoded=run([ffmpeg_bin(),'-v','error','-threads','1','-i',str(VIDEO),'-threads','1','-f','null','-'])
    assert not decoded.stderr.strip(),decoded.stderr
    levels=run([ffmpeg_bin(),'-hide_banner','-threads','1','-i',str(VIDEO),'-vn','-af','volumedetect','-threads','1','-f','null','-']).stderr
    peak=float(re.search(r'max_volume: ([-\d.]+)',levels)[1])
    mean=float(re.search(r'mean_volume: ([-\d.]+)',levels)[1])
    assert peak<0 and mean>-35,(peak,mean)
    project=json.loads((ROOT/'projects/empire-thermal-touch/project.json').read_text(encoding='utf-8'))
    build=json.loads((ROOT/'work/empire-thermal-touch/build.json').read_text(encoding='utf-8'))
    assert build['preview'] is False and build['warnings']==[]
    assert all(s['tts']['provider']=='edge' and s['tts']['alignment']=='engine' for s in build['scenes'])
    srt=(ROOT/'output/empire-thermal-touch.srt').read_text(encoding='utf-8')
    text=' '.join(line for line in srt.splitlines() if line.strip() and not re.match(r'^\d+$',line) and '-->' not in line)
    assert norm(text)==norm(' '.join(s['narration'] for s in project['scenes'])), 'Subtitle transcript differs'
    frames=[]
    for scene in build['scenes']:
        for local in [.6,scene['duration']*.5,scene['duration']-.5]:
            t=scene['start']+local
            path=OUT/f"mp4-{scene['id']}-{local:.2f}.png"
            run([ffmpeg_bin(),'-v','error','-y','-threads','1','-ss',str(t),'-i',str(VIDEO),'-frames:v','1','-threads','1',str(path)])
            frames.append({'scene':scene['id'],'time':t,'file':str(path)})
    for half in range(2):
        sheet=Image.new('RGB',(1080,1980),'#e1e4e6');d=ImageDraw.Draw(sheet)
        for j,item in enumerate(frames[half*9:(half+1)*9]):
            x=j%3*360;y=j//3*660
            im=Image.open(item['file']).convert('RGB');im.thumbnail((360,640));sheet.paste(im,(x,y+20))
            d.text((x+8,y+3),f"{item['scene']}  MP4 {item['time']:.2f}s",fill='#01193d')
        sheet.save(OUT/f'mp4-contact-{half+1}.jpg',quality=92)
    report={'status':'PASS','file':str(VIDEO),'sha256':sha(VIDEO),'bytes':VIDEO.stat().st_size,'duration':float(meta['format']['duration']),
            'video':{k:v[k] for k in ['codec_name','width','height','avg_frame_rate','duration','nb_frames']},
            'audio':{k:a[k] for k in ['codec_name','sample_rate','channels','duration']},
            'audio_levels_dbfs':{'mean':mean,'peak':peak},'full_decode':'PASS','subtitle_content':'MATCH','build_warnings':build['warnings'],'frames':frames}
    (OUT/'export-qa.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:v for k,v in report.items() if k!='frames'},ensure_ascii=False,indent=2))

if __name__=='__main__':main()
