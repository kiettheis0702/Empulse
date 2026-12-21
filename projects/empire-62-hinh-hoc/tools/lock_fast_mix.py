"""Export the complete 71-scene timeline at 30 fps.
Use --current-master for the corrected cut. The optional archived MP4 mode is
for the previous visual-only revision.
"""
import argparse
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SLUG = "empire-62-hinh-hoc-giong-1-nhanh"


def audio_hash(movie):
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(movie), "-map", "0:a:0",
        "-c:a", "copy", "-f", "hash", "-hash", "sha256", "-"
    ], text=True).strip()


def export(source=None):
    work = ROOT / "work" / SLUG
    target = ROOT / "output" / (SLUG + ".mp4")
    if source is not None and source.resolve() == target.resolve():
        raise ValueError("Supply the saved input, not the file being exported")
    meta = json.loads((work / "build.json").read_text(encoding="utf8"))
    fps = 30
    if len(meta["scenes"]) != 71 or abs(meta["total"] - 313.367) > .001:
        raise ValueError("Expected the 71 scene fast cut")
    if source is None:
        source = work / "corrected-mix.m4a"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(work / "audio/master.wav"),
                        "-c:a", "aac", "-b:a", "192k", str(source)], check=True)
        track = audio_hash(source)
    else:
        track = audio_hash(source)
        if track != "SHA256=36ac73a369460b02c1d8d7523c5de4dbb7c20261eabd016e89c1ef966787bf3b":
            raise ValueError("Source is not the approved Quốc Huy fast mix")
    # MP4 edit list durations may be rounded to milliseconds. Supply frame counts
    # explicitly, avoiding accumulated rounding in FFmpeg's concat demuxer.
    lines = ["ffconcat version 1.0"]
    expected = 0
    for scene in meta["scenes"]:
        clip = work / "video" / (scene["id"] + ".mp4")
        count = round(scene["duration"] * fps)
        if expected != round(scene["start"] * fps):
            raise ValueError(scene["id"])
        lines.extend(["file '" + clip.name + "'", f"duration {count/fps:.9f}"])
        expected += count
    listing = work / "video" / "motion.ffconcat"
    listing.write_text("\n".join(lines) + "\n", encoding="utf8")
    temp = work / "motion-export.mp4"
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "1", "-i", str(listing),
        "-i", str(source), "-map", "0:v:0", "-map", "1:a:0", "-c", "copy",
        "-movflags", "+faststart", str(temp)
    ], check=True)
    if audio_hash(temp) != track:
        raise ValueError("AAC packets changed")
    audio = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0", "-show_entries",
        "stream=duration,channels,sample_rate", "-of", "json", str(temp)
    ]))["streams"][0]
    if (abs(float(audio["duration"]) - meta["total"]) > .002
            or audio["channels"] != 2 or audio["sample_rate"] != "48000"):
        raise ValueError("Unexpected audio duration or format")
    pts = json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v", "-show_entries",
        "packet=pts_time", "-of", "json", str(temp)
    ]))["packets"]
    times = sorted(float(p["pts_time"]) for p in pts)
    if len(times) != expected or max(abs(i / fps - t) for i, t in enumerate(times)) > .0001:
        raise ValueError("Unexpected frame timestamps")
    temp.replace(target)
    print(f"{target}  {expected} frames, verified AAC, fast start")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, nargs="?")
    parser.add_argument("--current-master", action="store_true")
    args = parser.parse_args()
    if args.current_master == bool(args.source):
        parser.error("Choose --current-master or an archived MP4")
    export(args.source)
