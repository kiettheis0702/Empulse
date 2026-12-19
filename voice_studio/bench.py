"""One scoring path for Studio manifests and external WAVs. Vietnamese determines the score."""
from __future__ import annotations

import hashlib
import json
import statistics as st
from dataclasses import asdict, dataclass, field
from datetime import datetime
from html import escape
from pathlib import Path

import numpy as np
import soundfile as sf

from vidgen.voice_card import Tuning, atomic_json, load_card, save_card

from .bank import held_out_paths
from .bench_set import BenchItem
from .config import check_hardware
from .engines.base import CandidateTake, SynthesisConfig
from .enroll import VoiceProfile
from .naturalness import get_scorer
from .pipeline import VoiceStudioPipeline
from .prosody import inter_sentence_pauses, prosody_stats
from .qa import PronunciationReranker, normalize_for_compare
from .speaker import get_speaker_encoder

VERSION = "bench-vi-v1"


@dataclass
class BenchConfig:
    engine: str = "voxcpm2"
    steps: int = 24
    cfg_scale: float | None = None
    temperature: float = .78
    pause_scale: float = 1.
    prompt_style: str | None = None
    candidates: int = 2
    top_k: int = 25
    naturalness_rerank: bool = False

    @classmethod
    def from_tuning(cls, t: Tuning):
        return cls(t.engine, t.steps, t.cfg_scale, t.temperature,
                   1. if t.pause_scale_studio is None else t.pause_scale_studio,
                   t.prompt_style, t.candidates, t.top_k)

    def synthesis(self, seed):
        return SynthesisConfig(engine=self.engine, inference_timesteps=self.steps, cfg_scale=self.cfg_scale,
                               temperature=self.temperature, top_k=self.top_k, pause_scale=self.pause_scale,
                               prompt_style=self.prompt_style, candidates_per_chunk=self.candidates,
                               naturalness_rerank=self.naturalness_rerank, base_seed=seed)


def config_id(cfg):
    return hashlib.sha1(json.dumps(asdict(cfg), sort_keys=True).encode()).hexdigest()[:8]


@dataclass
class BenchResult:
    voice_id: str
    config: BenchConfig = field(default_factory=BenchConfig)
    seeds: list[int] = field(default_factory=list)
    per_item: list[dict] = field(default_factory=list)
    vi_err_per_1k: float = 0.
    nat_mean: float | None = None
    sim_mean: float | None = None
    sim_kind: str = "none"
    final_fall_mae: float | None = None
    pause_median_s: float = 0.
    en_err_per_1k: float = 0.
    composite: float = 0.
    seed_std: dict = field(default_factory=dict)
    out_dir: Path = Path(".")
    scorer: str = "none"

    def data(self):
        return {**asdict(self), "out_dir": str(self.out_dir)}

    def summary(self):
        d = self.data()
        del d["per_item"]
        return dict(d, version=VERSION, date=datetime.now().astimezone().isoformat(),
                    report=str(self.out_dir / "index.html"))

    @classmethod
    def read(cls, path, index=None):
        data = json.loads(path.read_text(encoding="utf-8"))
        if index is not None:
            data = data[index]
        data["config"] = BenchConfig(**data["config"])
        data["out_dir"] = Path(data["out_dir"])
        return cls(**data)


def composite_score(r: BenchResult) -> float:
    values = [(.40, 1 - r.vi_err_per_1k / 20)]
    if r.nat_mean is not None:
        values.append((.30, (r.nat_mean-1) / 4))
    if r.sim_mean is not None:
        values.append((.20, (r.sim_mean-.5) / .4))
    if r.final_fall_mae is not None:
        values.append((.10, 1 - r.final_fall_mae / 3))
    return 100 * sum(w * min(1, max(0, v)) for w, v in values) / sum(w for w, _ in values)


def _aggregate(result, rows):
    vi = [r for r in rows if r["vi"]]

    def error_rate(group):
        count = sum(r["weight"]*r["syllables"] for r in group)
        return 1000 * sum(r["weight"]*r["errors"] for r in group) / count if count else 0.

    def mean(field):
        samples = [(r["weight"], r[field]) for r in vi if r[field] is not None]
        if samples:
            return sum(w*x for w, x in samples) / sum(w for w, _ in samples)

    result.vi_err_per_1k = error_rate(vi)
    result.en_err_per_1k = error_rate([r for r in rows if not r["vi"]])
    result.nat_mean, result.sim_mean = mean("naturalness"), mean("similarity")
    result.final_fall_mae = mean("fall_error")
    result.pause_median_s = st.median([r["gap"] for r in vi if r["gap"] is not None] or [0.])
    result.composite = composite_score(result)
    return result


def _reference(voice_id):
    profile = VoiceProfile.load(voice_id)
    held = held_out_paths(profile)
    refs = held or [Path(profile.reference_wav)]
    encoder = get_speaker_encoder()
    embeddings, falls = [], []
    for path in refs:
        if not path.is_file():
            continue
        audio, sr = sf.read(path, dtype="float32")
        if audio.ndim == 2:
            audio = audio.mean(axis=1)
        if encoder is not None:
            embeddings.append(encoder.embed(audio, sr))
        if held:
            falls.append(prosody_stats(audio, sr, syllables=0).final_fall_st)
    emb = None
    if embeddings:
        emb = np.mean(embeddings, axis=0)
        emb /= max(float(np.linalg.norm(emb)), 1e-8)
    kind = ("held_out" if held else "reference") if embeddings else "none"
    return encoder, emb, kind, st.median(falls or [.5])


def _measure(result, items, runs):
    encoder, ref, result.sim_kind, target = _reference(result.voice_id)
    scorer = get_scorer()
    result.scorer = getattr(scorer, "backend", "none")
    by_seed = []
    for seed, manifest in zip(result.seeds, runs, strict=True):
        rows = []
        paths = [Path(manifest["scenes"][it.id]["audio"]) for it in items]
        scores = scorer.score_files(paths)
        chunks = manifest["chunks"]
        spans = manifest.get("chunk_spans", [])
        gaps = []
        if spans:
            audio, sr = sf.read(manifest["audio"]["wav"], dtype="float32")
            bounds = []
            for it in items:
                ss = [s for s in spans if s["scene_id"] == it.id]
                bounds.append((ss[0]["start_sec"], ss[-1]["end_sec"]))
            gaps = inter_sentence_pauses(audio, sr, bounds)
        for j, (it, path, nat) in enumerate(zip(items, paths, scores, strict=True)):
            group = [c for c in chunks if c["scene_id"] == it.id]
            if not group:
                raise ValueError(f"Thiếu đoạn {it.id}")
            n = sum(len(normalize_for_compare(c["normalized_text"]).split()) for c in group)
            if not n:
                raise ValueError(f"Thiếu lời đọc {it.id}")
            selected = [c["selected"] for c in group]
            errors = sum(t["syllable_errors"] for t in selected)
            if any("asr_text" in t and not t["asr_text"].strip() for t in selected):
                errors = max(errors, n)
            y, sr = sf.read(path, dtype="float32")
            if y.ndim == 2:
                y = y.mean(axis=1)
            stats = prosody_stats(y, sr, syllables=n)
            sim = float(np.dot(encoder.embed(y, sr), ref)) if ref is not None else None
            gap = gaps[j] if j < len(gaps) and items[j+1].vi else None
            rows.append(dict(**asdict(it), seed=seed, wav=str(path.resolve()), syllables=n, errors=errors,
                             notes=[note for t in selected for note in t.get("qa_notes", [])],
                             naturalness=nat, similarity=sim, **asdict(stats), gap=gap,
                             pause_after=group[-1].get("pause_after", 0.),
                             fall_error=abs(stats.final_fall_st-target) if stats.f0_median_hz else None))
        by_seed.append(_aggregate(BenchResult(result.voice_id), rows))
        result.per_item.extend(rows)
    for key in ("vi_err_per_1k", "nat_mean", "sim_mean", "composite"):
        values = [getattr(r, key) for r in by_seed if getattr(r, key) is not None]
        if values:
            result.seed_std[key] = st.pstdev(values)
    return _aggregate(result, result.per_item)


def run_bench(voice_id: str, config: BenchConfig, items: list[BenchItem], *,
              seeds=(42, 1337), out_dir: Path) -> BenchResult:
    if not seeds or not items or len(set(seeds)) != len(seeds) or not any(it.vi for it in items):
        raise ValueError("Cần seed khác nhau và câu tiếng Việt")
    runs = []
    pipe = VoiceStudioPipeline()
    for seed in seeds:
        check_hardware(8)
        job = pipe.synthesize(voice=voice_id, config=config.synthesis(seed),
                              scenes=[(it.id, it.text) for it in items], use_take_cache=True,
                              out_dir=out_dir.resolve() / str(seed), progress_cb=lambda s: print(s, flush=True))
        runs.append(json.loads(job.manifest_path.read_text(encoding="utf-8")))
    return _measure(BenchResult(voice_id, config, list(seeds), out_dir=out_dir), items, runs)


def score_external_wavs(voice_id, wav_dir, items):
    from .chunker import ProsodicChunker
    chunker, qa = ProsodicChunker(), PronunciationReranker()
    chunker.normalizer.set_voice_lexicon(VoiceProfile.load(voice_id).dir / "lexicon.json")
    media, chunks = {}, []
    check_hardware(8)
    try:
        for item in items:
            path = wav_dir / f"{item.id}.wav"
            y, sr = sf.read(path, dtype="float32")
            if y.ndim == 2:
                y = y.mean(axis=1)
            chunk = chunker.chunk_text(item.text, auto_en=True)[0]
            chunk.normalized = chunker.normalizer.normalize(item.text, auto_en=True)
            expected = chunk.normalized.voxcpm_text
            chunk.syllable_estimate = len(normalize_for_compare(expected).split())
            take = CandidateTake(0, 0., y, sr, len(y)/sr, 0., "external")
            qa.score_candidates(chunk, [take])
            media[item.id] = {"audio": str(path)}
            chunks.append(dict(scene_id=item.id, normalized_text=expected,
                               selected=dict(syllable_errors=take.syllable_errors, qa_notes=take.qa_notes,
                                             asr_text=take.asr_text)))
    finally:
        qa.unload()
    r = BenchResult(voice_id, BenchConfig(engine="external"), [0], out_dir=wav_dir)
    return _measure(r, items, [dict(scenes=media, chunks=chunks)])


def save_full_bench(result, root, *, quick):
    card = load_card(root, result.voice_id, strict=True)
    if quick or result.config != BenchConfig.from_tuning(card.tuning):
        return False
    card.bench = {**{k: v for k, v in card.bench.items() if k in ("pack_id", "chosen_pause_scale")},
                  **result.summary()}
    save_card(root, card)
    return True


def write_bench_report(results, out_dir):
    atomic_json(out_dir / "report.json", [r.data() for r in results])
    def fmt(value):
        return "Không đo" if value is None else f"{value:.2f}"

    page = ['''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Đo giọng tiếng Việt</title><style>
body{background:#f3f5f8;color:#12161d;font:15px/1.55 "Segoe UI",sans-serif;margin:4vw}
table{border-collapse:collapse;background:white;width:100%}th,td{padding:12px;border-bottom:1px solid #d4dbe5;text-align:left}
th{background:#e8ecf2}td:last-child{text-align:right;font-variant-numeric:tabular-nums}
small{color:#2546a8}audio{max-width:100%;height:38px}h1{font-size:26px}
@media(max-width:760px){td,tr{display:block}thead{display:none}td:last-child{text-align:left}}
</style><h1>Đo giọng tiếng Việt</h1>''']
    for result in results:
        page.append(f"<h2>{escape(result.voice_id)} · {escape(result.config.engine)} · {result.composite:.2f}/100</h2>"
                    f"<p>Lỗi trên 1.000 âm tiết Việt {result.vi_err_per_1k:.2f} · MOS {fmt(result.nat_mean)} · "
                    f"ECAPA {fmt(result.sim_mean)} ({result.sim_kind}) · Lỗi song ngữ {result.en_err_per_1k:.2f}</p>"
                    "<table><thead><tr><th>Câu đọc</th><th>Bản thu</th><th>Lỗi · MOS · Độ rơi</th></tr></thead><tbody>")
        for item_id in dict.fromkeys(r["id"] for r in result.per_item):
            rows = [r for r in result.per_item if r["id"] == item_id]
            first = rows[0]
            page.append(f'<tr><td><small>{escape(first["group"])} / {escape(item_id)}</small><br>{escape(first["text"])}</td><td>')
            for r in rows:
                url = Path(r["wav"]).resolve().as_uri()
                page.append(f'<div>{r["seed"]} <audio controls preload="none" aria-label="{item_id} {r["seed"]}" src="{escape(url)}"></audio></div>')
            page.append("</td><td>")
            for r in rows:
                page.append(f'<div>{r["errors"]:g} · {fmt(r["naturalness"])} · {fmt(r["final_fall_st"])} st</div>')
                page.append(escape(" ".join(r["notes"])))
            page.append("</td></tr>")
        page.append("</tbody></table>")
    dest = out_dir / "index.html"
    dest.write_text("".join(page) + "</html>", encoding="utf-8")
    return dest
