"""Run the worker's real render, copy and resume path with a tiny graph that needs no model.

Usage: COMFY_PYTHON tests/smoke_comfy.py COMFY_DIRECTORY
"""
import asyncio
import sys
import tempfile
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import session
import worker

base = Path(tempfile.mkdtemp())
(base / "input").mkdir(parents=True, exist_ok=True)

def tiny(job):
    g = {
        "1": {"class_type": "EmptyImage", "inputs": {"width": job["width"], "height": job["height"], "batch_size": job["length"], "color": 8421504}},
        "2": {"class_type": "EmptyAudio", "inputs": {"duration": job["length"] / 24, "sample_rate": 44100, "channels": 2}},
        "130": {"class_type": "CreateVideo", "inputs": {"images": ["1", 0], "audio": ["2", 0], "fps": 24}},
        "92": {"class_type": "SaveVideo", "inputs": {"video": ["130", 0], "filename_prefix": "x", "format": "mp4",
                                                     "format.codec": "h264", "format.codec.encoding": "auto"}},
    }
    if job["id"] == "bad":
        g["3"] = {"class_type": "ImageCrop", "inputs": {"image": ["1", 0], "width": 64, "height": 64, "x": 0, "y": 0}}
        g["4"] = {"class_type": "ImageBatch", "inputs": {"image1": ["3", 0], "image2": ["1", 0]}}
        g["130"]["inputs"]["images"] = ["4", 0]
    return g


worker.build_draft = tiny
jobs = [dict(id=i, width=864, height=480, length=192) for i in ("a", "bad", "b")]
t = time.monotonic()
with asyncio.Runner() as runner:
    render = runner.run(worker.start(Path(sys.argv[1]), base, False))
    print("engine ready", round(time.monotonic() - t, 1), "s", flush=True)
    rows = session.queue(jobs, base / "out", lambda j: runner.run(render(j)), "local", time.monotonic())
    assert [r["status"] for r in rows] == ["ok", "error", "ok"], rows
    again = session.queue(jobs[:1], base / "out", None, "local", time.monotonic())
    assert again[0]["status"] == "skipped"
    print("Smoke OK")
