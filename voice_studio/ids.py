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
    """ID of one servable file under an allow-listed root (`data` = VOICE_STUDIO_ROOT, `repo` = Vidempire)."""
    if root_key not in ROOT_KEYS:
        raise ValueError(f"Unknown asset root key: {root_key!r}")
    return "a_" + _digest(f"{root_key}:{rel_posix(file_path, root)}", 20)

def take_id(wav: Path | str, root: Path | str) -> str:
    """SHA-1 of the case-folded data-relative POSIX WAV path, truncated to 16 hex digits."""
    return "t_" + _digest(rel_posix(wav, root), 16)


def text_hash(text: str) -> str:
    """Revision of the exact script (also used by effects)."""
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def line_id(project_id: str, scene_id: str, text: str, occurrence: int = 0) -> str:
    """Initial ID from project, scene, original text and its zero-based duplicate count.

    Never use the global chunk number. On edits reconcile_lines carries the original
    ID forward, so a changed text_hash invalidates a pin without losing its history.
    """
    import json
    return "l_" + _digest(json.dumps([project_id, scene_id, text, occurrence], ensure_ascii=False), 16)


def reconcile_lines(project_id, scene_id, texts, previous):
    """Match exact text first, then pair replacements between unchanged neighbours.

    previous is an ordered sequence of (line_id, text). Reserve old IDs even when
    the original wording is reinserted next to an edited line.
    """
    from collections import defaultdict, deque
    from difflib import SequenceMatcher

    keys = [None] * len(texts)
    old = [text for _, text in previous]
    free = defaultdict(deque)
    for i, text in enumerate(old):
        free[text].append(i)
    used = set()
    for j, text in enumerate(texts):
        if free[text]:
            i = free[text].popleft()
            used.add(i)
            keys[j] = previous[i][0]
    for tag, a, b, c, d in SequenceMatcher(None, old, texts, autojunk=False).get_opcodes():
        if tag == "replace":
            for i, j in zip((i for i in range(a, b) if i not in used),
                            (j for j in range(c, d) if not keys[j])):
                keys[j] = previous[i][0]
    reserved = {key for key, _ in previous}
    for j, text in enumerate(texts):
        if keys[j]:
            continue
        n = 0
        while (key := line_id(project_id, scene_id, text, n)) in reserved:
            n += 1
        keys[j] = key
        reserved.add(key)
    return keys
