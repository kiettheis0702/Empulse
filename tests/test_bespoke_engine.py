"""Tests for the Universal Bespoke Film Core (`template: "bespoke"`, `window.BF`, `__ALL_SCENES`, foley SFX)."""
from __future__ import annotations

from pathlib import Path

import pytest

from vidgen import audio, compose, ffmpeg, qa, scaffold
from vidgen.assets import MediaAsset
from vidgen.spec import SpecError, load_project, parse_project
from vidgen.timing import fallback_words, scene_timeline


def test_bespoke_allows_arbitrary_freeform_scene_kinds():
    proj = parse_project(
        {
            "title": "Video tự do không khuôn mẫu",
            "template": "bespoke",
            "scenes": [
                {"id": "intro", "kind": "3d-collage-open", "narration": "Mở màn bằng cắt dán đa chất liệu."},
                {"id": "demo", "kind": "browser-live-cursor", "narration": "Con trỏ di chuyển và bấm trực tiếp."},
                {"id": "debate", "kind": "chat-thread-pop", "narration": "Hai luồng tin nhắn đối đáp cực nhanh."},
            ],
        },
        Path("."),
    )
    assert proj.template == "bespoke"
    assert [s.kind for s in proj.scenes] == ["3d-collage-open", "browser-live-cursor", "chat-thread-pop"]

    # Preset templates still enforce fixed KINDS
    with pytest.raises(SpecError, match="unknown kind"):
        parse_project(
            {
                "title": "Preset",
                "template": "news/light",
                "scenes": [{"id": "s1", "kind": "3d-collage-open", "narration": "Test"}],
            },
            Path("."),
        )


def test_compose_injects_all_scenes_and_film_script(tmp_path: Path):
    pfile = scaffold.scaffold_project("bespoke-compose-check", mode="bespoke", title="Kiểm tra Bespoke", projects_root=tmp_path)
    proj = load_project(pfile)
    assert proj.template == "bespoke"
    assert (proj.root / "film.js").is_file()

    img = tmp_path / "dummy.png"
    img.write_bytes(b"\x89PNG\r\n\x1a\n")
    all_media = {"hook": MediaAsset(path=img, credit="Demo", source="path", kind="image", caption="Ảnh mẫu")}
    tl = scene_timeline([(s.id, fallback_words(s.narration, 3.0), 3.0) for s in proj.scenes])
    warnings: list[str] = []

    out_html = compose.compose_scene(
        proj, proj.scenes[1], tl[1], None, tl[-1].end,
        tmp_path / "work" / "s2.html",
        warn=warnings.append, timeline=tl, all_media=all_media,
    )
    text = out_html.read_text(encoding="utf-8")
    assert "window.__ALL_SCENES=" in text
    assert "dummy.png" in text  # Scene 2 can see Scene 1's media via __ALL_SCENES!
    assert "film.js" in text
    assert not warnings  # `free_kinds: true` suppresses unknown-kind warnings


@pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")
def test_foley_sfx_synthesis(tmp_path: Path):
    for kind in ("key", "shutter", "paper", "swish"):
        wav = audio.make_sfx(kind, tmp_path)
        assert wav.is_file() and wav.stat().st_size > 1000


MOTION_KIT_FILM = """BF.film({
  theme: 'editorial-paper',
  build(F, stg) {
    const st = F.svgStage(stg.root);
    const line = F.fx.drawPath(st, { d: 'M 300 860 L 340 620 L 440 760 L 540 560 L 640 760 L 740 620 L 780 860 Z',
      t0: 0.1, dur: 0.8, width: 14, dot: { r: 18 }, fill: '#dc2626', fillAt: 1.0 });
    const drop = F.type.drop(stg.root, 'EMPIRE', { y: 960, size: 120, t0: 0.4, sub: 'Tự đạo diễn' });
    const scr = F.type.scramble(stg.root, 'Mở khoá *AI*', { y: 180, size: 84, t0: 0.05, shakeAt: 1.0 });
    const drum = F.type.drum(stg.root, ['nhanh', 'rẻ', '*cuốn*'], { y: 1180, size: 80, lead: 'Video sẽ', times: [0.6, 1.2, 1.8] });
    return { line, drop, scr, drum };
  },
  frame(F, s, T) { s.line.update(T); s.drop.update(T); s.scr.update(T); s.drum.update(T); },
});"""

MOTION_KIT_FILM_2 = """BF.film({
  theme: 'editorial-paper',
  build(F, stg) {
    const mk = F.type.mark(stg.root, ['Không cần', '*phần mềm* dựng'], { y: 200, size: 88, style: 'circle', markAt: 0.5 });
    const fl = F.type.flipstack(stg.root, ['Ý tưởng', 'Kịch bản', '*Video*'], { y: 760, size: 76, times: [0.4, 0.9, 1.4] });
    return { mk, fl };
  },
  frame(F, s, T) { s.mk.update(T); s.fl.update(T); },
});"""


@pytest.mark.integration
@pytest.mark.parametrize("film", [MOTION_KIT_FILM, MOTION_KIT_FILM_2], ids=["draw-drop-scramble-drum", "mark-flipstack"])
def test_motion_kit_helpers_pass_qa_and_are_pure_functions_of_time(tmp_path: Path, film: str):
    proj_dir = tmp_path / "mk"
    proj_dir.mkdir()
    (proj_dir / "film.js").write_text(film, encoding="utf-8")
    pfile = proj_dir / "project.json"
    pfile.write_text('{"title":"MK","slug":"mk","template":"bespoke","scenes":[{"id":"s1","kind":"kit","narration":"Bộ chuyển động mới."}]}', encoding="utf-8")
    proj = load_project(pfile)
    tl = scene_timeline([("s1", fallback_words("Bộ chuyển động mới.", 3.0), 3.0)])
    work_root = tmp_path / "work"
    html = compose.compose_scene(proj, proj.scenes[0], tl[0], None, 3.0, work_root / "mk" / "scenes" / "s1.html", timeline=tl)

    rep = qa.run_qa(pfile, fracs=(0.1, 0.35, 0.6, 0.95), widths=[320, 360, 736], work_root=work_root, log=lambda *_: None)
    assert rep.ok, [s.issues for s in rep.scenes if s.issues]

    # Seeking away and back must reproduce the exact same frame state (no hidden per-frame accumulation).
    from playwright.sync_api import sync_playwright
    from vidgen import render as vrender
    probe = """() => Array.from(document.querySelectorAll(
      '.bf-scr-ch, .bf-drum-item, .bf-flip-card, .bf-mark-word, .bf-drop-ch, path[pathLength]'
    )).map((e) => [e.getAttribute('style') || '', e.getAttribute('stroke-dashoffset') || '', e.getAttribute('data-g') || '', e.getAttribute('d') || ''].join('|'))"""
    with sync_playwright() as pw:
        browser = vrender.launch_browser(pw)
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.goto(html.resolve().as_uri())
        page.wait_for_function("window.__vgReady === true", timeout=60_000)
        page.evaluate("t => window.__seek(t)", 0.73)
        first = page.evaluate(probe)
        page.evaluate("t => window.__seek(t)", 2.4)
        page.evaluate("t => window.__seek(t)", 0.05)
        page.evaluate("t => window.__seek(t)", 0.73)
        again = page.evaluate(probe)
        browser.close()
    assert first and first == again


@pytest.mark.integration
def test_bespoke_film_and_responsive_qa_pass(tmp_path: Path):
    pfile = scaffold.scaffold_project("bespoke-qa-check", mode="bespoke", title="Đạo diễn AI tự do", projects_root=tmp_path)
    proj = load_project(pfile)
    work_root = tmp_path / "work"
    tl = scene_timeline([(s.id, fallback_words(s.narration, 3.5), 3.5) for s in proj.scenes])
    for sc, tm in zip(proj.scenes, tl):
        compose.compose_scene(
            proj, sc, tm, None, tl[-1].end,
            work_root / proj.slug / "scenes" / f"{sc.id}.html",
            timeline=tl,
        )
    rep = qa.run_qa(pfile, fracs=(0.05, 0.35, 0.75), widths=[320, 360, 736], work_root=work_root, log=lambda *_: None)
    assert rep.ok, [s.issues for s in rep.scenes if s.issues]

    # Verify the Retention Text-Density Gate catches wall-of-text scenes automatically!
    dense_dir = tmp_path / "dense-wall"
    dense_dir.mkdir()
    (dense_dir / "film.js").write_text("""BF.film({
      build(F, stg) {
        const p = VG.el('p', '', 'Một đoạn văn quá dài nhồi nhét hàng chục chữ trên màn hình khiến người xem TikTok bị ngộ độc chữ và lướt bỏ ngay lập tức trong hai giây đầu tiên.');
        p.style.cssText = 'position:absolute;left:7rem;top:35rem;width:80rem;font-size:3.2rem;color:#fff;';
        stg.root.appendChild(p);
        return {};
      },
      frame() {}
    });""", encoding="utf-8")
    dense_pfile = dense_dir / "project.json"
    dense_pfile.write_text('{"title":"Wall","slug":"dense-wall","template":"bespoke","scenes":[{"id":"s1","kind":"hook","narration":"Kiểm tra mật độ chữ."}]}', encoding="utf-8")
    dense_proj = load_project(dense_pfile)
    dtl = scene_timeline([("s1", fallback_words("Kiểm tra mật độ chữ.", 2.5), 2.5)])
    compose.compose_scene(dense_proj, dense_proj.scenes[0], dtl[0], None, 2.5, work_root / "dense-wall" / "scenes" / "s1.html", timeline=dtl)
    rep_dense = qa.run_qa(dense_pfile, fracs=(0.5,), work_root=work_root, log=lambda *_: None)
    assert not rep_dense.ok
    dense_types = {i["type"] for i in rep_dense.scenes[0].issues}
    assert "long_text_block" in dense_types
    assert "text_density_high" in dense_types

