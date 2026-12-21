"""Check an exported MP4 the way a viewer gets it: full decode, stream info, loudness, timestamped frame sheet.

  .venv\\Scripts\\python tools/mp4_sheet.py output/<slug>.mp4 [--every 2.5] [--cols 6]

Writes <mp4 stem>-review/ next to the file: sheet-*.jpg (timestamped frames), cover.jpg (frame 0), mp4.json.
Exit code 1 when the decode reports errors or a stream is missing.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")


def run(args: list[str]) -> subprocess.CompletedProcess:
    return subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("mp4")
    ap.add_argument("--every", type=float, default=2.5)
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--width", type=int, default=300)
    a = ap.parse_args()
    mp4 = Path(a.mp4).resolve()
    out = mp4.with_name(mp4.stem + "-review")
    out.mkdir(exist_ok=True)
    probe = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(mp4)]).stdout)
    v = next((s for s in probe["streams"] if s["codec_type"] == "video"), None)
    au = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)
    dur = float(probe["format"]["duration"])
    dec = run(["ffmpeg", "-v", "error", "-i", str(mp4), "-f", "null", "-"])
    vol = run(["ffmpeg", "-hide_banner", "-i", str(mp4), "-af", "volumedetect", "-vn", "-f", "null", "-"]).stderr
    mean = re.search(r"mean_volume: ([-\d.]+)", vol)
    peak = re.search(r"max_volume: ([-\d.]+)", vol)
    report = {"file": str(mp4), "bytes": mp4.stat().st_size, "duration": round(dur, 3),
              "video": v and {"codec": v["codec_name"], "w": v["width"], "h": v["height"], "fps": v.get("r_frame_rate")},
              "audio": au and {"codec": au["codec_name"], "rate": au.get("sample_rate"), "channels": au.get("channels")},
              "decode_errors": dec.stderr.strip()[:2000], "mean_db": mean and float(mean[1]), "peak_db": peak and float(peak[1])}
    # frames: exact timestamps via -ss before -i (keyframe-accurate decode), plus frame 0 as the TikTok cover
    from PIL import Image, ImageDraw
    times = [0.0]
    t = a.every
    while t < dur - 0.2:
        times.append(round(t, 2)); t += a.every
    times.append(round(dur - 0.15, 2))
    frames = []
    for i, ts in enumerate(times):
        p = out / f"f{i:03d}.jpg"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ts}", "-i", str(mp4), "-frames:v", "1", "-q:v", "3", str(p)])
        if p.exists():
            frames.append((ts, p))
    if frames:
        Image.open(frames[0][1]).save(out / "cover.jpg", quality=92)
    w = a.width
    h = int(w * (v["height"] / v["width"])) if v else int(w * 16 / 9)
    per = a.cols * 3
    for k in range(0, len(frames), per):
        chunk = frames[k:k + per]
        rows = (len(chunk) + a.cols - 1) // a.cols
        sheet = Image.new("RGB", (w * a.cols, (h + 24) * rows), "white")
        d = ImageDraw.Draw(sheet)
        for i, (ts, p) in enumerate(chunk):
            x, y = (i % a.cols) * w, (i // a.cols) * (h + 24)
            sheet.paste(Image.open(p).convert("RGB").resize((w, h)), (x, y + 24))
            d.text((x + 5, y + 5), f"{ts:.2f}s", fill="black")
        sheet.save(out / f"sheet-{k // per + 1}.jpg", quality=85)
    for _, p in frames:
        p.unlink()
    (out / "mp4.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps({k: report[k] for k in ("duration", "bytes", "video", "audio", "mean_db", "peak_db")}, ensure_ascii=False))
    ok = v is not None and au is not None and not report["decode_errors"]
    print("decode:", "OK" if ok else "PROBLEM " + report["decode_errors"][:300], "→", out)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
