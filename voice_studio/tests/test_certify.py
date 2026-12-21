import json

import numpy as np
import pytest
import soundfile as sf

from vidgen.voice_card import VoiceCard, save_card, load_card
from voice_studio.bench import BenchConfig, BenchResult
from voice_studio import certify as c


def result(steps, score, errors=0):
    return BenchResult("v", BenchConfig(steps=steps), composite=score, vi_err_per_1k=errors,
                       seed_std={"composite": 1.})


def test_pick_winner_rejects_more_vietnamese_errors():
    a, b = result(16, 95, 3), result(24, 80)
    assert c.pick_winner([a, b])[0] == b


def test_pick_winner_tie_prefers_fewer_steps():
    a, b = result(16, 90), result(24, 91)
    assert c.pick_winner([b, a])[0] == a


def test_choose_pause_scale_targets_045():
    a = result(16, 90)
    a.per_item = [dict(gap=.78, pause_after=.60, vi=True)]
    assert c.choose_pause_scale(a, "v") == .45


@pytest.fixture
def root(tmp_path, monkeypatch):
    root = tmp_path / "voices"
    save_card(root, VoiceCard("v"))
    (root / "v/profile.json").write_text('{"extra": {}}')
    monkeypatch.setattr(c, "VOICES_DIR", root)
    monkeypatch.setattr(c, "check_hardware", lambda **kwargs: None)
    return root


def fake_result(vid, cfg, items, *, seeds, out_dir):
    out_dir.mkdir(parents=True, exist_ok=True)
    sample = out_dir / "fake.wav"
    sf.write(sample, np.ones(400), 16000)
    rows = [dict(id=i.id, group=i.group, text=i.text, seed=seed, wav=str(sample), vi=i.vi,
                 notes=[], gap=None, errors=0, naturalness=None, final_fall_st=0)
            for i in items for seed in seeds]
    return BenchResult(vid, cfg, list(seeds), rows, out_dir=out_dir)


def test_certify_resume_skips_finished_configs(tmp_path, root, monkeypatch):
    calls = []
    def run(vid, cfg, items, *, seeds, out_dir):
        if len(calls) == 3:
            raise RuntimeError("interrupted")
        calls.append(len(items))
        return fake_result(vid, cfg, items, seeds=seeds, out_dir=out_dir)
    monkeypatch.setattr(c, "run_bench", run)
    monkeypatch.setattr(c, "write_blind_pack", lambda *a: None)
    old = (root / "v/card.json").read_bytes()
    with pytest.raises(RuntimeError):
        c.certify_voice("v", out_root=tmp_path)
    assert (root / "v/card.json").read_bytes() == old
    assert len(list((tmp_path / "v/grid").glob("*.json"))) == 3
    def finish(vid, cfg, items, *, seeds, out_dir):
        calls.append(len(items))
        return fake_result(vid, cfg, items, seeds=seeds, out_dir=out_dir)
    monkeypatch.setattr(c, "run_bench", finish)
    c.certify_voice("v", out_root=tmp_path)
    assert calls.count(20) == 9 and calls.count(60) == 2
    assert load_card(root, "v").status == "tested"


def test_blind_pack_key_separate_and_deterministic(tmp_path):
    from voice_studio.bench_set import load_bench_set
    a, b = result(16, 90), result(24, 88)
    for r in (a,b):
        f = tmp_path / f"{r.config.steps}.wav"
        sf.write(f, .5*np.sin(np.arange(48000)*.03), 48000)
        r.per_item = [dict(id=i.id, text=i.text, group=i.group, wav=str(f)) for i in load_bench_set()]
    out = tmp_path / "pack"
    c.write_blind_pack("v", a, b, out)
    first = json.loads((out / "key.json").read_text())
    c.write_blind_pack("v", a, b, out)
    assert first == json.loads((out / "key.json").read_text())
    assert len(list(out.glob("*.wav"))) == 16
    page = (out / "index.html").read_text(encoding="utf-8")
    assert "winner" not in page and "steps" not in page and "key.json" not in page


def test_queue_waits_then_stops_on_low_ram(root, tmp_path, monkeypatch):
    waits = []
    monkeypatch.setattr(c, "check_hardware", lambda **kw: type("HW", (), {"free_ram_gib": 4})())
    monkeypatch.setattr(c.time, "sleep", waits.append)
    assert c.certify_queue(out_root=tmp_path) == []
    assert waits == [300]*6


def test_queue_continues_after_one_voice_fails(root, tmp_path, monkeypatch):
    save_card(root, VoiceCard("x"))
    (root / "x/profile.json").write_text("{}")
    calls = []
    def run(vid, **kwargs):
        calls.append(vid)
        if vid == "v":
            raise RuntimeError("oops")
        return c.CertifyResult("x", result(16,90), None, 4.)
    monkeypatch.setattr(c, "certify_voice", run)
    assert len(c.certify_queue(out_root=tmp_path, order=["v","x"])) == 1
    assert calls == ["v","x"]


def test_resuming_rejects_incomplete_rows_and_new_dictionary(root, tmp_path, monkeypatch):
    p = tmp_path / "lex.json"
    old = c._input_key(root / "v", (42, 1337))
    p.write_text('{"ABC":"abc"}')
    monkeypatch.setenv("VOICE_STUDIO_LEXICON", str(p))
    assert c._input_key(root / "v", (42, 1337)) != old
    assert not c._complete(BenchResult("v"), c.load_bench_set(), (42, 1337))


def test_failed_pack_keeps_old_files(root, tmp_path, monkeypatch):
    pack = tmp_path / "v/pack"
    pack.mkdir(parents=True)
    (pack / "key.json").write_text("original")
    def fail(vid, one, two, dest):
        dest.mkdir(exist_ok=True, parents=True)
        (dest / "key.json").write_text("broken")
        raise RuntimeError("cannot save")
    monkeypatch.setattr(c, "write_blind_pack", fail)
    monkeypatch.setattr(c, "run_bench", fake_result)
    with pytest.raises(RuntimeError):
        c.certify_voice("v", out_root=tmp_path)
    assert (pack / "key.json").read_text()=="original"
