"""Burn captions onto the dubbed htht-zine video, timed to the FINAL voice (whatever voice was dubbed).

Why: the picture is rendered without captions (zkit sets VG.subtitles = false). Captions timed to a
test read drift when another voice is dubbed in, so they are added here from the dub's own word timings.

Inputs
  --video   dubbed MP4 (picture + voice + music), e.g. output/htht-zine.mp4
  --words   word timings written by `vs.ps1 dub` next to the .srt (<out_srt>.words.json)
            fallback: --srt <dub .srt> (word times interpolated inside each subtitle line)
  --text    projects/htht-zine/subtitle_text.json (display sentences + their windows, from build_novoice.py)
  --out     output MP4 with captions
Run from the repo root:
  .venv\\Scripts\\python projects/htht-zine/burn_subs.py --video output/htht-zine.mp4 --words output/htht-zine.words.json --out output/htht-zine.final.mp4
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONT = ROOT / "templates" / "_shared" / "fonts" / "BeVietnamPro-ExtraBold.ttf"
W, H, FPS = 1080, 1920, 30
# caption look = zkit.css (--vg-sub-*): cream box, ink border, 43 px ExtraBold, bottom edge at 88.5 % of the frame
BG, INK, BORDER, RADIUS, SIZE = (255, 248, 230, 255), (15, 46, 28, 255), 4, 14, 43
PAD_X, PAD_Y, MAX_W, BOTTOM = 26, 13, 940, int(H * (1 - 0.115))
MAX_CHARS, MERGE_CHARS = 38, 44


def norm(s: str) -> str:
    return re.sub(r"[^\wÀ-ỹ]", "", s.lower())


def load_words(args) -> list[dict]:
    if args.words and Path(args.words).is_file():
        return json.loads(Path(args.words).read_text(encoding="utf-8"))
    if not args.srt:
        sys.exit("need --words (preferred) or --srt")
    words = []
    blocks = re.split(r"\n\s*\n", Path(args.srt).read_text(encoding="utf-8").strip())
    for b in blocks:
        lines = b.strip().splitlines()
        if len(lines) < 3:
            continue
        m = re.match(r"(\d+):(\d+):(\d+),(\d+) --> (\d+):(\d+):(\d+),(\d+)", lines[1])
        t0 = int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3]) + int(m[4]) / 1000
        t1 = int(m[5]) * 3600 + int(m[6]) * 60 + int(m[7]) + int(m[8]) / 1000
        toks = " ".join(lines[2:]).split()
        total = sum(len(t) + 1 for t in toks)
        acc = 0
        for t in toks:  # spread the line's time over its words by length
            a = t0 + (t1 - t0) * acc / total
            acc += len(t) + 1
            words.append({"text": t, "t0": round(a, 3), "t1": round(t0 + (t1 - t0) * acc / total, 3)})
    return words


FUNC = {"trong", "của", "và", "với", "là", "thì", "để", "cho", "khi", "nhưng", "còn", "nghĩa", "rồi", "hoặc", "như", "ngay", "lên", "đi", "thường"}


def phrases_for(sentence: str, times: list[tuple[float, float]]) -> list[tuple[str, float, float]]:
    """Split one display sentence into caption phrases at meaning boundaries; returns (text, t0, t1).

    1) cut after punctuation (clauses); 2) a clause longer than MAX_CHARS is cut into balanced parts,
    preferring a cut just before a function word (trong, và, với…); 3) tiny pieces are merged back."""
    toks = sentence.split()
    L = lambda g: len(" ".join(toks[j] for j in g))
    clauses, buf = [], []
    for i, tok in enumerate(toks):
        buf.append(i)
        if re.search(r"[,:;.!?…]$", tok):
            clauses.append(buf); buf = []
    if buf:
        clauses.append(buf)
    parts = []
    for c in clauses:
        if L(c) <= MAX_CHARS or len(c) < 4:
            parts.append(c); continue
        k = -(-L(c) // MAX_CHARS)
        cuts, lo = [], 0
        for n in range(1, k):
            target = L(c) * n / k
            best = None
            for j in range(lo + 2, len(c) - 1):
                cost = abs(L(c[:j]) - target) - (8 if toks[c[j]].lower() in FUNC else 0)
                if best is None or cost < best[0]:
                    best = (cost, j)
            if best:
                cuts.append(best[1]); lo = best[1]
        prev = 0
        for j in cuts + [len(c)]:
            parts.append(c[prev:j]); prev = j
    merged = []
    for g in parts:
        if merged and ((len(g) <= 2 or L(g) <= 12 or len(merged[-1]) <= 2) and L(merged[-1] + g) <= MERGE_CHARS
                       or len(g) == 1 and L(merged[-1] + g) <= 60):
            merged[-1] = merged[-1] + g
        else:
            merged.append(g)
    return [(" ".join(toks[j] for j in g), times[g[0]][0], times[g[-1]][1]) for g in merged]


def build_cues(display: list[dict], words: list[dict]) -> list[tuple[str, float, float]]:
    cues = []
    used = 0
    for k, s in enumerate(display):
        lo = s["start"] - 0.35
        hi = display[k + 1]["start"] - 0.05 if k + 1 < len(display) else 1e9
        sw = [w for w in words[used:] if lo <= w["t0"] < hi]
        if not sw:
            continue
        used = words.index(sw[-1]) + 1
        toks = s["display"].split()
        if len(sw) == len(toks):
            times = [(w["t0"], w["t1"]) for w in sw]
        else:  # spoken form differs (phonetic spelling, numbers): map by position
            n = len(sw)
            times = [(sw[min(n - 1, round(i * (n - 1) / max(1, len(toks) - 1)))]["t0"],
                      sw[min(n - 1, round(i * (n - 1) / max(1, len(toks) - 1)))]["t1"]) for i in range(len(toks))]
        cues.extend(phrases_for(s["display"], times))
    # timing: show just before the first word, hold until the next phrase (or >= 0.9 s), never overlap
    final = []
    for i, (txt, t0, t1) in enumerate(cues):
        start = max(0.0, t0 - 0.06, final[-1][2] + 0.001 if final else 0.0)
        nxt = cues[i + 1][1] - 0.06 if i + 1 < len(cues) else t1 + 0.6
        end = max(t1 + 0.25, start + 0.9)
        if nxt - t1 < 0.7:
            end = nxt
        end = max(start + 0.2, min(end, nxt))
        final.append((txt, round(start, 3), round(end, 3)))
    return final


def wrap(draw, text, font):
    if draw.textlength(text, font=font) <= MAX_W - 2 * PAD_X:
        return [text]
    toks = text.split()
    best = None
    for i in range(1, len(toks)):  # most balanced two-line split
        a, b = " ".join(toks[:i]), " ".join(toks[i:])
        score = max(draw.textlength(a, font=font), draw.textlength(b, font=font))
        if best is None or score < best[0]:
            best = (score, [a, b])
    return best[1]


def render_png(text: str, path: Path, font) -> None:
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    lines = wrap(d, text, font)
    lh = int(SIZE * 1.3)
    tw = max(d.textlength(l, font=font) for l in lines)
    bw, bh = int(tw + 2 * PAD_X), lh * len(lines) + 2 * PAD_Y
    x0, y1 = (W - bw) // 2, BOTTOM
    y0 = y1 - bh
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((x0, y0 + 8, x0 + bw, y1 + 8), RADIUS, fill=(15, 46, 28, 90))
    img = Image.alpha_composite(img, shadow.filter(ImageFilter.GaussianBlur(8)))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((x0, y0, x0 + bw, y1), RADIUS, fill=BG, outline=INK, width=BORDER)
    for i, l in enumerate(lines):
        lw = d.textlength(l, font=font)
        d.text(((W - lw) / 2, y0 + PAD_Y + i * lh + lh / 2), l, font=font, fill=INK, anchor="lm")
    img.save(path)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--words")
    ap.add_argument("--srt")
    ap.add_argument("--text", default=str(ROOT / "projects" / "htht-zine" / "subtitle_text.json"))
    ap.add_argument("--out", required=True)
    ap.add_argument("--srt-out", help="also write the burned captions as .srt")
    args = ap.parse_args()

    display = json.loads(Path(args.text).read_text(encoding="utf-8"))
    words = load_words(args)
    cues = build_cues(display, words)
    font = ImageFont.truetype(str(FONT), SIZE)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", args.video],
                               capture_output=True, text=True).stdout.strip())

    tmp = Path(tempfile.mkdtemp(prefix="burnsubs_"))
    try:
        blank = tmp / "blank.png"
        Image.new("RGBA", (W, H), (0, 0, 0, 0)).save(blank)
        lines, t = [], 0.0
        for i, (txt, a, b) in enumerate(cues):
            png = tmp / f"c{i:03d}.png"
            render_png(txt, png, font)
            if a > t:
                lines += [f"file '{blank.as_posix()}'", f"duration {a - t:.3f}"]
            lines += [f"file '{png.as_posix()}'", f"duration {b - a:.3f}"]
            t = b
        lines += [f"file '{blank.as_posix()}'", f"duration {max(0.1, dur - t):.3f}", f"file '{blank.as_posix()}'"]
        (tmp / "list.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
        cmd = ["ffmpeg", "-y", "-v", "error", "-i", args.video, "-f", "concat", "-safe", "0", "-i", str(tmp / "list.txt"),
               "-filter_complex", f"[1:v]fps={FPS},format=rgba[s];[0:v][s]overlay=0:0:format=auto:eof_action=pass[v]",
               "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
               "-c:a", "copy", "-movflags", "+faststart", args.out]
        subprocess.run(cmd, check=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    if args.srt_out:
        def ts(x):
            return f"{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{int(x % 60):02d},{int(round(x % 1 * 1000)) % 1000:03d}"
        Path(args.srt_out).write_text("".join(f"{i + 1}\n{ts(a)} --> {ts(b)}\n{t}\n\n" for i, (t, a, b) in enumerate(cues)), encoding="utf-8")
    print(f"{len(cues)} captions -> {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
