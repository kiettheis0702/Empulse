import re
import unicodedata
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
