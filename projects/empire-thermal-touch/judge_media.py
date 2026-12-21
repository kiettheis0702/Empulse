"""Bounded Gemini 2.5 Flash media review, with exact usage saved. No fallback model."""
from pathlib import Path
import json
import sys
sys.stdout.reconfigure(encoding='utf-8',errors='replace')

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from vidgen import env
from vidgen.judge import _part
from vidgen.tts import _post_json
from vidgen import ffmpeg

OUT=ROOT/'output/empire-thermal-touch-review'
MODEL='gemini-2.5-flash'

def ask(file,prompt,name):
    payload={'contents':[{'parts':[_part(file),{'text':prompt}]}],
             'generationConfig':{'temperature':.1,'maxOutputTokens':2048,'thinkingConfig':{'thinkingBudget':0}}}
    data=json.loads(_post_json('https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':generateContent',
        {'x-goog-api-key':env.get('GEMINI_API_KEY')},payload,timeout=120))
    result='\n'.join(p.get('text','') for p in data.get('candidates',[{}])[0].get('content',{}).get('parts',[]))
    if not result:raise RuntimeError('No media review returned')
    (OUT/(name+'.txt')).write_text(result,encoding='utf-8')
    (OUT/(name+'-usage.json')).write_text(json.dumps({'model':MODEL,'usage':data.get('usageMetadata'), 'price_source':'https://ai.google.dev/gemini-api/docs/pricing','checked':'2026-10-21'},ensure_ascii=False,indent=2),encoding='utf-8')
    print(name+' ['+MODEL+']\n'+result,flush=True)

def main():
    voice_mp3=OUT/'voice-review.mp3'
    if not voice_mp3.exists():
        ffmpeg.run(['-threads','1','-i',str(ROOT/'work/empire-thermal-touch/audio/voice.wav'),'-ac','1','-ar','32000','-b:a','96k','-threads','1',str(voice_mp3)])
    ask(voice_mp3,
        'Chỉ nghe âm thanh, không có hình hay kịch bản tham chiếu. Chép nguyên văn tiếng Việt những gì thực sự nghe được, không tự sửa nội dung theo kiến thức. Sau đó nêu ngắn nếu có từ mất đầu/cuối, ngắt ghép bất thường, tiếng méo hoặc phát âm số không rõ. Không suy đoán phụ đề.', 'judge-audio')
    ask(ROOT/'output/empire-thermal-touch.preview.mp4',
        'Đánh giá video giải thích vật lý tiếng Việt này. Chỉ nêu lỗi quan sát được kèm giây: 1) âm thanh và nhạc có át lời không, 2) phụ đề có trễ rõ không, 3) chữ chồng hoặc tràn, 4) chuyển động tay và chiều truyền nhiệt tay-vật, vật-đá có thể gây hiểu nhầm không, 5) hình có quá tĩnh không. Chấm giọng và hình 1–10, tối đa 3 sửa đổi có ích. Đây là sơ đồ định tính, không phải thí nghiệm theo thời gian thực; đừng suy diễn tỉ lệ dẫn nhiệt từ tốc độ animation.', 'judge-video')

if __name__=='__main__':main()
