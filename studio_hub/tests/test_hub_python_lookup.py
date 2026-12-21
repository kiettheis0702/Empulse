import sys
from pathlib import Path

from studio_hub.inventory import repo_python


def test_repo_python_prefers_windows_venv(tmp_path):
    windows = tmp_path / ".venv/Scripts/python.exe"
    posix = tmp_path / ".venv/bin/python"
    for python in (windows, posix):
        python.parent.mkdir(parents=True)
        python.touch()
    assert repo_python(tmp_path) == windows


def test_repo_python_uses_posix_venv(tmp_path):
    python = tmp_path / ".venv/bin/python"
    python.parent.mkdir(parents=True)
    python.touch()
    assert repo_python(tmp_path) == python


def test_repo_python_falls_back_to_running_interpreter(tmp_path):
    assert repo_python(tmp_path) == Path(sys.executable)
