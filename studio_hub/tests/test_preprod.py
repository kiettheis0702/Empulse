"""Comprehensive regression & acceptance tests for Preproduction & Animatic Review (`studio_hub.preprod`)."""
from __future__ import annotations

import hashlib
import io
import json
import math
import shutil
import socket
import struct
import urllib.request
import wave
from pathlib import Path

import pytest
from PIL import Image, ImageDraw

from studio_hub.animatic import AnimaticMediaError, _probe_json
from studio_hub.jobs import JobManager
from studio_hub.preprod import PreprodManager, check_local_voice_readiness
from studio_hub.server import create_server
from vidgen.spec import load_project


def _make_wav(path: Path, duration_sec: float = 2.2, freq: float = 220.0, sr: int = 24000) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    n_samples = int(round(duration_sec * sr))
    buf = bytearray()
    for i in range(n_samples):
        val = int(9000 * math.sin(2.0 * math.pi * freq * (i / sr)))
        buf.extend(struct.pack("<h", val))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(buf))
    return path


def _make_diagram_png(path: Path, label: str = "Sơ đồ tam giác") -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.new("RGB", (640, 480), (255, 250, 242))
    draw = ImageDraw.Draw(im)
    draw.rectangle([40, 40, 600, 440], outline=(1, 25, 61), width=4)
    draw.polygon([(120, 390), (120, 140), (500, 390)], outline=(249, 166, 25), width=5)
    draw.text((70, 65), label, fill=(1, 25, 61))
    im.save(path, format="PNG")
    return path


def _sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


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


def test_open_comment_render_keeps_source_project_intact(tmp_path: Path) -> None:
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    pdir = proj_root / "bespoke-sample"
    pdir.mkdir(parents=True)

    orig_spec = {
        "title": "Bản Gốc Bespoke Không Được Đụng Tới",
        "slug": "bespoke-sample",
        "template": "bespoke",
        "aspect": "9:16",
        "fps": 30,
        "scenes": [
            {"id": "hook", "kind": "hook", "narration": "Câu mở đầu gốc của dự án."},
            {"id": "body", "kind": "explain", "narration": "Phần giải thích cơ chế gốc."},
        ],
    }
    pjson = pdir / "project.json"
    film_js = pdir / "film.js"
    pjson.write_text(json.dumps(orig_spec, ensure_ascii=False, indent=2), encoding="utf-8")
    film_js.write_text("/* original film.js */\n", encoding="utf-8")

    orig_pjson_hash = _sha256_file(pjson)
    orig_film_hash = _sha256_file(film_js)

    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    # 1. Passive open touches ZERO files in `pdir`
    sess = mgr.get_session("bespoke-sample")
    assert sess["brand_mode"] == "bespoke"
    assert not (pdir / "preprod.json").exists()
    assert _sha256_file(pjson) == orig_pjson_hash

    # 2. Edit narration in preprod, render animatic v1, pin comment, approve, and export handoff WITHOUT apply_to_source
    scenes = sess["scenes"]
    scenes[0]["narration"] = "Câu mở đầu đã thử nghiệm lại trong bàn tiền kỳ."
    mgr.save_draft("bespoke-sample", {"scenes": scenes})
    mgr.render_animatic_sync("bespoke-sample", log=lambda _: None)
    mgr.mark_revision_viewed("bespoke-sample", "v1")
    mgr.add_note("bespoke-sample", revision_id="v1", global_time_sec=1.2, text="Tăng độ sáng vật thể mở màn")
    mgr.approve_revision("bespoke-sample", "v1")
    handoff = mgr.export_handoff_package("bespoke-sample", apply_to_source=False)

    # Source `project.json` and `film.js` MUST remain 100% byte-identical!
    assert _sha256_file(pjson) == orig_pjson_hash
    assert _sha256_file(film_js) == orig_film_hash
    assert handoff["applied_to_source"] is False
    assert handoff["diff"]["has_changes"] is True
    assert any("hook" in line for line in handoff["diff"]["summary"])

    # 3. Explicit apply_to_source updates `project.json` while keeping `film.js` intact
    applied = mgr.export_handoff_package("bespoke-sample", apply_to_source=True)
    assert applied["applied_to_source"] is True
    assert _sha256_file(film_js) == orig_film_hash
    updated_proj = load_project(pjson)
    assert updated_proj.scenes[0].narration == "Câu mở đầu đã thử nghiệm lại trong bàn tiền kỳ."


def test_review_invalidation_and_reorder_junction_tracking(tmp_path: Path) -> None:
    mgr = PreprodManager(projects_root=tmp_path / "projects", work_root=tmp_path / "work")
    sess = mgr.create_session({"preset_id": "empire-cot-den-bong"})
    slug = sess["slug"]

    # Render v1, view and approve all 4 scenes
    mgr.render_animatic_sync(slug, log=lambda _: None)
    mgr.mark_revision_viewed(slug, "v1")
    sess = mgr.approve_revision(slug, "v1")
    assert sess["approved_revision_id"] == "v1"
    assert all(s["review_status"] == "approved" for s in sess["scenes"])

    # Edit ONLY scene `measure` -> `measure` must revert to `pending`, `approved_revision_id` clears, others stay `approved`!
    scenes = sess["scenes"]
    for s in scenes:
        if s["id"] == "measure":
            s["narration"] += " Kiểm tra đo hai lần cho chắc chắn."
    sess2 = mgr.save_draft(slug, {"scenes": scenes})
    st_by_id = {s["id"]: s["review_status"] for s in sess2["scenes"]}
    assert st_by_id["measure"] == "pending"
    assert st_by_id["hook"] == "approved"
    assert st_by_id["compare-shadows"] == "approved"
    assert st_by_id["answer"] == "approved"
    assert sess2["approved_revision_id"] is None
    assert sess2["metrics"]["post_review_edit_cycles"] == 1

    # Re-approve `measure`, then swap `measure` and `compare-shadows` WITHOUT editing their content
    mgr.set_scene_review_status(slug, "measure", "approved")
    cur_scenes = mgr.get_session(slug)["scenes"]
    reordered = [cur_scenes[0], cur_scenes[2], cur_scenes[1], cur_scenes[3]]
    sess3 = mgr.save_draft(slug, {"scenes": reordered})
    # Internal content didn't change -> statuses stay `approved`, while altered cut boundaries get flagged!
    assert [s["id"] for s in sess3["scenes"]] == ["hook", "compare-shadows", "measure", "answer"]
    assert all(s["review_status"] == "approved" for s in sess3["scenes"])
    junc_by_id = {s["id"]: s["transition_check_needed"] for s in sess3["scenes"]}
    assert junc_by_id["hook"] is False
    assert junc_by_id["compare-shadows"] is True
    assert junc_by_id["measure"] is True
    assert junc_by_id["answer"] is True


def test_preview_blocks_outbound_network_with_fake_api_keys(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    # Inject fake paid API keys across all providers
    for key_name in ("OPENAI_API_KEY", "GEMINI_API_KEY", "FPT_API_KEY", "PEXELS_API_KEY", "HF_KEY", "FAL_KEY"):
        monkeypatch.setenv(key_name, f"fake-secret-{key_name.lower()}")

    # Hard block Python socket & urllib outbound connections
    def _forbid_network(*args, **kwargs):  # noqa: ANN002, ANN003
        raise AssertionError(f"Forbidden outbound network call during offline animatic preview: {args}")

    monkeypatch.setattr(socket, "create_connection", _forbid_network)
    monkeypatch.setattr(urllib.request, "urlopen", _forbid_network)

    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    diag_img = _make_diagram_png(tmp_path / "local-assets" / "shadow.png")
    wav_hook = _make_wav(tmp_path / "local-assets" / "hook.wav", duration_sec=2.4)

    sess = mgr.create_session({
        "title": "Kiểm Tra Offline Tuyệt Đối",
        "slug": "offline-guard-test",
        "brand_mode": "bespoke",
        "scenes": [
            {
                "id": "hook",
                "kind": "hook",
                "title": "Cảnh có hình & âm thanh local",
                "narration": "Đoạn mở đầu có sẵn file thu tại máy.",
                "expected_duration_sec": 3.0,
                "visual_source": {"mode": "local_asset", "path": str(diag_img)},
                "audio_source": {"mode": "scene_file", "path": str(wav_hook)},
            },
            {
                "id": "ai-wait",
                "kind": "explain",
                "title": "Cảnh chờ sinh AI video",
                "narration": "Cảnh này có prompt AI nhưng bước nháp tuyệt đối không được gọi API ngoài.",
                "expected_duration_sec": 3.5,
                "visual_source": {"mode": "ai_video_pending", "ai_prompt": "cinematic sunlit streetlamp shadow"},
            },
        ],
    })
    out_sess = mgr.render_animatic_sync(sess["slug"], log=lambda _: None)
    rev = out_sess["revisions"][0]
    assert rev["status"] == "ready"
    assert rev["missing_audio_scenes"] == ["ai-wait"]
    assert rev["placeholder_visual_scenes"] == ["ai-wait"]

    mp4_path = work_root.parent / rev["mp4_rel"]
    assert mp4_path.is_file()
    probe = _probe_json(mp4_path)
    stream_types = {s.get("codec_type") for s in (probe.get("streams") or [])}
    assert {"video", "audio"}.issubset(stream_types)


def test_pilot_notes_timecode_shift_and_reload_persistence(tmp_path: Path) -> None:
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    sess = mgr.create_session({"preset_id": "empire-cot-den-bong"})
    slug = sess["slug"]
    assert sess["brand_mode"] == "empire"

    # Attach 2 local diagrams + per-scene WAVs
    pdir = proj_root / slug
    d1 = _make_diagram_png(pdir / "media" / "diagram-measure.png", "Que 1m & Cột đèn")
    d2 = _make_diagram_png(pdir / "media" / "diagram-triangles.png", "Hai tam giác đồng dạng")
    w_hook = _make_wav(pdir / "media" / "voice" / "hook.wav", duration_sec=2.0)
    w_meas = _make_wav(pdir / "media" / "voice" / "measure.wav", duration_sec=2.6)
    w_comp = _make_wav(pdir / "media" / "voice" / "compare-shadows.wav", duration_sec=3.0)
    w_ans = _make_wav(pdir / "media" / "voice" / "answer.wav", duration_sec=2.4)

    scenes = sess["scenes"]
    scenes[0]["expected_duration_sec"] = 3.0
    scenes[0]["audio_source"] = {"mode": "scene_file", "path": str(w_hook)}
    scenes[1]["expected_duration_sec"] = 3.5
    scenes[1]["visual_source"] = {"mode": "local_asset", "path": str(d1)}
    scenes[1]["audio_source"] = {"mode": "scene_file", "path": str(w_meas)}
    scenes[2]["expected_duration_sec"] = 4.0
    scenes[2]["visual_source"] = {"mode": "local_asset", "path": str(d2)}
    scenes[2]["audio_source"] = {"mode": "scene_file", "path": str(w_comp)}
    scenes[3]["expected_duration_sec"] = 3.2
    scenes[3]["audio_source"] = {"mode": "scene_file", "path": str(w_ans)}
    mgr.save_draft(slug, {"scenes": scenes})

    # Render v1 and pin note on `compare-shadows` (+1.2s into scene)
    s_v1 = mgr.render_animatic_sync(slug, log=lambda _: None)
    rev1 = s_v1["revisions"][0]
    comp_v1 = next(x for x in rev1["scenes"] if x["scene_id"] == "compare-shadows")
    pin_t_v1 = round(comp_v1["start_sec"] + 1.2, 2)

    mgr.add_note(
        slug,
        revision_id="v1",
        global_time_sec=pin_t_v1,
        text="Đổi màu nét để thấy cặp góc tương ứng rõ hơn và giữ nguyên lời đọc.",
        mark_scene_needs_work=True,
    )

    # Reload via a brand-new PreprodManager instance (simulating Hub restart/reload)
    mgr_reloaded = PreprodManager(projects_root=proj_root, work_root=work_root)
    reloaded_sess = mgr_reloaded.get_session(slug)
    assert len(reloaded_sess["notes_enriched"]) == 1
    n0 = reloaded_sess["notes_enriched"][0]
    assert n0["revision_id"] == "v1"
    assert n0["scene_id"] == "compare-shadows"
    assert n0["scene_offset_sec"] == pytest.approx(1.2, abs=0.05)
    assert n0["global_time_sec"] == pytest.approx(pin_t_v1, abs=0.05)

    # Extend `measure` by +3.0s (from 3.5s -> 6.5s) and render v2
    sc_v2 = reloaded_sess["scenes"]
    sc_v2[1]["expected_duration_sec"] = 6.5
    mgr_reloaded.save_draft(slug, {"scenes": sc_v2})
    s_v2 = mgr_reloaded.render_animatic_sync(slug, log=lambda _: None)
    assert s_v2["active_revision_id"] == "v2"

    rev2 = next(r for r in s_v2["revisions"] if r["revision_id"] == "v2")
    comp_v2 = next(x for x in rev2["scenes"] if x["scene_id"] == "compare-shadows")
    assert comp_v2["start_sec"] == pytest.approx(comp_v1["start_sec"] + 3.0, abs=0.15)

    # Original v1 note STILL holds its v1 timecode AND projects +3.0s forward onto v2!
    note_on_v2 = s_v2["notes_enriched"][0]
    assert note_on_v2["revision_id"] == "v1"
    assert note_on_v2["global_time_sec"] == pytest.approx(pin_t_v1, abs=0.05)
    assert note_on_v2["origin_artifact_exists"] is True
    assert note_on_v2["projected_global_sec"] == pytest.approx(comp_v2["start_sec"] + 1.2, abs=0.05)


def test_late_old_job_completion_and_failed_render_resilience(tmp_path: Path) -> None:
    mgr = PreprodManager(projects_root=tmp_path / "projects", work_root=tmp_path / "work")
    sess = mgr.create_session({
        "title": "Kiểm Tra Bất Đồng Bộ 2 Bản Nháp",
        "slug": "race-condition-demo",
        "scenes": [
            {"id": "hook", "kind": "hook", "narration": "Bản nháp số 1 ngắn.", "expected_duration_sec": 2.5},
        ],
    })
    slug = sess["slug"]

    # Allocate v1 on State 1 (2.5s)
    rev1_id, _ = mgr.allocate_revision(slug)
    assert rev1_id == "v1"

    # Immediately edit draft to State 2 (6.0s) and allocate v2 BEFORE v1 executes!
    sc_state2 = mgr.get_session(slug)["scenes"]
    sc_state2[0]["narration"] = "Bản nháp số 2 dài hơn gấp đôi."
    sc_state2[0]["expected_duration_sec"] = 6.0
    mgr.save_draft(slug, {"scenes": sc_state2})
    rev2_id, _ = mgr.allocate_revision(slug)
    assert rev2_id == "v2"

    # Edit working draft AGAIN to State 3 ("Đang gõ dở câu số 3") while renders are running
    sc_state3 = mgr.get_session(slug)["scenes"]
    sc_state3[0]["narration"] = "Đang gõ dở câu số 3 trên giao diện."
    mgr.save_draft(slug, {"scenes": sc_state3})

    # Finish v2 FIRST, then finish v1 LATE!
    mgr.execute_allocated_revision(slug, "v2", log=lambda _: None)
    final_sess = mgr.execute_allocated_revision(slug, "v1", log=lambda _: None)

    revs_by_id = {r["revision_id"]: r for r in final_sess["revisions"]}
    assert revs_by_id["v1"]["status"] == "ready"
    assert revs_by_id["v2"]["status"] == "ready"
    assert revs_by_id["v1"]["total_duration_sec"] == pytest.approx(2.5, abs=0.15)
    assert revs_by_id["v2"]["total_duration_sec"] == pytest.approx(6.0, abs=0.15)
    # Latest active revision MUST remain v2, and working draft MUST remain State 3!
    assert final_sess["active_revision_id"] == "v2"
    assert final_sess["scenes"][0]["narration"] == "Đang gõ dở câu số 3 trên giao diện."

    # Now attach a CORRUPTED image file and trigger v3 -> v3 fails cleanly, v2 remains active & playable!
    corrupt_img = tmp_path / "broken.png"
    corrupt_img.write_bytes(b"NOT_A_VALID_PNG_FILE_BYTES_12345")
    sc_bad = final_sess["scenes"]
    sc_bad[0]["visual_source"] = {"mode": "local_asset", "path": str(corrupt_img)}
    bad_sess = mgr.save_draft(slug, {"scenes": sc_bad})
    assert len(bad_sess["diagnostics"]["corrupted_media"]) == 1

    with pytest.raises(AnimaticMediaError):
        mgr.render_animatic_sync(slug, log=lambda _: None)

    after_fail = mgr.get_session(slug)
    revs_after = {r["revision_id"]: r for r in after_fail["revisions"]}
    assert revs_after["v3"]["status"] == "failed"
    assert "broken.png" in (revs_after["v3"]["error"] or "")
    assert after_fail["active_revision_id"] == "v2"
    assert revs_after["v2"]["artifact_exists"] is True


def test_missing_model_cleaned_work_and_handoff_validation(tmp_path: Path) -> None:
    # 1. Missing model diagnostic check
    fake_vs = tmp_path / "FakeVoiceStudio"
    fake_py = fake_vs / ".venv" / "Scripts" / "python.exe"
    fake_py.parent.mkdir(parents=True)
    fake_py.write_bytes(b"MZ")
    prof_dir = fake_vs / "voices" / "empire-nam"
    prof_dir.mkdir(parents=True)
    (prof_dir / "profile.json").write_text(json.dumps({"voice_id": "empire-nam", "display_name": "Empire Nam"}), encoding="utf-8")

    chk = check_local_voice_readiness(
        engine="voxcpm2",
        voice_id="empire-nam",
        vs_root=fake_vs,
        vs_python=fake_py,
        voxcpm_model_dirs=[fake_vs / "models" / "VoxCPM2"],
    )
    assert chk["ready"] is False
    assert chk["reason_code"] == "missing_model"
    assert "audio thu sẵn" in chk["fallback_hint"]

    # 2. Overrun audio + style_sample exclusion + handoff parser verification via HTTP Server
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root, vs_root=fake_vs, vs_python=fake_py)
    jobs = JobManager()
    httpd = create_server(host="127.0.0.1", port=0, job_manager=jobs, preprod_manager=mgr)
    hcls = httpd.RequestHandlerClass

    try:
        good_img = _make_diagram_png(tmp_path / "good.png", "Hình chuẩn")
        style_ref_vid = tmp_path / "ref_style.png"
        _make_diagram_png(style_ref_vid, "Mẫu phong cách ngoài")
        long_wav = _make_wav(tmp_path / "long_speech.wav", duration_sec=5.2)

        st, created = _http_call(hcls, "POST", "/api/preprod/create", {
            "title": "Kiểm Định Bàn Giao Vidgen",
            "slug": "handoff-check",
            "brand_mode": "bespoke",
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

        # Render synchronously via HTTP endpoint
        st, r_resp = _http_call(hcls, "POST", "/api/preprod/render", {"slug": "handoff-check", "sync": True})
        assert st == 200 and r_resp["revision_id"] == "v1"
        rev_v1 = r_resp["session"]["revisions"][0]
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


def test_full_track_markers_and_offline_html_renderer_handoff(tmp_path: Path) -> None:
    from vidgen import assets as vg_assets, compose as vg_compose
    from vidgen.timing import fallback_words, scene_timeline, total_duration

    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    full_wav = _make_wav(tmp_path / "full_narration.wav", duration_sec=8.0)
    local_img = _make_diagram_png(tmp_path / "local_diagram.png", "Sơ đồ Local")

    sess = mgr.create_session({
        "title": "Thử Full Track Kèm Mốc Cảnh & Compose HTML",
        "slug": "full-track-handoff",
        "brand_mode": "bespoke",
        "voice_config": {
            "mode": "uploaded_full_track",
            "full_track_path": str(full_wav),
            "full_track_markers": [
                {"scene_id": "hook", "start_sec": 0.0, "end_sec": 3.4},
                {"scene_id": "explain", "start_sec": 3.4, "end_sec": 8.0},
            ],
        },
        "scenes": [
            {
                "id": "hook",
                "kind": "hook",
                "title": "Mở màn từ track chung",
                "narration": "Đoạn đầu cắt từ không tới ba phẩy bốn giây.",
                "expected_duration_sec": 3.4,
                "visual_source": {"mode": "local_asset", "path": str(local_img)},
            },
            {
                "id": "explain",
                "kind": "explain",
                "title": "Đoạn sau từ track chung",
                "narration": "Đoạn thứ hai cắt từ ba phẩy bốn tới tám giây.",
                "expected_duration_sec": 4.6,
                "visual_source": {"mode": "sketch_auto"},
            },
        ],
    })
    slug = sess["slug"]
    rendered = mgr.render_animatic_sync(slug, log=lambda _: None)
    rev = rendered["revisions"][0]
    assert rev["status"] == "ready"
    assert len(rev["full_track_markers"]) == 2
    assert rev["missing_audio_scenes"] == []

    mgr.mark_revision_viewed(slug, "v1")
    mgr.approve_revision(slug, "v1")
    ho = mgr.export_handoff_package(slug, apply_to_source=True)
    assert ho["applied_to_source"] is True

    # Feed handed-off `project.json` directly into `vidgen`'s current HTML scene composer offline
    proj = load_project(proj_root / slug / "project.json")
    tl = scene_timeline([
        (s.id, fallback_words(s.narration, 3.0), 3.0)
        for s in proj.scenes
    ])
    tot = total_duration(tl)
    media, gallery = vg_assets.resolve_media(proj, work_root / slug)
    assert media["hook"] is not None and media["hook"].path.is_file()
    for sc, st_t in zip(proj.scenes, tl):
        out_html = vg_compose.compose_scene(
            proj, sc, st_t, media.get(sc.id), tot, work_root / slug / "scenes" / f"{sc.id}.html",
            gallery=gallery.get(sc.id), timeline=tl, all_media=media, all_gallery=gallery,
        )
        assert out_html.is_file()
        assert sc.narration[:20] in out_html.read_text(encoding="utf-8")


def test_pilot_template_preserves_extra_data_and_strips_transient_urls(tmp_path: Path) -> None:
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    sess = mgr.create_session({"preset_id": "empire-cot-den-bong"})
    slug = sess["slug"]
    pdir = proj_root / slug
    img = _make_diagram_png(pdir / "media" / "diagram-measure.png", "Measure")

    scenes = sess["scenes"]
    assert scenes[0]["extra_data"].get("cover") == "ĐO CỘT ĐÈN\nBẰNG CÁI BÓNG?"
    assert scenes[1]["extra_data"].get("pill") == "Bóng que 0,5 m · Bóng cột 3 m"
    assert scenes[3]["extra_data"].get("takeaway") == "Tỉ lệ chiều cao = Tỉ lệ bóng = 6 m"

    scenes[1]["visual_source"] = {"mode": "local_asset", "path": "media/diagram-measure.png"}
    enriched = mgr.save_draft(slug, {"scenes": scenes})
    assert enriched["scenes"][1]["visual_source"].get("preview_url") is not None

    # Round-trip enriched client scenes back into save_draft -> transient URLs must NOT pollute preprod.json
    mgr.save_draft(slug, {"scenes": enriched["scenes"]})
    raw_on_disk = (pdir / "preprod.json").read_text(encoding="utf-8")
    assert "preview_url" not in raw_on_disk
    assert "review_label_vi" not in raw_on_disk

    mgr.render_animatic_sync(slug, log=lambda _: None)
    mgr.mark_revision_viewed(slug, "v1")
    mgr.approve_revision(slug, "v1")
    ho = mgr.export_handoff_package(slug, apply_to_source=False)
    ho_spec = json.loads((work_root.parent / ho["files"]["project_json_rel"]).read_text(encoding="utf-8"))
    assert ho_spec["scenes"][0].get("cover") == "ĐO CỘT ĐÈN\nBẰNG CÁI BÓNG?"
    assert ho_spec["scenes"][1].get("pill") == "Bóng que 0,5 m · Bóng cột 3 m"
    assert ho_spec["scenes"][3].get("takeaway") == "Tỉ lệ chiều cao = Tỉ lệ bóng = 6 m"
    assert img.is_file()


def test_shared_asset_and_full_track_marker_updates_invalidate_only_affected_scenes(tmp_path: Path) -> None:
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    img_v1 = _make_diagram_png(tmp_path / "prop_v1.png", "Prop v1")
    img_v2 = _make_diagram_png(tmp_path / "prop_v2.png", "Prop v2")
    img_local = _make_diagram_png(tmp_path / "local.png", "Local")
    full_wav = _make_wav(tmp_path / "full.wav", duration_sec=9.0)

    sess = mgr.create_session({
        "title": "Kiểm Tra Invalidation Tài Sản Chung & Mốc Track",
        "slug": "shared-invalidation",
        "shared_assets": [
            {"id": "prop-a", "name": "Đạo cụ A", "path": str(img_v1), "continuity_note": "Màu cam"},
        ],
        "scenes": [
            {"id": "s1", "kind": "hook", "narration": "Cảnh dùng đạo cụ chung.", "expected_duration_sec": 3.0,
             "visual_source": {"mode": "shared_asset", "shared_asset_id": "prop-a"}},
            {"id": "s2", "kind": "explain", "narration": "Cảnh dùng ảnh riêng.", "expected_duration_sec": 3.0,
             "visual_source": {"mode": "local_asset", "path": str(img_local)}},
            {"id": "s3", "kind": "outro", "narration": "Cảnh phác thảo.", "expected_duration_sec": 3.0,
             "visual_source": {"mode": "sketch_auto"}},
        ],
    })
    slug = sess["slug"]
    mgr.render_animatic_sync(slug, log=lambda _: None)
    mgr.mark_revision_viewed(slug, "v1")
    mgr.approve_revision(slug, "v1")

    # Update ONLY shared_assets (without sending scenes in patch) -> ONLY s1 should reset to pending!
    after_shared = mgr.save_draft(slug, {
        "shared_assets": [
            {"id": "prop-a", "name": "Đạo cụ A", "path": str(img_v2), "continuity_note": "Màu cam mới"},
        ],
    })
    st_map = {s["id"]: s["review_status"] for s in after_shared["scenes"]}
    assert st_map == {"s1": "pending", "s2": "approved", "s3": "approved"}
    assert after_shared["approved_revision_id"] is None

    # Switch to uploaded_full_track with explicit markers, render v2 & approve all
    mgr.save_draft(slug, {
        "voice_config": {
            "mode": "uploaded_full_track",
            "full_track_path": str(full_wav),
            "full_track_markers": [
                {"scene_id": "s1", "start_sec": 0.0, "end_sec": 3.0},
                {"scene_id": "s2", "start_sec": 3.0, "end_sec": 6.0},
                {"scene_id": "s3", "start_sec": 6.0, "end_sec": 9.0},
            ],
        },
    })
    mgr.render_animatic_sync(slug, log=lambda _: None)
    mgr.mark_revision_viewed(slug, "v2")
    mgr.approve_revision(slug, "v2")

    # Adjust ONLY s2's end_sec marker -> s1 keeps approved, s2 & s3 (if shifted) invalidate appropriately
    after_marker = mgr.save_draft(slug, {
        "voice_config": {
            "mode": "uploaded_full_track",
            "full_track_path": str(full_wav),
            "full_track_markers": [
                {"scene_id": "s1", "start_sec": 0.0, "end_sec": 3.0},
                {"scene_id": "s2", "start_sec": 3.0, "end_sec": 6.5},
                {"scene_id": "s3", "start_sec": 6.0, "end_sec": 9.0},
            ],
        },
    })
    st_map2 = {s["id"]: s["review_status"] for s in after_marker["scenes"]}
    assert st_map2 == {"s1": "approved", "s2": "pending", "s3": "approved"}


def test_path_traversal_and_style_sample_variants_blocked_on_handoff(tmp_path: Path) -> None:
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    # Create a file OUTSIDE `tmp_path` to attempt relative `..` escape
    outside_secret = tmp_path.parent / "outside_secret_do_not_copy.png"
    _make_diagram_png(outside_secret, "Secret Outside Workspace")

    style_img = _make_diagram_png(tmp_path / "style_only.png", "Style Reference Only")
    sess = mgr.create_session({
        "title": "Chặn Rò Rỉ Mẫu Phong Cách & Traversal",
        "slug": "sec-guard",
        "references": [
            {
                "id": "ref-1",
                "role": "style_sample",
                "title": "Mẫu ngoài",
                # Use a `./` variant in reference while scene tries direct path to same file!
                "local_path": str(tmp_path / "." / "style_only.png"),
                "data_completeness": "caption_only",
            },
        ],
        "scenes": [
            {
                "id": "s1",
                "kind": "hook",
                "narration": "Thử gắn nhầm file style_sample vào cảnh sản xuất.",
                "expected_duration_sec": 2.5,
                "style_ref_ids": ["ref-1"],
                "visual_source": {"mode": "local_asset", "path": str(style_img)},
            },
            {
                "id": "s2",
                "kind": "outro",
                "narration": "Cảnh bình thường.",
                "expected_duration_sec": 2.5,
                "visual_source": {"mode": "sketch_auto"},
            },
        ],
    })
    slug = sess["slug"]
    # Verify relative `..` traversal resolves to None
    assert mgr._resolve_workspace_file("../../../outside_secret_do_not_copy.png", slug) is None

    mgr.render_animatic_sync(slug, log=lambda _: None)
    mgr.mark_revision_viewed(slug, "v1")
    mgr.approve_revision(slug, "v1")
    ho = mgr.export_handoff_package(slug, apply_to_source=False)
    parsed = load_project(work_root.parent / ho["files"]["project_json_rel"])
    # `style_only.png` MUST be blocked even when path string differed by `./`!
    assert parsed.scenes[0].image is None
    assert "mẫu:ref-1" in ho["storyboard_markdown"]


def test_note_projection_when_scene_shortened_clamped_or_deleted(tmp_path: Path) -> None:
    mgr = PreprodManager(projects_root=tmp_path / "projects", work_root=tmp_path / "work")
    sess = mgr.create_session({
        "title": "Kiểm Tra Thu Ngắn & Xóa Cảnh Giữa v1 Và v2",
        "slug": "note-clamp-delete",
        "scenes": [
            {"id": "s1", "kind": "hook", "narration": "Cảnh một giữ nguyên.", "expected_duration_sec": 3.0},
            {"id": "s2", "kind": "explain", "narration": "Cảnh hai ban đầu dài sáu giây.", "expected_duration_sec": 6.0},
            {"id": "s3", "kind": "outro", "narration": "Cảnh ba sẽ bị lược bỏ ở v2.", "expected_duration_sec": 4.0},
        ],
    })
    slug = sess["slug"]
    s_v1 = mgr.render_animatic_sync(slug, log=lambda _: None)
    rev1_sc = {x["scene_id"]: x for x in s_v1["revisions"][0]["scenes"]}

    # Note A at +5.2s inside s2 (6.0s), Note B at +1.5s inside s3
    mgr.add_note(slug, revision_id="v1", scene_id="s2", scene_offset_sec=5.2, text="Chú thích cuối cảnh s2")
    mgr.add_note(slug, revision_id="v1", scene_id="s3", scene_offset_sec=1.5, text="Chú thích trong cảnh s3")

    # Now shorten s2 to 2.5s and remove s3 completely in v2!
    sc_v2 = [s for s in mgr.get_session(slug)["scenes"] if s["id"] != "s3"]
    sc_v2[1]["expected_duration_sec"] = 2.5
    mgr.save_draft(slug, {"scenes": sc_v2})
    s_v2 = mgr.render_animatic_sync(slug, log=lambda _: None)
    rev2_sc = {x["scene_id"]: x for x in next(r for r in s_v2["revisions"] if r["revision_id"] == "v2")["scenes"]}

    notes_by_sc = {n["scene_id"]: n for n in s_v2["notes_enriched"]}
    n_s2 = notes_by_sc["s2"]
    assert n_s2["projection_state"] == "clamped"
    assert n_s2["projected_global_sec"] == pytest.approx(rev2_sc["s2"]["start_sec"] + rev2_sc["s2"]["duration_sec"], abs=0.05)
    assert n_s2["global_time_sec"] == pytest.approx(rev1_sc["s2"]["start_sec"] + 5.2, abs=0.05)
    assert n_s2["origin_artifact_exists"] is True

    n_s3 = notes_by_sc["s3"]
    assert n_s3["projection_state"] == "scene_removed"
    assert n_s3["projected_global_sec"] is None
    assert n_s3["global_time_sec"] == pytest.approx(rev1_sc["s3"]["start_sec"] + 1.5, abs=0.05)
    assert n_s3["origin_artifact_exists"] is True


def test_media_basename_collision_and_scratch_voice_invalidation(tmp_path: Path) -> None:
    proj_root = tmp_path / "projects"
    work_root = tmp_path / "work"
    mgr = PreprodManager(projects_root=proj_root, work_root=work_root)

    img_a = _make_diagram_png(tmp_path / "dir_a" / "chart.png", "Chart A")
    img_b = _make_diagram_png(tmp_path / "dir_b" / "chart.png", "Chart B Different")

    sess = mgr.create_session({
        "title": "Chống Đè Tên File Media Khi Bàn Giao",
        "slug": "collision-guard",
        "scenes": [
            {"id": "s1", "kind": "hook", "narration": "Cảnh một dùng chart A.", "expected_duration_sec": 2.5,
             "visual_source": {"mode": "local_asset", "path": str(img_a)}},
            {"id": "s2", "kind": "outro", "narration": "Cảnh hai dùng chart B trùng tên file.", "expected_duration_sec": 2.5,
             "visual_source": {"mode": "local_asset", "path": str(img_b)}},
        ],
    })
    slug = sess["slug"]
    mgr.render_animatic_sync(slug, log=lambda _: None)
    mgr.mark_revision_viewed(slug, "v1")
    mgr.approve_revision(slug, "v1")

    ho = mgr.export_handoff_package(slug, apply_to_source=False)
    parsed = load_project(work_root.parent / ho["files"]["project_json_rel"])
    p1 = parsed.scenes[0].image["path"]
    p2 = parsed.scenes[1].image["path"]
    assert p1 != p2
    handoff_dir = work_root.parent / ho["handoff_dir_rel"]
    assert _sha256_file(handoff_dir / p1) == _sha256_file(img_a)
    assert _sha256_file(handoff_dir / p2) == _sha256_file(img_b)

    # Now bind new scratch voice WAV for s1 ONLY -> s1 must revert to pending while s2 stays approved
    fake_out = work_root / "preprod" / slug / "scratch-voice" / "empire-nam-voxcpm2"
    _make_wav(fake_out / "scenes" / "s1.wav", duration_sec=2.8)
    after_bind = mgr.bind_scratch_voice_outputs(slug, fake_out, "empire-nam", "voxcpm2")
    st_map = {s["id"]: s["review_status"] for s in after_bind["scenes"]}
    assert st_map == {"s1": "pending", "s2": "approved"}
    assert after_bind["approved_revision_id"] is None


