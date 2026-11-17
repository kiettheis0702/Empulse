"""Prepare original Vietnamese voice descriptions. Never sends requests."""
import hashlib
import json
from pathlib import Path

P=Path(__file__).resolve().parent
OUT=P/'voice/designs-20261103'
story=json.loads((P/'story.json').read_text(encoding='utf-8'))
script=' '.join(s['narration'] for s in story['scenes'][:2])
shared=('Vietnamese is the primary language. Speak Vietnamese as a native speaker, '
        'with clear lexical tones, vowels and final consonants. Switch smoothly to natural '
        'English for the English examples, then return to the same Vietnamese accent. '
        'Use a lively, conversational teaching rhythm with short meaningful pauses. '
        'Keep words intelligible and complete. Moderate vocal effort; clean close-mic texture. '
        'An original adult voice for short educational videos.')
designs=[
    {'slug':'01-nu-bac-ro-rang','label':'Nữ Bắc · rõ ràng, lanh lợi',
     'description':'Giáo viên trẻ, giọng Hà Nội, sáng và gọn, vui vừa phải; ưu tiên rõ dấu tiếng Việt và đọc ví dụ Anh.',
     'prompt':'An adult Vietnamese woman in her late twenties, native northern Vietnamese with a clear Hanoi accent. '
              'A bright yet rounded timbre, smooth texture, medium pitch, friendly confident energy and a light smile. '
              'Slightly brisk but easy-to-follow delivery, with precise diction and playful emphasis on key teaching points. '+shared},
    {'slug':'02-nu-nam-tuoi-sang','label':'Nữ Nam · tươi sáng, gần gũi',
     'description':'Giọng Sài Gòn nhẹ, nói chuyện tự nhiên, ấm và có nụ cười; hợp video học nhanh gần gũi.',
     'prompt':'An adult Vietnamese woman in her early thirties, native southern Vietnamese with a gentle Saigon accent. '
              'Warm bright timbre, softly textured but clear voice, medium pitch, relaxed smile and approachable energy. '
              'Natural conversational rhythm with an inviting, lightly playful delivery and comfortable pacing. '+shared},
    {'slug':'03-nam-bac-am-ap','label':'Nam Bắc · ấm, dí dỏm',
     'description':'Giọng nam trưởng thành, Bắc rõ chữ, ấm vừa, nhấn câu vui nhưng không gào; hợp giải thích kiến thức.',
     'prompt':'An adult Vietnamese man in his early thirties, native northern Vietnamese with a clear Hanoi accent. '
              'Warm rounded resonance, medium-low pitch, smooth natural texture and animated friendly energy. '
              'A witty conversational storyteller who explains a lesson clearly, with crisp emphasis and short pauses. '
              'Moderate pace and comfortable volume. '+shared},
]
OUT.mkdir(parents=True,exist_ok=True)
for d in designs:
    d['request']={'type':'prompt','name':'English9 '+d['slug']+' 20261103',
                  'model':'2026-10-08','prompt':d['prompt'],'script_hint':script}
    assert len(d['prompt'])<=2000 and 15<=len(script.split()) and len(script)<=2000
    raw=json.dumps(d['request'],ensure_ascii=False,sort_keys=True).encode('utf-8')
    d['request_sha256']=hashlib.sha256(raw).hexdigest()
    (OUT/(d['slug']+'.request.json')).write_text(json.dumps(d['request'],ensure_ascii=False,indent=2),encoding='utf-8')
plan={'status':'PREPARED','purpose':'Original Vietnamese voices for a bilingual English 9 educational video',
      'creation_endpoint':'https://api.openai.com/v1/audio/voices','creation_requests':3,
      'creation_cost_usd':0,'creation_price_source':'https://developers.openai.com/api/docs/guides/custom-voices',
      'speech_model':'gpt-live-1','speech_price_usd_per_session_minute':.05,
      'speech_price_source':'https://developers.openai.com/api/docs/pricing',
      'speech_requests_approved':0,'automatic_retries':0,'clone_reference':None,
      'common_script':script,'designs':designs}
(OUT/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf-8')
(OUT/'PROMPTS.md').write_text('# Ba giọng Việt gốc để thử cho video Tiếng Anh 9\n\n'+
    '\n\n'.join('## '+d['label']+'\n\n'+d['description']+'\n\n'+d['prompt'] for d in designs)+
    '\n\n## Đoạn đọc chung\n\n'+script+'\n\nMô tả là mục tiêu thiết kế; chất lượng phát âm và vùng giọng cần nghe kiểm chứng. Chưa có phê duyệt chạy âm thanh mới.\n',encoding='utf-8')
print(json.dumps({'prepared_designs':len(designs),'script_characters':len(script),'speech_requests':0,'folder':str(OUT)}))
