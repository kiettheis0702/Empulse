"""Render privately. Publish compatibility exports and the active manifest last."""
from __future__ import annotations

import json
import os
import shutil
from collections import defaultdict
from contextlib import nullcontext
from uuid import uuid4

from .. import ids
from ..runtime.errors import check_cancelled
from . import Selections, data_root


def payload(doc):
    return json.dumps(doc, ensure_ascii=False, indent=2, allow_nan=False).encode()


def require_files(paths):
    for path in paths:
        if not path.is_file() or not path.stat().st_size:
            raise ValueError("Thiếu tệp của lần dựng mới.")


def finish(folder, run, doc, results, files, scopes, review, exports=None, *, private=False, cancel_check=None):
    root = data_root()
    persist = not private and run.resolve().is_relative_to(root / "outputs")
    with Selections(root).transaction() if persist else nullcontext() as store:
        if store:
            register(store, run, doc, results, files, scopes, review)
        if run != folder and not doc.get("kept_approved_output"):
            publish(folder, run, doc, exports, cancel_check=cancel_check)
        else:
            tmp = run / "manifest.tmp"
            tmp.write_bytes(payload(doc))
            check_cancelled(cancel_check)
            tmp.replace(run / "manifest.json")


def publish(folder, run, doc, exports=None, *, folder_relative=False, cancel_check=None):
    """Stage copies beside their destinations. Roll back a failed replace, including external SRT/MP4."""
    active = folder / "manifest.json"
    saved = run / "manifest.json"
    aliases = dict(exports or {})
    staged, backups = {}, {}
    token = uuid4().hex
    legacy = None
    try:
        if active.exists():
            previous = active.read_bytes()
            (run / "previous.json").write_bytes(previous)
            old = json.loads(previous.decode("utf-8-sig"))
            if not (folder / "runs" / str(old.get("run_id")) / "manifest.json").is_file():
                legacy = archive_legacy(folder, old, aliases)
        for dest, src in aliases.items():
            dest.parent.mkdir(parents=True, exist_ok=True)
            tmp = staged[dest] = dest.with_name(token + "-" + dest.name + ".tmp")
            shutil.copyfile(src, tmp)
        # Run manifests resolve take paths relative to the run, active ones relative to the job.
        active_doc = json.loads(payload(doc))
        for item in active_doc.get("chunk_details", active_doc.get("chunks", [])):
            selected = item.get("selected", item)
            if selected.get("file") and not folder_relative:
                selected["file"] = (run / selected["file"]).relative_to(folder).as_posix()
        manifests = [(saved, doc), (active, active_doc)]
        if (run / "review.json").is_file() and "chunks" in active_doc:
            from ..review_report import build_review
            manifests.insert(0, (folder / "review.json", build_review(active_doc)))
        if legacy:
            manifests.insert(0, legacy)
        for dest, value in manifests:
            tmp = staged[dest] = dest.with_name(token + "-" + dest.name + ".tmp")
            tmp.write_bytes(payload(value))
        check_cancelled(cancel_check)
        for dest, tmp in staged.items():
            backup = None
            if dest.exists():
                backup = dest.with_name(token + "-" + dest.name + ".bak")
                shutil.copyfile(dest, backup)
            try:
                os.replace(tmp, dest)
            except OSError:
                if backup:
                    backup.unlink(missing_ok=True)
                raise
            backups[dest] = backup
    except BaseException:
        for dest, backup in reversed(backups.items()):
            if backup:
                os.replace(backup, dest)
            else:
                dest.unlink(missing_ok=True)
        raise
    finally:
        for path in staged.values():
            path.unlink(missing_ok=True)
    for backup in backups.values():
        if backup:
            backup.unlink(missing_ok=True)


def archive_legacy(folder, doc, exports):
    """First migration only. Leave existing WAVs in place and preserve overwritten external files."""
    run = folder / "runs" / ("legacy-" + uuid4().hex)
    run.mkdir(parents=True)
    if not doc.get("review_html") and (folder / "review.html").is_file():
        doc["review_html"] = str(folder / "review.html")
    for key in ("out_mp4", "out_srt", "voice_wav", "voice_mp3", "review_html"):
        if doc.get(key):
            src = folder / doc[key]
            if src in exports and src.is_file():
                shutil.copy2(src, run / src.name)
                doc[key] = str(run / src.name)
            else:
                doc[key] = str(src)
    for key in ("wav", "mp3", "srt"):
        if (doc.get("audio") or {}).get(key):
            doc["audio"][key] = str(folder / doc["audio"][key])
    for item in doc.get("chunk_details", doc.get("chunks", [])):
        selected = item.get("selected", item)
        if selected.get("file"):
            selected["file"] = str(folder / selected["file"])
    return run / "manifest.json", doc


def scopes(project, chunks):
    if not project:
        return [None] * len(chunks)
    prior, current = defaultdict(list), defaultdict(list)
    for scene, key, text in Selections(data_root()).lines(project):
        prior[scene].append((key, text))
    for ch in chunks:
        current[ch.scene_id].append(ch.raw_text)
    keys = {scene: iter(ids.reconcile_lines(project, scene, texts, prior[scene]))
            for scene, texts in current.items()}
    return [dict(project_id=project, scene_id=ch.scene_id, line_id=next(keys[ch.scene_id])) for ch in chunks]


def register(store, run, doc, results, files, scopes, review):
    """Only persistent outputs are selectable. Exclude in-flight B6 batches and vidgen temp files."""
    hid = ids.history_id(run / "manifest.json", store.root / "outputs")
    rows = doc.get("chunk_details") or doc["chunks"]
    for item, cr, scope in zip(rows, results, scopes):
        if scope:
            item["line_id"] = scope["line_id"]
        for k, take in enumerate([cr.selected, *cr.alternatives]):
            if getattr(take, "pinned_id", None):
                item["take_id"] = take.pinned_id
                continue
            wav = run / files[cr.chunk_index, k]
            qa = dict(needs_review=cr.chunk_index in review if k == 0 else True,
                      audio_flags=getattr(take, "audio_flags", []), mismatches=getattr(take, "mismatches", []))
            row = store.register_take(
                wav, run_id=doc["run_id"], history_id=hid, text=cr.raw_text, scope=scope,
                engine=doc["engine"], voice_id=cr.voice_id or doc.get("voice_id"),
                duration_sec=take.duration_sec, qa=qa, cache_key=getattr(take, "_cache_key", None))
            if not k:
                item["take_id"] = row["take_id"]
                if row.get("cache_key"):
                    item.get("selected", item)["cache_key"] = row["cache_key"]
    if scopes and scopes[0] and not doc.get("kept_approved_output"):
        store.update_lines(scopes[0]["project_id"], [(s["scene_id"], s["line_id"], cr.raw_text)
                                                     for s, cr in zip(scopes, results)])


def pinned(scopes, chunks, *, skip_stale=False):
    """Resolve exactly the selected revision. A missing pinned file blocks publication."""
    if not scopes or not scopes[0]:
        return {}
    store = Selections(data_root())
    if not store.db.exists():
        return {}
    import soundfile as sf
    from ..engines.base import CandidateTake
    project = scopes[0]["project_id"]
    pins = {p["scope"]["line_id"]: p for p in store.pins(project) if not (skip_stale and p["stale"])}
    if not pins:
        return {}
    takes = {t["take_id"]: t for t in store.takes(project_id=project)}
    result = {}
    for scope, ch in zip(scopes, chunks):
        pin = pins.get(scope["line_id"])
        if not pin or pin["scope"] != scope or pin["text_hash"] != ids.text_hash(ch.raw_text):
            continue
        row = takes.get(pin["take_id"])
        wav = row and store.asset(row["assets"]["wav"])
        if not wav:
            raise ValueError("Thiếu WAV đã ghim. Hãy khôi phục hoặc bỏ ghim trước khi ghép.")
        samples, sr = sf.read(wav, dtype="float32", always_2d=True)
        if not len(samples):
            raise ValueError("WAV đã ghim không có âm thanh.")
        qa = row["qa"] or {}
        take = CandidateTake(seed=0, cfg_value=0, samples=samples.mean(axis=1), sample_rate=sr,
                             duration_sec=len(samples) / sr, generation_sec=0, mode_used="pinned",
                             needs_review=bool(qa.get("needs_review", True)))
        take.pinned_id = pin["take_id"]
        take.audio_flags = qa.get("audio_flags", [])
        take.mismatches = qa.get("mismatches", [])
        result[ch.index] = take
    return result
