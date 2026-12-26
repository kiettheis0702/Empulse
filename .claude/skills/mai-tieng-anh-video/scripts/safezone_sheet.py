r"""Contact sheet of frames cut from the real MP4, with the TikTok safe zone drawn on top.

For projects using safe_zone=mai-tiktok, pass --zone assets/overlays/mai-tiktok.json to match vidgen qa.
Red = covered by TikTok UI (outside x 120-960 / y 160-1440, and the right column x > 780 from y 840 down).

Usage:
  .venv\Scripts\python safezone_sheet.py output/<slug>.mp4                      # a frame every 6 s
  .venv\Scripts\python safezone_sheet.py output/<slug>.mp4 --times 7.6,45.2,163.3
  .venv\Scripts\python safezone_sheet.py output/<slug>.mp4 --every 3 --out output/<slug>-review/safezone.jpg
"""
from __future__ import annotations

import argparse
import io
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

ZONE = dict(left=120, right=960, top=160, bottom=1440, col_x=780, col_y=840)  # on 1080x1920


def duration(mp4: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp4)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def frame(mp4: Path, t: float, width: int) -> Image.Image:
    png = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", str(mp4), "-frames:v", "1",
                          "-vf", f"scale={width}:-1", "-f", "image2pipe", "-vcodec", "png", "-"],
                         capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(png)).convert("RGBA")


def overlay(im: Image.Image, t: float, zone=ZONE) -> Image.Image:
    z = {k: v * (im.width / 1080 if k in ("left", "right", "col_x") else im.height / 1920)
         for k, v in zone.items()}
    shade = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(shade)
    red = (229, 40, 40, 95)
    W, H = im.size
    d.rectangle([0, 0, W, z["top"]], fill=red)
    d.rectangle([0, z["bottom"], W, H], fill=red)
    d.rectangle([0, z["top"], z["left"], z["bottom"]], fill=red)
    d.rectangle([z["right"], z["top"], W, z["col_y"]], fill=red)
    d.rectangle([z["col_x"], z["col_y"], W, z["bottom"]], fill=red)
    d.line([(z["left"], z["top"]), (z["right"], z["top"]), (z["right"], z["col_y"]), (z["col_x"], z["col_y"]),
            (z["col_x"], z["bottom"]), (z["left"], z["bottom"]), (z["left"], z["top"])], fill=(255, 216, 77, 255), width=2)
    out = Image.alpha_composite(im, shade)
    lab = ImageDraw.Draw(out)
    m, sec = divmod(t, 60)
    lab.rectangle([0, 0, 92, 22], fill=(0, 0, 0, 200))
    lab.text((6, 4), f"{int(m)}:{sec:05.2f}", fill=(255, 255, 255, 255))
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("mp4", type=Path)
    ap.add_argument("--zone", type=Path, help="JSON bounds in the 1080 × 1920 design space")
    ap.add_argument("--every", type=float, default=6.0, help="seconds between frames (ignored with --times)")
    ap.add_argument("--times", default="", help="comma-separated seconds, e.g. 7.6,45.2")
    ap.add_argument("--width", type=int, default=300)
    ap.add_argument("--cols", type=int, default=6)
    ap.add_argument("--per-sheet", type=int, default=18)
    ap.add_argument("--out", type=Path, default=None, help="default: <mp4 stem>.safezone.jpg next to the MP4")
    a = ap.parse_args()
    zone = json.loads(a.zone.read_text(encoding="utf-8")) if a.zone else ZONE
    dur = duration(a.mp4)
    if a.times:
        times = [float(x) for x in a.times.split(",") if x.strip()]
    else:
        times, t = [], min(1.0, dur / 2)
        while t < dur - 0.2:
            times.append(t); t += a.every
    out = a.out or a.mp4.with_name(a.mp4.stem + ".safezone.jpg")
    out.parent.mkdir(parents=True, exist_ok=True)
    chunks = [times[i:i + a.per_sheet] for i in range(0, len(times), a.per_sheet)]
    written = []
    for n, chunk in enumerate(chunks, 1):
        tiles = [overlay(frame(a.mp4, t, a.width), t, zone) for t in chunk]
        w, h = tiles[0].size
        cols = min(a.cols, len(tiles)); rows = (len(tiles) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * w + (cols - 1) * 6, rows * h + (rows - 1) * 6), (20, 20, 20))
        for i, tile in enumerate(tiles):
            sheet.paste(tile.convert("RGB"), ((i % cols) * (w + 6), (i // cols) * (h + 6)))
        path = out if len(chunks) == 1 else out.with_name(f"{out.stem}-{n}{out.suffix}")
        sheet.save(path, quality=88)
        written.append(path)
    for p in written:
        print(p)


if __name__ == "__main__":
    main()
