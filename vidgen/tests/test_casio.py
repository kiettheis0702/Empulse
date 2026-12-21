"""Observable key order, intermediate LCD states and voice timing for Casio films."""
from pathlib import Path

import pytest

from vidgen import casio, compose, scaffold
from vidgen.spec import SpecError, load_project
from vidgen.timing import Word, fallback_words, scene_timeline

PROJECTS = Path(__file__).resolve().parents[2] / "projects"


@pytest.mark.parametrize("op,args,keys,answer", [
    ("remainder", [37, 6], "3 7 ALPHA frac 6 =", "6, R=1"),
    ("gcd", [48, 80], "ALPHA × 4 8 SHIFT ) 8 0 ) =", "16"),
    ("lcm", [6, 15], "ALPHA ÷ 6 SHIFT ) 1 5 ) =", "30"),
    ("factor", [144], "1 4 4 = SHIFT °′″", "2⁴×3²"),
    ("int", [-2.3], "ALPHA + (-) 2 . 3 ) =", "-2"),
    ("intg", [-2.3], "ALPHA − (-) 2 . 3 ) =", "-3"),
    ("round_ln", [5, 2], "SHIFT MENU 3 1 2 ln 5 ) = SHIFT 0 Ans ) =", "161/100"),
    ("factorial", [5], "5 SHIFT x⁻¹ =", "120"),
    ("npr", [8, 3], "8 SHIFT × 3 =", "336"),
    ("ncr", [8, 3], "8 SHIFT ÷ 3 =", "56"),
    ("sum", ["x²", 1, 4], "SHIFT x x x² ▶ 1 ▶ 4 =", "30"),
    ("product", ["x", 2, 5], "ALPHA x x ▶ 2 ▶ 5 =", "120"),
    ("calc", [2, -3], "x x² + 2 x CALC (-) 3 =", "3"),
    ("solve", [25, 3, -3], "x x² ALPHA CALC 2 5 SHIFT CALC 3 = SHIFT CALC (-) 3 =", "-5"),
])
def test_trace(op, args, keys, answer):
    steps = casio.trace(op, args)
    assert [s["key"] for s in steps] == keys.split()
    assert steps[-1]["answer"] == answer


def test_spoken_labels_preserve_timing_and_other_words():
    sentence = "Bấm síp, phím ích để tính tích. Đổi sang ra đi an."
    words = fallback_words(sentence, 6)
    tl = scene_timeline([("angle", words, 6)], max_chars=5)
    mapped = casio.caption_timeline(tl, {"síp": "SHIFT", "ích": "x", "ra đi an": "radian"})
    assert " ".join(c.text for c in mapped[0].cues) == "Bấm SHIFT, phím x để tính tích. Đổi sang radian."
    assert mapped[0].words[-1].t0 == tl[0].words[-3].t0
    assert mapped[0].words[-1].t1 == tl[0].words[-1].t1
    assert tl[0].words[-1].text == "an."


def test_prefix_keys_prompts_and_results():
    g = casio.trace("gcd", [12, 8])
    assert [s["expr"] for s in g[3:6]] == ["GCD(12", "GCD(12", "GCD(12,"]
    assert all("answer" not in s for s in g[:-1])
    f = casio.trace("round_ln", [5, 2])
    assert f[1]["menu"] and f[4]["fix"] == 2 and f[8]["answer"] == "1.61"
    assert f[10]["expr"] == "Rnd(" and f[10]["answer"] is None
    sol = casio.trace("solve", [36, 5, -5], previous_x=4)
    assert sol[7]["prompt"] == "4" and sol[9]["answer"] == "6"
    assert sol[11]["prompt"] == "6" and sol[11]["selected"]
    assert sol[13]["prompt"] == "-5" and sol[14]["stored"] == -6


@pytest.mark.parametrize("op,args", [
    ("remainder", [25, 0]), ("factor", [1]), ("ncr", [2, 3]), ("npr", [40, 13]),
    ("solve", [3, 1]), ("solve", [4, 0]), ("gcd", [True, 4]), ("calc", [3]),
    ("sum", ["x", 7, 2]), ("sum", ["1+eval()", 1, 10]), ("intg", [float("inf")]),
])
def test_rejects_invalid_or_unsupported_examples(op, args):
    with pytest.raises(SpecError):
        casio.trace(op, args)


def test_new_lesson_and_voice_sync(tmp_path):
    p = load_project(scaffold.scaffold_project("casio-lesson", mode="casio", projects_root=tmp_path))
    assert p.voice["provider"] == "edge" and p.voice["continuous"] is False
    p.scenes = p.scenes[:1]
    sc = p.scenes[0]
    sc.narration = "Bảy, chia, bằng."
    sc.data = dict(op="ncr", args=[7, 2], expect="20")
    with pytest.raises(SpecError, match="21"):
        casio.prepare_lesson(p)
    sc.data.update(expect="21", sync={"1": "bảy", "3": "chia", "5": "bằng"})
    casio.prepare_lesson(p)
    tl = scene_timeline([(sc.id, [Word("Bảy,", .2, .5), Word("chia", 1.0, 1.4), Word("bằng.", 2, 2.4)], 2.4)])
    casio.schedule_lesson(p, tl)
    ts = [event["t"] for event in sc.data["steps"]]
    assert ts == [.6, 1, 1.4, 1.88, 2.4]
    assert ts == [cue["t"] for cue in sc.sfx_cues]
    assert tl[0].duration >= ts[-1] + 1.6
    sc.data["sync"]["1"] = "missing"
    with pytest.raises(SpecError, match="missing"):
        casio.schedule_lesson(p, tl)
    sc.data["sync"]["1"] = 1.39
    with pytest.raises(SpecError, match="quá sát"):
        casio.schedule_lesson(p, tl)


def test_demo_keys_and_sync_without_network():
    p = load_project(PROJECTS / "casio-fx580/project.json")
    casio.prepare_lesson(p)
    tl = scene_timeline([(sc.id, fallback_words(sc.narration, 23), 23) for sc in p.scenes])
    casio.schedule_lesson(p, tl)
    for sc, timing in zip(p.scenes[1:], tl[1:]):
        assert sc.data["steps"][-1]["answer"] == sc.data["expect"]
        assert sc.sfx_cues[-1]["t"] < timing.duration


@pytest.mark.integration
def test_lcd_and_key_highlight_follow_seek(tmp_path):
    from vidgen.render import Renderer

    p = load_project(scaffold.scaffold_project("casio-seek", mode="casio", projects_root=tmp_path))
    casio.prepare_lesson(p)
    tl = scene_timeline([(sc.id, fallback_words(sc.narration, 15), 15) for sc in p.scenes])
    casio.schedule_lesson(p, tl)
    h = compose.compose_scene(p, p.scenes[0], tl[0], None, tl[-1].end, tmp_path/"du.html", timeline=tl)
    with Renderer(1080, 1920, 30) as renderer:
        scope, page = renderer._page(h)
        try:
            # Read only the LCD areas and the keypad, excluding the animated grid.
            probe = """async t => {
                await window.__seek(t);
                const c = document.querySelector('.casio-art').getContext('2d');
                function pixels(x,y,w,h) {
                    const a = c.getImageData(x,y,w,h).data;
                    let dark=0, orange=0;
                    for(let i=0;i<a.length;i+=4) {
                        if(a[i]<128) dark++;
                        if(a[i]>240 && a[i+1]>125 && a[i+2]<100) orange++;
                    }
                    return [dark,orange];
                }
                return [pixels(140,570,760,140)[0],pixels(380,950,282,50)[0],
                        pixels(350,1040,342,467)[1]];
            }"""
            t = p.scenes[0].data["steps"][-1]["t"] + .08
            result = page.evaluate(probe, t)
            blank = page.evaluate(probe, .1)
            assert all(end > start for end, start in zip(result, blank))
            # Canvas readback may change antialiasing when Chromium switches to a CPU surface.
            assert page.evaluate(probe, t) == pytest.approx(result, rel=.02)
        finally:
            scope.close()


def test_rad_to_degree_and_quiz():
    steps = casio.trace("degree", ["cos", 60])
    assert [s["key"] for s in steps] == ["SHIFT","MENU","2","1","AC","cos","6","0",")","="]
    assert steps[0]["answer"] == "-0.9524129804" and steps[0]["unit"] == "R"
    assert steps[2]["menu"][0] == "1:Degree"
    assert steps[3]["unit"] == "D" and steps[4]["answer"] is None
    assert steps[-1]["answer"] == "1/2"
    assert casio.trace("degree", ["tan", 45])[-1]["answer"] == "1"
    with pytest.raises(SpecError):
        casio.trace("degree", ["tan", 90])
    p = load_project(PROJECTS / "casio-fx580/kiem-tra-goc.json")
    casio.prepare_lesson(p)
    sc = p.scenes[0]
    tl = scene_timeline([(sc.id, fallback_words(sc.narration, 25), 25)])
    casio.schedule_lesson(p, tl)
    assert sc.data["quiz_answer"] == "-1"
    reveal = sc.data["quiz_reveal"]
    mapped = casio.caption_timeline(tl, p.raw["casio_labels"], {sc.id: [sc.data["quiz_start"], reveal]})
    assert all("−1" not in c.text for c in mapped[0].cues if c.t0 < reveal)
    assert any("−1" in c.text for c in mapped[0].cues if c.t0 >= reveal)
    assert sc.data["quiz_reveal"] > sc.data["quiz_start"] + 1
    assert sc.data["quiz_start"] > sc.data["steps"][-1]["t"] + 1
    sc.data["challenge"]["degrees"] = 60
    with pytest.raises(SpecError):
        casio.prepare_lesson(p)


def test_repeated_anchors_and_partial_timing(tmp_path):
    p = load_project(scaffold.scaffold_project("partial", mode="casio", projects_root=tmp_path))
    p.scenes = p.scenes[:1]
    s = p.scenes[0]
    s.narration = "Chọn hai, nhập hai, bấm bằng."
    s.data = {"op":"remainder", "args":[22,2], "expect":"11, R=0", "sync":{"5":"hai"}}
    with pytest.raises(SpecError, match="occurrence"):
        casio.prepare_lesson(p)
    s.data["sync"]["5"] = {"phrase":"hai","occurrence":2}
    casio.prepare_lesson(p)
    tl = scene_timeline([(s.id, fallback_words(s.narration, 5), 5)])
    casio.schedule_lesson(p,tl)
    casio.schedule_lesson(p,tl)
    assert len(s.sfx_cues) == len(s.data["steps"])
    assert s.data["steps"][4]["t"] == tl[0].words[3].t0
    assert s.data["steps"][5]["t"] > s.data["steps"][4]["t"]
    del s.data["expect"]
    with pytest.raises(SpecError, match="expect"):
        casio.prepare_lesson(p)


def test_detect_wrong_key_and_lcd():
    import numpy as np
    from vidgen.casio_qa import compare
    frame = np.full((1920,1080,3),225,dtype=np.uint8)
    frame[1100:1140,370:410] = [252,167,44]
    frame[470:560,140:220] = 18
    frame[908:943,380:409] = 18
    hot, similarity = compare(frame,"CALC",False)
    assert hot == 0 and similarity > .85
    frame[908:943,380:409] = 225
    assert compare(frame,"SHIFT",False)[1] == 0
