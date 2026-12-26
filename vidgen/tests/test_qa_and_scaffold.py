"""Tests for `vidgen scaffold`, `motion-kit.js` (`window.MK`), and `vidgen qa` collision detector."""
from __future__ import annotations

from pathlib import Path

import pytest

from vidgen import compose, qa, scaffold
from vidgen.spec import load_project, parse_project
from vidgen.timing import fallback_words, scene_timeline


@pytest.mark.integration
def test_mai_zone_matches_vertical_overlay_at_all_widths(tmp_path: Path):
    project = tmp_path / "project.json"
    project.write_text('{"title":"Mai","slug":"mai","fps":1,"template":"creative",'
                       '"safe_zone":"mai-tiktok","scenes":[{"id":"frame","kind":"hook","narration":"Mai"}]}',
                       encoding="utf-8")
    scene = tmp_path / "mai" / "scenes" / "frame.html"
    scene.parent.mkdir(parents=True)
    scene.write_text("""<!doctype html><style>
      span{position:absolute;font:3vw sans-serif;left:35vw;top:30vh}
      </style><span style="left:3.704vw">left</span><span style="top:10.417vh">top</span>
      <span style="top:75vh">bottom</span><span style="left:84vw">right</span>
      <span style="left:74vw;top:55vh">low</span><span style="left:74vw">ok</span>
      <script>window.VG={duration:1};window.__vgReady=true;window.__seek=()=>{};</script>""", encoding="utf-8")
    opts = dict(widths=[320, 360, 736], every_frame=True, work_root=tmp_path, readtime=False)
    report = qa.run_qa(project, **opts)
    assert not report.ok
    for viewport in (None, "320x569", "360x640", "736x1308"):
        issues = {i["text"]: i["type"] for i in report.scenes[0].issues if i.get("viewport") == viewport}
        assert issues == {"left": "safe_zone_left", "top": "safe_zone_top", "bottom": "safe_zone_tiktok",
                          "right": "safe_zone_tiktok", "low": "safe_zone_tiktok"}
    assert qa.run_qa(project, check_safe_zone=False, **opts).ok


@pytest.mark.integration
def test_motion_probe_finds_one_frame_collision_only_at_phone_width(tmp_path: Path):
    project = tmp_path / "project.json"
    project.write_text('{"title":"Motion","slug":"motion","fps":30,"template":"creative",'
                       '"scenes":[{"id":"shot","kind":"hook","narration":"Hello"}]}', encoding="utf-8")
    scene = tmp_path / "motion" / "scenes" / "shot.html"
    scene.parent.mkdir(parents=True)
    scene.write_text("""<!doctype html><style>
      span,i{position:absolute;left:25vw;top:40vh;font:20px sans-serif}
      i{width:60px;height:30px;top:60vh}
      @media(max-width:340px){ i.hit{top:40vh} }
      </style><span>7:00</span><i data-vg-actor="hand"></i>
      <script>
        window.VG={duration:1};window.__vgReady=true;
        window.__seek=async t=>document.querySelector('i').classList.toggle('hit',Math.abs(t-7/30)<1e-7);
      </script>""", encoding="utf-8")
    opts = dict(work_root=tmp_path, widths=[320, 360], readtime=False, fracs=(0.5,))
    assert qa.run_qa(project, **opts).ok
    report = qa.run_qa(project, every_frame=True, **opts)
    assert not report.ok and report.total_frames_checked == 90
    issue, = report.scenes[0].issues
    assert (issue["type"], issue["actor"], issue["viewport"], issue["t"]) == (
        "text_hits_actor", "hand", "320x569", 7 / 30)
    assert len(list((tmp_path / "motion" / "qa" / "frames").glob("*.jpg"))) == 2


@pytest.mark.integration
def test_actor_pairs_check_only_declared_conflicts_at_3100ms(tmp_path: Path):
    project = tmp_path / "project.json"
    project.write_text('{"title":"Clock","slug":"clock","fps":10,"template":"creative",'
                       '"scenes":[{"id":"room","kind":"hook","narration":"Hello"}]}', encoding="utf-8")
    scene = tmp_path / "clock" / "scenes" / "room.html"
    scene.parent.mkdir(parents=True)
    scene.write_text("""<!doctype html><style>
      i{position:absolute;left:80px;top:180px;width:60px;height:50px}
      </style><i data-vg-actor="friend"></i><i data-vg-actor="hand"></i>
      <i id="dial" data-vg-actor="clock" data-vg-avoid="Mai friend"></i>
      <script>
        window.VG={duration:3.3};window.__vgReady=true;
        window.__seek=t=>document.getElementById('dial').style.left=t===3.1?'105px':'200px';
      </script>""", encoding="utf-8")
    report = qa.run_qa(project, every_frame=True, readtime=False, work_root=tmp_path)
    assert report.scenes[0].issues == [
        {"type": "actor_overlap", "a": "friend", "b": "clock", "area": 1750, "t": 3.1}
    ]


@pytest.mark.integration
def test_foreground_word_crosses_only_the_named_post(tmp_path: Path):
    project = tmp_path / "project.json"
    project.write_text('{"title":"Gate","slug":"gate","fps":10,"template":"creative",'
                       '"scenes":[{"id":"word","kind":"hook","narration":"Visit"}]}', encoding="utf-8")
    scene = tmp_path / "gate" / "scenes" / "word.html"
    scene.parent.mkdir(parents=True)
    scene.write_text("""<!doctype html><style>
      i,span{position:absolute;left:200px;top:400px;width:130px;height:80px;font-size:30px}
      </style><span data-vg-cross="left right">visit</span>
      <i data-vg-actor="left"></i><i data-vg-actor="hand"></i><span>-ing</span>
      <script>window.VG={duration:1};window.__vgReady=true;window.__seek=()=>{};</script>""",
                     encoding="utf-8")
    report = qa.run_qa(project, fracs=(), readtime=False, work_root=tmp_path)
    findings = report.scenes[0].issues
    assert any(i["type"] == "text_overlap" for i in findings)
    assert {(i["actor"], i["text"]) for i in findings if i["type"] == "text_hits_actor"} == {
        ("left", "-ing"), ("hand", "-ing"), ("hand", "visit")
    }


def test_scaffold_all_modes_produce_valid_projects(tmp_path: Path):
    for mode in scaffold.MODES:
        pfile = scaffold.scaffold_project(f"demo-{mode}", mode=mode, title=f"Thử {mode}", projects_root=tmp_path)
        assert pfile.is_file()
        proj = load_project(pfile)
        assert len(proj.scenes) >= 3
        assert (pfile.parent / "STORYBOARD.txt").is_file()
        if mode == "empire":
            assert (pfile.parent / "visual.js").is_file()
        if mode == "simulation":
            assert (pfile.parent / "stage.js").is_file()
            assert (pfile.parent / "custom" / "hook.html").is_file()


@pytest.mark.integration
def test_qa_passes_clean_simulation_and_catches_overlaps(tmp_path: Path):
    # 1. Clean `simulation` project must pass `run_qa` with 0 issues
    clean_pfile = scaffold.scaffold_project("clean-sim", mode="simulation", title="Mô phỏng sạch", projects_root=tmp_path)
    clean_proj = load_project(clean_pfile)
    work_root = tmp_path / "work"
    tl = scene_timeline([(s.id, fallback_words(s.narration, 3.0), 3.0) for s in clean_proj.scenes])
    for sc, tm in zip(clean_proj.scenes, tl):
        compose.compose_scene(
            clean_proj, sc, tm, None, tl[-1].end,
            work_root / clean_proj.slug / "scenes" / f"{sc.id}.html",
            custom_html=clean_proj.root / "custom" / f"{sc.id}.html", timeline=tl,
        )
    rep_ok = qa.run_qa(clean_pfile, fracs=(0.2, 0.7), widths=[360], work_root=work_root, log=lambda *_: None)
    assert rep_ok.ok, [s.issues for s in rep_ok.scenes]

    # 2. Broken scene with overlapping text + number overflowing circle + line slicing through text must FAIL
    bad_dir = tmp_path / "bad-sim"
    (bad_dir / "custom").mkdir(parents=True)
    (bad_dir / "custom" / "s1.html").write_text("""<!doctype html><html lang="vi"><head><meta charset="utf-8"><!--VIDGEN_HEAD--></head>
    <body style="background:#09090b;color:#fff">
      <h1 style="position:absolute;left:100px;top:300px;font-size:60px;margin:0">Tiêu đề bị đè</h1>
      <p style="position:absolute;left:110px;top:315px;font-size:48px;margin:0">Dòng chữ chồng lên</p>
      <svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:100%;height:100%">
        <g transform="translate(540 800)">
          <circle cx="0" cy="0" r="24" fill="#1e293b" stroke="#38bdf8" stroke-width="4"/>
          <text x="0" y="12" font-size="52" fill="#fff" text-anchor="middle">999999</text>
        </g>
        <path d="M 80 1000 L 900 1000" stroke="#facc15" stroke-width="14" fill="none"/>
        <text x="400" y="1010" font-size="48" fill="#fff">Chữ bị nét cắt ngang</text>
      </svg>
    </body></html>""", encoding="utf-8")
    bad_pfile = bad_dir / "project.json"
    bad_pfile.write_text('{"title":"Bad","slug":"bad-sim","template":"creative","scenes":[{"id":"s1","kind":"hook","narration":"Kiểm tra lỗi đè chữ."}]}', encoding="utf-8")
    bad_proj = parse_project({"title": "Bad", "slug": "bad-sim", "template": "creative",
                              "scenes": [{"id": "s1", "kind": "hook", "narration": "Kiểm tra lỗi đè chữ."}]}, bad_dir)
    btl = scene_timeline([("s1", fallback_words("Kiểm tra lỗi đè chữ.", 2.0), 2.0)])
    compose.compose_scene(bad_proj, bad_proj.scenes[0], btl[0], None, 2.0,
                          work_root / "bad-sim" / "scenes" / "s1.html", custom_html=bad_dir / "custom" / "s1.html")
    rep_bad = qa.run_qa(bad_pfile, fracs=(0.5,), work_root=work_root, log=lambda *_: None)
    assert not rep_bad.ok
    issue_types = {i["type"] for i in rep_bad.scenes[0].issues}
    assert "text_overlap" in issue_types
    assert "text_overflows_container" in issue_types
    assert "text_hits_stroke" in issue_types
