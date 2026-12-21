"""Job kinds for the local queue.

Each kind declares its request model, whether it needs the GPU and how it runs. A workstream adds a
kind by writing its own ``kind_<name>.py`` that calls :func:`register` and appending that module to
``KIND_MODULES``; ``jobs.py`` and ``api_jobs.py`` stay generic.
"""
from __future__ import annotations

import importlib
from dataclasses import dataclass
from typing import Any, Callable

from pydantic import BaseModel

# One line per kind module. Order does not matter.
KIND_MODULES = [
    "voice_studio.runtime.kind_speak",
    "voice_studio.runtime.kind_enroll",
    "voice_studio.runtime.kind_lora",
    "voice_studio.runtime.kind_effects",
    "voice_studio.runtime.kind_project",
    "voice_studio.runtime.kind_dub",
]


@dataclass(frozen=True)
class JobContext:
    """What a running job may use. ``cancelled()`` turns true on cancel or shutdown; check it at
    natural boundaries (between sentences, cues, files) and raise ``JobCancelled`` there."""

    job_id: str
    request: dict
    pipeline: Any
    cancelled: Callable[[], bool]
    progress: Callable[[dict], None]  # {"stage": str, "done": int, "total": int | None}
    configure: Callable[[dict], None]  # stores the resolved config shown as Job.resolved_config
    resolved_config: dict | None = None  # persisted by a previous attempt of this same job
    reservation: dict | None = None  # enroll: verified snapshot of the unfinished voice marker


@dataclass(frozen=True)
class JobKind:
    name: str
    request_model: type[BaseModel]  # must have client_request_id: str and kind: Literal[name]
    run: Callable[[JobContext], dict]  # returns Job.result; raise JobCancelled to stop
    needs_gpu: bool = True
    failure_message: str = "Không thể hoàn tất công việc. Xem nhật ký máy chủ."
    heavy: bool = True
    retry_states: tuple[str, ...] = ("interrupted",)


KINDS: dict[str, JobKind] = {}


def register(kind: JobKind) -> JobKind:
    if kind.name in KINDS and KINDS[kind.name] is not kind:
        raise ValueError(f"Loại công việc {kind.name!r} đã được đăng ký.")
    KINDS[kind.name] = kind
    return kind


def load_kinds() -> dict[str, JobKind]:
    for module in KIND_MODULES:
        importlib.import_module(module)
    return KINDS


def get_kind(name: str | None) -> JobKind | None:
    return load_kinds().get(name or "")
