"""Voice bank commands, shared by the PowerShell launcher and python -m voice_studio."""
import json
from pathlib import Path

from . import bank


def register(sub):
    lint = sub.add_parser("lint-script", help="Soát lời đọc theo giọng trước khi chạy GPU")
    lint.add_argument("voice")
    lint.add_argument("script", type=Path)
    cert = sub.add_parser("certify", help="Tìm cấu hình và tạo gói nghe mù")
    target = cert.add_mutually_exclusive_group(required=True)
    target.add_argument("voice", nargs="?")
    target.add_argument("--queue", choices=["draft", "tested"])
    cert.add_argument("--limit", type=int)
    cert.add_argument("--no-resume", action="store_true")
    bench = sub.add_parser("bench", help="Đo phát âm và ngữ điệu")
    bench.add_argument("voice")
    bench.add_argument("--quick", action="store_true")
    bench.add_argument("--engine", choices=["voxcpm2", "vieneu"])
    bench.add_argument("--steps", type=int)
    bench.add_argument("--cfg", dest="cfg_scale", type=float)
    bench.add_argument("--pause-scale", type=float)
    bench.add_argument("--seeds", default="42,1337")
    bench.add_argument("--naturalness-rerank", action="store_true")
    bench.add_argument("--out-dir", type=Path)
    cmds = sub.add_parser("bank", help="Quản lý kho giọng").add_subparsers(dest="action", required=True)
    cmds.add_parser("migrate").add_argument("--overwrite", action="store_true")
    cmds.add_parser("audit").add_argument("--json", action="store_true")
    cmds.add_parser("import-presets")
    hold = cmds.add_parser("hold-out")
    hold.add_argument("voice")
    hold.add_argument("source", type=Path)
    hold.add_argument("--start", required=True, type=float)
    hold.add_argument("--end", required=True, type=float)
    hold.add_argument("--force", action="store_true")
    verdict = cmds.add_parser("verdict")
    verdict.add_argument("voice")
    verdict.add_argument("verdict", choices=["dat", "can-sua", "loai"])
    verdict.add_argument("--note", default="")


def run(args, root):
    if args.cmd == "lint-script":
        text = args.script.read_text(encoding="utf-8-sig")
        if args.script.suffix.lower() == ".json":
            scenes = json.loads(text)["scenes"]
            text = "\n".join(str(s.get("narration") or "") for s in scenes)
        result = bank.lint_script(args.voice, text)
    elif args.cmd == "certify":
        from .certify import certify_queue, certify_voice
        runs = (certify_queue(args.queue, limit=args.limit, resume=not args.no_resume) if args.queue else
                [certify_voice(args.voice, resume=not args.no_resume)])
        result = [{"voice_id": r.voice_id, "elapsed_sec": r.elapsed_sec, "score": r.winner.composite} for r in runs]
    elif args.cmd == "bench":
        from .bench import BenchConfig, config_id, run_bench, save_full_bench, write_bench_report
        from .bench_set import load_bench_set, quick_subset
        from .config import OUTPUTS_DIR
        vid = bank.resolve_id(args.voice, root)
        cfg = BenchConfig.from_tuning(bank.load_card(root, vid).tuning)
        for key in ("engine", "steps", "cfg_scale", "pause_scale", "naturalness_rerank"):
            if getattr(args, key) is not None:
                setattr(cfg, key, getattr(args, key))
        seeds = tuple(int(x) for x in args.seeds.split(","))
        items = load_bench_set()
        group = "quick" if args.quick else "full"
        out = args.out_dir or OUTPUTS_DIR / "bench" / vid / f"{group}-{config_id(cfg)}-{args.seeds}"
        run = run_bench(vid, cfg, quick_subset(items) if args.quick else items, seeds=seeds, out_dir=out)
        write_bench_report([run], out)
        save_full_bench(run, root, quick=args.quick)
        result = run.summary()
    elif args.action == "migrate":
        result = bank.migrate_cards(root, overwrite=args.overwrite)
    elif args.action == "hold-out":
        result = str(bank.make_held_out(args.voice, args.source, args.start, args.end, force=args.force))
    elif args.action == "import-presets":
        from .bench_set import ASSETS
        passage = (ASSETS / "preset-passage.txt").read_text(encoding="utf-8").strip()
        new = bank.import_vieneu_presets(bank.NEW_PRESETS, passage=passage, internal_only={"Ngọc Huyền", "Phạm Tuyên"})
        result = dict(created=new, held_out=bank.render_preset_references(root))
    elif args.action == "audit":
        result = bank.audit_bank(root)
        if not args.json:
            for row in result:
                print(row["voice_id"], row["status"], row["license"], ", ".join(row["problems"]), sep="\t")
            return 0
    else:
        result = bank.record_verdict(root, args.voice, args.verdict, args.note).status
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0
