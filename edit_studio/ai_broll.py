"""Dry-run AI B-Roll & Higgsfield Mixed-Media VFX Shot Planner (`edit_studio/ai_broll.py`).

100% offline / zero-cost during planning: extracts local reference keyframes, maps timeline captions to B-roll windows,
and generates structured Higgsfield Cinema Studio / Seedance / Kling prompts + free Pexels stock fallbacks.
Never calls paid APIs without explicit human approval.
"""
from __future__ import annotations

import json
import subprocess
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from . import beats
from .timeline import EditProject, ffmpeg_bin


@dataclass
class BrollSlotProposal:
    slot_id: str
    timeline_start: float
    duration: float
    role: str  # hook_vfx | cutaway_broll
    mode: str  # fullscreen | pip_card
    spoken_context: str
    keyframe_path: str
    recommended_provider: str  # pexels_free | higgsfield | fal
    recommended_model: str
    camera_move: str
    optics: str
    compiled_prompt: str
    free_stock_query: str


def _caption_context_at(project: EditProject, t0: float, t1: float) -> str:
    words: list[str] = []
    for cap in project.captions:
        if cap.t1 >= t0 - 0.4 and cap.t0 <= t1 + 0.4:
            words.append(cap.text)
    return " ".join(words).strip()


def _source_time_at_timeline(project: EditProject, timeline_t: float) -> float:
    starts = project.segment_timeline_starts()
    for i, seg in enumerate(project.segments):
        st = starts[i]
        eff = seg.duration - project.effective_overlap(i)
        if st <= timeline_t <= st + eff or i == len(project.segments) - 1:
            return round(min(seg.end - 0.02, seg.start + max(0.0, timeline_t - st)), 3)
    return 0.1


def _compile_prompt(subject_desc: str, *, camera: str, optics: str, has_keyframe: bool, katana: str | None = None) -> str:
    try:
        from vidgen import providers
        return providers.compile_cinema_prompt(
            subject_desc,
            camera=camera,
            optics=optics,
            katana_preset=katana,
            kind="video",
            has_keyframe=has_keyframe,
        )
    except Exception:  # noqa: BLE001
        prefix = f"{katana} applied to scene. " if katana else ""
        return (
            f"{prefix}{subject_desc}. Camera: {camera}. Optics: {optics}. "
            "Vertical 9:16 composition, natural physics, no garbled on-screen text, no watermark."
        )


def plan_ai_broll(
    project: EditProject,
    out_dir: Path,
    *,
    include_hook_vfx: bool = True,
    max_static_seconds: float = 4.0,
    broll_duration: float = 2.4,
    topic_hint: str = "",
) -> tuple[list[BrollSlotProposal], Path, Path]:
    """Build a zero-cost reviewable B-Roll & Higgsfield VFX storyboard for `project`."""
    out_dir = Path(out_dir).resolve()
    kf_dir = out_dir / "keyframes"
    kf_dir.mkdir(parents=True, exist_ok=True)
    src_mp4 = Path(project.source).resolve()

    proposals: list[BrollSlotProposal] = []
    total_dur = project.edited_duration

    def extract_kf(slot_name: str, src_t: float) -> str:
        out_jpg = kf_dir / f"{slot_name}.jpg"
        if src_mp4.is_file():
            subprocess.run(
                [ffmpeg_bin(), "-hide_banner", "-v", "error", "-y", "-ss", f"{max(0.0, src_t):.3f}",
                 "-i", str(src_mp4), "-frames:v", "1", "-q:v", "3", str(out_jpg)],
                check=False,
            )
        return str(out_jpg) if out_jpg.is_file() else ""

    # 1. Optional 0.0s-2.2s Mixed-Media / Camera Hook Opener (Higgsfield signature move on TikTok)
    if include_hook_vfx and total_dur >= 3.5:
        ctx = _caption_context_at(project, 0.0, 2.5) or topic_hint or project.title
        kf = extract_kf("slot_00_hook", _source_time_at_timeline(project, 0.2))
        subj = f"Dynamic editorial opening shot anchored on the reference frame illustrating '{ctx[:80]}'"
        proposals.append(BrollSlotProposal(
            slot_id="slot_00_hook",
            timeline_start=0.0,
            duration=round(min(2.2, total_dur * 0.3), 2),
            role="hook_vfx",
            mode="fullscreen",
            spoken_context=ctx,
            keyframe_path=kf,
            recommended_provider="higgsfield",
            recommended_model="higgsfield-ai/dop/standard",
            camera_move="crash_zoom",
            optics="35mm_anamorphic",
            compiled_prompt=_compile_prompt(
                subj, camera="crash_zoom", optics="35mm_anamorphic",
                has_keyframe=bool(kf), katana="@Act natural",
            ),
            free_stock_query=f"{topic_hint or project.title} dramatic close up vertical",
        ))

    # 2. Visual-Fatigue Cutaway Slots (> max_static_seconds without cut/B-roll)
    existing_events = [
        *project.segment_timeline_starts(),
        *[b.timeline_start for b in project.brolls],
        *[b.timeline_start + b.duration for b in project.brolls],
    ]
    windows = beats.find_visual_fatigue_windows(
        total_dur, existing_events, max_static_seconds=max_static_seconds, broll_len=broll_duration
    )
    cam_cycle = ["slow_push", "dolly_in", "orbit", "tracking"]
    for idx, (w0, w1) in enumerate(windows, 1):
        sid = f"slot_{idx:02d}_broll"
        ctx = _caption_context_at(project, w0, w1) or topic_hint or project.title
        kf = extract_kf(sid, _source_time_at_timeline(project, w0))
        cam = cam_cycle[(idx - 1) % len(cam_cycle)]
        # Alternate fullscreen B-roll and clean upper-safe-zone PiP card
        mode = "pip_card" if idx % 2 == 1 else "fullscreen"
        subj = f"Clean cinematic B-roll visual metaphor for: {ctx[:90]}"
        proposals.append(BrollSlotProposal(
            slot_id=sid,
            timeline_start=w0,
            duration=round(w1 - w0, 2),
            role="cutaway_broll",
            mode=mode,
            spoken_context=ctx,
            keyframe_path=kf,
            recommended_provider="fal",
            recommended_model="seedance/seedance-2.0",
            camera_move=cam,
            optics="clean_sharp",
            compiled_prompt=_compile_prompt(subj, camera=cam, optics="clean_sharp", has_keyframe=False),
            free_stock_query=f"{topic_hint or ctx[:40]} clean cinematic b-roll",
        ))

    plan_json = out_dir / "broll-plan.json"
    md_path = out_dir / "BROLL-STORYBOARD.md"

    payload: dict[str, Any] = {
        "project_title": project.title,
        "edited_duration": total_dur,
        "paid_api_called": False,
        "slot_count": len(proposals),
        "approval_note": "Chưa gọi bất kỳ API trả phí nào. Duyệt danh sách cảnh & chi phí trước khi sinh video AI, hoặc dùng Pexels/ảnh đồ hoạ miễn phí.",
        "slots": [asdict(p) for p in proposals],
    }
    plan_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")

    md = [
        f"# Kế hoạch B-Roll & VFX (Dry-Run — 0đ): `{project.title}`",
        "",
        "> **An toàn chi phí**: File này được sinh hoàn toàn cục bộ (`paid_api_called = false`). Không tự động tiêu tốn credits Higgsfield / fal.ai khi chưa được duyệt.",
        "",
        f"- **Thời lượng bản dựng**: `{total_dur:.2f}s`",
        f"- **Số khe cần chèn hình (chống mỏi mắt > {max_static_seconds:.1f}s)**: `{len(proposals)}`",
        "",
        "| Slot | Mốc giờ | Dài | Kiểu chèn | Lời đọc tại mốc | Gợi ý AI (Trả phí) | Gợi ý Miễn phí (Pexels / Đồ hoạ) |",
        "|---|---:|---:|---|---|---|---|",
    ]
    for p in proposals:
        md.append(
            f"| `{p.slot_id}` | `{p.timeline_start:.2f}s` | `{p.duration:.2f}s` | `{p.mode}` | "
            f"{p.spoken_context[:45] or '—'} | `{p.recommended_provider}` (`{p.recommended_model}`, `{p.camera_move}`) | `{p.free_stock_query}` |"
        )
    md.append("\n## Prompt chi tiết từng Slot\n")
    for p in proposals:
        md.append(f"### `{p.slot_id}` ({p.timeline_start:.2f}s – {p.timeline_start + p.duration:.2f}s)")
        md.append(f"- **Keyframe gốc trích sẵn**: `{p.keyframe_path or 'không có'}`")
        md.append(f"- **Prompt chuẩn hoá**: `{p.compiled_prompt}`\n")
    md_path.write_text("\n".join(md), encoding="utf-8")
    return proposals, plan_json, md_path
