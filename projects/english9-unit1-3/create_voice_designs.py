"""Create the three user-requested prompt voices, not speech. Officially free.

No audio generation, upload, cloning, retry, redirect, fallback or credential log.
"""
import hashlib
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime,timezone
from pathlib import Path

P=Path(__file__).resolve().parent
D=P/'voice/designs-20261103'
sys.path.insert(0,str(P.parents[1]))
from vidgen.env import get


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):return None


def save(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')


def main():
    key=get('OPENAI_API_KEY')
    if not key:raise SystemExit('OPENAI_API_KEY missing')
    plan=json.loads((D/'plan.json').read_text(encoding='utf-8'))
    assert plan['creation_cost_usd']==0 and plan['speech_requests_approved']==0
    assert len(plan['designs'])==3
    for design in plan['designs']:
        body=design['request']
        assert set(body)=={'type','name','model','prompt','script_hint'}
        assert body['type']=='prompt' and body['model']=='2026-10-08'
        assert 1<=len(body['name'])<=256 and 1<=len(body['prompt'])<=2000
        assert 30<=len(body['script_hint'])<=2000
        assert hashlib.sha256(json.dumps(body,ensure_ascii=False,sort_keys=True).encode()).hexdigest()==design['request_sha256']
    report_path=D/'creation-result.json'
    with report_path.open('x',encoding='utf-8') as f:
        json.dump({'status':'started','speech_requests':0},f)
    report={'started_at':datetime.now(timezone.utc).isoformat(),
            'user_instruction':'bạn có kết nối được tới cái này rồi tự create không, vì tôi đang muốn bạn gen ra các giọng cho tôi nếu chuẩn cho tiếng việt càng tốt, có thể là các giọng trên tiktok',
            'status':'running','creation_requests':0,'speech_requests':0,'records':[]}
    opener=urllib.request.build_opener(NoRedirect)
    for design in plan['designs']:
        record={'slug':design['slug'],'request_sha256':design['request_sha256'],'status':'sent_or_uncertain'}
        report['records'].append(record);report['creation_requests']+=1;save(report_path,report)
        req=urllib.request.Request('https://api.openai.com/v1/audio/voices',method='POST',
            headers={'Authorization':'Bearer '+key,'Content-Type':'application/json','Accept':'application/json'},
            data=json.dumps(design['request'],ensure_ascii=False).encode('utf-8'))
        try:
            with opener.open(req,timeout=100) as res:
                record.update(http_status=res.status,request_id=res.headers.get('x-request-id'),status='response_received')
                save(report_path,report)
                data=json.load(res)
                if data.get('object')!='audio.voice' or not data.get('id') or data.get('type')!='prompt':
                    raise ValueError('Unexpected voice metadata; no second request')
                record.update(status='created',voice_id=data['id'],name=data.get('name'),created_at=data.get('created_at'))
                save(D/(design['slug']+'.voice.json'),data)
                save(report_path,report)
                print(json.dumps({'slug':design['slug'],'status':'created','voice_id':data['id'],'speech_requests':0}),flush=True)
        except urllib.error.HTTPError as exc:
            record.update(status='rejected_no_retry',http_status=exc.code,request_id=exc.headers.get('x-request-id'))
            try:
                error=json.loads(exc.read()).get('error',{})
                message=str(error.get('message','')).replace(key,'[redacted]')
                message=re.sub(r'sk-[A-Za-z0-9_-]+','[redacted]',message)
                record.update(error_type=error.get('type'),error_code=error.get('code'),error_message=message[:1200])
            except (ValueError,TypeError):record['error_message']='Non-JSON response, not logged'
            report['status']='stopped_no_retry';save(report_path,report)
            print(json.dumps(record),flush=True);return 1
        except Exception as exc:
            record.update(status='unknown_no_retry',error_type=type(exc).__name__)
            report['status']='stopped_no_retry';save(report_path,report)
            print(json.dumps(record),flush=True);return 1
    report['status']='voices_created_no_audio';save(report_path,report)
    print('Three voice profiles created; no speech generation or audition session started.',flush=True)
    return 0


if __name__=='__main__':raise SystemExit(main())
