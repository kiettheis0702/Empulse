"""Regression tests for `voice_studio.dubbing` chunk_cache correctness.

The cache must be invalidated when anything that changes the audio changes (voice profile audio,
pronunciation lexicon -> normalized text), legacy entries must be adopted exactly once so already
approved takes are not re-voiced on upgrade, `--resynth` must keep the previous take reachable,
and cached takes must be re-scored when the QA logic changes.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
from pathlib import Path

import numpy as np
import pytest
import soundfile as sf

from voice_studio.engines.base import CandidateTake

pytestmark = pytest.mark.usefixtures("offline_dub")

SR = 48000
CUES = [
    {"id": "c1", "start": 0.15, "end": 2.00, "text": "Phần một: từ để hỏi cộng <en>to verb</en>!"},
    {"id": "c2", "start": 2.15, "end": 4.25, "text": "Bị ốm dùng <en>come down with: He came down with the flu.</en>"},
]


def _setup(tmp_path: Path, monkeypatch) -> dict:
    import voice_studio.dubbing as db
    import voice_studio.normalizer as nm
    import voice_studio.pipeline as pl
    from voice_studio.enroll import VoiceProfile, find_ffmpeg

    vid_path = tmp_path / "source.mp4"
    subprocess.run(
        [find_ffmpeg(), "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=black:s=160x120:r=30:d=4.5",
         "-c:v", "libx264", "-threads", "1", "-pix_fmt", "yuv420p", str(vid_path)],
        check=True,
    )
    sfx_path = tmp_path / "sfx.wav"
    t = np.linspace(0.0, 4.5, int(4.5 * SR), endpoint=False, dtype=np.float32)
    sf.write(str(sfx_path), np.stack([0.03 * np.sin(2 * np.pi * 330 * t)] * 2, axis=1), SR, subtype="PCM_16")

    v_dir = tmp_path / "voice_prof"
    v_dir.mkdir()
    ref_wav = v_dir / "ref.wav"
    tv = np.linspace(0.0, 1.2, int(1.2 * SR), endpoint=False, dtype=np.float32)
    wave = (0.28 * np.sin(2 * np.pi * 210 * tv) + 0.1 * np.sin(2 * np.pi * 420 * tv)).astype(np.float32)
    sf.write(str(ref_wav), wave, SR, subtype="PCM_24")
    prof = VoiceProfile(
        voice_id="test-dub-voice", display_name="Test", gender="female", accent="Bắc", source_file=str(ref_wav),
        created_at="2026-11-18T00:00:00", sample_rate=SR, prompt_wav=str(ref_wav), prompt_duration_sec=1.2,
        prompt_text="Xin chào.", raw_transcript="Xin chào.", reference_wav=str(ref_wav),
        reference_duration_sec=1.2, room_tone_wav="", vocal_separated=False, bgm_ratio=0.0, snr_db=35.0,
    )

    state: dict = {"synth": [], "scored": 0, "ref_wav": ref_wav, "job_dir": tmp_path / "job", "wave": wave}

    class FakeEngine:
        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def synthesize_take(self, ch, profile, cfg, *, seed, cfg_override=None, temp_override=None):
            state["synth"].append((ch.scene_id, seed))
            return CandidateTake(seed=seed, cfg_value=1.8, samples=wave.copy(), sample_rate=SR,
                                 duration_sec=1.2, generation_sec=0.01, mode_used="voxcpm2:bilingual_splice")

    class FakeReranker:
        _asr = None

        def load(self) -> None:
            pass

        def unload(self) -> None:
            pass

        def score_candidates(self, ch, takes, *, use_asr=True, ref_embedding=None, speaker_encoder=None):
            state["scored"] += len(takes)
            for tk in takes:
                tk.asr_text, tk.cer_score, tk.syllable_errors = ch.normalized.voxcpm_text, 0.0, 0.0
                tk.timbre_similarity, tk.total_score, tk.qa_notes = 0.75, 100.0, []
            return takes

    lexicon = tmp_path / "custom_lexicon.json"
    monkeypatch.setattr(nm, "DEFAULT_CUSTOM_LEXICON_PATH", lexicon)  # older normalizer builds
    monkeypatch.setenv("VOICE_STUDIO_LEXICON", str(lexicon))       # current per-channel lexicon override
    monkeypatch.setattr(pl, "resolve_or_enroll_voice", lambda v, **kw: prof)
    monkeypatch.setattr(pl, "_make_engine", lambda cfg, p: FakeEngine())
    monkeypatch.setattr(db, "PronunciationReranker", FakeReranker)
    monkeypatch.setattr(db, "get_speaker_encoder", lambda: None)
    monkeypatch.setattr(db, "check_hardware", lambda **kw: type("HW", (), {"gpu_name": "CPU", "free_vram_gib": 12.0})())

    spec = tmp_path / "cues.json"
    spec.write_text(json.dumps({
        "video": str(vid_path), "sfx_wav": str(sfx_path), "out_mp4": str(tmp_path / "out.mp4"),
        "out_srt": str(tmp_path / "out.srt"), "job_dir": str(state["job_dir"]), "voice": "test-dub-voice",
        "base_tempo": 1.15, "cues": CUES,
    }, ensure_ascii=False), encoding="utf-8")
    state.update(db=db, spec=spec, lexicon=lexicon)
    return state


def test_dub_cancels_between_chunks_before_assembly(tmp_path, monkeypatch):
    import pytest
    from voice_studio.runtime.errors import JobCancelled

    st = _setup(tmp_path, monkeypatch)
    events = []
    with pytest.raises(JobCancelled):
        st["db"].dub_video_from_spec(
            st["spec"], cancel_check=lambda: st["scored"] > 0, progress_event=events.append,
        )
    assert len(st["synth"]) == 1
    assert [event["stage"] for event in events] == ["generating", "checking"]
    assert not (tmp_path / "out.mp4").exists()


def _rewrite(path: Path, samples: np.ndarray) -> None:
    sf.write(str(path), samples, SR, subtype="PCM_24")


def test_dub_voice_shortcut_keeps_explicit_timing_and_engine(named_cards, tmp_path, monkeypatch):
    from dataclasses import replace
    import voice_studio.pipeline as pl

    st = _setup(tmp_path, monkeypatch)
    monkeypatch.setattr(st["db"], "VOICES_DIR", tmp_path)
    voices, engines = [], []
    resolve, make = pl.resolve_or_enroll_voice, pl._make_engine

    def load_voice(voice):
        voices.append(voice)
        # Each nickname must have its own cache identity, just like a real profile.
        return replace(resolve(voice), voice_id=voice)

    def make_engine(cfg, profile):
        engines.append((cfg.engine, cfg.style_preset))
        return make(cfg, profile)

    monkeypatch.setattr(pl, "resolve_or_enroll_voice", load_voice)
    monkeypatch.setattr(pl, "_make_engine", make_engine)
    spec = json.loads(st["spec"].read_text(encoding="utf-8"))
    del spec["base_tempo"]
    spec["voice"] = "Hải Đăng"
    st["spec"].write_text(json.dumps(spec), encoding="utf-8")
    res = st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    assert res["base_tempo"] == 1.15  # dub speed default is the same for IDs and nicknames
    spec.update(engine="voxcpm2", style_preset="edu-clear", base_tempo=1.08)
    st["spec"].write_text(json.dumps(spec), encoding="utf-8")
    res = st["db"].dub_video_from_spec(st["spec"], voice_override="Adam bua", max_takes=1)
    assert res["base_tempo"] == 1.08
    assert voices == ["vieneu-hai-dang", "vieneu-adam-bua"]
    assert engines == [("vieneu", "studio"), ("voxcpm2", "edu-clear")]
    for field in ("engine", "style_preset", "base_tempo"):
        spec.pop(field)
    st["spec"].write_text(json.dumps(spec), encoding="utf-8")
    for name in ("Quốc Huy Pro", "Thanh Long Beta"):
        res = st["db"].dub_video_from_spec(st["spec"], voice_override=name, max_takes=1)
        assert res["base_tempo"] == 1.15
    assert voices[-2:] == ["vbee-quoc-huy-pro", "vbee-thanh-long-beta"]
    assert engines[-2:] == [("voxcpm2", "studio")] * 2


def test_cache_invalidates_when_voice_profile_audio_changes(tmp_path, monkeypatch) -> None:
    st = _setup(tmp_path, monkeypatch)
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    assert len(st["synth"]) == 2

    _rewrite(st["ref_wav"], st["wave"] * 0.9)  # re-enrolled / upgraded voice
    st["synth"].clear()
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    assert sorted(c for c, _ in st["synth"]) == ["c1", "c2"]


def test_cache_invalidates_when_lexicon_changes_normalized_text(tmp_path, monkeypatch) -> None:
    st = _setup(tmp_path, monkeypatch)
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)

    st["lexicon"].write_text(json.dumps({"hỏi": "hỏi han"}, ensure_ascii=False), encoding="utf-8")
    st["synth"].clear()
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    assert [c for c, _ in st["synth"]] == ["c1"]  # only the cue whose spoken text changed


def test_legacy_cache_entries_are_adopted_once(tmp_path, monkeypatch) -> None:
    from voice_studio.chunker import ProsodicChunker

    st = _setup(tmp_path, monkeypatch)
    spec = json.loads(st["spec"].read_text(encoding="utf-8"))
    spec["style_preset"] = "tiktok-viral"  # preserve the original legacy cache key explicitly
    st["spec"].write_text(json.dumps(spec), encoding="utf-8")
    cache_dir = st["job_dir"] / "chunk_cache"
    cache_dir.mkdir(parents=True)
    chunker = ProsodicChunker(max_words_per_chunk=28, min_words_per_chunk=5)
    for cue in CUES:
        for ch in chunker.chunk_text(cue["text"], scene_id=cue["id"], auto_en=True, paragraph_pause=0.20):
            legacy = hashlib.sha1(f"test-dub-voice|voxcpm2|tiktok-viral||{ch.raw_text.strip()}".encode()).hexdigest()[:12]
            _rewrite(cache_dir / f"{legacy}.wav", st["wave"])
            (cache_dir / f"{legacy}.json").write_text(json.dumps({"raw_text": ch.raw_text, "seed": 777}), encoding="utf-8")

    st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    assert st["synth"] == []  # approved legacy takes reused, not re-voiced

    _rewrite(st["ref_wav"], st["wave"] * 0.9)
    st["synth"].clear()
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    assert sorted(c for c, _ in st["synth"]) == ["c1", "c2"]  # legacy entries are not adopted a second time


def test_resynth_keeps_previous_take_as_alternative(tmp_path, monkeypatch) -> None:
    st = _setup(tmp_path, monkeypatch)
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    old_c1_seed = st["synth"][0][1]

    st["synth"].clear()
    st["db"].dub_video_from_spec(st["spec"], resynth_cues={"c1"}, max_takes=1)
    assert [c for c, _ in st["synth"]] == ["c1"]
    takes = {p.name for p in (st["job_dir"] / "takes").glob("chunk_000_*.wav")}
    assert any(name.startswith("chunk_000_best_") and f"seed{old_c1_seed}" not in name for name in takes)
    assert f"chunk_000_alt1_seed{old_c1_seed}.wav" in takes  # previous take still reachable in review.html


def test_cached_takes_are_rescored_when_qa_logic_changes(tmp_path, monkeypatch) -> None:
    st = _setup(tmp_path, monkeypatch)
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)

    for meta in (st["job_dir"] / "chunk_cache").glob("*.json"):
        data = json.loads(meta.read_text(encoding="utf-8"))
        data["qa_version"] = "older-qa"
        meta.write_text(json.dumps(data), encoding="utf-8")

    st["synth"].clear()
    st["scored"] = 0
    st["db"].dub_video_from_spec(st["spec"], max_takes=1)
    assert st["synth"] == []
    assert st["scored"] == 2

def test_audit_only_plans_from_natural_cache_without_engine_or_writes(tmp_path, monkeypatch):
    import voice_studio.pipeline as pl
    import voice_studio.enroll as enroll

    st = _setup(tmp_path, monkeypatch)
    db, spec = st["db"], st["spec"]
    monkeypatch.setattr(enroll, "VOICES_DIR", tmp_path / "voices")
    monkeypatch.setattr(db, "VOICES_DIR", enroll.VOICES_DIR)
    monkeypatch.setattr(db, "TEMP_DIR", tmp_path)
    # offline_dub interpolates non-empty subtitles without loading a model.
    pl.resolve_or_enroll_voice("test-dub-voice").save()
    raw = json.loads(spec.read_text(encoding="utf-8"))
    raw["cues"] = [
        dict(id=str(i), start=i * 0.7, end=i * 0.7 + 0.6, text=f"Đọc chữ {word}.")
        for i, word in enumerate(("một", "hai", "ba", "bốn", "năm", "sáu"))
    ]
    spec.write_text(json.dumps(raw), encoding="utf-8")
    # Use the real cache writer with fake 1.2 s takes, then replace the WAVs
    # with shorter ones so stale manifest durations cannot masquerade as measurements.
    db.dub_video_from_spec(spec, max_takes=1)
    cache = st["job_dir"] / "chunk_cache"
    for wav in cache.glob("*.wav"):
        _rewrite(wav, st["wave"][:SR // 2])

    def forbidden(*a, **kw):
        raise AssertionError("Audit không được tạo hồ sơ hoặc gọi engine/Whisper")

    monkeypatch.setattr(pl, "_make_engine", forbidden)
    monkeypatch.setattr(pl, "resolve_or_enroll_voice", forbidden)
    monkeypatch.setattr(db, "PronunciationReranker", forbidden)
    monkeypatch.setattr(db, "ChunkForcedAligner", forbidden)
    monkeypatch.setattr(db, "get_speaker_encoder", forbidden)

    def audit(**kwargs):
        spec.write_text(json.dumps(raw), encoding="utf-8")
        files = {p: p.stat().st_mtime_ns for p in st["job_dir"].rglob("*")}
        result = db.dub_video_from_spec(spec, audit_only=True, **kwargs)
        assert files == {p: p.stat().st_mtime_ns for p in st["job_dir"].rglob("*")}
        return result

    res = audit()
    assert res["plan_summary"]["reuse"] == 6
    assert all(r["measured"] and r["measured_sec"] == 0.5 and r["reason"] for r in res["plan"])
    assert all(r["fits_at_tempo"] and r["calibrated"] for r in res["plan"])
    forced = audit(resynth_cues={"2"})["plan"][2]
    assert forced["action"] == "resynth" and forced["measured_sec"] == 0.5
    assert audit(tempo_override=1.05)["plan_summary"]["remix"] == 6
    raw["sfx_gain_db"] = 1.2
    assert audit()["plan_summary"]["remix"] == 6
    del raw["sfx_gain_db"]
    raw["cues"][0]["text"] = "Đọc chữ tám."
    result = audit()
    assert [r["action"] for r in result["plan"]] == ["resynth"] + ["reuse"] * 5
    row = result["plan"][0]
    assert row["calibrated"] and row["calibration_samples"] == 5
    assert row["forecast_sec"] == 0.5 and not row["measured"]

    raw["cues"][1]["start"] += 0.05
    assert audit()["plan"][1]["action"] == "remix"
    raw["cues"][2]["end"] -= 0.27
    row = audit()["plan"][2]
    assert row["action"] == "shorten" and row["cache_action"] == "remix"
    assert not row["fits_at_tempo"] and row["needed_tempo"] > 1.12
    assert raw == json.loads(spec.read_text(encoding="utf-8"))
    raw["listen_tempo_threshold"] = 1.7
    assert audit()["plan"][2]["action"] == "shorten"
    del raw["listen_tempo_threshold"]

    monkeypatch.setattr(db, "_qa_version", lambda: "new")
    assert audit()["plan"][3]["action"] == "rescore"
    raw["engine"] = "vieneu"
    result = audit()
    assert not any(r["measured"] or r["calibrated"] for r in result["plan"])
    assert all(r.get("cache_action", r["action"]) == "resynth" for r in result["plan"])


def test_audit_only_does_not_adopt_legacy_or_create_job(tmp_path, monkeypatch):
    import voice_studio.enroll as enroll
    import voice_studio.pipeline as pl
    from voice_studio.chunker import ProsodicChunker

    st = _setup(tmp_path, monkeypatch)
    spec = json.loads(st["spec"].read_text(encoding="utf-8"))
    spec["style_preset"] = "tiktok-viral"  # preserve the original legacy cache key explicitly
    st["spec"].write_text(json.dumps(spec), encoding="utf-8")
    monkeypatch.setattr(enroll, "VOICES_DIR", tmp_path / "voices")
    monkeypatch.setattr(st["db"], "VOICES_DIR", enroll.VOICES_DIR)
    audit = st["db"].dub_video_from_spec
    assert audit(st["spec"], audit_only=True)["plan"][0]["action"] == "resynth"
    assert not st["job_dir"].exists()
    pl.resolve_or_enroll_voice("test-dub-voice").save()
    cache = st["job_dir"] / "chunk_cache"
    cache.mkdir(parents=True)
    chunk = ProsodicChunker().chunk_text(CUES[0]["text"])[0]
    leg = hashlib.sha1(f"test-dub-voice|voxcpm2|tiktok-viral||{chunk.raw_text.strip()}".encode()).hexdigest()[:12]
    _rewrite(cache / f"{leg}.wav", st["wave"])
    (cache / f"{leg}.json").write_text("{}", encoding="utf-8")
    row = audit(st["spec"], audit_only=True)["plan"][0]
    assert row["action"] == "rescore" and row["measured_sec"] == 1.2
    assert {p.name for p in cache.iterdir()} == {f"{leg}.wav", f"{leg}.json"}

    # Five occurrences of one recording must not trigger calibration.
    raw = {"job_dir": str(st["job_dir"]), "voice": "test-dub-voice", "style_preset": "tiktok-viral", "cues": [
        dict(CUES[0], id=str(i), start=i * 3, end=i * 3 + 2) for i in range(5)
    ]}
    st["spec"].write_text(json.dumps(raw), encoding="utf-8")
    plan = audit(st["spec"], audit_only=True)["plan"]
    assert all(r["measured"] and not r["calibrated"] and r["calibration_samples"] == 1 for r in plan)

def test_unreliable_asr_only_requests_listening_and_survives_dub_cache(tmp_path, monkeypatch):
    from voice_studio import qa

    st = _setup(tmp_path, monkeypatch)
    transcript = "Hãy đăng ký kênh"
    st["wave"][:2400] *= 0.1
    st["wave"][2400:9600] = 0

    class Reranker(qa.PronunciationReranker):
        def load(self):
            self._asr = lambda *_args, **_kw: {"text": transcript}

        def unload(self):
            pass

    monkeypatch.setattr(st["db"], "PronunciationReranker", Reranker)
    for run in range(2):
        res = st["db"].dub_video_from_spec(st["spec"], max_takes=3)
        assert res["cache"]["reused"] == run * 2
        assert res["needs_review_chunks_1based"] == [1, 2]
        assert len(st["synth"]) == 2
        data = json.loads((st["job_dir"] / "manifest.json").read_text(encoding="utf-8"))
        for detail in data["chunk_details"]:
            assert detail["asr_text_raw"] == transcript
            assert detail["asr_text_compared"] == transcript.lower()
            assert detail["asr_unreliable"] and detail["mismatches"]
            assert detail["audio_flags"][0]["code"] == "detached_onset"


def test_dub_card_pause_applies_inside_cue_and_audit(named_cards, tmp_path, monkeypatch):
    st = _setup(tmp_path, monkeypatch)
    db = st["db"]
    monkeypatch.setattr(db, "VOICES_DIR", tmp_path)
    raw = json.loads(st["spec"].read_text(encoding="utf-8"))
    raw.update(voice="Hải Đăng", base_tempo=1.0, cues=[dict(
        id="a", start=0.1, end=4, text="Mời bạn đọc câu thứ nhất.\n\nMời bạn đọc câu thứ hai.")])
    for scale in (0.45, 0.0):
        if not scale:
            raw["pause_scale"] = scale
        st["spec"].write_text(json.dumps(raw), encoding="utf-8")
        db.dub_video_from_spec(st["spec"], max_takes=1)
        result = json.loads((st["job_dir"] / "manifest.json").read_text(encoding="utf-8"))
        assert len(st["synth"]) == 2
        start, end = result["cue_timings"][0]["actual"]
        assert end - start == pytest.approx(2.4 + 0.16 * scale, abs=0.001)
        row = db.dub_video_from_spec(st["spec"], audit_only=True)["plan"][0]
        assert row["est_sec_at_base_tempo"] == pytest.approx(
            row["forecast_sec"] + 0.10 * scale, abs=0.015)
