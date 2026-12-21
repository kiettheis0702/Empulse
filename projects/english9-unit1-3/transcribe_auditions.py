"""Independent ASR with word timestamps for local editing; one call per audition."""
import json,sys,uuid,urllib.request,wave
from pathlib import Path
from create_voice_designs import NoRedirect
from openai_voice import utcnow,write_json
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
BASE=ROOT/'work/english9-live-voice/780bcb7e8cb6c4c25bc7f3b5b885b2d0521f3918c5c50dd148245fbfdbd992c7'
OUT=HERE/'voice/audition-asr-20261103'
FILES=[(f.parent.name,f) for f in sorted(BASE.glob('*/audio.wav'))]+[('04-bac-nhip-nhanh',HERE/'voice/tiktok-style-20261103/audition/audio.wav')]
def main():
    assert len(FILES)==4 and all(f.exists() for _,f in FILES)
    seconds=[]
    for _,f in FILES:
        with wave.open(str(f)) as w:seconds.append(w.getnframes()/w.getframerate())
    OUT.mkdir(parents=True,exist_ok=True)
    write_json(OUT/'plan.json',{'model':'whisper-1','requests':4,'seconds':seconds,'estimated_usd':sum(seconds)/60*.006,
       'reserved_usd':.03,'automatic_retries':0,'purpose':'Word timestamps to confirm and remove repetition from generated auditions',
       'approval':'User authorized voice analysis and generation; included within the projected USD 1 round',
       'source':'https://developers.openai.com/api/docs/guides/speech-to-text#timestamps'})
    if sys.argv[-1]!='run':print(json.dumps({'status':'prepared','requests':4,'estimated_usd':sum(seconds)/60*.006}));return
    record={'status':'running','started_at':utcnow(),'records':[]}
    with (OUT/'batch.json').open('x',encoding='utf-8') as f:json.dump(record,f)
    sys.path.insert(0,str(ROOT));from vidgen.env import get
    key=get('OPENAI_API_KEY');assert key
    for (slug,audio),duration in zip(FILES,seconds):
        boundary='----voiceqa'+uuid.uuid4().hex
        data=bytearray()
        for name,value in [('model','whisper-1'),('response_format','verbose_json'),('timestamp_granularities[]','word'),('temperature','0')]:
            data.extend(f'--{boundary}\r\nContent-Disposition: form-data; name="{name}"\r\n\r\n{value}\r\n'.encode())
        data.extend(f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="{slug}.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode());data.extend(audio.read_bytes());data.extend(f'\r\n--{boundary}--\r\n'.encode())
        item={'slug':slug,'status':'sent_or_uncertain','duration':duration};record['records'].append(item);write_json(OUT/'batch.json',record)
        req=urllib.request.Request('https://api.openai.com/v1/audio/transcriptions',method='POST',headers={'Authorization':'Bearer '+key,'Content-Type':'multipart/form-data; boundary='+boundary},data=bytes(data))
        try:
            with urllib.request.build_opener(NoRedirect).open(req,timeout=90) as r:
                item['request_id']=r.headers.get('x-request-id');write_json(OUT/'batch.json',record);result=json.load(r)
            write_json(OUT/(slug+'.json'),result);item.update(status='completed',estimated_cost_usd=duration/60*.006)
        except Exception as e:item.update(status='stopped_no_retry',error_class=type(e).__name__);record['status']='stopped_no_retry';write_json(OUT/'batch.json',record);break
        write_json(OUT/'batch.json',record);print(json.dumps({'slug':slug,'status':item['status']}),flush=True)
    else:record['status']='completed'
    record['finished_at']=utcnow();write_json(OUT/'batch.json',record)
if __name__=='__main__':main()
