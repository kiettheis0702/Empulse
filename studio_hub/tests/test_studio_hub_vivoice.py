"""Hub tests with no TCP connections and no service launch."""
import json
from types import SimpleNamespace

import pytest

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
            return SimpleNamespace(status=200, read=lambda n: json.dumps(data).encode(),
                                   getheader=lambda name: "studio_session=abc")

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
    assert info["url"] == "http://127.0.0.1:8010/studio/#/du-an?slug=%C4%91%E1%BB%81%201"
    assert info["online"] and (8010, "/health") in requests and (8010, "/studio/") in requests
    monkeypatch.setenv("VIVOICE_UI", "gradio")
    assert inventory.probe_ports()["voice_gradio"]["mode"] == "gradio"


@pytest.mark.parametrize("first", ["voice_gradio", "voice_api"])
def test_hub_starts_ui_once(monkeypatch, tmp_path, first):
    monkeypatch.setattr(inventory, "VOICE_STUDIO_ROOT", tmp_path)
    monkeypatch.setenv("VIVOICE_UI", "next")
    monkeypatch.setattr(inventory, "_port_open", lambda port: False)
    calls = []
    monkeypatch.setattr(inventory, "_voice_health", lambda port, mode: bool(calls))
    monkeypatch.setattr(jobs, "VOICE_STUDIO_PYTHON", tmp_path / "fake.exe")
    jobs.VOICE_STUDIO_PYTHON.touch()
    monkeypatch.setattr(jobs.subprocess, "Popen", lambda args, **kw: calls.append(args))
    manager = jobs.JobManager()
    assert manager.start_sub_service(first, {})["online"]
    for _ in range(2):
        assert manager.start_sub_service("voice_gradio", {})["url"].endswith("/studio/")
    assert manager.start_sub_service("voice_api", {})["url"] == "http://127.0.0.1:8010/docs"
    assert len(calls) == 1 and calls[0][1:] == ["-m", "studio_app", "--port", "8010", "--no-browser"]


def test_hub_reuses_custom_port_only_when_studio_is_live(monkeypatch, tmp_path):
    monkeypatch.setattr(inventory, "VOICE_STUDIO_ROOT", tmp_path)
    monkeypatch.setenv("VIVOICE_UI", "next")
    monkeypatch.setattr(inventory, "_port_open", lambda port: False)
    folder = tmp_path / "state/studio"
    folder.mkdir(parents=True)
    (folder / "app.port").write_text("7898")
    monkeypatch.setattr(inventory, "_voice_health", lambda port, mode: port == 7898)
    manager = jobs.JobManager()
    assert manager.start_sub_service("voice_api", {})["url"].endswith(":7898/docs")
    assert manager.start_sub_service("voice_gradio", {})["url"].endswith(":7898/studio/")
    monkeypatch.setattr(inventory, "_voice_health", lambda port, mode: False)
    assert inventory.probe_ports()["voice_gradio"]["port"] == 8010
