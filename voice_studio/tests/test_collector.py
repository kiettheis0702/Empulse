"""Comprehensive tests for Multi-Style Instant Clone, Single-Speaker LoRA Harvesting, and Hard QA Gate.

Validates against:
1. Real failed LoRA checkpoints on disk (`D:\\AI\\VoiceStudio\\loras\\vn-bilingual-base\\all_checkpoints.json`).
2. Real 24 kHz / 48 kHz human speech utterances from `v2-pool` + real ECAPA-TDNN speaker embeddings.
3. Zero `train.jsonl` / `val.jsonl` reference leakage, safe `--out-dir` protection, epoch-calibrated steps,
   fail-closed ECAPA behavior, Whisper anti-hallucination filtering, and `upgrade_voice_profile` backups.
"""
from __future__ import annotations

import json
import os
import zipfile
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf

from voice_studio.config import LORAS_DIR, REPO_ROOT, bootstrap_env

bootstrap_env()
os.environ.setdefault("HF_HUB_OFFLINE", "1")

import voice_studio.cli as vcli  # noqa: E402
import voice_studio.collector as vcol  # noqa: E402
import voice_studio.enroll as venroll  # noqa: E402
from voice_studio.chunker import ProsodicChunker  # noqa: E402
from voice_studio.collector import (  # noqa: E402
    DEFAULT_POOL_DIR,
    filter_clips_by_speaker,
    harvest_media_sources,
    is_whisper_hallucination,
    list_empire_internal_sources,
    list_local_pool_speakers,
    package_pool_speaker_lora,
)
from voice_studio.enroll import MAX_REF_DURATION_SEC, select_prompt_for_chunk, upgrade_voice_profile  # noqa: E402
from voice_studio.lora_gate import (  # noqa: E402
    check_bilingual_keywords,
    evaluate_checkpoint_against_base,
    is_lora_dir_approved,
    normalized_cer_and_syllable_errors,
)
from voice_studio.lora_prep import build_lora_dataset  # noqa: E402
from voice_studio.speaker import get_speaker_encoder  # noqa: E402

SR = 48000


def _synth_tone(sec: float, freq_hz: float, sr: int = SR, amp: float = 0.25) -> np.ndarray:
    t = np.linspace(0.0, sec, int(sec * sr), endpoint=False, dtype=np.float32)
    return (amp * np.sin(2.0 * np.pi * freq_hz * t) + 0.3 * amp * np.sin(4.0 * np.pi * freq_hz * t)).astype(np.float32)


class _FreqSpeakerEncoder:
    """Deterministic unit-test encoder mapping fundamental frequency into orthogonal 2D speaker vectors."""

    def embed(self, samples: np.ndarray, sr: int) -> np.ndarray:
        y = np.asarray(samples, dtype=np.float32)
        spec = np.abs(np.fft.rfft(y[: min(len(y), sr * 2)]))
        freqs = np.fft.rfftfreq(min(len(y), sr * 2), 1.0 / sr)
        dom = float(freqs[int(np.argmax(spec))])
        theta = np.clip((dom - 130.0) / (240.0 - 130.0), 0.0, 1.0) * (np.pi / 2.0)
        vec = np.array([np.cos(theta), np.sin(theta)], dtype=np.float32)
        return vec / max(float(np.linalg.norm(vec)), 1e-8)


def test_lora_gate_rejects_all_real_failed_checkpoints_on_disk() -> None:
    # 1. Exact whole-phrase bilingual verification catches real phonetic corruptions
    ok_clean, errs_clean = check_bilingual_keywords(
        "Chào mừng các bạn quay trở lại cùng Empire Team! Hôm nay mình bật mí mẹo nhớ trọn bộ phrasal verbs và cấu trúc look forward to nhé!"
    )
    assert ok_clean is True and errs_clean == []

    for corrupted in (
        "Chào mừng các bạn quay trở lại cùng Empire Team. Hôm nay mình bật mí mẹo nhớ trọn bộ Freser Verbs và cấu trúc Look Forward To nhé!",
        "Chào mừng các bạn quay trở lại cùng Empire Team. Hôm nay mình bật mí mẹo nhớ chọn bộ Fraser Verbs và cấu trúc Look Forward Tool nhé.",
        "Chào mừng các bạn quay trở lại cùng Ampere Team! Hôm nay học phrasal verbs và look forward to.",
    ):
        ok_bad, errs_bad = check_bilingual_keywords(corrupted)
        assert ok_bad is False and len(errs_bad) >= 1

    # 1b. Symmetric 'trăm linh' <-> 'trăm lẻ' canonicalization: Whisper '103 độ C' for 'một trăm linh ba độ xê' = 0.0 error!
    cer_103, syl_103, _ = normalized_cer_and_syllable_errors(
        "Khi nhiệt độ vượt quá một trăm linh ba độ xê, từ tính giảm mạnh làm lò xo đẩy bật cần gạt với hiệu suất chín mươi tám phần trăm.",
        "Khi nhiệt độ vượt quá 103 độ C, từ tính giảm mạnh làm lò xo đẩy bật cần gạt với hiệu suất 98%.",
    )
    assert cer_103 == 0.0 and syl_103 == 0.0
    _, syl_100da, _ = normalized_cer_and_syllable_errors(
        "Khi nhiệt độ vượt quá một trăm linh ba độ xê.",
        "Khi nhiệt độ vượt quá 100 DA độ C.",
    )
    assert syl_100da >= 2.0

    # 2. Verify real broken vn-bilingual-base directory is blocked from auto-discovery / warm-start
    real_base_dir = Path(r"D:\AI\VoiceStudio\loras\vn-bilingual-base")
    ckpt_json = real_base_dir / "all_checkpoints.json"
    if not ckpt_json.is_file():
        pytest.skip("Real failed LoRA benchmark archive not present on this machine")

    approved, reason = is_lora_dir_approved(real_base_dir)
    assert approved is False
    assert reason == "marked_qa_failed"

    # 3. Every real failed checkpoint (step 500, 1000, 1500, 2000...) must FAIL our gate!
    ckpts = json.loads(ckpt_json.read_text(encoding="utf-8"))
    assert len(ckpts) >= 4
    for entry in ckpts:
        samples = entry["samples"]
        by_voice: dict[str, list[dict]] = {}
        for s in samples:
            by_voice.setdefault(s["voice_id"], []).append(s)

        voice_verdicts = []
        for vid, v_rows in by_voice.items():
            base_rows = [
                {
                    "case": r["case"],
                    "seed": r.get("actual_seed", 42),
                    "text": r["text"],
                    "asr": r.get("asr_auto") or r.get("asr_vi", ""),
                    "spk_cosine": r["spk_cosine"],
                    "duration_sec": r["duration"],
                }
                for r in v_rows
                if r["variant"] == "without_lora"
            ]
            lora_rows = [
                {
                    "case": r["case"],
                    "seed": r.get("actual_seed", 42),
                    "text": r["text"],
                    "asr": r.get("asr_auto") or r.get("asr_vi", ""),
                    "spk_cosine": r["spk_cosine"],
                    "duration_sec": r["duration"],
                }
                for r in v_rows
                if r["variant"] == "with_lora"
            ]
            res = evaluate_checkpoint_against_base(base_rows, lora_rows)
            voice_verdicts.append(res["gate_passed"])
            # Specifically on step 500 & 1000, both voices corrupted 'phrasal verbs' -> must fail!
            if entry["step"] in (500, 1000):
                assert res["gate_passed"] is False, f"step {entry['step']} {vid} unexpectedly passed!"
        # Overall checkpoint cannot pass unless all benchmark voices pass
        assert not all(voice_verdicts), f"Broken checkpoint step={entry['step']} must not pass gate!"


def test_real_human_speech_enroll_18s_cap_prosody_and_ecapa_purity(tmp_path: Path, monkeypatch) -> None:
    cand_file = DEFAULT_POOL_DIR / "candidates.json"
    enc = get_speaker_encoder()
    if not cand_file.is_file() or enc is None:
        pytest.skip("Real v2-pool human audio or ECAPA encoder unavailable on this machine")

    rows = json.loads(cand_file.read_text(encoding="utf-8"))
    # Pick 5 real utterances of male speaker 'vi:capybara1812_0036' + 2 utterances of a DIFFERENT male speaker
    spk_a_rows = [
        r for r in rows
        if r.get("speaker_id") == "vi:capybara1812_0036"
        and 6.0 <= float(r.get("duration", 0)) <= 9.5
        and (DEFAULT_POOL_DIR / r["audio"]).is_file()
    ][:5]
    other_male_rows = [
        r for r in rows
        if r.get("language") == "vi"
        and r.get("gender") == "male"
        and r.get("speaker_id") not in ("vi:capybara1812_0036",)
        and str(r.get("speaker_id", "")).startswith("vi:jellyfish")
        and 5.5 <= float(r.get("duration", 0)) <= 9.0
        and (DEFAULT_POOL_DIR / r["audio"]).is_file()
    ][:2]
    assert len(spk_a_rows) == 5 and len(other_male_rows) == 2

    # 1. Verify real ECAPA >= 0.65 separates two real human speakers of the SAME gender!
    ds_dir = tmp_path / "real_spk_ds"
    (ds_dir / "wavs").mkdir(parents=True)
    mixed_entries = []
    for idx, r in enumerate(spk_a_rows + other_male_rows):
        src_y, src_sr = sf.read(str(DEFAULT_POOL_DIR / r["audio"]), dtype="float32")
        rel = f"wavs/real_{idx:02d}.wav"
        sf.write(str(ds_dir / rel), src_y, src_sr, subtype="PCM_16")
        mixed_entries.append({"audio": rel, "duration": float(r["duration"]), "true_spk": r["speaker_id"]})

    kept, rep = filter_clips_by_speaker(mixed_entries, ds_dir, min_similarity=0.65, encoder=enc)
    assert rep.mode == "auto_medoid"
    assert rep.kept_clips == 5
    assert rep.rejected_clips == 2
    assert all(k["true_spk"] == "vi:capybara1812_0036" for k in kept)

    # 2. Enroll 5 real human utterances (~38s total) -> verify <= 18.0s hard cap, real st_mad, and loudness leveling
    monkeypatch.setattr(venroll, "VOICES_DIR", tmp_path / "voices")
    monkeypatch.setattr(venroll, "TEMP_DIR", tmp_path / "temp")

    real_files = [DEFAULT_POOL_DIR / r["audio"] for r in spk_a_rows]
    fake_txs = [
        "Thực chất hiện tượng vật lý này xuất hiện rất phổ biến trong đời sống hằng ngày.",
        "Nghe thì có vẻ vô lý nhưng mẹo giải nhanh này giúp tiết kiệm một nửa thời gian làm bài!",
        "Bạn đã bao giờ tự hỏi vì sao bầu trời lại chuyển sang màu đỏ cam vào lúc hoàng hôn chưa?",
        "Chào mừng các bạn quay trở lại cùng Empire Team để chinh phục trọn bộ phrasal verbs nhé.",
        "Mỗi bước biến đổi phương trình đều cần kiểm tra điều kiện xác định thật cẩn thận.",
    ]
    monkeypatch.setattr(venroll, "transcribe_segments", lambda segs, sr, **kw: fake_txs[: len(segs)])

    prof = venroll.enroll_voice(
        real_files,
        display_name="Real Human Multi-Style Probe",
        voice_id="real-human-probe",
        separate_vocals="never",
        speaker_encoder=enc,
        extra={"rights_confirmed": True},
    )
    # Hard-capped strictly at <= 18.0s (never 21–28s!)
    assert 12.0 <= prof.reference_duration_sec <= MAX_REF_DURATION_SEC
    ref_info = sf.info(prof.reference_wav)
    assert ref_info.duration <= MAX_REF_DURATION_SEC + 0.02

    bank = prof.extra.get("prompt_bank") or {}
    assert {"calm", "energetic", "question", "bilingual"}.issubset(set(bank.keys()))

    # Verify physiological human st_mad & leveled active RMS across prompt bank WAVs
    rms_db_list = []
    for slot_meta in bank.values():
        assert 0.5 <= float(slot_meta["st_mad"]) <= 8.0
        w_arr, _ = sf.read(slot_meta["wav"], dtype="float32")
        act = w_arr[np.abs(w_arr) > 0.015]
        rms_db_list.append(20.0 * np.log10(float(np.sqrt(np.mean(act ** 2))) + 1e-8))
    assert max(rms_db_list) - min(rms_db_list) <= 1.2

    chunker = ProsodicChunker()
    script_chunks = chunker.chunk_text(
        "Cú lật kèo không tưởng ngay phút đầu tiên! "
        "Vì sao hiện tượng này lại xảy ra nhỉ? "
        "Nguyên nhân nằm ở sự chênh lệch chiết suất giữa hai môi trường. "
        "[trầm lắng] Hãy bình tĩnh quan sát từng bước một! "
        "Hôm nay chúng ta ôn tập chuyên đề <en>modal verbs</en> nhé."
    )
    slots = [select_prompt_for_chunk(prof, ch)[0] for ch in script_chunks]
    assert slots == ["energetic", "question", "calm", "calm", "bilingual"]


def test_zero_train_val_leakage_epoch_steps_and_safe_outdir_guard(tmp_path: Path) -> None:
    pool = tmp_path / "pool"
    (pool / "wavs").mkdir(parents=True)

    cands = []
    num_words = [
        "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám",
        "chín", "mười", "mười một", "mười hai", "mười ba", "mười bốn", "mười lăm", "mười sáu",
    ]
    for i, nw in enumerate(num_words):
        rel = f"wavs/vi_{i:02d}.wav"
        sf.write(str(pool / rel), _synth_tone(6.5, 140.0, sr=24000), 24000, subtype="PCM_16")
        cands.append(
            {
                "audio": rel,
                "text": f"Câu tiếng Việt sạch hoàn toàn bằng chữ thứ {nw} trong kho dữ liệu.",
                "speaker_id": "vi:test_spk_01",
                "language": "vi",
                "gender": "male",
                "duration": 6.5,
                "source_repo": "pnnbao-ump/VieNeu-TTS-140h",
            }
        )

    # Bracketed noisy transcript must be rejected
    cands.append(
        {
            "audio": "wavs/vi_00.wav",
            "text": "[The moon] She gazed with a kind of wonder at the sky.",
            "speaker_id": "en:spkA",
            "language": "en",
            "gender": "female",
            "duration": 6.5,
            "source_repo": "parler-tts/libritts_r_filtered",
        }
    )
    for spk_idx, spk in enumerate(("en:spkA", "en:spkB")):
        for j in range(4):
            rel = f"wavs/en_{spk_idx}_{j}.wav"
            sf.write(str(pool / rel), _synth_tone(6.2, 160.0 + 30 * spk_idx, sr=24000), 24000, subtype="PCM_16")
            cands.append(
                {
                    "audio": rel,
                    "text": "She is really looking forward to meeting her classmates next Monday.",
                    "speaker_id": spk,
                    "language": "en",
                    "gender": "female",
                    "duration": 6.2,
                    "source_repo": "parler-tts/libritts_r_filtered",
                }
            )
    (pool / "candidates.json").write_text(json.dumps(cands, ensure_ascii=False), encoding="utf-8")

    # 1. Safe --out-dir guard MUST refuse to wipe a non-empty user folder!
    precious_dir = tmp_path / "user_important_folder"
    precious_dir.mkdir()
    precious_file = precious_dir / "thesis.docx"
    precious_file.write_text("DO NOT DELETE", encoding="utf-8")

    with pytest.raises(ValueError, match="Từ chối"):
        package_pool_speaker_lora(
            "vi:test_spk_01",
            speaker_name="demo_pool_host",
            pool_dir=pool,
            out_dir=precious_dir,
            encoder=_FreqSpeakerEncoder(),
        )
    assert precious_file.is_file() and precious_file.read_text(encoding="utf-8") == "DO NOT DELETE"

    # 2. Package cleanly into a fresh directory and verify ZERO train/val audio or ref_audio leakage!
    out_ds = tmp_path / "out_lora"
    summary = package_pool_speaker_lora(
        "vi:test_spk_01",
        speaker_name="demo_pool_host",
        target_minutes=3.0,
        english_replay_ratio=0.25,
        pool_dir=pool,
        out_dir=out_ds,
        encoder=_FreqSpeakerEncoder(),
    )
    assert summary.zip_path.is_file()
    assert summary.target_clips == 16
    assert summary.val_clips >= 3
    # Short epoch sweep (official guide: 1–3 epochs usually enough), one checkpoint per epoch
    assert vcol.LORA_MIN_STEPS <= summary.recommended_steps <= vcol.LORA_MAX_STEPS

    yaml_txt = (out_ds / "voxcpm2_lora.yaml").read_text(encoding="utf-8")
    assert "batch_size: 2" in yaml_txt and "grad_accum_steps: 4" in yaml_txt

    train_rows = [json.loads(ln) for ln in (out_ds / "train.jsonl").read_text(encoding="utf-8").splitlines() if ln.strip()]
    val_rows = [json.loads(ln) for ln in (out_ds / "val.jsonl").read_text(encoding="utf-8").splitlines() if ln.strip()]

    train_wav_set = {r["audio"] for r in train_rows} | {r["ref_audio"] for r in train_rows if r["ref_audio"]}
    val_wav_set = {r["audio"] for r in val_rows} | {r["ref_audio"] for r in val_rows if r["ref_audio"]}
    assert train_wav_set.isdisjoint(val_wav_set), f"Leaked WAVs between train & val: {train_wav_set & val_wav_set}"

    for r in train_rows + val_rows:
        assert r["ref_audio"] != r["audio"]

    # Re-running on an existing valid LoRA dataset dir succeeds cleanly
    summary2 = package_pool_speaker_lora(
        "vi:test_spk_01",
        speaker_name="demo_pool_host",
        target_minutes=3.0,
        english_replay_ratio=0.20,
        pool_dir=pool,
        out_dir=out_ds,
        encoder=_FreqSpeakerEncoder(),
    )
    assert summary2.target_clips == 16


def test_fail_closed_ecapa_whisper_hallucination_and_unified_lora_prep(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setattr(vcol, "TEMP_DIR", tmp_path / "temp")
    monkeypatch.setattr(venroll, "TEMP_DIR", tmp_path / "temp")
    # 1. Whisper hallucination detector catches YouTube subscribe/credits, loops, and silence
    good_wav = _synth_tone(6.0, 135.0)
    assert is_whisper_hallucination(
        "Hiện tượng khúc xạ ánh sáng xảy ra tại mặt phân cách.",
        "Hiện tượng khúc xạ ánh sáng xảy ra tại mặt phân cách.",
        good_wav,
        SR,
    )[0] is False
    assert is_whisper_hallucination(
        "Hãy subscribe đăng ký kênh và nhấn chuông để xem tiếp nhé!",
        "Hãy subscribe đăng ký kênh và nhấn chuông để xem tiếp nhé!",
        good_wav,
        SR,
    )[0] is True
    assert is_whisper_hallucination(
        "Xin chào các bạn xin chào các bạn xin chào các bạn xin chào các bạn.",
        "Xin chào các bạn xin chào các bạn xin chào các bạn xin chào các bạn.",
        good_wav,
        SR,
    )[0] is True
    mostly_silent = np.concatenate([_synth_tone(0.4, 140.0), np.zeros(int(5.6 * SR), dtype=np.float32)])
    assert is_whisper_hallucination(
        "Câu văn bình thường nhưng audio thực ra im lặng.",
        "Câu văn bình thường nhưng audio thực ra im lặng.",
        mostly_silent,
        SR,
    )[0] is True

    # 2. Fail-closed ECAPA when encoder is None (unless allow_unfiltered=True) or when 0 clips match anchor
    pad = np.zeros(int(0.9 * SR), dtype=np.float32)
    f1 = tmp_path / "lecture.wav"
    sf.write(
        str(f1),
        np.concatenate([_synth_tone(6.5, 130.0), pad] * 8),
        SR,
        subtype="PCM_24",
    )
    monkeypatch.setattr(vcol, "get_speaker_encoder", lambda: None)
    with pytest.raises(RuntimeError, match="ECAPA"):
        harvest_media_sources(
            [f1],
            speaker_name="fail_closed_probe",
            separate_vocals="never",
            out_dir=tmp_path / "ds_fail",
        )

    wrong_anchor = tmp_path / "wrong_female_anchor.wav"
    sf.write(str(wrong_anchor), _synth_tone(6.0, 245.0), SR, subtype="PCM_24")
    with pytest.raises(ValueError, match="ECAPA"):
        harvest_media_sources(
            [f1],
            speaker_name="mismatch_anchor_probe",
            anchor_voice=wrong_anchor,
            min_speaker_sim=0.75,
            separate_vocals="never",
            encoder=_FreqSpeakerEncoder(),
            out_dir=tmp_path / "ds_mismatch",
        )

    # 3. Unified build_lora_dataset rejects hallucinated segments and stops contaminants
    f_mix = tmp_path / "mix_lecture.wav"
    parts = []
    for hz in (130.0, 240.0, 131.0, 129.0, 130.0, 132.0, 128.0, 130.0, 131.0, 130.0):
        parts += [_synth_tone(6.5, hz), pad]
    sf.write(str(f_mix), np.concatenate(parts), SR, subtype="PCM_24")

    call_idx = {"n": 0}

    def fake_tx(_samples: np.ndarray, _sr: int) -> str:
        call_idx["n"] += 1
        if call_idx["n"] == 2:
            return "Đừng quên subscribe đăng ký kênh và bấm like video này nhé!"
        if call_idx["n"] == 3:
            # Raw digits in English ('at 6 a.m.') MUST be rejected BEFORE sea-g2p expands '6' -> 'sáu'!
            return "Ví dụ ta có câu I get up at 6 a.m. every morning."
        return "Đây là câu giảng bài chuẩn xác hoàn toàn bằng chữ tiếng Việt mượt mà."

    anchor_ok = tmp_path / "anchor_male.wav"
    sf.write(str(anchor_ok), _synth_tone(6.0, 130.0), SR, subtype="PCM_24")
    prep_summary = build_lora_dataset(
        f_mix,
        speaker_name="unified_prep_test",
        anchor_voice=anchor_ok,
        min_speaker_sim=0.75,
        separate_vocals="never",
        english_replay_ratio=0.0,
        encoder=_FreqSpeakerEncoder(),
        transcribe_fn=fake_tx,
        out_dir=tmp_path / "ds_unified",
    )
    # 10 raw -> 1 intruder rejected by ECAPA (9 left) -> 1 hallucination + 1 raw-digit ('6 a.m.') rejected -> 7 clean clips!
    assert prep_summary.total_clips == 7
    assert prep_summary.zip_path.is_file()
    with zipfile.ZipFile(prep_summary.zip_path, "r") as zf:
        assert not any(n.endswith(".zip") for n in zf.namelist())


def test_upgrade_voice_profile_creates_backup_and_preserves_verified_seed_transcript(
    tmp_path: Path, monkeypatch
) -> None:
    monkeypatch.setattr(venroll, "VOICES_DIR", tmp_path / "voices")
    monkeypatch.setattr(venroll, "TEMP_DIR", tmp_path / "temp")

    seed_wav = tmp_path / "seed_male.wav"
    sf.write(str(seed_wav), _synth_tone(8.0, 130.0), SR, subtype="PCM_24")
    human_verified_tx = "Mỗi điểm số đều là kết quả của hàng trăm giờ học kiên trì tại Empire Team."
    base_prof = venroll.enroll_voice(
        seed_wav,
        display_name="Empire Host Nam",
        voice_id="empire-nam-test",
        transcript=human_verified_tx,
        separate_vocals="never",
        extra={"rights_confirmed": True, "source_type": "custom_studio"},
    )

    extra_1 = tmp_path / "extra_1.wav"
    extra_2 = tmp_path / "extra_2.wav"
    intruder = tmp_path / "intruder_female.wav"
    sf.write(str(extra_1), _synth_tone(8.5, 131.0), SR, subtype="PCM_24")
    sf.write(str(extra_2), _synth_tone(8.5, 129.0), SR, subtype="PCM_24")
    sf.write(str(intruder), _synth_tone(7.5, 240.0), SR, subtype="PCM_24")

    # Whisper only transcribes the NEW extra segments — never overwrites the human-verified seed prompt!
    monkeypatch.setattr(
        venroll,
        "transcribe_segments",
        lambda segs, sr, **kw: [
            "Câu mở đầu cực kỳ hào hứng và bùng nổ năng lượng!",
            "Vì sao công thức này lại giúp giải nhanh gấp đôi nhỉ?",
        ][: len(segs)],
    )

    upgraded = upgrade_voice_profile(
        "empire-nam-test",
        [extra_1, intruder, extra_2],
        separate_vocals="never",
        min_speaker_sim=0.75,
        speaker_encoder=_FreqSpeakerEncoder(),
    )
    backup_dir = upgraded.dir / "backup_prev"
    initial_dir = upgraded.dir / "backup_initial"
    assert (backup_dir / "profile.json").is_file()
    assert (initial_dir / "profile.json").is_file()
    assert (backup_dir / "prompt_48k.wav").is_file()
    assert (backup_dir / "prompt_text.txt").read_text(encoding="utf-8") == base_prof.prompt_text
    # Human-verified seed transcript preserved intact in prompt_bank!
    bank_texts = {v["raw_text"] for v in (upgraded.extra.get("prompt_bank") or {}).values()}
    assert human_verified_tx in bank_texts
    assert upgraded.extra.get("rights_confirmed") is True
    assert upgraded.extra["acoustics"]["speaker_segments_rejected"] == 1
    assert upgraded.reference_duration_sec <= MAX_REF_DURATION_SEC

    # Transactional rollback: a failing 2nd upgrade (only intruder audio) restores upgraded profile intact!
    prev_json_bytes = (upgraded.dir / "profile.json").read_bytes()
    with pytest.raises(ValueError, match="ECAPA"):
        upgrade_voice_profile(
            "empire-nam-test",
            [intruder],
            separate_vocals="never",
            min_speaker_sim=0.75,
            speaker_encoder=_FreqSpeakerEncoder(),
        )
    assert (upgraded.dir / "profile.json").read_bytes() == prev_json_bytes
    assert (initial_dir / "prompt_text.txt").read_text(encoding="utf-8") == base_prof.prompt_text


def test_empire_inventory_and_hardened_colab_notebook() -> None:
    ref_dir = Path("research/english9-2026-11-03/voice-references")
    inputs = (ref_dir / "video-inventory.json", ref_dir / "sheet-video-links.json")
    missing = [path.as_posix() for path in inputs if not (REPO_ROOT / path).is_file()]
    if missing:
        pytest.skip("untracked Empire research inputs missing: " + ", ".join(missing))

    inv = list_empire_internal_sources(REPO_ROOT)
    assert inv["lms_english9"]["lecture_count"] >= 60
    assert inv["google_sheet_english9"]["drive_video_links_count"] >= 20
    assert "SEACrowd/bud500 (Apache-2.0)" in inv["open_apache2_corpora_16khz"]["recommended_datasets"]
    assert Path(inv["empire_nam_host"]["direction_1_instant_90s_script"]).is_file()
    assert Path(inv["empire_nam_host"]["direction_2_lora_12m_script"]).is_file()

    nb_path = REPO_ROOT / "colab" / "VoxCPM2_VN_LoRA_Studio.ipynb"
    nb = json.loads(nb_path.read_text(encoding="utf-8"))
    assert nb["nbformat"] == 4
    full_src = "\n".join("".join(c.get("source", [])) for c in nb["cells"])
    assert "300e4260b509066151d623dc9c0aa922cf82232b" in full_src
    assert "EVAL_SEEDS = [42, 107, 211]" in full_src
    assert "voxcpm2_lora_QA_FAILED_diagnostics.zip" in full_src
    assert "weights_sha256" in full_src
    assert "val.jsonl" in full_src

    assert vcli.main(["empire-sources"]) == 0
    assert vcli.main(["pool-speakers", "--min-minutes", "999"]) == 0
