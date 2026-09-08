"""Verify actual MP4/SRT exports, save report and review snapshots from final timing."""
from __future__ import annotations
import argparse
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(ROOT))
from vidgen import ffmpeg
from vidgen.render import Renderer
from PIL import Image,ImageDraw


def command(args):
    r=subprocess.run(args,capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=180)
    if r.returncode: raise RuntimeError(r.stderr[-1000:])
    return r


def verify(entry,renderer):
    slug=entry['slug']; video=ROOT/'output'/f'{slug}.mp4'; work=ROOT/'work'/slug
    project=json.loads((ROOT/entry['project']).read_text(encoding='utf-8'))
    build=json.loads((work/'build.json').read_text(encoding='utf-8'))
    probe=json.loads(command([ffmpeg.ffprobe_bin(),'-v','error','-show_streams','-show_format','-of','json',str(video)]).stdout)
    v=next(s for s in probe['streams'] if s['codec_type']=='video')
    a=next(s for s in probe['streams'] if s['codec_type']=='audio')
    assert (v['width'],v['height'],v['r_frame_rate'])==(1080,1920,'30/1')
    assert a['sample_rate']=='48000' and a['channels']==2
    decoded=command([ffmpeg.ffmpeg_bin(),'-hide_banner','-v','error','-i',str(video),'-f','null','-'])
    assert not decoded.stderr.strip(),decoded.stderr
    meter=command([ffmpeg.ffmpeg_bin(),'-hide_banner','-i',str(video),'-vn','-af','loudnorm=print_format=json','-f','null','-'])
    loudness=json.JSONDecoder().raw_decode(meter.stderr[meter.stderr.rfind('{'):])[0]
    assert -26<float(loudness['input_i'])<-10, loudness
    assert float(loudness['input_tp'])<0.1, loudness
    srt=(ROOT/'output'/f'{slug}.srt').read_text(encoding='utf-8')
    blocks=[b.splitlines() for b in srt.strip().split('\n\n')]
    tokens=' '.join(' '.join(b[2:]) for b in blocks).split()
    expected=' '.join(s['narration'] for s in project['scenes']).split()
    assert tokens==expected,'Subtitle transcript does not match narration'
    last=-1
    def seconds(s):
        h,m,sec,ms=map(int,re.split('[:,]',s)); return h*3600+m*60+sec+ms/1000
    for b in blocks:
        start,stop=map(seconds,b[1].split(' --> '))
        assert stop>start and start>=last-.002
        last=stop
    assert last<=float(probe['format']['duration'])+.05
    assert abs(float(v['duration'])-float(a['duration']))<.15
    dest=ROOT/'work'/'production-qa'/'release'/slug; dest.mkdir(parents=True,exist_ok=True)
    frames=[]; checks=[]
    for scene in build['scenes']:
        html=work/'scenes'/f"{scene['id']}.html"
        ctx,page=renderer._page(html)
        try:
            for t in [.65, round(scene['duration']*.55,2), max(.1,scene['duration']-.3)]:
                page.evaluate('t=>window.__seek(t)',t)
                state=page.evaluate("""() => ({broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src),subtitle:(document.querySelector('.vg-cue.on')||{}).innerText||''})""")
                assert not state['broken'],state
                path=dest/f"{scene['id']}-{t:.2f}.jpg"
                page.screenshot(path=str(path),type='jpeg',quality=85)
                checks.append({'scene':scene['id'],'at':t,**state})
                if t==round(scene['duration']*.55,2): frames.append((scene['id'],path))
        finally: ctx.close()
    sheet=Image.new('RGB',(270*len(frames),510),'#dddddd'); draw=ImageDraw.Draw(sheet)
    for i,(sid,path) in enumerate(frames):
        im=Image.open(path); im.thumbnail((270,480)); sheet.paste(im,(i*270,30)); draw.text((i*270+5,8),sid,fill='black')
    sheet.save(dest/'contact.jpg',quality=92)
    report={**entry,'duration':float(probe['format']['duration']),'bytes':video.stat().st_size,
      'sha256':hashlib.sha256(video.read_bytes()).hexdigest(),'decode':'pass','subtitle_transcript':'exact',
      'subtitle_cues':len(blocks),'words':len(tokens),'loudness':loudness,'audio':{'codec':a['codec_name'],'sample_rate':a['sample_rate'],'channels':a['channels']},
      'voice':[s['tts'] for s in build['scenes']],'warnings':build['warnings'],'frames':checks}
    (dest/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:report[k] for k in ('slug','duration','subtitle_transcript','warnings')},ensure_ascii=False),flush=True)
    return report


if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--slugs',nargs='*');args=ap.parse_args()
    entries=json.loads((Path(__file__).parent/'release_manifest.json').read_text(encoding='utf-8'))
    if args.slugs: entries=[p for p in entries if p['slug'] in args.slugs]
    with Renderer(1080,1920,30) as renderer: results=[verify(e,renderer) for e in entries]
    out=ROOT/'work'/'production-qa'/'release'/'verification.json'
    out.parent.mkdir(parents=True,exist_ok=True); out.write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
