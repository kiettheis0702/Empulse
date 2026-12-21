"""Speaker-LoRA training recipe follows the official VoxCPM fine-tuning guidance.

Source: https://voxcpm.readthedocs.io/en/latest/finetuning/finetune.html and .../faq.html
- LoRA learning_rate 1e-4, weight_decay 0.01, dropout 0.0 unless overfitting, r=32 for speaker cloning.
- "For single-speaker cloning, 1–3 epochs are usually sufficient … overfitting can emerge very early."
  "Save multiple checkpoints around the convergence zone and evaluate them with actual inference."
- "We recommend that 30–50% of your training samples include `ref_audio`."
- "Trim trailing silence to < 0.5 seconds" (most common cause of generation that never stops).
- "Normalize volume if your recordings have inconsistent levels."
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

from voice_studio.config import bootstrap_env

bootstrap_env()
os.environ.setdefault("HF_HUB_OFFLINE", "1")

from voice_studio.collector import (  # noqa: E402
    LORA_LEAD_SILENCE_MAX_SEC,
    LORA_TAIL_SILENCE_MAX_SEC,
    LORA_TARGET_ACTIVE_RMS_DBFS,
    condition_training_clip,
    lora_training_schedule,
    package_pool_speaker_lora,
)

SR = 48000


class _ConstEncoder:
    """Every clip is the same speaker (unit vector), so the purity filter keeps all of them."""

    def embed(self, samples: np.ndarray, sr: int) -> np.ndarray:
        return np.array([1.0, 0.0], dtype=np.float32)


def _voiced(sec: float, amp: float, sr: int, f0: float = 140.0) -> np.ndarray:
    t = np.arange(int(sec * sr), dtype=np.float32) / sr
    env = 0.6 + 0.4 * np.sin(2 * np.pi * 3.0 * t)  # syllable-like amplitude modulation
    return (amp * env * (np.sin(2 * np.pi * f0 * t) + 0.3 * np.sin(4 * np.pi * f0 * t))).astype(np.float32)


def _with_silence(core: np.ndarray, lead_sec: float, tail_sec: float, sr: int) -> np.ndarray:
    return np.concatenate([np.zeros(int(lead_sec * sr), np.float32), core, np.zeros(int(tail_sec * sr), np.float32)])


def _edge_silence_sec(y: np.ndarray, sr: int) -> tuple[float, float]:
    _, (ts, te) = librosa.effects.trim(y, top_db=40, frame_length=1024, hop_length=256)
    return ts / sr, (len(y) - te) / sr


def _active_rms_dbfs(y: np.ndarray) -> float:
    frame = 1024
    n = len(y) // frame
    fr = np.sqrt(np.mean(y[: n * frame].reshape(n, frame) ** 2, axis=1))
    act = fr[fr > fr.max() * 10 ** (-40 / 20)]
    return float(20 * np.log10(np.sqrt(np.mean(act**2)) + 1e-12))


def _make_pool(root: Path, n_vi: int, *, sr: int = 24000) -> Path:
    pool = root / "pool"
    (pool / "wavs").mkdir(parents=True)
    words = ["một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"]
    cands = []
    for i in range(n_vi):
        rel = f"wavs/vi_{i:03d}.wav"
        amp = 0.05 if i % 2 else 0.4  # ~18 dB level spread between neighbouring clips
        y = _with_silence(_voiced(5.0, amp, sr), lead_sec=0.8, tail_sec=1.6, sr=sr)
        sf.write(str(pool / rel), y, sr, subtype="PCM_16")
        cands.append(
            {
                "audio": rel,
                "text": f"Câu tiếng Việt sạch số {words[i % 10]} {words[(i // 10) % 10]} trong kho dữ liệu.",
                "speaker_id": "vi:test_spk",
                "language": "vi",
                "duration": round(len(y) / sr, 3),
                "source_repo": "unit-test",
            }
        )
    (pool / "candidates.json").write_text(json.dumps(cands, ensure_ascii=False), encoding="utf-8")
    return pool


def _rows(p: Path) -> list[dict]:
    return [json.loads(ln) for ln in p.read_text(encoding="utf-8").splitlines() if ln.strip()]


# ---------------------------------------------------------------------------------------------
# 1. Schedule: short epoch sweep with one checkpoint per epoch, not 12–18 epochs to a single end
# ---------------------------------------------------------------------------------------------

def test_schedule_saves_one_checkpoint_per_epoch_over_a_short_sweep():
    s = lora_training_schedule(120, warm_start=False)
    assert s["effective_batch"] == 8
    assert s["steps_per_epoch"] == 15
    assert s["save_interval"] == 15                      # one checkpoint per epoch → pick by listening/metrics
    assert s["max_epochs"] <= 10                         # official: 1–3 usually enough; sweep a bit past it
    assert s["max_steps"] == s["steps_per_epoch"] * s["max_epochs"]
    assert s["warmup_steps"] == round(0.1 * s["max_steps"])   # official 100/1000 warmup ratio
    assert s["max_steps"] // s["save_interval"] <= 12


def test_schedule_warm_start_sweeps_fewer_epochs_and_caps_checkpoints_on_big_sets():
    assert lora_training_schedule(120, warm_start=True)["max_epochs"] < lora_training_schedule(120, warm_start=False)["max_epochs"]
    big = lora_training_schedule(4000, warm_start=False)
    assert big["max_steps"] <= 600
    assert big["max_steps"] // big["save_interval"] <= 12
    tiny = lora_training_schedule(10, warm_start=False)
    assert tiny["max_steps"] >= 30 and tiny["warmup_steps"] >= 3


# ---------------------------------------------------------------------------------------------
# 2. Clip conditioning: edge silence trimmed, loudness matched, peaks kept below -1 dBFS
# ---------------------------------------------------------------------------------------------

def test_condition_training_clip_trims_edges_and_matches_loudness():
    loud = _with_silence(_voiced(4.0, 0.6, SR), 0.9, 2.0, SR)
    quiet = _with_silence(_voiced(4.0, 0.03, SR), 0.9, 2.0, SR)
    out_loud = condition_training_clip(loud, SR)
    out_quiet = condition_training_clip(quiet, SR)
    for out in (out_loud, out_quiet):
        lead, tail = _edge_silence_sec(out, SR)
        assert lead <= LORA_LEAD_SILENCE_MAX_SEC + 0.03
        assert tail <= LORA_TAIL_SILENCE_MAX_SEC + 0.03
        assert float(np.max(np.abs(out))) <= 10 ** (-1 / 20) + 1e-4
        assert abs(_active_rms_dbfs(out) - LORA_TARGET_ACTIVE_RMS_DBFS) <= 1.5
    assert 3.9 <= len(out_loud) / SR <= 4.0 + LORA_LEAD_SILENCE_MAX_SEC + LORA_TAIL_SILENCE_MAX_SEC + 0.05


# ---------------------------------------------------------------------------------------------
# 3. Bundle: YAML uses official LoRA hyper-parameters; 30–50% ref_audio; clips conditioned on disk
# ---------------------------------------------------------------------------------------------

def test_pool_bundle_follows_official_recipe(tmp_path: Path):
    pool = _make_pool(tmp_path, 40)
    out_ds = tmp_path / "ds"
    summary = package_pool_speaker_lora(
        "vi:test_spk",
        speaker_name="recipe_host",
        target_minutes=30.0,
        english_replay_ratio=0.0,
        pool_dir=pool,
        out_dir=out_ds,
        encoder=_ConstEncoder(),
    )
    yaml_txt = (out_ds / "voxcpm2_lora.yaml").read_text(encoding="utf-8")
    assert "learning_rate: 0.0001\n" in yaml_txt
    assert "weight_decay: 0.01\n" in yaml_txt
    assert "dropout: 0.0\n" in yaml_txt
    assert "r: 32\n" in yaml_txt and "enable_dit: true\n" in yaml_txt

    info = json.loads((out_ds / "dataset_info.json").read_text(encoding="utf-8"))
    sched = info["schedule"]
    assert f"save_interval: {sched['save_interval']}\n" in yaml_txt
    assert f"max_steps: {sched['max_steps']}\n" in yaml_txt
    assert f"warmup_steps: {sched['warmup_steps']}\n" in yaml_txt
    assert summary.recommended_steps == sched["max_steps"]

    train_vi = [r for r in _rows(out_ds / "train.jsonl") if not r["audio"].startswith("wavs/en_replay_")]
    ref_share = sum(1 for r in train_vi if r.get("ref_audio")) / len(train_vi)
    assert 0.30 <= ref_share <= 0.50, ref_share

    for r in _rows(out_ds / "train.jsonl") + _rows(out_ds / "val.jsonl"):
        y, sr = sf.read(str(out_ds / r["audio"]), dtype="float32")
        lead, tail = _edge_silence_sec(y, sr)
        assert tail <= LORA_TAIL_SILENCE_MAX_SEC + 0.03, (r["audio"], tail)
        assert lead <= LORA_LEAD_SILENCE_MAX_SEC + 0.03, (r["audio"], lead)
        assert abs(r["duration"] - len(y) / sr) < 0.01          # manifest durations match the files
        assert abs(_active_rms_dbfs(y) - LORA_TARGET_ACTIVE_RMS_DBFS) <= 1.5
        if r.get("ref_audio"):
            ry, rsr = sf.read(str(out_ds / r["ref_audio"]), dtype="float32")
            assert abs(r["ref_duration"] - len(ry) / rsr) < 0.01
    assert info["audio_conditioning"]["tail_silence_max_sec"] == LORA_TAIL_SILENCE_MAX_SEC


# ---------------------------------------------------------------------------------------------
# 4. Colab notebook: same recipe, held-out speaker reference, zero-shot comparison, listening pack
# ---------------------------------------------------------------------------------------------

def _notebook_code_cells() -> list[str]:
    from voice_studio.config import REPO_ROOT

    nb = json.loads((REPO_ROOT / "colab" / "VoxCPM2_VN_LoRA_Studio.ipynb").read_text(encoding="utf-8"))
    return ["".join(c["source"]) for c in nb["cells"] if c["cell_type"] == "code"]


def test_notebook_uses_official_recipe_and_keeps_rank_on_small_gpus():
    full = "\n".join(_notebook_code_cells())
    assert "learning_rate: 0.00005" not in full and "learning_rate: 0.0001\n" in full
    assert "dropout: 0.05" not in full and "dropout: 0.0\n" in full
    assert "['r'] = 16" not in full                       # VRAM is activations, not LoRA rank
    assert "i % 2 == 0" in full                            # 50% of Colab-built rows carry ref_audio
    assert "_condition_clip(seg, sr)" in full


def test_notebook_evaluation_compares_against_zero_shot_on_held_out_speech():
    full = "\n".join(_notebook_code_cells())
    assert "heldout_rows" in full and "prompt_emb" in full     # centroid of real held-out clips, not the prompt
    assert "'vi_long'" in full                                 # long passage catches non-stopping / drift
    assert "gain_vs_zero_shot" in full and "beats_zero_shot" in full
    assert "step_0000000" in full and "_seen_w" in full        # skip ~base step, dedupe repeated final save
    assert "voxcpm2_lora_listening_pack.zip" in full
    # torchaudio>=2.9 routes load() through torchcodec (missing/broken on some runtimes): read with soundfile
    assert "torchaudio.load(" not in full
    # bilingual gate: only English errors that zero-shot does not already make block a checkpoint
    assert "base_bi_errs" in full and "bilingual_absolute_ok" in full


def test_notebook_code_cells_parse():
    import ast
    import re as _re

    for i, cell in enumerate(_notebook_code_cells()):
        py = "\n".join(  # IPython `!cmd` / `%magic` lines become `pass` at the same indent
            _re.sub(r"^(\s*)[!%].*$", r"\1pass", ln) for ln in cell.splitlines()
        )
        ast.parse(py, filename=f"cell{i}")


# ---------------------------------------------------------------------------------------------
# 5. Script reading: transcripts come from the script the speaker read (official: "Ensure the text
#    matches the audio exactly"), verified by Whisper; off-script ad-libs are dropped
# ---------------------------------------------------------------------------------------------

_SCRIPT_LINES = [
    "Bầu trời buổi trưa trong trẻo đến lạ thường, chỉ có vài đám mây trắng nhẹ trôi lững lờ.",
    "Con thuyền thép khổng lồ vẫn nổi vững vàng giữa đại dương mênh mông nhờ lực đẩy của nước.",
    "Nhờ có lực ma sát nghỉ giữa đế giày và mặt đường, chúng ta mới có thể bước đi vững chãi.",
    "Tiếng vang trong hang động rộng lớn thực ra là sóng âm phản xạ ngược trở lại tai người nghe.",
    "Áp suất khí quyển giảm dần theo độ cao, khiến nước dễ dàng hóa hơi sớm hơn.",
    "Nam châm vĩnh cửu luôn có hai cực bắc và nam, các cực cùng tên thì đẩy nhau.",
    "Khi ánh sáng trắng đi qua lăng kính thủy tinh, nó tách thành dải bảy màu liên tục.",
    "Hạt giống nằm sâu dưới lớp đất ẩm, âm thầm nảy mầm và vươn lên đón nắng.",
]


def test_load_recording_script_reads_numbered_lines_and_skips_headings(tmp_path: Path):
    from voice_studio.collector import load_recording_script

    p = tmp_path / "script.txt"
    p.write_text(
        "# Bộ kịch bản\n\n## Phần 1\n" + "\n".join(f"{i:03d}. {t}" for i, t in enumerate(_SCRIPT_LINES, 1)) + "\n",
        encoding="utf-8",
    )
    assert load_recording_script(p) == _SCRIPT_LINES


def test_match_script_line_tolerates_asr_slips_and_joins_merged_sentences():
    from voice_studio.collector import match_script_line

    slip = "bầu trời buổi trưa trong treo đến lạ thường chỉ có vài đám mây trắng nhẹ trôi lửng lờ"
    assert match_script_line(slip, _SCRIPT_LINES)[0] == _SCRIPT_LINES[0]
    merged = (_SCRIPT_LINES[6] + " " + _SCRIPT_LINES[7]).lower()
    assert match_script_line(merged, _SCRIPT_LINES)[0] == _SCRIPT_LINES[6] + " " + _SCRIPT_LINES[7]
    assert match_script_line("hôm nay trời đẹp quá các bạn ơi mình đi chơi thôi nào", _SCRIPT_LINES)[0] is None


def test_script_guided_dataset_uses_script_text(tmp_path: Path, monkeypatch):
    import voice_studio.collector as vcol
    import voice_studio.enroll as venroll
    from voice_studio.lora_prep import build_lora_dataset
    from voice_studio.normalizer import VietnameseTextNormalizer

    monkeypatch.setattr(vcol, "TEMP_DIR", tmp_path / "temp")
    monkeypatch.setattr(venroll, "TEMP_DIR", tmp_path / "temp")
    script = tmp_path / "script.txt"
    script.write_text("\n".join(f"{i:03d}. {t}" for i, t in enumerate(_SCRIPT_LINES, 1)), encoding="utf-8")

    pad = np.zeros(int(0.9 * SR), dtype=np.float32)
    rec = tmp_path / "doc_kich_ban.wav"
    sf.write(str(rec), np.concatenate([np.concatenate([_voiced(6.5, 0.3, SR), pad]) for _ in range(8)]), SR, subtype="PCM_24")

    asr_outputs = [
        "Bầu trời buổi trưa trong treo đến lạ thường chỉ có vài đám mây trắng nhẹ trôi lửng lờ",  # tone slips
        _SCRIPT_LINES[1],
        "Hôm nay trời đẹp quá các bạn ơi mình đi chơi thôi nào",  # off-script ad-lib -> dropped
        _SCRIPT_LINES[2],
        _SCRIPT_LINES[3],
        _SCRIPT_LINES[4],
        _SCRIPT_LINES[5],
        _SCRIPT_LINES[6] + " " + _SCRIPT_LINES[7],  # two sentences read without a pause
    ]
    calls = {"n": 0}

    def fake_tx(_s: np.ndarray, _sr: int) -> str:
        calls["n"] += 1
        return asr_outputs[calls["n"] - 1]

    summary = build_lora_dataset(
        rec,
        speaker_name="script_reader",
        separate_vocals="never",
        auto_cluster_speaker=False,
        allow_unfiltered=True,
        english_replay_ratio=0.0,
        script_path=script,
        encoder=_ConstEncoder(),
        transcribe_fn=fake_tx,
        out_dir=tmp_path / "ds",
    )
    rows = _rows(summary.dataset_dir / "train.jsonl") + (
        _rows(summary.dataset_dir / "val.jsonl") if (summary.dataset_dir / "val.jsonl").exists() else []
    )
    norm = VietnameseTextNormalizer()
    expected = {
        norm.normalize(t, auto_en=True).voxcpm_text
        for t in (_SCRIPT_LINES[0], _SCRIPT_LINES[1], _SCRIPT_LINES[2], _SCRIPT_LINES[3], _SCRIPT_LINES[4],
                  _SCRIPT_LINES[5], _SCRIPT_LINES[6] + " " + _SCRIPT_LINES[7])
    }
    assert {r["text"] for r in rows} == expected
    info = json.loads((summary.dataset_dir / "dataset_info.json").read_text(encoding="utf-8"))
    assert info["transcripts"]["source"] == "script"
    assert info["transcripts"]["script_matched"] == 7
    assert info["transcripts"]["script_rejected"] == 1


def test_cli_passes_script_to_dataset_builders(monkeypatch, tmp_path: Path):
    import voice_studio.cli as vcli
    import voice_studio.collector as vcol

    seen: dict[str, object] = {}

    class _Res:
        pass

    def fake_build(inputs, **kw):
        seen["prepare"] = kw.get("script_path")
        return _Res()

    def fake_harvest(inputs, **kw):
        seen["collect"] = kw.get("script_path")
        from voice_studio.collector import HarvestSummary, SpeakerFilterReport

        rep = SpeakerFilterReport("disabled", None, 0.65, 0, 0, 0, None, None)
        return HarvestSummary("x", tmp_path, tmp_path / "x.zip", 0, 0, 0, 0, 0.0, 0.0, 0, rep)

    monkeypatch.setattr(vcli, "build_lora_dataset", fake_build)
    monkeypatch.setattr(vcol, "harvest_media_sources", fake_harvest)
    script = tmp_path / "s.txt"
    script.write_text("001. Câu một.\n", encoding="utf-8")
    assert vcli.main(["prepare-lora", "rec.wav", "--name", "a", "--script", str(script)]) == 0
    assert vcli.main(["collect-lora", "rec.wav", "--name", "a", "--script", str(script)]) == 0
    assert Path(str(seen["prepare"])) == script and Path(str(seen["collect"])) == script


# ---------------------------------------------------------------------------------------------
# 6. Bilingual gate is "no new English errors vs zero-shot", like every other metric in the gate.
#    Measured 18/11/2026: zero-shot itself heard "phrasal verbs" as "Friends of Verbs" for a pool
#    speaker, and in the archived vn-bilingual-base run zero-shot ngoc-huyen-2-0 missed it at every
#    step — an absolute rule rejects every LoRA for such speakers even when the LoRA is better.
# ---------------------------------------------------------------------------------------------

_BI_TEXT = "Chào mừng các bạn quay trở lại cùng Empire Team! Hôm nay mình bật mí mẹo ghi nhớ trọn bộ phrasal verbs và cấu trúc look forward to nhé!"


def _bi_rows(asr: str, seeds=(42, 107, 211), cos: float = 0.80) -> list[dict]:
    return [
        {"case": "bilingual_empire", "seed": s, "text": _BI_TEXT, "asr": asr, "spk_cosine": cos, "duration_sec": 9.0}
        for s in seeds
    ]


def test_bilingual_gate_accepts_errors_zero_shot_already_has():
    from voice_studio.lora_gate import evaluate_checkpoint_against_base

    heard = "Chào mừng các bạn quay trở lại cùng Empire Team! Hôm nay mình bật mí mẹo ghi nhớ trọn bộ Friends of Verbs và cấu trúc look forward to nhé!"
    res = evaluate_checkpoint_against_base(_bi_rows(heard), _bi_rows(heard))
    assert res["gate_passed"] is True, res["failures"]
    assert res["bilingual_absolute_ok"] is False          # still surfaced: English is not perfect yet


def test_bilingual_gate_rejects_new_english_errors():
    from voice_studio.lora_gate import evaluate_checkpoint_against_base

    corrupted = _BI_TEXT.replace("phrasal verbs", "Freser Verbs")
    res = evaluate_checkpoint_against_base(_bi_rows(_BI_TEXT), _bi_rows(corrupted))
    assert res["gate_passed"] is False
    assert any("bilingual_gate" in f for f in res["failures"])


# ---------------------------------------------------------------------------------------------
# 7. A LoRA that passes the gate but is not better than zero-shot is not auto-loaded; a person who
#    listened and still wants it drops an APPROVED marker (listening overrides metrics).
# ---------------------------------------------------------------------------------------------

def _ready_lora_dir(root: Path, **report_extra) -> Path:
    import hashlib

    d = root / "lora"
    d.mkdir(parents=True)
    w = d / "lora_weights.safetensors"
    w.write_bytes(b"weights")
    rep = {"gate_passed": True, "weights_sha256": hashlib.sha256(b"weights").hexdigest(), **report_extra}
    (d / "training_report.json").write_text(json.dumps(rep), encoding="utf-8")
    return d


def test_lora_without_gain_over_zero_shot_is_not_auto_loaded(tmp_path: Path):
    from voice_studio.lora_gate import is_lora_dir_approved

    d = _ready_lora_dir(tmp_path, beats_zero_shot=False, gain_vs_zero_shot=-0.002)
    assert is_lora_dir_approved(d) == (False, "no_gain_vs_zero_shot")
    (d / "APPROVED").write_text("nghe rồi, vẫn dùng", encoding="utf-8")
    assert is_lora_dir_approved(d)[0] is True


def test_lora_with_gain_or_old_report_still_auto_loads(tmp_path: Path):
    from voice_studio.lora_gate import is_lora_dir_approved

    assert is_lora_dir_approved(_ready_lora_dir(tmp_path / "a", beats_zero_shot=True)) == (True, "qa_gate_verified")
    assert is_lora_dir_approved(_ready_lora_dir(tmp_path / "b")) == (True, "qa_gate_verified")  # pre-2026-11-18 report


def test_auto_discovery_says_why_a_present_lora_is_skipped(tmp_path: Path, monkeypatch, capsys):
    import voice_studio.pipeline as vpipe

    loras = tmp_path / "loras"
    _ready_lora_dir(loras / "x", beats_zero_shot=False).rename(loras / "empire-nam")
    monkeypatch.setattr(vpipe, "LORAS_DIR", loras)
    monkeypatch.setenv("VOICE_STUDIO_BASE_LORA", "0")
    assert vpipe._auto_discover_lora("empire-nam", None) is None
    err = capsys.readouterr().err
    assert "empire-nam" in err and "no_gain_vs_zero_shot" in err and "APPROVED" in err
    assert vpipe._auto_discover_lora("voice-without-lora", None) is None
    assert "voice-without-lora" not in capsys.readouterr().err       # no noise when nothing is there


def test_auto_discovery_stays_quiet_about_a_failed_shared_base(tmp_path: Path, monkeypatch, capsys):
    import voice_studio.pipeline as vpipe

    loras = tmp_path / "loras"
    base = _ready_lora_dir(loras / "x").rename(loras / "vn-bilingual-base")
    (base / "README-QA-FAILED.txt").write_text("x", encoding="utf-8")
    monkeypatch.setattr(vpipe, "LORAS_DIR", loras)
    monkeypatch.delenv("VOICE_STUDIO_BASE_LORA", raising=False)
    assert vpipe._auto_discover_lora("empire-nam", None) is None
    assert capsys.readouterr().err == ""


# ---------------------------------------------------------------------------------------------
# 8. A single-speaker corpus pulled into its own pool dir still gets English replay from another pool
# ---------------------------------------------------------------------------------------------

def test_pool_packager_takes_english_replay_from_a_separate_pool(tmp_path: Path):
    target_pool = _make_pool(tmp_path / "target", 30)
    replay_pool = tmp_path / "replay"
    (replay_pool / "wavs").mkdir(parents=True)
    rows = []
    for s_i, spk in enumerate(("en:a", "en:b", "en:c")):
        for j in range(4):
            rel = f"wavs/{s_i}_{j}.wav"
            sf.write(str(replay_pool / rel), _voiced(6.0, 0.3, 24000, f0=170 + 20 * s_i), 24000, subtype="PCM_16")
            rows.append({"audio": rel, "text": "She is really looking forward to meeting her classmates.",
                         "speaker_id": spk, "language": "en", "duration": 6.0})
    (replay_pool / "candidates.json").write_text(json.dumps(rows), encoding="utf-8")

    summary = package_pool_speaker_lora(
        "vi:test_spk",
        speaker_name="replay_split",
        target_minutes=30.0,
        english_replay_ratio=0.15,
        pool_dir=target_pool,
        replay_pool_dir=replay_pool,
        out_dir=tmp_path / "ds",
        encoder=_ConstEncoder(),
    )
    assert summary.english_replay_clips >= 2


# ---------------------------------------------------------------------------------------------
# 9. Blind listening cell: real held-out clip vs zero-shot vs LoRA, same text, shuffled, level-matched
# ---------------------------------------------------------------------------------------------

def test_notebook_has_blind_listening_test_against_real_held_out_clips():
    cells = _notebook_code_cells()
    blind = next((c for c in cells if "voxcpm2_lora_blind_test.zip" in c), None)
    assert blind is not None
    assert "val.jsonl" in blind and "en_replay_" in blind        # real held-out Vietnamese clips only
    assert "random.Random(" in blind                               # fixed-seed shuffle of A/B/C
    assert "_match_level" in blind                                 # loudness-matched: louder must not win
    assert "answer_key" in blind and "base64" in blind             # key hidden until the reveal button
    assert "paired_spk_cosine" in blind                            # ECAPA vs the real clip of the same text
    assert "_vnorm" in blind                                       # digits spelled out on both sides before CER
    assert "torchaudio.load(" not in blind


# ---------------------------------------------------------------------------------------------
# 10. Lecture harvesting: clips whose Whisper transcript holds English words / answer letters are
#     dropped by default (Whisper forced to Vietnamese mangles code-switched English; measured on
#     Cô Mai's lectures 18/11/2026: "old ... young" -> "Âu ... Dăng"). Script mode is unaffected.
# ---------------------------------------------------------------------------------------------

def test_english_tokens_flags_loanwords_letters_and_brands():
    from voice_studio.collector import english_tokens_in_transcript

    assert english_tokens_in_transcript("Nhưng mà ở đây chúng ta biết cái từ collect này có nghĩa là làm sao ạ?") == ["collect"]
    assert english_tokens_in_transcript("Facebook là các anh chị cầm") == ["Facebook"]
    assert english_tokens_in_transcript("Thấy comment chậm lắm") == ["comment"]
    assert english_tokens_in_transcript("Cho nên đáp án câu số một là đáp án thằng C.") == ["C"]
    assert english_tokens_in_transcript("vậy thì ok nhé") == ["ok"]
    assert english_tokens_in_transcript("cho Mai tiếng Anh của chị luôn nhá, nhắn tin cho Zalo") == ["Zalo"]
    assert english_tokens_in_transcript("Trước giờ kiểm tra, mình ôn lại những kiến thức quan trọng nha các em.") == []


def _lecture_wav(tmp_path: Path, n: int, clip=None) -> Path:
    pad = np.zeros(int(0.9 * SR), dtype=np.float32)
    rec = tmp_path / "bai_giang.wav"
    make = clip or (lambda: _voiced(6.5, 0.3, SR))
    sf.write(str(rec), np.concatenate([np.concatenate([make(), pad]) for _ in range(n)]), SR, subtype="PCM_24")
    return rec


_LECTURE_TX = [
    "Hôm nay chúng ta sẽ ôn lại toàn bộ phần ngữ pháp quan trọng của bài học này nhé.",
    "Cái từ collect này ở đây có nghĩa là sưu tầm hoặc là gom lại các em ạ.",
    "Các em nhớ đọc kỹ đề bài trước khi khoanh đáp án để không bị mất điểm oan.",
    "Cho nên đáp án câu số một của chúng ta chính là đáp án thằng C đúng không nào.",
    "Bây giờ mình chuyển sang phần tiếp theo, các em chuẩn bị giấy bút để ghi chép nhé.",
    "Chị đã nói rồi, làm bài trước ở nhà thì lên lớp mình chữa sẽ nhanh hơn rất nhiều.",
    "Cuối buổi các em nhớ xem lại phần lý thuyết và làm thêm bài tập trong sách nhé.",
    "Như vậy là chúng ta đã đi hết phần lý thuyết cơ bản của bài học ngày hôm nay rồi.",
]


def _harvest_lecture(tmp_path: Path, monkeypatch, texts=None, clip=None, **kw):
    import voice_studio.collector as vcol
    import voice_studio.enroll as venroll
    from voice_studio.lora_prep import build_lora_dataset

    monkeypatch.setattr(vcol, "TEMP_DIR", tmp_path / "temp")
    monkeypatch.setattr(venroll, "TEMP_DIR", tmp_path / "temp")
    texts = texts or _LECTURE_TX
    calls = {"n": 0}

    def fake_tx(_s, _sr):
        calls["n"] += 1
        return texts[calls["n"] - 1]

    return build_lora_dataset(
        _lecture_wav(tmp_path, len(texts), clip), speaker_name="lecture", separate_vocals="never",
        auto_cluster_speaker=False, allow_unfiltered=True, english_replay_ratio=0.0, allow_short_debug=True,
        encoder=_ConstEncoder(), transcribe_fn=fake_tx, out_dir=tmp_path / "ds", **kw,
    )


def test_lecture_harvest_drops_clips_with_english_by_default(tmp_path: Path, monkeypatch):
    summary = _harvest_lecture(tmp_path, monkeypatch)
    info = json.loads((summary.dataset_dir / "dataset_info.json").read_text(encoding="utf-8"))
    assert info["transcripts"]["english_rejected"] == 2
    texts = " ".join(r["text"] for r in _rows(summary.dataset_dir / "train.jsonl"))
    assert "collect" not in texts and "thằng C" not in texts and "thằng xê" not in texts


def test_lecture_harvest_can_keep_english_clips(tmp_path: Path, monkeypatch):
    summary = _harvest_lecture(tmp_path, monkeypatch, english_clips="keep")
    info = json.loads((summary.dataset_dir / "dataset_info.json").read_text(encoding="utf-8"))
    assert info["transcripts"]["english_rejected"] == 0
    assert summary.total_clips == len(_LECTURE_TX)          # no English replay in this test


def test_cli_keep_english_clips_flag(monkeypatch, tmp_path: Path):
    import voice_studio.cli as vcli
    import voice_studio.collector as vcol
    from voice_studio.collector import HarvestSummary, SpeakerFilterReport

    seen: dict[str, object] = {}

    def fake_build(inputs, **kw):
        seen["prepare"] = kw.get("english_clips")
        return type("R", (), {})()

    def fake_harvest(inputs, **kw):
        seen["collect"] = kw.get("english_clips")
        rep = SpeakerFilterReport("disabled", None, 0.65, 0, 0, 0, None, None)
        return HarvestSummary("x", tmp_path, tmp_path / "x.zip", 0, 0, 0, 0, 0.0, 0.0, 0, rep)

    monkeypatch.setattr(vcli, "build_lora_dataset", fake_build)
    monkeypatch.setattr(vcol, "harvest_media_sources", fake_harvest)
    assert vcli.main(["prepare-lora", "a.wav", "--name", "a"]) == 0
    assert vcli.main(["collect-lora", "a.wav", "--name", "a", "--keep-english-clips"]) == 0
    assert seen == {"prepare": "drop", "collect": "keep"}


# ---------------------------------------------------------------------------------------------
# 11. Lecture speech is expressive. Measured on Cô Mai's 7 lectures (19/11/2026): the old
#     "loudest 50 ms frame > 4.2x the median" check dropped 212 clips / 28.2 min. Every peak was a
#     voiced vowel (spectral flatness <= 0.043, ECAPA 0.72-0.83): stressed words, not claps.
#     Whisper writes small numbers as digits ("câu số 11"): the digit guard dropped another 19 min.
#     Small integers are now spelled out Northern-style; bigger numbers, times, % stay rejected.
# ---------------------------------------------------------------------------------------------

def _stressed(sec: float = 6.5, sr: int = SR) -> np.ndarray:
    y = _voiced(sec, 0.06, sr)
    a = int(1.5 * sr)
    y[a : a + int(0.35 * sr)] *= 5.0          # one stressed word, ~5-8x the median frame level
    return y


def test_noise_burst_keeps_stressed_speech_and_drops_broadband_knocks():
    from voice_studio.collector import is_noise_burst

    assert not is_noise_burst(_voiced(6.0, 0.06, SR), SR)
    assert not is_noise_burst(_stressed(), SR)
    knock = _voiced(6.0, 0.06, SR)
    a = int(2.0 * SR)
    knock[a : a + int(0.12 * SR)] += np.random.default_rng(0).normal(0, 0.15, int(0.12 * SR)).astype(np.float32)
    assert is_noise_burst(knock, SR)


def test_lecture_harvest_keeps_stressed_speech(tmp_path: Path, monkeypatch):
    summary = _harvest_lecture(tmp_path, monkeypatch, texts=[_LECTURE_TX[i] for i in (0, 2, 4, 5)], clip=_stressed)
    assert summary.total_clips == 4
    info = json.loads((summary.dataset_dir / "dataset_info.json").read_text(encoding="utf-8"))
    assert sum(s["burst_rejected"] for s in info["sources"]) == 0


def test_small_numbers_are_spelled_out_northern_style():
    from voice_studio.collector import verbalize_small_numbers as v

    assert v("Câu số 11 đáp án D") == "Câu số mười một đáp án D"
    assert v("trọng âm rơi vào âm tiết số 2") == "trọng âm rơi vào âm tiết số hai"
    assert v("câu số 15 và câu số 10, câu 20") == "câu số mười lăm và câu số mười, câu hai mươi"
    assert v("thứ 4, thứ 1 và thứ 7") == "thứ tư, thứ nhất và thứ bảy"
    assert v("không có số nào") == "không có số nào"
    for bad in ("câu số 75", "lúc 9h sáng", "giảm 50%", "trình độ B1", "10.000 đồng", "2/3 lớp"):
        assert v(bad) is None, bad


def test_lecture_harvest_keeps_small_number_clips_and_counts_rejects(tmp_path: Path, monkeypatch):
    texts = [
        "Bọn mình chuyển sang câu số 3, câu số 3 chúng ta cần chia động từ ở thì quá khứ đơn nhé.",
        "Câu số 75 thì chúng ta sẽ làm sau, các em đánh dấu lại để cuối buổi mình chữa cùng nhau.",
        _LECTURE_TX[0],
        _LECTURE_TX[2],
        _LECTURE_TX[4],
    ]
    summary = _harvest_lecture(tmp_path, monkeypatch, texts=texts)
    info = json.loads((summary.dataset_dir / "dataset_info.json").read_text(encoding="utf-8"))
    assert info["transcripts"]["number_rejected"] == 1
    assert summary.total_clips == 4
    rows = [r for n in ("train.jsonl", "val.jsonl") if (summary.dataset_dir / n).is_file() for r in _rows(summary.dataset_dir / n)]
    assert any("câu số ba" in r["text"] for r in rows)
