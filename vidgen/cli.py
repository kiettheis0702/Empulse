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
    from .render import RenderError
    from .spec import SpecError
    from .tts import TTSError
    return (SpecError, ComposeError, RenderError, TTSError)


def cmd_build(args: argparse.Namespace) -> int:
    from .build import build
    try:
        result = build(Path(args.project), preview=args.preview, force=args.force)
    except _errors() as exc:
        print(f"LỖI: {exc}", file=sys.stderr)
        return 2
    print(f"\nOUTPUT: {result.mp4}\nSRT: {result.srt}\nDURATION: {result.duration:.1f}s  SCENES: {result.scenes}")
    if result.warnings:
        print("WARNINGS:\n" + "\n".join(result.warnings))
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
    return 0


def cmd_voices(_: argparse.Namespace) -> int:
    from .tts import EDGE_VI_VOICES, GEMINI_VOICES, OPENAI_VOICES
    print("edge (miễn phí, không cần key, có mốc thời gian từng từ):")
    for name, desc in EDGE_VI_VOICES.items():
        print(f"  {name:24s} {desc}")
    print("\ngemini (cần GEMINI_API_KEY, miễn phí tại aistudio.google.com; voice.style = chỉ dẫn giọng điệu):")
    print("  " + ", ".join(GEMINI_VOICES))
    print("\nopenai (cần OPENAI_API_KEY, model gpt-4o-mini-tts; voice.style = instructions):")
    print("  " + ", ".join(OPENAI_VOICES))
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
                      ("OPENAI_API_KEY", "giọng đọc OpenAI, tuỳ chọn")):
        print(f"[{'OK' if env.get(key) else '--'}] {key}" + ("" if env.get(key) else f"  ({note})"))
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
    print(f"Chi tiết: output/bench/<template>.md")
    return 0


def cmd_shot(args: argparse.Namespace) -> int:
    from .assets import screenshot_website
    out = Path(args.out) if args.out else ROOT / "work" / "site.png"
    print(screenshot_website(args.url, out, width=args.width))
    return 0


def main(argv: list[str] | None = None) -> int:
    _utf8_console()
    p = argparse.ArgumentParser(prog="vidgen", description="idea/script -> voice-over video")
    sub = p.add_subparsers(dest="cmd", required=True)
    b = sub.add_parser("build", help="dựng video từ project.json")
    b.add_argument("project")
    b.add_argument("--preview", action="store_true", help="render nhanh, độ phân giải một nửa, 12 fps")
    b.add_argument("--force", action="store_true", help="bỏ cache render")
    b.set_defaults(fn=cmd_build)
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
    args = p.parse_args(argv)
    return args.fn(args)
