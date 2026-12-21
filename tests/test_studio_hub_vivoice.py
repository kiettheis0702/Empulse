"""Hub tests with no TCP connections and no service launch."""
import json
from types import SimpleNamespace

from studio_hub import jobs, inventory


def test_vivoice_health_and_project_link(tmp_path, monkeypatch):
    monkeypatch.setattr(inventory, "VOICE_STUDIO_ROOT", tmp_path)
    monkeypatch.setattr(inventory, "_port_open", lambda port: False)
    monkeypatch.delenv("VIVOICE_UI", raising=False)
    requests = []

    class Fake:
        def __init__(self, host, port, timeout):
            self.port = port

        def request(self, method, path):
            self.path = path
            requests.append((self.port, path))

        def getresponse(self):
            data = ({"status": "ok", "engines": ["voxcpm2"]} if self.path == "/health"
                    else {"version": "1", "components": []})
            return SimpleNamespace(status=200, read=lambda n: json.dumps(data).encode())

        def close(self):
            pass

    monkeypatch.setattr(inventory, "HTTPConnection", Fake)
    manager = jobs.JobManager()
    params = {"slug": "đề 1"}
    assert manager.start_sub_service("voice_gradio", params)["url"] == "http://127.0.0.1:7865"
    assert (7865, "/config") in requests
    (tmp_path / "state").mkdir()
    (tmp_path / "state/settings.json").write_text('{"ui":"next"}')
    info = manager.start_sub_service("voice_gradio", params)
    assert info["url"] == "http://127.0.0.1:7865/studio/#/du-an?slug=%C4%91%E1%BB%81%201"
    assert info["online"] and (7865, "/health") in requests
    monkeypatch.setenv("VIVOICE_UI", "gradio")
    assert inventory.probe_ports()["voice_gradio"]["mode"] == "gradio"


def test_hub_starts_ui_once(monkeypatch, tmp_path):
    monkeypatch.setenv("VIVOICE_UI", "next")
    monkeypatch.setattr(inventory, "_port_open", lambda port: False)
    calls = []
    monkeypatch.setattr(inventory, "_voice_health", lambda port, mode: bool(calls))
    monkeypatch.setattr(jobs, "VOICE_STUDIO_PYTHON", tmp_path / "fake.exe")
    jobs.VOICE_STUDIO_PYTHON.touch()
    monkeypatch.setattr(jobs.subprocess, "Popen", lambda args, **kw: calls.append(args))
    manager = jobs.JobManager()
    for _ in range(2):
        assert manager.start_sub_service("voice_gradio", {})["url"].endswith("/studio/")
    assert len(calls) == 1 and calls[0][1:] == ["-m", "voice_studio", "ui", "--port", "7865", "--no-browser"]
