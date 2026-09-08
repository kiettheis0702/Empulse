"""SRT export from the scene timeline."""
from __future__ import annotations

from .timing import SceneTiming


def _stamp(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def to_srt(timeline: list[SceneTiming]) -> str:
    lines: list[str] = []
    n = 1
    for scene in timeline:
        for cue in scene.cues:
            lines.append(str(n))
            lines.append(f"{_stamp(scene.start + cue.t0)} --> {_stamp(scene.start + cue.t1)}")
            lines.append(cue.text)
            lines.append("")
            n += 1
    return "\n".join(lines)
