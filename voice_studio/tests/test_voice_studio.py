"""Comprehensive unit & offline integration tests for ViVoice Studio."""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pytest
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

    # Inline prepositional phrase ('tại Empire Team!') must NOT hard-splice; standalone English clause DOES splice!
    assert VoxCPM2StudioEngine._can_cleanly_split_bilingual(res.spans) is False
    assert res.spans[-1].lang == "en" and res.spans[-1].text == "Empire Team!"

    standalone_en = norm.normalize("Ví dụ ta có câu: <en>She is looking forward to hearing from you.</en>")
    assert VoxCPM2StudioEngine._can_cleanly_split_bilingual(standalone_en.spans) is True

    # Multi-sentence capitalization in reference prompts
    multi = norm.normalize("Câu thứ nhất. câu thứ hai! câu thứ ba?", auto_en=False)
    assert multi.voxcpm_text == "Câu thứ nhất. Câu thứ hai! Câu thứ ba?"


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
    # Attached '343m' must expand to 'ba trăm bốn mươi ba mét', never 'mờ'!
    assert diff_words(
        "vận tốc khoảng ba trăm bốn mươi ba mét trên giây",
        "vận tốc khoảng 343m trên giây",
        expand_asr=True,
    ) == []

    from voice_studio.qa import _is_regional_onset_homophone

    assert _is_regional_onset_homophone("trọn", "chọn") is True
    assert _is_regional_onset_homophone("giây", "dây") is True
    assert _is_regional_onset_homophone("trừ", "chữ") is False  # Tone mismatch must NEVER pass as homophone!
    # Speaker-timbre checks moved to ECAPA: see test_clone_quality.py::test_ecapa_encoder_separates_real_speakers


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


def test_enroll_and_assemble_mastering(tmp_path: Path, monkeypatch) -> None:
    ensure_default_profiles()
    profiles = list_voice_profiles()
    assert len(profiles) >= 1
    monkeypatch.setattr("voice_studio.enroll.VOICES_DIR", tmp_path / "voices")

    monkeypatch.setattr("voice_studio.enroll.VOICES_DIR", tmp_path / "voices")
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
    assembled = assemble_and_master(
        [cr], prof, tmp_path / "mastered.wav", style_preset="tiktok-viral", master_audio=True, also_mp3=True
    )
    assert assembled.wav_path.exists()
    assert assembled.mp3_path is not None and assembled.mp3_path.exists()
    assert assembled.sample_rate == 48000
    assert assembled.clipped_samples == 0
    assert "acoustics" in prof.extra and "clone_grade" in prof.extra["acoustics"]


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


def test_auto_discover_lora_priority(tmp_path: Path, monkeypatch) -> None:
    import hashlib
    import voice_studio.pipeline as pl

    monkeypatch.setattr(pl, "LORAS_DIR", tmp_path)
    assert pl._auto_discover_lora("ngoc-huyen-2-0", None) is None

    base_dir = tmp_path / "vn-bilingual-base"
    base_dir.mkdir(parents=True)
    base_weights = base_dir / "lora_weights.safetensors"
    base_weights.write_bytes(b"base-lora-bytes")
    base_sha = hashlib.sha256(b"base-lora-bytes").hexdigest()

    # Unapproved LoRA or mismatched SHA-256 must NOT auto-bind
    assert pl._auto_discover_lora("ngoc-huyen-2-0", None) is None
    (base_dir / "training_report.json").write_text(
        json.dumps({"gate_passed": True, "weights_sha256": "0" * 64}), encoding="utf-8"
    )
    assert pl._auto_discover_lora("ngoc-huyen-2-0", None) is None

    # Valid gate_passed + matching SHA-256 auto-binds cleanly
    (base_dir / "training_report.json").write_text(
        json.dumps({"gate_passed": True, "weights_sha256": base_sha}), encoding="utf-8"
    )
    assert pl._auto_discover_lora("ngoc-huyen-2-0", None) == str(base_dir.resolve())

    # Speaker-specific approved LoRA overrides base LoRA
    spk_dir = tmp_path / "ngoc-huyen-2-0"
    spk_dir.mkdir(parents=True)
    (spk_dir / "lora_weights.safetensors").write_bytes(b"spk-lora-bytes")
    (spk_dir / "APPROVED").write_text("ok", encoding="utf-8")
    assert pl._auto_discover_lora("ngoc-huyen-2-0", None) == str(spk_dir.resolve())

    # README-QA-FAILED.txt blocks both auto-discovery and explicit --lora, and missing --lora fails loudly
    (spk_dir / "README-QA-FAILED.txt").write_text("failed", encoding="utf-8")
    assert pl._auto_discover_lora("ngoc-huyen-2-0", None) == str(base_dir.resolve())
    with pytest.raises(RuntimeError, match="README-QA-FAILED"):
        pl._auto_discover_lora("ngoc-huyen-2-0", str(spk_dir))
    with pytest.raises(FileNotFoundError):
        pl._auto_discover_lora("ngoc-huyen-2-0", str(tmp_path / "does-not-exist-lora"))


def test_bilingual_tag_shielding_and_dub_linter() -> None:
    from voice_studio.dubbing import CueEntry, audit_cues

    chunker = ProsodicChunker()
    # 1. Multi-sentence English span inside <en>...</en> must NEVER split mid-tag or speak raw '</en>'
    chunks = chunker.chunk_text("Nhìn vào dùng: <en>look at. Look at the board, please.</en>")
    assert len(chunks) == 1
    assert "</en>" not in chunks[0].normalized.voxcpm_text.lower()
    assert "slash" not in chunks[0].normalized.voxcpm_text.lower()
    assert "Look at the board, please." in chunks[0].normalized.voxcpm_text

    # 2. Digits inside <en>...</en> expand to English words ('six'), NEVER Vietnamese ('sáu')
    norm = VietnameseTextNormalizer()
    r_time = norm.normalize("Thức dậy là <en>get up: I get up at 6 a.m.</en>")
    assert "six a.m." in r_time.voxcpm_text.lower()
    assert "sáu" not in r_time.voxcpm_text.lower()

    # 3. ASR comparator must NOT turn Vietnamese word 'nha' after a digit ('3 nha') into 'nờ hát a'
    diffs = diff_words("từ một đến ba nha", "từ 1 đến 3 nha", expand_asr=True)
    assert diffs == []

    # 4. Pre-flight dubbing linter catches overlap, untagged 'to V', and 3-span 'Labi Om' sandwich
    bad_cues = [
        CueEntry("c1", 0.0, 2.5, "Công thức S + V cộng to V."),
        CueEntry("c2", 2.4, 5.5, "<en>Come down with</en> là bị ốm: <en>He came down with the flu.</en>"),
    ]
    rep = audit_cues(bad_cues, base_tempo=1.15, video_duration_sec=6.0)
    assert rep.ok is False  # c2 overlaps c1
    joined_w = " | ".join(rep.warnings)
    assert "S + V" in joined_w
    assert "to V" in joined_w
    assert "bilingual_splice" in joined_w

    clean_cues = [
        CueEntry("c1", 0.15, 2.20, "Phần một: từ để hỏi cộng <en>to verb</en>!"),
        CueEntry("c2", 2.35, 5.80, "Bị ốm dùng <en>come down with: He came down with the flu.</en>"),
    ]
    rep_ok = audit_cues(clean_cues, base_tempo=1.15, video_duration_sec=6.0)
    assert rep_ok.ok is True
    assert rep_ok.warnings == []


def test_dub_video_from_spec_cache_resynth_and_stereo_pan_lufs(tmp_path: Path, monkeypatch, offline_dub) -> None:
    import subprocess
    import voice_studio.dubbing as db
    import voice_studio.pipeline as pl
    from voice_studio.enroll import VoiceProfile, find_ffmpeg

    sr = 48000
    vid_path = tmp_path / "source.mp4"
    sfx_path = tmp_path / "sfx.wav"
    out_mp4 = tmp_path / "out_dubbed.mp4"
    out_srt = tmp_path / "out_dubbed.srt"
    job_dir = tmp_path / "job"

    # Generate 4.5s dummy MP4 video via ffmpeg
    subprocess.run(
        [
            find_ffmpeg(), "-v", "error", "-y",
            "-f", "lavfi", "-i", "color=c=black:s=320x240:r=30:d=4.5",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", str(vid_path),
        ],
        check=True,
    )
    # Generate quiet stereo SFX bed
    t_sfx = np.linspace(0.0, 4.5, int(4.5 * sr), endpoint=False, dtype=np.float32)
    sfx_stereo = np.stack([0.04 * np.sin(2 * np.pi * 330.0 * t_sfx), 0.04 * np.sin(2 * np.pi * 440.0 * t_sfx)], axis=1)
    sf.write(str(sfx_path), sfx_stereo, sr, subtype="PCM_16")

    # Dummy voice profile
    v_dir = tmp_path / "voice_prof"
    v_dir.mkdir(parents=True)
    ref_wav = v_dir / "ref.wav"
    t_v = np.linspace(0.0, 1.2, int(1.2 * sr), endpoint=False, dtype=np.float32)
    synth_wave = (0.28 * np.sin(2 * np.pi * 210.0 * t_v) + 0.10 * np.sin(2 * np.pi * 420.0 * t_v)).astype(np.float32)
    sf.write(str(ref_wav), synth_wave, sr, subtype="PCM_24")
    dummy_prof = VoiceProfile(
        voice_id="test-dub-voice",
        display_name="Test Dub Voice",
        gender="female",
        accent="Bắc",
        source_file=str(ref_wav),
        created_at="2026-11-18T00:00:00Z",
        sample_rate=sr,
        prompt_wav=str(ref_wav),
        prompt_duration_sec=1.2,
        prompt_text="Xin chào.",
        raw_transcript="Xin chào.",
        reference_wav=str(ref_wav),
        reference_duration_sec=1.2,
        room_tone_wav="",
        vocal_separated=False,
        bgm_ratio=0.0,
        snr_db=35.0,
    )

    synth_calls: list[tuple[str | None, int]] = []

    class _FakeEngine:
        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, profile, cfg, *, seed: int, cfg_override=None, temp_override=None):
            synth_calls.append((ch.scene_id, seed))
            return CandidateTake(
                seed=seed,
                cfg_value=float(cfg_override or 1.8),
                samples=synth_wave.copy(),
                sample_rate=sr,
                duration_sec=round(len(synth_wave) / sr, 3),
                generation_sec=0.01,
                mode_used="voxcpm2:bilingual_splice",
            )

    class _FakeReranker:
        _asr = None

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def score_candidates(self, ch, takes, *, use_asr=True, ref_embedding=None, speaker_encoder=None):
            for tk in takes:
                tk.asr_text = ch.normalized.voxcpm_text
                tk.cer_score = 0.0
                tk.syllable_errors = 0.0
                tk.timbre_similarity = 0.75
                tk.total_score = 100.0
                tk.qa_notes = []
            return takes

    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda v, **kw: dummy_prof)
    monkeypatch.setattr(pl, "_make_engine", lambda cfg, prof: _FakeEngine())
    monkeypatch.setattr(db, "PronunciationReranker", _FakeReranker)
    monkeypatch.setattr(db, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(db, "check_hardware", lambda **kw: type("HW", (), {"gpu_name": "CPUStub", "free_vram_gib": 12.0})())

    spec_file = tmp_path / "cues.json"
    spec_file.write_text(
        json.dumps(
            {
                "video": str(vid_path),
                "sfx_wav": str(sfx_path),
                "out_mp4": str(out_mp4),
                "out_srt": str(out_srt),
                "job_dir": str(job_dir),
                "voice": "test-dub-voice",
                "base_tempo": 1.15,
                "cues": [
                    {"id": "c1", "start": 0.15, "end": 2.00, "text": "Phần một: từ để hỏi cộng <en>to verb</en>!"},
                    {"id": "c2", "start": 2.15, "end": 4.25, "text": "Bị ốm dùng <en>come down with: He came down with the flu.</en>"},
                ],
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    res1 = db.dub_video_from_spec(spec_file, max_takes=1)
    assert res1["export_ok"] and res1["status"] == "needs_review"
    assert out_mp4.is_file() and out_srt.is_file()
    assert len(synth_calls) == 2
    first_c1_seed = synth_calls[0][1]
    assert -16.5 <= res1["mix_info"]["integrated_lufs"] <= -12.5

    # Run 2 with --resynth c1: c2 MUST come from SHA-1 chunk_cache (0 synth calls), while c1 MUST roll a NEW seed!
    synth_calls.clear()
    res2 = db.dub_video_from_spec(spec_file, resynth_cues={"c1"}, max_takes=1)
    assert res2["export_ok"] and res2["status"] == "needs_review"
    assert len(synth_calls) == 1
    assert synth_calls[0][0] == "c1"
    assert synth_calls[0][1] != first_c1_seed

    manifest = json.loads((job_dir / "manifest.json").read_text(encoding="utf-8"))
    assert len(manifest["cue_timings"]) == 2
    assert len(manifest["chunk_details"]) == 2
    assert all("clipped_ms" in ct for ct in manifest["cue_timings"])


def test_normalizer_supplementary_audit_cases(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    n = VietnameseTextNormalizer()

    assert n.normalize("Phiên bản v2.6 ra mắt.", auto_en=True).voxcpm_text == "Phiên bản vê hai chấm sáu ra mắt."
    assert (
        n.normalize("Liên hệ admin@empire.edu.vn", auto_en=True).voxcpm_text
        == "Liên hệ admin a còng empire chấm e đu chấm vê en"
    )
    assert n.normalize("Thế kỷ XXI.", auto_en=True).voxcpm_text == "Thế kỷ hai mươi mốt."
    assert "khoá mười hai" in n.normalize("Học sinh khoá XII tập III bài VI.", auto_en=True).voxcpm_text.lower()
    assert n.normalize("Giá $5 hoặc 100 USD.", auto_en=True).voxcpm_text == "Giá năm đô la hoặc một trăm đô la."
    assert n.normalize("Lúc 9:00 sáng.", auto_en=True).voxcpm_text == "Lúc chín giờ sáng."
    assert n.normalize("Covid-19 và F-16.", auto_en=True).voxcpm_text == "Covid mười chín và ép mười sáu."
    assert n.normalize("Giảm còn 45k.", auto_en=True).voxcpm_text == "Giảm còn bốn mươi lăm nghìn."

    acronyms = n.normalize("Trí tuệ AI, giám đốc CEO, chỉ số IQ, OpenAI và buổi Q&A.", auto_en=True).voxcpm_text
    assert "a i" in acronyms
    assert "xi i âu" in acronyms
    assert "ai kiu" in acronyms
    assert "OpenAI" in acronyms
    assert "hỏi đáp" in acronyms

    cased = n.normalize("Tại Hà Nội có trường Chu Văn An lập từ năm 1908.", auto_en=True).voxcpm_text
    assert "Hà Nội" in cased
    assert "Chu Văn An" in cased
    assert "một nghìn chín trăm lẻ tám" in cased


def test_chunker_long_unpunctuated_conjunctions_and_comma_intent(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    chunker = ProsodicChunker()

    # 61-syllable sentence with zero commas -> must split at conjunctions into >=2 chunks, each <=35 syllables
    long_61 = (
        "Khi ánh sáng truyền từ môi trường không khí trong suốt sang môi trường nước đặc hơn với một góc nghiêng "
        "nhất định thì tia sáng sẽ bị gãy khúc ngay tại mặt phân cách giữa hai môi trường và làm cho chiếc đũa "
        "thẳng nhìn giống hệt như đang bị bẻ cong khi ta cắm nghiêng vào trong cốc nước."
    )
    from voice_studio.chunker import _estimate_syllables

    assert _estimate_syllables(long_61) >= 58
    chunks = chunker.chunk_text(long_61)
    assert len(chunks) >= 2
    assert all(c.syllable_estimate <= 35 for c in chunks)
    assert all(c.pause_after <= 0.3 for c in chunks[:-1])

    # Mid-sentence comma split at index 0 must NOT become 'hook' and must keep pause_after <= 0.3
    comma_sent = (
        "Năm 2024 hệ thống ghi nhận hơn hai triệu lượt truy cập mỗi tháng, "
        "tăng gấp đôi so với cùng kỳ của năm trước đó."
    )
    c_chunks = chunker.chunk_text(comma_sent)
    assert len(c_chunks) >= 2
    assert c_chunks[0].raw_text.endswith(",")
    assert c_chunks[0].intent != "hook"
    assert c_chunks[0].pause_after <= 0.3

    # Hook only when ending with !/? or carrying [hào hứng]
    assert chunker.chunk_text("Hôm nay chúng ta học về khúc xạ ánh sáng.")[0].intent == "explain"
    assert chunker.chunk_text("Sự thật gây sốc ngay từ giây đầu tiên!")[0].intent == "hook"
    assert chunker.chunk_text("[hào hứng] Hôm nay cùng khám phá vật lý.")[0].intent == "hook"

    # Single-line 2-speaker dialogue joined with space (as vidgen continuous mode produces)
    dlg = chunker.chunk_text("[Nam:empire-nam]: Đố cậu câu này nhé! [Nữ:ngoc-huyen-beta]: Câu gì thế?")
    assert len(dlg) == 2
    assert [d.voice_id for d in dlg] == ["empire-nam", "ngoc-huyen-beta"]


def test_bilingual_min_en_words_threshold(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    from voice_studio.engines.base import SynthesisConfig
    from voice_studio.engines.voxcpm_engine import VoxCPM2StudioEngine

    chunker = ProsodicChunker()
    cfg = SynthesisConfig(bilingual_min_en_words=3)

    ch_prop = chunker.chunk_text("Đăng ký kênh Empire Team để học tốt hơn nhé.")[0]
    assert VoxCPM2StudioEngine._can_cleanly_split_bilingual(ch_prop.normalized.spans) is False
    assert VoxCPM2StudioEngine._should_use_bilingual_ref(ch_prop.normalized.spans, cfg) is False

    ch_splice = chunker.chunk_text("Ví dụ ta có câu: <en>She is looking forward to hearing from you.</en>")[0]
    assert VoxCPM2StudioEngine._can_cleanly_split_bilingual(ch_splice.normalized.spans) is True

    ch_dense = chunker.chunk_text(
        "Trong bài thi này gồm có present simple, present continuous và modal verbs rất quan trọng."
    )[0]
    assert VoxCPM2StudioEngine._should_use_bilingual_ref(ch_dense.normalized.spans, cfg) is True


def test_server_gpu_lock_serializes_requests_and_enroll_never_blocks_health(tmp_path: Path, monkeypatch) -> None:
    import asyncio
    import io
    import threading
    import time
    import httpx
    import voice_studio.server as srv
    from voice_studio.enroll import VoiceProfile

    monkeypatch.setattr(srv, "TEMP_DIR", tmp_path)

    active = 0
    max_active = 0
    lock = threading.Lock()

    class _FakeRes:
        def __init__(self, w: Path) -> None:
            self.job_dir = tmp_path
            self.engine = "voxcpm2"
            self.voice_id = "empire-nam"
            self.wav_path = w
            self.mp3_path = None
            self.srt_path = tmp_path / "s.srt"
            self.review_html_path = tmp_path / "r.html"
            self.duration_sec = 1.0
            self.mean_score = 99.0
            self.mean_cer = 0.0
            self.needs_review = []
            self.license_warning = None
            self.words = []
            self.scene_outputs = {}

    dummy_wav = tmp_path / "out.wav"
    dummy_wav.write_bytes(b"RIFF")

    def slow_synth(**kw):
        nonlocal active, max_active
        with lock:
            active += 1
            max_active = max(max_active, active)
        time.sleep(0.15)
        with lock:
            active -= 1
        return _FakeRes(dummy_wav)

    enroll_started = threading.Event()
    enroll_finish = threading.Event()

    def slow_enroll(media_p, **kw):
        enroll_started.set()
        enroll_finish.wait(timeout=3.0)
        return VoiceProfile(
            voice_id="enrolled-v", display_name="Enrolled", gender="male", accent="Bắc",
            source_file=str(media_p), created_at="now", sample_rate=48000,
            prompt_wav=str(dummy_wav), prompt_duration_sec=1.0, prompt_text="Xin chào.",
            raw_transcript="Xin chào.", reference_wav=str(dummy_wav), reference_duration_sec=1.0,
            room_tone_wav="", vocal_separated=False, bgm_ratio=0.0, snr_db=30.0,
        )

    monkeypatch.setattr(srv._pipeline, "synthesize", slow_synth)
    monkeypatch.setattr(srv, "enroll_voice", slow_enroll)

    async def _run_checks() -> None:
        transport = httpx.ASGITransport(app=srv.app)
        async with httpx.AsyncClient(transport=transport, base_url="http://test") as ac:
            r1, r2 = await asyncio.gather(
                ac.post("/v1/studio/synthesize", json={"voice": "empire-nam", "text": "Câu 1."}),
                ac.post("/v1/studio/synthesize", json={"voice": "empire-nam", "text": "Câu 2."}),
            )
            assert r1.status_code == 200 and r2.status_code == 200
            assert max_active == 1

            # Start slow enroll in threadpool via ASGI request, then concurrently probe /health and /v1/status!
            enroll_task = asyncio.create_task(
                ac.post(
                    "/v1/voices/enroll",
                    files={"file": ("sample.wav", io.BytesIO(b"RIFF"), "audio/wav")},
                    data={"display_name": "Test"},
                )
            )
            for _ in range(50):
                if enroll_started.is_set():
                    break
                await asyncio.sleep(0.02)
            assert enroll_started.is_set()

            r_h = await ac.get("/health")
            r_s = await ac.get("/v1/status")
            assert r_h.status_code == 200
            assert r_s.status_code == 200 and r_s.json()["busy"] is True
            enroll_finish.set()
            r_en = await enroll_task
            assert r_en.status_code == 200
            assert (await ac.get("/v1/status")).json()["busy"] is False

    asyncio.run(_run_checks())


def test_take_cache_crash_recovery_single_sentence_edit_and_vieneu_without_voxcpm(
    tmp_path: Path, monkeypatch
) -> None:
    import builtins
    import voice_studio.config as vcfg
    import voice_studio.pipeline as pl
    from voice_studio.config import HardwareStatus, clean_temp_dir, prune_takes_cache
    from voice_studio.engines.base import SynthesisConfig
    import voice_studio.enroll as enr
    from voice_studio.enroll import VoiceProfile

    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    monkeypatch.setattr(enr, "VOICES_DIR", tmp_path / "voices")
    sr = 48000
    t = np.linspace(0.0, 1.1, int(1.1 * sr), endpoint=False, dtype=np.float32)
    wave_arr = (0.25 * np.sin(2 * np.pi * 200.0 * t)).astype(np.float32)
    prof_dir = tmp_path / "voices" / "cache-v"
    prof_dir.mkdir(parents=True)
    ref_wav = prof_dir / "prompt_48k.wav"
    sf.write(str(ref_wav), wave_arr, sr, subtype="PCM_24")
    prof = VoiceProfile(
        voice_id="cache-v", display_name="Cache Voice", gender="male", accent="Bắc",
        source_file=str(ref_wav), created_at="now", sample_rate=sr,
        prompt_wav=str(ref_wav), prompt_duration_sec=1.1, prompt_text="Xin chào.",
        raw_transcript="Xin chào.", reference_wav=str(ref_wav), reference_duration_sec=1.1,
        room_tone_wav="", vocal_separated=False, bgm_ratio=0.0, snr_db=35.0,
    )
    prof.save()

    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda v, **kw: prof)
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(vcfg, "check_hardware", lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0))

    called_chunks: list[int] = []
    should_crash = {"on": True}

    class CrashAtChunk2Engine:
        lora_report = None
        model_path = "mock-voxcpm2"

        def __init__(self, lora_path=None) -> None:
            pass

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, p, cfg, *, seed, cfg_override=None):
            called_chunks.append(ch.index)
            if should_crash["on"] and ch.index == 2:
                raise RuntimeError("Simulated GPU OOM at chunk 3")
            return CandidateTake(
                seed=seed, cfg_value=float(cfg_override or 1.8), samples=wave_arr.copy(),
                sample_rate=sr, duration_sec=1.1, generation_sec=0.01, mode_used="voxcpm2:continuation",
            )

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", CrashAtChunk2Engine)
    cfg = SynthesisConfig(engine="voxcpm2", candidates_per_chunk=1, enable_asr_rerank=False)
    four_sents = "Câu thứ nhất rất rõ. Câu thứ hai tiếp nối. Câu thứ ba bị lỗi. Câu thứ tư kết thúc."

    # Cancellation after one sentence must skip both the next engine call and assembly.
    from voice_studio.runtime.errors import JobCancelled
    events = []
    with pytest.raises(JobCancelled):
        pl.VoiceStudioPipeline().synthesize(
            voice="cache-v", text=four_sents, config=cfg, out_dir=tmp_path / "cancel",
            use_take_cache=False, cancel_check=lambda: bool(called_chunks), progress_event=events.append,
        )
    assert called_chunks == [0]
    assert events == [{"stage": "generating", "done": 0, "total": 4}]
    assert not (tmp_path / "cancel/manifest.json").exists()
    called_chunks.clear()

    with pytest.raises(RuntimeError, match="Simulated GPU OOM"):
        pl.VoiceStudioPipeline().synthesize(voice="cache-v", text=four_sents, config=cfg, out_dir=tmp_path / "run1")
    assert called_chunks == [0, 1, 2]

    # Retry after crash: chunks 0 & 1 MUST hit take cache; engine ONLY called for chunk >= 2!
    called_chunks.clear()
    should_crash["on"] = False
    res_ok = pl.VoiceStudioPipeline().synthesize(voice="cache-v", text=four_sents, config=cfg, out_dir=tmp_path / "run2")
    assert called_chunks == [2, 3]
    manifest = json.loads(res_ok.manifest_path.read_text(encoding="utf-8"))
    assert manifest["modes"] == {"continuation": 4}

    # Edit 1 sentence out of 10 -> engine ONLY called for that 1 edited sentence!
    ten_a = [f"Đây là câu kiểm thử độc lập số {w} trong bài." for w in ("một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười")]
    called_chunks.clear()
    pl.VoiceStudioPipeline().synthesize(voice="cache-v", text=" ".join(ten_a), config=cfg, out_dir=tmp_path / "ten1")
    assert len(called_chunks) == 10

    ten_b = list(ten_a)
    ten_b[4] = "Câu số năm vừa được biên tập viên viết lại hoàn toàn mới."
    called_chunks.clear()
    pl.VoiceStudioPipeline().synthesize(voice="cache-v", text=" ".join(ten_b), config=cfg, out_dir=tmp_path / "ten2")
    assert called_chunks == [4]

    # Rescore QA from cache without calling engine at all
    called_chunks.clear()
    pl.VoiceStudioPipeline().synthesize(voice="cache-v", text=" ".join(ten_b), config=cfg, rescore_qa=True, out_dir=tmp_path / "ten3")
    assert called_chunks == []

    # Prune takes cache & clean temp dir
    rep_dry = prune_takes_cache(older_than_days=0.0, dry_run=True)
    assert rep_dry["total_takes"] >= 11 and rep_dry["removed_takes"] >= 11
    rep_del = prune_takes_cache(older_than_days=0.0, dry_run=False)
    assert rep_del["removed_takes"] >= 11

    stale_tmp = tmp_path / "temp" / "pytest_old_session"
    stale_tmp.mkdir(parents=True)
    (stale_tmp / "dummy.bin").write_bytes(b"x" * 1024)
    cleaned = clean_temp_dir(older_than_hours=0.0)
    assert cleaned["removed_entries"] == 1 and not stale_tmp.exists()

    # Simulate ImportError for `voxcpm` -> `engine="vieneu"` MUST still run cleanly!
    class FakeVieNeu:
        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, p, cfg, *, seed, temp_override=None):
            return CandidateTake(
                seed=seed, cfg_value=0.78, samples=wave_arr.copy(),
                sample_rate=sr, duration_sec=1.1, generation_sec=0.01, mode_used="vieneu:v3turbo",
            )

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", None)
    monkeypatch.setattr(pl, "VieNeuV3TurboEngine", FakeVieNeu)
    real_import = builtins.__import__

    def block_voxcpm(name, *a, **kw):
        if name == "voxcpm" or name.startswith("voxcpm."):
            raise ImportError("voxcpm intentionally missing")
        return real_import(name, *a, **kw)

    monkeypatch.setattr(builtins, "__import__", block_voxcpm)
    res_vn = pl.VoiceStudioPipeline().synthesize(
        voice="cache-v",
        text="Xin chào tiếng Việt.",
        config=SynthesisConfig(engine="vieneu", candidates_per_chunk=1, enable_asr_rerank=False),
        out_dir=tmp_path / "vn_ok",
    )
    assert res_vn.engine == "vieneu" and res_vn.wav_path.is_file()




