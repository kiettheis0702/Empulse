"""Prepare and render the approved single voice audition. No API calls.

One browser/page and one FFmpeg encoder thread. --allow-low-memory is permitted
only for this audition by the user's explicit 2026-11-03 reply.
"""
from __future__ import annotations
import argparse
import ctypes
import hashlib
import json
import math
import shutil
import subprocess
import sys
import wave
from pathlib import Path

P=Path(__file__).resolve().parent
ROOT=P.parents[1]
SHA='0391750b081eb4b15f0ae70b3637accd1bd42349fd8aede2d31716db143003de'
SOURCE=ROOT/'work/english9-openai-voice'/SHA/'01-sample'
OUT=ROOT/'output/final/English9-Unit1-3-Marin-sample'
MP4=OUT/'Tieng-Anh-9-Unit-1-3-Marin-mau.mp4'


def available_ram():
    class MemoryStatus(ctypes.Structure):
        _fields_=[('length',ctypes.c_ulong),('load',ctypes.c_ulong),
                  *[(k,ctypes.c_ulonglong) for k in ['total_phys','avail_phys','total_page','avail_page','total_virtual','avail_virtual','extended']]]
    mem=MemoryStatus();mem.length=ctypes.sizeof(mem)
    assert ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(mem))
    return mem.avail_phys/1024**3


def prepare():
    receipt=json.loads((SOURCE/'receipt.json').read_text(encoding='utf-8'))
    assert receipt['response_status']=='completed' and receipt['generation_attempts']==1
    assert receipt['response_id']=='resp_Eg5nuvcQcN97pDvnBVitX'
    source=SOURCE/'audio.partial.wav'  # API complete; strict transcript validation stopped promotion.
    with wave.open(str(source),'rb') as audio:
        assert (audio.getnchannels(),audio.getsampwidth(),audio.getframerate())==(1,2,24000)
        duration=audio.getnframes()/audio.getframerate()
    OUT.mkdir(parents=True,exist_ok=True)
    for name in ['data.js','visual.js','style.css','audition.js']:
        shutil.copyfile(P/name,OUT/name)
    for name in ['assets','fonts']:
        shutil.copytree(P/name,OUT/name,dirs_exist_ok=True)
    shutil.copyfile(source,OUT/'audio.wav')
    config={'duration':duration,'sceneBoundary':6.9,'scene_ids':['hook','wh-what']}
    (OUT/'sample_config.js').write_text('window.AUDITION='+json.dumps(config)+';',encoding='utf-8')
    scripts='<script src="data.js"></script><script src="visual.js"></script><script src="sample_config.js"></script><script src="audition.js"></script>'
    (OUT/'render.html').write_text('<!doctype html><html lang="vi"><meta charset="utf-8"><link rel="stylesheet" href="style.css"><body style="margin:0"><main id="film"></main>'+scripts+'</body></html>',encoding='utf-8')
    (OUT/'index.html').write_text('''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tiếng Anh 9 · Mẫu có giọng đọc</title><link rel="stylesheet" href="style.css"><style>
body{margin:0;background:#eaf0e7;color:#19382a;font:16px/1.5 EnglishReview,Arial,sans-serif}.app{max-width:1000px;margin:auto;display:grid;grid-template-columns:minmax(300px,420px) 1fr;gap:36px;padding:24px}.screen{width:100%;aspect-ratio:9/16;overflow:hidden;border-radius:16px;background:#0b2f24}.panel{padding:24px 0}h1{font-size:30px;line-height:1.2}button{font:inherit;padding:10px 16px;border:1px solid #245f3b;border-radius:9px;background:white;color:#245f3b;cursor:pointer}#play{background:#245f3b;color:white}.buttons{display:flex;gap:10px;margin:24px 0 14px}input{width:100%;accent-color:#245f3b}button:focus-visible,input:focus-visible{outline:3px solid #8fbc46;outline-offset:3px}.note,#clock{font-size:14px;color:#52745c}.note{max-width:400px}#message{color:#974029;font-size:14px}@media(max-width:740px){.app{display:block;max-width:440px;padding:16px}.panel{padding:10px 0}}
</style></head><body><div class="app"><div id="screen" class="screen"><main id="film"></main></div><aside class="panel"><p class="note">EMPIRE · TIẾNG ANH 9</p><h1>Tổng ôn Unit 1–3</h1><p>Mẫu mở đầu có giọng đọc.</p><p class="note">Giọng đọc AI · Marin. Nhấn Phát để nghe cùng hình.</p><div class="buttons"><button id="play" type="button">Phát</button><button id="restart" type="button">Xem lại</button></div><input id="seek" type="range" min="0" step="0.01" value="0" aria-label="Thời điểm video"><p id="clock"></p><p id="message" role="status"></p><audio id="audio" src="audio.wav" preload="metadata"></audio></aside></div>'''+scripts+'</body></html>',encoding='utf-8')
    report={'model':receipt['model'],'voice':receipt['voice'],'response_id':receipt['response_id'],
            'session_id':receipt['session_id'],'generation_requests':1,'usage':receipt['usage'],
            'usage_cost_estimate_usd':receipt['estimated_actual_usd'],'duration_seconds':duration,
            'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),
            'api_response_status':'completed','strict_transcript_match':False,
            'transcript_difference':'One omitted word: từ để hỏi -> từ hỏi at the opening explanation. Later definition includes từ để hỏi.',
            'purpose':'Audition, retained without another paid request; not the final full narration.',
            'timing_method':'Scene boundary 6.9s placed in observed silence 6.56–7.10s; not independent ASR word alignment.',
            'listening_quality_review':'User audition pending; no audio listening tool available.',
            'low_memory_override':'User: Cho phép render mẫu này dưới 8 GB, chạy một luồng'}
    (OUT/'voice-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'prepared':str(OUT),'duration':duration,'new_api_requests':0}),flush=True)
    return duration,report


def render(duration,report,allow_low_memory):
    free=available_ram()
    if free<8 and not allow_low_memory:
        raise SystemExit(f'DEFERRED: {free:.2f} GiB available; need 8 GiB or an explicit run-specific exception.')
    print(f'Available RAM {free:.2f} GiB; one browser/page, one encoder thread.',flush=True)
    sys.path.insert(0,str(ROOT))
    from vidgen.render import Renderer
    from vidgen.ffmpeg import ffmpeg_bin
    ffmpeg=ffmpeg_bin();frames=math.ceil(duration*30)
    errors=[];audits=0
    with Renderer(1080,1920,30) as renderer:
        context,page=renderer._page(OUT/'render.html')
        page.on('pageerror',lambda error:errors.append(str(error)))
        # Probe phone preview sizes before encoding; rendering stays full HD.
        for width in [320,360,736]:
            page.evaluate('w=>document.getElementById("film").style.transform=`scale(${w/1080})`',width)
            for t in [0,.25,.65,1,3,6.65,6.9,7.15,7.6,8.3,9.1,10.6,12.4,15.4,18.3,21.8]:
                page.evaluate('t=>window.__seek(t)',t)
                result=page.evaluate('()=>EnglishFilm.audit()');audits+=1
                assert not result['issues'],(width,t,result['issues'])
        page.evaluate('()=>document.getElementById("film").style.transform="none"')
        with (OUT/'ffmpeg-render.log').open('wb') as log:
            command=[ffmpeg,'-y','-v','error','-threads','1','-f','image2pipe','-vcodec','mjpeg','-framerate','30','-i','-',
                     '-threads','1','-i',str(OUT/'audio.wav'),'-map','0:v:0','-map','1:a:0',
                     '-c:v','libx264','-threads:v','1','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',
                     '-c:a','aac','-threads:a','1','-b:a','160k','-ar','48000','-movflags','+faststart','-t',str(duration),str(MP4)]
            encoder=subprocess.Popen(command,stdin=subprocess.PIPE,stdout=subprocess.DEVNULL,stderr=log)
            try:
                for frame in range(frames):
                    page.evaluate('t=>window.__seek(t)',frame/30)
                    result=page.evaluate('()=>EnglishFilm.audit()');audits+=1
                    assert not result['issues'],(frame,result['issues'])
                    assert not errors,errors
                    encoder.stdin.write(page.screenshot(type='jpeg',quality=92))
                    if frame%90==0:print(f'{frame}/{frames} frames',flush=True)
                encoder.stdin.close();code=encoder.wait()
            finally:
                if not encoder.stdin.closed:encoder.stdin.close()
                encoder.wait();context.close()
            assert code==0,(OUT/'ffmpeg-render.log').read_text(errors='replace')
    report.update(mp4=str(MP4),width=1080,height=1920,fps=30,frames=frames,
                  layout_checks=audits,layout_issues=0,js_errors=errors,
                  mp4_sha256=hashlib.sha256(MP4.read_bytes()).hexdigest())
    (OUT/'render-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'mp4':str(MP4),'frames':frames,'layout_checks':audits,'sha256':report['mp4_sha256']}),flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--render',action='store_true')
    parser.add_argument('--allow-low-memory',action='store_true')
    args=parser.parse_args()
    duration,report=prepare()
    if args.render:render(duration,report,args.allow_low_memory)
