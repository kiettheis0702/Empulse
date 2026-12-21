"""Only indexed history IDs enter the worker. Manifests own the lasting render metadata."""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import shutil
from uuid import uuid4

import numpy as np
import soundfile as sf

from .. import ids
from ..library import api
from ..library.voices import public
from ..runtime.errors import check_cancelled
from .audio import inspect, match, process
from .presets import atomic_json, presets


def load(hid):
    lib = api.library
    item = lib.detail(hid, debug=True)
    if not item or not item["assets"]["wav"]:
        raise LookupError("Không có WAV trong lịch sử.")
    path = Path(item.pop("debug_path"))
    wav = lib.asset(item["assets"]["wav"])
    if not wav or not path.resolve().is_relative_to(lib.outputs):
        raise LookupError("Không tìm thấy bản đọc.")
    return item, json.loads(path.read_text(encoding="utf-8-sig")), wav, path.parent


def source(hid):
    item, doc, wav, folder = load(hid)
    if doc.get("effect_chain_id"):
        return load(doc["source_history_id"])
    return item, doc, wav, folder


def take_id(wav, lib):
    # The B1 helper is supplied at integration. Same formula on standalone B9.
    root = lib.data if wav.is_relative_to(lib.data) else lib.projects
    if hasattr(ids, "take_id"):
        return ids.take_id(wav, root)
    return "t_" + hashlib.sha1(ids.rel_posix(wav, root).encode()).hexdigest()[:16]


def music_stem(folder, doc, original, sr):
    """Explicit aligned music stem, or estimated residual of the existing dub stereo mix."""
    info = doc.get("mix_info") or {}
    bed = doc.get("music_wav") or (doc.get("audio") or {}).get("music_wav") or info.get("music_wav")
    ref = bed or info.get("mix_wav")
    if not isinstance(ref, str) or ref.startswith(("//", "\\\\")):
        return None
    path = (folder / ref).resolve()
    if path.suffix.lower() != ".wav" or not path.is_relative_to(folder) or not path.is_file():
        return None
    samples, rate = sf.read(path, dtype="float32", always_2d=True)
    if bed:
        return samples, rate
    if rate == sr and samples.shape[1] == 2:
        n = min(len(samples), len(original))
        return samples[:n] - .708 * original[:n].mean(axis=1, keepdims=True), rate


def comparison(folder, levels):
    return dict(lufs=levels, assets=[ids.asset_id(folder / f"listen-{side}.wav", api.library.data)
                                      for side in ("a", "b")])


def render(ctx):
    lib = api.library
    request = ctx.request
    chain = next(c for c in presets(lib.data) if c["chain_id"] == request["chain_id"])
    item, doc, wav, base = source(request["history_id"])
    check_cancelled(ctx.cancelled)
    original, sr = sf.read(wav, dtype="float32", always_2d=True)
    if original.shape[1] > 2 or not np.isfinite(original).all():
        raise ValueError("Cần WAV mono hoặc stereo hợp lệ.")
    audio = original
    total = len(chain["steps"]) + 1
    for i, step in enumerate(chain["steps"]):
        check_cancelled(ctx.cancelled)
        ctx.progress(dict(stage="assembling", done=i, total=total))
        audio = process(audio, sr, step)
        if audio.shape != original.shape or not np.isfinite(audio).all():
            raise ValueError("Hiệu ứng làm thay đổi thời lượng hoặc tạo mẫu lỗi.")
    check_cancelled(ctx.cancelled)
    ctx.progress(dict(stage="checking", done=total - 1, total=total))
    folder = lib.outputs / ("effects-" + uuid4().hex)
    folder.mkdir()
    try:
        target = folder / "voice.wav"
        sf.write(target, audio, sr, subtype="PCM_24")
        y, _ = sf.read(target, dtype="float32", always_2d=True)
        qa = inspect(y, sr, music_stem(base, doc, original, sr))
        check_cancelled(ctx.cancelled)
        ab = comparison(folder, match(folder, original, sr, y, sr))
        check_cancelled(ctx.cancelled)
        hid = ids.history_id(folder / "manifest.json", lib.outputs)
        text = item["text"] or ""
        take = dict(take_id=take_id(target, lib), run_id=folder.name, history_id=hid,
                    scope=doc.get("scope"), text=text, text_hash=hashlib.sha256(text.encode()).hexdigest(),
                    voice_id=item["voice_id"], engine=item["engine"],
                    assets=dict(wav=ids.asset_id(target, lib.data), mp3=None),
                    duration_sec=len(y) / sr, qa=qa, parent_take_id=take_id(wav, lib),
                    effect_chain_id=chain["chain_id"], created_at=datetime.now(timezone.utc).isoformat())
        result = dict(history_id=hid, take=take, comparison=ab, name=chain["name"])
        atomic_json(folder / "manifest.json", dict(
            **take, kind="other", job_label=chain["name"], wav=target.name, chain=chain,
            source_history_id=item["history_id"], effects_result=result,
            needs_review_count=len(qa["audio_flags"]), license_warning=doc.get("license_warning")
            or (doc.get("voice_profile") or {}).get("license_warning"),
        ))
        from ..selections import Selections
        Selections(lib.data).register_take(
            target, **{k: v for k, v in take.items() if k not in ("assets", "take_id", "text_hash")})
        return public(result)
    except Exception:
        shutil.rmtree(folder, ignore_errors=True)
        raise
