"""Create one original prompt voice (free); never starts an audio session."""
import hashlib
import json
import sys
import urllib.request
from pathlib import Path
from create_voice_designs import NoRedirect
from openai_voice import utcnow, write_json

HERE = Path(__file__).resolve().parent
OUT = HERE / 'voice/tiktok-style-20261103'
PROMPT = ('An original adult Vietnamese narrator with a clear native Northern Vietnamese accent. '
          'A mid-range to slightly high register, bright compact timbre with a light nasal edge, '
          'crisp consonants and intact Vietnamese lexical tones. Lively, friendly, lightly playful '
          'delivery for a fast educational short, at a brisk but intelligible pace. Keep the '
          'energy and pitch stable across phrases, with short purposeful pauses and small pitch '
          'lifts on teaching points. Speak with moderate effort, close-mic clarity and natural '
          'expression. Vietnamese is primary; pronounce embedded English examples clearly, '
          'then return smoothly to Vietnamese. Avoid shouting, exaggerated sales delivery, '
          'sing-song phrasing, breathiness and slow dramatic pauses. This is a new voice, '
          'not an imitation of any named person or creator.')

def main():
    text = json.loads((HERE/'voice/designs-20261103/plan.json').read_text(encoding='utf-8'))['common_script']
    body = {'type':'prompt','name':'English9 04-bac-nhip-nhanh 20261103',
            'model':'2026-10-08','prompt':PROMPT,'script_hint':text}
    OUT.mkdir(parents=True, exist_ok=True)
    write_json(OUT/'request.json', body)
    record = {'status':'sent_or_uncertain','started_at':utcnow(),'creation_cost_usd':0,
              'speech_requests':0,'request_sha256':hashlib.sha256(json.dumps(body,sort_keys=True,ensure_ascii=False).encode()).hexdigest()}
    with (OUT/'creation-result.json').open('x',encoding='utf-8') as f:json.dump(record,f)
    sys.path.insert(0,str(HERE.parents[1]))
    from vidgen.env import get
    key=get('OPENAI_API_KEY')
    if not key:raise RuntimeError('Missing API key')
    req=urllib.request.Request('https://api.openai.com/v1/audio/voices',method='POST',
        headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'},
        data=json.dumps(body,ensure_ascii=False).encode())
    try:
        with urllib.request.build_opener(NoRedirect).open(req,timeout=90) as r:
            record['request_id']=r.headers.get('x-request-id');write_json(OUT/'creation-result.json',record)
            voice=json.load(r)
        if voice.get('type')!='prompt' or not voice.get('id'):raise ValueError('Unexpected response')
        write_json(OUT/'voice.json',voice)
        record.update(status='created',voice_id=voice['id'])
    except Exception as e:record.update(status='stopped_no_retry',error_class=type(e).__name__)
    record['finished_at']=utcnow();write_json(OUT/'creation-result.json',record)
    print(json.dumps(record))

if __name__=='__main__':main()
