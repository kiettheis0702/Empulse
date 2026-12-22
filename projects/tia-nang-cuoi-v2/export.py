"""Pack a constant-rate, fast-start viewing copy after the full vidgen build."""
import json
import re
import subprocess as sp
from pathlib import Path

here = Path(__file__).resolve().parent
base = here.parents[1]
work = base / "work" / here.name
out = base / "exports" / here.name
out.mkdir(exist_ok=True, parents=True)
cfg = json.loads((work/'build.json').read_text(encoding='utf8'))
assert not cfg["preview"] and cfg["slug"] == here.name
assert cfg['total'] == 45.55 and cfg['music'], 'Check voice cue positions before exporting'
fps = 60

def count(path):
    return int(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries',
                                'stream=nb_frames','-of','csv=p=0',str(path)]).strip().strip(b','))

# Scene lengths are rounded to 4 decimals by compose, then ceiled by render.
# Remove any extra last frames rather than accumulating drift between cuts.
skip = []
start = 0
for s in cfg['scenes']:
    frames = count(work/'video'/(s['id']+'.mp4'))
    expected = round(s['duration']*fps)
    assert 0 <= frames - expected <= 1
    skip.extend(range(start+expected,start+frames))
    start += frames
assert start == count(work/'video/all.mp4')
target = out / 'tia-nang-cuoi-v2.mp4'
fil = ('select=not(' + '+'.join('eq(n\\,%d)' % i for i in skip) + '),') if skip else ''
fil += 'setpts=N/(60*TB)'
sp.run(['ffmpeg','-y','-v','error','-filter_threads','1','-threads','1','-i',str(work/'video/all.mp4'),
        '-i',str(work/'audio/master.wav'),'-vf',fil,'-r','60','-c:v','libx264','-preset','veryfast',
        '-threads','1','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',
        '-c:a','aac','-b:a','192k','-ar','48000','-metadata','title=Tia nắng cuối cùng • V2',str(target)],check=True)
assert count(target)==round(cfg['total']*fps)
print(target, target.stat().st_size, 'bytes', flush=True)

def stamp(t):
    s,ms = divmod(round(t*1000),1000)
    return f"00:{s//60:02}:{s%60:02},{ms:03}"
js=(here/'film.js').read_text(encoding='utf8')
cues=[(float(t),v) for t,v in re.findall(r"\[([\d.]+),'([^']*)'\]",js.split("const cues=[")[1].split("];")[0])]
# Some numerals are integrated into the animated diagram. Restore them in the external transcript.
cues += [(20.61, "300.000 km."), (22.27, ""), (24.72,"150 triệu km."), (26.63,""), (33.93,"8 phút 20 giây,")]
cues=sorted({t:v for t,v in cues}.items())
blocks=[]
for (t,v),(end,_) in zip(cues,cues[1:]):
    if v:
        blocks.append(f'{len(blocks)+1}\n{stamp(t)} --> {stamp(end)}\n{v}\n')
target.with_suffix('.srt').write_text('\n'.join(blocks),encoding='utf-8')
