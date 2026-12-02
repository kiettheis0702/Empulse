"""SFX tracks for both English 9 videos, synced to their Remotion timelines.

Usage: .venv/Scripts/python -I projects/english9-motion/mix_sfx.py quiz|motion
Writes output/english9-<version>-sfx.wav (stem, 48 kHz stereo) and output/english9-<version>-sfx.mp4.
quiz cues mirror remotion/src/english9v2; motion cues mirror remotion/src/english9.
"""
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SR = 48000
PAGE = {1: 6, 2: 32, 3: 54, 4: 81, 5: 107}
CHEAT, END = 131, 141

cues: list[tuple[float, str, float]] = []  # (time s, sfx id, gain multiplier)


def add(t: float, sid: str, g: float = 1.0) -> None:
    cues.append((t, sid, g))


def quiz_cues() -> None:
    """english9v2 (output/english9-quiz.mp4)."""
    # intro
    add(.1, 'pop-hand', .8)
    add(.9, 'soft-hit-heavy')
    add(4.15, 'whoosh-swish-large', .9)
    add(5.95, 'whoosh-swish-large')
    # the same quiz beat on every question page
    for n, s in PAGE.items():
        if n > 1:
            add(s + .05, 'whoosh-swish-large')
        add(s + 1.25, 'pluck-soft', .8)
        for i, sid in enumerate(['card-slide-1', 'card-slide-2', 'card-slide-1']):
            add(s + 2.8 + i * .22, sid, .85)
        for k in range(3):
            add(s + 4.0 + k, 'tick-single', 1.4)
        add(s + 7.2, 'success-studio')
        add(s + 7.55, 'wood-hit-medium', 1.1)
        add(s + 9.15, 'shimmer-aha', .85)
        add(s + 10.0, 'whoosh-fast', .9)
    # explanations
    p = PAGE[1]
    add(p + 10.6, 'card-place'); add(p + 18.0, 'card-place'); add(p + 19.0, 'pluck-soft')
    p = PAGE[2]
    add(p + 10.5, 'pop-organic'); add(p + 14.0, 'card-place')
    for i in range(4):
        add(p + 16.4 + i * .8, 'pop-hand', .8)
    p = PAGE[3]
    for i in range(8):
        add(p + 10.5 + i * 2.0, 'card-slide-2' if i % 2 else 'card-slide-1')
    p = PAGE[4]
    add(p + 10.4, 'card-place')
    for t in (13.6, 17.6, 21.0):
        add(p + t, 'pop-organic', .9)
    add(p + 18.6, 'pluck-soft')
    p = PAGE[5]
    for t in (10.8, 12.0, 13.2, 21.0):
        add(p + t, 'pluck-soft')
    for t in (14.0, 15.5, 17.0):
        add(p + t, 'pop-hand', .8)
    add(p + 19.0, 'card-place')
    # cheat sheet + end
    add(CHEAT + .05, 'whoosh-swish-large')
    add(CHEAT + .45, 'page-turn-crisp')
    add(CHEAT + 8.55, 'camera-shutter', 1.2)
    add(END + .05, 'whoosh-swish-large')
    add(END + .9, 'soft-hit-heavy')
    add(END + 2.4, 'success-studio')


def motion_cues() -> None:
    """english9 v1 (output/english9-motion.mp4). Starts mirror remotion/src/english9/Main.tsx TIMELINE."""
    st = {'hook': 0, 'card1': 6.5, 'wh-formula': 8.7, 'wh-usage': 20.2, 'wh-trap': 29.7, 'card2': 39.7,
          'double-formula': 41.9, 'double-irregular': 55.9, 'card3': 66.9, 'phrasal': 69.1, 'card4': 99.1,
          'cond-formula': 101.3, 'cond-notes': 114.3, 'card5': 128.3, 'modals': 130.5, 'modal-swap': 143.5,
          'recap': 151.5, 'outro': 163.5}

    def at(scene: str, t: float, sid: str, g: float = 1.0) -> None:
        add(st[scene] + t, sid, g)

    at('hook', .05, 'pop-hand', .8); at('hook', .25, 'soft-hit-heavy')
    at('hook', .5, 'pop-organic', .8); at('hook', .75, 'pop-organic', .8); at('hook', 1.0, 'pop-hand', .8)
    for i in range(5):
        at('hook', 2.0 + i * .32, 'pluck-soft', .8)
    for c in ('card1', 'card2', 'card3', 'card4', 'card5'):
        at(c, 0, 'whoosh-swish-large'); at(c, .12, 'soft-hit-heavy', .8); at(c, 2.2, 'whoosh-fast', .8)
    for sc in ('wh-usage', 'wh-trap', 'double-irregular', 'cond-notes', 'modal-swap', 'recap', 'outro'):
        at(sc, 0, 'swipe-organic', .9)
    # 01 wh + to V
    for t in (.3, 1.3, 2.6):
        at('wh-formula', t, 'pop-hand', .8)
    at('wh-formula', 3.1, 'pluck-soft'); at('wh-formula', 4.6, 'card-place')
    at('wh-formula', 5.9, 'pop-organic'); at('wh-formula', 6.4, 'pop-organic')
    at('wh-formula', 7.8, 'pop-hand', .7); at('wh-formula', 9.3, 'shimmer-aha', .85)
    at('wh-usage', .15, 'card-place'); at('wh-usage', 1.0, 'pluck-soft'); at('wh-usage', 1.7, 'pop-hand', .8)
    at('wh-usage', 4.6, 'card-place'); at('wh-usage', 5.2, 'pluck-soft'); at('wh-usage', 6.0, 'snap-studio')
    at('wh-usage', 7.0, 'pop-hand', .7); at('wh-usage', 7.5, 'pop-hand', .7)
    for i in range(9):
        at('wh-trap', .4 + i * .42, 'pluck-soft', .7)
    at('wh-trap', 5.7, 'soft-hit-heavy', .8); at('wh-trap', 6.3, 'error-buzzer-clean', .6)
    at('wh-trap', 7.3, 'wood-hit-medium', 1.2); at('wh-trap', 8.0, 'pop-hand', .7)
    # 02 double comparatives
    for t in (.9, 1.5, 2.1, 3.0, 3.6, 4.2):
        at('double-formula', t, 'pop-hand', .7)
    at('double-formula', 2.6, 'pluck-soft'); at('double-formula', 5.5, 'card-place')
    at('double-formula', 6.2, 'pluck-soft'); at('double-formula', 7.4, 'pluck-soft')
    at('double-formula', 7.0, 'pop-organic', .8)
    at('double-irregular', .1, 'card-place')
    for i, t in enumerate((5.0, 6.2, 7.4, 8.7)):
        at('double-irregular', t, 'card-slide-2' if i % 2 else 'card-slide-1')
    at('double-irregular', 9.8, 'error-buzzer-clean', .5); at('double-irregular', 10.2, 'success-studio')
    # 03 phrasal verbs (item durations mirror scenes2.tsx PHRASALS)
    s = .3
    for d in (3.4, 3.4, 4.4, 3.6, 3.4, 3.8, 4.0, 3.6):
        at('phrasal', s + .1, 'snap-studio'); at('phrasal', s + .6, 'pop-hand', .7)
        at('phrasal', s + d - .35, 'pop-organic', .6)
        s += d
    # 04 conditional
    at('cond-formula', .3, 'swipe-studio'); at('cond-formula', 1.4, 'swipe-studio')
    for k in range(7):
        at('cond-formula', 2.6 + k * .53, 'click-mechanical', .7)
    at('cond-formula', 6.6, 'card-place'); at('cond-formula', 10.3, 'pop-hand', .8)
    at('cond-notes', 1.0, 'shimmer-aha', .8); at('cond-notes', 4.8, 'card-place'); at('cond-notes', 6.1, 'whoosh-fast', .8)
    at('cond-notes', 7.0, 'error-buzzer-clean', .5); at('cond-notes', 9.0, 'card-place')
    at('cond-notes', 10.1, 'pluck-soft'); at('cond-notes', 11.1, 'pluck-soft'); at('cond-notes', 11.9, 'success-studio')
    at('cond-notes', 12.3, 'pop-hand', .7)
    # 05 modals
    for t in (.3, 2.0, 3.7):
        at('modals', t, 'pop-hand', .8)
    for t in (5.4, 8.0, 10.0):
        at('modals', t, 'card-place')
    at('modal-swap', .1, 'card-place'); at('modal-swap', 4.0, 'whip-snap'); at('modal-swap', 5.6, 'pop-hand', .7)
    # recap + outro
    for i in range(5):
        at('recap', .7 + i * 1.5, 'card-slide-2' if i % 2 else 'card-slide-1')
    at('recap', 10.3, 'camera-shutter', 1.2)
    at('outro', .4, 'success-studio'); at('outro', 1.0, 'pop-hand', .8)


def p2_cues() -> None:
    """Part 2, Unit 4–6 (output/english9-p2-motion.mp4). Starts mirror remotion/src/english9p2/Main.tsx."""
    st = {'hook': 0, 'card1': 6.5, 'pc-formula': 8.7, 'pc-usage': 21.7, 'card2': 33.7, 'wish-formula': 35.9,
          'wish-be': 46.9, 'card3': 54.9, 'pp-formula': 57.1, 'pp-usage': 70.1, 'card4': 86.1, 'verb-sort': 88.3,
          'verb-both': 104.3, 'recap': 116.3, 'outro': 129.3}

    def at(scene: str, t: float, sid: str, g: float = 1.0) -> None:
        add(st[scene] + t, sid, g)

    at('hook', .05, 'pop-hand', .8); at('hook', .25, 'soft-hit-heavy')
    at('hook', .5, 'pop-organic', .8); at('hook', .75, 'pop-organic', .8); at('hook', 1.35, 'pop-hand', .8)
    for i in range(4):
        at('hook', 2.0 + i * .35, 'pluck-soft', .8)
    for c in ('card1', 'card2', 'card3', 'card4'):
        at(c, 0, 'whoosh-swish-large'); at(c, .12, 'soft-hit-heavy', .8); at(c, 2.2, 'whoosh-fast', .8)
    for sc in ('pc-usage', 'wish-be', 'pp-usage', 'verb-both', 'recap', 'outro'):
        at(sc, 0, 'swipe-organic', .9)
    for sc in ('pc-formula', 'pp-formula'):  # formula rows + pronoun sort (scenes.tsx Formula / PronounSort)
        for t in (.9, 3.3, 5.0):
            at(sc, t, 'pop-hand', .8)
        at(sc, 7.9, 'card-place')
        for k in range(4):
            at(sc, 8.5 + k * .22, 'pluck-soft', .6)
        for k in range(3):
            at(sc, 10.6 + k * .22, 'pluck-soft', .6)
    at('pc-usage', 3.0, 'riser-short-1s', .8); at('pc-usage', 4.2, 'punch-heavy', .8)
    at('pc-usage', 5.5, 'card-place')
    for i in range(4):
        at('pc-usage', 8.6 + i * .7, 'pop-hand', .7)
    for t in (1.1, 1.6, 2.4, 3.0):
        at('wish-formula', t, 'pop-hand', .7)
    at('wish-formula', 4.0, 'whip-snap'); at('wish-formula', 5.9, 'card-place')
    at('wish-formula', 6.9, 'pluck-soft'); at('wish-formula', 7.3, 'shimmer-aha', .85)
    at('wish-be', 1.0, 'pop-hand', .8)
    for i in range(7):
        at('wish-be', 1.3 + i * .12 + .55, 'pluck-soft', .45)
    at('wish-be', 2.4, 'pop-organic'); at('wish-be', 3.1, 'error-buzzer-clean', .5)
    at('wish-be', 3.4, 'wood-hit-medium', 1.2); at('wish-be', 4.8, 'card-place')
    for i, t in enumerate((.4, 2.2, 4.2)):
        at('pp-usage', t, 'card-slide-2' if i % 2 else 'card-slide-1')
    at('pp-usage', 6.8, 'swipe-studio'); at('pp-usage', 7.7, 'pop-hand', .8); at('pp-usage', 9.6, 'pop-hand', .8)
    at('pp-usage', 11.2, 'card-place'); at('pp-usage', 13.4, 'pop-organic', .8); at('pp-usage', 13.8, 'success-studio')
    at('verb-sort', .3, 'card-place')
    for i in range(8):
        at('verb-sort', 1.2 + i * .3, 'pop-rubber', .55)
    for i in range(7):
        at('verb-sort', 8.7 + i * .32, 'pop-rubber', .55)
    for i in range(6):
        at('verb-both', 2.3 + i * .45, 'pop-hand', .7)
    at('verb-both', 5.5, 'card-place'); at('verb-both', 6.6, 'pluck-soft'); at('verb-both', 8.6, 'pluck-soft')
    at('verb-both', 7.2, 'pop-organic', .8); at('verb-both', 9.2, 'pop-organic', .8)
    for i in range(4):
        at('recap', .7 + i * 1.8, 'card-slide-2' if i % 2 else 'card-slide-1')
    at('recap', 11.0, 'camera-shutter', 1.2)
    at('outro', .4, 'success-studio'); at('outro', 1.0, 'pop-hand', .8)


VERSIONS = {'quiz': (quiz_cues, 147.0), 'motion': (motion_cues, 169.0), 'p2-motion': (p2_cues, 137.3)}


def read_wav(path: Path) -> np.ndarray:
    with wave.open(str(path)) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2, path
        data = np.frombuffer(w.readframes(w.getnframes()), dtype='<i2').astype(np.float32) / 32768
        return data.reshape(-1, w.getnchannels()) if w.getnchannels() > 1 else np.repeat(data[:, None], 2, 1)


def main(version: str) -> None:
    build, total = VERSIONS[version]
    build()
    manifest = {s['id']: s for s in json.loads((ROOT / 'assets/sfx/manifest.json').read_text(encoding='utf-8'))['sounds']}
    mix = np.zeros((int(total * SR), 2), np.float32)
    for t, sid, g in cues:
        meta = manifest[sid]
        clip = read_wav(ROOT / meta['path']) * meta['default_gain'] * g
        a = int(t * SR)
        b = min(len(mix), a + len(clip))
        mix[a:b] += clip[:b - a]
    peak = float(np.abs(mix).max())
    if peak > .89:  # keep headroom (~ -1 dBFS) without changing relative balance
        mix *= .89 / peak
    raw = ROOT / f'work/english9-motion/{version}-sfx-raw.wav'
    raw.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(raw), 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    # Default gains are meant to sit under a voice. Alone they measure ~-28 LUFS and are barely
    # audible on phone speakers, so lift the stem to TARGET_LUFS and catch transients with a limiter.
    lufs = integrated_lufs(raw)
    gain_db = TARGET_LUFS - lufs
    out = ROOT / f'output/english9-{version}-sfx.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(raw), '-af',
                    f'volume={gain_db:.2f}dB,alimiter=limit=0.84:attack=2:release=60:level=false',
                    '-ar', str(SR), '-c:a', 'pcm_s16le', str(out)], check=True)
    video = ROOT / f'output/english9-{version}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-i', str(out), '-map', '0:v', '-map', '1:a',
                    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', str(ROOT / f'output/english9-{version}-sfx.mp4')], check=True)
    print(f'{len(cues)} cues, raw {lufs:.1f} LUFS, +{gain_db:.1f} dB -> {integrated_lufs(out):.1f} LUFS: {out}')


TARGET_LUFS = -18.0


def integrated_lufs(path: Path) -> float:
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    summary = r.stderr[r.stderr.rindex('Summary'):]
    return float(summary.split('I:')[1].split('LUFS')[0])


if __name__ == '__main__':
    import sys
    main(sys.argv[1] if len(sys.argv) > 1 else 'quiz')
