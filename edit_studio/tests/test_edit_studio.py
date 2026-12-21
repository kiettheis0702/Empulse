"""Tests for `edit_studio` (73 CC0/MIT SFX catalog, 3D LUTs, xfade + PiP B-roll renderer, CapCut/FCPXML/XMEML NLE exporters, beat montage & dry-run Higgsfield planner)."""
from __future__ import annotations

import json
import shutil
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest
from PIL import Image

from edit_studio import (
    AssetCatalog,
    BrollOverlay,
    beats,
    build_beat_montage_project,
    build_edit_project,
    export_capcut_draft,
    export_fcpxml,
    export_premiere_xml,
    plan_ai_broll,
    render_project,
)

needs_ffmpeg = pytest.mark.skipif(not shutil.which("ffmpeg"), reason="ffmpeg not installed")


def test_asset_catalog_has_73_verified_sfx_and_6_luts():
    cat = AssetCatalog()
    sfx = cat.list_sfx()
    assert len(sfx) >= 70
    for s in sfx:
        assert s.path.is_file(), f"Missing SFX file: {s.path}"
        assert s.duration >= 0.015
    assert len(cat.list_luts()) >= 6
    assert cat.get_sfx("shimmer-aha") is not None
    assert cat.get_sfx("suckback-vacuum") is not None
    assert cat.resolve_lut("cinema-teal-orange") is not None
    assert cat.resolve_overlay("tiktok-safe-zone-1080x1920.png") is not None


@needs_ffmpeg
def test_end_to_end_pro_render_xfade_lut_pip_broll_and_nle_exports(tmp_path: Path):
    # Synthesize a 6.0s clip with 2 speech spans separated by a 1.2s silence + rhythmic clicks for beat test
    raw_mp4 = tmp_path / "speaker.mp4"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", "color=c=0x1e293b:s=640x360:r=24:d=2.8",
        "-f", "lavfi", "-i", "color=c=0x0f766e:s=640x360:r=24:d=3.2",
        "-f", "lavfi", "-i", "aevalsrc='if(lt(t,2.0)+gt(t,3.3),0.32*sin(2*PI*380*t),0)':d=6.0:s=24000",
        "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[v]",
        "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(raw_mp4),
    ], check=True)

    broll_img = tmp_path / "diagram.png"
    Image.new("RGB", (640, 360), (245, 158, 11)).save(broll_img)

    srt_file = tmp_path / "speaker.srt"
    srt_file.write_text(
        "1\n00:00:00,100 --> 00:00:01,900\nVì sao 90% người xem bất ngờ?\n\n"
        "2\n00:00:02,000 --> 00:00:04,300\nĐáp án nằm ở quy luật vật lý.\n",
        encoding="utf-8",
    )

    proj = build_edit_project(
        raw_mp4, profile="higgsfield-cinema-hook", aspect="9:16",
        srt_path=srt_file, progress_bar=True,
    )
    assert len(proj.segments) == 2
    assert proj.edited_duration < proj.original_duration - 0.5
    assert len(proj.sfx_cues) >= 2

    # Add a PiP B-roll card with light-leak flash-in
    proj.brolls.append(BrollOverlay(
        index=1, timeline_start=1.2, duration=1.5,
        path=str(broll_img), mode="pip_card", flash_in=True, label="Diagram",
    ))

    out_mp4, qa_jpg = render_project(
        proj, tmp_path / "pro_out.mp4", tmp_path / "work",
        preview=True, qa_sheet=True, log=lambda *_: None,
    )
    assert out_mp4.is_file() and out_mp4.stat().st_size > 5_000
    assert qa_jpg is not None and qa_jpg.is_file()

    # Verify CapCut Desktop v9 Draft Export (microsecond schema + non-overlapping SFX lanes)
    cc_dir = export_capcut_draft(proj, tmp_path / "capcut_draft", draft_name="TestDraft")
    dc = json.loads((cc_dir / "draft_content.json").read_text(encoding="utf-8"))
    dm = json.loads((cc_dir / "draft_meta_info.json").read_text(encoding="utf-8"))
    assert dc["canvas_config"]["width"] == 1080 and dc["canvas_config"]["height"] == 1920
    assert dc["duration"] > 2_000_000
    assert any(t["type"] == "text" for t in dc["tracks"])
    assert any(t["type"] == "audio" for t in dc["tracks"])
    assert len(dm["draft_materials"][0]["value"]) >= 2

    # Verify FCPXML v1.9 & Premiere XMEML v4 parse cleanly as valid XML
    fcp_path = export_fcpxml(proj, tmp_path / "timeline.fcpxml")
    prem_path = export_premiere_xml(proj, tmp_path / "timeline.xml")
    assert ET.parse(fcp_path).getroot().tag == "fcpxml"
    assert ET.parse(prem_path).getroot().tag == "xmeml"

    # Verify Zero-Cost Dry-Run Higgsfield B-Roll Planner
    slots, plan_j, plan_md = plan_ai_broll(proj, tmp_path / "broll_plan", max_static_seconds=1.5, topic_hint="buoyancy")
    assert len(slots) >= 1
    assert json.loads(plan_j.read_text(encoding="utf-8"))["paid_api_called"] is False
    assert plan_md.is_file()


@needs_ffmpeg
def test_audio_beat_detector_and_montage(tmp_path: Path):
    # Create a 4s audio track with 4 distinct transient pulses at 0.5s, 1.5s, 2.5s, 3.5s
    beat_wav = tmp_path / "beat.wav"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi",
        "-i", "aevalsrc='0.7*sin(2*PI*120*t)*exp(-18*mod(t+0.5,1.0))':d=4.0:s=16000",
        str(beat_wav),
    ], check=True)
    detected = beats.detect_audio_beats(beat_wav, min_gap=0.6)
    assert len(detected) >= 2

    img1 = tmp_path / "c1.png"
    img2 = tmp_path / "c2.png"
    Image.new("RGB", (540, 960), (30, 64, 175)).save(img1)
    Image.new("RGB", (540, 960), (185, 28, 28)).save(img2)
    mproj = build_beat_montage_project([img1, img2], beat_wav, max_duration=3.6)
    out_m, _ = render_project(mproj, tmp_path / "montage.mp4", tmp_path / "mwork", preview=True, log=lambda *_: None)
    assert out_m.is_file()


def test_vidgen_native_studio_sfx_integration(tmp_path: Path):
    from vidgen import audio as vg_audio
    from vidgen.spec import parse_project
    from vidgen.timing import SceneTiming, Word

    proj = parse_project({
        "title": "Empire Studio SFX",
        "sfx": "studio",
        "scenes": [
            {"id": "s1", "kind": "hook", "narration": "Tại sao tàu thép nổi?",
             "sfx_cues": [{"type": "coins-drop", "at": "tàu thép", "volume": 0.35}]},
            {"id": "s2", "kind": "explain", "narration": "Nhờ thể tích nước bị chiếm chỗ."},
            {"id": "s3", "kind": "answer", "takeaway": "Lực đẩy Ác-si-mét", "narration": "Đó chính là đáp án."},
        ],
    }, tmp_path)
    assert proj.sfx == "studio"
    tl = [
        SceneTiming("s1", 0.0, 2.5, 0.1, 2.0, [Word("Tại", 0.1, 0.4), Word("sao", 0.4, 0.7), Word("tàu", 0.8, 1.1), Word("thép", 1.1, 1.4)]),
        SceneTiming("s2", 2.5, 2.5, 0.1, 2.0, [Word("Nhờ", 0.1, 0.5)]),
        SceneTiming("s3", 5.0, 3.0, 0.1, 2.4, [Word("Đó", 0.1, 0.5)]),
    ]
    events = vg_audio.resolve_sfx_events(proj, tl, tmp_path / "sfx")
    names = {p.name for p, _, _ in events}
    assert "double-hit-hook.wav" in names
    assert "swipe-organic.wav" in names
    assert "page-turn-crisp.wav" in names
    assert "shimmer-aha.wav" in names
    assert "coins-drop.wav" in names


@needs_ffmpeg
def test_srt_remapping_split_top_review_ui_and_broll_indexer(tmp_path: Path):
    from edit_studio import build_1fps_mosaics, index_broll_folder

    # Create a 6.0s video with silence from 1.5s..3.8s; SRT cue #2 is at 4.0s..5.5s on the UN-CUT source timeline
    src_mp4 = tmp_path / "raw_interview.mp4"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", "color=c=0x111827:s=640x360:r=24:d=6.0",
        "-f", "lavfi", "-i", "aevalsrc='if(lt(t,1.5)+gt(t,3.8),0.35*sin(2*PI*400*t),0)':d=6.0:s=24000",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(src_mp4),
    ], check=True)

    raw_srt = tmp_path / "raw_interview.srt"
    raw_srt.write_text(
        "1\n00:00:00,100 --> 00:00:01,400\nCâu đầu trước khoảng lặng\n\n"
        "2\n00:00:04,000 --> 00:00:05,600\nCâu sau phải tự dịch mốc giờ\n",
        encoding="utf-8",
    )
    proj = build_edit_project(src_mp4, profile="hormozi-fast", srt_path=raw_srt)
    # Cue #2 was at 4.0s..5.6s in source, which MUST be remapped inside edited_duration (< 4.2s)
    assert len(proj.captions) == 2
    assert proj.captions[1].t1 <= proj.edited_duration + 0.05
    assert proj.captions[1].t0 < 3.0

    # Test `split_top` B-roll layout + interactive `.review.html` output
    top_img = tmp_path / "chart.png"
    Image.new("RGB", (640, 480), (14, 165, 233)).save(top_img)
    proj.segments[0].focus_x = 0.35
    proj.brolls.append(BrollOverlay(index=1, timeline_start=0.5, duration=1.5, path=str(top_img), mode="split_top"))

    out_mp4, _ = render_project(proj, tmp_path / "split_out.mp4", tmp_path / "swork", preview=True, log=lambda *_: None)
    review_html = out_mp4.with_suffix(".review.html")
    assert out_mp4.is_file() and review_html.is_file()
    assert "Pin Comment" in review_html.read_text(encoding="utf-8")

    # Test Local B-Roll Indexer (`broll-index`) & 1fps 4x6 Mosaic (`mosaic`)
    broll_dir = tmp_path / "my_brolls"
    broll_dir.mkdir()
    shutil.copyfile(src_mp4, broll_dir / "clip_a.mp4")
    shutil.copyfile(top_img, broll_dir / "slide_b.png")
    items, idx_json, idx_md = index_broll_folder(broll_dir)
    assert len(items) == 2 and idx_json.is_file() and idx_md.is_file()

    mosaics = build_1fps_mosaics(out_mp4, tmp_path / "mosaics")
    assert len(mosaics) >= 1 and mosaics[0].is_file()


def test_auto_subtitle_script_alignment_and_cue_grouping(tmp_path: Path):
    from edit_studio.subtitles_asr import align_script_to_asr_words, group_words_into_cues, write_srt_from_cues
    from edit_studio.timeline import WordSpan

    # Simulate Whisper hearing "ác si mét" slightly misspelled while user script has exact "Ác-si-mét!"
    asr_raw = [
        WordSpan("lực", 0.10, 0.32),
        WordSpan("đẩy", 0.34, 0.58),
        WordSpan("ac", 0.60, 0.78),
        WordSpan("si", 0.79, 0.94),
        WordSpan("met", 0.95, 1.22),
        WordSpan("rất", 1.85, 2.10),
        WordSpan("mạnh", 2.12, 2.45),
    ]
    aligned = align_script_to_asr_words("Lực đẩy Ác-si-mét! Rất mạnh.", asr_raw, total_duration=2.6)
    assert [w.text for w in aligned] == ["Lực", "đẩy", "Ác-si-mét!", "Rất", "mạnh."]
    assert abs(aligned[0].t0 - 0.10) < 0.05
    assert abs(aligned[3].t0 - 1.85) < 0.05

    cues = group_words_into_cues(aligned, max_chars=24)
    assert len(cues) == 2  # Splits cleanly at "!" + 0.63s pause
    srt_p = write_srt_from_cues(cues, tmp_path / "out.srt")
    assert "Ác-si-mét!" in srt_p.read_text(encoding="utf-8")


@needs_ffmpeg
def test_neon_glow_cutout_text_behind_person_and_live_studio_state(tmp_path: Path):
    from edit_studio.catalog import AssetCatalog
    from edit_studio.studio_server import build_studio_state

    src_mp4 = tmp_path / "hook_person.mp4"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", "testsrc2=s=360x640:r=15:d=1.6",
        "-f", "lavfi", "-i", "sine=f=330:d=1.6",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(src_mp4),
    ], check=True)
    srt_p = tmp_path / "hook_person.srt"
    srt_p.write_text("1\n00:00:00,050 --> 00:00:01,500\nHiệu ứng phát sáng 100%\n", encoding="utf-8")

    proj = build_edit_project(src_mp4, cut_silence=False, srt_path=srt_p)
    proj.caption_style = "neon-glow"
    proj.hook_behind_text = "BÍ MẬT VẬT LÝ"

    pjson = tmp_path / "edit-project.json"
    pjson.write_text(json.dumps(proj.to_dict(), ensure_ascii=False), encoding="utf-8")
    state = build_studio_state(pjson, AssetCatalog())
    assert len(state["waveform"]) >= 100
    assert len(state["sfx_catalog"]) >= 70

    out_mp4, _ = render_project(proj, tmp_path / "behind_glow.mp4", tmp_path / "bgwork", preview=True, log=lambda *_: None)
    assert out_mp4.is_file() and out_mp4.stat().st_size > 4_000


@needs_ffmpeg
def test_anti_hallucination_word_sidecar_callouts_and_ab_compare(tmp_path: Path):
    from edit_studio import CalloutOverlay, clean_asr_words, load_captions_from_file, render_ab_comparison
    from edit_studio.timeline import WordSpan

    # 1. Whisper hallucination & non-monotonic chunk-stride echo filter
    dirty = [
        WordSpan("Đúng", 0.10, 0.40),
        WordSpan("vậy.", 0.42, 0.80),
        WordSpan("vậy.", 0.30, 0.75),  # chunk-stride regressed duplicate -> must be dropped
        WordSpan("Hãy", 1.20, 1.40),
        WordSpan("subscribe", 1.42, 1.75),
        WordSpan("cho", 1.76, 1.90),
        WordSpan("kênh", 1.92, 2.10),
        WordSpan("Ghiền", 2.12, 2.35),
        WordSpan("Mì", 2.36, 2.50),
        WordSpan("Gõ", 2.51, 2.70),
    ]
    cleaned = clean_asr_words(dirty)
    assert [w.text for w in cleaned] == ["Đúng", "vậy."]

    # 2. Exact word-level `.words.json` sidecar preservation
    srt_p = tmp_path / "sample.srt"
    srt_p.write_text("1\n00:00:00,100 --> 00:00:00,800\nĐúng vậy.\n", encoding="utf-8")
    srt_p.with_suffix(".words.json").write_text(
        json.dumps([{"t0": 0.1, "t1": 0.8, "words": [{"text": "Đúng", "t0": 0.11, "t1": 0.23}, {"text": "vậy.", "t0": 0.25, "t1": 0.79}]}]),
        encoding="utf-8",
    )
    loaded_cues = load_captions_from_file(srt_p)
    assert abs(loaded_cues[0].words[0].t1 - 0.23) < 0.005  # Exact sidecar timing preserved!

    # 3. CalloutOverlay rendering + dynamic push_in + A/B side-by-side comparison video
    clip_a = tmp_path / "a.mp4"
    clip_b = tmp_path / "b.mp4"
    for p, col in ((clip_a, "0x1e293b"), (clip_b, "0x0f766e")):
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-f", "lavfi", "-i", f"color=c={col}:s=360x640:r=15:d=1.8",
            "-f", "lavfi", "-i", "sine=f=440:d=1.8",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(p),
        ], check=True)

    proj = build_edit_project(clip_a, cut_silence=False, srt_path=srt_p)
    proj.segments[0].motion = "push_in"
    proj.callouts.append(CalloutOverlay(index=1, timeline_start=0.2, duration=1.2, title="SỰ CỐ SẬP ĐIỆN", subtitle="Tình huống thật", style="alert-red"))
    edited_mp4, _ = render_project(proj, tmp_path / "edited.mp4", tmp_path / "ework", preview=True, log=lambda *_: None)
    assert edited_mp4.is_file()

    ab_mp4 = render_ab_comparison(clip_b, edited_mp4, tmp_path / "compare_ab.mp4")
    assert ab_mp4.is_file() and ab_mp4.stat().st_size > 4_000

    # 4. Non-linear story reordering (`remap_captions_to_edited_timeline` out-of-order segments) + `source`/`start` aliases
    from edit_studio.timeline import CaptionCue, EditProject, remap_captions_to_edited_timeline

    reordered = EditProject.from_dict({
        "title": "Non-Linear Hook First",
        "source": str(clip_a),
        "original_duration": 10.0,
        "segments": [
            {"start": 5.0, "end": 6.5, "role": "hook"},
            {"start": 1.0, "end": 2.5, "role": "body"},
        ],
        "brolls": [
            {"source": str(clip_b), "timeline_start": 0.4, "duration": 1.0, "start": 0.2, "mode": "pip_card"},
        ],
    })
    assert reordered.brolls[0].path == str(clip_b) and abs(reordered.brolls[0].in_point - 0.2) < 1e-4
    src_caps = [
        CaptionCue(1.1, 2.3, [WordSpan("Phần", 1.1, 1.6), WordSpan("thân", 1.7, 2.3)]),
        CaptionCue(5.1, 6.3, [WordSpan("Câu", 5.1, 5.6), WordSpan("hook!", 5.7, 6.3)]),
    ]
    mapped = remap_captions_to_edited_timeline(src_caps, reordered)
    assert len(mapped) == 2
    assert mapped[0].text == "Câu hook!" and mapped[0].t0 < 0.3
    assert mapped[1].text == "Phần thân" and mapped[1].t0 >= 1.5


@needs_ffmpeg
def test_heavy_vfx_velocity_scrapbook_and_katana_clone(tmp_path: Path):
    from edit_studio import VfxCue, clone_katana_reference_edit

    # Create a 4.0s multi-cut reference video (cuts at 1.2s and 2.6s) + a 5.0s raw clip
    ref_mp4 = tmp_path / "viral_ref.mp4"
    raw_mp4 = tmp_path / "my_action.mp4"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", "color=c=0x0f172a:s=360x640:r=15:d=1.2",
        "-f", "lavfi", "-i", "color=c=0xf43f5e:s=360x640:r=15:d=1.4",
        "-f", "lavfi", "-i", "color=c=0x38bdf8:s=360x640:r=15:d=1.4",
        "-f", "lavfi", "-i", "sine=f=220:d=4.0",
        "-filter_complex", "[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]",
        "-map", "[v]", "-map", "3:a", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(ref_mp4),
    ], check=True)
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", "testsrc2=s=640x360:r=15:d=5.0",
        "-f", "lavfi", "-i", "sine=f=330:d=5.0",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(raw_mp4),
    ], check=True)

    # 1. Katana Reference Edit Cloner extracts cuts & builds velocity/VFX project
    kproj = clone_katana_reference_edit(ref_mp4, [raw_mp4], profile="katana-velocity")
    assert len(kproj.segments) >= 3
    assert len(kproj.vfx_cues) >= 1

    # 2. Render Scrapbook + Speed-Ramp + all 5 Heavy-VFX cue types
    kproj.reframe = "scrapbook"
    kproj.segments[0].speed_ramp = "fast_in_slow"
    kproj.vfx_cues = [
        VfxCue(0, "freeze_cutout", 0.15, 0.50, title="POP OUT", subtitle="STICKER", accent="cyan"),
        VfxCue(1, "hud_track", 0.70, 0.55, title="TARGET", subtitle="312 KM/H", accent="amber"),
        VfxCue(2, "counter_card", 1.35, 0.55, title="REVENUE", subtitle="$125,000", accent="emerald"),
        VfxCue(3, "impact_shake", 2.00, 0.35, intensity=1.1),
        VfxCue(4, "rgb_glitch", 2.45, 0.35, intensity=1.1),
    ]
    out_mp4, _ = render_project(kproj, tmp_path / "heavy_out.mp4", tmp_path / "hwork", preview=True, log=lambda *_: None)
    assert out_mp4.is_file() and out_mp4.stat().st_size > 8_000



