"""Independently decode the silent export and build temporal contact sheets."""
import hashlib
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
MP4 = ROOT / "output/final/Empire-23-nguoi-trung-sinh-nhat-vang-20s.mp4"
REVIEW = ROOT / "work/empire-birthday-23-yellow-preview/mp4-review"
TIMES = [0, .4, 1.5, 2.4, 3.8, 4.15, 4.8, 5.7, 6.7, 7.8, 8.8, 9.2,
         9.7, 10.5, 11.8, 12.6, 13.8, 14.25, 14.9, 15.6, 16.6, 17.1, 18.4, 19.966667]


def run(args):
    result = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    assert result.returncode == 0, result.stderr
    return result


def main():
    REVIEW.mkdir(parents=True, exist_ok=True)
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(MP4)]).stdout)
    video = next(s for s in probe["streams"] if s["codec_type"] == "video")
    assert len(probe["streams"]) == 1, "Silent preview should have only one video stream"
    assert (video["width"], video["height"], video["r_frame_rate"], int(video["nb_frames"])) == (1080, 1920, "30/1", 600)
    assert abs(float(probe["format"]["duration"]) - 20) < .01
    decoded = run(["ffmpeg", "-v", "error", "-threads", "1", "-i", str(MP4), "-threads", "1", "-f", "null", "-"])
    assert not decoded.stderr.strip(), decoded.stderr
    frame_hashes = []
    for i, t in enumerate(TIMES):
        frame = REVIEW / f"frame-{i:02d}.png"
        run(["ffmpeg", "-v", "error", "-y", "-threads", "1", "-ss", str(t), "-i", str(MP4),
             "-frames:v", "1", "-threads", "1", str(frame)])
        assert frame.exists(), t
        frame_hashes.append(hashlib.sha256(frame.read_bytes()).hexdigest())
    assert len(set(frame_hashes)) == len(TIMES), "Unexpected repeated frames in motion sample"
    for start in range(0, len(TIMES), 8):
        sheet = Image.new("RGB", (4*270, 2*504), "#eef0f4")
        draw = ImageDraw.Draw(sheet)
        for index in range(start, min(start+8, len(TIMES))):
            j = index-start
            x, y = (j%4)*270, (j//4)*504
            with Image.open(REVIEW / f"frame-{index:02d}.png") as im:
                sheet.paste(im.convert("RGB").resize((270, 480)), (x, y+24))
            draw.text((x+6, y+5), f"{TIMES[index]:.3f}s", fill="black")
        sheet.save(REVIEW / f"sheet-{start//8+1}.jpg", quality=92)
    report = {"file": str(MP4), "sha256": hashlib.sha256(MP4.read_bytes()).hexdigest(),
              "bytes": MP4.stat().st_size, "duration": 20, "width":1080, "height":1920, "fps":30,
              "frames":600, "audio":"intentionally absent: silent preview", "decode_errors":[],
              "temporal_samples":TIMES, "distinct_frames":len(set(frame_hashes))}
    (REVIEW / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
