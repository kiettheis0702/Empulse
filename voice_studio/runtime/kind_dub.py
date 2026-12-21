"""Build a local dub only after checking the confirmed, CPU-only plan again."""
from __future__ import annotations

import hashlib
import json
import math
import re
from contextlib import contextmanager
from pathlib import Path
from typing import Literal
from uuid import uuid4

from pydantic import BaseModel, ConfigDict, Field, TypeAdapter, field_validator
from voicecard.studio_voices import studio_shortcut

from .. import dubbing, ids
from ..identifiers import Identifier
from ..library import api
from ..library.voices import profiles, public
from ..uploads import upload_path
from .errors import JobInputError, PlanChanged, check_cancelled
from .kinds import JobContext, JobKind, register


_cue_id = TypeAdapter(Identifier)


class DubInput(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    voice: str = Field(pattern=r"^[\w-]+$", max_length=128)
    cues_upload_id: str = Field(pattern=r"^[a-f0-9]{32}\.(json|srt)$")

    @field_validator("voice", mode="before")
    @classmethod
    def _card_nickname(cls, value):
        """A card nickname selects its voice ID here too, as in the CLI (VV2-043)."""
        if isinstance(value, str) and value.strip():
            try:
                return studio_shortcut(value.strip(), dubbing.VOICES_DIR) or value
            except (OSError, ValueError):
                return value
        return value
    video_upload_id: str | None = Field(None, pattern=r"^[a-f0-9]{32}\.mp4$")
    resynth_cues: list[Identifier] = Field(default_factory=list)
    project: Identifier | None = None
    project_id: Identifier | None = None


class DubRequest(DubInput):
    kind: Literal["dub"]
    client_request_id: str = Field(pattern=r"^[\w.-]+$", max_length=128)
    plan_id: str = Field(pattern=r"^[a-f0-9]{64}$")
    confirmed_cues: list[Identifier] = Field(min_length=1)

    def check_submit(self):
        _, spec = _uploaded_table(self.cues_upload_id)
        cues = [dubbing.CueEntry(**cue) for cue in spec["cues"]]
        duration = _video_duration(self.video_upload_id) if self.video_upload_id else _audio_duration(spec)
        dubbing.validate_cue_windows(cues, duration)
        dubbing.validate_cue_texts(cues, voice=self.voice, project=self.project or self.project_id)
        ids_in_table = [cue.id for cue in cues]
        if ids_in_table != self.confirmed_cues:
            raise PlanChanged()
        if set(self.resynth_cues) - set(ids_in_table):
            raise JobInputError("Mã câu tạo lại không có trong bảng mốc.")


def _seconds(stamp):
    match = re.fullmatch(r"(\d+):([0-5]\d):([0-5]\d)[,.](\d{3})", stamp)
    if not match:
        raise JobInputError("Mốc SRT không hợp lệ.")
    h, m, s, ms = map(int, match.groups())
    return 3600 * h + 60 * m + s + ms / 1000


def _srt(text):
    for block in re.split(r"\n[ \t]*\n+", text.strip()):
        lines = block.strip().splitlines()
        if not lines or not lines[0].isdigit() or len(lines) < 2:
            raise JobInputError("Thiếu số thứ tự hoặc thời gian trong SRT.")
        start, end = lines[1].split("-->")
        yield dict(id=lines[0], start=_seconds(start.strip()), end=_seconds(end.strip()),
                   text=" ".join(lines[2:]))


def read_table(path):
    """Allow only cue fields and safe timing settings, never paths from uploaded JSON."""
    if path.stat().st_size > 2 * 1024**2:
        raise JobInputError("Bảng mốc quá lớn.")
    text = path.read_text(encoding="utf-8-sig")
    raw = list(_srt(text)) if path.suffix == ".srt" else json.loads(text)
    if isinstance(raw, list):
        raw = {"cues": raw}
    spec = {"cues": []}
    for i, item in enumerate(raw["cues"], 1):
        if isinstance(item, list):
            cid, start, end, script = item
        else:
            cid, start, end, script = item.get("id", f"cue_{i:02d}"), item["start"], item["end"], item["text"]
        # Cue IDs become scene_id in the pin scope.
        try:
            cid = _cue_id.validate_python(str(cid).strip())
        except ValueError as exc:
            raise JobInputError("Mã câu không hợp lệ để ghim bản đọc.") from exc
        if not isinstance(script, str) or public(script) is None:
            raise JobInputError("Mã câu hoặc lời không hợp lệ.")
        spec["cues"].append(dict(id=cid, start=float(start), end=float(end), text=script))
    for key in ("base_tempo", "max_tempo", "listen_tempo_threshold"):
        if key in raw:
            value = float(raw[key])
            if not 0 < value <= 2:
                raise JobInputError("Tốc độ không hợp lệ.")
            spec[key] = value
    if not spec["cues"]:
        raise JobInputError("Thiếu bảng mốc.")
    return spec


def _uploaded_table(upload_id, *, audit=False):
    try:
        table = upload_path(upload_id, formats={".srt", ".json"})
        return table, read_table(table)
    except JobInputError:
        raise
    except OSError as exc:
        if audit:  # The audit route distinguishes missing sources (404) from I/O failures (503).
            raise
        raise JobInputError("Thiếu hoặc không đọc được bảng mốc. Hãy tải lại tệp.") from exc
    except (ValueError, TypeError, KeyError, AttributeError, OverflowError, RecursionError) as exc:
        raise JobInputError("Bảng mốc không hợp lệ. Kiểm tra định dạng JSON hoặc SRT.") from exc


def _uploaded_video(upload_id):
    video = upload_path(upload_id, formats={".mp4"}) if upload_id else None
    if video and not video.is_file():
        raise FileNotFoundError
    return video


def _video_duration(upload_id):
    """Submit and worker name a missing or broken film with the audit route's wording."""
    try:
        video = _uploaded_video(upload_id)
    except FileNotFoundError as exc:
        raise JobInputError("Thiếu tệp nguồn. Hãy tải lại bảng mốc và phim.") from exc
    except (OSError, ValueError) as exc:
        raise JobInputError("Không đọc được bảng mốc hoặc thời lượng phim.") from exc
    try:
        return dubbing._probe_media_duration(video)
    except FileNotFoundError as exc:
        raise JobInputError("Thiếu tệp nguồn. Hãy tải lại bảng mốc và phim.") from exc
    except (OSError, ValueError, RuntimeError) as exc:
        raise JobInputError("Không đọc được bảng mốc hoặc thời lượng phim.") from exc


def _audio_duration(spec):
    end = spec["cues"][-1]["end"]
    if not math.isfinite(end) or end > 3600:
        raise JobInputError("Thời lượng không hợp lệ.")
    return end + 0.24


@contextmanager
def prepare(request):
    root = api.library.data
    if not next(profiles(root, request.voice), None):
        raise JobInputError("Không tìm thấy giọng.")
    table, spec = _uploaded_table(request.cues_upload_id, audit=not isinstance(request, DubRequest))
    video = _uploaded_video(request.video_upload_id)
    # Reusing the same source in a new audit must see the same chunk cache.
    source = video or table
    with source.open("rb") as stream:
        key = hashlib.file_digest(stream, "sha256").hexdigest()[:20]
    folder = root / "outputs" / f"dub-{key}-{request.voice}"
    if folder.resolve() != folder:
        raise ValueError("Thư mục không hợp lệ.")
    if not video:
        spec["duration_sec"] = _audio_duration(spec)
    spec.update(video=str(video) if video else None, voice=request.voice, job_dir=str(folder), job_name=folder.name,
                project=request.project or request.project_id, project_id=request.project_id or request.project,
                out_mp4=str(folder / "dub.mp4"), out_srt=str(folder / "subtitles.srt"))
    path = table.with_name(f"{uuid4().hex}.tmp")
    try:
        path.write_text(json.dumps(spec), encoding="utf-8")
        yield path
    finally:
        path.unlink(missing_ok=True)


def inspect_plan(path, request, *, job_id=None):
    raw, cues = dubbing.parse_dub_spec(path)
    forced = set(request.resynth_cues)
    if forced - {cue.id for cue in cues}:
        raise JobInputError("Mã câu tạo lại không có trong bảng mốc.")
    plan = dubbing.dub_video_from_spec(path, audit_only=True, resynth_cues=forced, job_id=job_id)
    for row, cue in zip(plan["plan"], cues):
        row.update(text=cue.text, start=cue.start, end=cue.end)
    payload = [raw, sorted(forced), plan]
    plan["plan_id"] = hashlib.sha256(json.dumps(payload, sort_keys=True).encode()).hexdigest()
    return plan


def run_dub(ctx: JobContext):
    req = DubRequest.model_validate(ctx.request)
    check_cancelled(ctx.cancelled)
    if req.video_upload_id:
        _video_duration(req.video_upload_id)  # the film may be gone or broken since submit (VV2-041)
    with prepare(req) as path:
        prior = (ctx.resolved_config or {}).get("input_id")
        audit = inspect_plan(path, req, job_id=ctx.job_id if prior else None)
        confirmed = [r["cue_id"] for r in audit["plan"]]
        # Only the first attempt must match the cache-dependent preview. Later attempts
        # see WAVs produced by this job, but may never accept different inputs.
        matches = prior == audit["input_id"] if prior else req.plan_id == audit["plan_id"]
        if not audit["ok"] or not matches or req.confirmed_cues != confirmed:
            raise PlanChanged()
        ctx.configure({"voice": req.voice, "plan_id": req.plan_id, "input_id": audit["input_id"]})
        result = dubbing.dub_video_from_spec(
            path, audio_only=not req.video_upload_id, verify_mix=True, resynth_cues=set(req.resynth_cues),
            cancel_check=ctx.cancelled, progress_event=ctx.progress,
            expected_input_id=audit["input_id"], job_id=ctx.job_id,
        )
    manifest = Path(result["voice_wav"]).parent / "manifest.json"
    hid = ids.history_id(manifest, api.library.outputs)
    item = api.library.detail(hid)
    if not item or not item["assets"]["wav"]:
        raise ValueError("Thiếu bản ghi trong thư viện.")
    return {**{k: result[k] for k in ("status", "run_status", "review_required", "export_ok", "ok",
                                     "clipped_cues", "overrun_cues", "listen_required_cues")},
            **{k: item[k] for k in ("history_id", "duration_sec", "needs_review_count")}}


register(JobKind("dub", DubRequest, run_dub, needs_gpu=True,
                 failure_message="Không thể lồng tiếng. Hãy kiểm tra lại kế hoạch, giọng và tệp nguồn."))
