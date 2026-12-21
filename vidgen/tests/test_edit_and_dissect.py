"""Tests for automated TikTok video editor (`vidgen/edit.py`) and reference dissection (`vidgen/dissect.py`)."""
from __future__ import annotations

from pathlib import Path

import pytest

from vidgen import dissect, edit, ffmpeg

needs_ffmpeg = pytest.mark.skipif(not ffmpeg.have_ffmpeg(), reason="ffmpeg not installed")


def test_speech_segments_from_silences_merges_and_pads():
    # 10s video with two long silences: [2.0..3.5] and [6.0..7.8]
    segs = edit.speech_segments_from_silences(10.0, [(2.0, 3.5), (6.0, 7.8)], keep_pad=0.1)
    assert segs == [(0.0, 2.1), (3.4, 6.1), (7.7, 10.0)]


def test_parse_srt_and_build_ass_all_styles():
    srt = "1\n00:00:00,100 --> 00:00:01,500\nXin chào Việt Nam\n\n2\n00:00:01,600 --> 00:00:03,000\nEdit tự động cực nhanh\n"
    cues = edit.parse_srt_cues(srt)
    assert len(cues) == 2
    assert [w.text for w in cues[0].words] == ["Xin", "chào", "Việt", "Nam"]
    for st in edit.CAPTION_STYLES:
        ass = edit.build_ass_subtitles(cues, 1080, 1920, style_name=st)
        assert "Be Vietnam Pro" in ass
        assert "Dialogue:" in ass


@needs_ffmpeg
def test_end_to_end_edit_silence_cut_punch_in_and_captions(tmp_path: Path):
    # Synthesize a 4.5s 16:9 test clip: 1.2s tone -> 1.5s silence -> 1.8s tone, with color change at 2.7s
    raw = tmp_path / "raw_talk.mp4"
    ffmpeg.run([
        "-f", "lavfi", "-i", "color=c=0x0f172a:s=640x360:r=24:d=2.7",
        "-f", "lavfi", "-i", "color=c=0xfacc15:s=640x360:r=24:d=1.8",
        "-f", "lavfi", "-i", "aevalsrc='if(lt(t,1.2)+gt(t,2.7),0.35*sin(2*PI*440*t),0)':d=4.5:s=24000",
        "-filter_complex", "[0:v][1:v]concat=n=2:v=1:a=0[v]",
        "-map", "[v]", "-map", "2:a", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", str(raw),
    ])
    plan = edit.create_edit_plan(raw, cut_silence=True, min_silence=0.5, punch_in=True, aspect="9:16", reframe="cover")
    assert len(plan.segments) == 2
    assert plan.edited_duration < plan.original_duration - 0.8
    assert plan.segments[0].zoom == 1.0 and plan.segments[1].zoom == 1.1

    srt_file = tmp_path / "sub.srt"
    srt_file.write_text("1\n00:00:00,050 --> 00:00:01,200\nCâu một thử nghiệm\n\n2\n00:00:01,250 --> 00:00:02,800\nCâu hai tiếng Việt\n", encoding="utf-8")

    out_mp4, out_srt = edit.render_edit(
        plan, tmp_path / "edited.mp4", tmp_path / "work",
        srt_path=srt_file, caption_style="tiktok-pop", preview=True, log=lambda *_: None,
    )
    assert out_mp4.is_file() and out_srt is not None and out_srt.is_file()
    assert ffmpeg.probe_video_size(out_mp4) == (540, 960)
    assert abs(ffmpeg.probe_duration(out_mp4) - plan.edited_duration) < 0.35

    # Also test `dissect_video` on the generated multi-shot video
    rep = dissect.dissect_video(raw, out_dir=tmp_path / "dissect", threshold=8.0, log=lambda *_: None)
    assert rep.hard_cuts >= 1
    assert Path(rep.markdown_path).is_file()
    assert Path(rep.json_path).is_file()
    assert "Beat Sheet" in Path(rep.markdown_path).read_text(encoding="utf-8")
