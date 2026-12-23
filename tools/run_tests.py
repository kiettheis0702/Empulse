"""Run package test suites sequentially. Pass extra pytest options after --."""
from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from collections.abc import Mapping
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

REPO_ROOT = Path(__file__).resolve().parents[1]
VOICE_ROOT = r"D:\AI\VoiceStudio"


@dataclass(frozen=True)
class Suite:
    name: str
    path: str
    runtime: Literal["repo", "voice", "node"]


SUITES = (
    Suite("contracts", "tests", "repo"),
    Suite("vidgen", "vidgen/tests", "repo"),
    Suite("edit_studio", "edit_studio/tests", "repo"),
    Suite("studio_worker", "studio_worker/tests", "repo"),
    Suite("studio_hub", "studio_hub/tests", "repo"),
    Suite("media_common", "media_common/tests", "repo"),
    Suite("voice_studio", "voice_studio/tests", "voice"),
    Suite("studio_app", "studio_app/tests", "voice"),
    Suite("web", "web", "node"),
)


def resolve_python(kind: str, repo_root: Path, environ: Mapping[str, str]) -> Path | None:
    root = repo_root
    if kind == "voice":
        override = environ.get("VOICE_STUDIO_PYTHON")
        if override and Path(override).is_file():
            return Path(override)
        root = Path(environ.get("VOICE_STUDIO_ROOT") or VOICE_ROOT)
    for name in ("Scripts/python.exe", "bin/python"):
        python = root / ".venv" / name
        if python.is_file():
            return python
    return Path(sys.executable) if kind == "repo" else None


def parse_summary(output: str) -> str:
    for line in reversed(output.splitlines()):
        if re.search(r"\bin \d+(?:\.\d+)?s\b", line):
            return line.strip("= ")
    return ""


def run_suite(suite: Suite, python: Path, root: Path, marker: str, extra: list[str]) -> tuple[str, str]:
    env = dict(os.environ, PYTHONIOENCODING="utf-8", PYTHONUNBUFFERED="1")
    if suite.runtime == "voice":
        env["VOICE_STUDIO_ROOT"] = env.get("VOICE_STUDIO_ROOT") or VOICE_ROOT
    cmd = [str(python), "-m", "pytest", "-q", "-p", "no:cacheprovider", "-m", marker, suite.path, *extra]
    print(f"\n=== {suite.name} ({python}) ===", flush=True)
    summary = ""
    try:
        with subprocess.Popen(cmd, cwd=root, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                              encoding="utf-8", errors="replace") as child:
            for line in child.stdout:
                print(line, end="", flush=True)
                summary = parse_summary(line) or summary
    except OSError as exc:
        return "FAIL", str(exc)
    if child.returncode == 5:
        return "SKIP (no tests)", summary
    return ("PASS" if child.returncode == 0 else "FAIL"), summary or f"exit {child.returncode}"


def run_web(web: Path, integration: bool) -> tuple[str, str]:
    node, npm = shutil.which("node"), shutil.which("npm")
    if not node or not npm:
        return "SKIP (missing Node/npm)", "Install Node 24 and run npm ci in web/"
    tsc = web / "node_modules/typescript/bin/tsc"
    if not tsc.is_file():
        return "SKIP (missing node_modules)", "Run npm ci in web/"

    print(f"\n=== web ({node}) ===", flush=True)
    with tempfile.TemporaryDirectory(prefix="studio-web-") as tmp:
        env = os.environ.copy()
        if integration:
            # Vite build and Playwright's preview server must use the same isolated bundle.
            env["STUDIO_TEST_DIST"] = tmp
            commands = [[npm, "run", "build"], [npm, "run", "e2e"]]
        else:
            commands = [[node, str(tsc), "--noEmit"], [npm, "test"]]
        for command in commands:
            try:
                code = subprocess.run(command, cwd=web, env=env).returncode
            except OSError as exc:
                return "FAIL", str(exc)
            if code:
                return "FAIL", f"{command[-1]} exited {code}"
    return "PASS", "build + Playwright" if integration else "tsc + Vitest"


def main(argv: list[str] | None = None, *, suites=SUITES, repo_root: Path = REPO_ROOT) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package", action="append", default=[], help="select a suite (repeatable)")
    parser.add_argument("--integration", action="store_true", help="run only integration tests")
    parser.add_argument("--list", action="store_true", help="list suites and exit")
    args = sys.argv[1:] if argv is None else argv
    split = args.index("--") if "--" in args else len(args)
    options = parser.parse_args(args[:split])
    extra = args[split + 1:]
    unknown = set(options.package) - {s.name for s in suites}
    if unknown:
        print(f"Unknown package: {', '.join(sorted(unknown))}. Use --list.", file=sys.stderr)
        return 2
    selected = [s for s in suites if not options.package or s.name in options.package]
    if options.list:
        for suite in selected:
            print(f"{suite.name:14} {suite.runtime:6} {suite.path}")
        return 0

    marker = "integration" if options.integration else "not integration"
    rows = [("Suite", "Runtime", "Result", "Summary", "Seconds")]
    failed = False
    for suite in selected:
        start = time.monotonic()
        python = None if suite.runtime == "node" else resolve_python(suite.runtime, repo_root, os.environ)
        if not (repo_root / suite.path).is_dir():
            result, summary = "SKIP (missing directory)", suite.path
        elif suite.runtime == "node":
            result, summary = run_web(repo_root / suite.path, options.integration)
        elif python is None:
            result, summary = "SKIP (missing Python)", "Set VOICE_STUDIO_PYTHON or VOICE_STUDIO_ROOT"
        else:
            result, summary = run_suite(suite, python, repo_root, marker, extra)
        failed |= result == "FAIL"
        runtime = "node" if suite.runtime == "node" else str(python or "-")
        rows.append((suite.name, runtime, result, summary, f"{time.monotonic() - start:.2f}"))

    widths = [max(map(len, column)) for column in zip(*rows)]
    print()
    for row in rows:
        print("  ".join(value.ljust(width) for value, width in zip(row, widths)).rstrip())
    return int(failed)


if __name__ == "__main__":
    # A pipe or file on Windows defaults to cp1252, which cannot print Vietnamese test output.
    for stream in (sys.stdout, sys.stderr):
        if not stream.isatty():
            stream.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(main())
