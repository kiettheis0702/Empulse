"""Audio-only independent transcription/quality check; never send on-screen text as evidence."""
import argparse
import json
import sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')
ROOT=Path(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT))
from vidgen import ffmpeg,judge
ap=argparse.ArgumentParser();ap.add_argument('slug');ap.add_argument('--model',default='gemini-3.1-pro-preview');args=ap.parse_args()
dest=ROOT/'work'/'production-qa'/'audio-review';dest.mkdir(parents=True,exist_ok=True)
mp3=dest/f'{args.slug}.mp3'
ffmpeg.run(['-i',str(ROOT/'output'/f'{args.slug}.mp4'),'-vn','-c:a','libmp3lame','-b:a','128k',str(mp3)])
prompt='Bạn nhận CHỈ ÂM THANH của một video tiếng Việt. Hãy chép nguyên văn những gì thật sự NGHE ĐƯỢC, không tự điền phần thiếu. Sau bản chép, chỉ ra nếu có từ bị cắt, tiếng chỉ dẫn bị đọc nhầm, khoảng im lặng bất thường, phụ âm méo, hoặc nhạc lấn tiếng. Không đoán chất lượng hình, phụ đề hay danh tính voice/provider. Đánh giá ngắn độ tự nhiên và rõ tiếng. Đánh dấu [không rõ] nếu không nghe rõ.'
try:
    answer=judge.ask([{'text':prompt},judge._part(mp3)],model=args.model)
except judge.JudgeError as exc:
    print(str(exc),flush=True);raise SystemExit(2)
(dest/f'{args.slug}.md').write_text(f'# Audio-only review\n\nModel: {args.model}\n\n{answer}\n',encoding='utf-8')
print(answer,flush=True)
