r"""English pronunciation probe for a built Mai Tiếng Anh video.

Cuts every <en>...</en> span out of work/<slug>/audio/voice.wav by its word timings and transcribes each cut with the
local whisper-large-v3-turbo in ENGLISH mode. The voice studio's own ASR check runs in Vietnamese mode and lets
mangled English through (e.g. "were" heard as "where", "did" as "zit"), so run this before calling the voice done.

Usage (after `python -m vidgen build projects/<slug>/project.json`):
  .venv\Scripts\python <skill>/scripts/en_probe.py projects/<slug>/project.json
  .venv\Scripts\python <skill>/scripts/en_probe.py projects/<slug>/project.json --only s06-p2,s09-note
Writes output/<slug>.en-probe.md and prints the lines marked CHECK. A CHECK means: listen to it; rewrite the line
as a fuller English sentence or change the wording, rebuild that scene, probe again.
"""
from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
import unicodedata
from pathlib import Path

VOICE_STUDIO_PY = Path(os.environ.get("VOICE_STUDIO_PYTHON", r"D:\AI\VoiceStudio\.venv\Scripts\python.exe"))

WORKER = r"""
import json, sys
from pathlib import Path
sys.path.insert(0, sys.argv[1])
from voice_studio.config import bootstrap_env, release_gpu_memory, resolve_whisper_path
bootstrap_env()
import soundfile as sf
import torch
from transformers import pipeline
files = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
device = "cuda:0" if torch.cuda.is_available() else "cpu"
asr = pipeline("automatic-speech-recognition", model=resolve_whisper_path(),
               dtype=torch.float16 if device.startswith("cuda") else torch.float32, device=device)
out = []
for f in files:
    a, sr = sf.read(f, dtype="float32")
    if a.ndim > 1:
        a = a.mean(axis=1)
    r = asr({"array": a, "sampling_rate": sr}, generate_kwargs={"task": "transcribe", "language": "en"})
    out.append(str(r.get("text", "")).strip())
Path(sys.argv[3]).write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
del asr
release_gpu_memory()
"""



def norm(t: str) -> str:
    t = t.replace("đ", "d").replace("Đ", "D")
    t = "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", t.lower())


def toks(text: str) -> list[str]:
    return [w for w in (norm(x) for x in re.split(r"[\s\-]+", text)) if w]


def scene_words(repo: Path, slug: str, sid: str) -> list[dict]:
    html = (repo / "work" / slug / "scenes" / f"{sid}.html").read_text(encoding="utf-8")
    i = html.index('"words":')
    words, _ = json.JSONDecoder().raw_decode(html[i + 8:])
    return words


NUMBER_WORDS = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
                "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty", "thirty",
                "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundred", "thousand", "oh"}


def _contains(big: list[str], small: list[str]) -> bool:
    return bool(small) and any(big[i:i + len(small)] == small for i in range(len(big) - len(small) + 1))


def verdict(exp: list[str], got: list[str]) -> str:
    """OK when Whisper heard the script's words in order. The cut may catch a neighbouring Vietnamese word, which
    Whisper turns into an extra English word at the edge ("Where did you go?"), and it writes years as digits."""
    if difflib.SequenceMatcher(None, exp, got).ratio() >= 0.9 or _contains(got, exp):
        return "OK"
    exp_n = [w for w in exp if w not in NUMBER_WORDS and not w.isdigit()]
    got_n = [w for w in got if not w.isdigit()]
    if any(w.isdigit() for w in got) and (exp_n == got_n or _contains(got_n, exp_n)):
        return "OK (numbers)"
    return "CHECK"


def find(seq: list[str], pat: list[str], start: int) -> int:
    for i in range(start, len(seq) - len(pat) + 1):
        if seq[i:i + len(pat)] == pat:
            return i
    return -1


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("project", type=Path)
    ap.add_argument("--only", default="", help="comma-separated scene ids")
    ap.add_argument("--out", type=Path, default=None)
    a = ap.parse_args()
    proj_path = a.project.resolve()
    project = json.loads(proj_path.read_text(encoding="utf-8"))
    slug = project["slug"]
    repo = proj_path.parents[2]
    build = json.loads((repo / "work" / slug / "build.json").read_text(encoding="utf-8"))
    starts = {s["id"]: s["start"] for s in build["scenes"]}
    voice = repo / "work" / slug / "audio" / "voice.wav"
    only = {x for x in a.only.split(",") if x}
    if not VOICE_STUDIO_PY.is_file():
        raise SystemExit(f"voice studio python not found: {VOICE_STUDIO_PY} (set VOICE_STUDIO_PYTHON)")

    spans, rows = [], []
    for sc in project["scenes"]:
        if only and sc["id"] not in only:
            continue
        words = scene_words(repo, slug, sc["id"])
        seq = [norm(w["text"]) for w in words]
        pos = 0
        for span in re.findall(r"<en>(.*?)</en>", sc["narration"]):
            pat = [w for w in (norm(x) for x in span.split()) if w]
            i = find(seq, pat, pos)
            if i < 0:
                rows.append((sc["id"], None, span, "", "NOT ALIGNED"))
                continue
            pos = i + len(pat)
            t0 = starts[sc["id"]] + words[i]["t0"] - 0.06
            t1 = starts[sc["id"]] + words[i + len(pat) - 1]["t1"] + 0.12
            spans.append((sc["id"], t0, t1, span))

    with tempfile.TemporaryDirectory() as td:
        files = []
        for k, (_, t0, t1, _) in enumerate(spans):
            f = Path(td) / f"en_{k:03d}.wav"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, t0):.3f}", "-to", f"{t1:.3f}", "-i", str(voice),
                            "-ac", "1", "-ar", "16000", str(f)], check=True)
            files.append(str(f))
        lst, res = Path(td) / "files.json", Path(td) / "heard.json"
        lst.write_text(json.dumps(files), encoding="utf-8")
        p = subprocess.run([str(VOICE_STUDIO_PY), "-c", WORKER, str(repo), str(lst), str(res)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        if p.returncode != 0:
            raise SystemExit(f"whisper worker failed: {p.stderr.strip()[-800:]}")
        heard = json.loads(res.read_text(encoding="utf-8"))

    for (sid, t0, t1, span), h in zip(spans, heard):
        rows.append((sid, t0, span, h, verdict(toks(span), toks(h))))

    def ts(t):
        return "" if t is None else f"{int(t // 60)}:{t % 60:05.2f}"
    rows.sort(key=lambda r: (r[1] is None, r[1] or 0))
    out = a.out or repo / "output" / f"{slug}.en-probe.md"
    lines = [f"# English probe · {slug}", "", "| Scene | At | Script | Heard (Whisper, en) | |", "|---|---|---|---|---|"]
    lines += [f"| {sid} | {ts(t)} | {span} | {h} | {st} |" for sid, t, span, h, st in rows]
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    bad = [r for r in rows if not r[4].startswith("OK")]
    print(f"{len(rows)} English spans, {len(bad)} to check -> {out}")
    for sid, t, span, h, st in bad:
        print(f"  {st:11s} {sid} {ts(t)}  script: {span}  |  heard: {h}")


if __name__ == "__main__":
    main()
