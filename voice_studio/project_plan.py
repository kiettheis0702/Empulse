"""CPU-only project inspection. The public view contains IDs, never storage paths."""
from __future__ import annotations

import hashlib
import json
import math
import os
import re
import threading
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from uuid import uuid4

from voicecard.studio_voices import project_overrides
from voicecard.terms import TermSet, load_terms

from . import config, ids
from .chunker import ProsodicChunker
from .identifiers import SLUG
from .runtime.job_config import build_job_config

PROJECTS = config.REPO_ROOT / "projects"
WRITE_LOCK = threading.RLock()


def root():
    return Path(os.environ.get("VOICE_STUDIO_ROOT", config.STUDIO_DATA_ROOT)).resolve()


def project_path(slug):
    if not re.fullmatch(SLUG, slug):
        raise FileNotFoundError
    path = PROJECTS / slug / "project.json"
    if path.resolve() != path or not path.is_file():
        raise FileNotFoundError
    return path


def output(slug):
    folder = root() / "outputs" / ("project-" + slug)
    if folder.resolve() != folder:
        raise ValueError
    return folder


def read(path):
    if path.resolve() != path:
        raise ValueError
    return json.loads(path.read_text("utf-8-sig")) if path.is_file() else {}


def atomic(path, content):
    tmp = path.with_name(uuid4().hex + ".tmp")
    try:
        tmp.write_bytes(content)
        os.replace(tmp, path)
    finally:
        tmp.unlink(missing_ok=True)


def encode(doc):
    return (json.dumps(doc, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode()


def digest(data):
    return hashlib.sha256(data).hexdigest()


def public(text):
    return re.sub(r"(?i)(?:[a-z]:[\\/]|\\\\)\S+", "[đường dẫn ẩn]", str(text or ""))


def video(slug):
    for base in (PROJECTS.parent / "output", PROJECTS.parent / "output/final", PROJECTS / slug):
        path = base / (slug + ".mp4")
        if path.is_file() and path.resolve() == path:
            return path, ids.asset_id(path, PROJECTS.parent, "repo")
    return None, None


def selections():
    # B1 is optional on checkouts with only the original CLI installed.
    try:
        from .selections import Selections
    except ModuleNotFoundError as exc:
        if exc.name != "voice_studio.selections":
            raise
        return None
    return Selections(root())


def line_key(slug, scene_id, text, occurrence):
    if hasattr(ids, "line_id"):
        return ids.line_id(slug, scene_id, text, occurrence)
    return "l_" + digest(encode([slug, scene_id, text, occurrence]))[:16]


def existing_wav(folder, selected):
    ref = selected.get("file")
    if not ref or not isinstance(ref, str) or ref.startswith(("\\", "/")):
        return None
    path = folder / ref
    if (path.suffix.lower() == ".wav" and path.is_relative_to(folder)
            and path.resolve() == path and path.is_file() and path.stat().st_size > 44):
        return path
    return None


def selected_take(folder, store, pins, takes, before, key, old_key, text):
    selected = before.get("selected", {})
    wav = existing_wav(folder, selected)
    tid = before.get("take_id") or selected.get("take_id")
    if wav and not tid and hasattr(ids, "take_id"):
        tid = ids.take_id(wav, root())
    pin = pins.get(key)
    stale = bool((not pin and old_key in pins) or
                 (pin and (pin["stale"] or pin["text_hash"] != ids.text_hash(text))))
    if stale and pin and pin["take_id"] == tid and before.get("raw_text") != text:
        wav = None  # A normalization collision must not silently reactivate the old pin.
    pinned = bool(pin and not stale)
    changed = pinned and pin["take_id"] != tid
    if pinned:
        tid = pin["take_id"]
        take = takes.get(tid)
        wav = store.asset(take["assets"]["wav"]) if take else None
        if changed and take:
            selected = {"duration_sec": take["duration_sec"], **(take.get("qa") or {})}
    return wav, selected, tid, pinned, stale, changed


def scene_map(doc):
    result = {}
    for i, scene in enumerate(doc["scenes"], 1):
        sid = str(scene.get("id") or f"s{i}")
        if not re.fullmatch(SLUG, sid) or sid in result:
            raise ValueError
        result[sid] = scene
    return result


def safe_voice(name):
    if not isinstance(name, str) or not re.fullmatch(r"[\w][\w .-]*", name) or Path(name).is_file():
        raise ValueError
    return name


def settings(doc, manifest, voice):
    cfg = doc.get("voice") or {}
    local = cfg.get("provider") in ("studio", "vieneu", "voxcpm2")
    name = voice or (cfg.get("name") if local else None) or manifest.get("voice_profile", {}).get("voice_id")
    overrides = project_overrides(cfg) if local else {}
    if not name:
        return None, None, {}
    return build_job_config(safe_voice(name), overrides)


@dataclass
class Plan:
    view: dict
    doc: dict
    chunks: list
    sources: list
    config: object
    resolved: dict
    previous: dict
    terms: TermSet

    def lines(self):
        return [line for sc in self.view["scenes"] for line in sc["lines"]]

    def scope_rows(self):
        return [(ch.scene_id, line["line_id"], ch.raw_text) for ch, line in zip(self.chunks, self.lines())]


def action(before, after, wav, pinned, changed_take, style_changed):
    if pinned:
        if not wav:
            return "reuse", "Thiếu WAV đã ghim. Khôi phục tệp hoặc hoàn tác ghim trước khi ghép."
    elif not wav:
        return "resynth", "Chưa có bản đọc hoặc thiếu WAV."
    elif before.get("normalized_text") != after["normalized_text"] or style_changed:
        return "resynth", "Lời đọc, giọng hoặc cách đọc thay đổi."
    if any(before.get(k, after[k]) != after[k] for k in ("timing", "pause_after")):
        return "realign", "Mốc hoặc khoảng nghỉ thay đổi."
    if changed_take or before.get("mix", after["mix"]) != after["mix"]:
        return "remix", "Bản ghim, nhạc, âm lượng hoặc hiệu ứng thay đổi."
    if before.get("subtitle", after["subtitle"]) != after["subtitle"]:
        return "reuse", "Chỉ cập nhật chữ hiển thị."
    if before.get("qa_version", after["qa_version"]) != after["qa_version"]:
        return "reuse", "Chỉ cần chấm lại WAV."
    return "reuse", "Giữ bản ghim." if pinned else "Giữ bản đọc hiện có."


def plan(slug, *, edits=None, locked=False, voice=None, terms=None, packs=None):
    path = project_path(slug)
    raw = path.read_bytes()
    doc = json.loads(raw.decode("utf-8-sig"))
    scenes = scene_map(doc)
    original = {sid: sc.get("subtitle", "") for sid, sc in scenes.items()}
    for sid, edit in (edits or {}).items():
        if sid not in scenes:
            raise ValueError
        scenes[sid].update(edit)
    folder = output(slug)
    old = read(folder / "manifest.json")
    if locked is None:
        locked = old.get("locked", False)
    voice, cfg, resolved = settings(doc, old, voice)
    chunker = ProsodicChunker()
    chunker.normalizer.project = slug
    settings_voice = doc.get("voice") or {}
    readings = load_terms(terms if terms is not None else settings_voice.get("terms"),
                          packs if packs is not None else settings_voice.get("packs", []))
    chunker.normalizer.terms = readings
    if voice:
        chunker.normalizer.set_voice_lexicon(root() / "voices" / safe_voice(voice) / "lexicon.json")
    pairs = [(sid, sc["narration"], safe_voice(sc["voice"]) if sc.get("voice") else None)
             for sid, sc in scenes.items() if sc.get("narration")]
    chunks = chunker.chunk_scenes(pairs)
    by_scene = defaultdict(list)
    for ch in chunks:
        if ch.voice_id:
            safe_voice(ch.voice_id)
        by_scene[ch.scene_id].append(ch)

    build = read(PROJECTS.parent / "work" / slug / "build.json")
    schedule = {s["id"]: s for s in build.get("scenes", [])}
    previous = defaultdict(list)
    spans = old.get("chunk_spans", [])
    for i, item in enumerate(old.get("chunks", [])):
        previous[item["scene_id"]].append((item, spans[i] if i < len(spans) else {}))
    store = selections()
    pins, takes = {}, {}
    if store and store.db.exists():
        pins = {p["scope"]["line_id"]: p for p in store.pins(slug)}
        takes = {t["take_id"]: t for t in store.takes(project_id=slug)}
    saved_lines = defaultdict(list)
    if store and hasattr(store, "lines"):
        for sid, key, text in store.lines(slug):
            saved_lines[sid].append((key, text))
    rows, sources, counts = [], [], Counter()
    cursor = 0.0
    marks = read(root() / "state" / "project-review" / f"{slug}.json")
    for sid, sc in scenes.items():
        saved = old.get("scenes", {}).get(sid, {})
        timing = schedule.get(sid, {}) if locked or not saved else {}
        start = float(timing.get("start", sc.get("start", saved.get("start", cursor) if locked else cursor)))
        duration = float(timing.get("duration") or sc.get("duration") or sc.get("target_duration")
                         or saved.get("duration") or 0)
        if not math.isfinite(start + duration) or duration < 0 or start < 0:
            raise ValueError
        subtitle = sc.get("subtitle", "")
        lines, used = [], set()
        prior = previous[sid]
        previous_keys = saved_lines[sid] or [(c["line_id"], c["raw_text"]) for c, _ in prior if c.get("line_id")]
        keys = ids.reconcile_lines(slug, sid, [ch.raw_text for ch in by_scene[sid]], previous_keys)
        for j, ch in enumerate(by_scene[sid]):
            key = keys[j]
            match = next((i for i, (c, _) in enumerate(prior)
                          if i not in used and (c["line_id"] == key if c.get("line_id")
                                                else c["raw_text"] == ch.raw_text)), None)
            if match is None and len(prior) == len(keys) and j not in used and not prior[j][0].get("line_id"):
                match = j
            before, span = ({}, {}) if match is None else prior[match]
            used.add(match)
            old_key = before.get("line_id") or line_key(slug, sid, before.get("raw_text", ""), 0)
            wav, selected, tid, pinned, stale, changed_take = selected_take(
                folder, store, pins, takes, before, key, old_key, ch.raw_text)
            natural = float(selected.get("duration_sec") or 0)
            fitted = float(span.get("end_sec", 0)) - float(span.get("start_sec", 0)) or natural
            pause = ch.pause_after * (cfg.pause_scale if cfg and not ch.explicit_pause_after else 1)
            if j == len(keys) - 1 and not ch.explicit_pause_after and cfg:
                pause = float((doc.get("voice") or {}).get("pause", pause))
            if not math.isfinite(pause) or not 0 <= pause <= 60:
                raise ValueError
            style = [ch.voice_id or voice, resolved.get("engine"), resolved.get("style_preset"),
                     ch.style_hint, ch.recommended_cfg, ch.prompt_style, ch.temp_offset,
                     resolved.get("prompt_style"), resolved.get("cfg_scale"), resolved.get("temperature"),
                     resolved.get("inference_timesteps"), resolved.get("top_k")]
            after = dict(normalized_text=ch.normalized.voxcpm_text, pause_after=pause,
                         timing=[start if locked else sc.get("start"), duration if locked else sc.get("target_duration"),
                                 locked, ch.tempo_mul, ch.lead_pause_sec, ch.overlap_prev_sec, resolved.get("tempo")],
                         mix=digest(encode([doc.get("music"), doc.get("effects"), sc.get("volume"), ch.gain_db])),
                         subtitle=subtitle, qa_version=doc.get("qa_version"), style=style)
            baseline = {"subtitle": original[sid], **before}
            style_changed = (before.get("style", style) != style or
                             (not before.get("style") and (old.get("engine", style[1]) != style[1]
                              or old.get("voice_profile", {}).get("voice_id", voice) != voice)))
            kind, reason = action(baseline, after, wav, pinned, changed_take, style_changed)
            counts[kind] += 1
            t0 = float(span.get("start_sec", lines[-1]["end"] if lines else start))
            if locked and span and saved.get("start") is not None:
                t0 += start - saved["start"]
            review = bool(selected.get("needs_review") or before.get("index") in
                          old.get("qa_summary", {}).get("needs_review_chunks", []))
            lines.append(dict(line_id=key, text=public(ch.raw_text), normalized=public(after["normalized_text"]),
                              asr=public(selected.get("asr_text")), action=kind, reason=reason,
                              start=t0, end=t0 + fitted, natural=natural, fitted=fitted,
                              needs_review=review, marked=bool(marks.get(key)), stale=stale,
                              flags=[public(f) for f in selected.get("audio_flags", []) or []],
                              take_id=public(tid) if tid else None, pinned=pinned,
                              asset_id=ids.asset_id(wav, root()) if wav else None))
            sources.append((wav, selected, after))
        if not duration and lines:
            duration = max(0, lines[-1]["end"] - start)
        cursor = start + duration
        rows.append(dict(id=sid, narration=public(sc.get("narration")), subtitle=public(subtitle),
                         start=start, end=cursor, lines=lines))
    blocked = None
    if any(line["pinned"] and not line["asset_id"] for sc in rows for line in sc["lines"]):
        blocked = "Thiếu bản ghim. Hãy khôi phục tệp hoặc hoàn tác ghim."
    elif locked and any(sc["end"] <= sc["start"] or (i and sc["start"] + 5 / 48000 < rows[i-1]["end"])
                        for i, sc in enumerate(rows)):
        blocked = "Thiếu mốc hoặc cảnh chồng nhau. Kiểm tra lại lịch dựng."
    elif any(ch.overlap_prev_sec for ch in chunks):
        blocked = "Chưa hỗ trợ chồng lời trong bản ghép dự án."
    view = dict(slug=slug, title=public(doc.get("title") or slug), revision=digest(raw), voice=voice,
                locked=locked, video_id=video(slug)[1], scenes=rows, counts=dict(counts), blocked=blocked)
    # Bind queued work to the reviewed script, selections, previous run and normalization.
    view["plan_id"] = digest(encode([view["revision"], locked, voice, old.get("run_id"),
                                     *([readings.fingerprint] if readings.fingerprint else []),
                                     [(line["asset_id"], line["action"], after) for line, (_, _, after) in
                                      zip((l for sc in rows for l in sc["lines"]), sources)]]))
    return Plan(view, doc, chunks, sources, cfg, resolved, old, readings)
