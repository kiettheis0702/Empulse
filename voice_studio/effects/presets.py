"""Immutable preset revisions. Share bounds and defaults with the editor."""
from __future__ import annotations

import hashlib
import json
import os
from pathlib import Path
import threading
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field, model_validator

from ..library.voices import public

# Label, minimum, maximum, step, default, unit
CONTROLS = {
    "eq": ("Cân bằng âm", {"hz": ("Tần số", 80, 8000, 10, 2500, "Hz"),
                            "db": ("Khuếch đại", -12, 12, .5, 2, "dB")}),
    "compressor": ("Nén âm", {"threshold": ("Ngưỡng", -50, -1, 1, -20, "dB"),
                               "ratio": ("Tỉ lệ", 1, 12, .5, 3, "∶1")}),
    "deesser": ("Giảm âm xuýt", {"amount": ("Cường độ", 1, 100, 1, 40, "%")}),
    "reverb": ("Vang phòng", {"mix": ("Độ vang", 1, 60, 1, 12, "%")}),
    "gain": ("Âm lượng", {"db": ("Mức chỉnh", -24, 18, .5, 3, "dB")}),
    "limiter": ("Giới hạn đỉnh", {"db": ("Trần", -12, 0, .1, -1, "dB")}),
    "denoise": ("Khử nhiễu", {"db": ("Mức giảm", 1, 30, 1, 10, "dB")}),
    "loudness_normalize": ("Chuẩn hóa độ lớn", {"lufs": ("Mục tiêu", -30, -10, .5, -16, "LUFS")}),
}


class Step(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False, strict=True)
    type: str
    params: dict[str, float] = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_params(self):
        if self.type not in CONTROLS:
            raise ValueError("Hiệu ứng không hỗ trợ.")
        spec = CONTROLS[self.type][1]
        if self.params.keys() - spec.keys():
            raise ValueError("Tham số không hỗ trợ.")
        for key, (_, low, high, _, default, _) in spec.items():
            if not low <= self.params.setdefault(key, float(default)) <= high:
                raise ValueError("Tham số ngoài khoảng cho phép.")
        return self


class Chain(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=80)
    steps: list[Step] = Field(min_length=1, max_length=16)

    @model_validator(mode="after")
    def safe_name(self):
        if not public(self.name):
            raise ValueError("Tên không được chứa đường dẫn.")
        return self

    def revision(self):
        body = self.model_dump()
        digest = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
        return dict(chain_id="fx_" + digest[:20], **body)


def atomic_json(path: Path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(uuid4().hex + ".tmp")
    try:
        temp.write_text(json.dumps(data, ensure_ascii=False, allow_nan=False, indent=2), encoding="utf-8")
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def presets(data: Path):
    path = data / "state/effects.json"
    if not path.exists():
        return []
    return [Chain(name=row["name"], steps=row["steps"]).revision()
            for row in json.loads(path.read_text(encoding="utf-8"))]


_lock = threading.Lock()


def save(data: Path, chain: Chain):
    item = chain.revision()
    with _lock:
        rows = presets(data)
        atomic_json(data / "state/effects.json", [item, *(r for r in rows if r != item)])
    return item
