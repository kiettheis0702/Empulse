"""`vs clone-check`: compare a short clone against REAL held-out recordings of the same person.

Measured on Cô Mai (18/11/2026): per-chunk ECAPA vs the 17 s enrollment reference flags short
sentences unfairly; the fair check is fixed 4 s windows vs the centroid of held-out real clips,
next to real clips of the same person (natural session-to-session spread) and other voices.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000


def _tone(sec: float, f0: float, sr: int = SR) -> np.ndarray:
    t = np.arange(int(sec * sr), dtype=np.float32) / sr
    env = 0.6 + 0.4 * np.sin(2 * np.pi * 3.0 * t)
    return (0.3 * env * (np.sin(2 * np.pi * f0 * t) + 0.3 * np.sin(4 * np.pi * f0 * t))).astype(np.float32)


class _FreqEncoder:
    """Maps the dominant frequency to an angle: same pitch -> same 'speaker'."""

    def embed(self, samples: np.ndarray, sr: int) -> np.ndarray:
        y = np.asarray(samples, dtype=np.float32)[: sr * 2]
        spec = np.abs(np.fft.rfft(y))
        dom = float(np.fft.rfftfreq(len(y), 1.0 / sr)[int(np.argmax(spec))])
        th = np.clip((dom - 150.0) / 150.0, 0.0, 1.0) * (np.pi / 2)
        return np.array([np.cos(th), np.sin(th)], dtype=np.float32)


def _write(p: Path, y: np.ndarray, sr: int = SR) -> Path:
    p.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(p), y, sr, subtype="PCM_16")
    return p


def test_clone_check_scores_against_held_out_real_speech_and_builds_listening_page(tmp_path: Path):
    from voice_studio.clone_check import run_clone_check

    heldout = [_write(tmp_path / f"real_held_{i}.wav", _tone(12.0, 330.0, 16000), 16000) for i in range(2)]
    real = [_write(tmp_path / "real_other_session.wav", _tone(12.0, 330.0))]
    other = [_write(tmp_path / "other_voice.wav", _tone(12.0, 210.0))]
    speak = tmp_path / "speak"
    _write(speak / "voice_48k.wav", _tone(10.0, 330.0))
    _write(speak / "takes" / "c0.wav", _tone(3.0, 330.0))
    (speak / "manifest.json").write_text(json.dumps({"chunks": [{
        "index": 0, "raw_text": "Trước giờ kiểm tra, mình ôn lại nhé.",
        "selected": {"file": "takes/c0.wav", "timbre_similarity": 0.54, "syllable_errors": 0.0, "asr_text": "Trước giờ kiểm tra"},
    }]}), encoding="utf-8")

    out = tmp_path / "out"
    rep = run_clone_check(speak, heldout=heldout, real=real, others=other, out_dir=out, encoder=_FreqEncoder(),
                          title="Clone thử")
    by = {r["role"]: r for r in rep["rows"]}
    assert by["clone"]["window_mean"] > by["other"]["window_mean"] + 0.3
    assert abs(by["clone"]["window_mean"] - by["real"]["window_mean"]) < 0.05
    assert by["clone"]["n_windows"] >= 3 and by["clone"]["f0_median_hz"] is not None
    saved = json.loads((out / "report.json").read_text(encoding="utf-8"))
    assert saved["heldout"] == [str(p) for p in heldout]
    page = (out / "index.html").read_text(encoding="utf-8")
    assert page.count("<audio") == len(real) + len(other) + 1 + 1     # real, others, clone full, 1 chunk
    assert "Trước giờ kiểm tra, mình ôn lại nhé." in page
    assert all((out / a).is_file() for a in rep["audio_files"])


def test_cli_clone_check_wires_arguments(monkeypatch, tmp_path: Path):
    import voice_studio.cli as vcli
    import voice_studio.clone_check as cc

    seen: dict = {}

    def fake(speak_dir, **kw):
        seen.update(kw, speak_dir=speak_dir)
        return {"rows": [], "audio_files": []}

    monkeypatch.setattr(cc, "run_clone_check", fake)
    rc = vcli.main(["clone-check", "--speak-dir", "s", "--heldout", "a.wav", "b.wav", "--real", "r.wav",
                    "--others", "o.wav", "--out", str(tmp_path / "o"), "--title", "T"])
    assert rc == 0
    assert Path(seen["speak_dir"]) == Path("s") and [Path(p) for p in seen["heldout"]] == [Path("a.wav"), Path("b.wav")]
    assert seen["title"] == "T"
