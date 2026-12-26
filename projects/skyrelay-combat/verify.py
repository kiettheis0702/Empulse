import json
import subprocess
from fractions import Fraction
from pathlib import Path


def check_mp4(path, frames, width, height, fps=24) -> dict:
    try:
        raw = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_streams",
                              "-show_format", "-of", "json", str(path)], capture_output=True,
                             check=True, timeout=120)
        info = json.loads(raw.stdout)
        video, = [s for s in info["streams"] if s["codec_type"] == "video"]
        audio, = [s for s in info["streams"] if s["codec_type"] == "audio"]
        if (raw.stderr or "mp4" not in info["format"]["format_name"].split(",")
                or int(audio["nb_read_frames"]) < 1 or int(video["nb_read_frames"]) != frames
                or (video["width"], video["height"]) != (width, height)
                or Fraction(video["avg_frame_rate"]) != fps
                or abs(float(video["duration"]) - frames / fps) > 1 / fps):
            raise ValueError("Unexpected video/audio streams")
        return dict(frames=frames, width=width, height=height, fps=fps)
    except (OSError, subprocess.SubprocessError, KeyError, ValueError, TypeError, ArithmeticError) as e:
        raise ValueError(f"Invalid MP4 {path}: {e}") from e


def sheets(path):
    for name, select in (("overview", "not(mod(n,6))"), ("contact", "between(n,100,130)")):
        subprocess.run(["ffmpeg", "-v", "error", "-xerror", "-y", "-i", str(path),
                        "-vf", f"select='{select}',scale=320:-2,tile=4x8", "-frames:v", "1",
                        "-q:v", "2", str(Path(path).with_suffix(f".{name}.jpg"))],
                       check=True, timeout=120)
