import sys
from pathlib import Path

from tools.run_tests import Suite, main, parse_summary, resolve_python


def test_unknown_package_exits_2():
    assert main(["--package", "nope"]) == 2


def test_list_prints_every_suite(capsys):
    assert main(["--list"]) == 0
    names = [line.split()[0] for line in capsys.readouterr().out.splitlines()]
    assert names == ["contracts", "vidgen", "edit_studio", "studio_worker", "studio_hub", "media_common", "voice_studio",
                     "studio_app", "web"]


def test_runs_suites_in_order_and_reports_failure(tmp_path, capsys):
    suites = (Suite("a", "first", "repo"), Suite("b", "second", "repo"))
    for suite, result in zip(suites, ("True", "False")):
        folder = tmp_path / suite.path
        folder.mkdir()
        (folder / "test_example.py").write_text(f"def test_example(): assert {result}\n")

    assert main([], suites=suites, repo_root=tmp_path) == 1
    lines = capsys.readouterr().out.splitlines()
    rows = [line.split() for line in lines if line.startswith(("a ", "b "))]
    assert [row[0] for row in rows] == ["a", "b"]
    assert "PASS" in rows[0] and "1 passed" in " ".join(rows[0])
    assert "FAIL" in rows[1] and "1 failed" in " ".join(rows[1])


def test_missing_dir_is_skip(tmp_path, capsys):
    suites = (Suite("missing", "absent/tests", "repo"),)
    assert main([], suites=suites, repo_root=tmp_path) == 0
    assert "SKIP" in capsys.readouterr().out


def test_no_tests_collected_is_skip(tmp_path, capsys):
    suites = (Suite("only", ".", "repo"),)
    (tmp_path / "test_only.py").write_text("import pytest\n@pytest.mark.integration\ndef test_one(): pass\n")
    assert main([], suites=suites, repo_root=tmp_path) == 0
    assert "SKIP (no tests)" in capsys.readouterr().out


def test_missing_voice_python_is_skip(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("VOICE_STUDIO_PYTHON", str(tmp_path / "missing"))
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    suites = (Suite("voice", ".", "voice"),)
    assert main([], suites=suites, repo_root=tmp_path) == 0
    assert "SKIP (missing Python)" in capsys.readouterr().out


def test_resolve_python_prefers_override_then_windows_then_posix(tmp_path):
    env = {"VOICE_STUDIO_ROOT": str(tmp_path), "VOICE_STUDIO_PYTHON": str(tmp_path / "custom")}
    assert resolve_python("repo", tmp_path, env) == Path(sys.executable)
    for name in (".venv/bin/python", ".venv/Scripts/python.exe"):
        python = tmp_path / name
        python.parent.mkdir(parents=True)
        python.touch()
        for kind in ("repo", "voice"):
            assert resolve_python(kind, tmp_path, env) == python
    (tmp_path / "custom").touch()
    assert resolve_python("voice", tmp_path, env) == tmp_path / "custom"


def test_selects_package_and_forwards_pytest_args(tmp_path, monkeypatch, capsys):
    monkeypatch.setenv("VOICE_STUDIO_PYTHON", sys.executable)
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    suites = (Suite("other", "absent", "repo"), Suite("selected", ".", "voice"))
    (tmp_path / "test_choices.py").write_text(
        "import os, pytest\n"
        "from pathlib import Path\n"
        "@pytest.mark.integration\n"
        "def test_keep():\n"
        "    assert Path(os.environ['VOICE_STUDIO_ROOT']) == Path.cwd()\n"
        "    assert os.environ['PYTHONIOENCODING'] == 'utf-8'\n"
        "@pytest.mark.integration\n"
        "def test_drop(): assert False\n"
        "def test_keep_offline(): assert False\n"
    )
    args = ["--package", "selected", "--integration", "--", "-k", "keep"]
    assert main(args, suites=suites, repo_root=tmp_path) == 0
    output = capsys.readouterr().out
    assert "1 passed" in output and "2 deselected" in output
    assert "SKIP" not in output


def test_parse_summary():
    assert parse_summary("...\n267 passed, 23 deselected in 12.30s\n") == "267 passed, 23 deselected in 12.30s"


def test_web_skip_with_install_instructions(tmp_path, monkeypatch, capsys):
    (tmp_path / "web").mkdir()
    for binary in (None, "installed"):
        monkeypatch.setattr("tools.run_tests.shutil.which", lambda name: binary)
        assert main(["--package", "web"], repo_root=tmp_path) == 0
        output = capsys.readouterr().out
        assert "SKIP" in output and "npm ci" in output


def test_web_commands_isolate_build_and_ignore_pytest_flags(tmp_path, monkeypatch):
    from types import SimpleNamespace

    tsc = tmp_path / "web/node_modules/typescript/bin/tsc"
    tsc.parent.mkdir(parents=True)
    tsc.touch()
    monkeypatch.setattr("tools.run_tests.shutil.which", lambda name: name)
    calls = []

    def run(command, cwd, env):
        assert cwd == tmp_path / "web"
        calls.append((command, env.get("STUDIO_TEST_DIST")))
        return SimpleNamespace(returncode=0)

    monkeypatch.setattr("tools.run_tests.subprocess.run", run)
    for flags in ([], ["--integration"]):
        assert main(["--package", "web", *flags, "--", "-k", "abc"], repo_root=tmp_path) == 0
    assert [cmd for cmd, _ in calls] == [
        ["node", str(tsc), "--noEmit"], ["npm", "test"], ["npm", "run", "build"], ["npm", "run", "e2e"],
    ]
    assert calls[2][1] and calls[2][1] == calls[3][1]
    assert not Path(calls[2][1]).exists()

    monkeypatch.setattr("tools.run_tests.subprocess.run", lambda *a, **kw: SimpleNamespace(returncode=1))
    assert main(["--package", "web"], repo_root=tmp_path) == 1
