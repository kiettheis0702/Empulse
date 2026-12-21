"""Unit tests for preflight execution & cost planner (`vidgen/plan.py`)."""
from __future__ import annotations

from pathlib import Path

from vidgen.plan import plan_project
from vidgen.spec import parse_project


def test_plan_identifies_paid_video_and_voice_without_network(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
    monkeypatch.setenv("HF_KEY", "id:sec")
    monkeypatch.setenv("OPENAI_API_KEY", "sk-test")
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)

    proj = parse_project({
        "title": "Kế hoạch kiểm tra phí",
        "voice": {"provider": "openai", "name": "nova"},
        "videos": {"provider": "higgsfield", "model": "seedance", "camera": "orbit"},
        "hook_variants": [{"id": "alt", "title": "Hook 2", "narration": "Câu mở đầu thứ hai."}],
        "scenes": [
            {"id": "hook", "kind": "hook", "narration": "Câu mở đầu thứ nhất.",
             "image": {"video_prompt": "Neon city skyline"}},
            {"id": "s2", "kind": "points", "narration": "Nội dung cảnh hai.", "points": ["Ý 1", "Ý 2"]},
        ],
    }, tmp_path)

    plan = plan_project(proj, work_root=tmp_path / "work")
    assert plan.hook_variants == 1
    stages = {a.stage for a in plan.uncached_paid}
    assert "tts" in stages
    assert "whisper" in stages
    assert "video" in stages
    report = plan.format_report()
    assert "CẢNH BÁO CHI PHÍ" in report
    assert "bytedance/seedance-2.0" in report


def test_plan_free_edge_and_local_media_has_zero_paid_calls(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
    for k in ("GEMINI_API_KEY", "OPENAI_API_KEY", "HF_KEY", "FAL_KEY"):
        monkeypatch.delenv(k, raising=False)
    img = tmp_path / "pic.png"
    img.write_bytes(b"png")
    proj = parse_project({
        "title": "Miễn phí hoàn toàn",
        "voice": {"provider": "edge", "name": "hoaimy"},
        "scenes": [{"id": "s1", "kind": "hook", "narration": "Xin chào các bạn.", "image": "pic.png"}],
    }, tmp_path)
    plan = plan_project(proj, work_root=tmp_path / "work")
    assert plan.uncached_paid == []
    assert "0 lượt gọi API trả phí mới" in plan.format_report()
