"""Reachability for the cache and temporary-file cleaners."""
import json

from . import Selections, data_root


def protected(cache=None):
    root = data_root()
    store = Selections(root)
    pins, active = set(), set()
    cache = cache or root / "cache/takes"

    def add(target, base, row):
        for field in ("file", "wav", "voice_wav", "audio"):
            ref = row.get(field)
            if isinstance(ref, str):
                target.add((base / ref).resolve())
        if row.get("cache_key"):
            target.add((cache / (row["cache_key"] + ".wav")).resolve())

    if store.db.exists():
        with store.connection() as db:
            # Include undo history, parent WAVs of processed takes and favorites.
            rows = db.execute("""
                WITH RECURSIVE keep(id,pinned) AS (
                  SELECT take,1 FROM choices WHERE take IS NOT NULL
                  UNION SELECT id,0 FROM takes WHERE json_extract(data,'$.history_id') IN (SELECT history FROM favorites)
                  UNION SELECT json_extract(data,'$.parent_take_id'),pinned FROM takes JOIN keep USING(id)
                )
                SELECT wav,data,pinned FROM takes JOIN keep USING(id)
            """)
            for wav, data, pinned in rows:
                target = pins if pinned else active
                target.add((root / wav).resolve())
                add(target, root, json.loads(data))

    for path in (root / "outputs").rglob("manifest.json"):
        if "runs" in path.relative_to(root / "outputs").parts:
            continue
        try:
            doc = json.loads(path.read_text("utf-8-sig"))
            add(active, path.parent, doc)
            add(active, path.parent, doc.get("audio") or {})
            for row in doc.get("chunk_details") or doc.get("chunks") or []:
                add(active, path.parent, row.get("selected", row))
            for row in (doc.get("scenes") or {}).values():
                add(active, path.parent, row)
        except (ValueError, TypeError, AttributeError):
            continue
    return pins, active
