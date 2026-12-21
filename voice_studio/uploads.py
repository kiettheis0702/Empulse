import re
from pathlib import Path

from .runtime import state_dir

FORMATS = {".wav": "wav", ".mp3": "mp3", ".m4a": "mov", ".flac": "flac"}


DUB_FORMATS = {".json", ".srt", ".mp4"}


def upload_path(upload_id: str, *, formats=FORMATS) -> Path:
    folder = state_dir().parent / "temp/uploads"
    if not re.fullmatch(r"[0-9a-f]{32}\.[a-z0-9]+", upload_id) or Path(upload_id).suffix not in formats:
        raise ValueError("Mã tải lên không hợp lệ.")
    path = folder / upload_id
    if path.resolve() != folder.resolve() / upload_id:
        raise ValueError("Mã tải lên không hợp lệ.")
    return path
