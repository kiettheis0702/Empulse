"""Move local data to a new machine using a private ZIP outside Git.

snapshot  back up local voice profiles and assistant settings
pack      also include LoRA files, project takes and offline helpers
restore   add missing files from a trusted archive, with assistant settings opt-in
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OLD_ROOT = r"D:\AI\VoiceStudio"
VOICE_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT") or OLD_ROOT)
TRANSFER_DIR = ROOT / "output" / "chuyen-may"
DEFAULT_PACK = TRANSFER_DIR / "gen-video-goi-rieng.zip"
DEFAULT_SNAPSHOT = TRANSFER_DIR / "gen-video-ho-so-rieng.zip"


def memory_dir(repo: Path = ROOT, home: Path | None = None) -> Path:
    """Claude Code names a project folder after its path, every other character becoming '-'."""
    return (home or Path.home()) / ".claude" / "projects" / re.sub(r"[^A-Za-z0-9]", "-", str(repo)) / "memory"


def move_root(value, new_root: Path, old_root: str = OLD_ROOT):
    """Rebase paths in voice profiles, including archives from custom installations."""
    if isinstance(value, dict):
        return {k: move_root(v, new_root, old_root) for k, v in value.items()}
    if isinstance(value, list):
        return [move_root(v, new_root, old_root) for v in value]
    prefix = old_root.replace("/", "\\").rstrip("\\") + "\\"
    if isinstance(value, str) and value.replace("/", "\\").lower().startswith(prefix.lower()):
        return str(new_root.joinpath(*re.split(r"[\\/]", value[len(prefix):])))
    return value


def sources(profiles_only: bool):
    voices = VOICE_ROOT / "voices"
    if voices.is_dir():
        yield "voices", voices
        if not profiles_only:
            outputs = (VOICE_ROOT / "outputs").resolve()
            for profile in sorted(voices.glob("*/profile.json")):
                lora = json.loads(profile.read_text(encoding="utf-8-sig")).get("lora_path")
                if lora and Path(lora).resolve().is_relative_to(outputs):
                    path = Path(lora).resolve()
                    yield "outputs/" + path.relative_to(outputs).as_posix(), path

    memory = memory_dir()
    for note in sorted(memory.glob("*.md")):
        yield "claude-memory/" + note.name, note
    yield "claude/CLAUDE.md", Path.home() / ".claude" / "CLAUDE.md"
    yield "codex/AGENTS.md", Path.home() / ".codex" / "AGENTS.md"

    if not profiles_only:
        for path in [*sorted(ROOT.glob("projects/*/voice")), ROOT / "work/sticker", ROOT / "work/safezone"]:
            yield "repo/" + path.relative_to(ROOT).as_posix(), path


def pack(out: Path, *, profiles_only: bool = False) -> None:
    """Write atomically. Keep any previous backup intact if the new one fails."""
    out.parent.mkdir(parents=True, exist_ok=True)
    temp = out.with_name(f"{out.name}.{os.getpid()}.tmp")
    saved = set()
    try:
        with zipfile.ZipFile(temp, "x", zipfile.ZIP_DEFLATED, compresslevel=1) as z:
            z.writestr("transfer.json", json.dumps({"voice_root": str(VOICE_ROOT)}))
            for prefix, path in sources(profiles_only):
                files = sorted(path.rglob("*")) if path.is_dir() else [path]
                for f in files:
                    if not f.is_file() or "__pycache__" in f.parts or f.is_symlink():
                        continue
                    if f.resolve() in (temp.resolve(), out.resolve()):
                        continue
                    name = prefix if f == path else prefix + "/" + f.relative_to(path).as_posix()
                    if name not in saved:
                        z.write(f, name)
                        saved.add(name)
        if not saved:
            raise SystemExit("Không có tệp để đóng gói. Kiểm tra VOICE_STUDIO_ROOT.")
        temp.replace(out)
    finally:
        temp.unlink(missing_ok=True)
    print(f"Gói riêng, không đưa lên Git: {out} ({len(saved)} tệp, {out.stat().st_size / 1e6:.0f} MB)")


def destination(name: str, *, assistant_settings: bool) -> Path | None:
    """Allow only the layouts written by pack, including the original Windows packs."""
    parts = name.split("/")
    if "\\" in name or ":" in name or any(not p or p in (".", "..") or p.endswith((" ", ".")) for p in parts):
        raise SystemExit(f"Đường dẫn lạ trong gói: {name}")
    if parts[0] in ("voices", "outputs") and len(parts) >= 2:
        base, rest = VOICE_ROOT / parts[0], parts[1:]
    elif parts[0] == "repo":
        if len(parts) >= 5 and parts[1] == "projects" and parts[3] == "voice":
            base, rest = ROOT.joinpath(*parts[1:4]), parts[4:]
        elif len(parts) >= 4 and parts[1] == "work" and parts[2] in ("safezone", "sticker"):
            base, rest = ROOT.joinpath(*parts[1:3]), parts[3:]
        else:
            raise SystemExit(f"Đường dẫn lạ trong gói: {name}")
        if not base.resolve().is_relative_to(ROOT.resolve()):
            raise SystemExit(f"Đường dẫn lạ trong gói: {name}")
    elif assistant_settings and name in ("claude/CLAUDE.md", "codex/AGENTS.md"):
        base, rest = Path.home() / ("." + parts[0]), parts[1:]
    elif assistant_settings and len(parts) == 2 and parts[0] == "claude-memory" and name.endswith(".md"):
        base, rest = memory_dir(), parts[1:]
    else:
        return None
    dest = base.joinpath(*rest)
    if not dest.resolve().is_relative_to(base.resolve()):
        raise SystemExit(f"Đường dẫn lạ trong gói: {name}")
    return dest


def restore(archive: Path | None, *, assistant_settings: bool = False) -> None:
    if archive is None:
        if assistant_settings:
            raise SystemExit("Cần --pack để khôi phục cấu hình trợ lý.")
        print("Cài mới, không khôi phục dữ liệu riêng.")
        return
    added = kept = 0
    with zipfile.ZipFile(archive) as z:
        old_root = json.loads(z.read("transfer.json"))["voice_root"] if "transfer.json" in z.namelist() else OLD_ROOT
        # Check every destination before writing the first file.
        targets = [(i, destination(i.filename, assistant_settings=assistant_settings))
                   for i in z.infolist() if not i.is_dir()]
        for info, dest in targets:
            if dest is None:
                continue
            if dest.exists():
                kept += 1
                continue
            data = z.read(info)
            if dest.name == "profile.json" and info.filename.startswith("voices/"):
                data = json.dumps(move_root(json.loads(data), VOICE_ROOT, old_root),
                                  ensure_ascii=False, indent=2).encode("utf-8")
            dest.parent.mkdir(parents=True, exist_ok=True)
            with dest.open("xb") as f:
                f.write(data)
            added += 1
    print(f"Gói riêng: thêm {added}, giữ nguyên {kept}")
    if not assistant_settings:
        print("Đã bỏ qua ghi nhớ và quy tắc Claude/Codex. Dùng --assistant-settings để khôi phục.")


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("snapshot").add_argument("--out", type=Path, default=DEFAULT_SNAPSHOT)
    sub.add_parser("pack").add_argument("--out", type=Path, default=DEFAULT_PACK)
    restore_cmd = sub.add_parser("restore")
    restore_cmd.add_argument("--pack", type=Path)
    restore_cmd.add_argument("--assistant-settings", action="store_true",
                             help="Khôi phục ghi nhớ dự án và quy tắc cá nhân Claude/Codex từ gói riêng")
    args = parser.parse_args()
    if args.command == "restore":
        restore(args.pack, assistant_settings=args.assistant_settings)
    else:
        pack(args.out, profiles_only=args.command == "snapshot")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
