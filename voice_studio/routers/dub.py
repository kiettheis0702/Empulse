"""Read-only preflight, exported cue reports and durable editorial decisions."""
from __future__ import annotations

import csv
import hashlib
import json
import sqlite3
from collections import defaultdict
from contextlib import closing
from pathlib import Path
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from ..library import api
from ..library.voices import public
from ..qa import syllable_errors
from ..runtime import state_dir
from ..runtime.api_jobs import JobsRoute
from ..runtime.kind_dub import DubInput, inspect_plan, prepare

router = APIRouter(prefix="/v1/dub", route_class=api.LibraryRoute)


def audit(body: DubInput):
    try:
        with prepare(body) as path:
            return public(inspect_plan(path, body))
    except FileNotFoundError as exc:
        raise HTTPException(404, "Thiếu tệp nguồn. Hãy tải lại bảng mốc và phim.") from exc
    except OSError as exc:
        raise HTTPException(503, "Không thể truy cập thư viện giọng") from exc
    except ValueError as exc:
        message = str(exc)
        if message.startswith(("Lỗi cấu hình mốc", "[", "Không tìm thấy giọng", "Mã câu", "Thiếu", "Bảng mốc",
                               "Thời lượng không hợp lệ.")):
            raise HTTPException(422, public(message) or "Bảng mốc không hợp lệ.") from exc
        raise HTTPException(422, "Kiểm tra định dạng JSON hoặc SRT, thời gian và lời từng câu.") from exc
    except (TypeError, KeyError, AttributeError, RuntimeError, OverflowError, RecursionError) as exc:
        raise HTTPException(422, "Không đọc được bảng mốc hoặc thời lượng phim.") from exc


# Use the same body-validation response (422) as submission, including invalid scope IDs.
router.add_api_route("/audit", audit, methods=["POST"], route_class_override=JobsRoute)


def import_check_csv(path: Path):
    """Import the editor's 71-scene comparison. No audio or models needed."""
    rows = []
    with path.open(encoding="utf-8-sig", newline="") as stream:
        for item in csv.DictReader(stream):
            start, duration = float(item["start"]), float(item["duration"])
            flags = []
            for track, label in (("voice", "Giọng riêng"), ("mix", "Bản ghép")):
                text = item[track + "_asr"]
                errors, notes = syllable_errors(item["text"], text)
                if errors or float(item[track + "_error"] or 0) or item[track + "_notes"]:
                    flags.append(label + " · " + (item[track + "_notes"] or " · ".join(notes)))
            if item["source_flag"] == "1":
                flags.append("Cần nghe lại bản nguồn.")
            rows.append(dict(cue_id=item["id"], actual=[start, round(start + duration, 6)],
                             script=item["text"], voice_asr=item["voice_asr"], mix_asr=item["mix_asr"],
                             flags=flags, clipped=False))
    return public(dict(cues=rows, review_required=any(r["flags"] for r in rows)))


class Decision(BaseModel):
    model_config = ConfigDict(extra="forbid")
    cue_id: str
    decision: Literal["correct", "asr_wrong", "regenerate", "edit_text"]
    note: str = Field("", max_length=2000)
    revision: str | None = None


def _decisions(hid, revision, update=None):
    # Independent of the rebuildable library. Copy state/dub-decisions.sqlite3 when idle to back up.
    db = state_dir() / "dub-decisions.sqlite3"
    if not update and not db.exists():
        return {}
    db.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(db)) as conn, conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS decisions(
            history TEXT, revision TEXT, cue TEXT, decision TEXT, note TEXT,
            PRIMARY KEY(history,revision,cue))""")
        if update:
            conn.execute("INSERT OR REPLACE INTO decisions VALUES (?,?,?,?,?)",
                         (hid, revision, update.cue_id, update.decision, update.note))
        return {cid: dict(decision=d, note=n) for cid, d, n in conn.execute(
            "SELECT cue,decision,note FROM decisions WHERE history=? AND revision=?", (hid, revision))}


def _manifest(hid):
    item = api.library.detail(hid, debug=True)
    if not item or item["kind"] != "dub":
        raise HTTPException(404, "Không tìm thấy bản lồng tiếng.")
    try:
        raw = Path(item["debug_path"]).read_bytes()
        doc = json.loads(raw.decode("utf-8-sig"))
        timings = doc.get("cue_timings")
        if not isinstance(timings, list) or not timings:
            raise ValueError
        for row in timings:
            start, end = row["actual"]
            if not row["cue_id"] or not (0 <= start <= end):
                raise ValueError
        return item, doc, hashlib.sha256(raw).hexdigest()
    except (ValueError, AttributeError, TypeError, KeyError) as exc:
        raise HTTPException(422, "Bản này thiếu báo cáo từng mốc.") from exc


@router.get("/{history_id}/report")
def report(history_id: str):
    item, doc, revision = _manifest(history_id)
    choices = _decisions(history_id, revision)
    flags = defaultdict(list)
    transcripts = defaultdict(list)
    for r in doc.get("review_reasons", []):
        flags[r["cue_id"]].append(r.get("detail") or "Cần nghe lại.")
    qa = set(doc.get("needs_review_chunks_1based", []))
    for ch in doc.get("chunk_details", []):
        if not isinstance(ch, dict) or not ch.get("cue_id"):
            continue
        cid = ch["cue_id"]
        transcripts[cid].append(ch.get("asr_text_raw") or ch.get("asr_text") or "")
        if ch.get("index_1based") in qa and not flags[cid]:
            flags[cid].append("Cần nghe lại giọng riêng.")
    clipped = set(doc.get("clipped_cues", []))
    listen = set(doc.get("listen_required_cues", []))
    rows = []
    for t in doc["cue_timings"]:
        cid = t["cue_id"]
        if t.get("clipped_ms", 0) > 0:
            clipped.add(cid)
        if (cid in listen or t.get("tempo_used", 1) > 1.12) and not flags[cid]:
            flags[cid].append("Tốc độ cao, cần nghe lại.")
        start, end = t["actual"]
        rows.append(dict(cue_id=cid, script=t.get("script", ""), actual=[start, end], window=t.get("window"),
                         natural_sec=t.get("natural_sec"), fitted_sec=t.get("fitted_sec"),
                         actual_sec=round(end - start, 3), tempo_used=t.get("tempo_used"),
                         clipped_ms=t.get("clipped_ms"), clipped=cid in clipped, flags=flags[cid],
                         overrun_ms=t.get("overrun_ms", 0),
                         voice_asr=" ".join(transcripts[cid]), mix_asr=t.get("mix_asr"),
                         voice_asset_id=item["assets"]["wav"], choice=choices.get(cid)))
    return public(dict(history_id=history_id, revision=revision, assets=item["assets"], cues=rows,
                       clipped_cues=sorted(clipped), listen_required_cues=sorted(listen),
                       overrun_cues=doc.get("overrun_cues", []),
                       export_ok=not clipped and doc.get("export_ok") is True,
                       review_required=bool(clipped or any(flags.values()) or doc.get("review_required")),
                       license_warning=doc.get("license_warning")))


@router.put("/{history_id}/decisions")
def decide(history_id: str, body: Decision):
    _, doc, revision = _manifest(history_id)
    if body.revision and body.revision != revision:
        raise HTTPException(409, "Bản ghép đã thay đổi. Hãy tải lại báo cáo.")
    if not any(row["cue_id"] == body.cue_id for row in doc["cue_timings"]):
        raise HTTPException(404, "Không tìm thấy mốc cần duyệt.")
    if public(body.note) is None:
        raise HTTPException(422, "Không nhập đường dẫn vào ghi chú.")
    return _decisions(history_id, revision, body)[body.cue_id]
