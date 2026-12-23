"""Check the package graph without importing any application or ML dependency."""
import ast
import sys
from importlib.util import resolve_name
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALLOWED = {
    "voicecard": set(),
    "media_common": {"voicecard"},
    "vidgen": {"voicecard", "media_common"},
    "voice_studio": {"voicecard", "media_common"},
    "studio_app": {"voice_studio", "voicecard", "media_common"},
    "edit_studio": {"vidgen", "voicecard", "media_common"},
    "studio_worker": {"vidgen", "edit_studio", "media_common"},
    "studio_hub": {"studio_app", "vidgen", "voice_studio", "edit_studio", "media_common", "voicecard"},
}


def literal_arg(call, index, keyword):
    value = call.args[index] if len(call.args) > index else next(
        (k.value for k in call.keywords if k.arg == keyword), None
    )
    if isinstance(value, ast.Constant) and isinstance(value.value, str):
        return value.value


def imports(tree):
    """Include imports in functions, literal dynamic imports and the inline ASR worker."""
    libraries = {"importlib": "import_module", "builtins": "__import__"}
    loaders = {name: name for name in libraries.values()}
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for item in node.names:
                if item.name in libraries:
                    libraries[item.asname or item.name] = libraries[item.name]
                yield node.lineno, item.name
        elif isinstance(node, ast.ImportFrom) and not node.level:
            if node.module in libraries:
                for item in node.names:
                    if item.name == libraries[node.module]:
                        loaders[item.asname or item.name] = item.name
            if node.module == "vidgen":
                for item in node.names:
                    yield node.lineno, f"vidgen.{item.name}"
            else:
                yield node.lineno, node.module
        elif isinstance(node, ast.Assign) and any(
            isinstance(t, ast.Name) and t.id == "_WORKER_CODE" for t in node.targets
        ) and isinstance(node.value, ast.Constant):
            worker = ast.parse(node.value.value)
            yield from imports(ast.increment_lineno(worker, node.value.lineno - 1))

    for node in ast.walk(tree):
        if not isinstance(node, ast.Call):
            continue
        func = node.func
        if isinstance(func, ast.Name) and func.id in loaders:
            loader = loaders[func.id]
        elif (isinstance(func, ast.Attribute) and isinstance(func.value, ast.Name)
              and func.attr == libraries.get(func.value.id)):
            loader = func.attr
        else:
            continue
        name = literal_arg(node, 0, "name")
        if not name:
            continue
        if loader == "import_module" and name.startswith("."):
            package = literal_arg(node, 1, "package")
            if not package:
                continue
            name = resolve_name(name, package)
        yield node.lineno, name


def test_import_boundaries():
    violations = []
    for source, allowed in ALLOWED.items():
        for path in sorted((ROOT / source).rglob("*.py")):
            tree = ast.parse(path.read_bytes(), filename=str(path))
            for line, module in sorted(imports(tree)):
                target = module.partition(".")[0]
                if not target or target == source:
                    continue
                if source == "voicecard":
                    forbidden = target not in sys.stdlib_module_names
                else:
                    forbidden = target in ALLOWED and target not in allowed
                if forbidden:
                    violations.append(f"{path.relative_to(ROOT).as_posix()}:{line}  {source} -> {module}")
    # The TTS test must exercise the voicecard contract directly.
    path = ROOT / "vidgen/tests/test_tts.py"
    for line, module in sorted(imports(ast.parse(path.read_bytes()))):
        if module in {"vidgen.voice_card", "vidgen.studio_voices"}:
            violations.append(f"vidgen/tests/test_tts.py:{line}  vidgen.tests.test_tts -> {module}")
    assert not violations, "Forbidden imports:\n" + "\n".join(violations)
