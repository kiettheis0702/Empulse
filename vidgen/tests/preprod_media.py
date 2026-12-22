"""Local media fixtures for preproduction and Hub API tests."""
from __future__ import annotations

import math
import struct
import wave
from pathlib import Path

from PIL import Image, ImageDraw


def _make_wav(path: Path, duration_sec: float = 2.2, freq: float = 220.0, sr: int = 24000) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    n_samples = int(round(duration_sec * sr))
    buf = bytearray()
    for i in range(n_samples):
        val = int(9000 * math.sin(2.0 * math.pi * freq * (i / sr)))
        buf.extend(struct.pack("<h", val))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(buf))
    return path


def _make_diagram_png(path: Path, label: str = "Sơ đồ tam giác") -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.new("RGB", (640, 480), (255, 250, 242))
    draw = ImageDraw.Draw(im)
    draw.rectangle([40, 40, 600, 440], outline=(1, 25, 61), width=4)
    draw.polygon([(120, 390), (120, 140), (500, 390)], outline=(249, 166, 25), width=5)
    draw.text((70, 65), label, fill=(1, 25, 61))
    im.save(path, format="PNG")
    return path
