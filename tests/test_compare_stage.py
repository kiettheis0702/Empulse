"""Regression checks for compare content and deterministic focus (offline Chrome only)."""
import importlib.util
from pathlib import Path

import pytest

from vidgen.render import launch_browser

ROOT = Path(__file__).resolve().parents[1]
_spec = importlib.util.spec_from_file_location('compare_audit', ROOT/'projects/production-qa/compare-audit.py')
qa = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(qa)
pytestmark = pytest.mark.integration


@pytest.fixture(scope='module')
def browser():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = launch_browser(pw)
        yield browser
        browser.close()


@pytest.mark.parametrize('tone', ['light', 'dark'])
def test_all_declared_content_and_subtitle_clearance(browser, tmp_path, tone):
    project, scenes = qa.compose_cases(tmp_path, f'compare/duo-{tone}')
    context = browser.new_context(viewport={'width': project.width, 'height': project.height})
    results = {}
    try:
        for scene, html in scenes:
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(html.as_uri())
            page.wait_for_function('window.__vgReady === true')
            page.evaluate('window.__seek(11.7)')
            result = page.evaluate(qa.CHECK_JS)
            assert not errors, (scene.id, errors)
            assert not result['clips'], (scene.id, result['clips'])
            assert not result['overlap'], (scene.id, result['overlap'])
            assert not result['outside'], (scene.id, result['outside'])
            assert not result['mascot']  # No low-quality drawn character when PNG poses are absent.
            assert all(i['ok'] for i in result['images'])
            results[scene.id] = result
            page.close()
        assert 'Ngân sách của bạn' in results['ranking']['text']
        assert 'Yên tĩnh' in results['cards']['text'] and 'Tiết kiệm' in results['cards']['text']
        assert results['points']['text'].count('Luôn có một bản sao lưu') == 1
        assert results['table']['text'].count('Có phương án') == 1
        assert results['table-pair']['text'].count('Theo nhu cầu') == 2
        assert len(results['image']['images']) == 1
        assert len(results['image-pair']['images']) == 2
        assert len(results['image-none']['images']) == 0
        assert '\n0\n' in results['stat-zero']['text']
        assert 'Chọn theo ngân sách' in results['steps-detail']['text']
    finally:
        context.close()


@pytest.mark.parametrize('tone', ['light', 'dark'])
def test_focus_follows_named_side_and_seek_is_repeatable(browser, tmp_path, tone):
    project, scenes = qa.compose_cases(tmp_path, f'compare/duo-{tone}')
    context = browser.new_context(viewport={'width': project.width, 'height': project.height})
    page = context.new_page()
    try:
        page.goto(dict((s.id, p) for s, p in scenes)['compare'].as_uri())
        page.wait_for_function('window.__vgReady === true')
        def focus(t):
            page.evaluate('t=>window.__seek(t)', t)
            return page.evaluate('[...document.querySelectorAll(".side")].map(e=>+e.style.opacity)')
        assert focus(2) == [1, .35]
        assert focus(8) == [.35, 1]
        assert focus(11.5) == [1, 1]
        assert focus(2) == [1, .35]
        page.goto(dict((s.id, p) for s, p in scenes)['focus-phrase'].as_uri())
        page.wait_for_function('window.__vgReady === true')
        assert focus(2) == [1, .35]
        assert focus(8) == [.35, 1]
        assert focus(11.5) == [1, 1]
        page.goto(dict((s.id, p) for s, p in scenes)['outro'].as_uri())
        page.wait_for_function('window.__vgReady === true')
        assert focus(2) == [1, 1]
        assert focus(8) == [1, 1]
    finally:
        context.close()


@pytest.mark.parametrize('tone', ['light', 'dark'])
@pytest.mark.parametrize('aspect', ['9:16', '1:1', '16:9'])
def test_supplied_pose_images_stay_below_captions(browser, tmp_path, tone, aspect):
    # Image fixture checks placement/loading only, not the quality of an illustrated mascot.
    fixture = ROOT/'projects/showcase-kinds/media/photo1.jpg'
    project, scenes = qa.compose_cases(tmp_path, f'compare/duo-{tone}', mascot={'neutral': fixture, 'point': fixture, 'happy': fixture}, aspect=aspect)
    context = browser.new_context(viewport={'width': project.width, 'height': project.height})
    page = context.new_page()
    try:
        page.goto(dict((s.id, p) for s, p in scenes)['compare'].as_uri())
        page.wait_for_function('window.__vgReady === true')
        for t in [.6, 2, 3, 8, 11.5, 2]:
            page.evaluate('t=>window.__seek(t)', t)
            result = page.evaluate(qa.CHECK_JS)
            assert result['mascot']
            assert not result['mascotOverlap']
            assert all(i['ok'] for i in result['images'])
            opacity = page.evaluate('[...document.querySelectorAll(".vg-pose")].reduce((n,e)=>n+(+e.style.opacity),0)')
            assert opacity == pytest.approx(1, abs=.002)
            if t in (2, 8):
                point_transform = page.evaluate('document.querySelectorAll(".vg-pose")[1].style.transform')
                assert point_transform == ('' if t == 2 else 'scaleX(-1)')
    finally:
        context.close()
