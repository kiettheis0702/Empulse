"""Package existing licensed project outputs and official public audition demos. No API generation."""
import hashlib,html,json,shutil,subprocess
from pathlib import Path
HERE=Path(__file__).resolve().parent;ROOT=HERE.parents[1]
RESEARCH=ROOT/'research/english9-2026-11-03/voice-market'
OLD=ROOT/'output/final/empire-voice-ab'
OUT=ROOT/'output/final/English9-Voice-Market-2026-11-03'

def main():
    OUT.mkdir(parents=True,exist_ok=True);rows=[]
    for r in json.loads((RESEARCH/'vbee-public-demos.json').read_text(encoding='utf-8')):
        source=RESEARCH/r['file'];shutil.copyfile(source,OUT/r['file'])
        rows.append({**r,'label':r['name'],'group':'Vbee · demo chính thức có sẵn','note':'Khác kịch bản English 9; dùng nghe chọn, không ghép demo vào video.'})
    for filename,label in [('vi-vn-tutor-3.mp3','Gemini · giọng Việt Tutor 3'),('vi-vn-advisor-6.mp3','Gemini · giọng Việt Advisor 6'),('edge-hoaimy-fast.mp3','Microsoft · Hoài My — mốc so sánh')]:
        source=OLD/filename;shutil.copyfile(source,OUT/filename)
        rows.append({'file':filename,'label':label,'group':'Mẫu đã có trong dự án','note':'Mẫu lưu từ 23/10, không tạo lại; nội dung nồi cơm điện.','kind':'existing_project_audio','source_path':str(source)})
    batch=HERE/'voice/market-benchmark-20261103/batch.json'
    if batch.exists():
        data=json.loads(batch.read_text(encoding='utf-8'))
        for r in data.get('records',[]):
            if r.get('status')!='completed_pending_listening':continue
            source=batch.parent/(r['name']+'.wav');target=OUT/(r['name']+'.mp3')
            subprocess.run(['ffmpeg','-v','error','-nostdin','-threads','1','-i',str(source),'-c:a','libmp3lame','-b:a','128k','-threads','1','-y',str(target)],check=True)
            shutil.copyfile(source,OUT/source.name)
            rows.insert(0,{'file':target.name,'label':r['voice'],'group':'Bài thử Việt–Anh cùng kịch bản','note':'Mẫu AI mới; cần nghe duyệt phát âm.','kind':'new_benchmark','source_path':str(source)})
    for r in rows:
        p=OUT/r['file'];r['sha256']=hashlib.sha256(p.read_bytes()).hexdigest()
        subprocess.run(['ffmpeg','-v','error','-nostdin','-threads','1','-i',str(p),'-f','null','-'],check=True)
        r['decode']='passed'
    (OUT/'manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
    shutil.copyfile(RESEARCH/'VOICE-MARKET.md',OUT/'VOICE-MARKET.md')
    sections=[]
    for group in dict.fromkeys(r['group'] for r in rows):
        cards=''.join(f'<article><h3>{html.escape(r["label"])}</h3><audio controls preload="none" src="{r["file"]}"></audio><p>{html.escape(r["note"])}</p></article>' for r in rows if r['group']==group)
        sections.append(f'<h2>{html.escape(group)}</h2><div class="grid">{cards}</div>')
    page='''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>English 9 · Khảo sát giọng Việt</title>
<style>body{margin:0;background:#eff6f0;color:#173d2a;font:16px/1.55 system-ui,sans-serif}main{max-width:880px;margin:auto;padding:30px 20px}h1{font-size:30px;line-height:1.2}h2{font-size:22px;margin-top:32px}h3{font-size:18px;margin-top:0}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}article{padding:20px;border:1px solid #c6ddcc;border-radius:14px;background:white}audio{width:100%}article p{font-size:14px;color:#506559}a{color:#226d42}.notice{border-left:4px solid #298451;padding:12px 16px;background:#e2efe5}</style><main>
<p>ENGLISH 9 · 03/11/2026</p><h1>Chọn phát âm Việt trước</h1><p>Nghe thanh điệu, nguyên âm, âm cuối và nhịp câu trước khi chọn độ vui. Các nhãn bên dưới lấy từ nhà cung cấp; chưa phải kết luận chất lượng.</p><p class="notice">Mẫu có sẵn không cùng kịch bản: chỉ sàng lọc âm sắc, chưa phải A/B. Bốn giọng OpenAI đã bị loại không nằm trong danh sách này. <a href="VOICE-MARKET.md">Đọc khảo sát và hướng triển khai</a>.</p>SECTIONS
<p>OpenAI có thư viện GPT-Live nhưng danh mục công khai đã kiểm chưa liệt kê giọng Việt. Gemini đã trả catalog vi-VN; điều này giúp chọn ứng viên đúng hướng, không thay thế việc nghe duyệt.</p></main><script>for(const a of document.querySelectorAll('audio'))a.addEventListener('play',()=>{for(const b of document.querySelectorAll('audio'))if(a!==b)b.pause()});</script></html>'''.replace('SECTIONS',''.join(sections))
    (OUT/'index.html').write_text(page,encoding='utf-8')
    print(json.dumps({'output':str(OUT),'audio_files':len(rows),'generation_calls':0}))
if __name__=='__main__':main()
