"""Package the verified production videos and an offline gallery without changing source assets."""
from __future__ import annotations

from collections import Counter
import argparse
from datetime import datetime, timezone
import hashlib
import html
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from threading import Thread

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen import ffmpeg

MANIFEST = ROOT/'projects/production-qa/release_manifest.json'
VERIFICATION = ROOT/'work/production-qa/release/verification.json'
DEST = ROOT/'output/final/production-v2'
POSTER_TIMES = {'release-khoa-hoc-tau-thep': 6, 'release-cong-nghe-ssd-hdd': 3,
                'release-dia-ly-suez': 5, 'release-cinematic-song-cham': 4}
DESCRIPTIONS = {
    'release-khoa-hoc-tau-thep': 'Từ khối thép chìm đến con tàu nổi: tìm hiểu lực đẩy của nước qua hình vẽ và mô phỏng.',
    'release-cong-nghe-ssd-hdd': 'Hai cơ chế lưu trữ, hai ưu tiên. So sánh bằng hai thẻ cố định và nhân vật dẫn chuyện.',
    'release-dia-ly-suez': 'Một lối nối giữa hai biển thay đổi hành trình tàu biển như thế nào? Cùng nhìn trên bản đồ.',
    'release-cinematic-song-cham': 'Mưa bên cửa sổ, tán rừng và sóng biển. Một đoạn tản văn nguyên bản cho khoảng nghỉ giữa ngày.',
}


def sha(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024*1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def probe(path: Path) -> dict:
    proc = subprocess.run([ffmpeg.ffprobe_bin(), '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)], capture_output=True, text=True, check=True)
    return json.loads(proc.stdout)


def write_json(path: Path, obj) -> None:
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')


def dedup_voices(voices: list[dict]) -> list[dict]:
    counts = Counter(json.dumps(v, sort_keys=True, ensure_ascii=False) for v in voices)
    result = []
    for key, n in counts.items():
        voice = json.loads(key)
        if voice.get('model') is None:
            voice['model_status'] = 'chưa ghi nhận'
        result.append({**voice, 'scenes': n})
    return result


def build_cards(items: list[dict]) -> str:
    cards = []
    for index, item in enumerate(items, 1):
        slug = item['slug']; esc = html.escape
        voices = ' / '.join(dict.fromkeys((v.get('voice') or 'Chưa ghi nhận') for v in item['voice_actual']))
        secs = round(item['duration_seconds']); duration = f'{secs//60}:{secs%60:02d}'
        cards.append(f'''<article class="card" id="{slug}">
  <div class="player"><video id="video-{index}" playsinline preload="none" poster="{slug}.jpg" aria-label="{esc(item['title'])}"><source src="{slug}.mp4" type="video/mp4">Trình duyệt chưa hỗ trợ video. Bạn có thể tải bản MP4 bên cạnh.</video><span class="time">{duration}</span></div>
  <div class="details"><p class="category"><span>{index:02d}</span> {esc(item['group'])}</p><h2>{esc(item['title'])}</h2><p class="description">{esc(DESCRIPTIONS[slug])}</p>
    <p class="voice">Giọng {esc(voices)} <span>·</span> Có phụ đề</p>
    <button class="play" data-video="video-{index}" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Phát có tiếng</button>
    <p class="status" id="status-{index}" role="status" aria-live="polite"></p>
    <div class="downloads" aria-label="Tải tệp"><a href="{slug}.mp4" download="{slug}.mp4">MP4 <span>{item['files']['mp4']['bytes']/1e6:.1f} MB</span></a><a href="{slug}.srt" download="{slug}.srt">Phụ đề SRT</a><a href="{slug}.mp3" download="{slug}.mp3">Âm thanh MP3</a></div>
  </div></article>''')
    return '\n'.join(cards)


def gallery(items: list[dict]) -> str:
    return '''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bốn cách kể chuyện · Video sản xuất v2</title><style>
:root{color-scheme:light;--paper:#f4f3ee;--ink:#15251f;--muted:#64716a;--line:#dedfd6;--accent:#176a52}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",sans-serif}a{color:inherit}button,a{-webkit-tap-highlight-color:transparent}button:focus-visible,a:focus-visible,video:focus-visible{outline:3px solid #d49d46;outline-offset:4px}main{max-width:1480px;padding:52px 36px 36px;margin:auto}.eyebrow{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);font-weight:750;margin:0 0 14px}header{display:flex;justify-content:space-between;gap:36px;align-items:end;margin-bottom:32px}h1{font-size:clamp(30px,3.6vw,48px);line-height:1.12;letter-spacing:-.035em;margin:0;max-width:650px;font-weight:700}.intro{max-width:410px;color:var(--muted);font-size:15px;line-height:1.7;margin:14px 0 0}.header-note{font-size:13px;line-height:1.7;color:var(--muted);max-width:260px;border-left:2px solid var(--line);padding-left:20px}.header-note strong{color:var(--ink);display:block;font-weight:650}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}.card{display:grid;grid-template-columns:minmax(185px,44%) 1fr;gap:0;background:#fff;border:1px solid #e2e4da;border-radius:18px;overflow:hidden;box-shadow:0 5px 24px #15251f06}.player{position:relative;line-height:0;background:#111;align-self:start}.player video{display:block;width:100%;height:auto;aspect-ratio:9/16;object-fit:contain;background:#111}.time{position:absolute;top:12px;right:12px;line-height:1;font-size:11px;font-variant-numeric:tabular-nums;font-weight:650;background:#07100dcc;color:white;padding:6px 8px;border-radius:5px;pointer-events:none}.details{padding:25px 23px 20px;display:flex;flex-direction:column;min-width:0}.category{color:var(--accent);font-size:11px;font-weight:750;line-height:1.5;letter-spacing:.035em;margin:0 0 16px}.category span{display:inline-block;margin-right:5px;color:#8e9b94;font-variant-numeric:tabular-nums}h2{font-size:clamp(20px,1.65vw,25px);line-height:1.25;letter-spacing:-.025em;margin:0 0 14px;max-width:20ch}.description{font-size:14px;color:var(--muted);line-height:1.7;margin:0 0 18px}.voice{font-size:12px;color:var(--muted);line-height:1.6;margin:0 0 16px}.voice span{padding:0 5px;color:#9eaaa2}.play{border:0;background:var(--accent);border-radius:8px;padding:12px 13px;font-size:13px;font-weight:650;line-height:1.3;font-family:inherit;color:white;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;width:100%;max-width:220px}.play:hover{background:#0e543f}.play svg{width:14px;height:14px;fill:currentColor}.status{min-height:18px;font-size:11px;color:var(--muted);margin:7px 0 12px;line-height:1.4}.downloads{border-top:1px solid #e7e9e2;padding-top:13px;margin-top:auto;display:flex;flex-wrap:wrap;gap:9px 14px;font-size:12px;line-height:1.5}.downloads a{text-decoration:none;border-bottom:1px solid #cbd5cb}.downloads a:hover{color:var(--accent);border-color:var(--accent)}.downloads span{font-size:10px;color:#859288;margin-left:3px}footer{display:flex;justify-content:space-between;align-items:center;gap:22px;color:var(--muted);font-size:12px;line-height:1.7;border-top:1px solid var(--line);margin-top:32px;padding-top:20px}footer p{margin:0;max-width:650px}.docs{display:flex;gap:18px;white-space:nowrap}.docs a{text-decoration:none;border-bottom:1px solid #c5cec4}@media(max-width:1120px){main{padding:34px 24px}.grid{gap:18px}.details{padding:20px 17px}.card{grid-template-columns:43% 1fr}.description{font-size:13px}h2{font-size:21px}.category{margin-bottom:10px}.downloads{gap:7px 9px}}@media(max-width:900px){.grid{grid-template-columns:1fr}.card{grid-template-columns:260px 1fr}.details{padding:30px}.description{font-size:15px;max-width:38ch}h2{font-size:27px}.header-note{display:none}footer{align-items:start;flex-direction:column}.play{font-size:14px}}@media(max-width:560px){main{padding:30px 16px 24px}.card{display:block;border-radius:15px}.player{max-width:100%;margin:auto;background:#102119}.player video{max-height:70vh;min-height:350px;object-fit:contain}.details{padding:23px}.description{font-size:14px;max-width:none}.category{font-size:12px}h2{font-size:25px;max-width:none}.play{max-width:none}header{margin-bottom:24px}.intro{font-size:14px}.downloads{font-size:13px;gap:10px 16px}.docs{white-space:normal;flex-wrap:wrap;gap:10px 18px}}
</style></head><body><main><header><div><p class="eyebrow">Bộ video sản xuất · Phiên bản 02</p><h1>Bốn cách kể chuyện.</h1><p class="intro">Khoa học, công nghệ, bản đồ và một chút sống chậm. Chọn một video để xem, nghe và tải bản hoàn chỉnh.</p></div><p class="header-note"><strong>Video dọc 1080 × 1920</strong>Có lời đọc, nhạc nền và phụ đề.<br>Bấm “Phát có tiếng” để bắt đầu.</p></header><section class="grid" aria-label="Bộ sưu tập video">''' + build_cards(items) + '''</section><footer><p>MP3 chứa toàn bộ âm thanh của video, gồm lời đọc và nhạc nền. Các tệp trong bộ này hoạt động tại máy, không cần kết nối mạng.</p><nav class="docs" aria-label="Tài liệu"><a href="README.md">Hướng dẫn</a><a href="SOURCES.md">Nguồn nội dung</a><a href="QA.json">Thông tin kiểm tra</a></nav></footer></main><script>
const videos=[...document.querySelectorAll('video')];
const stopOthers=current=>videos.forEach(video=>{if(video!==current)video.pause()});
videos.forEach(video=>video.addEventListener('play',()=>stopOthers(video)));
document.querySelectorAll('.play').forEach(button=>button.addEventListener('click',async()=>{
  const video=document.getElementById(button.dataset.video),status=document.getElementById('status-'+video.id.split('-').pop());
  stopOthers(video);video.controls=true;video.muted=false;video.volume=1;
  try{await video.play();status.textContent='Đang phát · tiếng đã bật';}
  catch(error){status.textContent='Chưa phát được. Bạn có thể tải MP4 và mở bằng trình phát trên máy.';}
}));
</script></body></html>'''


def documents(items: list[dict], projects: dict[str,dict]) -> None:
    rows=['| Video | Thời lượng | Giọng thực tế |','|---|---:|---|']
    for item in items:
        voice=', '.join(dict.fromkeys(v.get('voice') or 'chưa ghi nhận' for v in item['voice_actual']))
        rows.append(f"| {item['title']} | {item['duration_seconds']:.1f} giây | {voice} |")
    commands='\n'.join(f'.venv\\Scripts\\python -m vidgen build "{item["project"]}"' for item in items)
    readme=f'''# Bộ video sản xuất v2

Mở `index.html` bằng trình duyệt để xem bốn video. Bấm **Phát có tiếng** để bật âm thanh và phát video; các video khác sẽ tạm dừng. Bộ tệp không dùng CDN, không tự phát và không cần mạng để xem.

{chr(10).join(rows)}

## Tệp đi kèm

Mỗi video có MP4 gốc, phụ đề SRT, MP3 chứa bản phối lời đọc + nhạc/hiệu ứng, và poster JPG trích từ chính MP4. MP4 giữ nguyên từng byte so với bản đã kiểm tra. Phụ đề đã hiển thị trong hình; SRT riêng dùng để biên tập hoặc nhập vào ứng dụng khác.

`QA.json` ghi codec, thời lượng, mức âm đo từ video, giọng/model thực tế theo báo cáo build và SHA-256 từng tệp. Model không có trong cache được ghi **chưa ghi nhận**; không suy từ model yêu cầu. Mốc từ của giọng Gemini ở bộ này dùng ước lượng khoảng nghỉ.

## Tái tạo từ dự án gen-video

Chạy trong thư mục gốc repository, với môi trường Python `.venv`, Chrome/Edge và FFmpeg đã cài. Bản voice Gemini cần cấu hình API phù hợp nếu cache không còn; không cần API để xem bộ tệp đã xuất.

```powershell
{commands}
```

Sau khi build, chạy kiểm chứng toàn bộ bốn video để cập nhật `work/production-qa/release/verification.json` cho đúng các MP4 mới, rồi đóng gói:

```powershell
.venv\\Scripts\\python -X utf8 projects/production-qa/verify_release.py
.venv\\Scripts\\python -X utf8 projects/production-qa/package_release.py
```

Script đóng gói đối chiếu SHA-256 với báo cáo kiểm chứng, sao chép MP4/SRT, trích MP3/poster, tạo trang xem và tài liệu. Script không xóa các bản phát hành cũ trong `output/final/`. Việc tạo lại TTS có thể cho thời gian/giọng khác nếu dịch vụ hoặc model thay đổi.

Chỉ kiểm tra trang xem, nút phát/tải và hash của bộ đã đóng gói (không copy hay encode lại):

```powershell
.venv\\Scripts\\python -X utf8 projects/production-qa/package_release.py --qa-only
```

Để các nút tải hoạt động đầy đủ trong Chrome, nên mở bộ tệp bằng máy chủ cục bộ. Mở terminal tại thư mục bộ tệp và chạy:

```powershell
python -m http.server 8768 --bind 127.0.0.1
```

Mở `http://127.0.0.1:8768/`. Nguồn nội dung và xuất xứ hình/nhạc được ghi trong `SOURCES.md`.
'''
    (DEST/'README.md').write_text(readme,encoding='utf-8')
    sources=['# Nguồn nội dung và media','',
             'Nguồn sự kiện dưới đây được trích từ mục Nguồn của DIRECTOR.md trong từng dự án. Thông tin sản xuất cũ trong các bản treatment không dùng để suy ra giọng của bản phát hành này; giọng thực tế nằm ở QA.json.','',
             '## Xuất xứ hình và âm thanh','',
             '- Ảnh minh họa và nhân vật PNG được tạo cho dự án bằng AI; đây là hình minh họa, không phải tư liệu sự kiện hoặc kết quả đo thực tế.',
             '- Sơ đồ lực đẩy SVG, nét vẽ, bản đồ và thẻ so sánh là đồ họa của pipeline. Bản đồ dùng để giải thích vị trí/hành trình.',
             '- Nhạc `calm-synth.mp3`, `news-synth.mp3`, `tech-synth.mp3` là nhạc tổng hợp gốc tạo bằng FFmpeg trong dự án; không sử dụng nhạc tải từ TikTok.',
             '- Giọng đọc là TTS Gemini; tên giọng, model được ghi nhận và thông tin cache nằm trong QA.json. MP3 đi kèm được trích từ bản phối cuối trong MP4.',
             '- Video tham chiếu Trạm AI chỉ dùng để đánh giá cách trình bày. Không sao chép video, giọng đọc, nhạc hoặc mascot của video tham chiếu vào bộ phát hành.','']
    for item in items:
        project_path=ROOT/item['project'];director=project_path.parent/'DIRECTOR.md'
        text=director.read_text(encoding='utf-8')
        match=re.search(r'^## Nguồn\s*\n(.*?)(?=^## |\Z)',text,re.M|re.S)
        sources.extend([f"## {item['title']}",'',f"Dự án nguồn: `{item['project']}`.",'',match.group(1).strip() if match else 'Chưa ghi nhận mục nguồn trong DIRECTOR.md.',''])
        assets=[]
        for scene in projects[item['slug']]['scenes']:
            for media in [scene.get('image'),*scene.get('images',[])]:
                if isinstance(media,dict) and media.get('path') and media['path'] not in assets:assets.append(media['path'])
        if assets:sources.extend(['Media cục bộ được khai báo: '+', '.join(f'`{x}`' for x in assets)+'.',''])
        music=projects[item['slug']].get('music',{}).get('file')
        sources.extend([f'Nhạc nền: `{music}`.',''])
    (DEST/'SOURCES.md').write_text('\n'.join(sources),encoding='utf-8')


def main():
    manifest=json.loads(MANIFEST.read_text(encoding='utf-8'))
    verification={r['slug']:r for r in json.loads(VERIFICATION.read_text(encoding='utf-8'))}
    # Verify inputs before writing any release files; an old report must not label a new MP4 as passed.
    for row in manifest:
        verified=verification[row['slug']]
        source=ROOT/f"output/{row['slug']}.mp4"
        if sha(source)!=verified['sha256']:raise RuntimeError(f"MP4 hash differs from verification: {row['slug']}")
        if verified['decode']!='pass' or verified['subtitle_transcript']!='exact':raise RuntimeError(f"Verification has not passed: {row['slug']}")
        if not (ROOT/f"output/{row['slug']}.srt").is_file():raise FileNotFoundError(row['slug']+'.srt')
    DEST.mkdir(parents=True,exist_ok=True)
    items=[];projects={}
    for row in manifest:
        slug=row['slug'];verified=verification[slug]
        project=json.loads((ROOT/row['project']).read_text(encoding='utf-8'));projects[slug]=project
        for suffix in ('.mp4','.srt'):shutil.copy2(ROOT/f'output/{slug}{suffix}',DEST/f'{slug}{suffix}')
        mp4=DEST/f'{slug}.mp4';mp3=DEST/f'{slug}.mp3';poster=DEST/f'{slug}.jpg'
        ffmpeg.run(['-i',str(mp4),'-map','0:a:0','-vn','-c:a','libmp3lame','-b:a','192k','-ar','48000','-ac','2',str(mp3)],timeout=120)
        ffmpeg.run(['-i',str(mp3),'-f','null','-'],timeout=60)
        ffmpeg.run(['-ss',str(POSTER_TIMES[slug]),'-i',str(mp4),'-frames:v','1','-vf','scale=540:-2','-q:v','2',str(poster)],timeout=60)
        av=probe(mp4);mp3_info=probe(mp3)
        video=next(s for s in av['streams'] if s['codec_type']=='video');audio=next(s for s in av['streams'] if s['codec_type']=='audio')
        duration=float(av['format']['duration']);mp3_duration=float(mp3_info['format']['duration'])
        if abs(mp3_duration-duration)>.15:raise RuntimeError(f'Extracted audio duration mismatch: {slug}')
        files={kind:{'name':f'{slug}{suffix}','bytes':(DEST/f'{slug}{suffix}').stat().st_size,'sha256':sha(DEST/f'{slug}{suffix}')} for kind,suffix in [('mp4','.mp4'),('srt','.srt'),('mp3','.mp3'),('poster','.jpg')]}
        if files['mp4']['sha256']!=verified['sha256']:raise RuntimeError(f'Copy verification failed: {slug}')
        item={'slug':slug,'title':project['title'],'group':row['group'],'project':row['project'],'duration_seconds':duration,
              'video':{k:video.get(k) for k in ['codec_name','width','height','avg_frame_rate','pix_fmt']},
              'audio':{k:audio.get(k) for k in ['codec_name','sample_rate','channels','channel_layout']},
              'mp3':{'codec':'mp3','sample_rate':48000,'channels':2,'bitrate':192000,'duration_seconds':mp3_duration,'content':'Bản phối âm thanh từ MP4, gồm lời đọc và nhạc/hiệu ứng'},
              'voice_actual':dedup_voices(verified.get('voice',[])),
              'loudness_measured':{'integrated_lufs':float(verified['loudness']['input_i']),'true_peak_dbtp':float(verified['loudness']['input_tp']),'range_lu':float(verified['loudness']['input_lra'])},
              'verification':{'mp4_decode':verified['decode'],'mp3_decode':'pass','subtitle_transcript':verified['subtitle_transcript'],'subtitle_cues':verified['subtitle_cues'],'warnings':verified.get('warnings',[])},
              'poster_timestamp_seconds':POSTER_TIMES[slug],'files':files}
        items.append(item)
        print(f"Packaged {slug}: {duration:.3f}s, SHA verified",flush=True)
    qa={'package':'production-v2','generated_at_utc':datetime.now(timezone.utc).isoformat(),'verification_source':str(VERIFICATION.relative_to(ROOT)).replace('\\','/'),'items':items}
    write_json(DEST/'QA.json',qa)
    (DEST/'index.html').write_text(gallery(items),encoding='utf-8')
    documents(items,projects)
    print(json.dumps({'directory':str(DEST),'videos':len(items),'files':len(list(DEST.iterdir()))},ensure_ascii=False))


def qa_gallery():
    from playwright.sync_api import sync_playwright
    from vidgen.render import launch_browser
    out=ROOT/'work/production-qa/release/package-gallery';out.mkdir(parents=True,exist_ok=True)
    reports=[]
    class QuietHandler(SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
        def copyfile(self, source, outputfile):
            try:super().copyfile(source, outputfile)
            except (ConnectionResetError,BrokenPipeError):pass  # Browser stops a metadata request once it has enough bytes.
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(QuietHandler,directory=str(DEST)))
    thread=Thread(target=server.serve_forever,daemon=True);thread.start()
    url=f'http://127.0.0.1:{server.server_port}/index.html'
    with sync_playwright() as pw:
        browser=launch_browser(pw)
        for name,width,height in [('desktop',1440,1080),('mobile',390,844)]:
            ctx=browser.new_context(viewport={'width':width,'height':height})
            page=ctx.new_page();errors=[];requested_media=[];page.on('pageerror',lambda error:errors.append(str(error)))
            page.on('request',lambda request:requested_media.append(request.url) if request.url.split('?')[0].endswith('.mp4') else None)
            page.goto(url)
            page.evaluate('''async () => {await Promise.all([...document.querySelectorAll('video')].map(v=>{const image=new Image();image.src=v.poster;return image.decode()}))}''')
            initial=page.evaluate('''() => ({videos:document.querySelectorAll('video').length,paused:[...document.querySelectorAll('video')].every(v=>v.paused),autoplay:[...document.querySelectorAll('video')].some(v=>v.autoplay),preload:[...document.querySelectorAll('video')].map(v=>v.preload),overflow:document.documentElement.scrollWidth>innerWidth,external:[...document.querySelectorAll('[src],[href]')].map(e=>e.getAttribute('src')||e.getAttribute('href')).filter(s=>/^https?:/i.test(s))})''')
            initial['media_requests_before_click']=list(requested_media)
            assert initial['videos']==4 and initial['paused'] and not initial['autoplay'] and not initial['overflow'] and not initial['external'] and not requested_media and set(initial['preload'])=={'none'},initial
            page.screenshot(path=str(out/f'{name}.png'),full_page=True)
            page.locator('.play').nth(0).click();page.wait_for_function('!document.querySelector("video").paused && document.querySelector("video").currentTime > 0')
            first=page.evaluate('''() => {const v=document.querySelector('video');return {muted:v.muted,volume:v.volume,playing:!v.paused,audioTracks:v.webkitAudioDecodedByteCount||null}}''')
            assert first['playing'] and first['muted'] is False and first['volume']==1,first
            page.locator('.play').nth(1).click();page.wait_for_function('document.querySelectorAll("video")[0].paused && !document.querySelectorAll("video")[1].paused')
            second=page.evaluate('''() => [...document.querySelectorAll('video')].map(v=>({paused:v.paused,muted:v.muted,volume:v.volume}))''')
            assert second[0]['paused'] and not second[1]['paused'] and second[1]['muted'] is False and second[1]['volume']==1,second
            remaining=[]
            for index in (2,3):
                page.locator('.play').nth(index).click()
                page.wait_for_function('i=>{const videos=[...document.querySelectorAll("video")];return videos.every((v,j)=>j===i?!v.paused&&v.currentTime>.05:v.paused)}',arg=index)
                state=page.evaluate('i=>{const v=document.querySelectorAll("video")[i];return {index:i,muted:v.muted,volume:v.volume,time:v.currentTime,audioDecodedBytes:v.webkitAudioDecodedByteCount||null}}',index)
                assert state['muted'] is False and state['volume']==1 and state['audioDecodedBytes']>0,state
                remaining.append(state)
            with page.expect_download() as download:
                page.locator('a[download$=".srt"]').first.click()
            assert download.value.suggested_filename.endswith('.srt')
            assert not errors,errors
            reports.append({'viewport':name,'initial':initial,'play_with_sound':first,'switch_video':second,'remaining_videos':remaining,'subtitle_download':download.value.suggested_filename,'errors':errors})
            ctx.close()
        browser.close()
    server.shutdown();server.server_close();thread.join(timeout=2)
    qa=json.loads((DEST/'QA.json').read_text(encoding='utf-8'))
    for item in qa['items']:
        for file in item['files'].values():assert sha(DEST/file['name'])==file['sha256'],file['name']
    write_json(out/'report.json',{'hashes':'pass','gallery':reports})
    print('Gallery QA: desktop/mobile playback, unmuted controls, pause-other, SRT download, no overflow, hashes passed',flush=True)


def refresh_gallery():
    items=json.loads((DEST/'QA.json').read_text(encoding='utf-8'))['items']
    projects={item['slug']:json.loads((ROOT/item['project']).read_text(encoding='utf-8')) for item in items}
    (DEST/'index.html').write_text(gallery(items),encoding='utf-8')
    documents(items,projects)


if __name__=='__main__':
    parser=argparse.ArgumentParser();mode=parser.add_mutually_exclusive_group();mode.add_argument('--qa-only',action='store_true');mode.add_argument('--gallery-only',action='store_true');args=parser.parse_args()
    if args.gallery_only:refresh_gallery()
    elif not args.qa_only:main()
    qa_gallery()
