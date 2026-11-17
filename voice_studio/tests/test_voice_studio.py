"""Comprehensive unit & offline integration tests for ViVoice Studio."""
from __future__ import annotations

from pathlib import Path

import numpy as np
import soundfile as sf
from fastapi.testclient import TestClient

from voice_studio.align import AlignedWord, align_tokens_in_window, export_srt
from voice_studio.chunker import ProsodicChunker
from voice_studio.config import STUDIO_DATA_ROOT
from voice_studio.engines.base import CandidateTake, ChunkSynthResult
from voice_studio.enroll import enroll_voice, ensure_default_profiles, list_voice_profiles
from voice_studio.mastering import assemble_and_master
from voice_studio.normalizer import VietnameseTextNormalizer, is_plausible_vietnamese_ascii_syllable
from voice_studio.qa import diff_words, evaluate_acoustics
from voice_studio.server import app


def test_environment_points_to_d_drive() -> None:
    assert str(STUDIO_DATA_ROOT).upper().startswith("D:")


def test_vietnamese_phonotactics_filter() -> None:
    assert is_plausible_vietnamese_ascii_syllable("nam") is True
    assert is_plausible_vietnamese_ascii_syllable("toan") is True
    assert is_plausible_vietnamese_ascii_syllable("nghieng") is True
    assert is_plausible_vietnamese_ascii_syllable("Grammar") is False
    assert is_plausible_vietnamese_ascii_syllable("Phrasal") is False
    assert is_plausible_vietnamese_ascii_syllable("Empire") is False
    assert is_plausible_vietnamese_ascii_syllable("Stream") is False


def test_normalizer_stem_abbreviations_and_bilingual() -> None:
    norm = VietnameseTextNormalizer()
    res = norm.normalize(
        "Trong SGK THPT năm 2026, xe chạy 54 km/h ở 25°C với <math>b² - 4ac</math> tại Empire Team!"
    )
    assert "sách giáo khoa" in res.voxcpm_text.lower()
    assert "trung học phổ thông" in res.voxcpm_text.lower()
    assert "hai nghìn không trăm hai mươi sáu" in res.voxcpm_text.lower()
    assert "ki lô mét trên giờ" in res.voxcpm_text.lower()
    assert "độ xê" in res.voxcpm_text.lower()
    assert "bê bình phương trừ bốn a xê" in res.voxcpm_text.lower()
    assert res.has_english is True
    assert "<en>Empire Team</en>" in res.vieneu_text
    assert "<en>" not in res.voxcpm_text
    assert res.voxcpm_text.endswith("!")
    assert res.voxcpm_text[0].isupper()
    from voice_studio.engines.voxcpm_engine import VoxCPM2StudioEngine

    assert VoxCPM2StudioEngine._can_cleanly_split_bilingual(res.spans) is True
    assert res.spans[-1].lang == "en" and res.spans[-1].text == "Empire Team!"


def test_normalizer_preserves_assimilated_loanwords_and_questions() -> None:
    norm = VietnameseTextNormalizer()
    res = norm.normalize("Vì sao video khoa học trên tiktok này lại cuốn hút đến vậy? [cười]")
    assert res.has_english is False
    assert "[cười]" in res.vieneu_text
    assert "[cười]" not in res.voxcpm_text
    assert res.voxcpm_text.endswith("?")

    ell = norm.normalize("Cơm vừa chín là... cạch!")
    assert ell.voxcpm_text == "Cơm vừa chín là... cạch!"

    assert diff_words(
        "vận tốc năm mươi bốn ki lô mét trên giờ ở hai mươi lăm độ xê với bê bình phương trừ bốn a xê",
        "vận tốc 54 km trên giờ ở 25 độ C với B bình phương trừ 4AC",
        expand_asr=True,
    ) == []


def test_chunker_intents_and_scene_splitting() -> None:
    chunker = ProsodicChunker()
    scenes = [
        ("s1", "Cơm vừa chín là... cạch! Vì sao nồi cơm tự biết nhảy nút?"),
        ("s2", "Bí mật nằm ở nam châm nhiệt dưới đáy nồi."),
    ]
    chunks = chunker.chunk_scenes(scenes)
    assert len(chunks) >= 2
    q_chunks = [c for c in chunks if c.raw_text.endswith("?")]
    assert q_chunks and q_chunks[0].intent == "question"
    assert q_chunks[0].recommended_cfg == 1.60
    assert chunks[-1].scene_id == "s2"


def test_alignment_preserves_exact_script_token_count(tmp_path: Path) -> None:
    script = "Diện tích 50m² tăng 20% trong năm 2026."
    tokens = script.split()
    asr_words = [
        ("Diện", 1.00, 1.22),
        ("tích", 1.23, 1.45),
        ("năm", 1.48, 1.65),
        ("mươi", 1.66, 1.85),
        ("mét", 1.86, 2.05),
        ("vuông", 2.06, 2.30),
        ("tăng", 2.32, 2.55),
        ("hai", 2.56, 2.72),
        ("mươi", 2.73, 2.90),
        ("phần", 2.91, 3.10),
        ("trăm", 3.11, 3.32),
        ("trong", 3.35, 3.55),
        ("năm", 3.56, 3.76),
        ("hai", 3.78, 3.95),
        ("nghìn", 3.96, 4.20),
    ]
    aligned = align_tokens_in_window(tokens, asr_words, 1.0, 4.5)
    assert [w.text for w in aligned] == tokens
    assert aligned[0].t0 >= 1.0
    assert aligned[-1].t1 <= 4.5
    for a, b in zip(aligned, aligned[1:]):
        assert a.t0 <= a.t1 <= b.t0 + 1e-6

    srt_file = export_srt(aligned, tmp_path / "out.srt")
    assert srt_file.exists()
    assert "50m²" in srt_file.read_text(encoding="utf-8")


def test_enroll_and_assemble_mastering(tmp_path: Path) -> None:
    ensure_default_profiles()
    profiles = list_voice_profiles()
    assert len(profiles) >= 1

    # Synthetic clean sine speech-like test signal to verify enroll + mastering without GPU
    sr = 48000
    t = np.linspace(0, 4.0, int(4.0 * sr), endpoint=False, dtype=np.float32)
    synth = 0.25 * np.sin(2 * np.pi * 180.0 * t) + 0.1 * np.sin(2 * np.pi * 360.0 * t)
    wav_in = tmp_path / "sample_voice.wav"
    sf.write(str(wav_in), synth, sr, subtype="PCM_24")

    prof = enroll_voice(
        wav_in,
        display_name="Unit Test Voice",
        voice_id="unit-test-voice-tmp",
        transcript="Xin chào đây là câu kiểm thử đơn vị.",
        separate_vocals="never",
    )
    assert Path(prof.prompt_wav).exists()
    assert prof.sample_rate == 48000

    take = CandidateTake(
        seed=42,
        cfg_value=1.9,
        samples=synth[: int(1.5 * sr)],
        sample_rate=sr,
        duration_sec=1.5,
        generation_sec=0.2,
        mode_used="test",
    )
    pen, _ = evaluate_acoustics(take, expected_syllables=6)
    assert pen == 0.0
    assert len(diff_words("bứt phá", "bức phá")) == 1

    cr = ChunkSynthResult(
        chunk_index=0,
        scene_id="s1",
        raw_text="Xin chào các bạn.",
        normalized_text="Xin chào các bạn.",
        intent="hook",
        pause_after=0.3,
        selected=take,
    )
    assembled = assemble_and_master([cr], prof, tmp_path / "mastered.wav", master_audio=True, also_mp3=True)
    assert assembled.wav_path.exists()
    assert assembled.mp3_path is not None and assembled.mp3_path.exists()
    assert assembled.sample_rate == 48000
    assert assembled.clipped_samples == 0

    import shutil

    shutil.rmtree(prof.dir, ignore_errors=True)


def test_fastapi_server_and_gradio_ui() -> None:
    client = TestClient(app)
    r_health = client.get("/health")
    assert r_health.status_code == 200
    assert "voxcpm2" in r_health.json()["engines"]

    r_voices = client.get("/v1/voices")
    assert r_voices.status_code == 200
    assert len(r_voices.json()["voices"]) >= 1

    from voice_studio.ui import build_ui

    demo = build_ui()
    assert demo is not None
