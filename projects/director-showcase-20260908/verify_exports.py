"""Check deliverable dimensions, decoding, subtitles, and audio levels."""
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BATCH = Path(__file__).resolve().parent
manifest = json.loads((BATCH / "manifest.json").read_text(encoding="utf-8"))

def verify(p):
    slug = p["slug"]
    video = ROOT / "output" / (slug + ".mp4")
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(video)], capture_output=True, check=True, text=True)
    data = json.loads(probe.stdout)
    v = next(s for s in data["streams"] if s["codec_type"] == "video")
    a = next(s for s in data["streams"] if s["codec_type"] == "audio")
    assert (v["width"], v["height"], v["r_frame_rate"]) == (1080, 1920, "30/1")
    assert a["sample_rate"] == "48000" and a["channels"] == 2
    decoded = subprocess.run(["ffmpeg", "-hide_banner", "-v", "error", "-i", str(video), "-f", "null", "-"], capture_output=True, text=True)
    assert decoded.returncode == 0 and not decoded.stderr.strip(), decoded.stderr
    levels = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(video), "-vn", "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True, check=True)
    mean = float(re.search(r"mean_volume: ([\d.-]+) dB", levels.stderr)[1])
    peak = float(re.search(r"max_volume: ([\d.-]+) dB", levels.stderr)[1])
    assert -40 < mean < -5 and peak <= 0
    srt = (ROOT / "output" / (slug + ".srt")).read_text(encoding="utf-8")
    cues = re.findall(r"(\d\d):(\d\d):(\d\d),(\d\d\d) --> (\d\d):(\d\d):(\d\d),(\d\d\d)", srt)
    end = -1
    for cue in cues:
        values = list(map(int, cue))
        start, stop = [(values[i] * 3600 + values[i+1] * 60 + values[i+2] + values[i+3] / 1000) for i in (0, 4)]
        assert start >= end - .002 and stop > start
        end = stop
    assert cues and end <= float(data["format"]["duration"]) + .05
    report = json.loads((ROOT / "work" / slug / "build.json").read_text(encoding="utf-8"))
    assert not report["preview"] and not report["warnings"]
    return {"slug":slug, "duration":float(data["format"]["duration"]), "megabytes":round(video.stat().st_size / 1024**2, 2), "video":"1080x1920, 30 fps, H.264", "audio":"AAC, stereo, 48 kHz", "mean_db":mean, "peak_db":peak, "subtitle_cues":len(cues), "decode":"pass", "warnings":report["warnings"]}

with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(verify, manifest))
(BATCH / "verification.json").write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
print(json.dumps(results, ensure_ascii=False, indent=2))
