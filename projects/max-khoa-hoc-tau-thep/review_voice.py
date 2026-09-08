"""Validate the new voice export and generate its A/B player page."""
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "output"
OLD = "max-khoa-hoc-tau-thep"
NEW = OLD + "-voice-moi"

def probe(slug):
    result = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(OUT / (slug + ".mp4"))], capture_output=True, text=True, check=True)
    return json.loads(result.stdout)

new = probe(NEW)
video = next(s for s in new["streams"] if s["codec_type"] == "video")
sound = next(s for s in new["streams"] if s["codec_type"] == "audio")
assert (video["width"], video["height"], video["r_frame_rate"]) == (1080, 1920, "30/1")
assert sound["sample_rate"] == "48000" and sound["channels"] == 2
decode = subprocess.run(["ffmpeg", "-v", "error", "-i", str(OUT / (NEW + ".mp4")), "-f", "null", "-"], capture_output=True, text=True)
assert decode.returncode == 0 and not decode.stderr.strip(), decode.stderr
levels = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(OUT / (NEW + ".mp4")), "-vn", "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True, check=True)
peak = float(re.search(r"max_volume: ([\d.-]+) dB", levels.stderr)[1])
mean = float(re.search(r"mean_volume: ([\d.-]+) dB", levels.stderr)[1])
assert -40 < mean < -5 and -20 < peak <= 0
build = json.loads((ROOT / "work" / NEW / "build.json").read_text(encoding="utf-8"))
assert not build["preview"] and not build["warnings"]
subtitle = (OUT / (NEW + ".srt")).read_text(encoding="utf-8")
cues = re.findall(r"(\d\d):(\d\d):(\d\d),(\d\d\d) --> (\d\d):(\d\d):(\d\d),(\d\d\d)", subtitle)
last = -1
for cue in cues:
    x = list(map(int, cue))
    start, end = [x[i]*3600+x[i+1]*60+x[i+2]+x[i+3]/1000 for i in (0,4)]
    assert start >= last-.002 and end > start
    last = end
assert last <= float(new["format"]["duration"]) + .05
report = {"provider":"gemini", "voice":"Aoede", "model":"gemini-3.1-flash-tts-preview", "duration":float(new["format"]["duration"]), "size_mb":round(int(new["format"]["size"])/1024**2,2), "format":"1080x1920, 30 fps, H.264 + AAC stereo 48 kHz", "mean_db":mean, "peak_db":peak, "subtitle_cues":len(cues), "decode":"pass", "build_warnings":build["warnings"], "old_file_preserved":True, "audio_review":"voice-review/audio-check.txt"}
(HERE / "voice-moi-verification.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
cards = []
for slug, label, desc, color in [(OLD,"Bản cũ · Edge NamMinh","Giọng nam · nghỉ 0,42 giây", "#bfd3d2"),(NEW,"Bản mới · Gemini Aoede","Giọng nữ · nghỉ 0,7 giây", "#7be0c5")]:
    seconds = float(probe(slug)["format"]["duration"])
    cards.append(f'<article style="--accent:{color}"><h2>{label}</h2><p>{desc} · {seconds:.1f} giây</p><video controls playsinline preload="metadata" aria-label="{label}" src="{slug}.mp4"></video><p><a href="{slug}.mp4" download>Tải video MP4</a> · <a href="{slug}.srt" download>Phụ đề SRT</a></p></article>')
page = '''<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>So sánh giọng mới — Tàu thép</title><style>
@font-face{font-family:Be;src:url('../templates/_shared/fonts/BeVietnamPro-Regular.ttf')}*{box-sizing:border-box}body{background:#0e171e;color:#f4f8f8;font-family:Be,system-ui,sans-serif;margin:0}main{max-width:1050px;margin:auto;padding:28px}h1{font-size:28px;margin:8px 0 12px}p{font-size:13px;line-height:1.7;color:#b6c9d0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:22px}article{border:1px solid #30464d;border-top:3px solid var(--accent);background:#172731;border-radius:12px;padding:18px}h2{font-size:18px;color:var(--accent)}video{display:block;width:100%;max-height:65vh;aspect-ratio:9/16;background:#000}a{color:#7be0c5}audio{width:100%;max-width:520px}footer{margin-top:24px;padding-top:10px;border-top:1px solid #30464d}@media(max-width:650px){main{padding:18px}.grid{grid-template-columns:1fr}h1{font-size:24px}}
</style></head><body><main><h1>Vì sao tàu thép vẫn nổi?</h1><p>So sánh cùng một kịch bản với hai giọng đọc. Khi phát bản khác, bản đang phát sẽ tự dừng.</p><div class="grid">''' + "".join(cards) + f'''</div><footer><h2>Nghe riêng giọng Aoede</h2><p>Chỉ có lời đọc, thuận tiện để so sánh chất giọng.</p><audio controls preload="metadata" aria-label="Giọng Aoede riêng" src="{NEW}.mp3"></audio><p><a href="{NEW}.mp3" download>Tải giọng đọc MP3</a> · <a href="../projects/max-khoa-hoc-tau-thep/VOICE-UPDATE.md">Thông tin bản cập nhật</a></p></footer></main><script>document.querySelectorAll('video,audio').forEach(el=>el.addEventListener('play',()=>document.querySelectorAll('video,audio').forEach(other=>{{if(other!==el)other.pause()}})));</script></body></html>'''
(OUT / "voice-compare-tau-thep.html").write_text(page, encoding="utf-8")
print(json.dumps(report, ensure_ascii=False, indent=2))
print(OUT / "voice-compare-tau-thep.html")
