"""One small request per judge model; report only quota details, never credentials."""
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(ROOT))
from vidgen import env, judge
out=[]
key=env.get('GEMINI_API_KEY')
if not key: raise SystemExit('GEMINI_API_KEY absent')
for model in judge.JUDGE_MODELS:
    req=urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
      data=json.dumps({'contents':[{'parts':[{'text':'Reply OK.'}]}],
                       'generationConfig':{'maxOutputTokens':16}}).encode(),
      headers={'Content-Type':'application/json','x-goog-api-key':key})
    record={'model':model}
    try:
        with urllib.request.urlopen(req,timeout=45) as response:
            response.read(); record['http']=response.status
    except urllib.error.HTTPError as exc:
        payload=json.loads(exc.read()); error=payload.get('error',{})
        record.update(http=exc.code,status=error.get('status'),quotas=[],retry=[])
        for detail in error.get('details',[]):
            if detail.get('retryDelay'): record['retry'].append(detail['retryDelay'])
            for v in detail.get('violations',[]):
                record['quotas'].append({k:v[k] for k in ('quotaMetric','quotaId','quotaValue','quotaDimensions') if k in v})
    except Exception as exc:
        record['transport']=type(exc).__name__
    out.append(record); print(json.dumps(record,ensure_ascii=False),flush=True)
dest=ROOT/'work'/'production-qa'/'judge-quota.json'
dest.write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
