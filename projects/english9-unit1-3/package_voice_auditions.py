"""Trim confirmed false starts/repeats and export comparable listening files."""
import json,math,struct,subprocess,wave
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
BASE=ROOT/'work/english9-live-voice/780bcb7e8cb6c4c25bc7f3b5b885b2d0521f3918c5c50dd148245fbfdbd992c7'
OUT=ROOT/'output/final/English9-Voice-4-mau-2026-11-03'
ROWS=[('01-nu-bac-ro-rang',BASE/'01-nu-bac-ro-rang/audio.wav',2.02),
 ('02-nu-nam-tuoi-sang',BASE/'02-nu-nam-tuoi-sang/audio.wav',2.04),
 ('03-nam-bac-am-ap',BASE/'03-nam-bac-am-ap/audio.wav',14.84),
 ('04-bac-nhip-nhanh',HERE/'voice/tiktok-style-20261103/audition/audio.wav',0)]
def main():
    OUT.mkdir(parents=True,exist_ok=True);records=[]
    for name,source,cut in ROWS:
        with wave.open(str(source)) as w:
            rate=w.getframerate();w.setpos(int(cut*rate));raw=w.readframes(w.getnframes())
        samples=struct.unpack('<'+'h'*(len(raw)//2),raw)
        rms=math.sqrt(sum(x*x for x in samples)/len(samples))/32768
        peak=max(abs(x) for x in samples)/32768
        gain=min(-20-20*math.log10(rms),-1.5-20*math.log10(peak))
        duration=len(samples)/rate
        target=OUT/(name+'.wav')
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-threads','1','-ss',str(cut),'-i',str(source),
          '-af',f'volume={gain:.5f}dB,afade=t=in:d=0.004,afade=t=out:st={duration-.02:.5f}:d=0.02',
          '-c:a','pcm_s16le','-threads','1','-y',str(target)],check=True)
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-threads','1','-i',str(target),'-c:a','libmp3lame','-b:a','128k','-threads','1','-y',str(OUT/(name+'.mp3'))],check=True)
        records.append({'name':name,'source':str(source),'cut_start_seconds':cut,'seconds':duration,'gain_db':gain,'method':'constant gain, 4ms/20ms edge fades; no pitch, speed, denoise or EQ changes'})
    (OUT/'edit-log.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps(records,ensure_ascii=False))
if __name__=='__main__':main()
