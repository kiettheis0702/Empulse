"""Check the actual encoded deliverable and save review frames outside generated output."""
import json
import re
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw, ImageChops

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / 'research/birthday-23-review'
VIDEO = ROOT / 'output/empire-birthday-23.mp4'
META = json.loads((ROOT / 'work/empire-birthday-23/build.json').read_text('utf-8'))
PROJECT = json.loads((Path(__file__).parent / 'project.json').read_text('utf-8'))

def ff(args, *, info=False):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'info' if info else 'error',
                        '-y', '-threads', '1', '-filter_threads', '1', '-filter_complex_threads', '1', *map(str,args)],
                       capture_output=True, timeout=120)
    if p.returncode:
        raise RuntimeError(p.stderr.decode('utf-8','replace')[-3000:])
    return p.stderr.decode('utf-8','replace')

probe = subprocess.run(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(VIDEO)],
                       capture_output=True,check=True,text=True)
data = json.loads(probe.stdout)
v = next(s for s in data['streams'] if s['codec_type']=='video')
a = next(s for s in data['streams'] if s['codec_type']=='audio')
assert (v['width'], v['height'], v['r_frame_rate']) == (1080,1920,'30/1')
duration = float(data['format']['duration'])
assert abs(duration-META['total']) < .2
ff(['-i',VIDEO,'-f','null','-'])
levels = ff(['-i',VIDEO,'-vn','-af','volumedetect','-f','null','-'],info=True)
levels = [s.strip() for s in levels.splitlines() if 'mean_volume:' in s or 'max_volume:' in s]
ff(['-i',VIDEO,'-vn','-ac','1','-ar','24000','-c:a','libmp3lame','-threads','1','-b:a','64k',REVIEW/'actual-audio.mp3'])

srt = (ROOT/'output/empire-birthday-23.srt').read_text('utf-8-sig')
blocks = re.split(r'\n\s*\n',srt.strip())
def sec(t):
    h,m,s = t.replace(',','.').split(':')
    return int(h)*3600+int(m)*60+float(s)
last = 0
texts = []
for b in blocks:
    lines=b.splitlines()
    start,end = [sec(s.strip()) for s in lines[1].split('-->')]
    assert start >= last-.002 and end>start and end<=duration+.1
    last=end
    texts.append(' '.join(lines[2:]))
norm=lambda s: re.sub(r'[^\w]+',' ',s.lower()).strip()
narration=' '.join(s['narration'] for s in PROJECT['scenes'])
assert norm(' '.join(texts))==norm(narration), 'Subtitle transcript differs from script'

shots=[]
for scene in META['scenes']:
    for local in [1.4,scene['duration']*.52,scene['duration']-.6]:
        t=scene['start']+local
        path=REVIEW/f"encoded-{scene['id']}-{local:.2f}.jpg"
        ff(['-ss',f'{t:.4f}','-i',VIDEO,'-frames:v','1','-q:v','2','-threads','1',path])
        shots.append((scene['id'],t,path))
for group in range(2):
    subset=shots[group*12:(group+1)*12]
    canvas=Image.new('RGB',(900,558*((len(subset)+2)//3)),'#e4e7e5')
    draw=ImageDraw.Draw(canvas)
    for k,(sid,t,path) in enumerate(subset):
        im=Image.open(path).convert('RGB'); im.thumbnail((294,523))
        x=k%3*300+3;y=k//3*558
        draw.text((x+3,y+6),f'{sid} | MP4 {t:.2f}s',fill='#102331')
        canvas.paste(im,(x,y+28))
    canvas.save(REVIEW/f'encoded-contact-{group+1}.jpg',quality=92)

cuts=Image.new('RGB',(600,558*(len(META['scenes'])-1)),'#e4e7e5')
cut_draw=ImageDraw.Draw(cuts)
for row,scene in enumerate(META['scenes'][1:]):
    for col,offset in enumerate([-.1,.3]):
        t=scene['start']+offset
        path=REVIEW/f"cut-{scene['id']}-{col}.jpg"
        ff(['-ss',f'{t:.4f}','-i',VIDEO,'-frames:v','1','-q:v','2','-threads','1',path])
        im=Image.open(path).convert('RGB');im.thumbnail((294,523))
        x=col*300+3;y=row*558
        cut_draw.text((x+3,y+6),f"{scene['id']} | MP4 {t:.2f}s",fill='#102331')
        cuts.paste(im,(x,y+28))
cuts.save(REVIEW/'encoded-cuts.jpg',quality=92)

im1=Image.open(REVIEW/'pairs-seek-a.png').convert('RGB')
im2=Image.open(REVIEW/'pairs-seek-b.png').convert('RGB')
diff=ImageChops.difference(im1,im2)
visual=json.loads((REVIEW/'visual-qa.json').read_text('utf-8'))
pair_seek=next(s for s in visual if s['scene']=='pairs')
hist=diff.convert('L').histogram()
report={
    'dimensions':[v['width'],v['height']], 'fps':v['r_frame_rate'],
    'codecs':[v['codec_name'],a['codec_name']], 'duration':duration,
    'bytes':VIDEO.stat().st_size,'full_decode':'passed','audio_levels':levels,
    'subtitle_cues':len(blocks),'subtitle_text_matches_script':True,
    'subtitle_timing_ordered_and_in_duration':True,
    'actual_voices':[s['tts'] for s in META['scenes']],
    'seek_note':'See raw visual-qa.json. An earlier pairs comparison had identical DOM and one pixel differing by 1/255 in a channel; no state drift.',
    'latest_pairs_seek_exact':pair_seek['seek_deterministic'],
    'seek_diff_bbox':None if pair_seek['seek_deterministic'] else diff.getbbox(),
    'seek_max_channel_difference':0 if pair_seek['seek_deterministic'] else max(x[1] for x in diff.getextrema()),
}
(REVIEW/'export-qa.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
