"""Move the parts of gen-video that live outside the repo to another machine.

snapshot  refresh the copies kept in git: cleared voices, agent memory, global rules
pack      zip what must stay out of git: other voices, voice takes of projects, helper scripts
restore   put everything back on the new machine; existing files are never overwritten
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SETUP = ROOT / "setup"
OLD_ROOT = r"D:\AI\VoiceStudio"
VOICE_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT") or OLD_ROOT)
DEFAULT_PACK = ROOT / "output" / "chuyen-may" / "gen-video-goi-rieng.zip"
# Zip prefix -> where it goes on the new machine.
TARGETS = {
    "voices/": lambda: VOICE_ROOT / "voices",
    "outputs/": lambda: VOICE_ROOT / "outputs",
    "repo/": lambda: ROOT,
    "codex/": lambda: Path.home() / ".codex",
}


def memory_dir(repo: Path = ROOT, home: Path | None = None) -> Path:
    """Claude Code names a project folder after its path, every other character becoming '-'."""
    return (home or Path.home()) / ".claude" / "projects" / re.sub(r"[^A-Za-z0-9]", "-", str(repo)) / "memory"


def cleared_for_git(voice: Path) -> bool:
    """Only openly licensed voices already marked usable; recordings of people stay out of git."""
    try:
        rights = json.loads((voice / "card.json").read_text(encoding="utf-8"))["rights"]
    except (OSError, KeyError, ValueError):
        return False
    return (str(rights.get("license", "")).startswith("Apache-2.0")
            and rights.get("commercial_ok") is True and not rights.get("internal_only"))


def move_root(value, new_root: Path):
    """Profiles store absolute paths, so point them at this machine's voice folder."""
    if isinstance(value, dict):
        return {k: move_root(v, new_root) for k, v in value.items()}
    if isinstance(value, list):
        return [move_root(v, new_root) for v in value]
    if isinstance(value, str) and value.replace("/", "\\").lower().startswith(OLD_ROOT.lower() + "\\"):
        return str(new_root.joinpath(*re.split(r"[\\/]", value[len(OLD_ROOT) + 1:])))
    return value


def write_new(dest: Path, data: bytes) -> bool:
    if dest.exists():
        return False
    if dest.name == "profile.json":
        data = json.dumps(move_root(json.loads(data), VOICE_ROOT), ensure_ascii=False, indent=2).encode("utf-8")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    return True


def copy_new(src: Path, dest: Path) -> tuple[int, int]:
    files = [p for p in src.rglob("*") if p.is_file()]
    added = sum(write_new(dest / p.relative_to(src), p.read_bytes()) for p in files)
    return added, len(files) - added


def snapshot() -> None:
    voices = [v for v in sorted((VOICE_ROOT / "voices").iterdir()) if v.is_dir() and cleared_for_git(v)]
    memory = memory_dir()
    if not voices or not (memory / "MEMORY.md").is_file():
        raise SystemExit(f"Thiếu giọng tại {VOICE_ROOT / 'voices'} hoặc memory tại {memory}")
    for name, sources in (("voices", voices), ("memory", sorted(memory.glob("*.md")))):
        dest = SETUP / name
        if dest.exists():
            shutil.rmtree(dest)
        dest.mkdir(parents=True)
        for src in sources:
            shutil.copytree(src, dest / src.name) if src.is_dir() else shutil.copyfile(src, dest / src.name)
        print(f"{name}: {len(sources)}")
    shutil.copyfile(Path.home() / ".claude" / "CLAUDE.md", SETUP / "CLAUDE.global.md")


def pack(out: Path) -> None:
    items: list[tuple[str, Path, Path]] = []
    for voice in sorted((VOICE_ROOT / "voices").iterdir()):
        if voice.is_dir() and not cleared_for_git(voice):
            items.append(("voices/", VOICE_ROOT / "voices", voice))
            profile = voice / "profile.json"
            lora = json.loads(profile.read_text(encoding="utf-8")).get("lora_path") if profile.is_file() else None
            if lora and Path(lora).is_relative_to(VOICE_ROOT / "outputs"):
                items.append(("outputs/", VOICE_ROOT / "outputs", Path(lora)))
    items += [("repo/", ROOT, d) for d in sorted(ROOT.glob("projects/*/voice"))]
    items += [("repo/", ROOT, ROOT / "work" / d) for d in ("sticker", "safezone")]
    items.append(("codex/", Path.home() / ".codex", Path.home() / ".codex" / "AGENTS.md"))
    out.parent.mkdir(parents=True, exist_ok=True)
    count = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=1) as z:
        for prefix, base, src in items:
            for p in [src] if src.is_file() else sorted(src.rglob("*")):
                if p.is_file() and "__pycache__" not in p.parts:
                    z.write(p, prefix + p.relative_to(base).as_posix())
                    count += 1
    print(f"{out}: {count} file, {out.stat().st_size / 1e6:.0f} MB")


def restore(archive: Path | None) -> None:
    for label, src, dest in (("Giọng trong git", SETUP / "voices", VOICE_ROOT / "voices"),
                             ("Memory", SETUP / "memory", memory_dir())):
        added, kept = copy_new(src, dest)
        print(f"{label}: thêm {added}, giữ nguyên {kept} -> {dest}")
    rules = Path.home() / ".claude" / "CLAUDE.md"
    if write_new(rules, (SETUP / "CLAUDE.global.md").read_bytes()):
        print(f"Quy tắc chung -> {rules}")
    else:
        print(f"Đã có {rules}, không ghi đè. Tự so với setup/CLAUDE.global.md nếu cần.")
    if archive is None:
        print("Không có gói riêng: chưa có giọng cô Mai, Vbee, empire-nam và file voice của các project cũ.")
        return
    added = kept = 0
    with zipfile.ZipFile(archive) as z:
        for info in z.infolist():
            prefix = next((p for p in TARGETS if info.filename.startswith(p)), None)
            if info.is_dir() or prefix is None:
                continue
            base = TARGETS[prefix]().resolve()
            dest = (base / info.filename[len(prefix):]).resolve()
            if not dest.is_relative_to(base):
                raise SystemExit(f"Đường dẫn lạ trong gói: {info.filename}")
            if write_new(dest, z.read(info)):
                added += 1
            else:
                kept += 1
    print(f"Gói riêng: thêm {added}, giữ nguyên {kept}")


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="command", required=True)
    sub.add_parser("snapshot")
    sub.add_parser("pack").add_argument("--out", type=Path, default=DEFAULT_PACK)
    sub.add_parser("restore").add_argument("--pack", type=Path)
    args = parser.parse_args()
    if args.command == "snapshot":
        snapshot()
    elif args.command == "pack":
        pack(args.out)
    else:
        restore(args.pack)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
