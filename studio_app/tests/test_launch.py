from contextlib import closing, contextmanager
from http.client import HTTPConnection
import os
import socket
import sqlite3
import subprocess
import sys
import time

import pytest

from media_common.proc import ProcessTree

HOST = "127.0.0.1"


@pytest.fixture
def command(tmp_path, monkeypatch):
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    monkeypatch.setenv("PYTHONUTF8", "1")
    return [sys.executable, "-m", "studio_app", "--no-browser", "--repo", str(tmp_path), "--port"]


def available_port():
    for port in range(7899, 7890, -1):
        with socket.socket() as sock:
            try:
                sock.bind((HOST, port))
                return str(port)
            except OSError:
                continue
    pytest.skip("Không còn cổng thử Studio")


@contextmanager
def running(command, port):
    tree = ProcessTree([*command, port], cwd=os.getcwd())
    try:
        deadline = time.monotonic() + 45
        while time.monotonic() < deadline:
            assert tree.child.poll() is None
            with closing(HTTPConnection(HOST, int(port), timeout=1)) as conn:
                try:
                    conn.request("GET", "/studio/")
                    response = conn.getresponse()
                    assert response.status == 200 and "studio_session" in response.headers["set-cookie"]
                    break
                except OSError:
                    time.sleep(.1)
        else:
            pytest.fail("Studio chưa sẵn sàng")
        yield
    finally:
        tree.close()  # Kill the whole venv process tree, bypassing lifespan cleanup.


def test_second_launch_preserves_running_turn_and_crash_releases_lock(command, tmp_path):
    port = available_port()
    with running(command, port), closing(sqlite3.connect(tmp_path / "state/studio/chat.sqlite3")) as db:
        db.execute("INSERT INTO conversations(id,status) VALUES ('c','running')")
        db.execute("INSERT INTO turns(turn_id,conv_id,status) VALUES ('t','c','running')")
        db.commit()
        second = subprocess.run([*command, available_port()], timeout=20, capture_output=True, encoding="utf8")
        assert second.returncode == 0, second.stderr
        assert f"http://{HOST}:{port}/studio/" in second.stdout
        assert db.execute("SELECT status FROM turns").fetchone() == ("running",)
    with running(command, available_port()), closing(sqlite3.connect(tmp_path / "state/studio/chat.sqlite3")) as db:
        assert db.execute("SELECT status FROM turns").fetchone() == ("interrupted",)


def test_busy_port_does_not_open_store(command, tmp_path):
    port = available_port()
    with socket.socket() as sock:
        sock.bind((HOST, int(port)))
        sock.listen()
        result = subprocess.run([*command, port], timeout=20, capture_output=True, encoding="utf8")
    assert result.returncode != 0
    assert port in result.stderr and "--port" in result.stderr
    assert not (tmp_path / "state/studio/chat.sqlite3").exists()


def test_reopen_existing_browser_uses_recorded_port(tmp_path, monkeypatch):
    from filelock import FileLock
    from studio_app import __main__

    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    opened = []
    monkeypatch.setattr(__main__.webbrowser, "open", opened.append)
    root = tmp_path / "state/studio"
    root.mkdir(parents=True)
    with FileLock(root / "app.lock"):
        (root / "app.port").write_text("7892")
        assert __main__.main(["--port", "7893"]) == 0
        assert __main__.main(["--no-browser"]) == 0
    assert opened == ["http://127.0.0.1:7892/studio/"]
    assert not (root / "chat.sqlite3").exists()
