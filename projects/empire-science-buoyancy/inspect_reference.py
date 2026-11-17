"""Inspect temporal frames of the buoyancy MP4, not just its template."""
from pathlib import Path
import json
import subprocess
import sys
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "output/empire-science-buoyancy-review"
OUT.mkdir(parents=True, exist_ok=True)
final = "--final" in sys.argv
build_path = "work/empire-science-buoyancy/build.json" if final else "work/release-khoa-hoc-tau-thep/build.json"
build = json.loads((ROOT/build_path).read_text(encoding="utf-8"))
source = ROOT/("output/empire-science-buoyancy.mp4" if final else "output/final/production-v2/release-khoa-hoc-tau-thep.mp4")
prefix = "final" if final else "reference"
for group, scenes in enumerate([build["scenes"][:3], build["scenes"][3:]]):
    sheet = Image.new("RGB", (1200, 1692), "#eeeeee")
    draw = ImageDraw.Draw(sheet)
    for row, scene in enumerate(scenes):
        for col, local in enumerate([0.4, 1.6, 3.8, scene["duration"]-0.6]):
            frame = OUT/f"{prefix}-{scene['id']}-{col}.jpg"
            subprocess.run(["ffmpeg","-v","error","-y","-threads","1","-ss",str(scene["start"]+local),
                            "-i",str(source),"-frames:v","1","-vf","scale=294:522",
                            "-threads","1",str(frame)],check=True)
            x,y = col*300+3, row*564+28
            sheet.paste(Image.open(frame),(x,y))
            draw.text((x,y-22),f"{scene['id']} @ {local:.1f}s",fill="#01193d")
    sheet.save(OUT/f"{prefix}-motion-{group+1}.jpg",quality=92)
print(f"{prefix} filmstrips extracted from actual MP4.")
