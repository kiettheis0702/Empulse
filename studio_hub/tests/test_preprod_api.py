"""Studio Hub preproduction API and handoff tests."""
from __future__ import annotations

import io
import json
import shutil
from pathlib import Path

from studio_hub import inventory
from studio_hub.jobs import JobManager
from studio_hub.server import create_server
from vidgen.preprod import PreprodManager, check_local_voice_readiness
from vidgen.spec import load_project
from vidgen.tests.preprod_media import _make_diagram_png, _make_wav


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


def _http_call(handler_cls, method: str, url: str, body_obj: dict | None = None) -> tuple[int, dict]:
    raw_body = json.dumps(body_obj, ensure_ascii=False).encode("utf-8") if body_obj is not None else b""
    hdrs = f"{method} {url} HTTP/1.1\r\nHost: localhost\r\n"
    if body_obj is not None:
        hdrs += f"Content-Type: application/json\r\nContent-Length: {len(raw_body)}\r\n"
    hdrs += "\r\n"
    sock = _InMemorySocket(hdrs.encode("ascii") + raw_body)
    handler_cls(sock, ("127.0.0.1", 51000), None)
    resp = sock.out.getvalue()
    head, _, payload = resp.partition(b"\r\n\r\n")
    status = int(head.decode("iso-8859-1").splitlines()[0].split()[1])
    return status, json.loads(payload.decode("utf-8")) if payload else {}


def test_missing_model_cleaned_work_and_handoff_validation(tmp_path: Path, monkeypatch) -> None:
    # 1. Missing model diagnostic check
    monkeypatch.setattr(inventory, "REPO_ROOT", tmp_path)
    fake_vs = tmp_path / "FakeVoiceStudio"
    fake_py = fake_vs / ".venv" / "Scripts" / "python.exe"
    fake_py.parent.mkdir(parents=True)
    fake_py.write_bytes(b"MZ")
    prof_dir = fake_vs / "voices" / "empire-nam"
    prof_dir.mkdir(parents=True)
    (prof_dir / "prompt_48k.wav").touch()
    (prof_dir / "profile.json").write_text(json.dumps({"voice_id": "empire-nam", "display_name": "Empire Nam"}), encoding="utf-8")

    chk = check_local_voice_readiness(
        engine="voxcpm2",
        voice_id="empire-nam",
        vs_root=fake_vs,
        vs_python=fake_py,
        voxcpm_model_dirs=[fake_vs / "models" / "VoxCPM2"],
        file_url=inventory.file_url,
    )
    assert chk["ready"] is False
    assert chk["reason_code"] == "missing_model"
    assert "audio thu sẵn" in chk["fallback_hint"]

    # 2. Overrun audio + style_sample exclusion + handoff parser verification via HTTP Server
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(
        projects_root=proj_root, work_root=work_root, vs_root=fake_vs, vs_python=fake_py,
        file_url=inventory.file_url, vtt_url=inventory.vtt_url,
    )
    jobs = JobManager()
    httpd = create_server(host="127.0.0.1", port=0, job_manager=jobs, preprod_manager=mgr)
    hcls = httpd.RequestHandlerClass

    try:
        st, voice = _http_call(hcls, "GET", "/api/preprod/voice-check")
        assert st == 200
        assert voice["sample_audio_url"] == "/files/repo/FakeVoiceStudio/voices/empire-nam/prompt_48k.wav"
        good_img = _make_diagram_png(tmp_path / "good.png", "Hình chuẩn")
        style_ref_vid = tmp_path / "ref_style.png"
        _make_diagram_png(style_ref_vid, "Mẫu phong cách ngoài")
        long_wav = _make_wav(tmp_path / "long_speech.wav", duration_sec=5.2)

        st, created = _http_call(hcls, "POST", "/api/preprod/create", {
            "title": "Kiểm Định Bàn Giao Vidgen",
            "slug": "handoff-check",
            "brand_mode": "bespoke",
            "voice_config": {"voice_id": "empire-nam"},
            "references": [
                {
                    "id": "ref-style-1",
                    "role": "style_sample",
                    "title": "Mẫu dựng bên ngoài",
                    "local_path": str(style_ref_vid),
                    "data_completeness": "caption_only",
                    "observation": "Học nhịp mở đầu",
                    "allowed_in_production": True,  # Backend MUST force False for style_sample!
                }
            ],
            "scenes": [
                {
                    "id": "hook",
                    "kind": "hook",
                    "title": "Cảnh có lời đọc dài hơn dự kiến",
                    "narration": "Câu đọc thực tế dài năm phẩy hai giây dù ước tính ban đầu chỉ hai giây.",
                    "expected_duration_sec": 2.0,
                    "visual_source": {"mode": "local_asset", "path": str(good_img)},
                    "audio_source": {"mode": "scene_file", "path": str(long_wav)},
                },
                {
                    "id": "sketch-only",
                    "kind": "points",
                    "title": "Cảnh phác thảo",
                    "narration": "Cảnh này dùng phác thảo tạm.",
                    "expected_duration_sec": 2.5,
                    "visual_source": {"mode": "sketch_auto"},
                },
                {
                    "id": "ai-shot",
                    "kind": "outro",
                    "title": "Cảnh chờ AI video",
                    "narration": "Cảnh cuối chờ duyệt chi phí AI video.",
                    "expected_duration_sec": 2.5,
                    "visual_source": {"mode": "ai_video_pending", "ai_prompt": "aerial night city timelapse"},
                },
            ],
        })
        assert st == 200 and created["ok"] is True
        assert created["session"]["diagnostics"]["voice_readiness"]["sample_audio_url"] == voice["sample_audio_url"]

        # Render synchronously via HTTP endpoint
        st, r_resp = _http_call(hcls, "POST", "/api/preprod/render", {"slug": "handoff-check", "sync": True})
        assert st == 200 and r_resp["revision_id"] == "v1"
        rev_v1 = r_resp["session"]["revisions"][0]
        assert rev_v1["mp4_url"] == "/files/repo/" + rev_v1["mp4_rel"]
        assert rev_v1["vtt_url"] == "/api/vtt?src=repo%3A" + rev_v1["srt_rel"]
        # Audio was 5.2s > 2.0s expected -> scene duration auto-expanded (> 5.4s) & overrun warning recorded!
        assert rev_v1["scenes"][0]["duration_sec"] >= 5.4
        assert len(rev_v1["overrun_warnings"]) == 1

        # Approving BEFORE viewing must be rejected!
        st_unviewed, _ = _http_call(hcls, "POST", "/api/preprod/approve", {"slug": "handoff-check", "revision_id": "v1"})
        assert st_unviewed == 400

        # Mark viewed, pin a note, approve, and export handoff
        _http_call(hcls, "POST", "/api/preprod/view", {"slug": "handoff-check", "revision_id": "v1"})
        _http_call(hcls, "POST", "/api/preprod/notes", {
            "slug": "handoff-check",
            "op": "add",
            "revision_id": "v1",
            "global_time_sec": 6.2,
            "text": "Bổ sung biểu đồ cho cảnh phác thảo khi lên bản dựng chính",
        })
        st_app, _ = _http_call(hcls, "POST", "/api/preprod/approve", {"slug": "handoff-check", "revision_id": "v1"})
        assert st_app == 200

        st_ho, bundle = _http_call(hcls, "POST", "/api/preprod/handoff", {"slug": "handoff-check", "apply_to_source": False})
        assert st_ho == 200 and bundle["ok"] is True

        handoff_pjson = work_root.parent / bundle["files"]["project_json_rel"]
        parsed = load_project(handoff_pjson)
        assert [s.id for s in parsed.scenes] == ["hook", "sketch-only", "ai-shot"]
        assert parsed.scenes[0].image is not None and parsed.scenes[0].image.get("path") == "media/good.png"
        # Sketch placeholder did NOT inject a fake image path
        assert parsed.scenes[1].image is None
        # AI video prompt is preserved so `vidgen plan` flags it
        assert parsed.scenes[2].image is not None and parsed.scenes[2].image.get("video_prompt") == "aerial night city timelapse"
        assert "sketch-only" in bundle["storyboard_markdown"]
        assert "Bổ sung biểu đồ" in bundle["open_notes_markdown"]

        # 3. Wipe `work/` directory -> notes & metadata survive, `needs_rerender` becomes True!
        shutil.rmtree(work_root)
        st_after_wipe, wiped = _http_call(hcls, "GET", "/api/preprod/session?slug=handoff-check")
        assert st_after_wipe == 200
        assert len(wiped["session"]["notes_enriched"]) == 1
        assert wiped["session"]["revisions"][0]["needs_rerender"] is True
    finally:
        httpd.server_close()
