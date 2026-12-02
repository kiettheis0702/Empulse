"""Synchronize canonical `skills/` and `commands/` into `.claude/` and `.codex/` copies and verify SHA-256 parity."""
from __future__ import annotations

import hashlib
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding="utf-8")


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _sync_tree(src: Path, dst: Path) -> int:
    count = 0
    if dst.exists():
        shutil.rmtree(dst)
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
    for f in src.rglob("*"):
        if f.is_file() and "__pycache__" not in f.parts and f.suffix != ".pyc":
            rel = f.relative_to(src)
            target = dst / rel
            if not target.is_file() or _sha256(f) != _sha256(target):
                raise RuntimeError(f"Hash mismatch after sync: {f} -> {target}")
            count += 1
    return count


def main() -> int:
    skills_src = ROOT / "skills"
    cmds_src = ROOT / "commands"
    skill_dirs = sorted(p for p in skills_src.iterdir() if p.is_dir())
    total_files = 0
    target_roots = (
        ROOT / ".claude" / "skills",
        ROOT / ".codex" / "skills",
        ROOT / ".agents" / "skills",
    )
    for sdir in skill_dirs:
        for target_root in target_roots:
            total_files += _sync_tree(sdir, target_root / sdir.name)
    if cmds_src.is_dir():
        claude_cmds = ROOT / ".claude" / "commands"
        claude_cmds.mkdir(parents=True, exist_ok=True)
        for cmd_file in sorted(cmds_src.glob("*.md")):
            dst = claude_cmds / cmd_file.name
            shutil.copyfile(cmd_file, dst)
            if _sha256(cmd_file) != _sha256(dst):
                raise RuntimeError(f"Hash mismatch: {cmd_file} -> {dst}")
            total_files += 1
    print(f"Synced {len(skill_dirs)} skills + commands ({total_files} verified files) -> .claude/, .codex/ & .agents/ OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
