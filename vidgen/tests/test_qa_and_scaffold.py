"""Tests for `vidgen scaffold`, `motion-kit.js` (`window.MK`), and `vidgen qa` collision detector."""
from __future__ import annotations

from pathlib import Path

import pytest

from vidgen import compose, qa, scaffold
from vidgen.spec import load_project, parse_project
from vidgen.timing import fallback_words, scene_timeline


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
