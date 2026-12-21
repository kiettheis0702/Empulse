"""Keep the approved mai-motion voice and swap in only the six re-voiced cues (cuối kỳ / tu vớp / U nít).

Why: `vs.ps1 dub` found no chunk_cache for this job and re-voiced all 39 chunks, which brought new
pronunciation slips in cues the user had already approved (might→Mike, should→shoot, an extra "sự tục").
Both mixes share the same cue windows and SFX bed (correlation 1.00 in the gaps), so we cut in voice-free gaps.

Usage: .venv/Scripts/python -I -X utf8 projects/english9-motion/splice_cuoiky.py
Inputs:  work/english9-motion/mai-motion.before-cuoiky.{mp4,srt}  (approved voice, old visuals)
         output/mai-motion.{mp4,srt}                              (full re-dub on the new visuals)
Outputs: output/mai-motion.{mp4,srt} (new visuals + spliced audio); the full re-dub is kept in work/.
"""
import re
import shutil
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
W = ROOT / 'work/english9-motion'
SR = 48000
FADE = int(.03 * SR)
# (from, to) seconds taken from the NEW dub; each edge sits in a gap between cue windows of mai_motion_cues.json
NEW_RANGES = [(0.0, 13.55), (35.30, 39.65), (151.57, 159.475), (163.45, 169.1)]


def load(p: Path) -> np.ndarray:
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()


def srt_read(p: Path) -> list[list]:
    out = []
    for b in p.read_text(encoding='utf-8').strip().split('\n\n'):
        lines = b.split('\n')
        g = list(map(int, re.match(r'(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)', lines[1]).groups()))
        out.append([g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000, g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000, '\n'.join(lines[2:])])
    return out


def ts(t: float) -> str:
    ms = round(t * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def main() -> None:
    full_mp4, full_srt = W / 'mai-motion.fulldub-cuoiky.mp4', W / 'mai-motion.fulldub-cuoiky.srt'
    if not full_mp4.exists():
        shutil.copy(ROOT / 'output/mai-motion.mp4', full_mp4)
        shutil.copy(ROOT / 'output/mai-motion.srt', full_srt)
    old, new = load(W / 'mai-motion.before-cuoiky.mp4'), load(full_mp4)
    n = min(len(old), len(new))
    mask = np.zeros(n, np.float32)  # 1 = take NEW
    for a, b in NEW_RANGES:
        mask[int(a * SR):min(n, int(b * SR))] = 1
    kernel = np.ones(FADE, np.float32) / FADE  # 30 ms linear crossfade at every edge
    mask = np.convolve(mask, kernel, mode='same')
    mix = old[:n] * (1 - mask[:, None]) + new[:n] * mask[:, None]
    wav = W / 'mai-motion.spliced.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s24le', str(wav)],
                   input=mix.astype(np.float32).tobytes(), check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(ROOT / 'output/english9-motion.mp4'), '-i', str(wav),
                    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest',
                    str(ROOT / 'output/mai-motion.mp4')], check=True)
    # subtitles: new lines inside NEW_RANGES, approved lines elsewhere; clip overlaps at the seams
    inside = lambda t: any(a <= t < b for a, b in NEW_RANGES)
    subs = [s for s in srt_read(full_srt) if inside(s[0])] + [s for s in srt_read(W / 'mai-motion.before-cuoiky.srt') if not inside(s[0])]
    subs.sort(key=lambda s: s[0])
    for a, b in zip(subs, subs[1:]):
        a[1] = min(a[1], b[0])
    (ROOT / 'output/mai-motion.srt').write_text(
        '\n\n'.join(f'{i}\n{ts(s[0])} --> {ts(s[1])}\n{s[2]}' for i, s in enumerate(subs, 1)) + '\n', encoding='utf-8')
    print(f'spliced {len(NEW_RANGES)} ranges, {len(subs)} subtitle lines -> output/mai-motion.mp4')


if __name__ == '__main__':
    main()
