"""Package existing audio and evidence only. No network/API calls."""
import hashlib, html, json, math, shutil, struct, subprocess, wave
from pathlib import Path

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
VOICE=HERE/'voice'
OUT=ROOT/'output/final/English9-Voice-4-mau-2026-11-03'
REF=ROOT/'research/english9-2026-11-03/voice-references'
FILES=[('01-nu-bac-ro-rang','01 · Nữ Bắc'),('02-nu-nam-tuoi-sang','02 · Nữ Nam'),
       ('03-nam-bac-am-ap','03 · Nam Bắc'),('04b-bac-nhip-nhanh-dien-cam','04 · Bắc, hướng đọc TikTok')]

def read(path):return json.loads(path.read_text(encoding='utf-8'))
def save(path,data):path.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()

def main():
    ledger=read(VOICE/'cost-ledger-20261103.json')
    live=read(VOICE/'tiktok-style-20261103/expressive/audition/receipt.json')
    qa=read(VOICE/'expressive-review-20261103/batch.json')['records'][0]
    u=qa['usage'];d=u['prompt_tokens_details']
    additions=[{'type':'gpt-live-style4-expressive','cost_by_usage':live['observed_cost_usd'],'request_id':live['request_id']},
      {'type':'expressive-review-20261103/batch.json','file':qa['file'],'cost_by_usage':(d['audio_tokens']*32+d['text_tokens']*2.5+u['completion_tokens']*10)/1e6,'request_id':qa['request_id']}]
    ids={e['request_id'] for e in ledger['entries']}
    ledger['entries'] += [e for e in additions if e['request_id'] not in ids]
    ledger['confirmed_usage_priced_usd']=sum(e['cost_by_usage'] for e in ledger['entries'])
    ledger['note']='Usage priced at official rates; transcription costs estimated by duration. Not an invoice. Two rejected starts have no reported usage. All generation/review sessions finished. Voice design creation has no charge; narration and analysis are included.'
    save(VOICE/'cost-ledger-20261103.json',ledger)

    original=VOICE/'clone-ready/mai-unit1-reference-30s-48k.wav'
    shutil.copyfile(original,OUT/original.name)
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-threads','1','-i',str(original),'-c:a','libmp3lame','-b:a','128k','-threads','1','-y',str(OUT/'05-nguon-co-mai-unit1.mp3')],check=True)
    shutil.copyfile(VOICE/'clone-ready/README.md',OUT/'HUONG-DAN-CLONE.md')
    shutil.copyfile(VOICE/'clone-ready/manifest.json',OUT/'clone-source-manifest.json')
    shutil.copyfile(VOICE/'cost-ledger-20261103.json',OUT/'cost-ledger.json')

    checks=[]
    for name,_ in FILES:
        wav=OUT/(name+'.wav');mp3=OUT/(name+'.mp3')
        with wave.open(str(wav)) as w:
            assert w.getsampwidth()==2 and w.getnchannels()==1
            rate=w.getframerate();raw=w.readframes(w.getnframes())
        s=struct.unpack('<'+'h'*(len(raw)//2),raw)
        rms=math.sqrt(sum(x*x for x in s)/len(s))/32768
        record={'file':mp3.name,'wav_seconds':len(s)/rate,'rms_dbfs':20*math.log10(rms),
          'peak':max(abs(x) for x in s),'clipped_samples':sum(abs(x)>=32767 for x in s),
          'mp3_sha256':sha(mp3),'wav_sha256':sha(wav)}
        assert 20<record['wav_seconds']<30 and record['clipped_samples']==0 and rms>.01
        subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-threads','1','-i',str(mp3),'-f','null','-'],check=True)
        record['mp3_decode']='passed';checks.append(record)
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-nostdin','-threads','1','-i',str(OUT/'05-nguon-co-mai-unit1.mp3'),'-f','null','-'],check=True)
    assert sha(original)==sha(OUT/original.name)==read(VOICE/'clone-ready/manifest.json')['sample_sha256']
    save(OUT/'verification.json',{'auditions':checks,'source_copy_sha256':sha(original),'source_mp3_decode':'passed','human_listening_approval':'pending','automated_audio_review':'needs_fix: naturalness and energy remain limited'})

    report='''# Kết quả thử giọng — 03/11/2026

Đã tạo bốn hồ sơ giọng riêng bằng prompt và xuất audio cùng một kịch bản Việt–Anh dài khoảng 23–24 giây. Đây là giọng AI thiết kế mới, chưa phải clone cô Mai hoặc giọng trong TikTok. Tên vùng/đặc điểm là mục tiêu thiết kế, không bảo đảm model thể hiện đúng hoàn toàn.

- 01: nữ Bắc; 02: nữ Nam; 03: nam Bắc.
- 04b: mẫu thứ tư tham khảo nhịp đọc TikTok, đã thử thêm một lượt tăng biểu cảm. File 04 không có chữ b là bản đầu được giữ để đối chiếu.
- Đã cắt các đoạn khởi đầu/lặp ở 01–03 theo word timestamps; cân âm lượng bằng gain cố định. Không tăng tốc hoặc đổi cao độ.
- Kiểm tra tự động bằng model audio vẫn đánh giá độ tự nhiên khoảng 3/5, độ rõ ví dụ tiếng Anh 4/5. Mẫu 03 ít năng lượng hơn. 04b chưa cho thấy cải thiện rõ trong đánh giá tự động. Đây là mẫu nghe thử; chưa chốt chất lượng để dựng video đầy đủ.

## Nguồn TikTok

Đã lấy đúng video https://www.tiktok.com/@anhgiaokid/video/7702024521280245044 và phân tích ba trích đoạn. Đánh giá audio tự động mô tả giọng Bắc, sáng, hơi mũi, nhịp khá nhanh, có lên xuống giọng. Metadata chỉ ghi original sound - anhgiaokid; không xác định được tên preset/nhà cung cấp TTS hoặc đó là người thật hay AI. Mẫu 04 chỉ dùng các đặc điểm đọc chung, không phải bản clone người trong clip.

## Nguồn bài giảng

Theo chỉ dẫn của người dùng, đã dùng client được xác thực sẵn trong dự án link-empire-sheet để đọc media khóa 2K12 XUẤT PHÁT SỚM MÔN TIẾNG ANH. Không chỉnh sửa khóa học hoặc Sheet.

Đã phân tích riêng 7 đoạn, mỗi đoạn 30 giây, thuộc 3 video Unit 1, Unit 2 và Unit 3. Không tuyên bố đã nghe toàn bộ khóa học. Chọn đoạn Unit 1 buổi ngày 7/9, mốc 02:00–02:30: mức âm lượng tốt, không clipping, đánh giá audio cho thấy ít vang và không có người chen vào. Đây là lựa chọn tốt nhất trong 7 đoạn đã kiểm, không phải so sánh toàn bộ mọi video. Bản dự phòng: cùng video, mốc 20:00–20:30.

Bản gốc đã tách lại thành WAV mono 48 kHz, 30 giây: mai-unit1-reference-30s-48k.wav. Không khử nhiễu, đổi giọng hoặc tăng tốc. Chưa xác nhận có ví dụ tiếng Anh trong mẫu này; khả năng phát âm song ngữ của clone cần thử sau khi tạo.

## Clone: còn thiếu bản thu xác nhận

Người dùng đã xác nhận giảng viên đồng ý. Audio mẫu đã sẵn sàng. OpenAI vẫn yêu cầu một file do chính giảng viên đọc câu xác nhận; xem HUONG-DAN-CLONE.md. Chưa gửi yêu cầu tạo clone. Quyền API tạo giọng từ recording chưa được xác nhận; tạo được giọng bằng prompt không chứng minh quyền clone.

API key đã có trong cấu hình; không cần gửi lại. Hướng dẫn chính thức: https://developers.openai.com/api/docs/guides/custom-voices

## Chi phí và giới hạn

Chi phí quy đổi theo usage của vòng nghiên cứu/thu mẫu này khoảng US$COST, chưa phải số đã đối soát hóa đơn. Hai lần khởi tạo bị từ chối không có usage trả về nên chưa định giá; ghi riêng trong cost-ledger.json. Có một phiên bị im lặng và một lượt đánh giá gộp không dùng được, vẫn tính chi phí; không che các lần này.

Các file MP3 đã giải mã kiểm tra bằng FFmpeg; WAV không có sample clipping. Transcript bản 04b khớp kịch bản, các mẫu được đánh giá âm thanh độc lập. Đánh giá tự động không thay thế bạn nghe chọn giọng. Chưa xuất video đầy đủ trong vòng này.
'''.replace('COST',f"{ledger['confirmed_usage_priced_usd']:.4f}")
    review_path=VOICE/'review-status-20261103.json'
    rejected=review_path.is_file() and read(review_path).get('status')=='rejected_by_user'
    if rejected:
        report='# Đã bị loại sau khi người dùng nghe — 03/11/2026\n\nCả bốn giọng, gồm bản 04b, không đạt vì phát âm tiếng Việt lơ lớ. Không dùng các mẫu này cho video đầy đủ. Phản hồi của người dùng phủ quyết đánh giá tự động trước đó. Các file được giữ để đối chiếu. Xem PHAN-TICH-LAI.md.\n\n---\n\n'+report
        shutil.copyfile(review_path,OUT/'review-status.json')
        shutil.copyfile(REF/'reanalysis/PHAN-TICH-LAI.md',OUT/'PHAN-TICH-LAI.md')
    (OUT/'KET-QUA.md').write_text(report,encoding='utf-8')
    (REF/'ASSESSMENT.md').write_text(report.replace('HUONG-DAN-CLONE.md',str(VOICE/'clone-ready/README.md')).replace('cost-ledger.json',str(VOICE/'cost-ledger-20261103.json')),encoding='utf-8')

    cards=''.join(f'<article><h2>{html.escape(label)}</h2><audio controls preload="none" src="{name}.mp3"></audio><a href="{name}.mp3" download>Tải MP3</a></article>' for name,label in FILES)
    page='''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>English 9 · Nghe thử giọng</title>
<style>body{margin:0;background:#eef5ef;color:#173e2b;font:17px/1.6 system-ui,sans-serif}main{max-width:850px;margin:auto;padding:32px 20px}h1{font-size:32px;line-height:1.2}h2{font-size:19px;margin:0 0 15px}p{max-width:72ch}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}article{padding:22px;background:white;border:1px solid #ccddce;border-radius:16px}audio{width:100%;display:block;margin:0 0 10px}a{color:#17633a}aside{margin-top:28px;border-top:1px solid #b8d0bc;padding-top:24px}.note{color:#41614b;font-size:15px}</style>
<main><p>ENGLISH 9 · 03/11/2026</p><h1>Bốn mẫu giọng AI</h1><p>Cùng kịch bản Việt–Anh, khoảng 24 giây mỗi mẫu. Đây là giọng thiết kế mới, chưa phải clone. Tên bên dưới là hướng thiết kế.</p><p class="note">Kiểm tra tự động vẫn nhận xét ngữ điệu hơi đều. Các file này để nghe so sánh, chưa chốt dùng cho video đầy đủ.</p><div class="grid">CARDS</div>
<aside><h2>Nguồn cô Mai đã chọn</h2><p>Unit 1 · buổi 7/9 · 02:00–02:30. Đây là bản ghi bài giảng gốc, không phải tiếng AI.</p><audio controls preload="none" src="05-nguon-co-mai-unit1.mp3"></audio><p>Bản WAV 48 kHz đã chuẩn bị. Còn cần bản thu câu xác nhận do chính cô đọc và xác nhận quyền API clone. <a href="HUONG-DAN-CLONE.md">Hướng dẫn</a> · <a href="KET-QUA.md">Kết quả chi tiết</a></p><p class="note">Chi phí theo usage khoảng 0,40 USD; chưa đối soát hóa đơn. API key đã có, không cần gửi lại.</p></aside></main>
<script>for(const a of document.querySelectorAll('audio'))a.addEventListener('play',()=>{for(const b of document.querySelectorAll('audio'))if(a!==b)b.pause()});</script></html>'''.replace('CARDS',cards)
    if rejected:
        page=page.replace('<h1>Bốn mẫu giọng AI</h1>','<h1>Các mẫu đã bị loại</h1><p><strong>Người dùng đã nghe và xác nhận phát âm tiếng Việt lơ lớ. Không dùng cho video đầy đủ.</strong> Giữ file để đối chiếu. <a href="PHAN-TICH-LAI.md">Đọc phân tích lại</a>.</p>')
        page=page.replace('Kiểm tra tự động vẫn nhận xét ngữ điệu hơi đều. Các file này để nghe so sánh, chưa chốt dùng cho video đầy đủ.','Điểm chấm tự động trước đó không đủ để xác nhận phát âm bản ngữ. Ưu tiên phản hồi nghe trực tiếp của người dùng.')
    (OUT/'index.html').write_text(page,encoding='utf-8')
    print(json.dumps({'output':str(OUT),'audio_checks_passed':len(checks),'cost_usd':ledger['confirmed_usage_priced_usd'],'teacher_source_sha256':sha(original)},ensure_ascii=False))

if __name__=='__main__':main()
