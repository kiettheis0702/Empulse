"""Resumable two-stage voice tuning. Listening approval stays a separate operation."""
from __future__ import annotations

import hashlib
import json
import math
import os
import random
from uuid import uuid4
import re
import statistics
import subprocess
import time
from collections import Counter
from dataclasses import asdict, dataclass, replace
from datetime import datetime
from html import escape
from pathlib import Path

from vidgen.voice_card import Tuning, atomic_json, load_card, save_card

from .bank import audit_bank, resolve_id
from .bench import BenchConfig, BenchResult, config_id, run_bench, write_bench_report
from .bench_set import ASSETS, load_bench_set, quick_subset
from .config import OUTPUTS_DIR, STUDIO_DATA_ROOT, VOICES_DIR, check_hardware
from .enroll import find_ffmpeg


@dataclass
class CertifyResult:
    voice_id: str
    winner: BenchResult
    runner_up: BenchResult | None
    elapsed_sec: float


def grid_for(voice_id, voices_dir):
    p = json.loads((voices_dir / voice_id / "profile.json").read_text(encoding="utf-8"))
    extra = p.get("extra") or {}
    styles = [None] + list(extra.get("prompt_bank") or {})[:1]
    grid = [BenchConfig(steps=step, cfg_scale=cfg, prompt_style=style)
            for style in styles for step in (16, 24, 28) for cfg in (None, 1.6, 2.)]
    if extra.get("vieneu_preset"):
        grid.extend(BenchConfig(engine="vieneu", temperature=t) for t in (.67, .78, .86))
    return grid


def choose_pause_scale(result: BenchResult, voice_id: str) -> float:
    """Keep both measured silence tails. Rebuild only elastic studio gaps from cached spans."""
    pairs = [(r["gap"], r["pause_after"]) for r in result.per_item if r["vi"] and r.get("gap") is not None]
    if not pairs:
        return result.config.pause_scale

    def distance(scale):
        pauses = [gap - max(.07, base*result.config.pause_scale) + max(.07, base*scale) for gap, base in pairs]
        return abs(statistics.median(pauses) - .45)
    return min((.35, .45, .6, .8, 1.), key=distance)


def pick_winner(results):
    best = min(r.vi_err_per_1k for r in results)
    eligible = [r for r in results if r.vi_err_per_1k <= best + 2]
    top = max(eligible, key=lambda r: r.composite)

    def tie(r):
        sigma = math.hypot(top.seed_std.get("composite", 0), r.seed_std.get("composite", 0))
        return r.composite == top.composite or top.composite - r.composite < 2*sigma

    winner = min(filter(tie, eligible), key=lambda r: (r.config.steps, r.en_err_per_1k, -r.composite))
    second = max((r for r in eligible if r is not winner), key=lambda r: r.composite, default=None)
    return winner, second


def write_blind_pack(voice_id, winner, runner_up, out_dir):
    """One label mapping for the entire ballot. No answers in HTML, filenames or media tags."""
    out_dir.mkdir(parents=True, exist_ok=True)
    ids = ("kc01", "gb01", "td01", "hc01", "kc02", "td02", "cd01", "cd02")
    variants = []
    for role, r in [("winner", winner), ("runner_up", runner_up)]:
        if r is not None:
            rows = {x["id"]: x for x in reversed(r.per_item)}
            variants.append((role, {k: Path(rows[k]["wav"]) for k in ids}, asdict(r.config), r.nat_mean))
    external = out_dir.parent.parent / "baseline" if out_dir.parent.name == "pack" else out_dir.parent / "baseline"
    if all((external / f"{k}.wav").is_file() for k in ids):
        variants.append(("external", {k: external / f"{k}.wav" for k in ids}, {}, None))
    random.Random(voice_id).shuffle(variants)
    labels = dict(zip("ABC", variants))
    key = {k: dict(role=v[0], config=v[2], nat_mean=v[3]) for k, v in labels.items()}
    text = {x["id"]: x["text"] for x in winner.per_item}
    page = ['''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Nghe so sánh</title><style>body{margin:20px auto;padding:0 12px;max-width:980px;font:15px/1.55 "Segoe UI",sans-serif;color:#12161d}
section{padding:12px 0;border-top:1px solid #d4dbe5}label{display:inline-flex;align-items:center;gap:8px;margin:4px 12px 4px 0;color:#2546a8;font-weight:600}
audio{width:min(72vw,252px);height:40px}h1{font-size:22px}</style><h1>Nghe so sánh</h1>''']
    index = []
    for i, k in enumerate(ids, 1):
        page.append(f'<section><p>{i}. {escape(text[k])}</p>')
        row = dict(text=text[k], files={})
        for label, (_, files, _, _) in labels.items():
            name = f"{i:02}-{label}.wav"
            subprocess.run([find_ffmpeg(), "-v", "error", "-y", "-i", str(files[k]), "-map_metadata", "-1",
                            "-af", "loudnorm=I=-16:TP=-1.5:LRA=10", "-ar", "48000", "-ac", "1",
                            "-c:a", "pcm_s24le", str(out_dir / name)], check=True)
            row["files"][label] = name
            page.append(f'<label>{label}<audio preload="none" controls src="{name}"></audio></label>')
        page.append("</section>")
        index.append(row)
    dest = out_dir / "index.html"
    dest.write_text("".join(page) + "</html>", encoding="utf-8")
    atomic_json(out_dir / "items.json", index)
    atomic_json(out_dir / "key.json", key)
    return dest


def _input_key(folder, seeds):
    h = hashlib.sha256(repr(tuple(seeds)).encode())
    paths = [ASSETS / "bench-vi-v1.json", folder / "profile.json", folder / "lexicon.json",
             STUDIO_DATA_ROOT / "custom_lexicon.json", *sorted(folder.rglob("*.wav"))]
    from .naturalness import get_scorer, UTMOS, DNSMOS
    from .pipeline import TAKE_SYNTH_VERSION, TAKE_QA_VERSION
    if project := os.getenv("VOICE_STUDIO_LEXICON"):
        paths.append(Path(project).resolve())
    extra = json.loads((folder / "profile.json").read_text(encoding="utf-8")).get("extra") or {}
    from .bank import _held_out
    paths.extend(_held_out(folder, extra))
    paths.extend([UTMOS, DNSMOS])
    card = load_card(folder.parent, folder.name, strict=True)
    h.update(repr((get_scorer().backend, card.tuning.room_tone, TAKE_SYNTH_VERSION, TAKE_QA_VERSION)).encode())
    for path in paths:
        if path.is_file():
            h.update(f"{path}:{path.stat().st_mtime_ns}:{path.stat().st_size}".encode())
    return h.hexdigest()


def _complete(result, items, seeds):
    expected = Counter((item.id, seed) for item in items for seed in seeds)
    actual = Counter((row["id"], row["seed"]) for row in result.per_item)
    return actual == expected and all(Path(r["wav"]).is_file() for r in result.per_item)


def certify_voice(voice_id, *, out_root=OUTPUTS_DIR / "certify", seeds=(42, 1337), resume=True):
    start = time.perf_counter()
    check_hardware(min_free_ram_gib=8)
    vid = resolve_id(voice_id, VOICES_DIR)
    root = out_root / vid
    folder = VOICES_DIR / vid
    original = load_card(VOICES_DIR, vid, strict=True)
    items = load_bench_set()
    fingerprint = _input_key(folder, seeds)

    def measure(stage, cfg, subset):
        path = root / stage / f"{config_id(cfg)}.json"
        stamp = path.with_suffix(".inputs")
        if resume and path.exists() and stamp.exists() and stamp.read_text() == fingerprint:
            try:
                result = BenchResult.read(path)
                if (result.voice_id == vid and result.config == cfg and result.seeds == list(seeds)
                        and _complete(result, subset, seeds)):
                    return result
            except (ValueError, KeyError, TypeError, OSError):
                pass
        stamp.unlink(missing_ok=True)
        r = run_bench(vid, cfg, subset, seeds=seeds, out_dir=path.with_suffix(""))
        if not _complete(r, subset, seeds):
            raise RuntimeError(f"Kết quả chưa đủ cho {path.stem}")
        atomic_json(path, r.data())
        stamp.write_text(fingerprint, encoding="ascii")
        return r

    quick = [measure("grid", cfg, quick_subset(items)) for cfg in grid_for(vid, VOICES_DIR)]
    first, other = pick_winner(quick)
    # A rejected alternative may be measured again for comparison, never promoted on quick scores.
    if other is None:
        other = min((r for r in quick if r is not first), key=lambda r: (r.vi_err_per_1k, -r.composite))
    full = [measure("full", r.config, items) for r in (first, other)]
    winner, second = pick_winner(full)
    comparison = next(r for r in full if r is not winner)
    pause = choose_pause_scale(winner, vid)
    pack_id = uuid4().hex
    dest = root / "pack" / pack_id
    write_blind_pack(vid, winner, comparison, dest)
    report = write_bench_report(full, root / "reports" / pack_id)
    errors = Counter()
    for row in winner.per_item:
        if row["vi"]:
            errors.update(word for note in row["notes"] for word in re.findall(r"'([^']+)' →", note) if word != "∅")
    if load_card(VOICES_DIR, vid, strict=True) != original or _input_key(folder, seeds) != fingerprint:
        raise RuntimeError("Hồ sơ đã thay đổi trong lúc đo, giữ nguyên thẻ")
    t = winner.config
    original.tuning = Tuning(engine=t.engine, steps=t.steps, cfg_scale=t.cfg_scale, temperature=t.temperature,
                             top_k=t.top_k, candidates=t.candidates, prompt_style=t.prompt_style,
                             pause_scale_studio=pause, room_tone=original.tuning.room_tone)
    original.bench = {**winner.summary(), "pack_id": pack_id, "report": str(report), "chosen_pause_scale": pause}
    original.known_issues = list(dict.fromkeys(original.known_issues + [w for w, count in errors.items() if count >= 2]))
    original.status = "tested"
    elapsed = time.perf_counter() - start
    original.bench["elapsed_sec"] = elapsed
    save_card(VOICES_DIR, original)
    return CertifyResult(vid, winner, second, elapsed)


def certify_queue(status="draft", *, limit=None, order=None, resume=True, out_root=OUTPUTS_DIR / "certify"):
    out_root.mkdir(parents=True, exist_ok=True)
    def log(vid, **entries):
        with (out_root / "queue-log.jsonl").open("a", encoding="utf-8") as f:
            f.write(json.dumps(dict(date=datetime.now().astimezone().isoformat(), voice_id=vid, **entries),
                               ensure_ascii=False) + "\n")

    def priority(row):
        vid = row["voice_id"]
        if order and vid in order:
            return -1, order.index(vid)
        return (0 if row["commercial_ok"] and vid.startswith("vieneu-") else 1 if vid == "empire-nam"
                else 2 if vid.startswith("hf-") else 3), vid

    rows = [r for r in audit_bank(VOICES_DIR) if r["status"] == status and "bad_card" not in r["problems"]]
    done = []
    for row in sorted(rows, key=priority)[:limit]:
        vid = row["voice_id"]
        for attempt in range(7):
            hw = check_hardware(min_free_ram_gib=0)
            if hw is None or hw.free_ram_gib >= 8:
                break
            if attempt == 6:
                log(vid, status="low_ram")
                return done
            time.sleep(300)
        try:
            result = certify_voice(vid, out_root=out_root, resume=resume)
            card = load_card(VOICES_DIR, vid, strict=True)
            if result.winner.vi_err_per_1k > 10:
                card.status = "retired"
                card.known_issues.append(f"{result.winner.vi_err_per_1k:.2f} lỗi trên 1.000 âm tiết Việt")
                save_card(VOICES_DIR, card)
            log(vid, status=card.status, seconds=result.elapsed_sec, score=result.winner.composite)
            done.append(result)
        except Exception as exc:
            log(vid, status="failed", error=str(exc))
    return done
