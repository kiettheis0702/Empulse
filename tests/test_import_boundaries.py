"""Check the package graph without importing any application or ML dependency."""
import ast
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALLOWED = {
    "voicecard": set(),
    "media_common": {"voicecard"},
    "vidgen": {"voicecard"},
    "voice_studio": {"voicecard", "media_common"},
    "edit_studio": {"vidgen", "voicecard", "media_common"},
    "studio_hub": set(),  # unrestricted
}


def imports(tree):
    """Include imports in functions, importlib aliases and the inline ASR worker."""
    libraries = {"importlib"}
    loaders = {"import_module"}
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for item in node.names:
                if item.name == "importlib":
                    libraries.add(item.asname or item.name)
                yield node.lineno, item.name
        elif isinstance(node, ast.ImportFrom) and not node.level:
            if node.module == "importlib":
                loaders.update(i.asname or i.name for i in node.names if i.name == "import_module")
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
        if ((isinstance(func, ast.Name) and func.id in loaders)
                or (isinstance(func, ast.Attribute) and func.attr == "import_module"
                    and isinstance(func.value, ast.Name) and func.value.id in libraries)):
            name = node.args[0] if node.args else next((k.value for k in node.keywords if k.arg == "name"), None)
            if isinstance(name, ast.Constant) and isinstance(name.value, str):
                yield node.lineno, name.value


def test_import_boundaries():
    violations = []
    for source, allowed in ALLOWED.items():
        for path in sorted((ROOT / source).rglob("*.py")):
            tree = ast.parse(path.read_bytes(), filename=str(path))
            for line, module in sorted(imports(tree)):
                target = module.partition(".")[0]
                if not target or target == source or source == "studio_hub":
                    continue
                if source == "voicecard":
                    forbidden = target not in sys.stdlib_module_names
                else:
                    forbidden = target in ALLOWED and target not in allowed
                if forbidden:
                    violations.append(f"{path.relative_to(ROOT).as_posix()}:{line}  {source} -> {module}")
    # This root test must exercise the contract directly, not the compatibility shims.
    path = ROOT / "tests/test_tts.py"
    for line, module in sorted(imports(ast.parse(path.read_bytes()))):
        if module in {"vidgen.voice_card", "vidgen.studio_voices"}:
            violations.append(f"tests/test_tts.py:{line}  tests.test_tts -> {module}")
    assert not violations, "Forbidden imports:\n" + "\n".join(violations)
