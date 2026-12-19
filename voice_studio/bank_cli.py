"""Voice bank commands, shared by the PowerShell launcher and python -m voice_studio."""
import json

from . import bank


def register(sub):
    cmds = sub.add_parser("bank", help="Quản lý kho giọng").add_subparsers(dest="action", required=True)
    cmds.add_parser("migrate").add_argument("--overwrite", action="store_true")
    cmds.add_parser("audit").add_argument("--json", action="store_true")
    verdict = cmds.add_parser("verdict")
    verdict.add_argument("voice")
    verdict.add_argument("verdict", choices=["dat", "can-sua", "loai"])
    verdict.add_argument("--note", default="")


def run(args, root):
    if args.action == "migrate":
        result = bank.migrate_cards(root, overwrite=args.overwrite)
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
