"""CLI for `edit_studio`: `python -m edit_studio <command>`."""
from __future__ import annotations

import argparse
import json
import shutil
import sys
from pathlib import Path

from . import ai_broll, broll_library, cutout, exporters, renderer, studio_server, subtitles_asr, timeline
from .catalog import ROOT, AssetCatalog


def _utf8() -> None:
    for st in (sys.stdout, sys.stderr):
        try:
            st.reconfigure(encoding="utf-8", errors="replace")
        except Exception:  # noqa: BLE001
            pass


def _slug(text: str) -> str:
    s = "".join(c.lower() if c.isalnum() else "-" for c in text).strip("-")
    while "--" in s:
        s = s.replace("--", "-")
    return s[:48] or "edit"


def _load_or_build_project(args: argparse.Namespace, cat: AssetCatalog) -> timeline.EditProject:
    src = Path(args.input)
    if src.suffix.lower() == ".json":
        return timeline.EditProject.from_dict(json.loads(src.read_text(encoding="utf-8")))
    srt = Path(args.srt) if getattr(args, "srt", None) else src.with_suffix(".srt")
    script_arg = getattr(args, "script", None)
    script_txt: str | None = None
    if script_arg:
        sp = Path(script_arg)
        script_txt = sp.read_text(encoding="utf-8") if sp.is_file() else str(script_arg)
    if getattr(args, "auto_sub", False) and (not srt.is_file() or script_txt):
        prof = cat.get_profile(getattr(args, "profile", "empire-edu"))
        _, srt = subtitles_asr.generate_subtitles_for_media(
            src,
            out_srt=ROOT / "work" / f"edit-studio-{_slug(src.stem)}" / f"{src.stem}.auto.srt",
            language=getattr(args, "lang", "vi"),
            script_text=script_txt,
            caption_style=str(prof.get("caption_style", "tiktok-pop")),
        )
    return timeline.build_edit_project(
        src,
        profile=getattr(args, "profile", "empire-edu"),
        aspect=getattr(args, "aspect", "9:16"),
        reframe=getattr(args, "reframe", "cover"),
        cut_silence=not getattr(args, "no_cut_silence", False),
        srt_path=srt if srt and srt.is_file() else None,
        music_path=getattr(args, "music", "") or "",
        progress_bar=getattr(args, "progress_bar", False),
        auto_sfx=not getattr(args, "no_sfx", False),
        catalog=cat,
    )


def cmd_sfx(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    if args.query:
        items = cat.search_sfx(args.query, category=args.category)
    else:
        items = cat.list_sfx(category=args.category)
    print(f"Tìm thấy {len(items)} SFX (bảng nghe thử trình duyệt: assets/sfx/audition.html):")
    for s in items[:40]:
        print(f"  {s.id:24s} [{s.category:15s}] {s.duration:5.2f}s  gain={s.default_gain:.2f}  {s.use_case_vi}")
    return 0


def cmd_presets(_: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    print("=== EDITING PROFILES (assets/presets/editing-profiles.json) ===")
    for k, v in cat.profiles.items():
        print(f"  {k:24s} LUT={v.get('lut'):20s} caption={v.get('caption_style'):12s} {v.get('title')}")
    print("\n=== 3D COLOR LUTS (assets/luts/*.cube) ===")
    for p in cat.list_luts():
        print(f"  {p.stem:24s} -> {p.relative_to(ROOT)}")
    return 0


def cmd_plan(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    proj = _load_or_build_project(args, cat)
    slug = _slug(proj.title)
    out = Path(args.out) if args.out else (ROOT / "work" / f"edit-studio-{slug}" / "edit-project.json")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(proj.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"EDIT PROJECT: {out}")
    print(f"  Thời lượng: {proj.original_duration:.2f}s -> {proj.edited_duration:.2f}s (giảm {proj.saved_pct}%)")
    print(f"  Đoạn cắt: {len(proj.segments)} | B-roll: {len(proj.brolls)} | SFX tự động: {len(proj.sfx_cues)} | Phụ đề: {len(proj.captions)}")
    return 0


def cmd_render(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    proj = _load_or_build_project(args, cat)
    if args.lut:
        proj.lut = args.lut
    if args.caption_style:
        proj.caption_style = args.caption_style
    if getattr(args, "hook_behind", None):
        proj.hook_behind_text = args.hook_behind
    slug = _slug(proj.title)
    work_dir = Path(args.work_dir) if args.work_dir else (ROOT / "work" / f"edit-studio-{slug}")
    work_dir.mkdir(parents=True, exist_ok=True)
    (work_dir / "edit-project.json").write_text(json.dumps(proj.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8")
    out_mp4 = Path(args.out) if args.out else (ROOT / "output" / f"{slug}-pro{'.preview' if args.preview else ''}.mp4")
    mp4, qa = renderer.render_project(proj, out_mp4, work_dir, preview=args.preview, qa_sheet=args.qa_sheet, catalog=cat)
    print(f"\nOUTPUT MP4: {mp4}" + (f"\nSAFE-ZONE QA: {qa}" if qa else ""))
    return 0


def cmd_export(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    proj = _load_or_build_project(args, cat)
    slug = _slug(proj.title)
    base_dir = Path(args.out) if args.out else (ROOT / "exports" / f"{slug}-{args.format}")
    if args.format == "capcut":
        dest = exporters.export_capcut_draft(
            proj, base_dir, draft_name=args.name or f"edit-{slug}",
            install_to_capcut=args.install_capcut, catalog=cat,
        )
        print(f"CAPCUT DRAFT: {dest}")
    elif args.format == "fcpxml":
        out_f = base_dir if base_dir.suffix == ".fcpxml" else base_dir.with_suffix(".fcpxml")
        dest = exporters.export_fcpxml(proj, out_f, catalog=cat)
        print(f"FCPXML (DaVinci Resolve / Final Cut / CapCut): {dest}")
    else:
        out_f = base_dir if base_dir.suffix == ".xml" else base_dir.with_suffix(".xml")
        dest = exporters.export_premiere_xml(proj, out_f, catalog=cat)
        print(f"PREMIERE XMEML (Premiere Pro / Resolve / Kdenlive): {dest}")
    return 0


def cmd_broll_plan(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    proj = _load_or_build_project(args, cat)
    slug = _slug(proj.title)
    out_dir = Path(args.out) if args.out else (ROOT / "work" / f"edit-studio-{slug}" / "broll-plan")
    slots, jpath, mpath = ai_broll.plan_ai_broll(
        proj, out_dir, include_hook_vfx=not args.no_hook_vfx,
        max_static_seconds=args.max_static, topic_hint=args.topic or "",
    )
    print(f"B-ROLL STORYBOARD (0đ dry-run, {len(slots)} khe): {mpath}\nJSON: {jpath}")
    return 0


def cmd_montage(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    clips = [Path(c) for c in args.clips]
    proj = timeline.build_beat_montage_project(
        clips, Path(args.music), profile=args.profile,
        aspect=args.aspect, max_duration=args.duration, catalog=cat,
    )
    slug = _slug(proj.title)
    work_dir = ROOT / "work" / f"montage-{slug}"
    out_mp4 = Path(args.out) if args.out else (ROOT / "output" / f"{slug}{'.preview' if args.preview else ''}.mp4")
    mp4, _ = renderer.render_project(proj, out_mp4, work_dir, preview=args.preview, catalog=cat)
    print(f"\nBEAT MONTAGE MP4: {mp4}")
    return 0


def cmd_from_vidgen(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    proj = timeline.from_vidgen_project(
        args.project, profile=args.profile,
        xfade_transition=args.xfade, xfade_duration=args.xfade_duration, catalog=cat,
    )
    if args.lut:
        proj.lut = args.lut
    slug = _slug(proj.title)
    if args.export:
        base_dir = Path(args.out) if args.out else (ROOT / "exports" / f"{slug}-{args.export}")
        if args.export == "capcut":
            dest = exporters.export_capcut_draft(
                proj, base_dir, draft_name=f"vidgen-{slug}", install_to_capcut=args.install_capcut, catalog=cat,
            )
            print(f"CAPCUT DRAFT (tách riêng cảnh + giọng sạch + nhạc + SFX): {dest}")
        elif args.export == "fcpxml":
            dest = exporters.export_fcpxml(proj, base_dir.with_suffix(".fcpxml"), catalog=cat)
            print(f"FCPXML: {dest}")
        else:
            dest = exporters.export_premiere_xml(proj, base_dir.with_suffix(".xml"), catalog=cat)
            print(f"PREMIERE XML: {dest}")
    if args.render or not args.export:
        work_dir = ROOT / "work" / f"vidgen-polish-{slug}"
        out_mp4 = Path(args.out) if (args.out and not args.export) else (ROOT / "output" / f"{slug}.polished{'.preview' if args.preview else ''}.mp4")
        mp4, qa = renderer.render_project(proj, out_mp4, work_dir, preview=args.preview, qa_sheet=args.qa_sheet, catalog=cat)
        print(f"POLISHED MP4: {mp4}" + (f"\nSAFE-ZONE QA: {qa}" if qa else ""))
    return 0


def cmd_broll_index(args: argparse.Namespace) -> int:
    items, jpath, mpath = broll_library.index_broll_folder(
        Path(args.folder), Path(args.out) if args.out else None
    )
    print(f"ĐÃ LẬP CHỈ MỤC {len(items)} FILE B-ROLL -> {mpath}\nJSON: {jpath}")
    return 0


def cmd_mosaic(args: argparse.Namespace) -> int:
    src = Path(args.video)
    out_d = Path(args.out) if args.out else (ROOT / "work" / f"mosaic-{_slug(src.stem)}")
    sheets = broll_library.build_1fps_mosaics(src, out_d)
    print(f"ĐÃ XUẤT {len(sheets)} TẤM MOSAIC 1FPS (4x6 = 24s/tấm):")
    for sh in sheets:
        print(f"  {sh}")
    return 0


def cmd_sub(args: argparse.Namespace) -> int:
    src = Path(args.video)
    script_txt: str | None = None
    if args.script:
        sp = Path(args.script)
        script_txt = sp.read_text(encoding="utf-8") if sp.is_file() else args.script
    cues, srt_out = subtitles_asr.generate_subtitles_for_media(
        src,
        out_srt=Path(args.out) if args.out else None,
        language=args.lang,
        script_text=script_txt,
        caption_style=args.style,
        force=args.force,
    )
    print(f"SRT ({len(cues)} câu phụ đề từng chữ): {srt_out}")
    return 0


def cmd_studio(args: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    src = Path(args.input)
    if src.suffix.lower() == ".json" and src.is_file():
        pjson = src
    else:
        proj = _load_or_build_project(args, cat)
        pjson = ROOT / "work" / f"edit-studio-{_slug(proj.title)}" / "edit-project.json"
        pjson.parent.mkdir(parents=True, exist_ok=True)
        pjson.write_text(json.dumps(proj.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8")
    studio_server.run_studio_server(pjson, port=args.port, open_browser=not args.no_browser)
    return 0


def cmd_doctor(_: argparse.Namespace) -> int:
    cat = AssetCatalog(ROOT)
    ff_ok = bool(shutil.which("ffmpeg") and shutil.which("ffprobe"))
    sfx_cnt = len(cat.list_sfx())
    luts_cnt = len(cat.list_luts())
    cc_dir = exporters.detect_capcut_drafts_dir()
    cc_ver = exporters.detect_capcut_app_version()
    wh_ok = subtitles_asr.have_local_whisper()
    cut_ok = cutout.have_cutout_model()
    print(f"[{'OK' if ff_ok else '!!'}] FFmpeg + FFprobe")
    print(f"[{'OK' if sfx_cnt >= 60 else '!!'}] Kho SFX Studio CC0/MIT: {sfx_cnt} file WAV 48kHz Stereo (assets/sfx/audition.html)")
    print(f"[{'OK' if luts_cnt >= 6 else '!!'}] Bộ 3D LUTs (.cube): {luts_cnt} preset màu (assets/luts/)")
    print(f"[{'OK' if wh_ok else '--'}] Auto-Sub Whisper-v3-Turbo GPU Offline (0đ): {'Sẵn sàng (' + str(subtitles_asr.LOCAL_WHISPER_DIR) + ')' if wh_ok else 'chưa cài'}")
    print(f"[{'OK' if cut_ok else '--'}] AI Subject Cutout (Chữ Sau Lưng Người Nói): {'Sẵn sàng (assets/models/u2netp.onnx)' if cut_ok else 'chưa tải'}")
    print(f"[{'OK' if cc_dir else '--'}] CapCut Desktop nội bộ: {'v' + cc_ver + ' -> ' + str(cc_dir) if cc_dir else 'chưa cài (vẫn xuất được FCPXML/XMEML)'}")
    return 0 if (ff_ok and sfx_cnt > 0) else 1


def main(argv: list[str] | None = None) -> int:
    _utf8()
    p = argparse.ArgumentParser(prog="edit_studio", description="Pro TikTok Video Editing, SFX Choreography & NLE Exporter")
    sub = p.add_subparsers(dest="cmd", required=True)

    s_sfx = sub.add_parser("sfx", help="tra cứu & tìm kiếm kho 73 SFX 48kHz Stereo")
    s_sfx.add_argument("query", nargs="?", default="")
    s_sfx.add_argument("--category", help="lọc theo nhóm (transitions, impacts, risers, pops_clicks, ...)")
    s_sfx.set_defaults(fn=cmd_sfx)

    sub.add_parser("presets", help="liệt kê Editing Profiles & 3D LUTs (.cube)").set_defaults(fn=cmd_presets)
    sub.add_parser("doctor", help="kiểm tra tài nguyên & môi trường edit_studio").set_defaults(fn=cmd_doctor)

    def _common_proj_args(sp: argparse.ArgumentParser) -> None:
        sp.add_argument("input", help="file video (.mp4/.mov) hoặc file edit-project.json")
        sp.add_argument("--profile", default="empire-edu", help="empire-edu | hormozi-fast | dan-koe-minimal | vox-explainer | higgsfield-cinema-hook")
        sp.add_argument("--aspect", default="9:16", choices=["9:16", "16:9", "1:1"])
        sp.add_argument("--reframe", default="cover", choices=["cover", "blur", "keep"])
        sp.add_argument("--srt", help="file .srt phụ đề có sẵn")
        sp.add_argument("--auto-sub", action="store_true", help="tự nghe giọng nói trong video bằng Whisper GPU Offline (0đ) để tạo phụ đề từng chữ")
        sp.add_argument("--script", help="văn bản lời chuẩn (.txt hoặc chuỗi) để giữ đúng 100%% chính tả tên riêng khi căn phụ đề")
        sp.add_argument("--lang", default="vi", help="ngôn ngữ auto-sub (mặc định vi, hoặc auto/en)")
        sp.add_argument("--music", help="tên hoặc đường dẫn nhạc nền")
        sp.add_argument("--no-cut-silence", action="store_true")
        sp.add_argument("--no-sfx", action="store_true")
        sp.add_argument("--progress-bar", action="store_true")

    s_plan = sub.add_parser("plan", help="phân tích video thô -> tạo edit-project.json (kèm auto-SFX & xfade)")
    _common_proj_args(s_plan)
    s_plan.add_argument("--out", help="file JSON đầu ra")
    s_plan.set_defaults(fn=cmd_plan)

    s_ren = sub.add_parser("render", help="render video hoàn chỉnh (LUT + xfade + PiP B-roll + ASS + 48kHz SFX)")
    _common_proj_args(s_ren)
    s_ren.add_argument("--lut", help="ghi đè LUT .cube")
    s_ren.add_argument("--caption-style", choices=list(timeline.CAPTION_STYLES))
    s_ren.add_argument("--hook-behind", help="chữ lớn đặt SAU LƯNG người nói ở 2.4s đầu (AI Subject Cutout)")
    s_ren.add_argument("--work-dir")
    s_ren.add_argument("--out")
    s_ren.add_argument("--preview", action="store_true")
    s_ren.add_argument("--qa-sheet", action="store_true", help="xuất ảnh kiểm tra vùng an toàn TikTok")
    s_ren.set_defaults(fn=cmd_render)

    s_exp = sub.add_parser("export", help="xuất timeline đa lớp sang CapCut Desktop v9, DaVinci Resolve (.fcpxml) hoặc Premiere (.xml)")
    _common_proj_args(s_exp)
    s_exp.add_argument("--format", default="capcut", choices=["capcut", "fcpxml", "xml"])
    s_exp.add_argument("--name", help="tên bản nháp trong CapCut")
    s_exp.add_argument("--install-capcut", action="store_true", help="chép thẳng bản nháp mới vào thư mục CapCut Desktop trên máy")
    s_exp.add_argument("--out")
    s_exp.set_defaults(fn=cmd_export)

    s_br = sub.add_parser("broll-plan", help="lên danh sách khe B-roll & prompt Higgsfield/Seedance (0đ dry-run)")
    _common_proj_args(s_br)
    s_br.add_argument("--max-static", type=float, default=4.0)
    s_br.add_argument("--no-hook-vfx", action="store_true")
    s_br.add_argument("--topic", help="gợi ý chủ đề video")
    s_br.add_argument("--out")
    s_br.set_defaults(fn=cmd_broll_plan)

    s_mon = sub.add_parser("montage", help="dựng montage tự động cắt đúng nhịp trống (beat) của nhạc")
    s_mon.add_argument("clips", nargs="+", help="danh sách clip/ảnh")
    s_mon.add_argument("--music", required=True, help="file nhạc để bắt beat")
    s_mon.add_argument("--profile", default="higgsfield-cinema-hook")
    s_mon.add_argument("--aspect", default="9:16", choices=["9:16", "16:9", "1:1"])
    s_mon.add_argument("--duration", type=float, default=12.0)
    s_mon.add_argument("--preview", action="store_true")
    s_mon.add_argument("--out")
    s_mon.set_defaults(fn=cmd_montage)

    s_vg = sub.add_parser("from-vidgen", help="nối thẳng project của vidgen sang hậu kỳ LUT/xfade/SFX hoặc xuất nháp đa track CapCut/Premiere")
    s_vg.add_argument("project", help="projects/<slug>/project.json hoặc tên <slug>")
    s_vg.add_argument("--profile", default="empire-edu")
    s_vg.add_argument("--lut", help="ghi đè LUT .cube")
    s_vg.add_argument("--xfade", default="cut", choices=list(timeline.XFADE_TRANSITIONS))
    s_vg.add_argument("--xfade-duration", type=float, default=0.22)
    s_vg.add_argument("--export", choices=["capcut", "fcpxml", "xml"], help="xuất thẳng timeline đa lớp sang phần mềm dựng")
    s_vg.add_argument("--install-capcut", action="store_true", help="chép thẳng bản nháp vào CapCut Desktop trên máy")
    s_vg.add_argument("--render", action="store_true", help="render hậu kỳ ra MP4 mới")
    s_vg.add_argument("--qa-sheet", action="store_true", help="xuất ảnh kiểm vùng an toàn TikTok")
    s_vg.add_argument("--preview", action="store_true")
    s_vg.add_argument("--out")
    s_vg.set_defaults(fn=cmd_from_vidgen)

    s_bi = sub.add_parser("broll-index", help="quét thư mục clip/ảnh cá nhân 1 lần -> lập kho B-roll có ảnh lưới 3x2 để AI tra cứu")
    s_bi.add_argument("folder", help="thư mục chứa clip quay sẵn / ảnh B-roll")
    s_bi.add_argument("--out", help="thư mục lưu chỉ mục")
    s_bi.set_defaults(fn=cmd_broll_index)

    s_ms = sub.add_parser("mosaic", help="trích lưới khung hình 1fps (4x6 = 24 giây/ảnh) để AI đọc toàn bộ diễn biến video")
    s_ms.add_argument("video", help="file video cần soi")
    s_ms.add_argument("--out", help="thư mục lưu ảnh mosaic")
    s_ms.set_defaults(fn=cmd_mosaic)

    s_sub = sub.add_parser("sub", help="tự nghe video/audio bằng Whisper GPU Offline (0đ) -> xuất phụ đề .srt chuẩn từng chữ")
    s_sub.add_argument("video", help="file video hoặc audio (.mp4/.mov/.mp3/.wav)")
    s_sub.add_argument("--out", help="file .srt đầu ra (mặc định <video>.srt)")
    s_sub.add_argument("--script", help="văn bản lời chuẩn (.txt hoặc chuỗi) để ép đúng 100%% chính tả/công thức")
    s_sub.add_argument("--lang", default="vi", help="vi | en | auto")
    s_sub.add_argument("--style", default="tiktok-pop", choices=list(timeline.CAPTION_STYLES))
    s_sub.add_argument("--force", action="store_true", help="bỏ qua cache nhận diện giọng nói")
    s_sub.set_defaults(fn=cmd_sub)

    s_stu = sub.add_parser("studio", help="mở Bàn Dựng Live Timeline 2 chiều trên trình duyệt (0s nghe thử SFX + Sóng âm + Kéo thả + Tự nhảy khi AI sửa)")
    _common_proj_args(s_stu)
    s_stu.add_argument("--port", type=int, default=8765)
    s_stu.add_argument("--no-browser", action="store_true")
    s_stu.set_defaults(fn=cmd_studio)

    ns = p.parse_args(argv)
    return ns.fn(ns)
