"""Command line: python -m vidgen <command>."""
from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
from pathlib import Path

from . import env

ROOT = Path(__file__).resolve().parent.parent


def _utf8_console() -> None:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:  # noqa: BLE001
            pass


def _errors():
    from .compose import ComposeError
    from .edit import EditError
    from .providers import ProviderError
    from .render import RenderError
    from .spec import SpecError
    from .tts import TTSError
    return (SpecError, ComposeError, RenderError, TTSError, EditError, ProviderError)


def cmd_build(args: argparse.Namespace) -> int:
    if getattr(args, "dry_run", False):
        return cmd_plan(args)
    from .build import build
    only = {s.strip() for s in (args.scene or "").split(",") if s.strip()} or None
    try:
        result = build(Path(args.project), preview=args.preview, force=args.force, only_scenes=only)
    except _errors() as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    print(f"\nOUTPUT: {result.mp4}\nSRT: {result.srt}\nDURATION: {result.duration:.1f}s  SCENES: {result.scenes}")
    if result.warnings:
        print("WARNINGS:\n" + "\n".join(result.warnings))
    return 0


def cmd_plan(args: argparse.Namespace) -> int:
    """Preflight dry-run: inspect cached vs uncached TTS, AI images, AI videos, and paid API calls without touching network."""
    from dataclasses import asdict
    from .plan import plan_project
    try:
        p = plan_project(Path(args.project))
    except _errors() as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    if getattr(args, "json", False):
        print(json.dumps(asdict(p), ensure_ascii=False, indent=2))
    else:
        print(p.format_report())
    return 0


def cmd_hooks(args: argparse.Namespace) -> int:
    """Build base project + all opening hook variants (`hook_variants` in project.json)."""
    if getattr(args, "dry_run", False):
        return cmd_plan(args)
    from .hooks import build_hook_variants
    try:
        results = build_hook_variants(Path(args.project), preview=args.preview, force=args.force)
    except _errors() as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    print(f"\nHOÀN TẤT {len(results)} BẢN HOOK A/B:")
    for r in results:
        print(f"  {r.mp4} ({r.duration:.1f}s)")
    return 0


def cmd_edit(args: argparse.Namespace) -> int:
    """Auto-edit a raw talking-head / screen / AI clip: cut dead air, punch-in, reframe 9:16, burn TikTok captions."""
    from . import audio
    from .edit import EditPlan, create_edit_plan, render_edit
    from .spec import slugify
    try:
        src = Path(args.video)
        slug = slugify(src.stem)
        work_dir = Path(args.work_dir) if args.work_dir else (ROOT / "work" / f"edit-{slug}")
        work_dir.mkdir(parents=True, exist_ok=True)
        plan_file = Path(args.from_plan) if args.from_plan else (work_dir / "edit-plan.json")
        if args.from_plan:
            plan = EditPlan.from_dict(json.loads(plan_file.read_text(encoding="utf-8")))
        else:
            plan = create_edit_plan(
                src,
                cut_silence=not args.no_cut_silence,
                noise_db=args.silence_db,
                min_silence=args.min_silence,
                keep_pad=args.keep_pad,
                punch_in=not args.no_punch_in,
                punch_zoom=args.punch_zoom,
                aspect=args.aspect,
                reframe=args.reframe,
            )
            plan_file.write_text(json.dumps(plan.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"PLAN: {plan_file}  ({len(plan.segments)} đoạn, {plan.original_duration:.1f}s -> {plan.edited_duration:.1f}s, giảm {plan.saved_pct}%)")
        if args.plan_only:
            return 0
        out_mp4 = Path(args.out) if args.out else (ROOT / "output" / f"{slug}-edited{'.preview' if args.preview else ''}.mp4")
        script_txt: str | None = None
        if args.script:
            sp = Path(args.script)
            script_txt = sp.read_text(encoding="utf-8") if sp.is_file() else args.script
        music = audio.pick_music(ROOT / "assets" / "music", args.music, args.mood, slug)
        mp4, srt = render_edit(
            plan, out_mp4, work_dir,
            srt_path=Path(args.srt) if args.srt else None,
            script_text=script_txt,
            caption_style=args.caption_style,
            master_voice=not args.no_master,
            music_path=music,
            music_volume=args.music_volume,
            sfx=not args.no_sfx,
            preview=args.preview,
        )
    except (_errors(), FileNotFoundError) as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    print(f"\nOUTPUT: {mp4}" + (f"\nSRT: {srt}" if srt else ""))
    return 0


def cmd_dissect(args: argparse.Namespace) -> int:
    """Reverse-engineer a reference MP4 into cut points, pacing stats, contact sheet, and EDIT-ANATOMY.md."""
    from .dissect import dissect_video
    try:
        rep = dissect_video(
            Path(args.video),
            out_dir=Path(args.out) if args.out else None,
            threshold=args.threshold,
            max_beats=args.max_beats,
        )
    except (_errors(), FileNotFoundError) as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    print(f"\nBEAT SHEET: {rep.markdown_path}")
    if rep.contact_sheet:
        print(f"CONTACT SHEET: {rep.contact_sheet}")
    print(f"JSON: {rep.json_path}")
    print(f"SUMMARY: {rep.width}x{rep.height} ({rep.aspect_guess}) | {rep.duration:.1f}s | mode={rep.edit_mode} | cuts={rep.hard_cuts} ({rep.cuts_per_minute}/min)")
    return 0


def cmd_qa(args: argparse.Namespace) -> int:
    """Run automated safe-zone + text-density + text-text + text-illustration collision QA across timeline & responsive widths."""
    from .qa import run_qa
    widths = [int(x) for x in args.widths.split(",") if x.strip()] if args.widths else None
    fracs = tuple(float(x) for x in args.at.split(",") if x.strip())
    check_density = False if getattr(args, "allow_dense_text", False) else None
    try:
        rep = run_qa(Path(args.project), fracs=fracs, widths=widths, check_shapes=not args.no_shapes, check_density=check_density,
                     readtime=not args.no_readtime, read_cps=args.read_cps, read_pad=args.read_pad,
                     read_min=args.read_min, strict_read=args.strict_read, every_frame=args.every_frame)
    except (_errors(), FileNotFoundError) as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    if rep.contact_sheet:
        print(f"SHEET: {rep.contact_sheet}")
    for sc in rep.scenes:
        for iss in sc.issues:
            print(f"  FAIL [{sc.id}] {iss}")
        for w in sc.warnings:
            print(f"  WARN [{sc.id}] {w}")
    return 0 if rep.ok else 1


def cmd_scaffold(args: argparse.Namespace) -> int:
    """Scaffold a new ready-to-build gen-video project."""
    from .scaffold import scaffold_project
    try:
        pfile = scaffold_project(args.slug, mode=args.mode, title=args.title)
    except (ValueError, FileExistsError) as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    print(f"ĐÃ TẠO PROJECT: {pfile}\n  - Sửa kịch bản/hình minh họa trong {pfile.parent}\n  - Chạy: .venv\\Scripts\\python -m vidgen compose {pfile} && .venv\\Scripts\\python -m vidgen qa {pfile}")
    return 0


def cmd_batch(args: argparse.Namespace) -> int:
    """Build every projects/*/project.json (or the given directory) in sequence."""
    from .build import build
    base = Path(args.dir) if args.dir else ROOT / "projects"
    files = sorted(base.rglob("project.json"))
    if not files:
        print(f"Không thấy project.json nào trong {base}")
        return 1
    failed = []
    for f in files:
        print(f"\n=== {f.parent.name} ===")
        try:
            r = build(f, preview=args.preview, force=args.force)
            print(f"OK {r.mp4} ({r.duration:.0f}s)")
        except _errors() as exc:
            failed.append(f.parent.name)
            print(f"LỖI {f.parent.name}: {exc}", file=sys.stderr)
    print(f"\nHoàn tất {len(files) - len(failed)}/{len(files)}" + (f", lỗi: {', '.join(failed)}" if failed else ""))
    return 1 if failed else 0


def cmd_compose(args: argparse.Namespace) -> int:
    """Voice + timeline + media + scene HTML only (no render). Prints the scene html paths for `snap`."""
    from .build import prepare
    try:
        prep = prepare(Path(args.project))
    except _errors() as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    print(f"\nTOTAL: {prep.total:.1f}s")
    if prep.project.renderer == "remotion":
        print(f"REMOTION PROPS: {prep.work / 'remotion' / 'props.json'}")
        return 0
    for t in prep.timeline:
        print(f"  {t.id:10s} start={t.start:6.2f}s dur={t.duration:5.2f}s  {prep.scene_htmls[t.id]}")
    return 0


def cmd_music(args: argparse.Namespace) -> int:
    out_dir = ROOT / "assets" / "music"
    if args.action == "add":
        if not args.file:
            print("music add <file> [--mood calm|news|tech|...]")
            return 1
        src = Path(args.file)
        if not src.exists():
            print(f"không thấy {src}")
            return 1
        out_dir.mkdir(parents=True, exist_ok=True)
        name = (f"{args.mood}-" if args.mood and not src.stem.lower().startswith(args.mood.lower()) else "") + src.name
        shutil.copyfile(src, out_dir / name)
        print(f"đã thêm {out_dir / name}")
        return 0
    if args.action == "list":
        from .audio import list_music
        for p in list_music(out_dir):
            print(f"  {p.name}")
        return 0
    from .audio import synth_music
    for kind in ("calm", "news", "tech"):
        print(f"  {synth_music(kind, out_dir)}")
    print("Nhạc mẫu đã tạo. Thay bằng nhạc CC0 chất lượng cao khi có (xem assets/music/README.md).")
    return 0


def cmd_lemo(args: argparse.Namespace) -> int:
    """External Lemo-Opuscar library: style index, sampled-instrument scoring, sample-pack downloads."""
    from . import lemo
    try:
        if args.action == "setup":
            print(f"LEMO: {lemo.setup()}")
            return 0
        if args.action == "where":
            lib = lemo.find_library(required=False)
            print(lib if lib else f"chưa có (mặc định sẽ clone vào {lemo.default_home()})")
            return 0 if lib else 1
        if args.action == "styles":
            rows = lemo.list_styles(query=" ".join(args.args) or None)
            if args.json:
                print(json.dumps(rows, ensure_ascii=False, indent=2))
            else:
                for d in rows:
                    flag = " ✦cần-ảnh-AI" if d.get("needs") else ""
                    print(f"  {d['slug']:24} {d.get('category_en', ''):24} {', '.join(d.get('uses', []))}{flag}")
                print(f"{len(rows)} style · đọc: <lib>/styles/<slug>/STYLE.md")
            return 0
        if args.action == "instruments":
            rows = lemo.list_instruments(family=args.family)
            if args.json:
                print(json.dumps(rows, ensure_ascii=False, indent=2))
            else:
                for r in rows:
                    print(f"  {'✓' if r['installed'] else '·'} {r['name']:18} {r['pack']:10} {r['licence']:9} {r['desc']}")
            return 0
        if args.action == "fetch":
            if not args.args:
                print(f"cần tên gói: {', '.join(lemo.INSTRUMENT_LIBS)} (hoặc all)", file=sys.stderr)
                return 2
            names = list(lemo.INSTRUMENT_LIBS) if args.args == ["all"] else args.args
            lemo.fetch_instruments(names)
            return 0
        if args.action == "score":
            if len(args.args) != 1:
                print("vidgen lemo score <score.json> [-o music.wav]", file=sys.stderr)
                return 2
            src = Path(args.args[0])
            out = Path(args.out) if args.out else src.with_suffix(".wav")
            lemo.render_score(src, out, fetch=not args.no_fetch)
            return 0
    except (lemo.LemoError, FileNotFoundError, ValueError, KeyError, RuntimeError) as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    return 2


def cmd_templates(_: argparse.Namespace) -> int:
    from .compose import list_templates
    groups: dict[str, list] = {}
    for name, meta in list_templates():
        groups.setdefault(name.split("/")[0], []).append((name, meta))
    for group, items in groups.items():
        print(f"\n[{group}]")
        for name, meta in items:
            kinds = ",".join(meta.get("kinds", []))
            print(f"  {name:26s} {meta.get('title', '')}\n{'':28s}{meta.get('description', '')}\n{'':28s}kinds: {kinds}")
    print(f"\n  {'creative':26s} Claude tự viết HTML từng cảnh (skills/gen-video/references/creative-contract.md)")
    print(f"  {'empire/remotion':26s} Empire motion graphics React; đặt renderer='remotion' (docs/REMOTION.md)")
    return 0


def cmd_voices(_: argparse.Namespace) -> int:
    from .tts import EDGE_VI_VOICES, FPT_VOICES, GEMINI_VOICES, OPENAI_VOICES
    print("edge (miễn phí, không cần key, có mốc thời gian từng từ):")
    for name, desc in EDGE_VI_VOICES.items():
        print(f"  {name:24s} {desc}")
    print("\ngemini (cần GEMINI_API_KEY; voice.style = chỉ dẫn giọng điệu):")
    print("  " + ", ".join(GEMINI_VOICES))
    print("\nopenai (cần OPENAI_API_KEY, model gpt-4o-mini-tts; voice.style = instructions):")
    print("  " + ", ".join(OPENAI_VOICES))
    print("\nfpt (cần FPT_API_KEY, giọng vùng miền tiếng Việt):")
    for name, desc in FPT_VOICES.items():
        print(f"  {name:24s} {desc}")
    print('\nproject.json: "voice": {"provider": "gemini", "name": "Kore", "style": "Đọc như MC bản tin, rõ ràng, ấm"}')
    return 0


def cmd_new_template(args: argparse.Namespace) -> int:
    """Scaffold templates/<group>/<name> from an existing template."""
    from .compose import TEMPLATES_DIR, template_dir
    src = template_dir(args.source)
    dest = TEMPLATES_DIR / Path(*args.name.split("/"))
    if dest.exists():
        print(f"{dest} đã tồn tại")
        return 1
    shutil.copytree(src, dest)
    meta_path = dest / "template.json"
    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    meta["name"] = args.name
    meta["title"] = args.title or args.name
    meta["description"] = args.description or f"Tạo từ {args.source}. Sửa CSS/JS trong template.html theo phong cách riêng."
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Đã tạo {dest}\n  - sửa {dest / 'template.html'} (giữ <!--VIDGEN_HEAD--> và các case theo kind)\n"
          f"  - cập nhật {meta_path}\n  - thử: python -m vidgen compose projects/<slug>/project.json rồi snap")
    return 0


def cmd_doctor(_: argparse.Namespace) -> int:
    ok = True

    def check(label: str, good: bool, hint: str = "") -> None:
        nonlocal ok
        ok &= good
        print(f"[{'OK' if good else '!!'}] {label}" + ("" if good else f"  -> {hint}"))

    check("ffmpeg + ffprobe", bool(shutil.which("ffmpeg") and shutil.which("ffprobe")), "cài ffmpeg và thêm vào PATH (winget install Gyan.FFmpeg)")
    browsers = [p for p in (
        Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Microsoft/Edge/Application/msedge.exe",
        Path(os.environ.get("LOCALAPPDATA", "")) / "ms-playwright",
    ) if p.exists()]
    check("Chrome / Edge / bundled Chromium", bool(browsers) or sys.platform != "win32", "cài Google Chrome hoặc chạy: python -m playwright install chromium")
    try:
        import playwright  # noqa: F401
        check("playwright (python)", True)
    except ImportError:
        check("playwright (python)", False, "pip install -r requirements.txt")
    try:
        import edge_tts  # noqa: F401
        check("edge-tts", True)
    except ImportError:
        check("edge-tts", False, "pip install -r requirements.txt")
    shared = ROOT / "templates" / "_shared"
    check("fonts (Be Vietnam Pro, Playfair, Patrick Hand)", (shared / "fonts" / "PatrickHand-Regular.ttf").exists(), "python -m vidgen setup")
    check("world.js + icons.js", (shared / "world.js").exists() and (shared / "icons.js").exists(), "python -m vidgen setup")
    music = list((ROOT / "assets" / "music").glob("*.mp3")) if (ROOT / "assets" / "music").exists() else []
    print(f"[{'OK' if music else '--'}] nhạc nền: {len(music)} file trong assets/music" + ("" if music else "  (python -m vidgen music để tạo nhạc mẫu)"))
    from .render import pick_encoder
    print(f"[OK] encoder video: {pick_encoder()}" + ("  (GPU NVENC, render nhanh)" if pick_encoder() == "h264_nvenc" else "  (CPU; có GPU NVIDIA sẽ tự dùng NVENC)"))
    for key, note in (("PEXELS_API_KEY", "ảnh/video nền tự động, key miễn phí tại pexels.com/api"),
                      ("PIXABAY_API_KEY", "nguồn ảnh/video stock thứ hai, key miễn phí tại pixabay.com/api/docs"),
                      ("GEMINI_API_KEY", "giọng đọc Gemini + ảnh AI Gemini, tuỳ chọn"),
                      ("OPENAI_API_KEY", "giọng đọc OpenAI + ảnh gpt-image-1 + Whisper, tuỳ chọn"),
                      ("FPT_API_KEY", "giọng đọc FPT.AI tiếng Việt, tuỳ chọn")):
        print(f"[{'OK' if env.get(key) else '--'}] {key}" + ("" if env.get(key) else f"  ({note})"))
    from . import providers
    hf_ok = bool(providers.higgsfield_auth_header())
    fal_ok = bool(providers.fal_auth_header())
    hf_cli = bool(shutil.which("higgsfield"))
    print(f"[{'OK' if hf_ok else '--'}] HIGGSFIELD API (HF_KEY / HF_API_KEY+SECRET)"
          + ("  (hỗ trợ Soul V2, DoP, Kling, Seedance, Wan, Katana)" if hf_ok else "  (tuỳ chọn, trả phí khi dùng video_prompt provider='higgsfield')"))
    print(f"[{'OK' if hf_cli else '--'}] higgsfield CLI" + ("" if hf_cli else "  (tuỳ chọn: npm i -g @higgsfield/cli hoặc dùng MCP https://mcp.higgsfield.ai/mcp)"))
    print(f"[{'OK' if fal_ok else '--'}] FAL_KEY (fal.ai Queue)" + ("" if fal_ok else "  (tuỳ chọn, trả phí khi dùng video_prompt provider='fal')"))
    print("\nSẵn sàng." if ok else "\nCần xử lý các mục [!!] ở trên.")
    return 0 if ok else 1


FONT_FILES = {
    "BeVietnamPro-Regular.ttf": "bevietnampro/BeVietnamPro-Regular.ttf",
    "BeVietnamPro-Medium.ttf": "bevietnampro/BeVietnamPro-Medium.ttf",
    "BeVietnamPro-SemiBold.ttf": "bevietnampro/BeVietnamPro-SemiBold.ttf",
    "BeVietnamPro-Bold.ttf": "bevietnampro/BeVietnamPro-Bold.ttf",
    "BeVietnamPro-ExtraBold.ttf": "bevietnampro/BeVietnamPro-ExtraBold.ttf",
    "BeVietnamPro-Black.ttf": "bevietnampro/BeVietnamPro-Black.ttf",
    "PlayfairDisplay[wght].ttf": "playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf",
    "PlayfairDisplay-Italic[wght].ttf": "playfairdisplay/PlayfairDisplay-Italic%5Bwght%5D.ttf",
    "PatrickHand-Regular.ttf": "patrickhand/PatrickHand-Regular.ttf",
    "Pangolin-Regular.ttf": "pangolin/Pangolin-Regular.ttf",
}


def cmd_setup(_: argparse.Namespace) -> int:
    import urllib.request
    fonts = ROOT / "templates" / "_shared" / "fonts"
    fonts.mkdir(parents=True, exist_ok=True)
    for name, rel in FONT_FILES.items():
        dest = fonts / name
        if dest.exists() and dest.stat().st_size > 10_000:
            continue
        url = f"https://github.com/google/fonts/raw/main/ofl/{rel}"
        print(f"tải font {name} ...")
        try:
            urllib.request.urlretrieve(url, dest)  # noqa: S310
        except Exception as exc:  # noqa: BLE001
            print(f"  không tải được ({exc}); template sẽ dùng font hệ thống")
    (ROOT / "assets" / "music").mkdir(parents=True, exist_ok=True)
    (ROOT / "output").mkdir(exist_ok=True)
    print("Setup xong. Chạy: python -m vidgen doctor")
    return 0


def cmd_tts(args: argparse.Namespace) -> int:
    from .tts import synthesize
    out = ROOT / "work" / "_tts-cache"
    r = synthesize(args.text, args.voice, out, rate=args.rate, provider=args.provider, style=args.style)
    print(f"{r.audio}  {r.duration:.2f}s  words={len(r.words)}  boundaries={r.boundaries}")
    for w in r.words[:12]:
        print(f"  {w.t0:6.2f}-{w.t1:6.2f} {w.text}")
    return 0


def cmd_snap(args: argparse.Namespace) -> int:
    """Screenshot a composed scene html at time t (for checking a design without a full render)."""
    from .render import Renderer
    html = Path(args.html)
    out = Path(args.out) if args.out else html.with_suffix(f".t{args.t:.1f}.png")
    with Renderer(args.width, args.height, 30) as r:
        r.snapshot(html, args.t, out)
    print(out)
    return 0


def cmd_judge(args: argparse.Namespace) -> int:
    """Gemini listens to / watches a file (audio or mp4) and reports; with --ref it A/B compares against a reference."""
    from .judge import JudgeError, compare, describe
    try:
        if args.ref:
            print(compare(Path(args.ref), Path(args.file), args.note or ""))
        else:
            print(describe(Path(args.file), args.note or ""))
    except JudgeError as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    return 0


def cmd_bench(args: argparse.Namespace) -> int:
    """Build one project with several templates and have Gemini score the visuals vs tramai.net references."""
    from .bench import bench
    templates = [t.strip() for t in args.templates.split(",") if t.strip()]
    project = Path(args.project) if args.project else ROOT / "projects" / "showcase-story" / "project.json"
    voice = None
    if args.voice:
        prov, _, name = args.voice.partition(":")
        voice = {"provider": prov, "name": name or "auto"}
    results = bench(templates, project, preview=args.preview, pause=args.pause, voice=voice,
                    render_only=args.render_only, judge_model=args.judge_model)
    print("\nKẾT QUẢ (chuẩn = 10):")
    for r in results:
        print(f"  {r.template:28s} {('%.1f' % r.score) if r.score is not None else '  ?'}   {r.mp4.name if r.mp4.name else ''}")
    print("Chi tiết: output/bench/<template>.md")
    return 0


def cmd_shot(args: argparse.Namespace) -> int:
    from .assets import screenshot_website
    out = Path(args.out) if args.out else ROOT / "work" / "site.png"
    print(screenshot_website(args.url, out, width=args.width))
    return 0


def cmd_ui(args: argparse.Namespace) -> int:
    """Mở giao diện Web Studio Hub tích hợp cả 3 phân hệ (vidgen + voice_studio + edit_studio)."""
    from media_common.proc import run_tied
    cmd = [sys.executable, "-m", "studio_hub", "--host", args.host, "--port", str(args.port)]
    if args.no_browser:
        cmd.append("--no-browser")
    return run_tied(cmd, cwd=ROOT)


def main(argv: list[str] | None = None) -> int:
    _utf8_console()
    p = argparse.ArgumentParser(prog="vidgen", description="idea/script/raw-video -> voice-over & edited TikTok video")
    sub = p.add_subparsers(dest="cmd", required=True)

    b = sub.add_parser("build", help="dựng video từ project.json")
    b.add_argument("project")
    b.add_argument("--preview", action="store_true", help="render nhanh, độ phân giải một nửa, 12 fps")
    b.add_argument("--force", action="store_true", help="bỏ cache render")
    b.add_argument("--scene", help="chỉ render một số cảnh cụ thể (phẩy ngăn cách, ví dụ: hook,stat)")
    b.add_argument("--dry-run", action="store_true", help="chỉ kiểm tra kế hoạch cache/API, không gọi mạng hay render")
    b.set_defaults(fn=cmd_build)

    pl = sub.add_parser("plan", help="kiểm tra trước các lượt gọi TTS / ảnh AI / video AI & chi phí (không gọi mạng)")
    pl.add_argument("project")
    pl.add_argument("--json", action="store_true", help="xuất JSON cho agent")
    pl.set_defaults(fn=cmd_plan)

    qa = sub.add_parser("qa", help="kiểm tự động đè chữ-chữ, chữ-hình, mật độ chữ (chống tràn chữ) và vùng an toàn TikTok")
    qa.add_argument("project")
    qa.add_argument("--at", default="0.02,0.18,0.42,0.70,0.94", help="tỷ lệ thời gian kiểm trong mỗi cảnh")
    qa.add_argument("--widths", help="kiểm thêm các chiều rộng responsive (ví dụ: 320,360,736)")
    qa.add_argument("--every-frame", action="store_true",
                    help="kiểm va chạm từng khung ở FPS dự án trên mọi chiều rộng, chỉ chụp ảnh tại --at")
    qa.add_argument("--no-shapes", action="store_true", help="chỉ kiểm chữ-chữ và khung, bỏ qua chữ-hình")
    qa.add_argument("--allow-dense-text", action="store_true", help="bỏ qua giới hạn số từ tối đa trên sân khấu (mặc định bật cho bespoke)")
    qa.add_argument("--no-readtime", action="store_true", help="bỏ kiểm thời gian đọc chữ (chữ biến mất trước khi kịp đọc)")
    qa.add_argument("--strict-read", action="store_true", help="coi chữ hiện quá ngắn là FAIL thay vì WARN")
    qa.add_argument("--read-cps", type=float, default=15.0, help="tốc độ đọc, ký tự/giây (mặc định 15)")
    qa.add_argument("--read-pad", type=float, default=0.5, help="giây cộng thêm cho mỗi khối chữ (mặc định 0.5)")
    qa.add_argument("--read-min", type=float, default=0.8, help="thời gian hiện tối thiểu, giây (mặc định 0.8)")
    qa.set_defaults(fn=cmd_qa)

    sc = sub.add_parser("scaffold", help="khởi tạo nhanh bộ khung project tự làm gen-video mới (mặc định: bespoke tự do)")
    sc.add_argument("slug", help="tên slug hoặc tiêu đề ngắn")
    from .scaffold import MODES
    sc.add_argument("--mode", default="bespoke", choices=MODES)
    sc.add_argument("--title", help="tiêu đề hiển thị")
    sc.set_defaults(fn=cmd_scaffold)

    hk = sub.add_parser("hooks", help="dựng nhiều biến thể mở đầu A/B (hook_variants) tái dùng phần thân")
    hk.add_argument("project")
    hk.add_argument("--preview", action="store_true")
    hk.add_argument("--force", action="store_true")
    hk.add_argument("--dry-run", action="store_true")
    hk.set_defaults(fn=cmd_hooks)

    ed = sub.add_parser("edit", help="tự động edit video thô kiểu TikTok: cắt khoảng lặng, punch-in, 9:16, phụ đề động")
    ed.add_argument("video", help="đường dẫn video nguồn (.mp4/.mov/.webm)")
    ed.add_argument("--out", help="file MP4 đầu ra (mặc định output/<slug>-edited.mp4)")
    ed.add_argument("--work-dir", help="thư mục trung gian")
    ed.add_argument("--plan-only", action="store_true", help="chỉ xuất edit-plan.json để xem/chỉnh trước khi render")
    ed.add_argument("--from-plan", help="dựng từ file edit-plan.json đã chỉnh sửa")
    ed.add_argument("--no-cut-silence", action="store_true", help="giữ nguyên khoảng lặng")
    ed.add_argument("--silence-db", type=float, default=-38.0, help="ngưỡng phát hiện im lặng dB (mặc định -38)")
    ed.add_argument("--min-silence", type=float, default=0.45, help="độ dài khoảng lặng tối thiểu để cắt (giây)")
    ed.add_argument("--keep-pad", type=float, default=0.12, help="khoảng đệm tự nhiên giữ lại hai đầu câu (giây)")
    ed.add_argument("--no-punch-in", action="store_true", help="tắt tự động zoom nhẹ che vết cắt jump-cut")
    ed.add_argument("--punch-zoom", type=float, default=1.10, help="tỷ lệ punch-in (mặc định 1.10)")
    ed.add_argument("--aspect", default="9:16", choices=["9:16", "16:9", "1:1"])
    ed.add_argument("--reframe", default="cover", choices=["cover", "blur", "keep"])
    ed.add_argument("--srt", help="file phụ đề .srt có sẵn")
    ed.add_argument("--script", help="lời thoại dạng chuỗi hoặc file .txt để tự căn phụ đề theo khoảng nghỉ")
    ed.add_argument("--caption-style", default="tiktok-pop",
                    choices=["tiktok-pop", "karaoke", "dan-koe", "hormozi", "box-pill"])
    ed.add_argument("--music", default="none", help="none | auto | đường dẫn file nhạc")
    ed.add_argument("--mood", help="mood chọn nhạc khi --music auto")
    ed.add_argument("--music-volume", type=float, default=0.26)
    ed.add_argument("--no-master", action="store_true", help="tắt chuẩn hoá âm lượng -16 LUFS")
    ed.add_argument("--no-sfx", action="store_true", help="tắt tiếng chuyển cảnh B-roll")
    ed.add_argument("--preview", action="store_true")
    ed.set_defaults(fn=cmd_edit)

    ds = sub.add_parser("dissect", help="phân tích nhịp dựng video mẫu thành Beat Sheet + contact sheet + khung project.json")
    ds.add_argument("video", help="file video mẫu (.mp4/.mov/.webm)")
    ds.add_argument("--out", help="thư mục xuất báo cáo (mặc định work/dissect-<slug>)")
    ds.add_argument("--threshold", type=float, default=12.0, help="ngưỡng scdet phát hiện cắt cảnh (mặc định 12)")
    ds.add_argument("--max-beats", type=int, default=24, help="số beat tối đa trích khung hình")
    ds.set_defaults(fn=cmd_dissect)

    bt = sub.add_parser("batch", help="dựng tất cả projects/*/project.json")
    bt.add_argument("dir", nargs="?")
    bt.add_argument("--preview", action="store_true")
    bt.add_argument("--force", action="store_true")
    bt.set_defaults(fn=cmd_batch)

    c = sub.add_parser("compose", help="chỉ tạo voice + HTML từng cảnh (không render) để kiểm tra bằng snap")
    c.add_argument("project")
    c.set_defaults(fn=cmd_compose)

    m = sub.add_parser("music", help="nhạc nền: gen (mặc định) | add <file> --mood x | list")
    m.add_argument("action", nargs="?", default="gen", choices=["gen", "add", "list"])
    m.add_argument("file", nargs="?")
    m.add_argument("--mood")
    m.set_defaults(fn=cmd_music)

    lm = sub.add_parser("lemo", help="thư viện Lemo-Opuscar ngoài repo: setup | where | styles | instruments | fetch | score")
    lm.add_argument("action", choices=["setup", "where", "styles", "instruments", "fetch", "score"])
    lm.add_argument("args", nargs="*", help="styles: từ khoá lọc; fetch: tên gói (vcsl, vsco2ce, freepats, karoryfer, salamander); score: score.json")
    lm.add_argument("-o", "--out", help="score: file WAV đầu ra (mặc định cạnh score.json)")
    lm.add_argument("--family", help="instruments: strings|woodwinds|brass|percussion|keyboards|plucked|folk")
    lm.add_argument("--no-fetch", action="store_true", help="score: không tự tải gói mẫu còn thiếu")
    lm.add_argument("--json", action="store_true")
    lm.set_defaults(fn=cmd_lemo)

    sub.add_parser("templates", help="liệt kê template").set_defaults(fn=cmd_templates)
    sub.add_parser("voices", help="liệt kê giọng đọc / provider").set_defaults(fn=cmd_voices)

    nt = sub.add_parser("new-template", help="tạo template mới từ template sẵn có")
    nt.add_argument("name", help="ví dụ: brand/my-style")
    nt.add_argument("--from", dest="source", default="news/light")
    nt.add_argument("--title")
    nt.add_argument("--description")
    nt.set_defaults(fn=cmd_new_template)

    sub.add_parser("doctor", help="kiểm tra môi trường").set_defaults(fn=cmd_doctor)
    sub.add_parser("setup", help="tải font, tạo thư mục").set_defaults(fn=cmd_setup)

    t = sub.add_parser("tts", help="thử giọng đọc")
    t.add_argument("text")
    t.add_argument("--voice", default="hoaimy")
    t.add_argument("--rate", default="+0%")
    t.add_argument("--provider", default="edge")
    t.add_argument("--style")
    t.set_defaults(fn=cmd_tts)

    s = sub.add_parser("snap", help="chụp một cảnh đã compose tại thời điểm t")
    s.add_argument("html")
    s.add_argument("--t", type=float, default=1.0)
    s.add_argument("--out")
    s.add_argument("--width", type=int, default=1080)
    s.add_argument("--height", type=int, default=1920)
    s.set_defaults(fn=cmd_snap)

    j = sub.add_parser("judge", help="Gemini nghe/xem file (mp3/wav/mp4) và chấm; --ref <file> để so A/B với mẫu chuẩn")
    j.add_argument("file")
    j.add_argument("--ref")
    j.add_argument("--note", help="ghi chú thêm cho Gemini (ví dụ: tập trung vào giọng đọc)")
    j.set_defaults(fn=cmd_judge)

    bn = sub.add_parser("bench", help="build + Gemini chấm phần hình nhiều template so với video Trạm AI (cần GEMINI_API_KEY)")
    bn.add_argument("--templates", required=True, help="danh sách template, phẩy ngăn cách")
    bn.add_argument("--project", help="project.json dùng chung (mặc định projects/showcase-story/project.json)")
    bn.add_argument("--voice", help="ví dụ gemini:Aoede hoặc edge:hoaimy (mặc định theo project)")
    bn.add_argument("--preview", action="store_true")
    bn.add_argument("--render-only", action="store_true", help="chỉ render và lưu bằng chứng, chấm sau khi có hạn mức")
    bn.add_argument("--judge-model", help="model Gemini chấm hình; được ghi vào báo cáo")
    bn.add_argument("--pause", type=float, default=20.0, help="giây chờ giữa hai lần chấm (hạn mức)")
    bn.set_defaults(fn=cmd_bench)

    sh = sub.add_parser("shot", help="chụp toàn trang một website (thử tính năng website trong video)")
    sh.add_argument("url")
    sh.add_argument("--out")
    sh.add_argument("--width", type=int, default=1080)
    sh.set_defaults(fn=cmd_shot)

    ui = sub.add_parser("ui", aliases=["hub"], help="mở giao diện Web Studio Hub tích hợp cả 3 phân hệ (Gen Video + Voice + Edit)")
    ui.add_argument("--host", default="127.0.0.1")
    ui.add_argument("--port", type=int, default=8888)
    ui.add_argument("--no-browser", action="store_true")
    ui.set_defaults(fn=cmd_ui)

    args = p.parse_args(argv)
    return args.fn(args)
