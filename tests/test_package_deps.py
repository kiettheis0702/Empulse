"""Check package dependencies without importing application code or ML libraries."""
import ast
import re
import sys

import pytest

tomllib = pytest.importorskip("tomllib", reason="reading pyproject.toml needs Python 3.11+")


DISTRIBUTION = "vidempire"
PACKAGE_GROUP = {
    "vidgen": "vidgen",
    "media_common": "media",
    "edit_studio": "edit",
    "studio_hub": "hub",
    "voice_studio": "vivoice",
    "studio_app": "vivoice",
}
LOCAL = {*PACKAGE_GROUP, "voicecard", "tools", "projects", "__future__"}
# Modules loaded from checkouts outside the repo, not from a distribution.
EXTERNAL = {"core": "vidgen/lemo.py imports core.audio.sampler from the Lemo-Opuscar checkout"}
IMPORT_TO_DIST = {"PIL": "pillow", "perth": "resemble-perth"}
# ast.TryStar (except*) exists from Python 3.11.
TRY_NODES = tuple(getattr(ast, name) for name in ("Try", "TryStar") if hasattr(ast, name))
NOT_IN_LOCK = {
    "zipvoice": "tools/engine_spike.py loads a ViZipvoice checkout in .venv-zipvoice",
}


def pytest_generate_tests(metafunc):
    if "package" in metafunc.fixturenames:
        metafunc.parametrize("package", list(PACKAGE_GROUP))


def dist_name(requirement):
    name = re.match(r"[a-zA-Z0-9._-]+", requirement.strip())[0]
    return re.sub(r"[-_.]+", "-", name).lower()


def guards_import(handler):
    """A handler that re-raises still makes the import required."""
    if any(isinstance(statement, ast.Raise) for statement in handler.body):
        return False
    if handler.type is None:
        return True
    errors = handler.type.elts if isinstance(handler.type, ast.Tuple) else [handler.type]
    return any(ast.unparse(error) in {"ImportError", "ModuleNotFoundError", "Exception"}
               for error in errors)


def dynamic_import(call):
    """Literal `importlib.import_module("x")` or `__import__("x")`; relative names are local."""
    func = call.func
    name = func.id if isinstance(func, ast.Name) else func.attr if isinstance(func, ast.Attribute) else None
    if name not in {"import_module", "__import__"} or not call.args:
        return None
    first = call.args[0]
    if isinstance(first, ast.Constant) and isinstance(first.value, str) and not first.value.startswith("."):
        return first.value
    return None


def is_worker(node):
    return isinstance(node, ast.Assign) and any(
        isinstance(target, ast.Name) and target.id == "_WORKER_CODE" for target in node.targets
    )


def imports(node, guarded=False):
    if isinstance(node, ast.Import):
        for alias in node.names:
            yield alias.name, guarded
    elif isinstance(node, ast.ImportFrom):
        if not node.level:
            yield node.module, guarded
    elif isinstance(node, ast.If) and ast.unparse(node.test) in {"TYPE_CHECKING", "typing.TYPE_CHECKING"}:
        for child in node.orelse:
            yield from imports(child, guarded)
    elif isinstance(node, TRY_NODES) and any(map(guards_import, node.handlers)):
        for child in node.body:
            yield from imports(child, True)
        for child in [*node.handlers, *node.orelse, *node.finalbody]:
            yield from imports(child, guarded)
    elif is_worker(node):
        # transcribe_media_words launches this optional subprocess with VOICE_STUDIO_PY.
        yield from imports(ast.parse(node.value.value), guarded=True)
    else:
        guarded = guarded or isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
        if isinstance(node, ast.Call) and (module := dynamic_import(node)):
            yield module, guarded
        for child in ast.iter_child_nodes(node):
            yield from imports(child, guarded)


def distributions(tree, *, guarded):
    for module, is_guarded in imports(tree):
        name = module.partition(".")[0]
        if is_guarded == guarded and name not in sys.stdlib_module_names and name not in LOCAL | EXTERNAL.keys():
            yield dist_name(IMPORT_TO_DIST.get(name, name))


def package_imports(folder, *, guarded):
    assert folder.is_dir()
    names = set()
    for path in folder.rglob("*.py"):
        if "tests" in path.relative_to(folder).parts:
            continue
        tree = ast.parse(path.read_bytes(), filename=str(path))
        names.update(distributions(tree, guarded=guarded))
    return names


def project(root):
    return tomllib.loads((root / "pyproject.toml").read_text(encoding="utf-8"))["project"]


def references(requirements):
    for requirement in requirements:
        if dist_name(requirement) == DISTRIBUTION:
            extras = re.search(r"\[([^]]+)\]", requirement)
            assert extras, f"Missing group in {requirement}"
            yield from (dist_name(name) for name in extras[1].split(","))


def resolve(group, groups, stack=()):
    assert group not in stack, f"Cyclic group reference: {stack} -> {group}"
    requirements = groups.get(group, [])
    names = {dist_name(item) for item in requirements} - {DISTRIBUTION}
    for other in references(requirements):
        names.update(resolve(other, groups, (*stack, group)))
    return names


def requirement_names(path):
    return {dist_name(line) for line in path.read_text(encoding="utf-8").splitlines()
            if line.strip() and not line.lstrip().startswith("#")}


def test_required_imports_are_declared(package, pytestconfig):
    root = pytestconfig.rootpath
    groups = project(root)["optional-dependencies"]
    required = package_imports(root / package, guarded=False)
    assert required <= resolve(PACKAGE_GROUP[package], groups)


def test_guarded_imports_are_declared(package, pytestconfig):
    root = pytestconfig.rootpath
    groups = project(root)["optional-dependencies"]
    group = PACKAGE_GROUP[package]
    guarded = package_imports(root / package, guarded=True)
    assert guarded <= resolve(group, groups) | resolve(group + "-extra", groups)


def test_groups_follow_import_boundaries(pytestconfig):
    metadata = project(pytestconfig.rootpath)
    assert dist_name(metadata["name"]) == DISTRIBUTION
    assert metadata["dependencies"] == []
    groups = metadata["optional-dependencies"]
    assert {*PACKAGE_GROUP.values(), "dev"} <= groups.keys()
    assert "voicecard" not in groups
    expected = {"vidgen": ["media"], "vivoice": ["media"], "edit": ["vidgen"], "hub": ["edit"]}
    for group, requirements in groups.items():
        assert list(references(requirements)) == expected.get(group, []), group


def test_voicecard_has_no_third_party_imports(pytestconfig):
    folder = pytestconfig.rootpath / "voicecard"
    assert not package_imports(folder, guarded=False)
    assert not package_imports(folder, guarded=True)


def test_whisper_worker_imports_are_available_in_voice_venv(pytestconfig):
    # Optional for edit_studio, but the worker's top-level imports must work on D:.
    root = pytestconfig.rootpath
    tree = ast.parse((root / "edit_studio/subtitles_asr.py").read_bytes())
    worker, = (node for node in ast.walk(tree) if is_worker(node))
    required = set(distributions(ast.parse(worker.value.value), guarded=False))
    assert required <= resolve("vivoice", project(root)["optional-dependencies"])


def test_vivoice_groups_are_pinned_in_lock(pytestconfig):
    root = pytestconfig.rootpath
    groups = project(root)["optional-dependencies"]
    names = resolve("vivoice", groups) | resolve("vivoice-extra", groups)
    locked = requirement_names(root / "voice_studio/requirements-lock.txt")
    assert names - locked == NOT_IN_LOCK.keys()


def test_repo_requirements_cover_repo_venv_groups(pytestconfig):
    root = pytestconfig.rootpath
    groups = project(root)["optional-dependencies"]
    required = requirement_names(root / "requirements.txt")
    for group in ("vidgen", "media", "edit", "hub", "dev"):
        assert resolve(group, groups) <= required, group


def scan(source):
    return {name: guarded for name, guarded in imports(ast.parse(source))}


def test_scanner_reads_literal_dynamic_imports():
    found = scan(
        "import importlib\n"
        "importlib.import_module('qa_dyn')\n"
        "__import__('qa_dunder')\n"
        "importlib.import_module('.local', 'pkg')\n"
        "def load():\n"
        "    importlib.import_module('qa_lazy')\n"
    )
    assert (found["qa_dyn"], found["qa_dunder"], found["qa_lazy"]) == (False, False, True)
    assert ".local" not in found


def test_reraising_handler_is_not_a_guard():
    found = scan(
        "try:\n    import qa_raise\nexcept ImportError:\n    raise\n"
        "try:\n    import qa_wrap\nexcept ImportError as exc:\n    raise RuntimeError('install it') from exc\n"
        "try:\n    import qa_soft\nexcept ImportError:\n    qa_soft = None\n"
    )
    assert found == {"qa_raise": False, "qa_wrap": False, "qa_soft": True}
