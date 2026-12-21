"""Exercise the launcher and its child in separate interpreters."""
import os
import signal
import subprocess
import sys
import time
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]


@pytest.mark.parametrize("sig", [signal.SIGTERM] if os.name == "nt" else [signal.SIGTERM, signal.SIGINT])
def test_child_exits_with_launcher(tmp_path, sig):
    marker = tmp_path / "child.pid"
    child = (
        "import os, sys, time; from pathlib import Path; "
        "Path(sys.argv[1]).write_text(str(os.getpid())); time.sleep(60)"
    )
    launcher = (
        "import sys; from media_common.proc import run_tied; "
        "sys.exit(run_tied([sys.executable, '-c', sys.argv[1], sys.argv[2]], cwd='.'))"
    )
    # On Windows avoid killing just the venv redirector instead of the launcher.
    python = sys._base_executable if os.name == "nt" else sys.executable
    parent = subprocess.Popen([python, "-c", launcher, child, str(marker)], cwd=ROOT)
    try:
        deadline = time.monotonic() + 5
        while not marker.exists() or not marker.stat().st_size:
            assert parent.poll() is None and time.monotonic() < deadline
            time.sleep(0.02)
        pid = int(marker.read_text())
        if os.name == "nt":
            import _winapi

            handle = _winapi.OpenProcess(_winapi.SYNCHRONIZE, False, pid)
            try:
                assert _winapi.WaitForSingleObject(handle, 0) == _winapi.WAIT_TIMEOUT
                parent.kill()
                parent.wait(timeout=3)
                if _winapi.WaitForSingleObject(handle, 3000) != _winapi.WAIT_OBJECT_0:
                    os.kill(pid, signal.SIGTERM)
                    pytest.fail("child survived launcher termination")
            finally:
                _winapi.CloseHandle(handle)
        else:
            parent.send_signal(sig)
            parent.wait(timeout=3)
            with pytest.raises(ProcessLookupError):
                os.kill(pid, 0)
    finally:
        parent.kill()
        parent.wait(timeout=3)
