"""Bounded native-Vietnamese TTS comparison. Prepare is offline; run needs exact approval."""
import argparse,base64,hashlib,io,json,math,sys,time,urllib.error,urllib.request,wave
from datetime import datetime,timezone
from pathlib import Path

HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
OUT=HERE/'voice/market-benchmark-20261103'
URL='https://generativelanguage.googleapis.com/v1beta/interactions'
TEXT=('Trước giờ kiểm tra, mình ôn lại những kiến thức quan trọng. '
      'Nhớ đọc kỹ câu hỏi, giữ đúng dạng động từ và đừng bỏ sót âm cuối nhé. '
      'Tôi không biết nên làm gì tiếp theo. I don\'t know what to do next. '
      'Sau từ để hỏi, ta dùng to và động từ nguyên mẫu.')
STYLE=('Đọc tiếng Việt tự nhiên như một giáo viên Việt Nam nói chuyện với học sinh. '
       'Giữ đúng thanh điệu, nguyên âm và âm cuối, nói rõ ràng, tốc độ vừa phải. '
       'Thân thiện, vui nhẹ, không cường điệu hay kéo giọng. '
       'Câu tiếng Anh đọc rõ và liền mạch; sau đó trở về cách phát âm tiếng Việt ban đầu.')
VOICES=[('01-gemini-nu-viet','vi-vn-tutor-3'),('02-gemini-nam-viet','vi-vn-training-6')]
def now():return datetime.now(timezone.utc).isoformat()
def write(path,value):path.write_text(json.dumps(value,ensure_ascii=False,indent=2),encoding='utf-8')
def digest(value):return hashlib.sha256(json.dumps(value,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs):raise RuntimeError('Redirect rejected')

def make_plan():
    requests=[]
    for name,voice in VOICES:
        body={'model':'gemini-3.8-flash-tts','store':True,
          'input':[{'type':'user_input','content':[{'type':'text','text':TEXT,'annotations':[{'type':'speech_metadata','style':STYLE}]}]}],
          'response_format':{'type':'audio'},'generation_config':{'speech_config':[{'voice':voice}], 'max_output_tokens':2048}}
        requests.append({'name':name,'voice':voice,'body':body})
    plan={'purpose':'Compare two catalog vi-VN voices: pure Vietnamese first, then an English example and return to Vietnamese',
      'requests':requests,'request_count':2,'concurrency':1,'retries':0,'fallback':False,
      'expected_seconds_each':[20,35],'estimated_paid_cost_usd':.02,'approval_budget_usd':.05,
      'output_token_limit_each':2048,'price_usd_per_million':{'text_input':.5,'audio_output':9},
      'pricing_source':'https://ai.google.dev/gemini-api/docs/pricing#gemini-3.8-flash-tts',
      'account_tier':'not confirmed; historical free tier evidence is not treated as a billing guarantee',
      'cost_control':'Two requests only, output token cap, no retry/fallback. Budget is application-side; not a provider account spending cap.',
      'storage':'store:true permits GET recovery by interaction ID; only original test text, no teacher recording'}
    plan['sha256']=digest(plan)
    return plan

def validate_approval(plan,approved_hash,budget):
    copy=dict(plan);expected=copy.pop('sha256')
    if digest(copy)!=expected or approved_hash!=expected:raise ValueError('Exact plan approval required')
    if not math.isfinite(budget) or budget<plan['approval_budget_usd']:raise ValueError('Budget approval must cover USD 0.05')

def extract_audio(payload):
    blocks=[]
    if payload.get('output_audio'):blocks.append(payload['output_audio'])
    for step in payload.get('steps',[]):
        blocks.extend(p for p in step.get('content',[]) if p.get('type')=='audio')
    if len(blocks)!=1:raise ValueError(f'Expected one complete audio block; got {len(blocks)}')
    b=blocks[0];raw=base64.b64decode(b['data'],validate=True)
    with wave.open(io.BytesIO(raw)) as w:
        seconds=w.getnframes()/w.getframerate()
        if w.getsampwidth()!=2 or not 5<seconds<85:raise ValueError('Unexpected WAV output')
    return raw,seconds

def run(plan,approved_hash,budget,approval_note):
    validate_approval(plan,approved_hash,budget)
    batch={'status':'running','plan_sha256':plan['sha256'],'started_at':now(),'approval_note':approval_note,'records':[]}
    with (OUT/'batch.json').open('x',encoding='utf-8') as f:json.dump(batch,f)
    sys.path.insert(0,str(ROOT));from vidgen.env import get
    key=get('GEMINI_API_KEY')
    if not key:
        batch['status']='missing_key_no_request';write(OUT/'batch.json',batch);raise RuntimeError('GEMINI_API_KEY missing')
    for n,spec in enumerate(plan['requests']):
        rec={'name':spec['name'],'voice':spec['voice'],'status':'sent_or_uncertain','started_at':now()}
        batch['records'].append(rec);write(OUT/'batch.json',batch)
        req=urllib.request.Request(URL,method='POST',data=json.dumps(spec['body'],ensure_ascii=False).encode(),headers={'x-goog-api-key':key,'Content-Type':'application/json'})
        try:
            with urllib.request.build_opener(NoRedirect).open(req,timeout=180) as response:
                rec['request_id']=response.headers.get('x-request-id') or response.headers.get('x-goog-request-id')
                rec['http_status']=response.status;write(OUT/'batch.json',batch)
                payload=json.load(response)
            rec['interaction_id']=payload.get('id');rec['usage']=payload.get('usage');rec['model']=payload.get('model');write(OUT/'batch.json',batch)
            if payload.get('status')!='completed':raise ValueError('Generation not completed; recover the existing interaction by GET')
            raw,seconds=extract_audio(payload)
            (OUT/(spec['name']+'.wav')).write_bytes(raw)
            rec.update(status='completed_pending_listening',seconds=seconds,audio_sha256=hashlib.sha256(raw).hexdigest())
            usage=rec.get('usage') or {}
            if 'total_input_tokens' in usage and 'total_output_tokens' in usage:
                rec['paid_rate_equivalent_usd']=(usage['total_input_tokens']*.5+usage['total_output_tokens']*9)/1e6
            else:rec['duration_based_paid_rate_estimate_usd']=seconds*.000225+.0005
        except Exception as e:
            rec.update(status='stopped_no_retry',error_class=type(e).__name__,http_status=getattr(e,'code',rec.get('http_status')))
            if isinstance(e,urllib.error.HTTPError):rec['error_detail']=e.read(1500).decode('utf-8','replace').replace(key,'[redacted]')
            batch['status']='stopped_no_retry';write(OUT/'batch.json',batch);break
        rec['finished_at']=now();write(OUT/'batch.json',batch)
        print(json.dumps({'name':spec['name'],'status':rec['status'],'seconds':seconds}),flush=True)
        if n==0:time.sleep(22)  # serial spacing; not a retry
    else:batch['status']='completed_pending_listening'
    batch['finished_at']=now();write(OUT/'batch.json',batch)
    return batch

def main():
    p=argparse.ArgumentParser();p.add_argument('mode',choices=['prepare','run']);p.add_argument('--approved-plan');p.add_argument('--budget-usd',type=float,default=0);p.add_argument('--approval-note',default='')
    args=p.parse_args();OUT.mkdir(parents=True,exist_ok=True)
    plan=make_plan();write(OUT/'plan.json',plan)
    if args.mode=='prepare':print(json.dumps({'status':'prepared_no_generation','sha256':plan['sha256'],'requests':2,'estimated_usd':.02,'approval_budget_usd':.05}));return
    if not args.approval_note:raise ValueError('User approval note required')
    result=run(plan,args.approved_plan,args.budget_usd,args.approval_note);print(json.dumps({'status':result['status']}))
if __name__=='__main__':main()
