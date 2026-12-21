"""Independently decode final MP4s, extract QA frames, and package the Empire demos."""
from __future__ import annotations

import argparse
import hashlib
import html
import json
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SLUGS = ["empire-remotion-quiz", "empire-remotion-buoyancy", "empire-remotion-mass-weight"]
LABELS = ["01 · Thử tài / giải đáp", "02 · Giải thích hiện tượng", "03 · Phân biệt A/B"]


def command(args: list[str]) -> str:
    result = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode:
        raise RuntimeError(result.stderr[-3000:])
    return result.stdout + result.stderr


def fingerprint(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def review(slug: str) -> dict:
    video = ROOT / "output" / f"{slug}.mp4"
    props = json.loads((ROOT / "work" / slug / "remotion/props.json").read_text(encoding="utf-8"))
    destination = ROOT / "work" / slug / "remotion/review"
    destination.mkdir(parents=True, exist_ok=True)
    info = json.loads(command(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)]))
    visual = next(s for s in info["streams"] if s["codec_type"] == "video")
    sound = next(s for s in info["streams"] if s["codec_type"] == "audio")
    assert (visual["width"], visual["height"]) == (1080, 1920)
    assert visual["r_frame_rate"] == f'{props["fps"]}/1'
    assert abs(float(info["format"]["duration"]) - props["durationInFrames"] / props["fps"]) < .15
    # Decode the full output with an independent consumer, not Remotion.
    decode = command(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(video), "-f", "null", "-"])
    assert not decode.strip(), decode
    level = command(["ffmpeg", "-hide_banner", "-nostats", "-threads", "1", "-i", str(video),
                     "-vn", "-af", "volumedetect", "-f", "null", "-"])
    (destination / "audio-levels.txt").write_text(level, encoding="utf-8")
    command(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-i", str(video), "-vn",
             "-c:a", "libmp3lame", "-b:a", "128k", "-threads", "1", str(destination / "audio.mp3")])
    shots = []
    for scene in props["scenes"]:
        for fraction in (.22, .93):
            seconds = (scene["from"] + scene["durationInFrames"] * fraction) / props["fps"]
            target = destination / f'{scene["id"]}-{round(fraction * 100)}.png'
            command(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-ss", str(seconds), "-i", str(video),
                     "-frames:v", "1", "-threads", "1", str(target)])
            shots.append((scene["id"], fraction, seconds, target))
    for offset in (0, 1):
        selected = shots[offset::2]
        board = Image.new("RGB", (1080, 1332), "#DFE5E8")
        draw = ImageDraw.Draw(board)
        for i, (sid, fraction, seconds, target) in enumerate(selected):
            im = Image.open(target).convert("RGB")
            im.thumbnail((360, 640))
            x, y = (i % 3) * 360, (i // 3) * 666
            board.paste(im, (x, y + 26))
            draw.text((x + 10, y + 6), f"{sid} / {seconds:.2f}s", fill="#152D46")
        board.save(destination / f"contact-{offset + 1}.jpg", quality=94)
    scene_words = sum(len(s["timing"]["words"]) for s in props["scenes"])
    result = {
        "slug": slug, "sha256": fingerprint(video), "duration": float(info["format"]["duration"]),
        "width": visual["width"], "height": visual["height"], "fps": visual["r_frame_rate"],
        "video_codec": visual["codec_name"], "audio_codec": sound["codec_name"],
        "audio_duration": float(sound["duration"]), "words": scene_words,
        "decode_errors": 0, "review_frames": len(shots),
        "levels": [line.strip() for line in level.splitlines() if "mean_volume:" in line or "max_volume:" in line],
    }
    (destination / "review.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False), flush=True)
    return result


def package() -> None:
    dest = ROOT / "output/final/empire-remotion"
    dest.mkdir(parents=True, exist_ok=True)
    cards, manifest = [], []
    for i, slug in enumerate(SLUGS):
        source = ROOT / "work" / slug / "remotion/review"
        review_data = json.loads((source / "review.json").read_text(encoding="utf-8"))
        spec = json.loads((ROOT / "projects" / slug / "project.json").read_text(encoding="utf-8"))
        if review_data["sha256"] != fingerprint(ROOT / "output" / f"{slug}.mp4"):
            raise RuntimeError(f"{slug}: final video changed after review; run review again")
        for suffix in (".mp4", ".srt"):
            shutil.copy2(ROOT / "output" / f"{slug}{suffix}", dest / f"{slug}{suffix}")
        shutil.copy2(source / "question-22.png", dest / f"{slug}.png")
        audio_judge = json.loads((source / "audio-review.json").read_text(encoding="utf-8"))
        if audio_judge["audio_sha256"] != fingerprint(source / "audio.mp3"):
            raise RuntimeError(f"{slug}: audio review does not match the current extracted audio")
        review_data["audio_review"] = audio_judge
        build_data = json.loads((ROOT / "work" / slug / "build.json").read_text(encoding="utf-8"))
        review_data["renderer"] = build_data["renderer"]
        review_data["voice"] = build_data["scenes"][0]["tts"]
        review_data["warnings"] = build_data["warnings"]
        stamp = json.loads((ROOT / "work" / slug / "remotion/silent.cache.json").read_text(encoding="utf-8"))
        review_data["renderer_fingerprint"] = stamp["key"]
        assert fingerprint(ROOT / "work" / slug / "remotion/silent.mp4") == stamp["sha256"]
        shutil.copy2(source / "audio-review.md", dest / f"{slug}-audio-review.md")
        shutil.copy2(ROOT / "projects" / slug / "project.json", dest / f"{slug}-project.json")
        review_data["sources"] = spec["sources"]
        manifest.append(review_data)
        links = " · ".join(
            f'<a href="{html.escape(item["url"], quote=True)}" target="_blank" rel="noreferrer">{html.escape(item["title"])}</a>'
            for item in spec["sources"] if "url" in item)
        cards.append(f"""<article>
          <p class="label">{LABELS[i]}</p><h2>{html.escape(spec["title"].split(" | ")[-1])}</h2>
          <video controls playsinline preload="metadata" poster="{slug}.png" src="{slug}.mp4"></video>
          <p>{review_data["duration"]:.1f} giây · 1080 × 1920 · 30 fps</p>
          <p class="downloads"><a download href="{slug}.mp4">Tải video</a><a download href="{slug}.srt">Phụ đề SRT</a></p>
          <details><summary>Nguồn nội dung</summary><p>{links or "Phép tính phần trăm được trình bày trực tiếp trong video."}</p></details>
        </article>""")
    (dest / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    shutil.copy2(ROOT / "templates/_shared/fonts/BeVietnamPro-Regular.ttf", dest / "font.ttf")
    page = """<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Empire — 3 video Remotion</title>
<style>
@font-face{font-family:Empire;src:url(font.ttf)}*{box-sizing:border-box}
body{margin:0;background:#fffcf6;color:#152d46;font-family:Empire,system-ui,sans-serif}
header,main,footer{max-width:1280px;margin:auto;padding:28px}
header{padding-top:42px}header strong{color:#b65b0c;letter-spacing:4px}h1{font-size:36px;margin:16px 0 8px}
header p{color:#647487;line-height:1.7}main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;padding-top:0}
article{background:white;border:1px solid #e7e4dc;border-radius:22px;padding:20px;min-width:0}
.label{color:#b65b0c;font-size:12px;font-weight:bold;text-transform:uppercase;letter-spacing:1px}
h2{font-size:19px;line-height:1.5;min-height:58px}video{display:block;width:100%;aspect-ratio:9/16;border-radius:12px;background:#f4f1eb}
article>p,details{font-size:12px;line-height:1.8;color:#647487}a{color:#167f86}a:focus-visible,summary:focus-visible{outline:3px solid #faa414;outline-offset:4px}
.downloads{display:flex;gap:20px}footer{font-size:13px;color:#647487;line-height:1.8}
@media(max-width:820px){main{grid-template-columns:1fr;max-width:500px}h2{min-height:0}header,footer{max-width:500px}}
</style><header><strong>EMPIRE TEAM</strong><h1>Mỗi ngày hiểu thêm một chút.</h1>
<p>Ba cách kể một kiến thức ngắn: thử tài, giải thích hiện tượng và phân biệt A/B.<br>
Bấm ▶ để xem có tiếng. Khi mở một video, video còn lại sẽ tạm dừng.</p></header><main>
""" + "".join(cards) + """</main><footer>Giọng Nam Minh · Phụ đề theo mốc từ Edge · Đồ họa React/SVG bằng Remotion.<br>
Các minh họa vật lý không theo tỷ lệ thực. Đây là bộ mẫu để chọn hướng thiết kế và nhịp kể cho kênh Empire.</footer>
<script>document.querySelectorAll('video').forEach(v=>v.addEventListener('play',()=>document.querySelectorAll('video').forEach(o=>{if(o!==v)o.pause()})))</script></html>"""
    (dest / "index.html").write_text(page, encoding="utf-8")
    readme = "# Empire — ba mẫu Remotion\n\nMở `index.html` để xem có tiếng hoặc mở trực tiếp từng MP4.\n\n"
    readme += "| Format | Video | Thời lượng |\n|---|---|---|\n"
    for label, item in zip(LABELS, manifest):
        readme += f'| {label} | [{item["slug"]}.mp4]({item["slug"]}.mp4) | {item["duration"]:.2f}s |\n'
    readme += ("\nMỗi video: 1080×1920, 30 fps, H.264 + AAC; giọng Edge Nam Minh, mốc từ engine. "
               "Kèm SRT, project.json, poster và nhận xét kiểm nghe tự động chỉ từ audio. "
               "Manifest lưu SHA-256, nguồn nội dung, cấu hình thực tế và mã nhận dạng bản render.\n\n"
               "Giới hạn: kiểm nghe bằng model hỗ trợ rà lỗi, không thay thế đánh giá của người nghe. "
               "Minh họa vật lý mang tính giải thích, không theo tỷ lệ thực. "
               "Ba visual viết riêng cho ba kịch bản; chủ đề mới cần đồ họa tương ứng.\n")
    (dest / "README.md").write_text(readme, encoding="utf-8")
    print(dest / "index.html")



if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("slug", choices=SLUGS + ["package"])
    choice = parser.parse_args().slug
    package() if choice == "package" else review(choice)
