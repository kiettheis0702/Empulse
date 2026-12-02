"""Render htht-zine WITHOUT the voice track and export dubbing cues for ViVoice Studio.

Scene timing comes from the cached chị Mai voice (same narration as projects/htht-3-phut), so the
picture is cut to a real read. The MP4 carries music + SFX only; the voice is added later with
`.\\voice_studio\\vs.ps1 dub projects/htht-zine/htht_zine_cues.json` (time-locked per sentence).

Run from the repo root:  .venv\\Scripts\\python projects/htht-zine/build_novoice.py
Outputs:
  output/htht-zine.novoice.mp4      picture + music + SFX (no voice)
  output/htht-zine.bed.wav          music + SFX bed for the dub mixer (`sfx_wav`)
  projects/htht-zine/htht_zine_cues.json   cues [{id, start, end, text}] + dub settings
  projects/htht-zine/VOICE-SCRIPT.md        the same script as a readable table
  projects/htht-zine/subtitle_text.json     caption text per sentence, for burn_subs.py (captions are NOT in the picture)
"""
from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from vidgen import audio  # noqa: E402
from vidgen.build import build  # noqa: E402
from vidgen.voice_markup import strip_voice_markup  # noqa: E402

PROJECT = ROOT / "projects" / "htht-zine" / "project.json"
SLUG = "htht-zine"
WORK = ROOT / "work" / SLUG
OUT = ROOT / "output"

_orig_voice_track = audio.build_voice_track
TOTAL_HINT = [168.4]


def _silent_voice_track(timeline, voice_files, total, out_wav, master=True):
    """Same length as the real voice track, but silent: music is not ducked and no voice is mixed in."""
    return _orig_voice_track(timeline, {}, total, out_wav, master=False)


SENT_SPLIT = re.compile(r"(?<=[.!?])\s+|(?<=[.!?]</en>)\s+")


def _timing_of(scene_id: str) -> dict:
    html = (WORK / "scenes" / f"{scene_id}.html").read_text(encoding="utf-8")
    m = re.search(r"window\.__TIMING=(\{.*?\});", html, re.S)
    if not m:
        raise SystemExit(f"no __TIMING in scene {scene_id}")
    return json.loads(m.group(1))


def export_cues() -> list[dict]:
    project = json.loads(PROJECT.read_text(encoding="utf-8"))
    build_info = json.loads((WORK / "build.json").read_text(encoding="utf-8"))
    starts = {s["id"]: float(s["start"]) for s in build_info["scenes"]}
    cues: list[dict] = []
    for sc in project["scenes"]:
        timing = _timing_of(sc["id"])
        words = timing.get("words") or []
        base = starts[sc["id"]]
        sentences = [s.strip() for s in SENT_SPLIT.split(sc["narration"].strip()) if s.strip()]
        k = 0
        for j, sent in enumerate(sentences):
            n = len(strip_voice_markup(sent).split())
            seg = words[k:k + n]
            k += n
            if not seg:
                continue
            cues.append({
                "id": f"{len(cues) + 1:02d}_{sc['id']}_{j + 1}",
                "start": round(base + float(seg[0]["t0"]) - 0.05, 2),
                "end": round(base + float(seg[-1]["t1"]) + 0.12, 2),
                "text": sent,
            })
        if k != len(words):
            print(f"  ! {sc['id']}: {len(words)} timed words vs {k} script words — check this scene's cues", file=sys.stderr)
    # merge very short windows into the next sentence of the same scene, then keep a small gap between cues
    merged: list[dict] = []
    for c in cues:
        scene = c["id"].split("_")[1]
        if merged and merged[-1]["end"] - merged[-1]["start"] < 1.4 and merged[-1]["id"].split("_")[1] == scene:
            prev = merged[-1]
            prev["end"], prev["text"] = c["end"], prev["text"] + " " + c["text"]
            continue
        merged.append(dict(c))
    for i, c in enumerate(merged):
        c["id"] = f"{i + 1:02d}_{c['id'].split('_', 1)[1]}"
        # use the pause after each sentence too: the window runs up to just before the next sentence
        nxt = merged[i + 1]["start"] - 0.08 if i + 1 < len(merged) else TOTAL_HINT[0] - 0.25
        c["end"] = round(nxt if i + 1 < len(merged) else max(c["end"], min(nxt, c["end"] + 0.6)), 2)
    return merged


def main() -> int:
    OUT.mkdir(exist_ok=True)
    novoice = OUT / f"{SLUG}.novoice.mp4"
    bed = OUT / f"{SLUG}.bed.wav"
    if "--cues-only" in sys.argv:
        total = float(json.loads((WORK / "build.json").read_text(encoding="utf-8"))["total"])
    else:
        audio.build_voice_track = _silent_voice_track
        try:
            result = build(PROJECT)
        finally:
            audio.build_voice_track = _orig_voice_track
        shutil.move(str(result.mp4), novoice)
        shutil.copyfile(WORK / "audio" / "master.wav", bed)
        total = result.duration
    TOTAL_HINT[0] = total

    cues = export_cues()
    here = PROJECT.parent
    spec = {
        "video": "../../output/htht-zine.novoice.mp4",
        "sfx_wav": "../../output/htht-zine.bed.wav",
        "out_mp4": "../../output/htht-zine.mp4",
        "out_srt": "../../output/htht-zine.srt",
        "job_name": "htht-zine-co-mai",
        "voice": "co-mai-lora-d",
        "engine": "voxcpm2",
        "style_preset": "edu-clear",
        "base_tempo": 1.1,
        "max_tempo": 1.28,
        "cues": cues,
    }
    (here / "htht_zine_cues.json").write_text(json.dumps(spec, ensure_ascii=False, indent=2), encoding="utf-8")
    # display text for captions burned AFTER dubbing (burn_subs.py); spoken text may later differ (phonetic spellings)
    shown = [{"id": c["id"], "start": c["start"], "end": c["end"],
              "display": strip_voice_markup(c["text"]).replace("twenty twenty", "2020")} for c in cues]
    (here / "subtitle_text.json").write_text(json.dumps(shown, ensure_ascii=False, indent=2), encoding="utf-8")
    lines = ["# Kịch bản lời đọc — 3 phút tổng ôn Hiện tại hoàn thành (style cắt dán)", "",
             f"Video không giọng: `output/{novoice.name}` ({total:.1f}s). Mốc lấy từ bản đọc thử của chị Mai.",
             "Lồng giọng: `.\\voice_studio\\vs.ps1 dub projects/htht-zine/htht_zine_cues.json --audit-only`, rồi chạy lại không có `--audit-only`.",
             "Phụ đề KHÔNG in sẵn trong hình. Sau khi dub xong, in phụ đề theo mốc từng từ của chính giọng đã lồng:",
             "`.venv\\Scripts\\python projects/htht-zine/burn_subs.py --video output/htht-zine.mp4 --words output/htht-zine.words.json --out output/htht-zine.final.mp4 --srt-out output/htht-zine.final.srt`", "",
             "| # | Bắt đầu | Kết thúc | Khung (s) | Lời đọc |", "|---|---|---|---|---|"]
    for c in cues:
        lines.append(f"| {c['id']} | {c['start']:.2f} | {c['end']:.2f} | {c['end'] - c['start']:.2f} | {c['text']} |")
    (here / "VOICE-SCRIPT.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"novoice mp4: {novoice}\nbed wav: {bed}\ncues: {here / 'htht_zine_cues.json'} ({len(cues)} cues)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
