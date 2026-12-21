"""Private dub progress. Only the queue owns the lifetime of these files."""
from __future__ import annotations

import hashlib
import json
from dataclasses import fields
from pathlib import Path
from uuid import uuid4

import numpy as np
import soundfile as sf

from .engines.base import CandidateTake
from .qa import qa_details, restore_qa_details
from .runtime import job_progress_dir


def _digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, allow_nan=False).encode()).hexdigest()


def _commit(path: Path, data: dict):
    tmp = path.with_suffix(".json.tmp")
    try:
        doc = dict(checksum=_digest(data), data=data)
        tmp.write_text(json.dumps(doc, ensure_ascii=False), encoding="utf-8")
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)


def _read(path):
    doc = json.loads(path.read_bytes())
    if _digest(doc["data"]) != doc["checksum"]:
        raise ValueError("Invalid dub progress")
    return doc["data"]


def _cache_digest(cache_dir, sig):
    """Identify the committed pair, including re-reads with identical samples but a new seed."""
    try:
        with (cache_dir / f"{sig}.json").open("rb") as meta, (cache_dir / f"{sig}.wav").open("rb") as wav:
            return _digest([hashlib.file_digest(f, "sha256").hexdigest() for f in (meta, wav)])
    except FileNotFoundError:
        return None


class DubJournal:
    def __init__(self, job_id: str, qa_version: str):
        self.job_id = job_id
        self.root = job_progress_dir(job_id)
        self.qa_version = qa_version
        self.plan = self.root / "plan.json"
        self.resuming = self.root.is_dir()
        try:
            plan = _read(self.plan)
            self.seeds = {int(k): v for k, v in plan["seeds"].items()}
            self.cache_digests = plan.get("cache_digests", {})
        except (OSError, ValueError, KeyError, TypeError, AttributeError):
            self.seeds = {}
            self.cache_digests = {}

    def begin(self, cache, cache_dir):
        """Freeze even future cache hits/misses before the first shared cache write."""
        if self.plan.is_file():
            return
        self.root.mkdir(parents=True, exist_ok=True)
        stale = {ch.index for ch in cache.stale_qa}
        for idx, take in cache.cached_takes.items():
            if idx not in cache.pinned_ids:  # pins are independently checked by input_id
                self.save(idx, "cached", take, scored=idx not in stale)
        for idx, take in cache.prev_takes.items():
            self.save(idx, "prev", take, scored=True)
        self.cache_digests = {sig: _cache_digest(cache_dir, sig) for sig in set(cache.signatures.values())}
        _commit(self.plan, {"seeds": {str(i): seed for i, seed in cache.resynth_seed_bump.items()},
                            "cache_digests": self.cache_digests})

    def can_publish(self, cache_dir, sig):
        """Resume from private takes without reverting a later shared re-read."""
        if not self.resuming:
            return True
        current = _cache_digest(cache_dir, sig)
        if current is None or current == self.cache_digests.get(sig):
            return True
        # A partial cue can be re-ranked on resume. The JSON commits ownership
        # with the take, even if the process died before another journal write.
        try:
            meta = json.loads((cache_dir / f"{sig}.json").read_bytes())
        except (OSError, ValueError, RecursionError):  # deep nesting exhausts the decoder (VV2-040)
            return False
        return isinstance(meta, dict) and meta.get("job_id") == self.job_id

    def save(self, index: int, slot: int | str, take: CandidateTake, *, scored: bool):
        folder = self.root / str(index)
        folder.mkdir(parents=True, exist_ok=True)
        samples = np.ascontiguousarray(take.samples, dtype=np.float32)
        digest = hashlib.sha256(samples).hexdigest()
        # Scoring normally changes only the metadata. A different waveform must
        # not invalidate the previous commit if the process stops between replaces.
        wav = folder / f"{slot}-{digest}.wav"
        if not scored or not wav.is_file():
            tmp = folder / f"{uuid4().hex}.wav.tmp"
            try:
                sf.write(tmp, samples, take.sample_rate, format="WAV", subtype="FLOAT")
                tmp.replace(wav)
            finally:
                tmp.unlink(missing_ok=True)
        attrs = {f.name: getattr(take, f.name) for f in fields(take) if f.name != "samples"}
        _commit(folder / f"{slot}.json", dict(samples=digest, take=attrs, qa=qa_details(take),
                                              scored=scored, version=self.qa_version))

    def load(self, index: int, slot: int | str) -> tuple[CandidateTake, bool] | None:
        if not self.resuming:
            return None
        folder = self.root / str(index)
        try:
            meta = _read(folder / f"{slot}.json")
            digest = meta["samples"]
            if len(digest) != 64 or not all(c in "0123456789abcdef" for c in digest):
                return None
            samples, sr = sf.read(folder / f"{slot}-{digest}.wav", dtype="float32")
            if (not len(samples) or samples.ndim != 1 or sr != meta["take"]["sample_rate"]
                    or hashlib.sha256(samples).hexdigest() != digest):
                return None
            take = CandidateTake(samples=samples, **meta["take"])
            restore_qa_details(take, meta["qa"])
            return take, meta["scored"] and meta["version"] == self.qa_version
        except (OSError, RuntimeError, ValueError, TypeError, KeyError, AttributeError):
            return None
