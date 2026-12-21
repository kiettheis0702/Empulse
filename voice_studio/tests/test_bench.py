import unicodedata

import pytest
from collections import Counter

from voice_studio.chunker import ProsodicChunker
from voice_studio.bench_set import load_bench_set, quick_subset

def test_bench_set_shape():
    items = load_bench_set()
    assert len(items) == 60 and len({i.id for i in items}) == 60
    assert sum(i.vi for i in items) == 54
    counts = Counter(i.group for i in items)
    assert counts == {"ke_chuyen": 6, "giang_bai": 8, "tin_tuc": 6, "hook": 6, "hoi_cam_than": 6,
                      "cau_dai": 6, "thanh_dieu": 8, "ten_rieng_so": 8, "song_ngu": 6}

def test_bench_texts_normalize_without_warnings():
    chunker = ProsodicChunker()
    for it in load_bench_set():
        chunker.chunk_text(it.text, auto_en=True)
        assert not getattr(chunker, "last_warnings", []), it.id


def test_thanh_dieu_covers_six_tones():
    marks = set("\u0300\u0301\u0309\u0303\u0323")
    for i in load_bench_set():
        if i.group == "thanh_dieu":
            assert {next(iter(marks.intersection(unicodedata.normalize("NFD", w))), "") for w in i.text.split()} == marks | {""}, i.id
        if i.group == "cau_dai":
            assert len(i.text.split()) > 35, i.id


def test_song_ngu_has_no_lone_english_word():
    for i in load_bench_set():
        if not i.vi:
            vi, en = i.text.split("<en>")
            assert len(vi.split()) >= 3 and len(en.split()) >= 3 and en.endswith("</en>")


def test_quick_subset_is_stable_and_keeps_tone_items():
    items = load_bench_set()
    q = quick_subset(items)
    assert len(q) == 20 and q == quick_subset(items)
    assert sum(i.group == "thanh_dieu" for i in q) >= 2
    assert {i.group for i in q} == {i.group for i in items}



def test_composite_formula_exact():
    from voice_studio.bench import BenchResult, composite_score
    r = BenchResult("v", vi_err_per_1k=4, nat_mean=3.8, sim_mean=.78, final_fall_mae=.9)
    assert composite_score(r) == pytest.approx(74)
    r.en_err_per_1k = 999
    assert composite_score(r) == pytest.approx(74)


def test_missing_naturalness_reweights():
    from voice_studio.bench import BenchResult, composite_score
    r = BenchResult("v", vi_err_per_1k=4, sim_mean=.78, final_fall_mae=.9)
    assert composite_score(r) == pytest.approx(53/.7)


def test_composite_ignores_song_ngu_items(tmp_path, monkeypatch):
    from types import SimpleNamespace
    import json
    import soundfile as sf
    import numpy as np
    from voice_studio import bench
    items = [load_bench_set()[0], load_bench_set()[-1]]
    def synth(self, *, out_dir, scenes, config, **kw):
        out_dir.mkdir(exist_ok=True, parents=True)
        manifest = out_dir / "manifest.json"
        chunks, media = [], {}
        for sid, text in scenes:
            f = out_dir / f"{sid}.wav"
            sf.write(f, np.sin(np.arange(16000)*.08), 16000)
            media[sid] = {"audio": str(f)}
            err = 120 if sid.startswith("sn") else int(config.base_seed == 2)
            chunks.append(dict(scene_id=sid, normalized_text="hai từ", selected={"syllable_errors":err}))
        manifest.write_text(json.dumps(dict(chunks=chunks, scenes=media)))
        return SimpleNamespace(manifest_path=manifest)
    monkeypatch.setattr(bench.VoiceStudioPipeline, "synthesize", synth)
    monkeypatch.setattr(bench, "get_scorer", lambda: SimpleNamespace(score_files=lambda paths: [None]*len(paths)))
    monkeypatch.setattr(bench, "_reference", lambda vid: (None, None, "none", .5))
    r = bench.run_bench("v", bench.BenchConfig(), items, seeds=(1, 2), out_dir=tmp_path)
    assert r.vi_err_per_1k == 250 and r.en_err_per_1k == 60000
    assert r.seed_std["vi_err_per_1k"] == 250
    assert bench.write_bench_report([r], tmp_path).is_file()
    assert bench.BenchResult.read(tmp_path / "report.json", 0).seeds == [1,2]


def test_bench_writes_card_only_for_full_run_with_card_tuning(tmp_path):
    from voice_studio import bench
    from vidgen.voice_card import VoiceCard, save_card, load_card
    save_card(tmp_path, VoiceCard("v"))
    r = bench.BenchResult("v", out_dir=tmp_path)
    assert not bench.save_full_bench(r, tmp_path, quick=True)
    r.config.steps = 28
    assert not bench.save_full_bench(r, tmp_path, quick=False)
    r.config.steps = 24
    assert bench.save_full_bench(r, tmp_path, quick=False)
    assert load_card(tmp_path, "v").bench["version"] == "bench-vi-v1"


def test_score_external_wavs_matches_internal_scoring(tmp_path, monkeypatch):
    from types import SimpleNamespace
    import numpy as np
    import soundfile as sf
    from voice_studio import bench
    it = load_bench_set()[0]
    sf.write(tmp_path / f"{it.id}.wav", .4*np.sin(np.arange(32000)*.08), 16000)
    monkeypatch.setattr(bench.VoiceProfile, "load", lambda vid: SimpleNamespace(dir=tmp_path))
    monkeypatch.setattr(bench, "_reference", lambda vid: (None, None, "none", .5))
    monkeypatch.setattr(bench, "get_scorer", lambda: SimpleNamespace(score_files=lambda p:[3.4]))
    def fake(self, chunk, takes):
        takes[0].asr_text = it.text
    monkeypatch.setattr(bench.PronunciationReranker, "score_candidates", fake)
    r = bench.score_external_wavs("v", tmp_path, [it])
    assert r.per_item[0]["text"] == it.text and r.nat_mean == 3.4
    assert r.composite == pytest.approx(bench.composite_score(r))


def test_bench_keeps_current_listening_pack(tmp_path):
    from voice_studio import bench
    from vidgen.voice_card import VoiceCard, save_card, load_card
    save_card(tmp_path, VoiceCard("v", bench={"pack_id":"abcd"}))
    r = bench.BenchResult("v", out_dir=tmp_path)
    bench.save_full_bench(r, tmp_path, quick=False)
    assert load_card(tmp_path, "v").bench["pack_id"] == "abcd"
