"""Two bounded Gemini reviews; preserve usage and never print credentials/media payloads."""
import json
import sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8', errors='replace')

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from vidgen import env
from vidgen.judge import _part
from vidgen.tts import _post_json

OUT=ROOT/'research/birthday-23-review'
MODEL='gemini-2.5-flash'
key=env.get('GEMINI_API_KEY')
if not key:
    raise SystemExit('No configured Gemini key; model review unavailable.')

jobs=[
 ('audio',OUT/'actual-audio.mp3',
  'Chỉ có audio, hãy nghe thực tế. Viết lại đầy đủ lời nói tiếng Việt bạn nghe, không tự sửa kiến thức hoặc số. '
  'Sau đó nêu ngắn gọn chỗ bị cụt từ, lặp từ, phát âm khó hiểu, nhạc lấn tiếng, ngắt câu không tự nhiên; '
  'chỉ ra timestamp và lời thực nghe được. Không đoán từ từ chủ đề. Nếu không có lỗi đáng kể, nói rõ. '
  'Đặc biệt kiểm tra các số, nhưng không dùng kiến thức toán để đoán lời.'),
 ('video',ROOT/'output/empire-birthday-23.mp4',
  'Xem video này như bản thử TikTok kiến thức phổ thông. Kiểm tra diễn biến minh họa, lỗi toán nếu có, '
  'chữ bị che/tràn, phụ đề và hình có theo lời, âm thanh nghe có rõ. Nêu lỗi cụ thể kèm timestamp. '
  'Phân biệt lỗi cần sửa với sở thích thẩm mỹ. Chấm giọng và hình /10; tối đa 3 đề nghị ưu tiên. '
  'Không bắt buộc tìm lỗi nếu không thấy. Lưu ý số đang đếm là trạng thái trung gian hoạt ảnh, không phải đáp án tĩnh.')
]
for kind,path,prompt in jobs:
    body={'contents':[{'parts':[{'text':prompt},_part(path)]}],
          'generationConfig':{'maxOutputTokens':2304,'thinkingConfig':{'thinkingBudget':0},'temperature':0.1}}
    print(f'Starting {kind} review with {MODEL}',flush=True)
    try:
        response=json.loads(_post_json(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
                           {'x-goog-api-key':key},body,timeout=150))
        parts=response.get('candidates',[{}])[0].get('content',{}).get('parts',[])
        answer='\n'.join(p['text'] for p in parts if p.get('text') and not p.get('thought'))
        result={'model':MODEL,'kind':kind,'usage':response.get('usageMetadata'),
                'finish_reason':response.get('candidates',[{}])[0].get('finishReason'),'review':answer}
        (OUT/f'model-{kind}-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
        print(json.dumps(result,ensure_ascii=True,indent=2),flush=True)
    except Exception as exc:
        # Existing API wrapper redacts the key; never include the request body.
        result={'model':MODEL,'kind':kind,'error':str(exc).replace(key,'[REDACTED]')}
        (OUT/f'model-{kind}-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
        print(json.dumps(result,ensure_ascii=False),flush=True)
