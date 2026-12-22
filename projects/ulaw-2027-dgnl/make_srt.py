"""Write output/ulaw-2027-dgnl.srt with the same cues as the on-screen subtitles (stage.js UL.resegment).

Run from the repo root after `vidgen build`:  .venv\\Scripts\\python projects/ulaw-2027-dgnl/make_srt.py
Word times come from the composed scenes (work/<slug>/scenes/<id>.html, window.__TIMING), scene starts from build.json.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

SLUG = "ulaw-2027-dgnl"
ROOT = Path(__file__).resolve().parents[2]
MAX = 40
DISPLAY = [(["hai", "không", "hai", "bảy"], "2027"), (["vi-ác"], "V-ACT"), (["hát", "ét", "a"], "HSA"), (["vi-sát"], "V-SAT"),
           (["đại", "học", "quốc", "gia"], "ĐHQG"), (["thành", "phố", "hồ", "chí", "minh"], "TP.HCM")]
WEAK = {"của", "và", "khi", "mà", "là", "để", "bằng", "các", "có", "cho", "với", "thì", "sau", "chỉ", "những", "nhưng"}
KEEP = set(re.findall(r"'([^']+)'", re.search(r"const KEEP = \[(.*?)\];", (ROOT / "projects" / SLUG / "stage.js").read_text(encoding="utf-8"), re.S).group(1)))


def norm(s: str) -> str:
    return re.sub(r'[.,!?:;…"“”()]', "", s.lower())


def display_words(words: list[dict]) -> list[dict]:
    out, i = [], 0
    while i < len(words):
        hit = None
        for seq, disp in DISPLAY:
            if i + len(seq) <= len(words) and all(norm(words[i + j]["text"]) == seq[j] for j in range(len(seq))):
                hit = (len(seq), disp)
                break
        if hit:
            last = words[i + hit[0] - 1]
            punct = (re.search(r"[.,!?:;…]+$", last["text"]) or [""])[0]
            out.append({"text": hit[1] + punct, "t0": words[i]["t0"], "t1": last["t1"]})
            i += hit[0]
        else:
            out.append(dict(words[i]))
            i += 1
    return out


def text_len(ws: list[dict]) -> int:
    return len(" ".join(w["text"] for w in ws))


def split_sentence(ws: list[dict]) -> list[list[dict]]:
    if text_len(ws) <= MAX:
        return [ws]
    n, inf = len(ws), 1e12
    best, prev = [inf] * (n + 1), [-1] * (n + 1)
    best[0] = 0
    for j in range(1, n + 1):
        if j < n and f"{norm(ws[j - 1]['text'])} {norm(ws[j]['text'])}" in KEEP:
            continue
        for i in range(j):
            if best[i] >= inf:
                continue
            part = ws[i:j]
            L = text_len(part)
            c = 1e7 + L * 1000 if L > MAX else (MAX - L) ** 2
            if len(part) <= 2:
                c += 4000
            if j < n and ws[j - 1]["text"].endswith(","):
                c -= 250
            if j < n and norm(ws[j - 1]["text"]) in WEAK:
                c += 1500
            if best[i] + c < best[j]:
                best[j], prev[j] = best[i] + c, i
    parts, j = [], n
    while j > 0:
        i = prev[j]
        parts.insert(0, ws[i:j])
        j = i
    return parts


def cues_for(words: list[dict]) -> list[tuple[float, float, str]]:
    ws = display_words(words)
    sentences, cur = [], []
    for w in ws:
        cur.append(w)
        if re.search(r"[.!?:]$", w["text"]) and len(cur) >= 3:
            sentences.append(cur)
            cur = []
    if cur:
        sentences.append(cur)
    chunks = [p for s in sentences for p in split_sentence(s)]
    out = []
    for k, p in enumerate(chunks):
        t1 = chunks[k + 1][0]["t0"] if k + 1 < len(chunks) else p[-1]["t1"] + 0.35
        out.append((p[0]["t0"], t1, " ".join(w["text"] for w in p)))
    return out


def stamp(t: float) -> str:
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main() -> None:
    build = json.loads((ROOT / "work" / SLUG / "build.json").read_text(encoding="utf-8"))
    lines, n = [], 0
    for sc in build["scenes"]:
        html = (ROOT / "work" / SLUG / "scenes" / f"{sc['id']}.html").read_text(encoding="utf-8")
        timing = json.loads(re.search(r"window.__TIMING\s*=\s*(\{.*?\});", html, re.S).group(1))
        start = float(sc["start"])
        for t0, t1, text in cues_for(timing["words"]):
            n += 1
            lines += [str(n), f"{stamp(start + t0)} --> {stamp(start + t1)}", text, ""]
    out = ROOT / "output" / f"{SLUG}.srt"
    out.write_text("\n".join(lines), encoding="utf-8")
    print(out, n, "cues")


if __name__ == "__main__":
    main()
