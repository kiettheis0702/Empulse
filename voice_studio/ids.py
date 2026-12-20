"""Stable opaque IDs shared by the library index, the job runner and the web UI.

No ML imports. Every module that hands an ID to the browser must use these helpers so that a
history row, a finished job and an asset URL computed in different places always agree.
Windows paths never leave the server: the UI only ever sees these IDs.
"""
from __future__ import annotations

import hashlib
from pathlib import Path, PurePosixPath

# Root keys name the directories an asset may live under. Add a key here before serving a new root.
ROOT_KEYS = ("data", "repo")


def rel_posix(path: Path | str, root: Path | str) -> str:
    """Case-folded POSIX path of `path` relative to `root`. Raises ValueError when outside `root`."""
    rel = Path(path).resolve().relative_to(Path(root).resolve())
    return PurePosixPath(*rel.parts).as_posix().casefold()


def _digest(text: str, n: int) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:n]


def history_id(manifest_path: Path | str, outputs_dir: Path | str) -> str:
    """ID of one run, keyed by its manifest path under OUTPUTS_DIR (e.g. `job/manifest.json`)."""
    return "h_" + _digest(rel_posix(manifest_path, outputs_dir), 16)


def asset_id(file_path: Path | str, root: Path | str, root_key: str = "data") -> str:
    """ID of one servable file under an allow-listed root (`data` = VOICE_STUDIO_ROOT, `repo` = gen-video)."""
    if root_key not in ROOT_KEYS:
        raise ValueError(f"Unknown asset root key: {root_key!r}")
    return "a_" + _digest(f"{root_key}:{rel_posix(file_path, root)}", 20)
