"""Verify and package the controlled old/new buoyancy comparison, serially."""
from __future__ import annotations

import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SLUG = "empire-buoyancy-continuous"
OLD = ROOT / "output/empire-remotion-buoyancy.mp4"
NEW = ROOT / f"output/{SLUG}.mp4"
DEST = ROOT / f"output/final/{SLUG}"
REVIEW = ROOT / f"work/{SLUG}/final-review"


def run(args: list[str]) -> str:
    p = subprocess.run(args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode:
        raise RuntimeError(p.stderr[-4000:])
    return p.stdout.strip()


def sha(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def checked_copy(source: Path, destination: Path) -> None:
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(source, destination)
    if sha(source) != sha(destination):
        raise RuntimeError(f"Copy checksum mismatch: {destination}")


def main() -> None:
    DEST.mkdir(parents=True, exist_ok=True)
    REVIEW.mkdir(parents=True, exist_ok=True)
    props = json.loads((ROOT / f"work/{SLUG}/remotion/props.json").read_text(encoding="utf-8"))
    old_props = json.loads((ROOT / "work/empire-remotion-buoyancy/remotion/props.json").read_text(encoding="utf-8"))
    assert props["durationInFrames"] == old_props["durationInFrames"] == 1469
    assert [(s["narration"], s["from"], s["durationInFrames"], s["timing"]) for s in props["scenes"]] == [
        (s["narration"], s["from"], s["durationInFrames"], s["timing"]) for s in old_props["scenes"]]
    # Control recording must remain the exact file originally delivered.
    assert sha(OLD) == "7035e31d57412ccc96a2bf5c231aa693b792cd0ff811b419eae6bb7d618b94fe"
    metadata = {}
    audio = {}
    for label, video in (("old", OLD), ("new", NEW)):
        info = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)]))
        stream = next(s for s in info["streams"] if s["codec_type"] == "video")
        assert (stream["width"], stream["height"], stream["r_frame_rate"]) == (1080, 1920, "30/1")
        assert int(stream["nb_frames"]) == props["durationInFrames"]
        run(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(video), "-f", "null", "-"])
        audio[label] = run(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(video),
                           "-map", "0:a:0", "-c:a", "pcm_s16le", "-f", "hash", "-hash", "sha256", "-"])
        metadata[label] = {"sha256": sha(video), "duration": float(info["format"]["duration"]),
                           "frames": stream["nb_frames"], "width": stream["width"], "height": stream["height"]}
    assert audio["old"] == audio["new"], "A/B soundtrack changed; investigate before publishing comparison"
    print("Verified: 1469 matching frames in duration; identical decoded audio; full MP4 decode passed", flush=True)

    times = [0, 1.5, 2.7, 4, 7.8, 8.633, 10.5, 12.5, 16, 17.5, 19, 21, 24.5,
             25.1, 27, 29, 30.5, 32, 33, 34.5, 36, 38.5, 40.6, 41, 42.5, 46, 48.7]
    frames = sorted({min(1468, round(t * 30)) for t in times})
    expression = "+".join(f"eq(n,{n})" for n in frames)
    run(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(NEW), "-vf", f"select='{expression}',scale=360:640",
         "-fps_mode", "vfr", "-threads", "1", "-q:v", "2", "-y", str(REVIEW / "frame-%03d.jpg")])
    font = ImageFont.truetype(str(ROOT / "templates/_shared/fonts/BeVietnamPro-Medium.ttf"), 17)
    for page in range((len(frames) + 8) // 9):
        sheet = Image.new("RGB", (1080, 3 * 674), "#E7ECEC")
        draw = ImageDraw.Draw(sheet)
        for j, n in enumerate(frames[page * 9:(page + 1) * 9]):
            index = page * 9 + j
            x, y = j % 3 * 360, j // 3 * 674
            sheet.paste(Image.open(REVIEW / f"frame-{index + 1:03}.jpg"), (x, y + 34))
            draw.text((x + 10, y + 7), f"{n / 30:.2f} s / frame {n}", font=font, fill="#01193D")
        sheet.save(REVIEW / f"contact-{page + 1}.jpg", quality=92)

    checked_copy(NEW, DEST / "Empire-Tau-thep-motion-lien-tuc-v2.mp4")
    checked_copy(OLD, DEST / "Empire-Tau-thep-Remotion-cu.mp4")
    checked_copy(ROOT / f"output/{SLUG}.srt", DEST / "Empire-Tau-thep-motion-lien-tuc-v2.srt")
    checked_copy(ROOT / f"projects/{SLUG}/project.json", DEST / "project.json")
    checked_copy(ROOT / "templates/_shared/fonts/BeVietnamPro-Regular.ttf", DEST / "font.ttf")
    checked_copy(REVIEW / "frame-017.jpg", DEST / "poster.jpg")
    run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", "30.5", "-i", str(OLD),
         "-frames:v", "1", "-vf", "scale=360:640", "-threads", "1", "-y", str(DEST / "old-poster.jpg")])
    historical = ROOT / "output/final/production-v2/release-khoa-hoc-tau-thep.mp4"
    if historical.exists():
        checked_copy(historical, DEST / "Tau-thep-HTML-goc.mp4")
    comparison = DEST / "Empire-Tau-thep-so-sanh-cu-moi.mp4"
    filter_graph = (
        "[0:v]scale=540:960,setsar=1[left];[1:v]scale=540:960,setsar=1[right];"
        "[left][right]hstack=inputs=2,pad=1080:1032:0:72:color=0xfffaf2,"
        "drawtext=fontfile=templates/_shared/fonts/BeVietnamPro-Bold.ttf:"
        "text='CŨ · BỐ CỤC THẺ':x=26:y=22:fontsize=24:fontcolor=0x01193d,"
        "drawtext=fontfile=templates/_shared/fonts/BeVietnamPro-Bold.ttf:"
        "text='MỚI · MOTION LIÊN TỤC':x=566:y=22:fontsize=24:fontcolor=0x167b83[v]"
    )
    run(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(OLD), "-threads", "1", "-i", str(NEW),
         "-filter_complex_threads", "1", "-filter_complex", filter_graph, "-map", "[v]", "-map", "1:a:0",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-threads", "1", "-c:a", "copy",
         "-movflags", "+faststart", "-y", str(comparison)])
    run(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(comparison), "-f", "null", "-"])
    print("Saved side-by-side comparison", flush=True)
    (DEST / "index.html").write_text(PAGE, encoding="utf-8")
    manifest = {"controlled_comparison": True, "identical_decoded_audio": audio["new"], "metadata": metadata,
                "comparison_sha256": sha(comparison), "final_frame_samples": len(frames),
                "source_fingerprint": json.loads((ROOT / f"work/{SLUG}/remotion/silent.cache.json").read_text())["key"]}
    (DEST / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    (REVIEW / "review.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(DEST / "index.html", flush=True)


PAGE = '''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Empire · Tàu thép nổi · So sánh chuyển động</title><style>
@font-face{font-family:Empire;src:url(font.ttf)}*{box-sizing:border-box}body{margin:0;background:#fffaf2;color:#01193d;font-family:Empire,system-ui,sans-serif}
header,main,footer{max-width:1160px;margin:auto;padding:24px}header{padding-top:32px}.brand{color:#a55a11;font-size:13px;letter-spacing:3px}h1{font-size:30px;margin:12px 0}p{line-height:1.7;color:#5c7180}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}.pair>section{min-width:0}h2{font-size:18px;margin:0 0 12px}video{display:block;width:100%;max-height:65vh;aspect-ratio:9/16;background:#eee9de;object-fit:contain;border-radius:8px}
.controls{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin:20px 0}button,a{font:inherit}button{padding:11px 20px;border:1px solid #167b83;border-radius:8px;background:#167b83;color:#fff;cursor:pointer}button.secondary{background:transparent;color:#167b83}input[type=range]{flex:1;min-width:180px;accent-color:#167b83}a{color:#167b83}button:focus-visible,a:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #f9a619;outline-offset:4px}
.links{display:flex;gap:20px;flex-wrap:wrap;font-size:14px}.note{font-size:13px}details{margin-top:30px;border-top:1px solid #d9ded6;padding-top:20px}details video{max-width:420px;margin-top:18px}footer{font-size:13px;color:#5c7180}#status{min-height:24px}
@media(max-width:650px){header,main,footer{padding:16px}.pair{gap:10px}h1{font-size:23px}h2{font-size:13px;line-height:1.6;min-height:42px}.pair video{max-height:none}.controls{gap:10px}button{padding:10px 13px;font-size:13px}.links{gap:12px}}
</style><header><div class="brand">EMPIRE TEAM / KHOA HỌC QUANH TA</div><h1>Thép chìm. Vì sao tàu thép nổi?</h1>
<p>Hai phiên bản cùng kịch bản, giọng đọc, nhạc và thời lượng 48,97 giây. Chỉ âm thanh của bản mới được phát.</p></header>
<main><div class="pair"><section><h2>Cũ · Các khung minh họa riêng</h2><video id="old" muted playsinline preload="metadata" poster="old-poster.jpg" src="Empire-Tau-thep-Remotion-cu.mp4"></video></section>
<section><h2>Mới · Một diễn biến liên tục</h2><video id="new" playsinline preload="metadata" poster="poster.jpg" src="Empire-Tau-thep-motion-lien-tuc-v2.mp4"></video></section></div>
<div class="controls"><button id="play" type="button">Phát cả hai</button><button id="restart" class="secondary" type="button">Từ đầu</button>
<input id="seek" type="range" min="0" max="48.966667" step="0.033333" value="0" aria-label="Tua cả hai video"><output id="time">0:00 / 0:49</output></div>
<p id="status" class="note" aria-live="polite">Bản cũ và bản mới đều dùng Remotion. Bản HTML trước đó có ở phía dưới.</p>
<div class="links"><a href="Empire-Tau-thep-motion-lien-tuc-v2.mp4" download>Tải bản mới 1080 × 1920</a><a href="Empire-Tau-thep-so-sanh-cu-moi.mp4" download>Tải video so sánh cạnh nhau</a><a href="Empire-Tau-thep-motion-lien-tuc-v2.srt" download>Phụ đề SRT</a></div>
<details><summary>Tham khảo thêm: bản HTML gốc trước Remotion</summary><p class="note">Bản lịch sử này có kịch bản, giọng đọc và thời lượng khác; không dùng để đối chiếu đồng bộ từng giây.</p><video controls playsinline preload="none" src="Tau-thep-HTML-goc.mp4"></video></details>
<details><summary>Nguồn kiến thức và phạm vi minh họa</summary><p class="note">Đồ họa giải thích nguyên lý, không phải mô phỏng thủy động lực học theo tỷ lệ. Mục “Nhìn lại” đưa hình về trạng thái tàu nguyên vẹn.</p><p><a href="https://openstax.org/books/college-physics-2e/pages/11-7-archimedes-principle">OpenStax · Nguyên lý Ác-si-mét</a></p></details></main>
<footer>Nhận diện Empire · Be Vietnam Pro · Giọng Nam Minh · Nhạc và xử lý âm thanh giữ từ pipeline Python.</footer>
<script>
const oldVideo=document.getElementById('old'),newVideo=document.getElementById('new'),playButton=document.getElementById('play'),seek=document.getElementById('seek'),time=document.getElementById('time'),status=document.getElementById('status');
const videos=[oldVideo,newVideo];let playing=false,syncing=false;
const pause=()=>{playing=false;videos.forEach(v=>v.pause());playButton.textContent='Phát cả hai';status.textContent='Đã tạm dừng · tua để xem cùng một thời điểm'};
const stamp=t=>{const seconds=Math.floor(t+.001);return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')};
async function start(){try{document.querySelectorAll('details video').forEach(v=>v.pause());oldVideo.currentTime=newVideo.currentTime;await Promise.all(videos.map(v=>v.play()));playing=true;playButton.textContent='Tạm dừng';status.textContent='Đang phát đồng bộ · âm thanh bản mới';}catch(e){pause();status.textContent='Không phát được video. Bạn có thể tải bản MP4 để xem.'}}
playButton.onclick=()=>playing?pause():start();document.getElementById('restart').onclick=()=>{pause();videos.forEach(v=>v.currentTime=0);seek.value=0;time.textContent='0:00 / 0:49'};
seek.oninput=()=>{pause();videos.forEach(v=>v.currentTime=Number(seek.value));time.textContent=stamp(Number(seek.value))+' / 0:49'};
newVideo.ontimeupdate=()=>{seek.value=newVideo.currentTime;time.textContent=stamp(newVideo.currentTime)+' / 0:49';if(playing&&!syncing&&Math.abs(oldVideo.currentTime-newVideo.currentTime)>.09){syncing=true;oldVideo.currentTime=newVideo.currentTime;}};
oldVideo.onseeked=()=>syncing=false;newVideo.onended=pause;videos.forEach(v=>v.onerror=()=>{pause();status.textContent='Thiếu hoặc không đọc được file video. Hãy giữ các MP4 cùng thư mục với trang này.'});
document.querySelector('details video').onplay=()=>pause();
</script></html>'''

if __name__ == "__main__":
    if sys.argv[1:] == ["--page-only"]:
        (DEST / "index.html").write_text(PAGE, encoding="utf-8")
        print(DEST / "index.html")
    else:
        main()
