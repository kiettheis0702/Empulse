import hashlib
import json
import subprocess
import sys
import threading
import zipfile
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from types import SimpleNamespace

import pytest
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
import graph
import pack
import session
from verify import check_mp4, sheets

REF = ROOT.parents[1] / "research/anime-fight-2026-12-22/combat"
J = json.loads((ROOT / "jobs-s1.json").read_bytes())


def test_graph():
    g = graph.build_draft(J[0])
    assert g == json.loads((REF / "graph-draft.json").read_bytes())
    assert graph.build_native(J[0], "s1-draft.mp4") == json.loads((REF / "graph-native.json").read_bytes())
    alt = graph.build_draft(J[3])
    assert alt.pop("145") != g.pop("145")
    assert alt["136"]["inputs"].pop("prompt") == "2d anime style, sakuga_style,\n" + g["136"]["inputs"].pop("prompt")
    assert alt == g
    stacked = graph.build_draft(J[1])
    chain, node = [], "145"
    while "lora_name" in stacked[node]["inputs"]:
        chain.append(stacked[node]["inputs"]["lora_name"])
        node = stacked[node]["inputs"]["model"][0]
    assert chain == [J[1]["lora"], "Motion_Repair_V2.safetensors", "H3_Combat_V2.safetensors"] and node == "127"
    assert [len(j.get("stack", [])) for j in J] == [0, 2, 2, 0, 2, 2, 2]
    free = graph.build_draft(J[6])
    assert "201" not in free and free["126"]["inputs"]["conditioning"] == ["136", 0]
    with pytest.raises(ValueError):
        graph.build_draft(dict(J[0], length=190))


@pytest.fixture
def clip(tmp_path):
    p = tmp_path / "clip.mp4"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "color=s=160x96:r=24:d=8",
                    "-f", "lavfi", "-i", "sine=d=8", "-threads", "1", str(p)], check=True)
    return p


def test_video(clip):
    assert check_mp4(clip, 192, 160, 96)["frames"] == 192
    sheets(clip)
    assert len(list(clip.parent.glob("*.jpg"))) == 2
    for args in [(193, 160, 96), (192, 162, 96), (192, 160, 96, 25)]:
        with pytest.raises(ValueError):
            check_mp4(clip, *args)
    silent = clip.with_name("silent.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(clip), "-an", "-c", "copy", str(silent)], check=True)
    with pytest.raises(ValueError):
        check_mp4(silent, 192, 160, 96)
    clip.write_bytes(clip.read_bytes()[:500])
    with pytest.raises(ValueError):
        check_mp4(clip, 192, 160, 96)


@pytest.mark.parametrize("gpu", ["L4, 23000", "T4, 16000", "A100, 38999"])
def test_gpu(gpu):
    with pytest.raises(RuntimeError, match=gpu):
        session.gate(gpu, "13.0")


def test_drive(tmp_path, monkeypatch):
    with pytest.raises(RuntimeError, match="Drive"):
        session.storage(tmp_path)
    monkeypatch.setattr(session.os.path, "ismount", lambda p: True)
    monkeypatch.setattr(session.shutil, "disk_usage", lambda p: SimpleNamespace(free=99))
    with pytest.raises(RuntimeError, match="Drive"):
        session.storage(tmp_path)


def test_deadlines():
    assert session.should_stop(899, 0, 0, False) is None
    assert session.should_stop(900, 0, 0, False) == "idle"
    assert session.should_stop(7200, 0, 7199, False) == "limit"
    assert session.should_stop(1, 0, 0, True) == "done"


def test_queue_resume(clip, tmp_path):
    jobs = [dict(j, width=160, height=96) for j in J[:3]]
    calls = []

    def render(j):
        calls.append(j["id"])
        if j == jobs[1]:
            raise RuntimeError("boom")
        return clip, {"peak_mib": 1}

    out = tmp_path / "out"
    log = session.queue(jobs, out, render, "A100", session.time.monotonic())
    assert [r["status"] for r in log] == ["ok", "error", "ok"]
    calls.clear()
    session.queue(jobs, out, render, "A100", session.time.monotonic())
    assert calls == [jobs[1]["id"]]
    assert json.loads((out / "run-log.json").read_bytes())


def test_pack(tmp_path):
    for name in ("sheet-1.png", "sheet-2.png", "s1-contact.png"):
        Image.new("RGBA", (160, 90)).save(tmp_path / name)
    (tmp_path / "s1-prompt.txt").write_bytes((REF / "s1-prompt.txt").read_bytes())
    dest = tmp_path / "input.zip"
    with pytest.raises(ValueError, match="Sakuga"):
        pack.build(tmp_path, dest, False)
    pack.build(tmp_path, dest, True)
    with zipfile.ZipFile(dest) as z:
        assert Image.open(z.open("sheet-1.png")).mode == "RGB"
        jobs = json.loads(z.read("jobs-s1.json"))
        assert [j["seed"] for j in jobs[3:6]] == [12221244, 12221245, 12221246]
        assert all(j["lora"] == J[0]["lora"] for j in jobs)
    Image.new("RGB", (90, 160)).save(tmp_path / name)
    with pytest.raises(ValueError):
        pack.build(tmp_path, dest, True)


def test_pairs():
    lora = {"x.lora_A.weight": {"shape": [16, 20]}, "x.lora_B.weight": {"shape": [30, 16]}}
    pack.pairs(lora, {"x.weight": {"shape": [30, 20]}})
    for bad in ({}, {"x.weight": {"shape": [20, 30]}}):
        with pytest.raises(ValueError):
            pack.pairs(lora, bad)
    del lora["x.lora_A.weight"]
    with pytest.raises(ValueError):
        pack.pairs(lora, {"x.weight": {"shape": [30, 20]}})


def test_resume(tmp_path):
    data = b"x" * 262144
    ranges = []

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            ranges.append(self.headers.get("Range"))
            start = 131072 if ranges[-1] else 0
            self.send_response(206 if start else 200)
            self.send_header("Content-Length", str(len(data) - start))
            self.send_header("Content-Range", f"bytes {start}-262143/262144")
            self.end_headers()
            self.wfile.write(data[start:start+131072])

    with HTTPServer(("127.0.0.1", 0), Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            session.fetch(f"http://127.0.0.1:{server.server_port}", tmp_path / "file", len(data),
                          hashlib.sha256(data).hexdigest())
        finally:
            server.shutdown()
    assert ranges == [None, "bytes=131072-"]

def test_time_reserve(tmp_path, monkeypatch):
    clock = iter([0, 3500, 3501])
    monkeypatch.setattr(session.time, "monotonic", lambda: next(clock))
    def failed(job):
        raise RuntimeError("failed after 3500 seconds")
    rows = session.queue(J[:2], tmp_path, failed, "A100", 0)
    assert len(rows) == 1 and rows[0]["seconds"] == 3500


def test_gate_and_manifest():
    session.gate("A100, 39000", "13.0")
    with pytest.raises(RuntimeError):
        session.gate("A100, 80000", "12.9")
    assert len(session.weights(ROOT, J)) == 7
    assert len(session.weights(ROOT, [dict(J[0], draft_name="old.mp4")])) == 8


def test_notebook():
    cell, = json.loads((ROOT / "combat-h3.ipynb").read_bytes())["cells"]
    src = "".join(cell["source"])
    compile(src, "<notebook>", "exec")
    assert "files.upload" not in src and "start_new_session=True" in src
    assert src.index("drive.flush_and_unmount()") < src.rindex("runtime.unassign()")
