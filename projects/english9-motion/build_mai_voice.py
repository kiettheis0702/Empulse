"""Synthesize & time-lock Ngọc Huyền 2.0 TikTok voiceover + SFX mix for `output/mai-motion.mp4`.

Usage:
  D:\\AI\\VoiceStudio\\.venv\\Scripts\\python.exe projects/english9-motion/build_mai_voice.py
  D:\\AI\\VoiceStudio\\.venv\\Scripts\\python.exe projects/english9-motion/build_mai_voice.py --resynth 15_pv1,20_pv6
"""
from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import time
from dataclasses import asdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from voice_studio import gpu_session
from voice_studio.config import OUTPUTS_DIR, TEMP_DIR, bootstrap_env, check_hardware, release_gpu_memory

bootstrap_env()

import numpy as np
import soundfile as sf

from voice_studio.align import AlignedWord, ChunkForcedAligner, export_srt
from voice_studio.chunker import ProsodicChunker, SpeechChunk
from voice_studio.engines.base import CandidateTake, ChunkSynthResult, SynthesisConfig
from voice_studio.engines.voxcpm_engine import VoxCPM2StudioEngine
from voice_studio.enroll import find_ffmpeg
from voice_studio.mastering import (
    ChunkSpanTiming,
    _apply_pitch_preserving_tempo,
    _make_room_pause,
    export_mp3_192k,
    master_wav_broadcast,
)
from voice_studio.pipeline import _synth_take, _write_review_html, resolve_or_enroll_voice
from voice_studio.qa import PronunciationReranker, rank_key, take_needs_retry
from voice_studio.rights import license_warning
from voice_studio.speaker import get_speaker_encoder

try:
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:
    pass

TOTAL_VIDEO_SEC = 169.0
SR = 48000
BASE_TEMPO = 1.15  # +15% brisk TikTok pace, pitch-preserved via WSOLA
MAX_TEMPO = 1.35   # safety cap if any cue runs slightly long for its visual slot
VOICE_ID = "ngoc-huyen-2-0"

# 36 frame-accurate cues synced to remotion/src/english9/{Main,scenes1,scenes2}.tsx
CUES: list[tuple[str, float, float, str]] = [
    (
        "01_hook",
        0.15,
        6.25,
        "Sắp thi giữa kỳ Tiếng Anh 9 rồi, cùng mình lấy trọn điểm mười với năm chủ điểm từ <en>Unit one</en> đến <en>three</en> nha!",
    ),
    (
        "02_card1",
        6.60,
        8.55,
        "Phần một: từ để hỏi cộng <en>to verb</en>!",
    ),
    (
        "03_wh_f1",
        8.90,
        13.45,
        "Công thức: chủ ngữ, động từ, cộng <en>what, where, when, how</en>, rồi tới <en>to verb</en>.",
    ),
    (
        "04_wh_f2",
        13.65,
        20.00,
        "Ví dụ đang phân vân: <en>I don't know what to do next.</en> Chưa biết làm gì tiếp theo, chốt gọn <en>what to do</en> là xong!",
    ),
    (
        "05_wh_u1",
        20.35,
        24.65,
        "<en>Can you show me how to use this machine?</en> Bạn chỉ mình cách dùng máy này nhé!",
    ),
    (
        "06_wh_u2",
        24.80,
        29.50,
        "Thay cho <en>what I should do</en>, rút gọn thành <en>what to do</en>, nghĩa là nên hoặc có thể làm gì!",
    ),
    (
        "07_wh_t1",
        29.90,
        35.20,
        "Cấu trúc này hay đi sau <en>know, decide, ask, wonder, tell, show, explain, learn</en> và <en>find out</en>.",
    ),
    (
        "08_wh_t2",
        35.40,
        39.50,
        "Nhưng bẫy cực gắt nè: tuyệt đối không dùng <en>why</en> cộng <en>to verb</en>, đừng sa bẫy nha!",
    ),
    (
        "09_card2",
        39.80,
        41.75,
        "Phần hai: cấu trúc so sánh kép!",
    ),
    (
        "10_dbl_f1",
        42.05,
        47.25,
        "Nghĩa là càng thế này càng thế kia, hai vế đều bắt đầu bằng từ <en>The</en> đi với so sánh hơn, chủ ngữ, động từ.",
    ),
    (
        "11_dbl_f2",
        47.45,
        55.60,
        "Ví dụ nha: <en>The harder you study, the better results you get.</en> Càng học chăm kết quả càng bứt phá, hai vế luôn tăng giảm song song!",
    ),
    (
        "12_dbl_i1",
        56.05,
        60.15,
        "<en>The more you practise, the more confident you become.</en> Càng luyện tập, bạn càng tự tin!",
    ),
    (
        "13_dbl_i2",
        60.35,
        66.75,
        "Bộ bất quy tắc nè: <en>good</en> thành <en>better</en>, <en>bad</en> thành <en>worse</en>, <en>much, many</en> thành <en>more</en>, <en>little</en> thành <en>less</en>, cấm ghi <en>gooder</en> nha!",
    ),
    (
        "14_card3",
        67.00,
        68.95,
        "Phần ba: tám cụm động từ ăn điểm!",
    ),
    (
        "15_pv1",
        69.45,
        72.68,
        "Nghĩa nhìn vào dùng <en>look at: Look at the board, please.</en>",
    ),
    (
        "16_pv2",
        72.85,
        76.08,
        "Thức dậy là <en>get up: I get up at six a.m.</en>",
    ),
    (
        "17_pv3",
        76.25,
        80.48,
        "<en>Turn down</en>, vặn nhỏ hoặc từ chối: <en>She turned down my offer.</en>",
    ),
    (
        "18_pv4",
        80.65,
        84.08,
        "<en>Break down</en> là bị hỏng: <en>My car broke down yesterday.</en>",
    ),
    (
        "19_pv5",
        84.25,
        87.48,
        "<en>Give up</en> là từ bỏ: <en>Don't give up your dream.</en>",
    ),
    (
        "20_pv6",
        87.65,
        91.28,
        "Bị ốm dùng <en>come down with: He came down with the flu.</en>",
    ),
    (
        "21_pv7",
        91.45,
        95.28,
        "<en>Hang out with</en>, đi chơi cùng: <en>I often hang out with my friends.</en>",
    ),
    (
        "22_pv8",
        95.45,
        98.95,
        "<en>Cut down on</en> là cắt giảm: <en>You should cut down on sugar.</en>",
    ),
    (
        "23_card4",
        99.20,
        101.15,
        "Phần bốn: câu điều kiện loại một!",
    ),
    (
        "24_cond_f1",
        101.55,
        107.70,
        "Vế <en>If</en> chia hiện tại đơn. Còn mệnh đề chính dùng: <en>will, can, must, may, should, might</en>.",
    ),
    (
        "25_cond_f2",
        107.90,
        114.10,
        "<en>If it rains, we will stay at home.</en> Trời mưa thì ở nhà, chỉ điều có thể xảy ra ở hiện tại hoặc tương lai!",
    ),
    (
        "26_cond_n1",
        114.45,
        118.95,
        "Lưu ý một, <en>Unless</en> chính là <en>If not</en>: <en>Unless you hurry, you will be late.</en>",
    ),
    (
        "27_cond_n2",
        119.10,
        123.15,
        "Hai, đảo vế <en>If</en> ra phía sau thì dấu phẩy rơi mất luôn, không phẩy nữa nha!",
    ),
    (
        "28_cond_n3",
        123.30,
        128.10,
        "Và ba, sau động từ khuyết thiếu giữ nguyên mẫu: chọn <en>will stay</en>, cấm ghi <en>will stays</en> hay <en>will to stay</en> nhé!",
    ),
    (
        "29_card5",
        128.40,
        130.35,
        "Phần năm: nhóm động từ khuyết thiếu!",
    ),
    (
        "30_mod_1",
        130.75,
        135.75,
        "Theo độ chắc chắn: <en>will</en> là chắc chắn xảy ra, <en>may</en> là có thể, còn <en>might</en> là có lẽ nhưng thấp hơn.",
    ),
    (
        "31_mod_2",
        135.95,
        143.30,
        "Về chức năng: <en>can</en> là có thể làm được, <en>must</en> là bắt buộc phải làm, còn từ <en>should</en> dùng để khuyên nên làm gì.",
    ),
    (
        "32_swap_1",
        143.65,
        147.35,
        "<en>If we hurry, we will catch the bus</en>, chắc chắn kịp xe luôn!",
    ),
    (
        "33_swap_2",
        147.50,
        151.30,
        "Đổi một từ là đổi cả nghĩa: lật sang <en>we might catch the bus</en> là chỉ có lẽ kịp thôi!",
    ),
    (
        "34_recap_1",
        151.75,
        159.40,
        "Tóm gọn năm điểm ăn trọn đề thi: từ để hỏi cộng <en>to verb</en>, so sánh kép, tám cụm động từ, câu điều kiện loại một và động từ khuyết thiếu.",
    ),
    (
        "35_recap_2",
        159.55,
        163.20,
        "Chụp màn hình bảng tóm tắt này lại để xem trước giờ thi nha!",
    ),
    (
        "36_outro",
        163.70,
        168.40,
        "Chúc các bạn bứt phá đạt điểm mười Tiếng Anh giữa kỳ! Bấm <en>follow</en> kênh để ôn tiếp cùng mình nhé!",
    ),
]


def _chunk_cache_sig(raw_text: str) -> str:
    return hashlib.sha1(f"{VOICE_ID}|voxcpm2|{raw_text.strip()}".encode("utf-8")).hexdigest()[:12]


def integrated_lufs(path: Path) -> float:
    ffmpeg = find_ffmpeg()
    r = subprocess.run(
        [ffmpeg, "-hide_banner", "-i", str(path), "-af", "ebur128", "-f", "null", "-"],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    summary = r.stderr[r.stderr.rindex("Summary"):]
    return float(summary.split("I:")[1].split("LUFS")[0])


def mix_voice_and_sfx(voice_wav: Path, sfx_raw_wav: Path, out_mix_wav: Path) -> dict:
    """Mix mastered 48kHz voice (-3dB center pan law -> -14.2 LUFS stereo) with ducked stereo SFX."""
    v_mono, v_sr = sf.read(str(voice_wav), dtype="float32")
    assert v_sr == SR
    if v_mono.ndim > 1:
        v_mono = v_mono.mean(axis=1)

    total_n = int(round(TOTAL_VIDEO_SEC * SR))
    if len(v_mono) < total_n:
        v_mono = np.pad(v_mono, (0, total_n - len(v_mono)))
    else:
        v_mono = v_mono[:total_n]

    sfx, s_sr = sf.read(str(sfx_raw_wav), dtype="float32")
    assert s_sr == SR
    if sfx.ndim == 1:
        sfx = np.repeat(sfx[:, None], 2, axis=1)
    if len(sfx) < total_n:
        sfx = np.pad(sfx, ((0, total_n - len(sfx)), (0, 0)))
    else:
        sfx = sfx[:total_n]

    hop = int(0.010 * SR)
    n_frames = (total_n + hop - 1) // hop
    env = np.zeros(n_frames, dtype=np.float32)
    for i in range(n_frames):
        seg = v_mono[i * hop : min(total_n, (i + 1) * hop)]
        env[i] = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0

    smooth = np.zeros_like(env)
    cur = 0.0
    for i, val in enumerate(env):
        active = 1.0 if val > 0.016 else 0.0
        cur = cur + (0.35 if active > cur else 0.06) * (active - cur)
        smooth[i] = cur

    duck_curve = np.interp(
        np.arange(total_n, dtype=np.float32),
        np.arange(n_frames, dtype=np.float32) * hop,
        1.0 - 0.45 * smooth,
    ).astype(np.float32)

    # -3.0 dB equal-power center pan law so mono -14 LUFS voice maps to -14 LUFS stereo
    voice_stereo = np.repeat((v_mono * 0.708)[:, None], 2, axis=1)
    sfx_gain = float(10.0 ** (2.5 / 20.0))  # ~ -25.5 LUFS in gaps, ~ -30.5 LUFS under speech
    sfx_ducked = sfx * (sfx_gain * duck_curve[:, None])
    mix = voice_stereo + sfx_ducked

    peak = float(np.max(np.abs(mix)))
    if peak > 0.89:
        over = np.abs(mix) > 0.84
        mix[over] = np.sign(mix[over]) * (0.84 + 0.07 * np.tanh((np.abs(mix[over]) - 0.84) / 0.07))
        peak2 = float(np.max(np.abs(mix)))
        if peak2 > 0.92:
            mix *= 0.92 / peak2

    out_mix_wav.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out_mix_wav), mix, SR, subtype="PCM_16")
    lufs = integrated_lufs(out_mix_wav)
    return {
        "mix_wav": str(out_mix_wav),
        "integrated_lufs": round(lufs, 2),
        "peak_linear": round(float(np.max(np.abs(mix))), 4),
    }


@gpu_session("Lồng tiếng Mai")
def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--resynth", default="", help="Comma-separated cue_ids to force re-synthesis")
    ap.add_argument("--max-takes", type=int, default=6, help="Max candidate takes for synthesized chunks")
    args = ap.parse_args()
    force_cues = {c.strip() for c in args.resynth.split(",") if c.strip()}

    t_begin = time.perf_counter()
    job_dir = OUTPUTS_DIR / "mai-motion-ngoc-huyen-2-0"
    takes_dir = job_dir / "takes"
    cache_dir = job_dir / "chunk_cache"
    takes_dir.mkdir(parents=True, exist_ok=True)
    cache_dir.mkdir(parents=True, exist_ok=True)

    # Seed chunk_cache from previous manifest + takes if available so unchanged chunks reuse 100% instantly!
    prev_manifest_p = job_dir / "manifest.json"
    if prev_manifest_p.exists():
        try:
            prev_m = json.loads(prev_manifest_p.read_text(encoding="utf-8"))
            for pch in prev_m.get("chunks") or []:
                raw_t = str(pch.get("raw_text") or "").strip()
                rel_f = str(pch.get("file") or "")
                wav_src = job_dir / rel_f
                sig = _chunk_cache_sig(raw_t)
                c_wav = cache_dir / f"{sig}.wav"
                c_meta = cache_dir / f"{sig}.json"
                if raw_t and rel_f and wav_src.is_file() and not c_wav.exists():
                    shutil.copy2(wav_src, c_wav)
                    c_meta.write_text(json.dumps(pch, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception as exc:
            print(f"  [Cache seed note] {exc}", flush=True)

    print(f"=== 1/6 Nạp hồ sơ giọng '{VOICE_ID}' ===", flush=True)
    profile = resolve_or_enroll_voice(VOICE_ID)
    rights_note = license_warning(profile)
    if rights_note:
        print(f"  [Lưu ý quyền dùng giọng] {rights_note}", flush=True)

    print("=== 2/6 Chia nhịp & chuẩn hóa 36 mốc cue theo hình mai-motion.mp4 ===", flush=True)
    chunker = ProsodicChunker(max_words_per_chunk=28, min_words_per_chunk=5)
    cue_chunks_map: dict[str, list[SpeechChunk]] = {}
    all_chunks: list[SpeechChunk] = []
    for cid, t0, t1, raw_script in CUES:
        assert t1 > t0, f"Invalid window for {cid}"
        sc_chunks = chunker.chunk_text(raw_script, scene_id=cid, auto_en=True, paragraph_pause=0.20)
        for ch in sc_chunks:
            ch.index = len(all_chunks)
            all_chunks.append(ch)
        cue_chunks_map[cid] = sc_chunks

    cached_takes: dict[int, CandidateTake] = {}
    to_synth: list[SpeechChunk] = []
    for ch in all_chunks:
        sig = _chunk_cache_sig(ch.raw_text)
        c_wav = cache_dir / f"{sig}.wav"
        c_meta = cache_dir / f"{sig}.json"
        if ch.scene_id not in force_cues and c_wav.is_file() and c_meta.is_file():
            meta = json.loads(c_meta.read_text(encoding="utf-8"))
            samples, sr = sf.read(str(c_wav), dtype="float32")
            if samples.ndim > 1:
                samples = samples.mean(axis=1)
            cached_takes[ch.index] = CandidateTake(
                seed=int(meta.get("seed", 42)),
                cfg_value=1.9,
                samples=samples.astype(np.float32),
                sample_rate=int(sr),
                duration_sec=round(len(samples) / sr, 3),
                generation_sec=0.0,
                mode_used=str(meta.get("mode_used", "cached")),
                asr_text=str(meta.get("asr_text", "")),
                cer_score=float(meta.get("cer_score", 0.0)),
                syllable_errors=float(meta.get("syllable_errors", 0.0)),
                timbre_similarity=meta.get("timbre_similarity"),
                total_score=float(meta.get("total_score", 100.0)),
                qa_notes=list(meta.get("qa_notes") or []),
            )
        else:
            to_synth.append(ch)

    print(
        f"  Tổng cộng: {len(CUES)} mốc hình -> {len(all_chunks)} câu ({len(cached_takes)} dùng cache sạch, "
        f"{len(to_synth)} câu tổng hợp mới trên GPU).",
        flush=True,
    )

    cfg = SynthesisConfig(
        engine="voxcpm2",
        style_preset="tiktok-viral",
        tempo=BASE_TEMPO,
        candidates_per_chunk=2,
        enable_asr_rerank=True,
        inference_timesteps=24,
        base_seed=108,
    )

    reranker = PronunciationReranker()
    aligner = ChunkForcedAligner()
    speaker_enc = get_speaker_encoder()
    ref_emb = None
    if speaker_enc is not None and Path(profile.reference_wav).exists():
        r_wav, r_sr = sf.read(str(profile.reference_wav), dtype="float32")
        ref_emb = speaker_enc.embed(r_wav, int(r_sr))

    takes_by_chunk: dict[int, list[CandidateTake]] = {idx: [tk] for idx, tk in cached_takes.items()}

    try:
        reranker.load()
        aligner._asr = reranker._asr

        if to_synth:
            hw = check_hardware(min_free_ram_gib=3.5)
            print(
                f"=== 3/6 Tổng hợp GPU Closed-Loop cho {len(to_synth)} câu ({hw.gpu_name}, VRAM trống {hw.free_vram_gib:.1f} GiB) ===",
                flush=True,
            )
            engine = VoxCPM2StudioEngine(lora_path=profile.lora_path)
            engine.load()
            try:
                for ch in to_synth:
                    cands: list[CandidateTake] = []
                    for k in range(args.max_takes):
                        if k >= 1:
                            best = max(cands, key=rank_key)
                            if (
                                not take_needs_retry(best)
                                and best.syllable_errors == 0.0
                                and best.total_score >= 98.0
                                and (best.timbre_similarity is None or best.timbre_similarity >= 0.58)
                            ):
                                break
                            print(
                                f"  ↻ [Tự sửa {ch.scene_id} · câu {ch.index + 1}] điểm={best.total_score:.1f}, "
                                f"lỗi={best.syllable_errors:g}, timbre={best.timbre_similarity} ({best.qa_notes[:2]}) -> thử seed #{k + 1}",
                                flush=True,
                            )
                        tk = _synth_take(engine, cfg, ch, profile, k, len(all_chunks), lambda m: print(m, flush=True))
                        reranker.score_candidates(
                            ch, [tk], use_asr=True, ref_embedding=ref_emb, speaker_encoder=speaker_enc
                        )
                        cands.append(tk)
                    takes_by_chunk[ch.index] = cands
            finally:
                engine.unload()

        for stale in takes_dir.glob("chunk_*.wav"):
            stale.unlink(missing_ok=True)

        chunk_results: list[ChunkSynthResult] = []
        take_files: dict[tuple[int, int], str] = {}
        cr_by_index: dict[int, ChunkSynthResult] = {}

        for ch in all_chunks:
            ranked = sorted(takes_by_chunk[ch.index], key=rank_key, reverse=True)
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
            cr_by_index[ch.index] = cr

            sel_path = takes_dir / f"chunk_{ch.index:03d}_best_seed{selected.seed}.wav"
            sf.write(str(sel_path), selected.samples, selected.sample_rate, subtype="PCM_24")
            take_files[(ch.index, 0)] = f"takes/{sel_path.name}"
            for a_idx, alt in enumerate(alts, 1):
                alt_path = takes_dir / f"chunk_{ch.index:03d}_alt{a_idx}_seed{alt.seed}.wav"
                sf.write(str(alt_path), alt.samples, alt.sample_rate, subtype="PCM_24")
                take_files[(ch.index, a_idx)] = f"takes/{alt_path.name}"

            # Persist best take into chunk_cache
            sig = _chunk_cache_sig(ch.raw_text)
            shutil.copy2(sel_path, cache_dir / f"{sig}.wav")
            (cache_dir / f"{sig}.json").write_text(
                json.dumps(
                    {
                        "raw_text": ch.raw_text,
                        "mode_used": selected.mode_used,
                        "seed": selected.seed,
                        "asr_text": selected.asr_text,
                        "cer_score": selected.cer_score,
                        "syllable_errors": selected.syllable_errors,
                        "timbre_similarity": selected.timbre_similarity,
                        "total_score": selected.total_score,
                        "qa_notes": selected.qa_notes,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )

        print(f"=== 4/6 Căn khóa 36 mốc hình trên timeline {TOTAL_VIDEO_SEC:.1f}s (tempo gốc {BASE_TEMPO:.2f}x) ===", flush=True)
        total_samples = int(round(TOTAL_VIDEO_SEC * SR))
        rng = np.random.default_rng(20261118)
        room_tpl = np.zeros(SR, dtype=np.float32)
        if profile.room_tone_wav and Path(profile.room_tone_wav).exists():
            rt, rt_sr = sf.read(profile.room_tone_wav, dtype="float32")
            if rt.ndim > 1:
                rt = rt.mean(axis=1)
            if rt_sr == SR:
                room_tpl = rt.astype(np.float32)

        timeline = _make_room_pause(room_tpl, total_samples, rng)
        chunk_spans: list[ChunkSpanTiming] = []
        cue_timing_report: list[dict] = []

        intra_pause_sec = 0.16
        intra_pause_samples = int(round(intra_pause_sec * SR))

        for cue_idx, (cid, t0, t1, raw_script) in enumerate(CUES):
            sc_chunks = cue_chunks_map[cid]
            crs = [cr_by_index[ch.index] for ch in sc_chunks]
            avail_sec = t1 - t0

            raw_segs = [cr.selected.samples.astype(np.float32) for cr in crs]
            base_segs = [_apply_pitch_preserving_tempo(seg, SR, BASE_TEMPO) for seg in raw_segs]
            speech_samples = sum(len(s) for s in base_segs)
            gaps_samples = intra_pause_samples * max(0, len(base_segs) - 1)
            total_cue_sec = (speech_samples + gaps_samples) / SR

            eff_tempo = BASE_TEMPO
            eff_intra_samples = intra_pause_samples
            if total_cue_sec > avail_sec - 0.03:
                eff_intra_samples = int(round(0.10 * SR))
                gaps_samples = eff_intra_samples * max(0, len(base_segs) - 1)
                target_speech_sec = max(0.35, (avail_sec - 0.03) - (gaps_samples / SR))
                raw_speech_sec = sum(len(s) for s in raw_segs) / SR
                needed_tempo = raw_speech_sec / target_speech_sec
                eff_tempo = float(min(MAX_TEMPO, max(BASE_TEMPO, needed_tempo)))
                base_segs = [_apply_pitch_preserving_tempo(seg, SR, eff_tempo) for seg in raw_segs]

            next_t0 = CUES[cue_idx + 1][1] if cue_idx + 1 < len(CUES) else (TOTAL_VIDEO_SEC - 0.25)
            max_span_sec = next_t0 - 0.04 - t0
            cur_cue_sec = (sum(len(s) for s in base_segs) + eff_intra_samples * max(0, len(base_segs) - 1)) / SR
            if cur_cue_sec > max_span_sec:
                import librosa

                trimmed_raw = [librosa.effects.trim(s, top_db=40)[0] for s in raw_segs]
                eff_intra_samples = int(round(0.07 * SR))
                target_sp = max(0.30, max_span_sec - (eff_intra_samples * max(0, len(trimmed_raw) - 1)) / SR)
                eff_tempo = float(min(MAX_TEMPO, max(eff_tempo, (sum(len(s) for s in trimmed_raw) / SR) / target_sp)))
                base_segs = [_apply_pitch_preserving_tempo(s, SR, eff_tempo) for s in trimmed_raw]
            hard_limit_sample = int(round((next_t0 - 0.03) * SR))

            cursor = int(round(t0 * SR))
            cue_start_s = cursor / SR
            for j, (cr, seg) in enumerate(zip(crs, base_segs)):
                end_pos = min(total_samples, hard_limit_sample, cursor + len(seg))
                seg_clipped = seg[: max(0, end_pos - cursor)]
                if len(seg_clipped) > 128:
                    f_n = min(192, len(seg_clipped) // 4)
                    seg_clipped = seg_clipped.copy()
                    seg_clipped[:f_n] *= np.linspace(0.0, 1.0, f_n, dtype=np.float32)
                    seg_clipped[-f_n:] *= np.linspace(1.0, 0.0, f_n, dtype=np.float32)
                    timeline[cursor:end_pos] = seg_clipped

                s_sec = round(cursor / SR, 3)
                e_sec = round(end_pos / SR, 3)
                is_last_in_cue = j == len(crs) - 1
                p_after = round(max(0.05, next_t0 - e_sec) if is_last_in_cue else (eff_intra_samples / SR), 3)
                chunk_spans.append(
                    ChunkSpanTiming(
                        chunk_index=cr.chunk_index,
                        scene_id=cid,
                        raw_text=cr.raw_text,
                        normalized_text=cr.normalized_text,
                        start_sec=s_sec,
                        end_sec=e_sec,
                        pause_after_sec=p_after,
                    )
                )
                cursor = end_pos
                if not is_last_in_cue:
                    cursor = min(hard_limit_sample, cursor + eff_intra_samples)

            cue_end_s = cursor / SR
            cue_timing_report.append(
                {
                    "cue_id": cid,
                    "window": [round(t0, 2), round(t1, 2)],
                    "actual": [round(cue_start_s, 3), round(cue_end_s, 3)],
                    "duration_sec": round(cue_end_s - cue_start_s, 3),
                    "window_sec": round(avail_sec, 2),
                    "tempo_used": round(eff_tempo, 3),
                    "script": raw_script,
                }
            )
            print(
                f"  [{cid:10s}] win={t0:6.2f}..{t1:6.2f}s | thực={cue_start_s:6.2f}..{cue_end_s:6.2f}s "
                f"({cue_end_s - cue_start_s:4.2f}s/{avail_sec:4.2f}s) | tempo={eff_tempo:.2f}x",
                flush=True,
            )

        peak_raw = float(np.max(np.abs(timeline)))
        if peak_raw > 1e-6:
            timeline = timeline * min(0.92 / peak_raw, 2.2)

        raw_tl_wav = TEMP_DIR / "mai_motion_raw_timeline.wav"
        voice_master_wav = job_dir / "voice_48k.wav"
        sf.write(str(raw_tl_wav), timeline, SR, subtype="PCM_24")
        try:
            master_wav_broadcast(
                raw_tl_wav,
                voice_master_wav,
                sample_rate=SR,
                expected_samples=total_samples,
                style_preset="tiktok-viral",
            )
        finally:
            raw_tl_wav.unlink(missing_ok=True)

        voice_master_mp3 = job_dir / "voice_48k.mp3"
        export_mp3_192k(voice_master_wav, voice_master_mp3)

        print("=== 5/6 Căn mốc từng từ (Forced Alignment) & xuất phụ đề .srt + review.html ===", flush=True)
        words: list[AlignedWord] = aligner.align_assembled(
            voice_master_wav,
            chunk_spans,
            use_whisper_words=True,
        )
    finally:
        aligner._asr = None
        reranker.unload()
        release_gpu_memory()

    srt_job = export_srt(words, job_dir / "subtitles.srt")
    srt_out = ROOT / "output" / "mai-motion.srt"
    shutil.copy2(srt_job, srt_out)

    review_html = job_dir / "review.html"
    _write_review_html(
        review_html,
        title=f"Mai Motion · Tiếng Anh 9 Unit 1–3 · {profile.display_name} (TikTok {BASE_TEMPO:.2f}x)",
        engine="voxcpm2",
        profile=profile,
        wav_rel=voice_master_wav.name,
        mp3_rel=voice_master_mp3.name,
        duration_sec=TOTAL_VIDEO_SEC,
        chunk_results=chunk_results,
        take_files=take_files,
        license_note=rights_note,
    )

    print("=== 6/6 Trộn SFX phòng thu 48 kHz (-14 LUFS Stereo) & đóng gói MP4 ===", flush=True)
    sfx_raw = ROOT / "work" / "english9-motion" / "motion-sfx-raw.wav"
    if not sfx_raw.exists():
        sfx_raw = ROOT / "output" / "english9-motion-sfx.wav"
    mix_wav = job_dir / "mai_motion_master_mix_48k.wav"
    mix_info = mix_voice_and_sfx(voice_master_wav, sfx_raw, mix_wav)

    video_src = ROOT / "output" / "english9-motion.mp4"
    out_mp4 = ROOT / "output" / "mai-motion.mp4"
    out_named_mp4 = ROOT / "output" / "mai-motion-ngoc-huyen-2-0.mp4"
    bak_mp4 = ROOT / "work" / "english9-motion" / "mai-motion-sfx-only.bak.mp4"
    if out_mp4.exists() and not bak_mp4.exists():
        bak_mp4.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(out_mp4, bak_mp4)

    ffmpeg = find_ffmpeg()
    subprocess.run(
        [
            ffmpeg, "-v", "error", "-y",
            "-i", str(video_src),
            "-i", str(mix_wav),
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "256k",
            "-ar", str(SR),
            "-shortest",
            str(out_named_mp4),
        ],
        check=True,
    )
    shutil.copy2(out_named_mp4, out_mp4)

    mean_score = round(sum(cr.selected.total_score for cr in chunk_results) / max(1, len(chunk_results)), 2)
    mean_cer = round(sum(cr.selected.cer_score for cr in chunk_results) / max(1, len(chunk_results)), 4)
    total_syl_err = round(sum(cr.selected.syllable_errors for cr in chunk_results), 3)
    timbres = [cr.selected.timbre_similarity for cr in chunk_results if cr.selected.timbre_similarity is not None]
    needs_review = [cr.chunk_index + 1 for cr in chunk_results if take_needs_retry(cr.selected)]

    manifest = {
        "video": str(out_mp4),
        "video_named": str(out_named_mp4),
        "srt": str(srt_out),
        "review_html": str(review_html),
        "voice_wav": str(voice_master_wav),
        "voice_mp3": str(voice_master_mp3),
        "mix_info": mix_info,
        "voice_profile": {
            "voice_id": profile.voice_id,
            "display_name": profile.display_name,
            "prompt_wav": profile.prompt_wav,
            "official_demo": "https://vbee.s3.ap-southeast-1.amazonaws.com/audios/demo/vbee/hn_female_ngochuyen_full_24k-st.mp3",
            "license_warning": rights_note,
        },
        "qa_summary": {
            "cues": len(CUES),
            "chunks": len(chunk_results),
            "base_tempo": BASE_TEMPO,
            "mean_score": mean_score,
            "mean_cer": mean_cer,
            "total_syllable_errors": total_syl_err,
            "min_timbre_similarity": min(timbres) if timbres else None,
            "mean_timbre_similarity": round(sum(timbres) / len(timbres), 4) if timbres else None,
            "needs_review_chunks_1based": needs_review,
            "elapsed_sec": round(time.perf_counter() - t_begin, 1),
        },
        "cues": cue_timing_report,
        "chunks": [
            {
                "index_1based": cr.chunk_index + 1,
                "cue_id": cr.scene_id,
                "raw_text": cr.raw_text,
                "normalized_text": cr.normalized_text,
                "mode_used": cr.selected.mode_used,
                "seed": cr.selected.seed,
                "asr_text": cr.selected.asr_text,
                "cer_score": cr.selected.cer_score,
                "syllable_errors": cr.selected.syllable_errors,
                "timbre_similarity": cr.selected.timbre_similarity,
                "total_score": cr.selected.total_score,
                "qa_notes": cr.selected.qa_notes,
                "file": take_files.get((cr.chunk_index, 0)),
            }
            for cr in chunk_results
        ],
        "words": [asdict(w) for w in words],
    }
    manifest_path = job_dir / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    print(json.dumps(manifest["qa_summary"], ensure_ascii=False, indent=2), flush=True)
    print(json.dumps(mix_info, ensure_ascii=False, indent=2), flush=True)
    print(f"HOÀN TẤT -> {out_mp4}", flush=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
