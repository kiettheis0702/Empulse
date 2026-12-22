"""Regression tests for clone-quality scoring, enrollment prompts, LoRA loading and voice-rights guards."""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf

from voice_studio import qa
from voice_studio.chunker import ProsodicChunker
from voice_studio.config import HardwareStatus, VOICES_DIR
from voice_studio.engines.base import CandidateTake, SynthesisConfig
from voice_studio.enroll import VoiceProfile
from voice_studio.normalizer import VietnameseTextNormalizer

SR = 48000


def _tone(sec: float, sr: int = SR, f: float = 180.0, amp: float = 0.25) -> np.ndarray:
    t = np.linspace(0, sec, int(sec * sr), endpoint=False, dtype=np.float32)
    return (amp * np.sin(2 * np.pi * f * t) + 0.4 * amp * np.sin(2 * np.pi * 2 * f * t)).astype(np.float32)


def _take(seed: int = 1, sec: float = 1.6) -> CandidateTake:
    return CandidateTake(
        seed=seed, cfg_value=1.8, samples=_tone(sec), sample_rate=SR,
        duration_sec=sec, generation_sec=0.01, mode_used="test",
    )


def _dominant_hz(samples: np.ndarray, sr: int) -> float:
    spec = np.abs(np.fft.rfft(samples[: sr * 2]))
    return float(np.fft.rfftfreq(len(samples[: sr * 2]), 1.0 / sr)[int(np.argmax(spec))])


def _profile(tmp_path: Path | None = None, **over) -> VoiceProfile:
    base = dict(
        voice_id="unit-voice", display_name="Unit Voice", gender="male", accent="Bắc",
        source_file=r"D:\recordings\host.wav", created_at="2026-11-18T00:00:00", sample_rate=SR,
        prompt_wav="", prompt_duration_sec=2.0, prompt_text="Xin chào các bạn.", raw_transcript="Xin chào các bạn.",
        reference_wav="", reference_duration_sec=2.0, room_tone_wav="", vocal_separated=False,
        bgm_ratio=0.0, snr_db=40.0,
    )
    if tmp_path is not None:
        for key, name, sec in (("prompt_wav", "prompt.wav", 2.0), ("reference_wav", "ref.wav", 3.0)):
            p = tmp_path / name
            sf.write(str(p), _tone(sec), SR, subtype="PCM_24")
            base[key] = str(p)
        room = tmp_path / "room.wav"
        sf.write(str(room), np.zeros(SR, dtype=np.float32), SR, subtype="PCM_24")
        base["room_tone_wav"] = str(room)
    base.update(over)
    return VoiceProfile(**base)


# --------------------------------------------------------------------------------------------
# Pronunciation scoring: one wrong tone is an audible, meaning-changing error
# --------------------------------------------------------------------------------------------

def test_tone_error_counts_as_a_full_syllable_error() -> None:
    errs, notes = qa.syllable_errors("Nồi cơm điện tự nhảy sang Ủ.", "Nội cơm điện tự nhảy sang ủ")
    assert errs == pytest.approx(1.0)
    assert any("nồi" in n and "nội" in n for n in notes)


def test_regional_onset_spelling_is_only_lightly_penalized() -> None:
    errs, _ = qa.syllable_errors("Nhớ trọn bộ công thức.", "Nhớ chọn bộ công thức")
    assert errs == pytest.approx(0.2)


def test_missing_syllable_counts_as_an_error() -> None:
    errs, _ = qa.syllable_errors("lò xo bật ra", "lò xo ra")
    assert errs == pytest.approx(1.0)


@pytest.mark.parametrize("old_version", ["1", "4"])
def test_old_scores_expire_but_audio_is_reused_for_all_languages(tmp_path, old_version):
    from voice_studio.pipeline import _load_cached_take, _save_cached_take

    _save_cached_take(tmp_path, "take", _take(), qa_scored=True, use_asr=True, has_timbre=True)
    path = tmp_path / "take.json"
    item = json.loads(path.read_text(encoding="utf-8"))
    item["qa_version"] = old_version
    path.write_text(json.dumps(item), encoding="utf-8")
    for bilingual in (False, True):
        take = _load_cached_take(tmp_path, "take", allow_qa=True, use_asr=True, has_timbre=True,
                                 bilingual=bilingual)
        assert take is not None and not take._qa_cached


def test_replay_opt_out_switch_and_lora(named_cards, monkeypatch, tmp_path):
    import torch
    from types import SimpleNamespace
    from voice_studio.engines.voxcpm_engine import VoxCPM2StudioEngine, _EstimatorReplay

    estimator = torch.nn.Identity().eval()
    eng = VoxCPM2StudioEngine(model_path=str(tmp_path))
    eng.device = "cuda"
    eng.model = SimpleNamespace(tts_model=SimpleNamespace(feat_decoder=SimpleNamespace(estimator=estimator)))
    monkeypatch.setattr(torch.cuda, "mem_get_info", lambda: (2**30, 2**32))
    monkeypatch.setenv("VOICE_STUDIO_CUDA_GRAPH", "1")
    profile = _profile(voice_id="vbee-quoc-huy-pro")
    eng._configure_replay(profile)
    assert isinstance(estimator.forward, _EstimatorReplay)
    t = torch.ones(2)
    assert estimator(t) is t  # ordinary CPU tensors still pass through
    eng._configure_replay(_profile(voice_id="ngoc-huyen-2-0"))
    assert "forward" not in vars(estimator)
    eng._configure_replay(profile)
    assert isinstance(estimator.forward, _EstimatorReplay)
    eng._has_lora_layers = True
    eng._configure_replay(profile)
    assert "forward" not in vars(estimator)
    eng._has_lora_layers = False
    monkeypatch.setenv("VOICE_STUDIO_CUDA_GRAPH", "0")
    eng._configure_replay(profile)
    assert "forward" not in vars(estimator)


def test_bilingual_sentence_boundary_preserves_inner_punctuation_and_intent():
    script = (
        "Hỏi giờ thế này <en>Is it six a.m. already?</en> "
        "Trả lời thế này <en>Yes. It is.</en> "
        "Bây giờ ta cùng thử nhé."
    )
    chunks = ProsodicChunker().chunk_text(script)
    assert [c.raw_text for c in chunks] == [
        "Hỏi giờ thế này <en>Is it six a.m. already?</en>",
        "Trả lời thế này <en>Yes. It is.</en>",
        "Bây giờ ta cùng thử nhé.",
    ]
    assert chunks[0].intent == "question"
    assert not chunks[-1].normalized.has_english
    assert len(ProsodicChunker().chunk_text("Hãy nghe <en>Go!</en> rồi làm theo.")) == 1


@pytest.mark.parametrize("vi,en,valid", [(40, 40, True), (40, 14, False), (14, 40, False)])
def test_mixed_language_numbers_keep_value_and_raw_asr(vi, en, valid):
    chunk = ProsodicChunker().chunk_text(
        "Để nói bốn mươi phút, hãy đọc <en>It takes about forty minutes.</en>"
    )[0]
    transcript = f"Để nói {vi} phút, hãy đọc It takes about {en} minutes."
    rr = qa.PronunciationReranker()
    rr._asr = lambda inp, **kw: {"text": transcript}
    [take] = rr.score_candidates(chunk, [_take(sec=3.5)])
    assert take.asr_text == transcript
    assert (take.syllable_errors == 0) == valid
    assert (take.cer_score == 0) == valid
    assert qa.take_needs_retry(take) != valid


@pytest.mark.parametrize("pair,ok", [("14 and 40", True), ("40 and 14", False), ("14 and 14", False)])
def test_english_number_pair_with_vietnamese_intro(pair, ok):
    chunk = ProsodicChunker().chunk_text("Đọc cặp số này <en>Fourteen and forty.</en>")[0]
    rr = qa.PronunciationReranker()
    rr._asr = lambda *_a, **_kw: {"text": "Đọc cặp số này " + pair}
    [take] = rr.score_candidates(chunk, [_take()])
    assert (take.syllable_errors == 0) == ok
    assert qa.take_needs_retry(take) != ok


@pytest.mark.parametrize("gap,amplitude,retry", [(0.34, 0.2, True), (0.15, 0.2, False), (0.34, 0.002, False)])
def test_bilingual_isolated_tail_is_reviewed_without_cutting(gap, amplitude, retry):
    chunk = ProsodicChunker().chunk_text("Bạn hãy thử hỏi <en>How many bottles do we need?</en>")[0]
    rr = qa.PronunciationReranker()
    rr._asr = lambda *_args, **_kw: {"text": "Bạn hãy thử hỏi How many bottles do we need?"}
    take = _take()
    take.mode_used = "voxcpm2:bilingual_splice[energetic]"
    take.samples = np.concatenate([_tone(3.5), np.zeros(round(SR * gap)), _tone(0.30, amp=amplitude)])
    take.duration_sec = len(take.samples) / SR
    original = take.samples.copy()
    rr.score_candidates(chunk, [take])
    assert qa.take_needs_retry(take) == retry
    np.testing.assert_array_equal(take.samples, original)
    assert take.syllable_errors == 0
    take.mode_used = "voxcpm2:continuation"
    rr.score_candidates(chunk, [take])
    assert not qa.take_needs_retry(take)


def test_single_tone_error_is_not_graded_good() -> None:
    chunk = ProsodicChunker().chunk_text("Nồi cơm điện tự nhảy sang Ủ.")[0]
    rr = qa.PronunciationReranker()
    rr._asr = lambda inp, **kw: {"text": "Nội cơm điện tự nhảy sang ủ"}
    [bad] = rr.score_candidates(chunk, [_take()], use_asr=True)
    assert bad.syllable_errors == pytest.approx(1.0)
    assert bad.total_score < 92  # "good" badge threshold in review.html
    assert qa.take_needs_retry(bad)

    rr._asr = lambda inp, **kw: {"text": "Nồi cơm điện tự nhảy sang ủ."}
    [good] = rr.score_candidates(chunk, [_take(seed=2)], use_asr=True)
    assert good.syllable_errors == 0
    assert good.total_score >= 92
    assert not qa.take_needs_retry(good)


# --------------------------------------------------------------------------------------------
# Speaker similarity: must be a real speaker-verification embedding, not MFCC averages
# --------------------------------------------------------------------------------------------

class _FixedEncoder:
    def __init__(self, vec: list[float]) -> None:
        self.vec = np.asarray(vec, dtype=np.float32)

    def embed(self, samples: np.ndarray, sr: int) -> np.ndarray:
        return self.vec


def test_timbre_drift_is_penalized_and_flagged() -> None:
    chunk = ProsodicChunker().chunk_text("Nồi cơm điện tự nhảy sang Ủ.")[0]
    rr = qa.PronunciationReranker()
    [t] = rr.score_candidates(
        chunk, [_take()], use_asr=False,
        ref_embedding=np.array([1.0, 0.0], dtype=np.float32), speaker_encoder=_FixedEncoder([0.0, 1.0]),
    )
    assert t.timbre_similarity == pytest.approx(0.0)
    assert t.total_score < 78
    assert qa.take_needs_retry(t)
    assert any("màu giọng" in n.lower() for n in t.qa_notes)


def test_timbre_is_unknown_rather_than_perfect_without_encoder() -> None:
    chunk = ProsodicChunker().chunk_text("Xin chào các bạn.")[0]
    [t] = qa.PronunciationReranker().score_candidates(chunk, [_take()], use_asr=False)
    assert t.timbre_similarity is None


def test_ecapa_encoder_separates_real_speakers() -> None:
    from voice_studio.speaker import get_speaker_encoder

    male = VOICES_DIR / "empire-nam" / "reference_48k.wav"
    female = VOICES_DIR / "ngoc-huyen-2-0" / "reference_48k.wav"
    enc = get_speaker_encoder()
    if enc is None or not male.exists() or not female.exists():
        pytest.skip("ECAPA checkpoint or reference voices unavailable on this machine")
    m, sr_m = sf.read(str(male), dtype="float32")
    f, sr_f = sf.read(str(female), dtype="float32")
    first = enc.embed(m[: 5 * sr_m], sr_m)
    last = enc.embed(m[-4 * sr_m:], sr_m)  # a different utterance of the same speaker
    other = enc.embed(f[: 5 * sr_f], sr_f)
    same = float(np.dot(first, last))
    diff = float(np.dot(first, other))
    assert same > 0.6
    assert diff < 0.4


# --------------------------------------------------------------------------------------------
# Enrollment: prompt_text must describe exactly the audio of prompt_48k.wav
# --------------------------------------------------------------------------------------------

def _three_utterances(path: Path) -> None:
    parts = []
    for hz in (150.0, 170.0, 190.0):
        parts += [_tone(7.0, f=hz), np.zeros(SR, dtype=np.float32)]
    sf.write(str(path), np.concatenate(parts), SR, subtype="PCM_24")


@pytest.fixture
def isolated_enroll(tmp_path: Path, monkeypatch):
    import voice_studio.enroll as en

    monkeypatch.setattr(en, "VOICES_DIR", tmp_path / "voices")
    return en


def test_enroll_publish_never_replaces_a_concurrent_profile(isolated_enroll):
    profile = _profile()
    path = profile.save(exclusive=True)
    before = path.read_bytes()
    profile.display_name = "Người khác"
    with pytest.raises(FileExistsError):
        profile.save(exclusive=True)
    assert path.read_bytes() == before


def test_manual_transcript_is_not_applied_to_an_auto_cut_prompt(tmp_path, monkeypatch, isolated_enroll) -> None:
    en = isolated_enroll
    src = tmp_path / "long.wav"
    _three_utterances(src)
    monkeypatch.setattr(
        en, "transcribe_segments",
        lambda segments, sr, **kw: ["Đây là đúng đoạn được chọn."] * len(segments),
        raising=False,
    )
    prof = en.enroll_voice(
        src, voice_id="probe-manual", separate_vocals="never",
        transcript="Lời của cả file hai mươi tư giây, dài hơn nhiều so với đoạn mẫu.",
    )
    expected = VietnameseTextNormalizer().normalize("Đây là đúng đoạn được chọn.", auto_en=False).voxcpm_text
    assert prof.prompt_text == expected
    assert prof.extra.get("manual_transcript_ignored") is True


def test_prompt_prefers_a_segment_whose_transcript_has_no_digits(tmp_path, monkeypatch, isolated_enroll) -> None:
    en = isolated_enroll
    src = tmp_path / "long.wav"
    _three_utterances(src)

    def fake(segments, sr, **kw):
        out = []
        for seg in segments:
            hz = _dominant_hz(seg, sr)
            out.append("Câu mẫu sạch hoàn toàn bằng chữ." if abs(hz - 170.0) < 5 else "Lãi suất tăng 46,2% trong năm 2022.")
        return out

    monkeypatch.setattr(en, "transcribe_segments", fake, raising=False)
    prof = en.enroll_voice(src, voice_id="probe-digits", separate_vocals="never")
    assert prof.raw_transcript == "Câu mẫu sạch hoàn toàn bằng chữ."
    prompt, psr = sf.read(prof.prompt_wav, dtype="float32")
    assert abs(_dominant_hz(prompt, psr) - 170.0) < 5
    assert not prof.extra.get("prompt_text_review")


def test_main_prompt_prefers_a_pure_vietnamese_transcript(tmp_path, monkeypatch, isolated_enroll) -> None:
    """Cô Mai v3 (19/11/2026): the best-scoring segment spelled letters ("nhóm là UWJ"); two Whisper decodes
    disagreed ("UWJ" / "Yui Zay"), so its transcript cannot be trusted as the continuation prompt text."""
    en = isolated_enroll
    src = tmp_path / "long.wav"
    _three_utterances(src)
    by_hz = {
        150.0: "Ai lại thuộc vào trong cái nhóm là UWJ, em có thấy không?",
        170.0: "Câu mẫu sạch hoàn toàn bằng chữ tiếng Việt.",
        190.0: "Very old nghĩa là rất là cũ rồi các em nhé.",
    }

    def fake(segments, sr, **kw):
        return [min(by_hz.items(), key=lambda kv: abs(kv[0] - _dominant_hz(seg, sr)))[1] for seg in segments]

    monkeypatch.setattr(en, "transcribe_segments", fake, raising=False)
    prof = en.enroll_voice(src, voice_id="probe-letters", separate_vocals="never")
    assert prof.raw_transcript == by_hz[170.0]
    bank = prof.extra.get("prompt_bank") or {}
    assert bank["calm"]["raw_text"] == by_hz[170.0]
    assert "bilingual" in bank and bank["bilingual"]["raw_text"] != by_hz[170.0]


def test_small_numbers_do_not_disqualify_a_pure_vietnamese_prompt(tmp_path, monkeypatch, isolated_enroll) -> None:
    """Cô Mai: the only pure-Vietnamese candidates said "có 2 phương án" / "5 dạng"; spelled out, they are exact."""
    en = isolated_enroll
    src = tmp_path / "long.wav"
    _three_utterances(src)
    by_hz = {
        150.0: "Ai lại thuộc vào trong cái nhóm là UWJ, em có thấy không?",
        170.0: "Nếu như em tìm thấy có 2 phương án mà mang cùng một nghĩa với nhau.",
        190.0: "Đáp án câu số 75 là đáp án B nhé các em.",
    }

    def fake(segments, sr, **kw):
        return [min(by_hz.items(), key=lambda kv: abs(kv[0] - _dominant_hz(seg, sr)))[1] for seg in segments]

    monkeypatch.setattr(en, "transcribe_segments", fake, raising=False)
    prof = en.enroll_voice(src, voice_id="probe-small-num", separate_vocals="never")
    assert prof.raw_transcript == "Nếu như em tìm thấy có hai phương án mà mang cùng một nghĩa với nhau."
    assert not prof.extra.get("prompt_text_review")


def _bright_source(path: Path, f: float, sec: float, lowpass_hz: float | None = None) -> None:
    """Three harmonic-rich utterances (energy up to ~12 kHz); optionally low-passed like a 32 kbps AAC lecture."""
    from scipy.signal import butter, sosfiltfilt

    t = np.arange(int(sec * SR), dtype=np.float32) / SR
    utt = sum((1.0 / k) * np.sin(2 * np.pi * f * k * t) for k in range(1, int(12000 // f)))
    utt = (0.3 * utt / np.max(np.abs(utt))).astype(np.float32)
    y = np.concatenate([np.concatenate([utt, np.zeros(SR, np.float32)]) for _ in range(3)])
    if lowpass_hz:
        y = sosfiltfilt(butter(8, lowpass_hz, fs=SR, output="sos"), y).astype(np.float32)
    sf.write(str(path), y, SR, subtype="PCM_24")


def test_prompt_avoids_a_band_limited_source_when_a_full_band_one_exists(tmp_path, monkeypatch, isolated_enroll) -> None:
    """Cô Mai v2 (19/11/2026): the main prompt came from a 32 kbps lecture with nothing above ~6 kHz,
    because cutting the hiss band lowers spectral flatness and the cut source scored best."""
    en = isolated_enroll
    full, muffled = tmp_path / "a_full.wav", tmp_path / "b_muffled.wav"
    _bright_source(full, 170.0, 6.0)
    _bright_source(muffled, 230.0, 8.0, lowpass_hz=5000.0)       # 8 s = the ideal prompt length
    monkeypatch.setattr(
        en, "transcribe_segments", lambda segments, sr, **kw: ["Đây là một câu mẫu sạch hoàn toàn bằng chữ."] * len(segments),
        raising=False,
    )
    prof = en.enroll_voice([full, muffled], voice_id="probe-band", separate_vocals="never", filter_speaker="never")
    prompt, psr = sf.read(prof.prompt_wav, dtype="float32")
    assert abs(_dominant_hz(prompt, psr) - 170.0) < 5
    assert prof.extra["acoustics"]["band_limited_sources"] == ["b_muffled.wav"]


def test_prompt_is_flagged_for_review_when_every_candidate_has_digits(tmp_path, monkeypatch, isolated_enroll) -> None:
    en = isolated_enroll
    src = tmp_path / "long.wav"
    _three_utterances(src)
    monkeypatch.setattr(
        en, "transcribe_segments", lambda segments, sr, **kw: ["Tăng 46-2% so với 2021."] * len(segments), raising=False
    )
    prof = en.enroll_voice(src, voice_id="probe-review", separate_vocals="never")
    assert prof.extra.get("prompt_text_review") is True


# --------------------------------------------------------------------------------------------
# LoRA: a checkpoint that loads nothing must fail loudly, never silently run the base model
# --------------------------------------------------------------------------------------------

def _lora_dir(tmp_path: Path, base_model: str = "openbmb/VoxCPM2") -> Path:
    d = tmp_path / "lora"
    d.mkdir()
    (d / "lora_weights.safetensors").write_bytes(b"stub")
    cfg = {"base_model": base_model, "lora_config": {"enable_lm": True, "enable_dit": True, "enable_proj": False, "r": 32, "alpha": 32}}
    (d / "lora_config.json").write_text(json.dumps(cfg), encoding="utf-8")
    return d


def _fake_voxcpm(monkeypatch, loaded: list[str], skipped: list[str]) -> tuple[object, dict]:
    import voice_studio.engines.voxcpm_engine as ve

    calls: dict = {}

    class FakeTTS:
        sample_rate = 48000

        def load_lora_weights(self, path):
            calls["lora_path"] = path
            return loaded, skipped

    class FakeModel:
        tts_model = FakeTTS()

    def fake_from_pretrained(**kw):
        calls["kwargs"] = kw
        return FakeModel()

    monkeypatch.setattr(ve, "check_hardware", lambda **kw: None)
    monkeypatch.setattr(ve.VoxCPM, "from_pretrained", staticmethod(fake_from_pretrained))
    return ve, calls


def test_lora_that_loads_no_tensors_is_rejected(tmp_path, monkeypatch) -> None:
    ve, _ = _fake_voxcpm(monkeypatch, loaded=[], skipped=["base_lm.layers.0.q_proj.lora_A"])
    eng = ve.VoxCPM2StudioEngine(model_path=str(tmp_path), lora_path=str(_lora_dir(tmp_path)))
    with pytest.raises(RuntimeError, match="LoRA"):
        eng.load()


def test_lora_load_report_is_recorded(tmp_path, monkeypatch) -> None:
    ve, calls = _fake_voxcpm(monkeypatch, loaded=[f"k{i}" for i in range(384)], skipped=[])
    lora = _lora_dir(tmp_path)
    eng = ve.VoxCPM2StudioEngine(model_path=str(tmp_path), lora_path=str(lora))
    eng.load()
    assert eng.lora_report == {"path": str(lora), "loaded": 384, "skipped": 0}
    assert calls["lora_path"] == str(lora)


def test_lora_for_another_base_model_is_rejected(tmp_path, monkeypatch) -> None:
    ve, _ = _fake_voxcpm(monkeypatch, loaded=["k"], skipped=[])
    eng = ve.VoxCPM2StudioEngine(model_path=str(tmp_path), lora_path=str(_lora_dir(tmp_path, "openbmb/VoxCPM1.5")))
    with pytest.raises(RuntimeError, match="base_model"):
        eng.load()


def test_base_lora_auto_apply_can_be_disabled(tmp_path, monkeypatch) -> None:
    import voice_studio.pipeline as pl

    monkeypatch.setattr(pl, "LORAS_DIR", tmp_path)
    base = tmp_path / "vn-bilingual-base"
    base.mkdir()
    (base / "lora_weights.safetensors").write_bytes(b"stub")
    monkeypatch.setenv("VOICE_STUDIO_BASE_LORA", "0")
    assert pl._auto_discover_lora("empire-nam", None) is None


# --------------------------------------------------------------------------------------------
# Voice rights & provenance
# --------------------------------------------------------------------------------------------

def test_license_warning_flags_restricted_voice_sources() -> None:
    from voice_studio.rights import license_warning

    nc = license_warning(_profile(extra={"license": "CC BY-NC 4.0 (non-commercial; credit pnnbao-ump)"}))
    assert nc and "thương mại" in nc
    vbee = license_warning(_profile(source_file=r"D:\AI\VoiceStudio\sources\vbee\hn_male.mp3", notes="Vbee official voice-code=x"))
    assert vbee and "Vbee" in vbee
    assert license_warning(_profile(extra={"license": "CC BY-NC 4.0", "rights_confirmed": True})) is None
    assert license_warning(_profile()) is None


def test_vieneu_keeps_its_watermark_on_by_default() -> None:
    from voice_studio.engines.vieneu_engine import VieNeuV3TurboEngine

    seen: dict = {}

    class FakeTTS:
        _preset_voices = {"Hải Đăng": {}}

        def infer(self, **kw):
            seen.update(kw)
            return _tone(1.0)

    eng = VieNeuV3TurboEngine()
    eng.tts = FakeTTS()
    chunk = ProsodicChunker().chunk_text("Xin chào các bạn.")[0]
    eng.synthesize_take(chunk, _profile(extra={"vieneu_preset": "Hải Đăng"}), SynthesisConfig(engine="vieneu"), seed=1)
    assert seen["apply_watermark"] is True


# --------------------------------------------------------------------------------------------
# Pipeline: self-healing must also run when VRAM is too busy for the closed loop
# --------------------------------------------------------------------------------------------

def test_sequential_mode_regenerates_takes_with_tone_errors(tmp_path, monkeypatch) -> None:
    import voice_studio.config as vcfg
    import voice_studio.pipeline as pl

    profile = _profile(tmp_path)
    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda *a, **k: profile)
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None, raising=False)
    monkeypatch.setattr(
        vcfg, "check_hardware",
        lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0),
    )

    text_by_take: dict[int, str] = {}
    generated: list[int] = []

    class FakeEngine:
        def __init__(self, lora_path=None) -> None:
            self.lora_report = None

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, prof, cfg, *, seed, cfg_override=None):
            k = len(generated)
            generated.append(seed)
            tk = _take(seed=seed)
            # Only the 4th take (2nd self-heal try) pronounces 'nồi' correctly.
            text_by_take[id(tk.samples)] = "Nồi cơm điện tự nhảy sang ủ." if k == 3 else "Nội cơm điện tự nhảy sang ủ"
            return tk

    def fake_asr(inp, **kw):
        return {"text": text_by_take.get(id(inp["array"]), ""), "chunks": []}

    def fake_load(self) -> None:
        self._asr = fake_asr

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", FakeEngine)
    monkeypatch.setattr(qa.PronunciationReranker, "load", fake_load)

    job = tmp_path / "job"
    stale = job / "takes" / "chunk_999_best_seed1.wav"
    stale.parent.mkdir(parents=True)
    sf.write(str(stale), _tone(0.5), SR)

    res = pl.VoiceStudioPipeline().synthesize(
        voice="unit-voice", text="Nồi cơm điện tự nhảy sang Ủ.",
        config=SynthesisConfig(engine="voxcpm2", candidates_per_chunk=2), out_dir=job,
    )
    assert len(generated) == 4
    assert res.chunk_results[0].selected.syllable_errors == 0
    assert res.chunk_results[0].selected.seed == generated[3]
    # B1 preserves older takes, but never includes them in the new review.
    assert stale.is_file()
    assert stale.name not in res.review_html_path.read_text("utf8")
    manifest = json.loads(res.manifest_path.read_text(encoding="utf-8"))
    sel = manifest["chunks"][0]["selected"]
    assert sel["syllable_errors"] == 0
    assert "timbre_similarity" in sel
    assert sel["asr_text_raw"] == "Nồi cơm điện tự nhảy sang ủ."
    assert sel["asr_text_compared"] == "nồi cơm điện tự nhảy sang ủ"
    assert sel["audio_flags"] == sel["mismatches"] == []
    assert not sel["asr_unreliable"]


# --------------------------------------------------------------------------------------------
# Edge-case regression suite: real Perth 48kHz watermark, bundled VieNeu rights, bilingual QA,
# non-duplicated short reference_wav, and API/CLI parameter forwarding
# --------------------------------------------------------------------------------------------

def test_perth_implicit_watermarker_embeds_and_detects_at_48khz() -> None:
    from voice_studio.engines.vieneu_engine import vieneu_watermark_status

    assert vieneu_watermark_status() == "resemble-perth (active)"
    import perth

    wm = perth.PerthImplicitWatermarker()
    clean = _tone(1.6, sr=SR, f=205.0, amp=0.22)
    watermarked = wm.apply_watermark(clean, sample_rate=SR)
    assert watermarked.shape == clean.shape
    assert float(wm.get_watermark(watermarked, sample_rate=SR)) >= 0.8


def test_license_warning_catches_bundled_vieneu_samples_and_hf_source_type() -> None:
    from voice_studio.rights import license_warning

    bundled = _profile(source_file=r"D:\AI\VoiceStudio\.venv\Lib\site-packages\vieneu\assets\samples\Bình (nam miền Bắc).wav")
    w_bundled = license_warning(bundled)
    assert w_bundled is not None and "CC BY-NC 4.0" in w_bundled

    hf_type = _profile(extra={"source_type": "huggingface_open", "repo_url": "https://huggingface.co/datasets/demo/vi"})
    w_hf = license_warning(hf_type)
    assert w_hf is not None and "Hugging Face" in w_hf or "demo/vi" in (w_hf or "")


def test_english_near_miss_triggers_retry_prefers_exact_and_rejects_added_consonants() -> None:
    chunk = ProsodicChunker().chunk_text(
        "Hôm nay mình bật mí mẹo nhớ trọn bộ <en>phrasal verbs</en> và cấu trúc <en>look forward to</en> nhé!"
    )[0]
    rr = qa.PronunciationReranker()

    # 1. 'freso' is a vowel/schwa near-miss (0.2 pts, en_near_miss=1) -> MUST still trigger take_needs_retry!
    #    Meanwhile 'phrasal' (en_near_miss=0) MUST beat 'freso' when both exist!
    tx_by_id: dict[int, str] = {}
    t_freso = _take(seed=1, sec=3.5)
    t_exact = _take(seed=2, sec=3.5)
    tx_by_id[id(t_freso.samples)] = "Hôm nay mình bật mí mẹo nhớ chọn bộ freso verbs và cấu trúc look forward to nhé!"
    tx_by_id[id(t_exact.samples)] = "Hôm nay mình bật mí mẹo nhớ chọn bộ phrasal verbs và cấu trúc look forward to nhé!"
    rr._asr = lambda inp, **kw: {"text": tx_by_id[id(inp["array"])]}

    ranked = rr.score_candidates(chunk, [t_freso, t_exact], use_asr=True)
    assert ranked[0].seed == t_exact.seed
    assert t_exact.en_near_miss == 0 and not qa.take_needs_retry(t_exact)
    assert t_freso.en_near_miss == 1 and qa.take_needs_retry(t_freso)

    # 2. Added consonants ('to' -> 'tool', 'forward' -> 'forwards') MUST NOT be treated as near-miss (cost full 1.0)!
    rr._asr = lambda inp, **kw: {
        "text": "Hôm nay mình bật mí mẹo nhớ trọn bộ phrasal verbs và cấu trúc look forwards tool nhé!"
    }
    [bad_cons] = rr.score_candidates(chunk, [_take(seed=3, sec=3.5)], use_asr=True)
    assert bad_cons.en_near_miss == 0
    assert bad_cons.syllable_errors >= 2.0
    assert qa.take_needs_retry(bad_cons)

    # 3. English contractions ('s, 't) must NOT expand 's' into Vietnamese letter 'ét'
    assert "ét" not in qa.normalize_for_compare("Let's check Davo's Lingo!", expand_asr=True).split()

    # 4. Pure Vietnamese ASCII-looking or accented tone errors MUST still cost a full 1.0!
    vi_err, _ = qa.syllable_errors("Con số năm rất đẹp.", "Con số nam rất đẹp")
    assert vi_err == pytest.approx(1.0)


def test_short_manual_transcript_enroll_does_not_duplicate_subsegments_in_reference_wav(
    tmp_path, isolated_enroll
) -> None:
    en = isolated_enroll
    src = tmp_path / "two_clauses_12s.wav"
    # 6.5s speech + 0.9s pause + 4.5s speech = 11.9s total (<= 15.5s whole_file_is_prompt)
    wav = np.concatenate([_tone(6.5, f=165.0), np.zeros(int(0.9 * SR), dtype=np.float32), _tone(4.5, f=185.0)])
    sf.write(str(src), wav, SR, subtype="PCM_24")

    prof = en.enroll_voice(
        src,
        voice_id="probe-short-nodup",
        separate_vocals="never",
        transcript="Mỗi điểm số đều là kết quả của hàng trăm giờ học. Mỗi thành công đều bắt đầu từ nỗ lực.",
    )
    assert prof.reference_duration_sec == pytest.approx(prof.prompt_duration_sec, abs=0.05)


def test_openai_speech_endpoint_forwards_speed_and_preset_and_cli_project_forwards_preset(
    tmp_path, monkeypatch
) -> None:
    from fastapi.testclient import TestClient
    import voice_studio.cli as vcli
    import voice_studio.server as vsrv
    from voice_studio.pipeline import StudioJobResult

    captured: dict = {}
    dummy_wav = tmp_path / "out.wav"
    sf.write(str(dummy_wav), _tone(0.5), SR)

    def fake_synth(*, voice, text=None, scenes=None, config=None, **kw):
        captured["server_cfg"] = config
        return StudioJobResult(
            job_dir=tmp_path, engine=config.engine, voice_id=str(voice), voice_name="Unit",
            wav_path=dummy_wav, mp3_path=None, srt_path=tmp_path / "a.srt",
            manifest_path=tmp_path / "m.json", review_html_path=tmp_path / "r.html",
            duration_sec=0.5, mean_score=100.0, mean_cer=0.0, words=[], chunk_results=[], scene_outputs={},
        )

    monkeypatch.setattr(vsrv._pipeline, "synthesize", fake_synth)
    client = TestClient(vsrv.app)
    r = client.post(
        "/v1/audio/speech",
        json={"model": "voxcpm2", "input": "Xin chào.", "voice": "empire-nam", "speed": 1.18, "instructions": "tiktok-viral"},
    )
    assert r.status_code == 200
    assert captured["server_cfg"].tempo == pytest.approx(1.18)
    assert captured["server_cfg"].style_preset == "tiktok-viral"

    proj_json = tmp_path / "project.json"
    proj_json.write_text(json.dumps({"scenes": [{"id": "s1", "narration": "Xin chào."}]}), encoding="utf-8")

    def fake_synth_proj(self, pj, *, voice="empire-nam", config=None, out_dir=None, progress_cb=None, terms=None):
        captured["cli_cfg"] = config
        return StudioJobResult(
            job_dir=tmp_path, engine=config.engine, voice_id=str(voice), voice_name="Unit",
            wav_path=dummy_wav, mp3_path=None, srt_path=tmp_path / "a.srt",
            manifest_path=tmp_path / "m.json", review_html_path=tmp_path / "r.html",
            duration_sec=0.5, mean_score=100.0, mean_cer=0.0, words=[], chunk_results=[], scene_outputs={"s1": {}},
        )

    monkeypatch.setattr(vcli.VoiceStudioPipeline, "synthesize_project", fake_synth_proj)
    rc = vcli.main(["project", str(proj_json), "--voice", "empire-nam", "--preset", "tiktok-viral", "--tempo", "1.06"])
    assert rc == 0
    assert captured["cli_cfg"].style_preset == "tiktok-viral"
    assert captured["cli_cfg"].tempo == pytest.approx(1.06)


def _fake_speak_result(tmp_path, config, voice):
    from voice_studio.pipeline import StudioJobResult

    dummy_wav = tmp_path / "out.wav"
    sf.write(dummy_wav, np.zeros(2400, dtype=np.float32), 48000)
    return StudioJobResult(
        job_dir=tmp_path, engine=config.engine, voice_id=str(voice), voice_name="Unit",
        wav_path=dummy_wav, mp3_path=None, srt_path=tmp_path / "a.srt",
        manifest_path=tmp_path / "m.json", review_html_path=tmp_path / "r.html",
        duration_sec=0.05, mean_score=100.0, mean_cer=0.0, words=[], chunk_results=[], scene_outputs={},
    )


@pytest.mark.parametrize("name, profile_id, engine", [
    ("Adam bựa", "vieneu-adam-bua", "vieneu"),
    ("Hai Dang", "vieneu-hai-dang", "vieneu"),
    ("Quốc Huy Pro", "vbee-quoc-huy-pro", "voxcpm2"),
    ("Thanh Long Beta", "vbee-thanh-long-beta", "voxcpm2"),
    ("hf-adam-tiktok-vn", "hf-adam-tiktok-vn", "voxcpm2"),
])
def test_cli_voice_shortcuts(named_cards, tmp_path, monkeypatch, name, profile_id, engine):
    import voice_studio.cli as cli
    import voice_studio.enroll as enroll

    monkeypatch.setattr(cli, "VOICES_DIR", tmp_path)
    monkeypatch.setattr(enroll, "VOICES_DIR", tmp_path)
    _profile(voice_id=profile_id).save()
    assert VoiceProfile.load(name).voice_id == profile_id
    calls = []

    def fake(self, *args, voice, config, **kwargs):
        calls.append((voice, config.engine, config.pause_scale))
        return _fake_speak_result(tmp_path, config, voice)

    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize", fake)
    monkeypatch.setattr(cli.VoiceStudioPipeline, "synthesize_project", fake)
    assert cli.main(["speak", "--voice", name, "--text", "Thử giọng."]) == 0
    assert cli.main(["project", "test.json", "--voice", name, "--engine", "voxcpm2"]) == 0
    assert cli.main(["project", "test.json", "--voice", name]) == 0
    assert cli.main(["speak", "--voice", name, "--text", "Thử giọng.", "--pause-scale", "1"]) == 0
    vox_pause = {"vbee-quoc-huy-pro": 0.35, "vbee-thanh-long-beta": 0.45}.get(profile_id, 1.0)
    pause = 0.45 if engine == "vieneu" else vox_pause
    assert calls == [
        (profile_id, engine, pause), (profile_id, "voxcpm2", vox_pause),
        (profile_id, engine, pause), (profile_id, engine, 1.0),
    ]


@pytest.mark.parametrize("name,vid,engine", [
    ("Hải Đăng", "vieneu-hai-dang", "vieneu"),
    ("Quoc Huy Pro", "vbee-quoc-huy-pro", "voxcpm2"),
    ("Thanh Long Beta", "vbee-thanh-long-beta", "voxcpm2"),
])
def test_server_voice_names(named_cards, tmp_path, monkeypatch, name, vid, engine):
    from voice_studio import server
    monkeypatch.setattr(server, "VOICES_DIR", tmp_path)
    calls = []

    def fake(*, voice, config, **kwargs):
        calls.append((voice, config.engine, config.pause_scale))
        return _fake_speak_result(tmp_path, config, voice)

    monkeypatch.setattr(server._pipeline, "synthesize", fake)
    server.studio_synthesize(server.StudioSynthesizeRequest(voice=name, text="Thử."))
    server.openai_compatible_speech(server.OpenAISpeechRequest(voice=name, input="Thử."))
    other = "voxcpm2" if engine == "vieneu" else "vieneu"
    server.studio_synthesize(server.StudioSynthesizeRequest(voice=name, text="Thử.", engine=other))
    server.openai_compatible_speech(server.OpenAISpeechRequest(voice=name, input="Thử.", model=other))
    assert calls == [(vid, engine, 0.35 if vid == "vbee-quoc-huy-pro" else 0.45)] * 2 + [(vid, other, 1.0)] * 2


@pytest.mark.parametrize("vid", ["vieneu-adam-bua", "vieneu-hai-dang", "vbee-quoc-huy-pro", "vbee-thanh-long-beta", "own-mic"])
def test_named_voices_never_replay_residual_speech_between_sentences(named_cards, tmp_path, vid):
    from voice_studio.engines.base import ChunkSynthResult
    from voice_studio.mastering import assemble_and_master

    profile = _profile(tmp_path, voice_id=vid)
    sf.write(profile.room_tone_wav, 0.02 * _tone(1.0), SR)
    chunks = [
        ChunkSynthResult(i, None, "Câu thử.", "Câu thử.", "neutral", 0.42, _take(sec=0.5),
                         voice_id=vid, explicit_pause_after=(i == 0))
        for i in range(2)
    ]
    result = assemble_and_master(chunks, profile, tmp_path / "out.wav", pause_scale=0.45,
                                 master_audio=False, also_mp3=False)
    y, sr = sf.read(result.wav_path)
    a, b = result.chunk_spans
    gap = y[round(a.end_sec * sr):round(b.start_sec * sr)]
    assert len(gap) == round(sr * 0.42)  # keep explicit timings
    if vid == "own-mic":
        assert np.max(np.abs(gap)) > 0.001
    else:
        assert not np.any(gap)


def test_overlapping_jobs_with_same_output_name_use_independent_temp_files(tmp_path, monkeypatch):
    from voice_studio import mastering
    from voice_studio.engines.base import ChunkSynthResult

    work = tmp_path / "temp"
    work.mkdir()
    monkeypatch.setattr(mastering, "TEMP_DIR", work)
    original = mastering.subprocess.run
    paths = []

    def render(name, duration):
        item = ChunkSynthResult(0, None, name, name, "neutral", 0.4, _take(sec=duration))
        return mastering.assemble_and_master(
            [item], _profile(), tmp_path / name / "voice_48k.wav", also_mp3=False,
        )

    def interleave(cmd, **kwargs):
        # Reproduce a second job mastering while the first job's raw WAV is live.
        paths.append((cmd[cmd.index("-i") + 1], cmd[-1]))
        if len(paths) == 1:
            inner = render("second", 0.85)
            assert inner.duration_sec == pytest.approx(1.03, abs=0.001)
        return original(cmd, **kwargs)

    monkeypatch.setattr(mastering.subprocess, "run", interleave)
    outer = render("first", 0.55)
    assert outer.duration_sec == pytest.approx(0.73, abs=0.001)
    assert len({p for pair in paths for p in pair}) == 4
    assert not list(work.glob("*.wav"))


@pytest.mark.parametrize("vid, preset", [("vieneu-adam-bua", "Adam bựa"), ("vieneu-hai-dang", "Hải Đăng")])
def test_named_presets_never_silently_switch_or_clone(named_cards, vid, preset):
    from types import SimpleNamespace
    from voice_studio.engines.vieneu_engine import VieNeuV3TurboEngine

    engine = VieNeuV3TurboEngine()
    engine.tts = SimpleNamespace(_preset_voices={preset: {}, "Adam": {}})
    profile = _profile(voice_id=vid, extra={"vieneu_preset": preset})
    profile.save()
    assert engine._ensure_enrolled(profile) == (preset, "default")
    del engine.tts._preset_voices[preset]
    with pytest.raises(ValueError, match=preset):
        engine._ensure_enrolled(profile)
    profile.extra["vieneu_preset"] = "Adam"
    with pytest.raises(ValueError, match=preset):
        engine._ensure_enrolled(profile)


def test_cli_speak_forwards_pause_scale_and_no_level(tmp_path, monkeypatch):
    """Lecture-style flow (co-mai A/B 19/11): real pauses ~0.35 s and natural loudness swings need these knobs."""
    import voice_studio.cli as vcli

    captured: dict = {}

    def fake_synth(self, *, voice, text=None, config=None, out_dir=None, lora_path=None, progress_cb=None, **_kw):
        captured["cfg"] = config
        return _fake_speak_result(tmp_path, config, voice)

    monkeypatch.setattr(vcli.VoiceStudioPipeline, "synthesize", fake_synth)
    assert vcli.main(["speak", "--voice", "co-mai", "--text", "Xin chào.", "--pause-scale", "0.45", "--no-level"]) == 0
    assert captured["cfg"].pause_scale == pytest.approx(0.45)
    assert captured["cfg"].level_chunks is False

    assert vcli.main(["speak", "--voice", "co-mai", "--text", "Xin chào."]) == 0
    assert captured["cfg"].pause_scale == pytest.approx(1.0)
    assert captured["cfg"].level_chunks is True


# --------------------------------------------------------------------------------------------
# Studio v2.5 Market Upgrades: Director Tags, Multi-Speaker Dialogue, Voiced RMS Leveler,
# Target-Duration Fit, and Spoken-Syllable Sub-Token Forced Alignment
# --------------------------------------------------------------------------------------------

def test_director_tags_and_explicit_pauses_are_parsed_never_spoken(tmp_path) -> None:
    chunker = ProsodicChunker()
    script = (
        "[hào hứng] Bí mật nằm ở định luật này! "
        "[thầm thì] Nghe thật kỹ nhé [nghỉ 0.85s] cạch! [cười]"
    )
    chunks = chunker.chunk_text(script)
    assert len(chunks) == 3
    # Tag text must NEVER leak into spoken voxcpm_text or vieneu_text (except [cười] in vieneu_text)
    for ch in chunks:
        assert "hào hứng" not in ch.normalized.voxcpm_text.lower()
        assert "thầm thì" not in ch.normalized.voxcpm_text.lower()
        assert "nghỉ" not in ch.normalized.voxcpm_text.lower()
        assert "hào hứng" not in ch.normalized.vieneu_text.lower()
    assert "[cười]" in chunks[-1].normalized.vieneu_text
    assert "[cười]" not in chunks[-1].normalized.voxcpm_text

    # [hào hứng] boosts CFG + tempo + gain; [thầm thì] lowers CFG + gain (-3 dB); [nghỉ 0.85s] locks exact pause
    assert chunks[0].recommended_cfg >= 1.98 and chunks[0].gain_db > 0
    assert chunks[1].recommended_cfg <= 1.65 and chunks[1].gain_db <= -2.5
    assert chunks[1].explicit_pause_after is True and chunks[1].pause_after == pytest.approx(0.85)

    # Even under tiktok-viral (pause_scale=0.62), explicit [nghỉ 0.85s] must stay 0.85s!
    from voice_studio.mastering import assemble_and_master

    prof = _profile(tmp_path)
    crs = [
        qa.ChunkSynthResult(
            chunk_index=c.index, scene_id=None, raw_text=c.raw_text, normalized_text=c.normalized.voxcpm_text,
            intent=c.intent, pause_after=c.pause_after, selected=_take(sec=1.0),
            tempo_mul=c.tempo_mul, gain_db=c.gain_db, lead_pause_sec=c.lead_pause_sec,
            explicit_pause_after=c.explicit_pause_after,
        )
        for c in chunks
    ] if hasattr(qa, "ChunkSynthResult") else []
    from voice_studio.engines.base import ChunkSynthResult as CSR

    crs = [
        CSR(
            chunk_index=c.index, scene_id=None, raw_text=c.raw_text, normalized_text=c.normalized.voxcpm_text,
            intent=c.intent, pause_after=c.pause_after, selected=_take(sec=1.0),
            tempo_mul=c.tempo_mul, gain_db=c.gain_db, lead_pause_sec=c.lead_pause_sec,
            explicit_pause_after=c.explicit_pause_after,
        )
        for c in chunks
    ]
    res = assemble_and_master(crs, prof, tmp_path / "dir.wav", style_preset="tiktok-viral", master_audio=False, also_mp3=False)
    assert res.chunk_spans[1].pause_after_sec == pytest.approx(0.85, abs=0.01)


def test_voiced_rms_leveler_equalizes_mismatched_chunks_and_honors_whisper_gain(tmp_path) -> None:
    from voice_studio.engines.base import ChunkSynthResult as CSR
    from voice_studio.mastering import assemble_and_master

    prof = _profile(tmp_path)
    loud_take = CandidateTake(seed=1, cfg_value=2.0, samples=_tone(1.2, amp=0.45), sample_rate=SR, duration_sec=1.2, generation_sec=0.01, mode_used="test")
    quiet_take = CandidateTake(seed=2, cfg_value=1.6, samples=_tone(1.2, amp=0.09), sample_rate=SR, duration_sec=1.2, generation_sec=0.01, mode_used="test")
    whisper_take = CandidateTake(seed=3, cfg_value=1.6, samples=_tone(1.2, amp=0.30), sample_rate=SR, duration_sec=1.2, generation_sec=0.01, mode_used="test")

    crs = [
        CSR(0, None, "Câu một.", "Câu một.", "hook", 0.2, loud_take, gain_db=0.0),
        CSR(1, None, "Câu hai.", "Câu hai.", "explain", 0.2, quiet_take, gain_db=0.0),
        CSR(2, None, "Thầm thì.", "Thầm thì.", "closing", 0.1, whisper_take, gain_db=-3.5),
    ]
    res = assemble_and_master(crs, prof, tmp_path / "leveled.wav", master_audio=False, also_mp3=False)
    y, _ = sf.read(str(res.wav_path), dtype="float32")
    s0, s1, s2 = res.chunk_spans
    rms0 = float(np.sqrt(np.mean(y[int(s0.start_sec * SR):int(s0.end_sec * SR)] ** 2)))
    rms1 = float(np.sqrt(np.mean(y[int(s1.start_sec * SR):int(s1.end_sec * SR)] ** 2)))
    rms2 = float(np.sqrt(np.mean(y[int(s2.start_sec * SR):int(s2.end_sec * SR)] ** 2)))

    # 14 dB raw mismatch between chunk 0 & chunk 1 is leveled to within 0.3 dB!
    db_diff_01 = abs(20.0 * np.log10(rms0 / rms1))
    assert db_diff_01 < 0.35
    # Chunk 2 with gain_db=-3.5 dB is ~3.5 dB quieter than chunk 0!
    db_drop_2 = 20.0 * np.log10(rms0 / rms2)
    assert 2.8 <= db_drop_2 <= 4.2


def test_target_duration_fit_hits_exact_window(tmp_path) -> None:
    from voice_studio.engines.base import ChunkSynthResult as CSR
    from voice_studio.mastering import assemble_and_master

    prof = _profile(tmp_path)
    crs = [
        CSR(0, "s1", "Câu mở đầu.", "Câu mở đầu.", "hook", 0.45, _take(sec=2.1)),
        CSR(1, "s1", "Câu kết thúc.", "Câu kết thúc.", "closing", 0.20, _take(sec=2.0)),
    ]
    # Natural duration is ~4.83s; test both tightening (4.20s) and stretching (5.40s)
    tight = assemble_and_master(crs, prof, tmp_path / "tight.wav", target_duration_sec=4.20, master_audio=False, also_mp3=False)
    stretched = assemble_and_master(crs, prof, tmp_path / "stretch.wav", target_duration_sec=5.40, master_audio=False, also_mp3=False)
    assert tight.duration_sec == pytest.approx(4.20, abs=0.03)
    assert stretched.duration_sec == pytest.approx(5.40, abs=0.03)


def test_multi_speaker_dialogue_routing_and_srt_labels(tmp_path, monkeypatch) -> None:
    import voice_studio.config as vcfg
    import voice_studio.pipeline as pl

    p_host = _profile(tmp_path, voice_id="host-a", display_name="Host A", extra={"rights_confirmed": True})
    p_guest = _profile(tmp_path, voice_id="guest-b", display_name="Guest B", extra={"license": "CC BY-NC 4.0"})
    by_id = {"host-a": p_host, "guest-b": p_guest}

    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda v, **kw: by_id[str(v)])
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(vcfg, "check_hardware", lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0))

    seen_profiles: list[str] = []

    class FakeDialogueEngine:
        lora_report = None

        def __init__(self, lora_path=None) -> None:
            pass

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, prof, cfg, *, seed, cfg_override=None):
            seen_profiles.append(prof.voice_id)
            return _take(seed=seed, sec=1.2)

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", FakeDialogueEngine)

    script = (
        "[Nam:host-a]: Ủa sao mười sáu điểm lại dừng?\n"
        "[Nữ:guest-b]: Vì rút tiếp rất dễ quắc!\n"
        "[Nam]: Hóa ra xác suất thú vị thật!"
    )
    res = pl.VoiceStudioPipeline().synthesize(
        voice="host-a",
        text=script,
        config=SynthesisConfig(engine="voxcpm2", candidates_per_chunk=1, enable_asr_rerank=False),
        out_dir=tmp_path / "dlg",
    )
    # Sticky alias '[Nam]:' on turn 3 must resolve back to 'host-a'!
    assert seen_profiles == ["host-a", "guest-b", "host-a"]
    # License warning from secondary speaker 'guest-b' must surface on the job!
    assert res.license_warning and "CC BY-NC 4.0" in res.license_warning
    srt_txt = res.srt_path.read_text(encoding="utf-8")
    assert "[Nam]" in srt_txt and "[Nữ]" in srt_txt


def test_spoken_syllable_subtoken_forced_alignment() -> None:
    from voice_studio.align import align_tokens_in_window

    tokens = ["Tốc", "độ", "343", "m/s", "ở", "THPT."]
    # Whisper outputs 13 spoken Vietnamese syllables with exact timestamps
    spoken = [
        ("Tốc", 0.00, 0.20),
        ("độ", 0.20, 0.40),
        ("ba", 0.45, 0.65),
        ("trăm", 0.65, 0.85),
        ("bốn", 0.85, 1.05),
        ("mươi", 1.05, 1.25),
        ("ba", 1.25, 1.50),       # <- end of '343' at 1.50s!
        ("mét", 1.52, 1.72),      # <- start of 'm/s' at 1.52s!
        ("trên", 1.72, 1.90),
        ("giây", 1.90, 2.15),     # <- end of 'm/s' at 2.15s!
        ("ở", 2.18, 2.32),
        ("trung", 2.35, 2.55),
        ("học", 2.55, 2.75),
        ("phổ", 2.75, 2.95),
        ("thông", 2.95, 3.20),
    ]
    aligned = align_tokens_in_window(tokens, spoken, 0.0, 3.30)
    assert [w.text for w in aligned] == tokens
    w_343 = aligned[2]
    w_ms = aligned[3]
    w_thpt = aligned[5]
    assert w_343.t0 == pytest.approx(0.45, abs=0.02) and w_343.t1 == pytest.approx(1.50, abs=0.02)
    assert w_ms.t0 == pytest.approx(1.52, abs=0.02) and w_ms.t1 == pytest.approx(2.15, abs=0.02)
    assert w_thpt.t0 == pytest.approx(2.35, abs=0.02) and w_thpt.t1 == pytest.approx(3.20, abs=0.02)


# --------------------------------------------------------------------------------------------
# Studio v2.6 Final Completion: Neural MMS-FA CTC (±20ms), Conversational [chồng lời] Overlap,
# Per-Scene target_duration in project.json, and Live Hot-Reloading Custom Lexicon + Tab 5 UI
# --------------------------------------------------------------------------------------------

def test_mms_fa_ctc_neural_forced_alignment_on_real_speech(capsys) -> None:
    import voice_studio.cli as vcli
    from voice_studio.align import ChunkForcedAligner, mms_aligner_status
    from voice_studio.config import VOICES_DIR
    from voice_studio.mastering import ChunkSpanTiming

    assert "mms-fa-ctc" in mms_aligner_status()
    assert vcli.main(["doctor"]) == 0
    doc_out = json.loads(capsys.readouterr().out)
    assert "mms-fa-ctc" in doc_out["word_aligner"]

    # Align real 48 kHz Vietnamese speech (empire-nam prompt_48k.wav) strictly via MMS_FA CTC (no Whisper)
    prof_json = VOICES_DIR / "empire-nam" / "profile.json"
    prof_data = json.loads(prof_json.read_text(encoding="utf-8"))
    real_wav = Path(prof_data["prompt_wav"])
    real_txt = str(prof_data["prompt_text"]).strip()
    dur = float(prof_data["prompt_duration_sec"])

    aligner = ChunkForcedAligner()
    spans = [ChunkSpanTiming(0, "s1", real_txt, real_txt, 0.0, dur, 0.0, voice_id="empire-nam")]
    words = aligner.align_assembled(real_wav, spans, use_whisper_words=False, use_ctc=True)
    expected_tokens = [t for t in real_txt.split() if t.strip()]
    assert [w.text for w in words] == expected_tokens
    # Strict monotonic non-overlapping frame spans inside [0, dur]
    for idx, w in enumerate(words):
        assert 0.0 <= w.t0 < w.t1 <= dur + 0.005
        if idx > 0:
            assert w.t0 >= words[idx - 1].t1 - 0.001


def test_conversational_overlap_tag_stitches_crosstalk_cleanly(tmp_path) -> None:
    from voice_studio.align import AlignedWord, export_srt
    from voice_studio.engines.base import ChunkSynthResult as CSR
    from voice_studio.mastering import assemble_and_master

    chunker = ProsodicChunker()
    script = (
        "[Nam:host-a]: Ủa sao mười sáu điểm lại dừng?\n"
        "[Nữ:guest-b]: [chồng lời 0.18s] Khoan rút vội kẻo quắc đấy!"
    )
    chunks = chunker.chunk_text(script)
    assert len(chunks) == 2
    assert chunks[0].overlap_prev_sec == 0.0
    assert chunks[1].overlap_prev_sec == pytest.approx(0.18)
    assert "chồng lời" not in chunks[1].normalized.voxcpm_text.lower()
    assert "chồng lời" not in chunks[1].normalized.vieneu_text.lower()

    prof = _profile(tmp_path)
    crs = [
        CSR(
            c.index, None, c.raw_text, c.normalized.voxcpm_text, c.intent, c.pause_after,
            _take(sec=1.2), voice_id=c.voice_id, speaker_label=c.speaker_label,
            overlap_prev_sec=c.overlap_prev_sec,
        )
        for c in chunks
    ]
    res = assemble_and_master(crs, prof, tmp_path / "overlap.wav", master_audio=False, also_mp3=False)
    sp0, sp1 = res.chunk_spans
    # Speaker 2 starts 0.18s BEFORE Speaker 1 finishes!
    assert sp1.start_sec == pytest.approx(sp0.end_sec - 0.18, abs=0.015)
    assert res.clipped_samples == 0

    # Exported SRT must cleanly separate speaker cues without colliding timestamps
    fake_words = [
        AlignedWord("Ủa", sp0.start_sec, sp0.end_sec, speaker="Nam"),
        AlignedWord("Khoan", sp1.start_sec, sp1.end_sec, speaker="Nữ"),
    ]
    srt_p = export_srt(fake_words, tmp_path / "overlap.srt")
    srt_txt = srt_p.read_text(encoding="utf-8")
    assert "[Nam]" in srt_txt and "[Nữ]" in srt_txt


def test_per_scene_target_duration_in_synthesize_project(tmp_path, monkeypatch) -> None:
    import voice_studio.config as vcfg
    import voice_studio.pipeline as pl

    p_a = _profile(tmp_path, voice_id="host-a", display_name="Host A", extra={"rights_confirmed": True})
    p_b = _profile(tmp_path, voice_id="guest-b", display_name="Guest B", extra={"rights_confirmed": True})
    by_id = {"host-a": p_a, "guest-b": p_b}
    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda v, **kw: by_id[str(v)])
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(vcfg, "check_hardware", lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0))

    class FakeSceneEngine:
        lora_report = None

        def __init__(self, lora_path=None) -> None:
            pass

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, prof, cfg, *, seed, cfg_override=None):
            return _take(seed=seed, sec=2.6)

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", FakeSceneEngine)

    proj_dir = tmp_path / "demo-proj"
    proj_dir.mkdir()
    proj_json = proj_dir / "project.json"
    proj_json.write_text(
        json.dumps(
            {
                "scenes": [
                    {"id": "s1", "narration": "Cảnh một cần khớp gọn.", "voice": "host-a", "target_duration": 2.45},
                    {"id": "s2", "narration": "Cảnh hai ngân dài theo hiệu ứng đồ họa.", "voice": "guest-b", "target_duration": 3.80},
                ]
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    res = pl.VoiceStudioPipeline().synthesize_project(
        proj_json,
        voice="host-a",
        config=SynthesisConfig(engine="voxcpm2", candidates_per_chunk=1, enable_asr_rerank=False, master_audio=False),
        out_dir=tmp_path / "proj-out",
    )
    assert res.scene_outputs["s1"]["duration"] == pytest.approx(2.45, abs=0.01)
    assert res.scene_outputs["s2"]["duration"] == pytest.approx(3.80, abs=0.01)
    w1, sr1 = sf.read(res.scene_outputs["s1"]["audio"], dtype="float32")
    w2, sr2 = sf.read(res.scene_outputs["s2"]["audio"], dtype="float32")
    assert len(w1) / sr1 == pytest.approx(2.45, abs=0.005)
    assert len(w2) / sr2 == pytest.approx(3.80, abs=0.005)


def test_custom_lexicon_hot_reload_and_tab5_ui(tmp_path) -> None:
    from voice_studio.normalizer import VietnameseTextNormalizer, save_custom_lexicon
    from voice_studio.ui import build_ui

    lex_file = tmp_path / "custom_lexicon.json"
    norm = VietnameseTextNormalizer(custom_lexicon_path=lex_file)
    # Before custom lexicon exists, 'Zeigarnik' stays ASCII/English
    before = norm.normalize("Hiệu ứng Zeigarnik và định lý Bernoulli.")
    assert "Dai ga níc" not in before.voxcpm_text

    # Save lexicon to disk -> existing normalizer instance must hot-reload immediately!
    save_custom_lexicon({"Zeigarnik": "Dai ga níc", "Bernoulli": "Béc nu li"}, path=lex_file)
    after = norm.normalize("Hiệu ứng Zeigarnik và định lý Bernoulli.")
    assert "dai ga níc" in after.voxcpm_text.lower()
    assert "béc nu li" in after.voxcpm_text.lower()
    assert after.has_english is False

    # Verify Gradio Studio UI builds cleanly with Tab 5 ('Từ Điển Phát Âm Kênh')
    demo = build_ui()
    tab_labels = [
        getattr(b, "label", "")
        for b in demo.blocks.values()
        if b.__class__.__name__ in ("Tab", "TabItem")
    ]
    assert any("Từ Điển Phát Âm" in str(lbl) for lbl in tab_labels)


# --------------------------------------------------------------------------------------------
# Audit Acceptance Suite (DANH-GIA-NANG-CAP-VOICE-STUDIO-2026.md Sections 3.1 - 3.5)
# --------------------------------------------------------------------------------------------

def test_aligner_fallback_records_actual_method_in_manifest_without_fake_mms_log(tmp_path, monkeypatch) -> None:
    import voice_studio.align as valgn
    import voice_studio.config as vcfg
    import voice_studio.pipeline as pl

    prof = _profile(tmp_path)
    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda *a, **k: prof)
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(vcfg, "check_hardware", lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0))
    monkeypatch.setattr(valgn, "get_mms_aligner", lambda *a, **k: None)

    class FakeEng:
        lora_report = None

        def __init__(self, lora_path=None) -> None:
            pass

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, p, cfg, *, seed, cfg_override=None):
            return _take(seed=seed, sec=1.2)

    def fake_asr(inp, **kw):
        if kw.get("return_timestamps") == "word":
            return {"text": "Xin chào bạn.", "chunks": [{"text": "Xin", "timestamp": (0.05, 0.35)}, {"text": "chào", "timestamp": (0.36, 0.75)}, {"text": "bạn.", "timestamp": (0.76, 1.10)}]}
        return {"text": "Xin chào bạn."}

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", FakeEng)
    monkeypatch.setattr(qa.PronunciationReranker, "load", lambda self: setattr(self, "_asr", fake_asr))

    logs: list[str] = []
    res = pl.VoiceStudioPipeline().synthesize(
        voice="unit",
        text="Xin chào bạn.",
        config=SynthesisConfig(engine="voxcpm2", candidates_per_chunk=1, enable_asr_rerank=True, master_audio=False),
        out_dir=tmp_path / "al_fb",
        progress_cb=logs.append,
    )
    manifest = json.loads(res.manifest_path.read_text(encoding="utf-8"))
    assert manifest["qa_summary"]["aligner"]["mms_fa"] == 0
    assert manifest["qa_summary"]["aligner"]["whisper"] > 0
    assert all("MMS-FA" not in ln for ln in logs)


def test_cfg_max_enforced_across_retries_and_single_pass_atempo(tmp_path, monkeypatch) -> None:
    import voice_studio.config as vcfg
    import voice_studio.mastering as vmst
    import voice_studio.pipeline as pl
    from voice_studio.engines.base import ChunkSynthResult as CSR

    prof = _profile(tmp_path)
    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda *a, **k: prof)
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(vcfg, "check_hardware", lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0))

    seen_cfgs: list[float] = []

    class FakeRetryEng:
        lora_report = None

        def __init__(self, lora_path=None) -> None:
            pass

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, p, cfg, *, seed, cfg_override=None):
            seen_cfgs.append(float(cfg_override))
            tk = _take(seed=seed, sec=1.4)
            tk.cfg_value = float(cfg_override)
            return tk

    # Force retries on all 4 takes by returning wrong tone in ASR
    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", FakeRetryEng)
    monkeypatch.setattr(qa.PronunciationReranker, "load", lambda self: setattr(self, "_asr", lambda inp, **kw: {"text": "Sai chữ hoàn toàn", "chunks": []}))

    pl.VoiceStudioPipeline().synthesize(
        voice="unit",
        text="[nhấn mạnh] Xác suất vọt lên cao đấy!",
        config=SynthesisConfig(engine="voxcpm2", candidates_per_chunk=2, enable_asr_rerank=True, master_audio=False),
        out_dir=tmp_path / "cfg_cap",
    )
    assert len(seen_cfgs) == 4
    assert all(c <= 1.90 for c in seen_cfgs)

    # Single-pass WSOLA atempo test: [nhanh] + tiktok-viral + tight target_duration
    tempo_calls: list[float] = []
    orig_tempo_fn = vmst._apply_pitch_preserving_tempo

    def spy_tempo(samples, sr, tempo):
        tempo_calls.append(float(tempo))
        return orig_tempo_fn(samples, sr, tempo)

    monkeypatch.setattr(vmst, "_apply_pitch_preserving_tempo", spy_tempo)
    fast_chunks = ProsodicChunker().chunk_text("[nhanh] Thảo nào cao thủ toàn dừng đúng lúc!\n\nCâu thứ hai đi kèm.")
    crs = [
        CSR(
            c.index, None, c.raw_text, c.normalized.voxcpm_text, c.intent, c.pause_after,
            _take(sec=2.2), tempo_mul=c.tempo_mul, gain_db=c.gain_db, cfg_max=c.cfg_max,
        )
        for c in fast_chunks
    ]
    vmst.assemble_and_master(
        crs, prof, tmp_path / "single_wsola.wav",
        style_preset="tiktok-viral", target_duration_sec=3.95, master_audio=False, also_mp3=False,
    )
    # Exactly 1 call per chunk (2 chunks -> 2 calls), and chunk 0 ([nhanh]) never exceeds 1.12x!
    assert len(tempo_calls) == 2
    assert tempo_calls[0] <= 1.12 + 1e-6
    assert tempo_calls[1] <= 1.18 + 1e-6


def test_per_speaker_lora_toggling_and_reserved_director_colon_guard(tmp_path, monkeypatch) -> None:
    import voice_studio.config as vcfg
    import voice_studio.pipeline as pl

    # 1. "[hào hứng]: ..." must NOT be parsed as speaker_label/voice_id 'hào hứng'!
    chunker = ProsodicChunker()
    ch_colon = chunker.chunk_text("[hào hứng]: Hôm nay chúng ta học bài mới!")[0]
    assert ch_colon.voice_id is None
    assert ch_colon.recommended_cfg >= 1.98
    assert chunker.last_warnings

    # 2. Multi-speaker dialogue where host-a has Speaker LoRA and guest-b has None
    lora_dir = _lora_dir(tmp_path)
    p_host = _profile(tmp_path, voice_id="host-lora", lora_path=str(lora_dir), extra={"rights_confirmed": True})
    p_guest = _profile(tmp_path, voice_id="guest-clean", lora_path=None, extra={"rights_confirmed": True})
    by_id = {"host-lora": p_host, "guest-clean": p_guest}

    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda v, **kw: by_id[str(v)])
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(vcfg, "check_hardware", lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0))

    lora_states_per_turn: list[tuple[str, str | None]] = []

    class FakeLoRADialogueEngine:
        lora_report = None

        def __init__(self, lora_path=None) -> None:
            self.active_lora = lora_path

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def use_lora(self, target_lora: str | None) -> None:
            self.active_lora = target_lora

        def synthesize_take(self, ch, prof, cfg, *, seed, cfg_override=None):
            lora_states_per_turn.append((prof.voice_id, self.active_lora))
            return _take(seed=seed, sec=1.0)

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", FakeLoRADialogueEngine)
    pl.VoiceStudioPipeline().synthesize(
        voice="host-lora",
        text=(
            "[Minh:host-lora]: Xin chào các bạn.\n"
            "[Lan:guest-clean]: Chào Minh nhé!\n"
            "[Minh]: Bắt đầu thôi!"
        ),
        config=SynthesisConfig(engine="voxcpm2", candidates_per_chunk=1, enable_asr_rerank=False, master_audio=False),
        out_dir=tmp_path / "lora_dlg",
    )
    assert lora_states_per_turn == [
        ("host-lora", str(lora_dir)),
        ("guest-clean", None),
        ("host-lora", str(lora_dir)),
    ]


def test_duration_fit_reports_overflow_and_strict_duration_raises(tmp_path, monkeypatch) -> None:
    import voice_studio.config as vcfg
    import voice_studio.pipeline as pl

    prof = _profile(tmp_path, extra={"rights_confirmed": True})
    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda *a, **k: prof)
    monkeypatch.setattr(pl, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(vcfg, "check_hardware", lambda **kw: HardwareStatus(32.0, 20.0, False, "CPU", 0.0, 0.0, 50.0, 50.0))

    class LongTakeEngine:
        lora_report = None

        def __init__(self, lora_path=None) -> None:
            pass

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, p, cfg, *, seed, cfg_override=None):
            return _take(seed=seed, sec=7.5)

    monkeypatch.setattr(pl, "VoxCPM2StudioEngine", LongTakeEngine)
    logs: list[str] = []
    res = pl.VoiceStudioPipeline().synthesize(
        voice="unit",
        text="Câu rất dài khoảng bảy phẩy năm giây không thể ép xuống bốn giây mà không méo giọng.",
        config=SynthesisConfig(
            engine="voxcpm2", candidates_per_chunk=1, enable_asr_rerank=False,
            target_duration_sec=4.0, strict_duration=False, master_audio=False,
        ),
        out_dir=tmp_path / "ovf",
        progress_cb=logs.append,
    )
    manifest = json.loads(res.manifest_path.read_text(encoding="utf-8"))
    df = manifest["audio"]["duration_fit"]
    assert df["status"] == "overflow"
    assert any("overflow" in ln for ln in logs)

    with pytest.raises(RuntimeError, match="overflow"):
        pl.VoiceStudioPipeline().synthesize(
            voice="unit",
            text="Câu rất dài khoảng bảy phẩy năm giây không thể ép xuống bốn giây.",
            config=SynthesisConfig(
                engine="voxcpm2", candidates_per_chunk=1, enable_asr_rerank=False,
                target_duration_sec=4.0, strict_duration=True, master_audio=False,
            ),
            out_dir=tmp_path / "ovf_strict",
        )


def test_custom_lexicon_backslash_safety_and_ignore_case(tmp_path, monkeypatch) -> None:
    from voice_studio.normalizer import VietnameseTextNormalizer, save_custom_lexicon

    lex_file = tmp_path / "channel_lex.json"
    save_custom_lexicon(
        {
            "TestSlash": r"a\1b",
            "Bernoulli": {"text": "Béc nu li", "ignore_case": True},
        },
        path=lex_file,
    )
    monkeypatch.setenv("VOICE_STUDIO_LEXICON", str(lex_file))
    norm = VietnameseTextNormalizer()
    res = norm.normalize("Định lý BERNOULLI và ký hiệu TestSlash.")
    assert "béc nu li" in res.voxcpm_text.lower()
    assert norm._expand_abbreviations_and_stem("TestSlash") == r"a\1b"





def test_rank_key_unchanged_when_flag_off():
    for x in [0, 1, 2]:
        t = _take()
        t.total_score, t.syllable_errors, t.cer_score, t.timbre_similarity = 90, x, .3, .6
        assert qa.rank_key(t, naturalness_rerank=False) == (90, 0, .6, -x, -.3, -t.duration_sec)


def test_naturalness_breaks_tie_within_bucket():
    a, b = _take(), _take()
    a.total_score, b.total_score = 99, 100
    a.naturalness, b.naturalness = 4.2, 3.5
    assert qa.rank_key(a, naturalness_rerank=True) > qa.rank_key(b, naturalness_rerank=True)


def test_naturalness_never_beats_fewer_syllable_errors():
    a, b = _take(), _take()
    a.syllable_errors = 1
    a.naturalness, b.naturalness = 4.5, 3.
    assert qa.rank_key(a, naturalness_rerank=True) < qa.rank_key(b, naturalness_rerank=True)


def test_probe_flags_wrong_english_word():
    chunk = ProsodicChunker().chunk_text("Mời các em đọc <en>Look at the board.</en>")[0]
    take = _take(sec=3.)
    take.word_times = [(i*.3, (i+1)*.3) for i in range(8)]
    def asr(inp, **kwargs):
        assert kwargs["generate_kwargs"]["language"] == "en"
        assert 1 < len(inp["array"]) / inp["sampling_rate"] < 1.6
        return {"text": "Look at the boat."}
    before = take.total_score
    from voice_studio.align import AlignedWord
    times = [AlignedWord("", a, b) for a, b in take.word_times]
    take.english_spans = qa.check_english_spans(take, chunk, asr, align=lambda *a: times)
    assert "board" in take.english_spans[0].text
    assert qa.take_needs_review(take) and take.total_score == before


def test_probe_without_asr_does_not_retry():
    chunk = ProsodicChunker().chunk_text("Đọc từ này <en>should</en>")[0]
    take = _take()
    take.english_spans = qa.check_english_spans(take, chunk, None)
    assert not qa.take_needs_retry(take)
