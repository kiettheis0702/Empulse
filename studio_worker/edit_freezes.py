"""Detect static frames during proxy encoding and project their source timestamps."""
from pathlib import Path
import re
import subprocess

from media_common.video import ffmpeg_bin

# Even a one-second pause can last four seconds at 0.25x.
DETECT = "scale=160:-2,freezedetect=noise=-50dB:duration=1"
EVENT = re.compile(r"lavfi\.freezedetect\.freeze_(start|end): ([0-9.e+-]+)")


def run(args, duration, progress, offset=0):
    frozen = []
    start = None
    last = -1
    command = [ffmpeg_bin(), "-nostdin", "-hide_banner", "-nostats", "-progress", "pipe:1",
               "-threads", "1", *args]
    with subprocess.Popen(command, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                          encoding="utf8", errors="replace") as proc:
        for line in proc.stdout:
            if event := EVENT.search(line):
                t = float(event[2]) + offset
                if event[1] == "start":
                    start = t
                elif start is not None:
                    frozen.append([start, t])
                    start = None
            elif duration and line.startswith("out_time_us="):
                value = line.partition("=")[2].strip()
                if value.isdecimal():
                    fraction = min(1, int(value) / 1e6 / duration)
                    if fraction > last:
                        progress(fraction)
                        last = fraction
    if proc.returncode:
        raise ValueError("Không tạo được bản xem thử.")
    if start is not None:
        frozen.append([start, offset + duration])
    return frozen


def scan_range(proxy: Path, start, end):
    return run(["-ss", str(start), "-t", str(end - start), "-i", str(proxy), "-an",
                "-vf", DETECT, "-f", "null", "-"], end - start, lambda _: None, start)


def elapsed(segment, source):
    t = source - segment.start
    ramp = {"fast_in_slow": (.45, 2.4, .55), "slow_in_fast": (.5, .6, 2.5)}.get(segment.speed_ramp)
    if not ramp:
        return t / max(.25, min(4, segment.speed or 1))
    fraction, a, b = ramp
    pivot = (segment.end - segment.start) * fraction
    return min(pivot, t) / a + max(0, t - pivot) / b


def windows(project, by_path):
    covered = [(x.timeline_start, x.timeline_start + x.duration) for x in project.brolls + project.callouts]
    covered.extend((x.time, x.time + x.duration) for x in project.vfx_cues)
    if project.hook_behind_text:
        covered.append((0, 2.4))
    covered.sort()
    starts = project.segment_timeline_starts()
    result = []
    for i, seg in enumerate(project.segments):
        begin = starts[i] + project.effective_overlap(i - 1)
        end = starts[i + 1] if i + 1 < len(starts) else project.edited_duration
        for a, b in by_path.get(seg.source or project.source, []):
            left = max(begin, starts[i] + elapsed(seg, max(a, seg.start)))
            right = min(end, starts[i] + elapsed(seg, min(b, seg.end)))
            if right - left < 4:
                continue
            for x, y in covered:
                if x >= right:
                    break
                if x - left >= 4:
                    result.append([round(left, 4), round(x, 4)])
                left = max(left, y)
            if right - left >= 4:
                result.append([round(left, 4), round(right, 4)])
    return result
