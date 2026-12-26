"""Tests for Unified Studio Hub (`studio_hub` — Gen Video + Voice Studio + Edit Studio)."""
from __future__ import annotations

import io
import json
import os
import threading
import time
import urllib.error
import urllib.request

import pytest

from studio_hub.inventory import REPO_ROOT, build_bootstrap_payload, resolve_src_token
from studio_hub.jobs import JobManager
from studio_hub.server import create_server, srt_to_vtt


def test_clis_launch_hub_with_current_python(monkeypatch):
    import sys

    from edit_studio import cli as edit_cli
    from media_common import proc
    from vidgen import cli

    calls = []

    def run(cmd, *, cwd):
        calls.append((cmd, cwd))
        return 7

    monkeypatch.setattr(proc, "run_tied", run)
    options = ["--host", "localhost", "--port", "7894", "--no-browser"]
    assert cli.main(["ui"]) == 7
    assert cli.main(["hub", *options]) == 7
    assert edit_cli.main(["hub"]) == 7
    assert edit_cli.main(["hub", *options]) == 7
    prefix = [sys.executable, "-m", "studio_hub"]
    assert calls == [
        (prefix + ["--host", "127.0.0.1", "--port", "8888"], REPO_ROOT),
        (prefix + options, REPO_ROOT),
    ] * 2


class _InMemorySocket:
    def __init__(self, raw_request: bytes) -> None:
        self._in = io.BytesIO(raw_request)
        self.out = io.BytesIO()

    def makefile(self, mode: str, *args, **kwargs):  # noqa: ANN002, ANN003
        return self._in if "r" in mode else self.out

    def sendall(self, data: bytes) -> None:
        self.out.write(data)

    def close(self) -> None:
        pass


def _dispatch_raw(handler_cls, raw_req: bytes) -> tuple[int, dict[str, str], bytes]:
    sock = _InMemorySocket(raw_req)
    handler_cls(sock, ("127.0.0.1", 50000), None)
    resp = sock.out.getvalue()
    head, _, body = resp.partition(b"\r\n\r\n")
    lines = head.decode("iso-8859-1").split("\r\n")
    status = int(lines[0].split()[1])
    headers: dict[str, str] = {}
    for ln in lines[1:]:
        if ":" in ln:
            k, _, v = ln.partition(":")
            headers[k.strip().lower()] = v.strip()
    return status, headers, body


def test_srt_to_vtt_conversion() -> None:
    srt = "1\n00:00:01,250 --> 00:00:03,400\nXin chào các bạn!\n"
    vtt = srt_to_vtt(srt)
    assert vtt.startswith("WEBVTT\n\n")
    assert "00:00:01.250 --> 00:00:03.400" in vtt
    assert "Xin chào các bạn!" in vtt


def test_resolve_src_token_blocks_traversal() -> None:
    assert resolve_src_token("repo:../../Windows/win.ini") is None
    assert resolve_src_token("unknown:output/x.mp4") is None
    ok_path = resolve_src_token("repo:pyproject.toml")
    assert ok_path is not None and ok_path.name == "pyproject.toml"


def test_bootstrap_discovers_all_three_pillars() -> None:
    payload = build_bootstrap_payload()
    summary = payload["summary"]
    assert summary["templates_count"] >= 50
    assert summary["projects_count"] >= 10
    assert summary["sfx_count"] >= 70
    assert summary["luts_count"] >= 6
    assert summary["profiles_count"] >= 5
    assert summary["caption_styles_count"] >= 7
    assert summary["tts_providers_count"] >= 4
    catalog = payload["voice_studio"]["tts_catalog"]
    samples = {v.get("sample_url") for provider in catalog for v in provider["voices"]}
    for filename in ("gemini-aoede-nu.mp3", "gemini-charon-nam.mp3"):
        assert f"/files/repo/assets/voice-samples/{filename}" in samples
    assert summary["skills_count"] >= 2
    assert "pro_edit" in payload
    assert len(payload["pro_edit"]["archetypes"]) >= 6
    assert len(payload["pro_edit"]["higgsfield"]["cameras"]) >= 15
    assert len(payload["pro_edit"]["higgsfield"]["katana_presets"]) >= 5


def test_frontend_dom_ids_match_html() -> None:
    import re
    static_dir = REPO_ROOT / "studio_hub" / "static"
    html = (static_dir / "index.html").read_text(encoding="utf-8")
    js = (static_dir / "app.js").read_text(encoding="utf-8")
    defined_ids = set(re.findall(r'id="([^"]+)"', html)) | set(re.findall(r'id="([^"]+)"', js))
    js_ids = set(re.findall(r"getElementById\('([^']+)'\)", js))
    missing = js_ids - defined_ids
    assert not missing, f"app.js references missing DOM IDs: {missing}"
    assert len(js_ids) >= 75


def test_expanded_job_commands_build_cleanly() -> None:
    jm = JobManager()
    pillar, _, argv, _ = jm.build_command("vidgen_shot", {"url": "https://example.com/article", "width": 1080})
    assert pillar == "vidgen" and "shot" in argv and "https://example.com/article" in argv

    pillar, _, argv, _ = jm.build_command("vidgen_tts_preview", {"provider": "edge", "voice": "hoaimy", "text": "Xin chào", "rate": "+4%"})
    assert pillar == "voice" and "--provider" in argv and "edge" in argv

    pillar, _, argv, _ = jm.build_command("edit_fetch", {"url": "https://example.com/clip", "start": 2.5, "duration": 10})
    assert pillar == "edit" and "fetch" in argv and "--start" in argv and "2.5" in argv

    pillar, _, argv, _ = jm.build_command("edit_plan", {"video": "output/hieu-ung-zeigarnik-2026.mp4", "profile": "empire-edu", "reframe": "scrapbook"})
    assert pillar == "edit" and "plan" in argv and "scrapbook" in argv

    pillar, _, argv, _ = jm.build_command("edit_katana", {"reference": "output/hieu-ung-zeigarnik-2026.mp4", "clips": "output/hieu-ung-zeigarnik-2026.mp4", "profile": "katana-velocity"})
    assert pillar == "edit" and "katana" in argv and "katana-velocity" in argv

    pillar, _, argv, _ = jm.build_command("edit_montage", {"clips": "output/hieu-ung-zeigarnik-2026.mp4", "music": "calm-ambient.mp3", "duration": 10})
    assert pillar == "edit" and "montage" in argv and "10.0" in argv

    pillar, _, argv, _ = jm.build_command("edit_compare", {"left": "output/hieu-ung-zeigarnik-2026.mp4", "right": "output/hieu-ung-zeigarnik-2026.mp4", "left_label": "GỐC", "right_label": "MỚI"})
    assert pillar == "edit" and "compare" in argv and "GỐC" in argv


def test_project_save_dry_run_backup_and_restore() -> None:
    import shutil
    slug = "_hub_unit_test_proj"
    pdir = REPO_ROOT / "projects" / slug
    pdir.mkdir(parents=True, exist_ok=True)
    orig_spec = {
        "title": "Video Thử Nghiệm Gốc",
        "template": "bespoke",
        "aspect": "9:16",
        "voice": {"provider": "edge", "name": "hoaimy", "rate": "+4%"},
        "scenes": [
            {"id": "hook", "kind": "hook", "narration": "Câu mở đầu gốc để kiểm tra lưu an toàn."}
        ],
    }
    pjson = pdir / "project.json"
    pjson.write_text(json.dumps(orig_spec, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    httpd = create_server(host="127.0.0.1", port=0)
    handler_cls = httpd.RequestHandlerClass
    try:
        # 1. Dry-run diff does not modify disk
        dry_payload = json.dumps({
            "slug": slug,
            "dry_run": True,
            "updates": {
                "title": "Video Đã Đổi Giọng Clone",
                "voice": {"provider": "voxcpm2", "name": "empire-nam", "rate": "+0%"},
            },
        }).encode("utf-8")
        req = f"POST /api/project/save HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(dry_payload)}\r\n\r\n".encode("ascii") + dry_payload
        st, _, body = _dispatch_raw(handler_cls, req)
        assert st == 200
        res_dry = json.loads(body.decode("utf-8"))
        assert res_dry["ok"] is True and res_dry["dry_run"] is True
        assert "voxcpm2" in res_dry["unified_diff"]
        assert not (pdir / "project.json.bak").exists()

        # 2. Save writes validated JSON and creates .bak
        save_payload = json.dumps({
            "slug": slug,
            "dry_run": False,
            "updates": {
                "title": "Video Đã Đổi Giọng Clone",
                "voice": {"provider": "voxcpm2", "name": "empire-nam", "rate": "+0%"},
                "scenes": [{"id": "hook", "kind": "hook", "title": "Mở đầu", "narration": "Lời đọc đã chỉnh sửa trực tiếp.", "emphasis": ["chỉnh sửa"]}],
            },
        }).encode("utf-8")
        req2 = f"POST /api/project/save HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(save_payload)}\r\n\r\n".encode("ascii") + save_payload
        st, _, body = _dispatch_raw(handler_cls, req2)
        assert st == 200
        res_save = json.loads(body.decode("utf-8"))
        assert res_save["ok"] is True and res_save["saved"] is True
        assert (pdir / "project.json.bak").is_file()
        updated_disk = json.loads(pjson.read_text(encoding="utf-8"))
        assert updated_disk["voice"]["provider"] == "voxcpm2"
        assert updated_disk["voice"]["name"] == "empire-nam"
        assert updated_disk["scenes"][0]["narration"] == "Lời đọc đã chỉnh sửa trực tiếp."

        # 3. Restore reverts from .bak
        rest_payload = json.dumps({"slug": slug}).encode("utf-8")
        req3 = f"POST /api/project/restore HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(rest_payload)}\r\n\r\n".encode("ascii") + rest_payload
        st, _, body = _dispatch_raw(handler_cls, req3)
        assert st == 200
        res_rest = json.loads(body.decode("utf-8"))
        assert res_rest["ok"] is True
        restored_disk = json.loads(pjson.read_text(encoding="utf-8"))
        assert restored_disk["title"] == "Video Thử Nghiệm Gốc"
        assert restored_disk["voice"]["provider"] == "edge"
    finally:
        httpd.server_close()
        shutil.rmtree(pdir, ignore_errors=True)


def test_handler_routes_byte_range_and_jobs_offline() -> None:
    jobs = JobManager()
    httpd = create_server(host="127.0.0.1", port=0, job_manager=jobs)
    handler_cls = httpd.RequestHandlerClass
    try:
        # 1. Index HTML
        st, _, body = _dispatch_raw(handler_cls, b"GET / HTTP/1.1\r\nHost: localhost\r\n\r\n")
        html = body.decode("utf-8")
        assert st == 200
        assert "Vidempire Studio Hub" in html
        assert 'data-tab="vidgen"' in html
        assert 'data-tab="voice"' in html
        assert 'data-tab="edit"' in html

        # 2. Project detail API
        st, _, body = _dispatch_raw(
            handler_cls,
            b"GET /api/project?slug=hieu-ung-zeigarnik-2026 HTTP/1.1\r\nHost: localhost\r\n\r\n",
        )
        assert st == 200
        proj = json.loads(body.decode("utf-8"))
        assert proj["slug"] == "hieu-ung-zeigarnik-2026"
        assert proj["spec"]["template"] == "bespoke"

        # 3. HTTP 206 Partial Content byte-range streaming
        st, hdrs, body = _dispatch_raw(
            handler_cls,
            b"GET /files/repo/assets/sfx/transitions/whoosh-fast.wav HTTP/1.1\r\nHost: localhost\r\nRange: bytes=0-63\r\n\r\n",
        )
        assert st == 206
        assert len(body) == 64
        assert hdrs.get("content-range", "").startswith("bytes 0-63/")

        # 4. Path traversal blocked
        st, _, _ = _dispatch_raw(
            handler_cls,
            b"GET /files/repo/..%2F..%2FWindows%2Fwin.ini HTTP/1.1\r\nHost: localhost\r\n\r\n",
        )
        assert st == 404

        # 5. Async 0đ job runner (`vidgen_plan`)
        payload = json.dumps({
            "action": "vidgen_plan",
            "params": {"project": "projects/hieu-ung-zeigarnik-2026/project.json"},
        }).encode("utf-8")
        req = (
            f"POST /api/jobs/run HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(payload)}\r\n\r\n".encode("ascii")
            + payload
        )
        st, _, body = _dispatch_raw(handler_cls, req)
        assert st == 200
        j_start = json.loads(body.decode("utf-8"))
        assert j_start["ok"] is True
        jid = j_start["job"]["id"]

        final_job = None
        for _ in range(30):
            final_job = jobs.get_job(jid)
            if final_job and final_job["status"] != "running":
                break
            time.sleep(0.2)
        assert final_job is not None
        assert final_job["status"] == "done"
        assert final_job["returncode"] == 0
    finally:
        httpd.server_close()


@pytest.mark.integration
def test_live_tcp_server() -> None:
    httpd = create_server(host="127.0.0.1", port=0)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=5) as r:
            assert r.status == 200
    finally:
        httpd.shutdown()
        httpd.server_close()


@pytest.mark.integration
def test_preprod_source_path_fits_mobile(monkeypatch) -> None:
    playwright = pytest.importorskip("playwright.sync_api")
    monkeypatch.setattr("studio_hub.inventory.probe_ports", lambda: {})
    monkeypatch.setattr("studio_hub.server.probe_ports", lambda: {})
    with create_server(host="127.0.0.1", port=0) as httpd, playwright.sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("PW_EXECUTABLE"))
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        try:
            page = browser.new_page(viewport={"width": 390, "height": 844})
            page.goto(f"http://127.0.0.1:{httpd.server_port}/")
            page.locator("[data-tab=preprod]").click()
            page.locator("#ppSessionSelect").select_option("empire-cot-den-bong")
            badge = page.locator("#ppSourceGuardBadge")
            playwright.expect(badge).to_contain_text("empire-cot-den-bong/project.json")
            page.evaluate("document.fonts.ready")
            for tab in ("storyboard", "brief", "voice", "handoff"):
                page.locator(f"#subtabs-preprod [data-sub={tab}]").click()
                assert badge.evaluate("b => b.getBoundingClientRect().right") <= 390, tab
                assert badge.evaluate("b => b.scrollWidth <= b.clientWidth"), tab
                assert page.evaluate("document.body.scrollWidth") <= 390, tab
                assert page.evaluate("document.documentElement.scrollWidth") <= 390, tab
        finally:
            browser.close()
            httpd.shutdown()


def test_pro_edit_endpoints_and_higgsfield_compiler(tmp_path) -> None:
    from studio_hub.inventory import file_url, vtt_url
    from vidgen.preprod import PreprodManager

    jm = JobManager()
    pillar, _, argv, _ = jm.build_command(
        "edit_render",
        {"video": "work/edit-studio-bugatti-chiron-katana-velocity-edit/edit-project.json", "profile": "katana-velocity"},
    )
    assert pillar == "edit"
    assert "--caption-style" not in argv
    assert "--work-dir" in argv

    work_dir = tmp_path / "work"
    proj_folder = work_dir / "edit-studio-unit-claude-hf"
    proj_folder.mkdir(parents=True, exist_ok=True)
    seed_proj = {
        "title": "Unit Claude × Higgsfield Demo",
        "source": str(REPO_ROOT / "output" / "hieu-ung-zeigarnik-2026.mp4"),
        "profile": "claude-hud-tech",
        "aspect": "9:16",
        "reframe": "cover",
        "lut": "clean-crisp-edu",
        "caption_style": "neon-glow",
        "hook_behind_text": "MỞ MÀN 3D",
        "original_duration": 18.0,
        "segments": [
            {"index": 0, "start": 0.0, "end": 6.0, "role": "hook", "zoom": 1.05, "motion": "push_in", "focus_x": 0.5},
            {"index": 1, "start": 6.2, "end": 14.0, "role": "reveal", "zoom": 1.12, "motion": "static", "speed_ramp": "fast_in_slow", "focus_x": 0.5},
        ],
        "vfx_cues": [
            {"index": 0, "effect": "hud_track", "time": 1.0, "duration": 2.0, "title": "COLLIDE TEST", "subtitle": "14 NGÀY", "accent": "cyan"}
        ],
        "callouts": [],
        "brolls": [],
        "sfx_cues": [],
        "captions": [],
    }
    (proj_folder / "edit-project.json").write_text(json.dumps(seed_proj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    preprod_mgr = PreprodManager(work_root=work_dir, file_url=file_url, vtt_url=vtt_url)
    httpd = create_server(host="127.0.0.1", port=0, job_manager=jm, preprod_manager=preprod_mgr)
    handler_cls = httpd.RequestHandlerClass
    try:
        # 1. GET /api/edit-project detects upper-zone collision (`hook_behind` 0..2.4s vs `hud_track` 1.0..3.0s)
        st, _, body = _dispatch_raw(
            handler_cls,
            b"GET /api/edit-project?id=edit-studio-unit-claude-hf HTTP/1.1\r\nHost: localhost\r\n\r\n",
        )
        assert st == 200
        got = json.loads(body.decode("utf-8"))
        assert got["ok"] is True
        assert len(got["detail"]["warnings"]) >= 1

        # 2. POST /api/edit-project/save fixes collision (`time: 4.2`), creates `.bak`, and POST /api/edit-project/restore reverts
        mod_proj = dict(got["detail"]["project"])
        mod_proj["vfx_cues"] = [
            {"index": 0, "effect": "counter_card", "time": 4.2, "duration": 2.8, "title": "GIÁ SĂN SALE", "subtitle": "20,000,000 Đ", "accent": "emerald"}
        ]
        save_bytes = json.dumps({"id": "edit-studio-unit-claude-hf", "dry_run": False, "project": mod_proj}).encode("utf-8")
        req_save = f"POST /api/edit-project/save HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(save_bytes)}\r\n\r\n".encode("ascii") + save_bytes
        st, _, body = _dispatch_raw(handler_cls, req_save)
        assert st == 200
        saved = json.loads(body.decode("utf-8"))
        assert saved["ok"] is True and saved["saved"] is True
        assert saved["warnings"] == []
        assert (proj_folder / "edit-project.json.bak").is_file()

        rest_bytes = json.dumps({"id": "edit-studio-unit-claude-hf"}).encode("utf-8")
        req_rest = f"POST /api/edit-project/restore HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(rest_bytes)}\r\n\r\n".encode("ascii") + rest_bytes
        st, _, body = _dispatch_raw(handler_cls, req_rest)
        assert st == 200
        rest = json.loads(body.decode("utf-8"))
        assert rest["ok"] is True
        assert rest["detail"]["project"]["vfx_cues"][0]["effect"] == "hud_track"

        # 3. POST /api/higgsfield/compile-prompt compiles 100% locally (`paid_api_called == False`)
        hf_bytes = json.dumps({
            "subject": "Sleek hypercar drifting through wet Tokyo intersection at night",
            "model": "dop",
            "camera": "crash_zoom",
            "optics": "35mm_anamorphic",
            "aperture": "f/1.4",
            "soul_preset": "soul_cinema",
            "katana_preset": "@Wild ride",
            "slot_time": 3.4,
            "duration": 2.4,
        }).encode("utf-8")
        req_hf = f"POST /api/higgsfield/compile-prompt HTTP/1.1\r\nHost: localhost\r\nContent-Type: application/json\r\nContent-Length: {len(hf_bytes)}\r\n\r\n".encode("ascii") + hf_bytes
        st, _, body = _dispatch_raw(handler_cls, req_hf)
        assert st == 200
        hf_res = json.loads(body.decode("utf-8"))
        assert hf_res["ok"] is True
        assert hf_res["paid_api_called"] is False
        assert "@Wild ride" in hf_res["compiled_prompt"]
        assert "higgsfield-ai/dop/standard" in hf_res["claude_mcp_prompt"]
    finally:
        httpd.server_close()
