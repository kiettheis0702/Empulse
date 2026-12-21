"""Reading-time QA (pure evaluator) and the Lemo-Opuscar score helpers (no network, no samples)."""
import json

import pytest

from vidgen import lemo
from vidgen.qa import evaluate_read_times, reading_need


def _samples(spans, step=0.1, dur=4.0):
    """spans: {key: (text, t_from, t_to, full)} -> sampled timeline."""
    out = []
    k = 0
    while k * step <= dur + 1e-9:
        t = round(k * step, 3)
        items = [{"key": key, "text": txt, "full": full}
                 for key, (txt, a, b, full) in spans.items() if a <= t < b]
        out.append((t, items))
        k += 1
    return out


def test_reading_need_counts_non_space_chars_and_respects_min():
    assert reading_need("Định luật II Newton", cps=15, pad=0.5, min_hold=0.8) == pytest.approx(16 / 15 + 0.5)
    assert reading_need("F", cps=15, pad=0.0, min_hold=0.8) == 0.8


def test_text_held_long_enough_passes():
    s = _samples({1: ("Gia tốc tỉ lệ thuận với lực", 0.0, 3.0, True)})
    assert evaluate_read_times(s, 0.1) == []


def test_text_too_brief_is_flagged_with_held_and_need():
    s = _samples({1: ("Gia tốc tỉ lệ thuận với lực", 0.5, 1.2, True)})
    [iss] = evaluate_read_times(s, 0.1)
    assert iss["type"] == "read_too_short"
    assert iss["held"] == pytest.approx(0.7, abs=0.01)
    assert iss["need"] > iss["held"]


def test_typewriter_growth_is_one_piece_measured_on_full_text():
    step = 0.1
    samples = []
    text = "v = v0 + at"
    for k in range(40):
        t = round(k * step, 3)
        shown = text[: min(len(text), k + 1)]
        samples.append((t, [{"key": 7, "text": shown, "full": True}]))
    assert evaluate_read_times(samples, step) == []


def test_replaced_text_under_same_key_starts_new_piece():
    step = 0.1
    samples = []
    for k in range(41):
        t = round(k * step, 3)
        txt = "Câu hỏi: vật rơi bao lâu?" if t < 0.6 else "Đáp án: 2 giây"
        samples.append((t, [{"key": 3, "text": txt, "full": True}]))
    issues = evaluate_read_times(samples, step)
    assert [i["text"] for i in issues] == ["Câu hỏi: vật rơi bao lâu?"]


def test_ticking_counter_is_one_piece():
    step = 0.1
    samples = [(round(k * step, 3), [{"key": 9, "text": f"TẬP 7 • {min(98, k * 7)}%", "full": True}]) for k in range(30)]
    assert evaluate_read_times(samples, step) == []


def test_never_fully_visible_text_is_reported():
    s = _samples({2: ("Chữ bị cắt mép", 0.0, 3.0, False)})
    [iss] = evaluate_read_times(s, 0.1)
    assert iss["type"] == "read_never_full"


def test_expand_score_repeats_loop_bars_until_t1():
    events = lemo.expand_score({
        "events": [{"t": 0, "inst": "dan_tranh", "pitch": "D4", "dur": 1}],
        "loops": [{"t0": 1.0, "t1": 4.0, "bar": 1.0,
                   "events": [{"t": 0, "inst": "marimba", "pitch": "A4"}, {"t": 0.5, "inst": "marimba", "pitch": "E5"}]}],
    })
    marimba = [e["t"] for e in events if e["inst"] == "marimba"]
    assert marimba == [1.0, 1.5, 2.0, 2.5, 3.0, 3.5]
    assert events[0]["inst"] == "dan_tranh"


def test_expand_score_rejects_bad_input():
    with pytest.raises(lemo.LemoError):
        lemo.expand_score({"loops": [{"t1": 2, "bar": 0, "events": []}]})
    with pytest.raises(lemo.LemoError):
        lemo.expand_score({"events": [{"t": 0}]})


def test_list_styles_filters_by_query(tmp_path):
    for slug, uses in (("oscilloscope-math", ["Maths and physics lessons"]), ("art-deco", ["Galas"])):
        d = tmp_path / "styles" / slug
        d.mkdir(parents=True)
        (d / "style.json").write_text(json.dumps({"slug": slug, "en": slug, "uses": uses}), encoding="utf-8")
    (tmp_path / "core" / "audio").mkdir(parents=True)
    (tmp_path / "core" / "audio" / "sampler.py").write_text("", encoding="utf-8")
    rows = lemo.list_styles(tmp_path, "physics")
    assert [r["slug"] for r in rows] == ["oscilloscope-math"]
    assert rows[0]["style_md"].endswith("STYLE.md")


def test_find_library_honours_env(tmp_path, monkeypatch):
    monkeypatch.setenv("LEMO_OPUSCAR_HOME", str(tmp_path / "nope"))
    assert lemo.find_library(required=False) is None
    with pytest.raises(lemo.LemoError):
        lemo.find_library()
