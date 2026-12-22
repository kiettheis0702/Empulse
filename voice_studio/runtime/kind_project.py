"""Render only changed chunks. Publish by replacing the active manifest last."""
from __future__ import annotations

from contextlib import nullcontext
from dataclasses import asdict
from typing import Literal
from uuid import uuid4

import numpy as np
import soundfile as sf
from pydantic import BaseModel, ConfigDict, Field, model_validator

from voicecard.terms import load_terms

from .. import ids, project_plan as pp
from ..normalizer import VietnameseTextNormalizer
from ..selections.runs import publish
from ..align import ChunkForcedAligner, export_srt
from ..mastering import ChunkSpanTiming, STYLE_PRESET_DEFAULTS, _apply_pitch_preserving_tempo, master_wav_broadcast
from .errors import check_cancelled
from .kinds import JobContext, JobKind, register

SR = 48000


class ProjectRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    client_request_id: str = Field(pattern=r"\S")
    kind: Literal["project"]
    slug: str = Field(pattern=pp.SLUG)
    plan_id: str = Field(pattern=r"^[a-f0-9]{64}$")
    locked: bool = False
    voice: str | None = Field(None, pattern=r"^[\w][\w .-]*$")
    terms: dict | None = None
    packs: list[str] | None = None

    @model_validator(mode="after")
    def _snapshot_readings(self):
        if self.terms is None or self.packs is None:
            try:
                voice = pp.read(pp.project_path(self.slug)).get("voice") or {}
                if not isinstance(voice, dict):
                    raise ValueError
            except (OSError, ValueError, AttributeError):
                raise ValueError("Không đọc được dự án. Hãy kiểm tra lại.") from None
            if self.terms is None:
                self.terms = voice.get("terms")
            if self.packs is None:
                self.packs = voice.get("packs", [])
        load_terms(self.terms, self.packs)
        return self


def _generate(ctx, plan, run):
    indexes = [i for i, line in enumerate(plan.lines()) if line["action"] == "resynth"]
    if not indexes:
        return
    result = ctx.pipeline.synthesize(
        voice=plan.view["voice"], config=plan.config, out_dir=run / "generated",
        project=plan.view["slug"], terms=plan.terms,
        selected_chunks=[plan.chunks[i] for i in indexes],
        cancel_check=ctx.cancelled, progress_event=ctx.progress,
    )
    # The library fills missing parent MP3/review links from nested manifests.
    # This private batch contains only the replacements, never the full programme.
    batch = result.manifest_path
    if not batch.resolve().is_relative_to(run / "generated"):
        raise ValueError("Kết quả không thuộc lần tạo hiện tại.")
    fresh = pp.read(batch)
    batch.replace(batch.with_name("batch.json"))
    if len(fresh["chunks"]) != len(indexes):
        raise ValueError("Thiếu câu mới.")
    for index, item in zip(indexes, fresh["chunks"]):
        selected = dict(item["selected"])
        selected["needs_review"] = item["index"] in fresh.get("qa_summary", {}).get("needs_review_chunks", [])
        if item["normalized_text"] != plan.chunks[index].normalized.voxcpm_text:
            raise ValueError("Lời mới không khớp.")
        wav = pp.existing_wav(batch.parent, selected)
        plan.sources[index] = wav, selected, plan.sources[index][2]
    plan.previous["voice_profile"] = fresh["voice_profile"]


def _read_audio(wav):
    if not wav:
        raise ValueError("Thiếu tệp giọng.")
    samples, rate = sf.read(wav, always_2d=True, dtype="float32")
    if not len(samples) or not np.isfinite(samples).all():
        raise ValueError("Tệp giọng không hợp lệ.")
    samples = samples.mean(axis=1)
    if rate != SR:
        from scipy.signal import resample_poly
        samples = resample_poly(samples, SR, rate)
    return samples


def _assemble(ctx, plan, folder, run):
    chunks, spans, scenes, review = [], [], {}, []
    master = run / "voice_48k.wav"
    raw = run / "assembled.wav"
    locked = plan.view["locked"]
    tempo = plan.config.tempo
    if tempo == 1:
        tempo = STYLE_PRESET_DEFAULTS[plan.config.style_preset]["tempo"]
    with sf.SoundFile(raw, "w", SR, 1, subtype="PCM_24") as stream:
        for sc in plan.view["scenes"]:
            check_cancelled(ctx.cancelled)
            start = round(sc["start"] * SR) if locked else stream.tell()
            stop = round(sc["end"] * SR)
            # build.json stores four decimals. Round-off can overlap by a few samples.
            if locked and 0 < stream.tell() - start <= 5:
                start = stream.tell()
            if locked and (stop <= start or start < stream.tell()):
                raise ValueError("Thiếu mốc hoặc cảnh chồng nhau.")
            if start > stream.tell():
                stream.write(np.zeros(start - stream.tell(), dtype="float32"))
            for j, line in enumerate(sc["lines"]):
                check_cancelled(ctx.cancelled)
                i = len(chunks)
                ctx.progress(dict(stage="assembling", done=i, total=len(plan.chunks)))
                ch = plan.chunks[i]
                wav, selected, fields = plan.sources[i]
                samples = _read_audio(wav)
                selected = {**selected, "file": wav.relative_to(folder).as_posix() if wav.is_relative_to(folder)
                            else str(wav), "duration_sec": len(samples) / SR}
                if selected.get("needs_review") or (line["action"] != "resynth" and line["needs_review"]):
                    review.append(i)
                speed = tempo * ch.tempo_mul
                if speed > 1.12 and i not in review:
                    review.append(i)
                samples = _apply_pitch_preserving_tempo(samples, SR, speed)
                if ch.overlap_prev_sec:
                    raise ValueError("Chưa hỗ trợ chồng lời trong bản ghép dự án.")
                stream.write(np.zeros(round(ch.lead_pause_sec * SR), dtype="float32"))
                t0 = stream.tell()
                if locked and t0 + len(samples) > stop:
                    raise ValueError("Lời vượt mốc hình. Hãy rút ngắn lời.")
                stream.write(samples * 10 ** (ch.gain_db / 20))
                t1 = stream.tell()
                pause = round(fields["pause_after"] * SR)
                if locked and j == len(sc["lines"]) - 1:
                    pause = stop - t1
                stream.write(np.zeros(pause, dtype="float32"))
                spans.append(ChunkSpanTiming(i, sc["id"], ch.raw_text, fields["normalized_text"],
                                             t0 / SR, t1 / SR, pause / SR, ch.voice_id or plan.view["voice"]))
                tid = ids.take_id(wav, pp.root()) if hasattr(ids, "take_id") else None
                chunks.append(dict(index=i, scene_id=sc["id"], line_id=line["line_id"], take_id=tid,
                                   raw_text=ch.raw_text, selected=selected, **fields))
            if locked and stream.tell() < stop:
                stream.write(np.zeros(stop - stream.tell(), dtype="float32"))
            if locked and stream.tell() != stop:
                raise ValueError("Sai mốc cảnh.")
            scenes[sc["id"]] = dict(start=start / SR, duration=(stream.tell() - start) / SR)
        frames = stream.tell()
    check_cancelled(ctx.cancelled)
    if plan.config.master_audio:
        master_wav_broadcast(raw, master, expected_samples=frames, style_preset=plan.config.style_preset)
        raw.unlink()
    else:
        raw.replace(master)
    if not frames or sf.info(master).frames != frames:
        raise ValueError("Thiếu âm thanh bản ghép.")
    normalizer = VietnameseTextNormalizer(project=plan.view["slug"], terms=plan.terms)
    normalizer.set_voice_lexicon(pp.root() / "voices" / plan.view["voice"] / "lexicon.json")
    words = ChunkForcedAligner().align_assembled(master, spans, use_whisper_words=False, use_ctc=False,
                                                normalizer=normalizer)
    srt = run / "voice.srt"
    export_srt(words, srt)
    if not srt.stat().st_size:
        raise ValueError("Thiếu phụ đề.")
    # Keep the CLI scene export contract for consumers that stitch picture and sound.
    (run / "scenes").mkdir()
    with sf.SoundFile(master) as audio:
        for sid, scene in scenes.items():
            check_cancelled(ctx.cancelled)
            start = scene["start"]
            count = round(scene["duration"] * SR)
            if not count:
                continue
            audio.seek(round(start * SR))
            path = run / "scenes" / f"{sid}.wav"
            sf.write(path, audio.read(count, dtype="float32"), SR, subtype="PCM_16")
            if sf.info(path).frames != count:
                raise ValueError("Tệp cảnh chưa đủ.")
            scene.update(audio=str(path), words=[dict(text=w.text, t0=w.t0-start, t1=w.t1-start)
                                                 for w in words if w.scene_id == sid])
    return dict(kind="project", project_slug=plan.view["slug"], run_id=run.name, locked=locked,
                engine=plan.config.engine, voice_profile=plan.previous.get("voice_profile") or
                {"voice_id": plan.view["voice"]},
                config=asdict(plan.config), scenes=scenes, chunks=chunks, chunk_spans=[asdict(s) for s in spans],
                words=[asdict(w) for w in words], qa_summary=dict(chunks=len(chunks), needs_review_chunks=review),
                audio=dict(wav=str(master), srt=str(srt), duration_sec=frames / SR, sample_rate=SR,
                           mastered=plan.config.master_audio))


def _register(plan, manifest, hid, folder, store):
    if not store:
        return
    slug = plan.view["slug"]
    known = {t["take_id"] for t in store.takes(project_id=slug)}
    for item in manifest["chunks"]:
        if item["take_id"] in known:
            continue
        selected = item["selected"]
        wav = folder / selected["file"]
        if store.asset(ids.asset_id(wav, pp.root())):
            continue
        scope = dict(project_id=slug, scene_id=item["scene_id"], line_id=item["line_id"])
        store.register_take(wav, run_id=manifest["run_id"], text=item["raw_text"], scope=scope,
                            history_id=hid, engine=manifest["engine"], voice_id=item["style"][0],
                            cache_key=selected.get("cache_key"),
                            duration_sec=selected["duration_sec"], qa=dict(
                                needs_review=item["index"] in manifest["qa_summary"]["needs_review_chunks"],
                                audio_flags=selected.get("audio_flags", []), mismatches=selected.get("mismatches", [])))
    store.update_lines(slug, plan.scope_rows())


def run_project(ctx: JobContext):
    req = ctx.request
    slug = req["slug"]
    options = dict(locked=req.get("locked", False), voice=req.get("voice"),
                   terms=req.get("terms"), packs=req.get("packs"))
    plan = pp.plan(slug, **options)
    if plan.view["blocked"] or not plan.config or not plan.chunks or plan.view["plan_id"] != req["plan_id"]:
        raise ValueError("Hãy chọn giọng và xem lại kế hoạch.")
    ctx.configure(plan.resolved)
    check_cancelled(ctx.cancelled)
    folder = pp.output(slug)
    run = folder / "runs" / uuid4().hex
    if run.resolve() != run:
        raise ValueError
    run.mkdir(parents=True)
    _generate(ctx, plan, run)
    manifest = _assemble(ctx, plan, folder, run)
    hid = ids.history_id(run / "manifest.json", pp.root() / "outputs")
    with pp.WRITE_LOCK:
        if pp.plan(slug, **options).view["plan_id"] != req["plan_id"]:
            raise ValueError("Dự án đã thay đổi trong lúc ghép.")
        check_cancelled(ctx.cancelled)
        store = pp.selections()
        with store.transaction() if hasattr(store, "transaction") else nullcontext():
            _register(plan, manifest, hid, folder, store)
            check_cancelled(ctx.cancelled)
            publish(folder, run, manifest, folder_relative=True, cancel_check=ctx.cancelled)
    return dict(history_id=hid, duration_sec=manifest["audio"]["duration_sec"],
                needs_review_count=len(manifest["qa_summary"]["needs_review_chunks"]))


PROJECT = register(JobKind(name="project", request_model=ProjectRequest, run=run_project, needs_gpu=True,
                           failure_message="Chưa thay bản đọc. Kiểm tra mốc, tệp giọng và xem lại kế hoạch."))
