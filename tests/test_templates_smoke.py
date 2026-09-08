"""Offline Chrome smoke for every declared template kind, including local video.

Synthetic timing exercises layout/animation only, not voice or subtitle alignment.
All generated fixtures and HTML stay in tmp_path; the showcase source stays intact.
"""
import copy
import json
import struct
import urllib.request
import zlib
from pathlib import Path

import pytest

from vidgen import ffmpeg
from vidgen.assets import MediaAsset
from vidgen.compose import compose_scene, list_templates
from vidgen.render import launch_browser
from vidgen.spec import CORE_KINDS, parse_project
from vidgen.timing import fallback_words, scene_timeline

pytestmark = pytest.mark.integration
ROOT = Path(__file__).resolve().parent.parent
SHOWCASE = ROOT / "projects" / "showcase-kinds" / "project.json"
SEEK_TIMES = (1.0, 6.5, 11.8)

GEOMETRY = r"""() => {
  const outside = [];
  const visible = el => {
    let opacity = 1;
    for (let p = el; p && p.nodeType === 1; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      opacity *= Number(s.opacity);
    }
    return opacity > .45;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while (node = walker.nextNode()) {
    const el = node.parentElement, text = node.textContent.trim();
    if (!text || !el || el.closest('script,style,svg') || !visible(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      if (r.left < -2 || r.right > innerWidth + 2 || r.top < -2 || r.bottom > innerHeight + 2) {
        outside.push({text: text.slice(0, 70), cls: el.className,
                      x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1)});
      }
    }
  }
  return {
    emptyBody: document.body.children.length === 0,
    outside,
    brokenImages: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src),
    brokenVideos: [...document.querySelectorAll('video')].filter(v => v.error || v.readyState < 2).map(v => v.src),
    videoCount: document.querySelectorAll('video').length
  };
}"""


def _png(path: Path, rgb: tuple[int, int, int]) -> None:
    """Deterministic portrait image without a Pillow dependency."""
    width, height = 640, 960

    def chunk(kind, data):
        return struct.pack(">I", len(data)) + kind + data + struct.pack(">I", zlib.crc32(kind + data) & 0xffffffff)

    pixels = (b"\0" + bytes(rgb) * width) * height
    path.write_bytes(b"\x89PNG\r\n\x1a\n"
                     + chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0))
                     + chunk(b"IDAT", zlib.compress(pixels)) + chunk(b"IEND", b""))


def _fixture_project(tmp_path: Path) -> dict:
    base = json.loads(SHOWCASE.read_text(encoding="utf-8"))
    media_dir = tmp_path / "media"
    media_dir.mkdir()
    fixtures = {}
    for index, rgb in enumerate(((67, 113, 149), (177, 140, 94), (92, 143, 112)), 1):
        path = media_dir / f"photo{index}.png"
        _png(path, rgb)
        fixtures[f"photo{index}"] = path
    video = media_dir / "clip.mp4"
    ffmpeg.run(["-f", "lavfi", "-i", "color=c=0x346b88:s=64x96:r=12:d=1.5",
                "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(video)])
    fixtures["clip"] = video
    for scene in base["scenes"]:
        for block in ([scene["image"]] if scene.get("image") else []) + scene.get("images", []):
            assert "path" in block, "Smoke fixture must not request remote media"
            source_name = Path(block["path"]).stem
            assert source_name in fixtures, f"Missing local fixture for {block['path']}"
            block["path"] = str(fixtures[source_name])
    return base


def _local_media(block: dict | None) -> MediaAsset | None:
    if not block:
        return None
    path = Path(block["path"])
    assert path.is_file(), f"Missing smoke media {path}"
    return MediaAsset(path=path, credit=block.get("credit"), source="path",
                      kind="video" if path.suffix.lower() == ".mp4" else "image", caption=block.get("caption"))


@pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")
def test_all_templates_load_without_js_errors(tmp_path, monkeypatch):
    from playwright.sync_api import sync_playwright

    def no_python_network(*args, **kwargs):
        pytest.fail("Offline template smoke must not fetch media or invoke a speech API")

    monkeypatch.setattr(urllib.request, "urlopen", no_python_network)
    base = _fixture_project(tmp_path)
    templates = list_templates()
    assert len(templates) >= 45
    available_kinds = {s["kind"] for s in base["scenes"]}
    failures = []
    scene_count, state_count, video_scene_count, rendered_video_states = 0, 0, 0, 0
    with sync_playwright() as playwright:
        browser = launch_browser(playwright)
        context = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=.4, locale="vi-VN")
        errors, remote_requests = [], []

        def block_remote(route):
            remote_requests.append(route.request.url)
            route.abort()

        context.route("https://**/*", block_remote)
        context.route("http://**/*", block_remote)
        page = context.new_page()
        page.on("pageerror", lambda error: errors.append(str(error)))
        try:
            for name, meta in templates:
                declared = set(meta.get("kinds") or CORE_KINDS)
                assert declared <= available_kinds, f"{name}: missing showcase fixtures for {declared - available_kinds}"
                data = copy.deepcopy(base)
                data["template"] = name
                data["slug"] = "smoke-" + name.replace("/", "-")
                data["scenes"] = [s for s in data["scenes"] if s["kind"] in declared]
                project = parse_project(data, tmp_path)
                assert {s.kind for s in project.scenes} == declared
                timeline = scene_timeline([(s.id, fallback_words(s.narration, 12), 12) for s in project.scenes],
                                          lead_in=.3, tail=.7)
                for scene, timing in zip(project.scenes, timeline):
                    errors.clear()
                    remote_requests.clear()
                    scene_count += 1
                    video_scene_count += scene.id == "video"
                    identity = f"{name}/{scene.id}"
                    try:
                        media = _local_media(scene.image)
                        gallery = [_local_media(block) for block in scene.images]
                        html = compose_scene(project, scene, timing, media, timeline[-1].end,
                                             tmp_path / name.replace("/", "-") / f"{scene.id}.html", gallery=gallery)
                        page.goto(html.as_uri())
                        page.wait_for_function("window.__vgReady === true", timeout=15000)
                        for second in SEEK_TIMES:
                            page.evaluate("t => window.__seek(t)", second)
                            state = page.evaluate(GEOMETRY)
                            state_count += 1
                            rendered_video_states += bool(state["videoCount"])
                            problems = {key: state[key] for key in ("emptyBody", "outside", "brokenImages", "brokenVideos") if state[key]}
                            if problems:
                                failures.append(f"{identity}@{second}s: {problems}")
                    except Exception as exc:  # noqa: BLE001 - aggregate failures across the full catalogue
                        failures.append(f"{identity}: load/compose failed: {exc}")
                    if errors:
                        failures.append(f"{identity}: JavaScript errors: {errors[:3]}")
                    if remote_requests:
                        failures.append(f"{identity}: attempted remote requests: {remote_requests[:3]}")
        finally:
            context.close()
            browser.close()
    assert scene_count >= 500, f"Unexpectedly small smoke coverage: {scene_count} scenes"
    assert video_scene_count == len(templates), "Every template must exercise the local-video image fixture"
    assert rendered_video_states > 0, "The video fixture was never displayed as a video"
    assert state_count == scene_count * len(SEEK_TIMES), f"Only {state_count} seek states completed for {scene_count} scenes"
    assert not failures, "\n".join(failures)
    print(f"Offline layout smoke: {len(templates)} templates, {scene_count} scenes, {state_count} states, "
          f"{video_scene_count} video fixtures; synthetic timing only")
