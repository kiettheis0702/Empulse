"""Shared state for local ViVoice processes. Importing this module starts no workers."""
import os
import re
from pathlib import Path

from .. import config


def state_dir() -> Path:
    return Path(os.environ.get("VOICE_STUDIO_ROOT", config.STUDIO_DATA_ROOT)) / "state"


def job_progress_dir(job_id: str) -> Path:
    """Private scratch space, retained only while a job can still run."""
    if not re.fullmatch(r"[a-zA-Z0-9_-]+", job_id):
        raise ValueError("Mã công việc không hợp lệ.")
    return state_dir() / "job-progress" / job_id
