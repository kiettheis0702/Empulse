"""Generate four free Edge voice auditions, serially, with no paid-provider code."""
import asyncio
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess

import edge_tts

ROOT = Path(__file__).resolve().parents[3]
SOURCE = Path(__file__).resolve().parent
WORK = ROOT / "work" / "empire-birthday-23" / "voice-audition-20261025"
OUT = ROOT / "output" / "final" / "birthday-voice-free-20261025"
SCRIPT = (
    "Hai mươi ba người thôi, mà xác suất có ít nhất hai người trùng sinh nhật đã hơn một nửa! "
    "Trùng ngày và tháng thôi nhé. "
    "Một năm có tận ba trăm sáu mươi lăm ngày. Sao lại dễ trùng thế? "
    "Vì ta đang so mọi cặp trong nhóm. Hai mươi ba người có tới hai trăm năm mươi ba cặp để so! "
    "Còn muốn tính chính xác? Hãy tính điều ngược lại: khả năng không ai trùng sinh nhật."
)
VARIANTS = [
    {"id": "A", "file": "A-nu-can-bang.mp3", "label": "Nữ · nhịp vừa", "voice": "vi-VN-HoaiMyNeural", "rate": "+12%", "pitch": "+2Hz"},
    {"id": "B", "file": "B-nu-nhanh.mp3", "label": "Nữ · nhanh, cao hơn", "voice": "vi-VN-HoaiMyNeural", "rate": "+25%", "pitch": "+6Hz"},
    {"id": "C", "file": "C-nu-tram-ro.mp3", "label": "Nữ · chậm hơn, trầm hơn", "voice": "vi-VN-HoaiMyNeural", "rate": "+4%", "pitch": "-6Hz"},
    {"id": "D", "file": "D-nam-nhanh-ro.mp3", "label": "Nam · nhịp nhanh", "voice": "vi-VN-NamMinhNeural", "rate": "+15%", "pitch": "+0Hz"},
]


def run(args):
    return subprocess.run(args, check=True, capture_output=True)


def norm(text):
    return re.sub(r"[^\w]+", "", text.lower())


async def main():
    WORK.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    (SOURCE / "script.txt").write_text(SCRIPT + "\n", encoding="utf-8")
    pairs = math.comb(23, 2)
    probability = 1 - math.prod((365 - i) / 365 for i in range(23))
    assert pairs == 253 and probability > 0.5
    report = {
        "provider": "Microsoft Edge consumer Read Aloud via edge-tts",
        "paid_requests": 0,
        "api_keys_used": False,
        "narration": SCRIPT,
        "purpose": "Compare general educational narration styles; no claim to reproduce 29edu's actual voice.",
        "model_assumptions": "Independent birthdays, uniformly distributed over 365 dates; omit leap day. Match means day and month.",
        "math": {"pairs": pairs, "probability": probability},
        "samples": [],
    }
    for v in VARIANTS:
        raw = WORK / (v["id"] + "-raw.mp3")
        metadata = WORK / (v["id"] + "-boundaries.jsonl")
        if not (raw.exists() and raw.stat().st_size > 1024 and metadata.exists() and metadata.stat().st_size > 0):
            print("Generating " + v["id"] + " with Edge only", flush=True)
            for attempt in range(3):
                try:
                    voice = edge_tts.Communicate(SCRIPT, voice=v["voice"], rate=v["rate"], pitch=v["pitch"], boundary="WordBoundary")
                    await voice.save(str(raw), str(metadata))
                    break
                except edge_tts.exceptions.NoAudioReceived:
                    if attempt == 2:
                        raise
                    print("Edge returned no audio; retrying the same free voice", flush=True)
                    await asyncio.sleep(2 + attempt)
        boundaries = [json.loads(line) for line in metadata.read_text(encoding="utf-8").splitlines() if line.strip()]
        received = " ".join(item.get("text", "") for item in boundaries if item.get("type") == "WordBoundary")
        if norm(received) != norm(SCRIPT):
            raise RuntimeError("Boundary text differs from the requested script: " + v["id"])
        target = OUT / v["file"]
        run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", "1", "-i", str(raw),
             "-filter_threads", "1", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-ac", "1",
             "-c:a", "libmp3lame", "-b:a", "128k", "-threads", "1", str(target)])
        probe = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_name,sample_rate,channels", "-of", "json", str(target)]).stdout)
        # Full decode plus measured levels. This is not an independent speech transcription.
        measured = run(["ffmpeg", "-hide_banner", "-threads", "1", "-i", str(target), "-filter_threads", "1",
                        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"])
        stderr = measured.stderr.decode("utf-8", errors="replace")
        levels, _ = json.JSONDecoder().raw_decode(stderr[stderr.rfind("{"):])
        duration = float(probe["format"]["duration"])
        assert 10 < duration < 60, duration
        assert -18 < float(levels["input_i"]) < -14, levels
        assert float(levels["input_tp"]) < 0, levels
        sample = {**v, "duration_seconds": duration, "file_bytes": target.stat().st_size,
                  "sha256": hashlib.sha256(target.read_bytes()).hexdigest(), "full_decode": "passed",
                  "boundary_text_matches_script": True, "levels": levels,
                  "listening_review": "Not independently auditioned by the assistant; user chooses by listening."}
        report["samples"].append(sample)
        (SOURCE / "manifest.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({"sample": v["id"], "seconds": round(duration, 2), "LUFS": levels["input_i"], "peak_dBTP": levels["input_tp"], "file": str(target)}, ensure_ascii=False), flush=True)
    (OUT / "manifest.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("DONE: four samples; zero paid requests", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
