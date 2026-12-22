"""Studio permission decisions. Caller supplies the real repo cwd and trusted tools.

This checks explicit paths and simple command syntax. The runner must pin the
executable, environment and cwd and enforce paid-service approval inside MCP.
"""
from __future__ import annotations

import os
import re
from dataclasses import dataclass
from itertools import islice
from pathlib import Path, PureWindowsPath
from typing import Literal

from .shell import looks, opens_listed, segments


@dataclass(frozen=True)
class Action:
    kind: Literal["read", "write", "delete", "command", "web", "mcp", "other"]
    paths: tuple[str, ...] = ()
    command: str = ""
    tool: str = ""


@dataclass(frozen=True)
class Verdict:
    decision: Literal["allow", "ask", "deny"]
    reason: str
    risk: Literal["low", "high"]


_ASK = Verdict("ask", "Cần bạn xác nhận thao tác này.", "low")

_PLAN = Verdict("deny", "Chế độ Chỉ bàn chỉ cho phép đọc và tra cứu.", "high")
_SECRET = Verdict("deny", "Không được truy cập tệp chứa thông tin đăng nhập hoặc khóa bí mật.", "high")
_READ = Verdict("allow", "Chỉ đọc hoặc tra cứu thông tin.", "low")
_AUTO = Verdict("allow", "Thao tác nằm trong phạm vi được phép.", "low")
# The reason goes back to the assistant, which can then edit without interrupting anyone.
_EDIT = Verdict("deny", "Sửa tệp bằng Edit hoặc Write, Studio đã tự lưu bản cũ. Mã cần chạy thì ghi thành tệp "
                        "trong projects.", "low")
_PAID = Verdict("ask", "Dịch vụ này có thể tính phí. Cần bạn duyệt từng lần.", "high")
_WRITABLE = ("projects", "work", "output", "exports", "input/studio")

# Also scan unparsed commands, including quoted paths inside Python and HEAD:path.
_SENSITIVE = re.compile(r"""
    (?<![\w.-])(?:
        mcp-token | \.env(?!\.example(?![\w.-]))[\w.-]*
        | \.(?:git-credentials|netrc|npmrc|pypirc|claude\.json|ssh|gnupg)
        # "token", "auth" or "secret" is also an ordinary video topic. Require a data file.
        | \.? (?:credentials?|secrets?|auth|tokens?|oauth_creds|google_accounts|
                  application_default_credentials|(?:api|private)[_-]?keys?|client[_-]?secret|service[_-]?account)
          (?:[._-][\w-]+)*\.(?:json|txt|ya?ml|toml|ini|cfg|conf|db|sqlite3?|csv|enc|bak)
        | keys?\.(?:txt|json|ya?ml|toml)
        | id_(?:rsa|dsa|ed25519|ecdsa)[\w.-]*
        | cookies?(?:[._-][\w.-]+)? | login[ ]data | local[ ]state | logins\.json | key[34]\.db
    )(?![\w-])
    | [._-](?:credentials|secrets|private[_-]?key|api[_-]?key)\.(?:json|txt|ya?ml|toml)
    | (?:^|[\s\\/])(?:credentials?|secrets?)(?=[\s\\/]|$)
    | \.env(?!\.example(?![\w.-]))(?!\w)
    | \.(?:key|pem|ppk|p12|pfx|jks|kdbx)(?![\w-])
""", re.I | re.X)
_PAID_NAME = re.compile(r"higgsfield|(?<![a-z0-9])fal(?![a-z0-9])", re.I)
_DEVICE = re.compile(r"^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[0-9¹²³]) *(?:\.|$)", re.I)


class _SensitivePath(Exception):
    """Secret access takes priority over any other result, including an unknown command."""


def _protect(text: str) -> None:
    if _SENSITIVE.search(text):
        raise _SensitivePath


@dataclass(frozen=True)
class _Paths:
    repo: Path
    voice: Path

    def local(self, raw: str) -> Path | None:
        """Resolve existing parents too. Never give a UNC or device name to resolve()."""
        _protect(raw)
        raw = raw.replace("\\", "/")
        if not raw.strip() or raw.startswith(("~", "//")) or re.search(r'[<>"|?*\x00-\x1f%$]', raw):
            return None
        win = PureWindowsPath(raw)
        if win.drive and (not win.root or os.name != "nt"):
            return None
        if win.root and not win.drive and os.name == "nt":
            return None
        parts = win.parts[1:] if win.anchor else win.parts
        if any(":" in p or (p != ".." and (p.endswith((" ", ".")) or _DEVICE.match(p)))
               for p in parts):
            return None
        path = self.repo / raw
        try:
            absolute = Path(os.path.abspath(path))
            if not (absolute.is_relative_to(self.repo) or absolute.is_relative_to(self.voice)):
                return None
            real = path.resolve()
            _protect(str(real))
            # An unresolved DOS alias, a changed parent or a hardlink cannot be
            # proven to reference only the requested file. Never trust the alias.
            if ("~" in raw or real != absolute
                    or real.is_file() and real.stat().st_nlink > 1):
                return None
            return real
        except (RuntimeError, ValueError, OSError):
            return None

    def readable(self, raw: str, *, contents: bool = False) -> bool:
        """A file, folder or simple wildcard. `contents` means a search opens everything below."""
        if raw == "-":
            return True
        files = [raw]
        if re.search(r"[*?[]", raw):
            parts = raw.replace("\\", "/").split("/")
            at = next(i for i, part in enumerate(parts) if re.search(r"[*?[]", part))
            base = self.local("/".join(parts[:at]) or ".")
            if not base or ".." in parts[at:] or "**" in raw:
                return False
            files = [str(p) for p in islice(base.glob("/".join(parts[at:])), 300)]
            if len(files) == 300:
                return False
        found = [self.local(file) for file in files]
        return all(found) and (not contents or all(map(_no_secrets_below, found)))

    def writable(self, raw: str) -> bool:
        path = self.local(raw)
        if not path or path.is_relative_to(self.voice) or not path.is_relative_to(self.repo):
            return False
        relative = path.relative_to(self.repo)
        if any(part.lower() in {".git", ".claude", ".codex", ".gemini"} for part in relative.parts):
            return False
        return any(PureWindowsPath(relative).is_relative_to(folder) for folder in _WRITABLE)

    def trusted(self, name: str, expected: str) -> bool:
        return ".." not in PureWindowsPath(name).parts and self.local(name) == self.repo / expected


def _no_secrets_below(path: Path) -> bool:
    if not path.is_dir():
        return True
    seen = 0
    for folder, directories, files in os.walk(path):
        for name in (*directories, *files):
            seen += 1
            if seen > 3000 or _SENSITIVE.search(name):
                return False
        if any((Path(folder) / d).resolve() != Path(folder).resolve() / d for d in directories):
            return False
    return True


# Deliberately much smaller than either shell. Accept only whole quoted words
# or bare literals. Backslashes are Windows separators, never quoting syntax.
_WORD = re.compile(r"""(?:"([^"]+)"|'([^']+)'|([^ "'\t]+))(?=[ \t]|$)""")


def repo_file(repo: Path, raw: str) -> Path:
    """Only unambiguous local paths, including for files about to be created."""
    try:
        path = _Paths(repo, repo).local(raw)
        if path and ".." not in PureWindowsPath(raw).parts:
            return path
    except _SensitivePath:
        pass
    raise ValueError("Đường dẫn không được phép.")


def only_lists(action: Action) -> bool:
    """Looking at another project must neither lock it nor bind the conversation to it."""
    commands = segments(action.command) if action.kind == "command" else []
    return bool(commands) and all(_only_looks(words) for words in commands)


def _only_looks(words: list[str]) -> bool:
    if words[0].lower().removesuffix(".exe") != "git":
        return words[0] == "cd" or looks(words)
    return (words[1:2] in (["status"], ["diff"], ["log"], ["show"])
            and all(not a.startswith("-") or a in _LIST_FLAGS["git"] for a in words[2:]))


def action_projects(repo: Path, action: Action):
    """Use the same operand grammar as the shell policy for project locks."""
    operands = list(action.paths)
    for words in segments(action.command) or [_words(action.command)]:
        if len(words) >= 4 and words[-3:-1] == ["vidgen", "scaffold"]:
            yield words[-1]
        if words and (words[0] == "cd" or not _only_looks(words)):
            operands += words[1:]
    paths = _Paths(repo, repo)
    for raw in operands:
        try:
            option, sep, value = raw.partition("=")
            path = paths.local(value if sep and option in _OUTPUTS else raw)
            if path is None:
                continue
            parts = path.relative_to(repo / "projects").parts
        except (ValueError, _SensitivePath):
            continue
        if parts:
            yield parts[0]


def _words(command: str) -> list[str]:
    if re.search(r"[^\w \t~.,:/\\=+'\x22-]", command) or re.search(r"\\[\s'\x22]", command):
        return []
    result = []
    position = 0
    while position < len(command):
        if command[position] in " \t":
            position += 1
            continue
        match = _WORD.match(command, position)
        if not match:
            return []
        result.append(next(s for s in match.groups() if s is not None))
        position = match.end()
    return result


# Only options with known arity and effect. In particular, never accept option
# abbreviations, response files, arbitrary interpreter flags or nested commands.
_FLAGS = {
    "--json", "--no-shapes", "--no-readtime", "--strict-read", "--allow-dense-text",
    "--preview", "--qa-sheet", "--audit-only", "--no-sfx", "--no-cut-silence",
}
_OUTPUTS = {"--out", "--out-dir", "--work-dir"}
_VALUES = {
    "--widths", "--at", "--every", "--cols", "--width", "--height", "--t",
    "--tempo", "--preset", "--voice", "--text", "--script", "--lang", "--profile",
    "--style", "--engine", "--threshold", "--max-beats", "--mode", "--title",
}
_COMMANDS = {
    "vidgen": {"plan", "qa", "doctor", "templates", "voices", "dissect", "snap", "scaffold"},
    "edit_studio": {"doctor", "presets", "sfx", "plan", "render", "mosaic", "sub", "compare"},
    "media_common.video_library": {"list", "search", "info"},
    "vs": {"speak", "project", "dub", "lint-script"},
}


def _studio(module: str, args: list[str], paths: _Paths) -> bool:
    if args == ["--help"] and module != "vs":
        return True
    if not args or args[0] not in _COMMANDS[module]:
        return False
    sub = args[0]
    operands = []
    options = iter(args[1:])
    has_output = False
    for arg in options:
        if arg in _FLAGS:
            continue
        if not arg.startswith("-"):
            if not paths.local(arg):
                return False
            operands.append(arg)
            continue
        option, eq, value = arg.partition("=")
        if option not in _OUTPUTS and option not in _VALUES:
            return False
        if not eq:
            value = next(options, "")
        if not value or value.startswith("-"):
            return False
        if option in _OUTPUTS:
            if not paths.writable(value):
                return False
            has_output |= option == "--out"
        elif not paths.local(value):
            return False

    # Some subcommands also create scratch data or default outputs without
    # receiving those folders on the command line.
    if sub in {"qa", "dissect", "plan", "mosaic", "render", "sub"} and not paths.writable("work"):
        return False
    if sub in {"render", "compare"} and not has_output and not paths.writable("output"):
        return False
    if sub == "scaffold":
        return (len(operands) == 1 and bool(re.fullmatch(r"[\w-]+", operands[0]))
                and paths.writable("projects/" + operands[0]))
    if sub in {"sub", "snap"} and not has_output:
        return len(operands) == 1 and paths.writable(operands[0])
    return True


def _python(args: list[str], paths: _Paths) -> bool:
    while args:
        if args[:2] == ["-X", "utf8"]:
            args = args[2:]
        elif args[0] in {"-Xutf8", "-B", "-u"}:
            args = args[1:]
        else:
            break
    if len(args) >= 2 and args[0] == "-m" and args[1] in _COMMANDS and args[1] != "vs":
        return _studio(args[1], args[2:], paths)
    # Other tools include installers, synchronizers and arbitrary test runners.
    if len(args) < 2:
        return False
    if paths.trusted(args[0], "tools/empire_review.py"):
        return (len(args) == 2 and args[1].endswith(".json") and paths.writable(args[1])
                and paths.writable("work"))
    if not paths.trusted(args[0], "tools/mp4_sheet.py"):
        return False
    if not paths.writable(args[1]) or not args[1].lower().endswith(".mp4"):
        return False
    if not paths.writable(args[1][:-4] + "-review"):
        return False
    options = iter(args[2:])
    for name in options:
        value = next(options, "")
        if name == "--every":
            if not re.fullmatch(r"[1-9]\d{0,3}(?:\.\d+)?|0\.[1-9]\d*", value):
                return False
        elif name not in {"--cols", "--width"} or not re.fullmatch(r"[1-9]\d{0,3}", value):
            return False
    return True


_MEDIA = {".mp4", ".mov", ".mkv", ".webm", ".avi", ".wav", ".mp3", ".flac",
          ".m4a", ".aac", ".ogg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".srt"}
_FF_VALUES = {"-v", "-loglevel", "-ss", "-t", "-to", "-c", "-c:v", "-c:a",
              "-codec", "-preset", "-crf", "-pix_fmt", "-r", "-ar", "-ac",
              "-b:v", "-b:a", "-q:v", "-frames:v", "-vframes", "-movflags", "-map"}


# Numbers only: other filters and expressions can read or write files.
_FILTERS = r"(?:(?:scale|fps|tile|crop|pad)=-?[\d.]+(?:[:x/]-?[\d.]+)*(?:,(?!$)|$))+"


def _ffmpeg(args: list[str], paths: _Paths, *, probe: bool) -> bool:
    if args == ["-version"]:
        return True
    flags = {"-hide_banner", "-nostdin"}
    values = {"-v", "-loglevel"}
    if probe:
        flags.update({"-show_format", "-show_streams", "-show_chapters", "-show_packets",
                      "-show_frames", "-count_frames", "-count_packets"})
        values.update({"-of", "-print_format", "-show_entries", "-select_streams"})
    else:
        flags.update({"-y", "-n", "-an", "-vn", "-sn", "-dn", "-shortest", "-nostats"})
        values.update(_FF_VALUES)
    options = iter(args)
    inputs = outputs = 0
    for arg in options:
        if arg in flags:
            continue
        if arg in values:
            if not re.fullmatch(r"[a-zA-Z0-9_+.][\w.:,=+-]*", next(options, "")):
                return False
        elif not probe and arg == "-vf":
            if not re.fullmatch(_FILTERS, next(options, "")):
                return False
        elif arg == "-i" or not arg.startswith("-"):
            file = next(options, "") if arg == "-i" else arg
            if file.startswith("-") or Path(file).suffix.lower() not in _MEDIA:
                return False
            if probe or arg == "-i":
                if not paths.local(file):
                    return False
                inputs += 1
            else:
                if not paths.writable(file):
                    return False
                outputs += 1
        else:
            return False
    return inputs > 0 and (probe or outputs > 0)


_LIST_FLAGS = {
    "ls": {"-a", "-l", "-la", "-al", "-lh", "-Force", "-Name"},
    "dir": {"-Force", "-Name"},
    "cat": {"-n"},
    "type": set(),
    "get-content": {"-Raw"},
    "rg": {"-n", "-i", "-l", "-F", "-w", "-c", "--files", "--line-number",
           "--ignore-case", "--fixed-strings", "--files-with-matches"},
    "git": {"-s", "-b", "-p", "-u", "--short", "--branch", "--porcelain", "--stat",
            "--name-only", "--name-status", "--cached", "--staged", "--oneline",
            "--no-ext-diff", "--no-textconv", "--no-patch", "--graph", "--decorate", "--"},
}


def _simple(words: list[str], paths: _Paths) -> bool:
    if not words:
        return False
    exe, *args = words
    name = exe.lower().removesuffix(".exe")
    if name == "python" or paths.trusted(name + ".exe", ".venv/Scripts/python.exe"):
        return _python(args, paths)
    if paths.trusted(exe, "voice_studio/vs.ps1"):
        return _studio("vs", args, paths)
    if name in {"ffmpeg", "ffprobe"}:
        return _ffmpeg(args, paths, probe=name == "ffprobe")
    if name == "mkdir":
        folders = [a for a in args if a != "-p"]
        return bool(folders) and all(paths.writable(a) for a in folders)
    if name == "cp":  # the same reach as the Write tool
        files = [a for a in args if a not in ("-n", "-p", "-v")]
        return (len(files) >= 2 and not any(f.startswith("-") for f in files)
                and all(map(paths.readable, files[:-1])) and paths.writable(files[-1]))
    if name not in _LIST_FLAGS:
        return False
    if name == "git":
        if not args or args[0] not in {"status", "diff", "log", "show"}:
            return False
        args = args[1:]
    operands = []
    for arg in args:
        if arg in _LIST_FLAGS[name] or (name == "git" and re.fullmatch(r"-\d+", arg)):
            continue
        path = paths.local(arg)
        if arg.startswith("-") or not path or "," in arg:  # two paths in PowerShell
            return False
        operands.append(path)
    # An implicit recursive search can read credentials under an innocent directory.
    if name == "rg" and "--files" not in args:
        return len(operands) >= 2 and not any(p.is_dir() for p in operands[1:])
    return True


def _edits_text(command: str) -> bool:
    """Shell and inline Python used as a text editor."""
    if re.search(r"\bsed\s+(?:-\w+\s+)*-\w*i", command):
        return True
    inline = re.search(r"\bpython[\w.]*['\x22]?(?:\s+-(?!c\b)\S+(?:\s+utf8)?)*\s+(?:-c\b|-?\s*<<)", command)
    return bool(inline and re.search(r"write_text|\.write\(|open\([^)]*['\x22][wa]\+?['\x22]", command))


def _local_tool(command: str, paths: _Paths) -> bool:
    """A single media or project-script command. It needs consent, but may be remembered."""
    # Quoted filter graphs contain ; and []. Both shells keep these literals intact.
    bare = re.sub(r"'[^']*'|\"[^\"$`]*\"", " _ ", command)
    if re.search(r"[;|&<>$`(){}\r\n'\"]", bare):
        return False
    exe, *args = bare.split() or [""]
    name = exe.lower().removesuffix(".exe")
    if name in {"ffmpeg", "ffprobe"}:
        return True
    if paths.trusted(exe, "voice_studio/vs.ps1"):  # bank and enroll change the voice library
        return args[:1] != [] and args[0] in _COMMANDS["vs"]
    if name != "python" and not paths.trusted(name + ".exe", ".venv/Scripts/python.exe"):
        return False
    while args and args[0] in {"-X", "utf8", "-Xutf8", "-B", "-u"}:
        args = args[1:]
    if args[:1] == ["-m"]:
        return args[1:2] != [] and args[1] in _COMMANDS and args[1] != "vs"
    script = paths.local(args[0]) if args else None
    return bool(script and script.suffix == ".py" and paths.writable(args[0]))


def judge(action: Action, *, mode: str, repo: Path, voice_root: Path,
          remembered: frozenset[str] = frozenset()) -> Verdict:
    """Plan permits only read actions. Recheck every command before using exact consent."""
    command = action.command
    if (not isinstance(action.paths, tuple) or not all(isinstance(p, str) for p in action.paths)
            or not isinstance(command, str) or not isinstance(action.tool, str)):
        return _PLAN if mode == "plan" else _ASK
    try:
        paths = _Paths(repo.resolve(), voice_root.resolve())
        local = [paths.local(p) for p in action.paths]
        _protect(command)
        plain = command.translate(str.maketrans("", "", "'\"\x60"))
        _protect(plain)
        _protect(plain.replace("\\", ""))
        words = _words(command)
        # Resolve secret aliases even when the command itself is unrecognised.
        for word in words[1:]:
            paths.local(word.partition("=")[2] if "=" in word else word)
        if re.search(r"(?i)(?:^|\s)-m\s*vidgen\s+build(?:\s|$)", plain):
            return Verdict("deny", "Dùng công cụ video_build", "high")
        if mode not in ("auto", "ask", "plan"):
            return _ASK
        if _PAID_NAME.search(plain) or _PAID_NAME.search(action.tool) or action.tool == "paid":
            return _PLAN if mode == "plan" else _PAID
        if action.kind != "command" and command:
            return _PLAN if mode == "plan" else _ASK
        if not all(local):
            return _PLAN if mode == "plan" and action.kind != "read" else _ASK
        if action.kind == "web" or (action.kind == "read" and action.paths):
            return _READ
        if action.kind == "mcp" and action.tool in {
            "video_list", "video_open", "voice_search", "job_status", "show", "ask_user",
        }:
            return _READ
        if mode == "plan":
            return _PLAN
        if action.kind == "command":
            commands = segments(command)
            if not _simple(words, paths) and not (
                    commands and not opens_listed(commands) and all(looks(c, paths) or _simple(c, paths) for c in commands)):
                if _edits_text(command):
                    return _EDIT
                if not _local_tool(command, paths):
                    return Verdict("ask", "Lệnh này có thể thay đổi dữ liệu trên máy. Cần bạn duyệt.", "high")
                return _AUTO if command in remembered else Verdict(
                    "ask", "AI muốn chạy công cụ dựng video hoặc mã riêng của dự án.", "low")
            return _AUTO if mode == "auto" or command in remembered else _ASK
        if mode == "auto":
            if action.kind == "write" and action.paths and all(paths.writable(p) for p in action.paths):
                return _AUTO
            if action.kind == "mcp" and action.tool in {
                "video_check", "voice_check", "voice_speak", "video_build",
            } and all(paths.writable(p) for p in action.paths):
                return _AUTO
        return _ASK
    except _SensitivePath:
        return _SECRET
    except (OSError, RuntimeError, ValueError):
        return _PLAN if mode == "plan" else _ASK
