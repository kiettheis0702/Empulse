"""End-to-end unit & technical boundary tests for Long-Video-to-Shorts (`edit_studio.shorts` & CLI).

Covers every backend acceptance criterion from `docs/CODEX-TASK-long-video-to-shorts.md` using a deterministic
offline technical fixture (no Whisper GPU run required per test execution).
"""
from __future__ import annotations

import json
import os
import socket
import subprocess
import time
from pathlib import Path

import pytest

from edit_studio import cli, renderer, shorts, subtitles_asr
from edit_studio.timeline import WordSpan, ffmpeg_bin, parse_srt_to_captions, probe_media


def _make_lecture_fixture(
    dest_mp4: Path,
    *,
    duration: float = 16.0,
    with_audio: bool = True,
    width: int = 640,
    height: int = 360,
) -> Path:
    """Create a fast synthetic 16:9 lecture video (speaker box left + bright whiteboard box right)."""
    dest_mp4.parent.mkdir(parents=True, exist_ok=True)
    vf = (
        f"drawbox=x=50:y=60:w=160:h=260:color=0xE07A5F@1.0:t=fill,"
        f"drawbox=x=330:y=40:w=270:h=240:color=0xF4F2EC@1.0:t=fill,"
        f"drawbox=x=360:y=150:w=210:h=6:color=0x1D3557@1.0:t=fill"
    )
    cmd = [
        ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", f"color=c=0x1E2430:s={width}x{height}:r=25:d={duration}",
    ]
    if with_audio:
        cmd += ["-f", "lavfi", "-i", f"sine=frequency=330:sample_rate=48000:duration={duration}"]
    cmd += ["-vf", vf, "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p"]
    if with_audio:
        cmd += ["-c:a", "aac", "-b:a", "96k", "-shortest"]
    else:
        cmd += ["-an"]
    cmd.append(str(dest_mp4))
    subprocess.run(cmd, check=True)
    return dest_mp4


# ----------------------------------------------------------------------
# 1. Exact Source -> Clip Caption Mapping & Sub-0.35s Trim Boundary Math
# ----------------------------------------------------------------------
def test_extract_clip_captions_exact_math_straddling_and_sub_035s_trim(tmp_path: Path) -> None:
    words = [
        # Word right near t=0 to test sub-0.35s leading cut
        WordSpan("Alo", 0.05, 0.16),
        WordSpan("Bắt", 0.20, 0.45),
        WordSpan("đầu", 0.46, 0.72),
        WordSpan("ngay.", 0.73, 1.05),
        # Long silence gap (1.05s -> 131.8s), then boundary straddling test around [132.5, 150.0]
        WordSpan("Câu", 131.80, 132.10),          # strictly before 132.5 -> must NOT appear
        WordSpan("trước", 132.12, 132.46),        # ends before 132.5 -> must NOT appear
        WordSpan("Sai", 132.50, 132.85),          # exact start -> 0.000s
        WordSpan("lầm", 132.86, 133.20),
        WordSpan("kinh", 133.22, 133.55),
        WordSpan("điển.", 133.56, 134.00),
        # Exact reference point from CODEX-TASK spec: source 144.2 - 132.5 = 11.7s
        WordSpan("Đáp", 144.20, 144.55),
        WordSpan("án", 144.56, 144.85),
        WordSpan("đúng", 144.86, 145.20),
        WordSpan("là", 145.22, 145.50),
        WordSpan("mười.", 149.40, 149.95),
        WordSpan("Sang", 150.02, 150.40),         # starts after 150.0 -> must NOT appear
        WordSpan("phần", 150.42, 150.80),
    ]

    # Case A: Spec math check [132.5, 150.0] (duration = 17.5s)
    cues = shorts.extract_clip_captions(words, 132.5, 150.0, caption_style="empire-clean")
    assert len(cues) >= 2
    flat_txt = " ".join(c.text for c in cues)
    assert "Câu" not in flat_txt and "trước" not in flat_txt
    assert "Sang" not in flat_txt and "phần" not in flat_txt
    assert cues[0].t0 == pytest.approx(0.0, abs=0.005)

    dap_cue = next(c for c in cues if "Đáp" in c.text)
    assert dap_cue.t0 == pytest.approx(11.7, abs=0.005)

    # Verify SRT roundtrip stays strictly monotonic inside [0, 17.5]
    srt_path = tmp_path / "clip_a.srt"
    subtitles_asr.write_srt_from_cues(cues, srt_path)
    parsed = parse_srt_to_captions(srt_path.read_text(encoding="utf-8"))
    assert len(parsed) == len(cues)
    prev_end = 0.0
    for c in parsed:
        assert 0.0 <= c.t0 < c.t1 <= 17.5 + 0.005
        assert c.t0 >= prev_end - 0.002
        prev_end = c.t1

    # Case B: Sub-0.35s leading trim (clip_start = 0.20s, where auto-trim heuristic used to skip remapping!)
    cues_sub = shorts.extract_clip_captions(words, 0.20, 1.20, caption_style="tiktok-pop")
    assert len(cues_sub) == 1
    assert "Alo" not in cues_sub[0].text
    assert cues_sub[0].text == "Bắt đầu ngay."
    assert cues_sub[0].t0 == pytest.approx(0.0, abs=0.005)
    assert cues_sub[0].words[1].t0 == pytest.approx(0.26, abs=0.005)  # 0.46 - 0.20 = 0.26s


# ----------------------------------------------------------------------
# 2. Candidate Discovery: Diversity, Context Pull, Conditions, Board Warn & Honesty
# ----------------------------------------------------------------------
def test_candidate_discovery_context_pull_board_warning_dedup_and_honest_count() -> None:
    def _sent(idx: int, t0: float, t1: float, text: str, pause_before: float = 0.7, pause_after: float = 0.7) -> dict:
        return {
            "index": idx,
            "t0": t0,
            "t1": t1,
            "duration": round(t1 - t0, 2),
            "text": text,
            "pause_before": pause_before,
            "pause_after": pause_after,
            "words": [],
        }

    # First check: lecture with ONLY 2 genuinely good segments + housekeeping filler -> must return <= 2, NOT pad 5!
    sparse_sents = [
        _sent(0, 0.0, 18.0, "Chào mừng các em quay trở lại lớp học hôm nay thầy điểm danh xem mic có ổn không nhé."),
        _sent(1, 20.0, 36.0, "Sai lầm kinh điển khi đọc đồ thị vận tốc là nhiều em tưởng đường đi xuống nghĩa là vật đi lùi."),
        _sent(2, 36.6, 52.0, "Thực ra trên trục tung v vẫn dương nên vật chỉ đang chuyển động chậm dần theo chiều dương."),
        _sent(3, 52.5, 60.0, "Chỉ khi đường đồ thị cắt xuống dưới trục hoành làm vận tốc âm thì vật mới đổi chiều nhé.", pause_before=0.5),
        _sent(4, 65.0, 82.0, "Ví dụ bài toán cho hai xe gặp nhau trên đồ thị tọa độ lúc t bằng 2 giờ tại mốc 60 km."),
        _sent(5, 82.7, 102.0, "Vậy nên kết luận đáp án là vận tốc xe thứ nhất bằng 30 km/h còn xe hai đứng yên."),
        # Exact retake of segment 1 (should be deduplicated!)
        _sent(6, 110.0, 127.0, "Sai lầm kinh điển khi đọc đồ thị vận tốc là nhiều em tưởng đường đi xuống nghĩa là vật đi lùi."),
        _sent(7, 127.6, 148.0, "Thực ra trên trục tung v vẫn dương nên vật chỉ đang chuyển động chậm dần theo chiều dương, nhớ nhé."),
        _sent(8, 155.0, 175.0, "Các em mở vở ghi bài và giải lao ít phút hẹn gặp lại ở buổi học sau nhớ bấm đăng ký kênh."),
    ]
    cands_sparse = shorts.propose_short_candidates(
        sparse_sents, source_duration=180.0, min_duration=30.0, max_duration=60.0, max_candidates=5
    )
    assert len(cands_sparse) == 2
    roles = {c["role_tag"] for c in cands_sparse}
    assert len(roles) == 2
    # Check trailing qualifier (`Chỉ khi...` at sentence #3) was kept inside the misconception clip!
    misc = next(c for c in cands_sparse if "Sai lầm" in c["full_transcript"])
    assert "Chỉ khi đường đồ thị cắt xuống" in misc["full_transcript"]
    assert misc["recommended_framing"] == "keep_board_blur"
    assert any("bảng" in w or "đồ thị" in w or "trục" in w for w in misc["warnings"])

    # Second check: Dangling opener ("Còn cái thứ hai thì sao?") pulls preceding setup sentence (`index 0`)
    dangling_sents = [
        _sent(0, 10.0, 22.0, "Ở phần đọc đồ thị chuyển động thẳng có hai bẫy dấu cực kỳ quan trọng."),
        _sent(1, 22.5, 40.0, "Còn cái thứ hai thì sao? Đó là nhầm độ dốc của đồ thị tọa độ với gia tốc của vật."),
        _sent(2, 40.6, 56.0, "Tóm lại kết luận độ dốc trên đồ thị d theo t chính là vận tốc tức thời chứ không phải gia tốc."),
    ]
    cands_dangling = shorts.propose_short_candidates(
        dangling_sents, source_duration=70.0, min_duration=30.0, max_duration=60.0, max_candidates=3
    )
    assert cands_dangling
    assert cands_dangling[0]["start"] == pytest.approx(10.0, abs=0.01)

    # Third check: Topic prompt re-ranking puts matching topic at rank #1
    ranked = shorts.propose_short_candidates(
        sparse_sents,
        source_duration=180.0,
        topic_query="hai xe gặp nhau 60 km",
        min_duration=30.0,
        max_duration=60.0,
        max_candidates=5,
    )
    assert ranked[0]["start"] == pytest.approx(65.0, abs=0.01)
    assert ranked[0]["query_matched_tokens"]


# ----------------------------------------------------------------------
# 3. Cache Reuse, SRT Fallback, Script Spelling Correction & Offline Guard
# ----------------------------------------------------------------------
def test_transcript_cache_reuse_srt_fallback_script_alignment_and_offline_guard(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    work_root = tmp_path / "work"
    out_root = tmp_path / "output"
    src_mp4 = _make_lecture_fixture(tmp_path / "lecture_demo.mp4", duration=24.0)

    # Prepare `.words.json` sidecar so Whisper is NOT called, and spy on `transcribe_media_words`
    asr_calls = []
    monkeypatch.setattr(
        subtitles_asr,
        "transcribe_media_words",
        lambda *a, **kw: asr_calls.append((a, kw)) or [],
    )
    # Set fake paid API keys AND block all outbound network sockets to prove 100% offline execution!
    for k in ("OPENAI_API_KEY", "GEMINI_API_KEY", "HF_KEY", "FAL_KEY"):
        monkeypatch.setenv(k, "sk-fake-should-never-be-used")
    monkeypatch.setattr(
        socket,
        "create_connection",
        lambda *a, **kw: (_ for _ in ()).throw(RuntimeError("Outbound network access is strictly forbidden!")),
    )

    words_payload = {
        "words": [
            {"text": "Sai", "t0": 1.0, "t1": 1.3},
            {"text": "lầm", "t0": 1.32, "t1": 1.65},
            {"text": "khi", "t0": 1.68, "t1": 1.95},
            {"text": "đọc", "t0": 1.98, "t1": 2.30},
            {"text": "đồ", "t0": 2.32, "t1": 2.55},
            {"text": "thị", "t0": 2.58, "t1": 2.90},
            {"text": "ga-li-lê", "t0": 2.95, "t1": 3.60},
            {"text": "là", "t0": 3.65, "t1": 3.95},
            {"text": "nhìn", "t0": 4.00, "t1": 4.40},
            {"text": "nhầm", "t0": 4.45, "t1": 4.90},
            {"text": "trục.", "t0": 4.95, "t1": 5.60},
            {"text": "Vậy", "t0": 6.40, "t1": 6.80},
            {"text": "nên", "t0": 6.85, "t1": 7.20},
            {"text": "kết", "t0": 7.25, "t1": 7.60},
            {"text": "luận", "t0": 7.65, "t1": 8.10},
            {"text": "đáp", "t0": 8.15, "t1": 8.50},
            {"text": "án", "t0": 8.55, "t1": 8.90},
            {"text": "bằng", "t0": 8.95, "t1": 9.40},
            {"text": "10", "t0": 9.45, "t1": 9.90},
            {"text": "m/s.", "t0": 9.95, "t1": 10.80},
        ]
    }
    words_json = tmp_path / "lecture_demo.words.json"
    words_json.write_text(json.dumps(words_payload, ensure_ascii=False), encoding="utf-8")

    mgr = shorts.ShortsManager(work_root=work_root, output_root=out_root)
    sess1 = mgr.ingest_source(video_path=src_mp4, min_duration=6.0, max_duration=15.0, session_slug="demo-cache")
    assert sess1["transcript_reused_from_cache"] is False
    assert sess1["transcript_method"] == "words_json"
    assert sess1["word_timing_precision"] == "exact_words"
    assert len(asr_calls) == 0

    # Re-querying by topic & re-ingesting MUST reuse cached transcript_index.json!
    sess2 = mgr.requery_candidates("demo-cache", topic_query="đáp án 10 m/s", min_duration=6.0, max_duration=15.0)
    assert sess2["transcript_reused_from_cache"] is True
    sess3 = mgr.ingest_source(video_path=src_mp4, topic_query="nhầm trục", min_duration=6.0, max_duration=15.0, session_slug="demo-cache")
    assert sess3["transcript_reused_from_cache"] is True
    assert len(asr_calls) == 0

    # Spelling correction (`sub --script`) updates loanword `Galileo` without running Whisper!
    corrected_txt = "Sai lầm khi đọc đồ thị Galileo là nhìn nhầm trục. Vậy nên kết luận đáp án bằng 10 m/s."
    sess_scr = mgr.apply_script_correction("demo-cache", corrected_txt)
    assert sess_scr["transcript_method"] == "script_aligned"
    assert any("Galileo" in s["text"] for s in sess_scr["sentences"])
    assert len(asr_calls) == 0

    # External AI export & validated candidate import
    exported_txt = mgr.export_transcript_for_external_ai("demo-cache", topic_hint="Galileo")
    assert "Galileo" in exported_txt and "00:01.0" in exported_txt
    sess_imp = mgr.import_external_candidates(
        "demo-cache",
        json.dumps([{"title": "Gợi ý ngoài: Galileo", "role_tag": "misconception", "start": 1.0, "end": 10.8, "reason": "Khớp câu #1-#2"}]),
    )
    assert any(c["origin"] == "imported_ai" and "Galileo" in c["title"] for c in sess_imp["clips"])

    # SRT-only fallback mode -> `word_timing_precision == "estimated_from_srt"`
    srt_mp4 = _make_lecture_fixture(tmp_path / "srt_only.mp4", duration=14.0)
    srt_file = tmp_path / "srt_only.srt"
    srt_file.write_text(
        "1\n00:00:01,000 --> 00:00:06,000\nVí dụ tính vận tốc trung bình trên đồ thị bằng 15 km/h.\n\n"
        "2\n00:00:06,200 --> 00:00:12,000\nTóm lại kết luận đáp án đúng là phương án A.\n",
        encoding="utf-8",
    )
    sess_srt = mgr.ingest_source(video_path=srt_mp4, srt_path=srt_file, min_duration=5.0, max_duration=14.0, session_slug="srt-mode")
    assert sess_srt["transcript_method"] == "imported_srt"
    assert sess_srt["word_timing_precision"] == "estimated_from_srt"
    assert any(d["code"] == "estimated_srt_words" for d in sess_srt["diagnostics"])


# ----------------------------------------------------------------------
# 4. Failure & Edge Cases: Corrupted Media, Silent Video, Missing ASR, Empty SRT, Source Changed, Slice Offset
# ----------------------------------------------------------------------
def test_edge_cases_corrupted_silent_missing_asr_empty_srt_and_source_mutation(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    mgr = shorts.ShortsManager(work_root=tmp_path / "work", output_root=tmp_path / "output")

    # 1. Corrupted media
    bad_mp4 = tmp_path / "broken.mp4"
    bad_mp4.write_bytes(b"not-a-valid-mp4-stream")
    with pytest.raises(ValueError, match="container video|hỏng"):
        mgr.ingest_source(video_path=bad_mp4)

    # 2. Silent video (`has_audio=False`) -> graceful diagnostic + manual clip still works
    silent_mp4 = _make_lecture_fixture(tmp_path / "silent_cam.mp4", duration=10.0, with_audio=False)
    sess_sil = mgr.ingest_source(video_path=silent_mp4, session_slug="silent-test")
    assert sess_sil["source_has_audio"] is False
    assert sess_sil["transcript_method"] == "manual_no_audio"
    assert any(d["code"] == "no_audio_stream" for d in sess_sil["diagnostics"])
    sess_sil = mgr.add_manual_clip("silent-test", start=1.5, end=5.5, title="Đoạn bảng không tiếng")
    assert len(sess_sil["clips"]) == 1

    # 3. Missing local Whisper without SRT + empty SRT
    voiced_mp4 = _make_lecture_fixture(tmp_path / "voiced_no_asr.mp4", duration=10.0, with_audio=True)
    monkeypatch.setattr(subtitles_asr, "have_local_whisper", lambda: False)
    sess_no_asr = mgr.ingest_source(video_path=voiced_mp4, session_slug="no-asr")
    assert sess_no_asr["transcript_method"] == "manual_missing_asr"
    assert any(d["code"] == "missing_local_asr" for d in sess_no_asr["diagnostics"])

    empty_srt = tmp_path / "empty.srt"
    empty_srt.write_text("   \n", encoding="utf-8")
    sess_empty_srt = mgr.ingest_source(video_path=voiced_mp4, srt_path=empty_srt, session_slug="empty-srt", force_reindex=True)
    assert any(d["code"] == "empty_srt" for d in sess_empty_srt["diagnostics"])

    # 4. Downloaded slice provenance (`.meta.json` with `slice_start: 600.0`) + source file modification warning
    slice_mp4 = _make_lecture_fixture(tmp_path / "sliced_ep.mp4", duration=12.0, with_audio=True)
    slice_mp4.with_suffix(".meta.json").write_text(
        json.dumps({"url": "https://example.com/lecture", "title": "Bài giảng Tập 4", "slice_start": 600.0, "source_duration": 2400.0}),
        encoding="utf-8",
    )
    sess_slice = mgr.ingest_source(video_path=slice_mp4, session_slug="slice-ep")
    assert sess_slice["timecode_basis"] == "downloaded_slice"
    assert sess_slice["episode_offset_sec"] == pytest.approx(600.0)
    sess_slice = mgr.add_manual_clip("slice-ep", start=2.0, end=7.0, title="Đoạn giữa tập")
    assert sess_slice["clips"][0]["episode_start_tc"] == "10:02.0"
    assert sess_slice["clips"][0]["episode_end_tc"] == "10:07.0"
    assert sess_slice["source_changed_since_index"] is False

    # Touch/modify source file after indexing -> `source_changed_since_index` becomes True!
    time.sleep(0.02)
    os.utime(slice_mp4, ns=(slice_mp4.stat().st_atime_ns, slice_mp4.stat().st_mtime_ns + 5_000_000))
    refreshed = mgr.get_session("slice-ep")
    assert refreshed["source_changed_since_index"] is True
    assert any(d["code"] == "source_changed" for d in refreshed["diagnostics"])


# ----------------------------------------------------------------------
# 5. Version-Locked Render, Duplicate-Title Isolation, Per-Clip Failure Retry & NLE Export
# ----------------------------------------------------------------------
def test_version_locked_render_duplicate_titles_error_isolation_board_modes_and_exports(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    src_mp4 = _make_lecture_fixture(tmp_path / "board_lecture.mp4", duration=12.0, with_audio=True)
    (tmp_path / "board_lecture.words.json").write_text(
        json.dumps({
            "words": [
                {"text": "Nhìn", "t0": 1.0, "t1": 1.4},
                {"text": "lên", "t0": 1.45, "t1": 1.8},
                {"text": "bảng", "t0": 1.85, "t1": 2.3},
                {"text": "đồ", "t0": 2.35, "t1": 2.7},
                {"text": "thị", "t0": 2.75, "t1": 3.2},
                {"text": "ta", "t0": 3.3, "t1": 3.6},
                {"text": "thấy", "t0": 3.65, "t1": 4.1},
                {"text": "đáp", "t0": 4.2, "t1": 4.6},
                {"text": "án", "t0": 4.65, "t1": 5.0},
                {"text": "bằng", "t0": 5.05, "t1": 5.5},
                {"text": "20.", "t0": 5.55, "t1": 6.2},
            ]
        }, ensure_ascii=False),
        encoding="utf-8",
    )

    mgr = shorts.ShortsManager(work_root=tmp_path / "work", output_root=tmp_path / "output")
    mgr.ingest_source(video_path=src_mp4, min_duration=4.0, max_duration=10.0, session_slug="render-iso")

    # Add TWO clips with the EXACT SAME TITLE to verify zero filename collision!
    mgr.add_manual_clip("render-iso", start=1.0, end=5.0, title="Ví dụ trùng tên", framing_mode="keep_board_blur")
    sess = mgr.add_manual_clip("render-iso", start=2.0, end=6.5, title="Ví dụ trùng tên", framing_mode="split_board")
    manual_clips = [c for c in sess["clips"] if c["origin"] == "manual"]
    c1_id, c2_id = manual_clips[0]["clip_id"], manual_clips[1]["clip_id"]

    # Framing 3-tile preview strip check
    sess_prev = mgr.preview_clip_framing("render-iso", c1_id)
    c1_prev = next(c for c in sess_prev["clips"] if c["clip_id"] == c1_id)
    strip_file = (tmp_path / c1_prev["framing_preview_rel"]).resolve()
    assert strip_file.is_file() and strip_file.stat().st_size > 2000

    # Version-locked in-flight render test:
    # 1) Allocate `r1` for `c1_id` while start=1.0, end=5.0 (`spec_version=1`, duration=4.0s)
    rev_id_1, snap_rec = mgr.allocate_clip_render("render-iso", c1_id, preview=True)
    assert rev_id_1 == "r1"
    assert snap_rec["spec_version"] == 1

    # 2) User edits `c1_id` timestamps to [1.0, 8.0] (`spec_version=2`) BEFORE `execute_clip_render` finishes!
    mgr.update_clip("render-iso", c1_id, {"start": 1.0, "end": 8.0})

    # 3) Execute `r1` -> MUST render 4.0s (`[1.0, 5.0]`), NOT 7.0s, and mark `has_unrendered_spec_edits = True`!
    sess_after_r1 = mgr.execute_clip_render("render-iso", c1_id, rev_id_1, log=lambda *_: None)
    c1_done = next(c for c in sess_after_r1["clips"] if c["clip_id"] == c1_id)
    assert c1_done["latest_ready_revision_id"] == "r1"
    assert c1_done["has_unrendered_spec_edits"] is True
    r1_info = c1_done["revisions"][0]
    mp4_1 = (tmp_path / r1_info["mp4_rel"]).resolve()
    srt_1 = (tmp_path / r1_info["srt_rel"]).resolve()
    qa_1 = (tmp_path / r1_info["safezone_rel"]).resolve()
    assert mp4_1.is_file() and srt_1.is_file() and qa_1.is_file()
    meta_1 = probe_media(mp4_1)
    assert meta_1["height"] > meta_1["width"]  # 9:16 vertical!
    assert meta_1["duration"] == pytest.approx(4.0, abs=0.25)

    # Per-clip error isolation: fail `c2_id` on `r1`, verify `c1_id` remains ready & playable, then retry `c2_id` (`r2`)!
    real_render = renderer.render_project
    fail_once = {"armed": True}

    def _flaky_render(*args, **kwargs):
        if fail_once["armed"]:
            fail_once["armed"] = False
            raise RuntimeError("Mô phỏng lỗi FFmpeg cục bộ trên riêng clip 2")
        return real_render(*args, **kwargs)

    monkeypatch.setattr(renderer, "render_project", _flaky_render)
    with pytest.raises(RuntimeError, match="clip 2"):
        mgr.render_clip_sync("render-iso", c2_id, preview=True, log=lambda *_: None)

    sess_failed = mgr.get_session("render-iso")
    c1_still_ok = next(c for c in sess_failed["clips"] if c["clip_id"] == c1_id)
    c2_failed = next(c for c in sess_failed["clips"] if c["clip_id"] == c2_id)
    assert c1_still_ok["latest_ready_revision_id"] == "r1" and mp4_1.is_file()
    assert c2_failed["latest_ready_revision_id"] is None
    assert "clip 2" in (c2_failed["last_error"] or "")

    # Retry ONLY `c2_id` (`split_board` mode!) -> succeeds as `r2` without touching `c1_id`!
    sess_recovered = mgr.render_clip_sync("render-iso", c2_id, preview=True, log=lambda *_: None)
    c2_ok = next(c for c in sess_recovered["clips"] if c["clip_id"] == c2_id)
    assert c2_ok["latest_ready_revision_id"] == "r2"
    r2_info = next(r for r in c2_ok["revisions"] if r["revision_id"] == "r2")
    mp4_2 = (tmp_path / r2_info["mp4_rel"]).resolve()
    assert mp4_2.is_file() and mp4_2 != mp4_1

    # Export editable NLE timelines (`fcpxml`, `capcut`, `xml`) and verify source media & non-zero offset `[2.0..6.5]`
    exp_fcp = mgr.export_clip_timeline("render-iso", c2_id, fmt="fcpxml")
    fcpxml_txt = Path(exp_fcp["path"]).read_text(encoding="utf-8")
    assert "board_lecture.mp4" in fcpxml_txt
    assert 'start="2/1s"' in fcpxml_txt

    exp_cc = mgr.export_clip_timeline("render-iso", c2_id, fmt="capcut")
    cc_json = json.loads((Path(exp_cc["path"]) / "draft_content.json").read_text(encoding="utf-8"))
    video_track = next(t for t in cc_json["tracks"] if t["type"] == "video")
    assert video_track["segments"][0]["source_timerange"]["start"] == 2_000_000  # 2.0s in microseconds!

    exp_xml = mgr.export_clip_timeline("render-iso", c2_id, fmt="xml")
    assert Path(exp_xml["path"]).is_file()

    # CLI end-to-end smoke check (`python -m edit_studio shorts ...`)
    rc = cli.main(["shorts", "--work-root", str(tmp_path / "work"), "list"])
    assert rc == 0


# ----------------------------------------------------------------------
# 6. Studio Hub `/api/shorts/*` HTTP Server Integration Test
# ----------------------------------------------------------------------
def test_studio_hub_shorts_http_api_end_to_end(tmp_path: Path) -> None:
    import threading
    import urllib.error
    import urllib.request

    from studio_hub.inventory import file_url, vtt_url
    from studio_hub.server import create_server
    from vidgen.preprod import PreprodManager

    work_root = tmp_path / "work"
    out_root = tmp_path / "output"
    src_mp4 = _make_lecture_fixture(tmp_path / "hub_api_lecture.mp4", duration=14.0, with_audio=True)
    (tmp_path / "hub_api_lecture.words.json").write_text(
        json.dumps({
            "words": [
                {"text": "Sai", "t0": 1.0, "t1": 1.4},
                {"text": "lầm", "t0": 1.45, "t1": 1.8},
                {"text": "đọc", "t0": 1.85, "t1": 2.2},
                {"text": "trục", "t0": 2.25, "t1": 2.6},
                {"text": "vận", "t0": 2.65, "t1": 3.0},
                {"text": "tốc.", "t0": 3.05, "t1": 3.5},
                {"text": "Vậy", "t0": 4.2, "t1": 4.6},
                {"text": "nên", "t0": 4.65, "t1": 5.0},
                {"text": "đáp", "t0": 5.05, "t1": 5.4},
                {"text": "án", "t0": 5.45, "t1": 5.8},
                {"text": "là", "t0": 5.85, "t1": 6.2},
                {"text": "30", "t0": 6.25, "t1": 6.7},
                {"text": "km/h.", "t0": 6.75, "t1": 7.5},
            ]
        }, ensure_ascii=False),
        encoding="utf-8",
    )

    pp_mgr = PreprodManager(work_root=work_root, file_url=file_url, vtt_url=vtt_url)
    sh_mgr = shorts.ShortsManager(work_root=work_root, output_root=out_root)
    httpd = create_server(host="127.0.0.1", port=0, preprod_manager=pp_mgr, shorts_manager=sh_mgr)
    port = httpd.server_address[1]
    th = threading.Thread(target=httpd.serve_forever, daemon=True)
    th.start()
    base = f"http://127.0.0.1:{port}"

    def _post(ep: str, payload: dict) -> tuple[int, dict]:
        req = urllib.request.Request(
            base + ep,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            return e.code, json.loads(e.read().decode("utf-8"))

    try:
        # 1. Invalid source returns immediate 400 JSON error
        st_bad, bad_res = _post("/api/shorts/ingest", {"video_path": str(tmp_path / "missing.mp4")})
        assert st_bad == 400 and bad_res["ok"] is False

        # 2. Ingest valid source (`sync=True`)
        st_ok, ing = _post("/api/shorts/ingest", {
            "video_path": str(src_mp4),
            "min_duration": 5.0,
            "max_duration": 12.0,
            "session_slug": "hub-e2e",
            "sync": True,
        })
        assert st_ok == 200 and ing["ok"] is True
        sess = ing["session"]
        assert sess["source_video_url"]
        assert len(sess["clips"]) >= 1
        cid = sess["clips"][0]["clip_id"]

        # 3. Search re-query (`0s` cached) + Framing 3-tile preview + Sync Render + FCPXML Export
        st_q, q_res = _post("/api/shorts/search", {"slug": "hub-e2e", "topic_query": "30 km/h", "min_duration": 5.0, "max_duration": 12.0})
        assert st_q == 200 and q_res["session"]["transcript_reused_from_cache"] is True

        st_fp, fp_res = _post("/api/shorts/framing-preview", {"slug": "hub-e2e", "clip_id": cid})
        assert st_fp == 200
        clip_fp = next(c for c in fp_res["session"]["clips"] if c["clip_id"] == cid)
        assert clip_fp["framing_preview_url"]

        st_ren, ren_res = _post("/api/shorts/render", {"slug": "hub-e2e", "clip_ids": [cid], "preview": True, "sync": True})
        assert st_ren == 200 and cid in ren_res["rendered_clips"]
        clip_ren = next(c for c in ren_res["session"]["clips"] if c["clip_id"] == cid)
        assert clip_ren["latest_mp4_url"] and clip_ren["latest_srt_url"] and clip_ren["latest_vtt_url"]

        # 4. Verify HTTP 206 Partial Content streaming on rendered Short MP4 & 200 WEBVTT subtitle conversion
        req_mp4 = urllib.request.Request(base + clip_ren["latest_mp4_url"], headers={"Range": "bytes=0-511"})
        with urllib.request.urlopen(req_mp4, timeout=10) as r_mp4:
            assert r_mp4.status == 206
            assert len(r_mp4.read()) == 512

        with urllib.request.urlopen(base + clip_ren["latest_vtt_url"], timeout=10) as r_vtt:
            vtt_txt = r_vtt.read().decode("utf-8")
            assert vtt_txt.startswith("WEBVTT") and "30 km/h" in vtt_txt

        st_exp, exp_res = _post("/api/shorts/export", {"slug": "hub-e2e", "clip_id": cid, "format": "fcpxml"})
        assert st_exp == 200 and exp_res["url"]
    finally:
        httpd.shutdown()
        httpd.server_close()

