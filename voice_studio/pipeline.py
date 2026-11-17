"""End-to-End Voice Studio Orchestrator.

Handles:
1. Resolving a saved `VoiceProfile` OR auto-enrolling ANY raw audio/video file on the fly.
2. Normalizing & prosodically chunking text or `gen-video` multi-scene `project.json`.
3. Generating Best-of-N takes on GPU (`voxcpm2` or `vieneu`), cleanly managing VRAM.
4. Running a unified single-load Whisper pass for BOTH Pronunciation Reranking AND Word Alignment.
5. Assembling with natural room-tone breaths, broadcast mastering to 48kHz/24-bit WAV + 192k MP3,
   exporting `.srt`, `manifest.json`, per-scene WAVs, and an interactive HTML review player.
"""
from __future__ import annotations

import hashlib
import html
import json
import subprocess
import time
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Callable

import soundfile as sf

from .align import AlignedWord, ChunkForcedAligner, export_srt
from .chunker import ProsodicChunker, SpeechChunk
from .config import OUTPUTS_DIR, VOICES_DIR, release_gpu_memory
from .engines.base import CandidateTake, ChunkSynthResult, SynthesisConfig
from .engines.vieneu_engine import VieNeuV3TurboEngine
from .engines.voxcpm_engine import VoxCPM2StudioEngine
from .enroll import VoiceProfile, enroll_voice, ensure_default_profiles, find_ffmpeg, slugify_voice_id
from .mastering import AssembledAudio, assemble_and_master
from .qa import PronunciationReranker


@dataclass
class StudioJobResult:
    job_dir: Path
    engine: str
    voice_id: str
    voice_name: str
    wav_path: Path
    mp3_path: Path | None
    srt_path: Path
    manifest_path: Path
    review_html_path: Path
    duration_sec: float
    mean_score: float
    mean_cer: float
    words: list[AlignedWord]
    chunk_results: list[ChunkSynthResult]
    scene_outputs: dict[str, dict]


def resolve_or_enroll_voice(
    voice_input: str | Path,
    *,
    transcript: str | None = None,
    lora_path: str | Path | None = None,
) -> VoiceProfile:
    """Accept either a registered `voice_id` OR any path to an audio/video file."""
    ensure_default_profiles()
    p = Path(voice_input)
    if p.exists() and p.is_file() and p.name != "profile.json":
        # Cache auto-enrolled ad-hoc files by path + mtime so repeated calls are instant
        sig = hashlib.sha1(f"{p.resolve()}|{p.stat().st_mtime_ns}".encode("utf-8")).hexdigest()[:8]
        auto_id = f"auto-{slugify_voice_id(p.stem)[:20]}-{sig}"
        existing = VOICES_DIR / auto_id / "profile.json"
        if existing.exists():
            prof = VoiceProfile.load(existing)
        else:
            prof = enroll_voice(
                p,
                display_name=f"{p.stem} (Auto-Cloned)",
                voice_id=auto_id,
                transcript=transcript,
                lora_path=lora_path,
            )
        if lora_path:
            prof.lora_path = str(Path(lora_path).resolve())
        return prof

    prof = VoiceProfile.load(voice_input)
    if lora_path:
        prof.lora_path = str(Path(lora_path).resolve())
    return prof


def _write_review_html(
    out_html: Path,
    *,
    title: str,
    engine: str,
    profile: VoiceProfile,
    wav_rel: str,
    mp3_rel: str | None,
    duration_sec: float,
    chunk_results: list[ChunkSynthResult],
    take_files: dict[tuple[int, int], str],
) -> None:
    e = html.escape
    rows_html: list[str] = []
    for cr in chunk_results:
        sel = cr.selected
        sel_file = take_files.get((cr.chunk_index, 0), "")
        notes = " · ".join(sel.qa_notes) if sel.qa_notes else "Khớp chữ & âm học tốt"
        badge_cls = "good" if sel.total_score >= 92 else ("warn" if sel.total_score >= 78 else "bad")

        alt_html = ""
        for a_idx, alt in enumerate(cr.alternatives, 1):
            af = take_files.get((cr.chunk_index, a_idx), "")
            if af:
                alt_html += (
                    f'<div class="alt"><span>Bản dự phòng #{a_idx} (seed {alt.seed}, điểm {alt.total_score:.1f}):</span>'
                    f'<audio controls preload="none" src="{e(af)}"></audio></div>'
                )

        rows_html.append(
            f"""
            <div class="card">
              <div class="meta">
                <span><b>Câu #{cr.chunk_index + 1}</b> {f'· Cảnh <code>{e(cr.scene_id)}</code>' if cr.scene_id else ''}</span>
                <span>Intent: <code>{e(cr.intent)}</code> · Mode: <code>{e(sel.mode_used)}</code> · Seed: <code>{sel.seed}</code> · CFG/Temp: <code>{sel.cfg_value}</code></span>
                <span class="badge {badge_cls}">Điểm lọc tự động: {sel.total_score:.1f} (CER {sel.cer_score:.3f})</span>
              </div>
              <p class="raw"><b>Kịch bản:</b> {e(cr.raw_text)}</p>
              <p class="norm"><b>Chuẩn hóa đọc:</b> {e(cr.normalized_text)}</p>
              <p class="asr"><b>Whisper đọc lại:</b> {e(sel.asr_text or '(tắt ASR)')} — <i>{e(notes)}</i></p>
              <audio controls preload="none" src="{e(sel_file)}"></audio>
              {alt_html}
            </div>
            """
        )

    master_src = mp3_rel or wav_rel
    doc = f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<style>
  body {{ font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; max-width: 960px; margin: 24px auto; padding: 0 16px; background: #f8fafc; color: #0f172a; line-height: 1.5; }}
  .hero {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 20px; margin-bottom: 20px; box-shadow: 0 2px 6px rgba(15,23,42,0.04); }}
  h1 {{ margin: 0 0 8px; font-size: 22px; }}
  .notice {{ background: #fffbeb; border-left: 4px solid #f59e0b; padding: 10px 14px; font-size: 13.5px; margin: 12px 0; border-radius: 6px; }}
  .card {{ background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 12px; }}
  .meta {{ display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 8px; }}
  .badge {{ padding: 2px 8px; border-radius: 99px; font-weight: 600; }}
  .badge.good {{ background: #dcfce7; color: #166534; }}
  .badge.warn {{ background: #fef3c7; color: #92400e; }}
  .badge.bad {{ background: #fee2e2; color: #991b1b; }}
  p {{ margin: 4px 0; font-size: 14px; }}
  .norm, .asr {{ color: #475569; font-size: 13px; }}
  audio {{ width: 100%; margin-top: 8px; height: 38px; }}
  .alt {{ margin-top: 8px; padding-top: 8px; border-top: 1px dashed #e2e8f0; font-size: 12.5px; color: #64748b; }}
  code {{ background: #f1f5f9; padding: 1px 5px; border-radius: 4px; }}
</style>
</head>
<body>
  <div class="hero">
    <h1>{e(title)}</h1>
    <p>Engine: <b>{e(engine)}</b> · Giọng clone: <b>{e(profile.display_name)}</b> (<code>{e(profile.voice_id)}</code>) · Thời lượng: <b>{duration_sec:.2f}s</b> · Chuẩn xuất: <b>48 kHz / 24-bit</b></p>
    <div class="notice">
      <b>Lưu ý duyệt chất lượng:</b> Điểm lọc ASR chỉ dùng để loại bản lỗi chữ tự động. Hãy nghe trực tiếp thanh điệu tiếng Việt, âm cuối và chỗ nối tiếng Anh để quyết định cuối cùng.
    </div>
    <p><b>Bản ghép hoàn chỉnh (Master 48 kHz):</b> (<a href="{e(wav_rel)}" download>Tải WAV 24-bit</a>{f' · <a href="{e(mp3_rel)}" download>Tải MP3 192k</a>' if mp3_rel else ''})</p>
    <audio controls src="{e(master_src)}"></audio>
  </div>
  {''.join(rows_html)}
</body>
</html>
"""
    out_html.write_text(doc, encoding="utf-8")


class VoiceStudioPipeline:
    """High-level coordinator for single-script, `gen-video` project, and A/B synthesis."""

    def __init__(self) -> None:
        self.chunker = ProsodicChunker()

    def synthesize(
        self,
        *,
        voice: str | Path,
        text: str | None = None,
        scenes: list[tuple[str, str]] | None = None,
        config: SynthesisConfig | None = None,
        out_dir: Path | None = None,
        job_name: str | None = None,
        voice_transcript: str | None = None,
        lora_path: str | Path | None = None,
        progress_cb: Callable[[str], None] | None = None,
    ) -> StudioJobResult:
        cfg = config or SynthesisConfig()
        log = progress_cb or (lambda msg: None)

        if not text and not scenes:
            raise ValueError("Cần cung cấp `text` hoặc danh sách `scenes`.")

        log("1/5 Đang nạp / chuẩn hóa hồ sơ giọng clone...")
        profile = resolve_or_enroll_voice(voice, transcript=voice_transcript, lora_path=lora_path)

        log("2/5 Đang chuẩn hóa văn bản tiếng Việt, công thức & chia nhịp hơi thở...")
        if scenes:
            chunks: list[SpeechChunk] = self.chunker.chunk_scenes(scenes, auto_en=True)
        else:
            chunks = self.chunker.chunk_text(text or "", auto_en=True)
        if not chunks:
            raise ValueError("Kịch bản sau chuẩn hóa không có nội dung để đọc.")

        stamp = time.strftime("%Y%m%d-%H%M%S")
        slug = slugify_voice_id(job_name or f"{cfg.engine}-{profile.voice_id}-{stamp}")
        job_dir = Path(out_dir) if out_dir else (OUTPUTS_DIR / slug)
        takes_dir = job_dir / "takes"
        takes_dir.mkdir(parents=True, exist_ok=True)

        # Stage 2 & 3: Closed-Loop Self-Healing when VRAM >= 7.2 GiB, else sequential safe mode
        from .config import check_hardware

        hw_now = check_hardware(min_free_ram_gib=3.0)
        closed_loop = bool(cfg.enable_asr_rerank and hw_now.cuda_available and hw_now.free_vram_gib >= 7.2)

        reranker = PronunciationReranker()
        aligner = ChunkForcedAligner()
        raw_takes_by_chunk: list[list[CandidateTake]] = []
        n_cand = max(1, int(cfg.candidates_per_chunk))
        max_heal_tries = max(n_cand, 4) if closed_loop else n_cand

        try:
            if closed_loop:
                log(
                    f"3/5 Chế độ Closed-Loop Self-Healing ({cfg.engine} + Whisper song song, VRAM trống {hw_now.free_vram_gib:.1f} GiB)..."
                )
                reranker.load()
                aligner._asr = reranker._asr
            else:
                log(f"3/5 Đang tổng hợp giọng bằng engine '{cfg.engine}' ({len(chunks)} câu × {n_cand} ứng viên)...")

            if cfg.engine == "voxcpm2":
                engine_v = VoxCPM2StudioEngine(lora_path=profile.lora_path)
                try:
                    engine_v.load()
                    for ch in chunks:
                        cands: list[CandidateTake] = []
                        for k in range(max_heal_tries):
                            if k >= n_cand:
                                best_so_far = min(t.cer_score for t in cands)
                                if best_so_far <= 0.015:
                                    break
                                log(f"  ↻ [Self-Heal VoxCPM2] Câu {ch.index + 1} còn lệch chữ (CER={best_so_far:.3f}), thử lại seed mới #{k + 1}...")
                            seed_k = cfg.base_seed + ch.index * 31 + k * 97
                            base_c = cfg.cfg_scale or ch.recommended_cfg
                            offsets = (0.0, -0.12, 0.10, -0.20)
                            cfg_k = round(max(1.45, base_c + offsets[k % len(offsets)]), 2)
                            log(f"  [VoxCPM2] Câu {ch.index + 1}/{len(chunks)} · take {k + 1}...")
                            tk = engine_v.synthesize_take(ch, profile, cfg, seed=seed_k, cfg_override=cfg_k)
                            if closed_loop:
                                reranker.score_candidates(ch, [tk], use_asr=True)
                            cands.append(tk)
                        raw_takes_by_chunk.append(cands)
                finally:
                    engine_v.unload()
            elif cfg.engine == "vieneu":
                engine_n = VieNeuV3TurboEngine()
                try:
                    engine_n.load()
                    for ch in chunks:
                        cands = []
                        for k in range(max_heal_tries):
                            if k >= n_cand:
                                best_so_far = min(t.cer_score for t in cands)
                                if best_so_far <= 0.015:
                                    break
                                log(f"  ↻ [Self-Heal VieNeu] Câu {ch.index + 1} còn lệch chữ (CER={best_so_far:.3f}), thử lại seed mới #{k + 1}...")
                            seed_k = cfg.base_seed + ch.index * 31 + k * 97
                            temps = (cfg.temperature, max(0.65, cfg.temperature - 0.08), min(0.88, cfg.temperature + 0.06), 0.72)
                            temp_k = temps[k % len(temps)]
                            log(f"  [VieNeu-v3-Turbo] Câu {ch.index + 1}/{len(chunks)} · take {k + 1}...")
                            tk = engine_n.synthesize_take(ch, profile, cfg, seed=seed_k, temp_override=temp_k)
                            if closed_loop:
                                reranker.score_candidates(ch, [tk], use_asr=True)
                            cands.append(tk)
                        raw_takes_by_chunk.append(cands)
                finally:
                    engine_n.unload()
            else:
                raise ValueError(f"Engine '{cfg.engine}' không hợp lệ (hỗ trợ 'voxcpm2' | 'vieneu').")

            chunk_results: list[ChunkSynthResult] = []
            take_files: dict[tuple[int, int], str] = {}

            if cfg.enable_asr_rerank and not closed_loop:
                log("4/5 Đang kiểm tra phát âm & thanh điệu bằng Whisper-large-v3-turbo...")
                reranker.load()
                aligner._asr = reranker._asr

            for ch, cands in zip(chunks, raw_takes_by_chunk):
                ranked = (
                    sorted(cands, key=lambda t: (t.total_score, -t.cer_score, -t.duration_sec), reverse=True)
                    if closed_loop
                    else reranker.score_candidates(ch, cands, use_asr=cfg.enable_asr_rerank)
                )
                selected = ranked[0]
                alts = ranked[1:]
                cr = ChunkSynthResult(
                    chunk_index=ch.index,
                    scene_id=ch.scene_id,
                    raw_text=ch.raw_text,
                    normalized_text=ch.normalized.voxcpm_text,
                    intent=ch.intent,
                    pause_after=ch.pause_after,
                    selected=selected,
                    alternatives=alts,
                )
                chunk_results.append(cr)

                sel_path = takes_dir / f"chunk_{ch.index:03d}_best_seed{selected.seed}.wav"
                sf.write(str(sel_path), selected.samples, selected.sample_rate, subtype="PCM_24")
                take_files[(ch.index, 0)] = f"takes/{sel_path.name}"
                for a_idx, alt in enumerate(alts, 1):
                    alt_path = takes_dir / f"chunk_{ch.index:03d}_alt{a_idx}_seed{alt.seed}.wav"
                    sf.write(str(alt_path), alt.samples, alt.sample_rate, subtype="PCM_24")
                    take_files[(ch.index, a_idx)] = f"takes/{alt_path.name}"

            log("5/5 Đang ghép nối hơi thở, mastering 48 kHz & căn mốc từng từ (Forced Alignment)...")
            master_wav = job_dir / "voice_48k.wav"
            assembled: AssembledAudio = assemble_and_master(
                chunk_results,
                profile,
                master_wav,
                pause_scale=cfg.pause_scale,
                master_audio=cfg.master_audio,
                also_mp3=True,
            )

            words = aligner.align_assembled(
                assembled.wav_path,
                assembled.chunk_spans,
                use_whisper_words=cfg.enable_asr_rerank,
            )
        finally:
            aligner._asr = None
            reranker.unload()

        srt_path = export_srt(words, job_dir / "subtitles.srt")

        # Export per-scene cut WAVs + relative word timings if `scenes` were supplied (gen-video ready!)
        scene_outputs: dict[str, dict] = {}
        if scenes:
            scenes_dir = job_dir / "scenes"
            scenes_dir.mkdir(parents=True, exist_ok=True)
            ffmpeg = find_ffmpeg()
            for sid, _nar in scenes:
                sc_spans = [sp for sp in assembled.chunk_spans if sp.scene_id == sid]
                if not sc_spans:
                    continue
                cut0 = max(0.0, sc_spans[0].start_sec - 0.04)
                cut1 = min(assembled.duration_sec, sc_spans[-1].end_sec + 0.08)
                sc_wav = scenes_dir / f"{sid}.wav"
                subprocess.run(
                    [
                        ffmpeg, "-v", "error", "-y",
                        "-ss", f"{cut0:.3f}", "-to", f"{cut1:.3f}",
                        "-i", str(assembled.wav_path),
                        "-c:a", "pcm_s16le", str(sc_wav),
                    ],
                    check=True,
                )
                sc_words = [
                    {
                        "text": w.text,
                        "t0": round(max(0.0, w.t0 - cut0), 3),
                        "t1": round(max(0.01, w.t1 - cut0), 3),
                    }
                    for w in words
                    if w.scene_id == sid
                ]
                scene_outputs[sid] = {
                    "audio": str(sc_wav),
                    "duration": round(cut1 - cut0, 3),
                    "words": sc_words,
                }

        mean_score = round(
            sum(cr.selected.total_score for cr in chunk_results) / max(1, len(chunk_results)), 2
        )
        mean_cer = round(
            sum(cr.selected.cer_score for cr in chunk_results) / max(1, len(chunk_results)), 4
        )

        review_html = job_dir / "review.html"
        _write_review_html(
            review_html,
            title=f"ViVoice Studio · {profile.display_name} ({cfg.engine})",
            engine=cfg.engine,
            profile=profile,
            wav_rel=assembled.wav_path.name,
            mp3_rel=assembled.mp3_path.name if assembled.mp3_path else None,
            duration_sec=assembled.duration_sec,
            chunk_results=chunk_results,
            take_files=take_files,
        )

        manifest_data = {
            "engine": cfg.engine,
            "voice_profile": {
                "voice_id": profile.voice_id,
                "display_name": profile.display_name,
                "prompt_wav": profile.prompt_wav,
                "prompt_text": profile.prompt_text,
                "lora_path": profile.lora_path,
            },
            "config": asdict(cfg),
            "audio": {
                "wav": str(assembled.wav_path),
                "mp3": str(assembled.mp3_path) if assembled.mp3_path else None,
                "srt": str(srt_path),
                "sample_rate": assembled.sample_rate,
                "duration_sec": assembled.duration_sec,
                "peak": assembled.peak,
                "clipped_samples": assembled.clipped_samples,
                "mastered": assembled.mastered,
            },
            "qa_summary": {
                "chunks": len(chunk_results),
                "mean_score": mean_score,
                "mean_cer": mean_cer,
                "note": "ASR scores filter misread candidates only; human listening review is authoritative.",
            },
            "chunks": [
                {
                    "index": cr.chunk_index,
                    "scene_id": cr.scene_id,
                    "raw_text": cr.raw_text,
                    "normalized_text": cr.normalized_text,
                    "intent": cr.intent,
                    "pause_after": cr.pause_after,
                    "selected": {
                        "seed": cr.selected.seed,
                        "cfg_value": cr.selected.cfg_value,
                        "duration_sec": cr.selected.duration_sec,
                        "generation_sec": cr.selected.generation_sec,
                        "mode_used": cr.selected.mode_used,
                        "asr_text": cr.selected.asr_text,
                        "cer_score": cr.selected.cer_score,
                        "total_score": cr.selected.total_score,
                        "qa_notes": cr.selected.qa_notes,
                        "file": take_files.get((cr.chunk_index, 0)),
                    },
                }
                for cr in chunk_results
            ],
            "words": [asdict(w) for w in words],
            "scenes": scene_outputs,
        }
        manifest_path = job_dir / "manifest.json"
        manifest_path.write_text(json.dumps(manifest_data, ensure_ascii=False, indent=2), encoding="utf-8")
        release_gpu_memory()

        return StudioJobResult(
            job_dir=job_dir,
            engine=cfg.engine,
            voice_id=profile.voice_id,
            voice_name=profile.display_name,
            wav_path=assembled.wav_path,
            mp3_path=assembled.mp3_path,
            srt_path=srt_path,
            manifest_path=manifest_path,
            review_html_path=review_html,
            duration_sec=assembled.duration_sec,
            mean_score=mean_score,
            mean_cer=mean_cer,
            words=words,
            chunk_results=chunk_results,
            scene_outputs=scene_outputs,
        )

    def synthesize_project(
        self,
        project_json_path: str | Path,
        *,
        voice: str | Path = "empire-nam",
        config: SynthesisConfig | None = None,
        out_dir: Path | None = None,
        progress_cb: Callable[[str], None] | None = None,
    ) -> StudioJobResult:
        """Read `scenes[].narration` directly from a `gen-video` project.json and render all voice assets."""
        pj = Path(project_json_path).resolve()
        data = json.loads(pj.read_text(encoding="utf-8"))
        scenes_raw = data.get("scenes") or []
        pairs: list[tuple[str, str]] = []
        for idx, sc in enumerate(scenes_raw):
            sid = str(sc.get("id") or f"s{idx + 1}")
            nar = str(sc.get("narration") or "").strip()
            if nar:
                pairs.append((sid, nar))
        if not pairs:
            raise ValueError(f"Không tìm thấy scenes[].narration trong {pj}")
        slug = pj.parent.name
        return self.synthesize(
            voice=voice,
            scenes=pairs,
            config=config,
            out_dir=out_dir,
            job_name=f"project-{slug}",
            progress_cb=progress_cb,
        )

    def run_ab_suite(
        self,
        *,
        voice: str | Path,
        test_cases: list[tuple[str, str, str]],
        candidates_per_chunk: int = 2,
        out_dir: Path | None = None,
        progress_cb: Callable[[str], None] | None = None,
    ) -> Path:
        """Run a side-by-side benchmark across VoxCPM2-VN-Studio & VieNeu-TTS v3 Turbo and emit `index.html`.

        `test_cases`: list of `(case_id, label, script_text)`.
        """
        log = progress_cb or (lambda msg: None)
        suite_dir = Path(out_dir) if out_dir else (OUTPUTS_DIR / f"ab-suite-{time.strftime('%Y%m%d-%H%M%S')}")
        suite_dir.mkdir(parents=True, exist_ok=True)
        profile = resolve_or_enroll_voice(voice)

        records: list[dict] = []
        for cid, label, script in test_cases:
            entry: dict = {"id": cid, "label": label, "script": script, "runs": {}}
            for eng in ("voxcpm2", "vieneu"):
                log(f"=== A/B [{cid}] · Engine: {eng} ===")
                cfg = SynthesisConfig(
                    engine=eng,  # type: ignore[arg-type]
                    candidates_per_chunk=candidates_per_chunk,
                    enable_asr_rerank=True,
                )
                sub_dir = suite_dir / f"{cid}_{eng}"
                res = self.synthesize(
                    voice=profile.voice_id,
                    text=script,
                    config=cfg,
                    out_dir=sub_dir,
                    job_name=f"{cid}_{eng}",
                    progress_cb=log,
                )
                entry["runs"][eng] = {
                    "wav": f"{cid}_{eng}/{res.wav_path.name}",
                    "mp3": f"{cid}_{eng}/{res.mp3_path.name}" if res.mp3_path else f"{cid}_{eng}/{res.wav_path.name}",
                    "review": f"{cid}_{eng}/review.html",
                    "duration": res.duration_sec,
                    "mean_score": res.mean_score,
                    "mean_cer": res.mean_cer,
                    "chunks": [
                        {
                            "raw": cr.raw_text,
                            "norm": cr.normalized_text,
                            "asr": cr.selected.asr_text,
                            "mode": cr.selected.mode_used,
                            "cer": cr.selected.cer_score,
                            "notes": cr.selected.qa_notes,
                        }
                        for cr in res.chunk_results
                    ],
                }
            records.append(entry)

        (suite_dir / "ab_results.json").write_text(
            json.dumps({"voice": asdict(profile), "cases": records}, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

        # Copy reference audio into suite_dir for direct ear-to-ear timbre comparison
        ref_copy = suite_dir / "reference_prompt.wav"
        if Path(profile.prompt_wav).exists():
            ref_copy.write_bytes(Path(profile.prompt_wav).read_bytes())

        e = html.escape
        cards: list[str] = []
        for rec in records:
            cols: list[str] = []
            for eng, eng_title in (
                ("voxcpm2", "VoxCPM2-VN-Studio (2B Tokenizer-Free + Auto Bilingual)"),
                ("vieneu", "VieNeu-TTS v3 Turbo (10,000h Native Vi-En + sea-g2p)"),
            ):
                r = rec["runs"][eng]
                chunk_notes = "".join(
                    f'<li><code>{e(c["mode"])}</code> CER={c["cer"]:.3f} · ASR: <i>{e(c["asr"])}</i>'
                    + (f' <b style="color:#b45309">[{e("; ".join(c["notes"]))}]</b>' if c["notes"] else "")
                    + "</li>"
                    for c in r["chunks"]
                )
                cols.append(
                    f"""
                    <div class="col">
                      <h3>{e(eng_title)}</h3>
                      <p class="stat">Thời lượng: <b>{r['duration']:.2f}s</b> · CER trung bình: <b>{r['mean_cer']:.4f}</b> · <a href="{e(r['review'])}">Xem từng câu & take dự phòng →</a></p>
                      <audio controls src="{e(r['mp3'])}"></audio>
                      <p style="font-size:12.5px;margin-top:6px"><a href="{e(r['wav'])}" download>Tải WAV 48kHz 24-bit</a></p>
                      <ul class="notes">{chunk_notes}</ul>
                    </div>
                    """
                )
            cards.append(
                f"""
                <section class="case">
                  <h2>{e(rec['label'])}</h2>
                  <blockquote class="script">{e(rec['script'])}</blockquote>
                  <div class="grid">{''.join(cols)}</div>
                </section>
                """
            )

        index_html = suite_dir / "index.html"
        index_html.write_text(
            f"""<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Bảng Đấu A/B Voice Tiếng Việt — ViVoice Studio</title>
<style>
  body {{ font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; max-width: 1180px; margin: 24px auto; padding: 0 16px; background: #f1f5f9; color: #0f172a; }}
  .header {{ background: #fff; padding: 20px 24px; border-radius: 14px; border: 1px solid #cbd5e1; margin-bottom: 20px; }}
  .case {{ background: #fff; padding: 20px 24px; border-radius: 14px; border: 1px solid #cbd5e1; margin-bottom: 20px; }}
  .script {{ background: #f8fafc; border-left: 4px solid #3b82f6; margin: 10px 0 16px; padding: 10px 14px; font-size: 15px; }}
  .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(440px, 1fr)); gap: 16px; }}
  .col {{ background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; }}
  h1 {{ margin: 0 0 8px; font-size: 24px; }}
  h2 {{ margin: 0 0 6px; font-size: 19px; color: #1e3a8a; }}
  h3 {{ margin: 0 0 6px; font-size: 15.5px; }}
  audio {{ width: 100%; height: 40px; margin-top: 6px; }}
  .stat {{ font-size: 13px; color: #475569; margin: 4px 0; }}
  .notes {{ font-size: 12.5px; color: #334155; padding-left: 18px; margin: 10px 0 0; }}
  .notes li {{ margin-bottom: 4px; }}
  code {{ background: #e2e8f0; padding: 1px 5px; border-radius: 4px; font-size: 12px; }}
</style>
</head>
<body>
  <div class="header">
    <h1>Bảng Đấu A/B Voice Cloning Tiếng Việt (48 kHz Studio)</h1>
    <p>Giọng mẫu đang clone: <b>{e(profile.display_name)}</b> (<code>{e(profile.voice_id)}</code>) — Transcript mẫu: <i>"{e(profile.prompt_text)}"</i></p>
    <p><b>Nghe giọng gốc đối chiếu ({profile.prompt_duration_sec}s):</b></p>
    <audio controls src="reference_prompt.wav"></audio>
    <p class="stat" style="margin-top:10px">Quy tắc duyệt: Kiểm tra độ chuẩn 6 thanh điệu & phụ âm cuối tiếng Việt trước (Bài 1 & 2), sau đó kiểm tra giữ màu giọng khi chuyển sang Tiếng Anh (Bài 3). Số đo CER chỉ hỗ trợ lọc lỗi chữ, tai nghe thực tế quyết định.</p>
  </div>
  {''.join(cards)}
</body>
</html>
""",
            encoding="utf-8",
        )
        return index_html
