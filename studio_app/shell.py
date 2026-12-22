"""Split a shell line into plain commands and recognise the ones that only look at files.

Bash and PowerShell read the same characters differently. Anything that could mean
something else in either of them (escapes, variables, substitution, braces, comments)
yields no segments, so the caller falls back to asking.
"""
from __future__ import annotations

import re

_TOKEN = re.compile(r"""
    (?P<space>[ \t]+)
  | (?P<quiet>2>[ ]?/dev/null|2>[ ]?\$null|2>&1)(?=[ \t;|&]|$)
  | (?P<cut>&&|\|\||;|\|)
  | (?P<word>(?:[\w.,:/=+~^*?\[\]\\-]+(?:'[^'\n]*'|"[^"\n`]*")? | '[^'\n]*' | "[^"\n`]*")(?=[ \t;|&]|$))
""", re.X)
_PART = re.compile(r"""'([^']*)'|"([^"]*)"|([^'"]+)""")


def segments(command: str) -> list[list[str]]:
    """Return every command of a pipeline or sequence, or [] when any part is unclear."""
    result: list[list[str]] = [[]]
    position = 0
    command = command.strip()
    while position < len(command):
        match = _TOKEN.match(command, position)
        if not match:
            return []
        position = match.end()
        if match["cut"]:
            result.append([])
        elif raw := match["word"]:
            word = ""
            for single, double, bare in _PART.findall(raw):
                # "$" only ends a regular expression. \" closes the string in PowerShell only.
                if re.search(r"\$(?![|) ]|$)|\\$", double) or re.search(r"\\(?![\w.-])", bare):
                    return []
                word += single or double or bare
            result[-1].append(word)
    return result if all(result) else []


# sed can also write files and run programs. Only accept ranges to print.
_LINE = r"(?:\d+|\$|/[^/\n]*/)"
_PRINT = re.compile(rf"{_LINE}(?:,(?:{_LINE}|\+\d+))?p(?:;{_LINE}(?:,(?:{_LINE}|\+\d+))?p)*")
_NUMBER = re.compile(r"\d{1,9}")
# name: (combinable short flags, short flags that take a value, long flags)
_READERS = {
    "ls": ("aAlhtrS1RdF", "", {"-Force", "-Name"}),
    "dir": ("", "", {"-Force", "-Name"}),
    "cat": ("nAbs", "", set()),
    "type": ("", "", set()),
    "get-content": ("", "", {"-Raw"}),
    "head": ("q", "nc", set()),
    "tail": ("q", "nc", set()),
    "wc": ("lwcm", "", set()),
    "sort": ("nrufV", "k", set()),
    "uniq": ("cdui", "", set()),
    "cut": ("s", "dfc", set()),
    "tr": ("", "", set()),
    "grep": ("nEiFclvowhHrRqsP", "ABCme", {"--include", "--exclude", "--exclude-dir", "--color"}),
    "rg": ("niFwclovU", "ABCmgte", {"--files", "--line-number", "--ignore-case", "--fixed-strings",
                                   "--files-with-matches", "--no-heading"}),
    "sed": ("nE", "", set()),
    "find": ("", "", set()),
    "echo": ("", "", set()),
}
_FIND = {"-name", "-iname", "-type", "-maxdepth", "-mindepth", "-size", "-path"}


def _operands(name: str, args: list[str]) -> list[str] | None:
    """The words that are not options, or None when an option is not known to be harmless."""
    flags, valued, long = _READERS[name]
    result, options, pattern = [], iter(args), False
    for arg in options:
        if not arg.startswith("-") or arg == "-":
            result.append(arg)
        elif arg in long or arg.partition("=")[0] in long and "=" in arg:
            continue
        elif name in ("head", "tail") and _NUMBER.fullmatch(arg[1:]):
            continue
        else:
            body = arg[1:].lstrip(flags)
            if body and body[0] in valued and not body.startswith("-"):
                pattern |= body[0] == "e"
                if len(body) == 1 and next(options, None) is None:
                    return None
            elif body or len(arg) == 1:
                return None
    if name in ("grep", "rg") and not pattern and "--files" not in args:
        if not result:
            return None
        result = result[1:]
    return result


def looks(words: list[str], paths=None) -> bool:
    """A command that cannot write. With `paths`, every file it names must be readable too."""
    name, args = words[0].lower().removesuffix(".exe"), words[1:]
    if name == "cd" and paths:
        return len(args) == 1 and paths.local(args[0]) == paths.repo
    if name not in _READERS:
        return False
    if name in ("echo", "tr"):  # neither opens a file
        return True
    if name == "find":
        files = []
        while args and not args[0].startswith("-"):
            files.append(args.pop(0))
        while args:
            if args.pop(0) not in _FIND or not args:
                return False
            args.pop(0)
    else:
        files = _operands(name, args)
        if files is None:
            return False
        if name == "uniq" and files:  # its second operand is an output file
            return False
        if name == "sed":
            if "-n" not in args or not files or not _PRINT.fullmatch(files.pop(0)):
                return False
    if not paths:
        return True
    recursive = name == "rg" or name == "grep" and any(re.fullmatch(r"-\w*[rR]\w*", a) for a in args)
    if recursive and "--files" not in args and not files:
        return False
    return all(paths.readable(file, contents=recursive and "--files" not in args) for file in files)
