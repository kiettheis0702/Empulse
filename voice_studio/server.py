"""Local FastAPI Server (OpenAI-compatible `/v1/audio/speech` + Rich `/v1/studio/synthesize` for `gen-video`)."""
from __future__ import annotations

import json
import logging
import re
import shutil
import threading
import time
from contextlib import contextmanager
from dataclasses import asdict
from pathlib import Path
from typing import Iterator, Literal

from fastapi import APIRouter, FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, HTMLResponse
from pydantic import BaseModel

from voicecard.card import load_card, valid_id
from . import bank
from .config import TEMP_DIR, VOICES_DIR, OUTPUTS_DIR
from .api_voice_config import ReadingRequest, voice_config_router
from .voice_config import build_synthesis_config, resolve_voice
from .enroll import enroll_voice, list_voice_profiles
from .library.api import router as library_router
from .pipeline import VoiceStudioPipeline, profile_cache_fingerprint
from .routers import feature_routers
from .runtime.api_jobs import jobs_router
from .runtime.gpu_lock import current_holder, gpu_lock, reserve_model

router = APIRouter()
_pipeline = VoiceStudioPipeline()
_STATUS_LOCK = threading.Lock()
_CURRENT_JOB: dict | None = None


@contextmanager
def _gpu_job(job_label: str) -> Iterator[None]:
    """Serialize all GPU-bound synthesis and enrollment jobs on a single 12 GB GPU."""
    global _CURRENT_JOB
    label = job_label.split(":")[0] if re.search(r"[/\\]", job_label) else job_label
    with gpu_lock(label, on_wait=logging.getLogger(__name__).warning):
        if not reserve_model():
            raise HTTPException(409, "Tiến trình ViVoice khác đang giữ mô hình. Hãy dùng hàng đợi hoặc gửi đến máy chủ đó.")
        with _STATUS_LOCK:
            _CURRENT_JOB = {"job": label, "started_at": round(time.time(), 3)}
        try:
            yield
        finally:
            with _STATUS_LOCK:
                _CURRENT_JOB = None


class OpenAISpeechRequest(BaseModel):
    model: str = "voxcpm2"
    input: str
    voice: str = "empire-nam"
    response_format: Literal["wav", "mp3"] = "wav"
    speed: float = 1.0
    instructions: str | None = None


class StudioSynthesizeRequest(ReadingRequest):
    voice: str = "empire-nam"
    text: str | None = None
    scenes: list[tuple[str, str]] | list[tuple[str, str, str | None]] | None = None
    scene_target_durations: dict[str, float] | None = None
    engine: Literal["voxcpm2", "vieneu"] = "voxcpm2"
    style_preset: Literal["studio", "tiktok-viral", "edu-clear", "story-podcast"] = "studio"
    tempo: float = 1.0
    target_duration_sec: float | None = None
    strict_duration: bool = False
    pause_scale: float | None = None
    candidates_per_chunk: int = 2
    enable_asr_rerank: bool = True
    bilingual_mode: Literal["auto_switch", "unified_ref", "continuation_only"] = "auto_switch"
    lora_path: str | None = None


@router.get("/health")
def health() -> dict:
    return {"status": "ok", "engines": ["voxcpm2", "vieneu"]}


@router.get("/v1/status")
def server_status(request: Request) -> dict:
    with _STATUS_LOCK:
        cur = dict(_CURRENT_JOB) if _CURRENT_JOB is not None else None
    holder = current_holder()
    jobs = getattr(request.app.state, "jobs", None)
    return {
        "gpu_holder": holder,
        "queue_length": jobs.queue_length() if jobs else 0,
        "busy": cur is not None or holder is not None,
        "job": cur["job"] if cur else (holder or {}).get("label"),
        "started_at": cur["started_at"] if cur else None,
        "elapsed_sec": round(time.time() - cur["started_at"], 2) if cur else 0.0,
    }


@router.get("/v1/voices")
def get_voices() -> dict:
    profiles = list_voice_profiles()
    return {
        "voices": [
            {
                "voice_id": p.voice_id,
                "display_name": p.display_name,
                "gender": p.gender,
                "accent": p.accent,
                "prompt_duration_sec": p.prompt_duration_sec,
                "lora_path": p.lora_path,
            }
            for p in profiles
        ]
    }


@router.post("/v1/voices/enroll")
def api_enroll_voice(
    file: UploadFile = File(...),
    display_name: str = Form("Custom Voice"),
    transcript: str = Form(""),
    accent: str = Form("Bắc"),
    separate_vocals: Literal["auto", "always", "never"] = Form("auto"),
) -> dict:
    # Keep only the basename: an uploaded filename like "..\x.wav" must not escape TEMP_DIR.
    safe_name = Path(file.filename or "voice.wav").name or "voice.wav"
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    tmp_in = TEMP_DIR / f"upload_{int(time.time() * 1000)}_{safe_name}"
    with tmp_in.open("wb") as out_f:
        shutil.copyfileobj(file.file, out_f)
    try:
        with _gpu_job(f"enroll:{display_name}"):
            prof = enroll_voice(
                tmp_in,
                display_name=display_name,
                transcript=transcript.strip() or None,
                accent=accent,
                separate_vocals=separate_vocals,
            )
        return asdict(prof)
    finally:
        tmp_in.unlink(missing_ok=True)


@router.post("/v1/audio/speech")
def openai_compatible_speech(req: OpenAISpeechRequest):
    engine = None
    if "model" in req.model_fields_set:
        engine = "vieneu" if "vieneu" in req.model.lower() else "voxcpm2"
    raw_instr = (req.instructions or "").strip()
    is_preset = raw_instr in ("studio", "tiktok-viral", "edu-clear", "story-podcast")
    preset_val: Literal["studio", "tiktok-viral", "edu-clear", "story-podcast"] = (
        raw_instr if is_preset else "studio"  # type: ignore[assignment]
    )
    style_instr = "" if is_preset else raw_instr
    clamped_tempo = float(max(0.5, min(2.0, req.speed)))
    resolved = resolve_voice(req.voice, voices_dir=VOICES_DIR, overrides={
        "engine": engine, "style_preset": preset_val, "tempo": clamped_tempo,
        "candidates_per_chunk": 1, "enable_asr_rerank": False,
    })
    cfg = build_synthesis_config(
        resolved, style_instruction=style_instr, cloning_mode="controllable" if style_instr else "auto",
    )
    try:
        with _gpu_job(f"speech:{resolved.engine}:{req.voice}"):
            res = _pipeline.synthesize(voice=resolved.voice_id, text=req.input, config=cfg)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Không thể tổng hợp giọng. Hãy kiểm tra cấu hình và nhật ký.") from exc

    if req.response_format == "mp3" and res.mp3_path and res.mp3_path.exists():
        return FileResponse(str(res.mp3_path), media_type="audio/mpeg", filename="speech.mp3")
    return FileResponse(str(res.wav_path), media_type="audio/wav", filename="speech.wav")


@router.post("/v1/studio/synthesize")
def studio_synthesize(req: StudioSynthesizeRequest) -> dict:
    terms = req.readings()
    resolved = resolve_voice(req.voice, voices_dir=VOICES_DIR, overrides=req.model_dump(exclude_unset=True))
    cfg = build_synthesis_config(
        resolved, target_duration_sec=req.target_duration_sec,
        strict_duration=req.strict_duration, bilingual_mode=req.bilingual_mode,
    )
    try:
        with _gpu_job(f"synthesize:{resolved.engine}:{req.voice}"):
            res = _pipeline.synthesize(
                voice=resolved.voice_id,
                text=req.text,
                project=req.project,
                terms=terms,
                scenes=req.scenes,
                scene_target_durations=req.scene_target_durations,
                config=cfg,
                lora_path=req.lora_path,
            )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Không thể tổng hợp giọng. Hãy kiểm tra cấu hình và nhật ký.") from exc

    v_fp = None
    try:
        from .enroll import VoiceProfile
        v_fp = profile_cache_fingerprint(VoiceProfile.load(res.voice_id))
    except Exception:
        v_fp = None

    return {
        "job_dir": str(res.job_dir),
        "engine": res.engine,
        "voice_id": res.voice_id,
        "voice_fingerprint": v_fp,
        "wav_path": str(res.wav_path),
        "mp3_path": str(res.mp3_path) if res.mp3_path else None,
        "srt_path": str(res.srt_path),
        "review_html_path": str(res.review_html_path),
        "duration_sec": res.duration_sec,
        "mean_score": res.mean_score,
        "mean_cer": res.mean_cer,
        "needs_review_chunks": res.needs_review,
        "review": getattr(res, "review", None),
        "license_warning": res.license_warning,
        "words": [asdict(w) for w in res.words],
        "scenes": res.scene_outputs,
    }


# Local review UI. Never mount the outputs tree: it contains blind keys and private manifests.
class Verdict(BaseModel):
    verdict: Literal["dat", "can-sua", "loai"]
    note: str = ""
    picked: Literal["A", "B", "C"] | None = None
    pack_id: str | None = None


def _voice_dir(voice_id):
    folder = VOICES_DIR / voice_id
    if (not valid_id(voice_id) or not folder.resolve().is_relative_to(VOICES_DIR.resolve())
            or not (folder / "profile.json").is_file()):
        raise HTTPException(404, "Không tìm thấy giọng")
    return folder


def _pack(voice_id, pack_id=None):
    _voice_dir(voice_id)
    root = (OUTPUTS_DIR / "certify").resolve()
    directory = root / voice_id / "pack"
    if pack_id:
        if not isinstance(pack_id, str) or not re.fullmatch(r"[a-f0-9]+", pack_id):
            raise HTTPException(404)
        directory /= pack_id
    if directory.resolve() != directory:
        raise HTTPException(404)
    return directory


@router.get("/bank", response_class=HTMLResponse)
def bank_page(retired: bool = False):
    rows = []
    for row in bank.audit_bank(VOICES_DIR):
        if row["status"] == "retired" and not retired:
            continue
        vid = row["voice_id"]
        card = load_card(VOICES_DIR, vid)
        folder = _voice_dir(vid)
        profile = json.loads((folder / "profile.json").read_text(encoding="utf-8")) if "bad_profile" not in row["problems"] else {}
        pack_id = card.bench.get("pack_id")
        pack = _pack(vid, pack_id)
        rows.append(dict(**row, name=(card.aliases or [profile.get("display_name") or vid])[0],
                         engine=card.tuning.engine, score=card.bench.get("composite"),
                         confirmed=(profile.get("extra") or {}).get("rights_confirmed") is True,
                         reference=(folder / "reference_48k.wav").is_file(),
                         pack_id=pack_id, pack=(pack / "items.json").is_file() and (pack / "key.json").is_file(),
                         last=card.human[-1].get("note", "") if card.human else ""))
    rows.sort(key=lambda r: (["tested", "certified", "draft", "retired"].index(r["status"]), r["name"]))
    page = (Path(__file__).parent / "assets/bank.html").read_text(encoding="utf-8")
    return page.replace("__BANK_ROWS__", json.dumps(rows, ensure_ascii=False).replace("<", r"\u003c"))


@router.get("/bank/fonts/{weight}")
def bank_font(weight: Literal["Regular", "Bold"]):
    return FileResponse(Path(__file__).resolve().parents[1] / "templates/_shared/fonts" / f"BeVietnamPro-{weight}.ttf")


@router.get("/bank/{voice_id}/reference.wav")
def voice_reference(voice_id: str):
    folder = _voice_dir(voice_id)
    path = folder / "reference_48k.wav"
    if not path.is_file() or path.resolve().parent != folder.resolve():
        raise HTTPException(404)
    return FileResponse(path, media_type="audio/wav")


@router.get("/bank/{voice_id}/pack/{file}")
def public_pack_file(voice_id: str, file: str, version: str | None = None):
    _voice_dir(voice_id)
    current = load_card(VOICES_DIR, voice_id).bench.get("pack_id")
    if version and version != current:
        raise HTTPException(409, "Gói nghe đã đổi. Tải lại trang.")
    folder = _pack(voice_id, current)
    if file not in ("index.html", "items.json") and not re.fullmatch(r"\d{2}-[ABC]\.wav", file):
        raise HTTPException(404)
    path = folder / file
    if not path.is_file() or path.resolve().parent != folder:
        raise HTTPException(404)
    return FileResponse(path)


_VERDICT_LOCK = bank.CARD_LOCK


@router.post("/bank/{voice_id}/verdict")
def bank_verdict(voice_id: str, body: Verdict):
    _voice_dir(voice_id)
    choice = {}
    with _VERDICT_LOCK:
        current = load_card(VOICES_DIR, voice_id).bench.get("pack_id")
        if current != body.pack_id:
            raise HTTPException(409, "Gói nghe đã đổi. Tải lại trang.")
        folder = _pack(voice_id, current)
        if body.picked:
            key = folder / "key.json"
            if not key.is_file() or key.resolve().parent != folder:
                raise HTTPException(400, "Chưa có gói nghe")
            options = json.loads(key.read_text(encoding="utf-8"))
            if body.picked not in options:
                raise HTTPException(400, "Mẫu không có trong gói nghe")
            choice = dict(pack_id=current, picked=body.picked, choice=options[body.picked],
                          options={k: v.get("nat_mean") for k, v in options.items()})
        try:
            card = bank.record_verdict(VOICES_DIR, voice_id, body.verdict, body.note, **choice)
        except ValueError as e:
            raise HTTPException(400, str(e)) from e
    return {"voice_id": voice_id, "status": card.status}


def create_app(*, api_only: bool = True) -> FastAPI:
    application = FastAPI(
        title="ViVoice Studio API",
        description="48 kHz Vietnamese Voice Cloning & TTS Server (VoxCPM2 + VieNeu-TTS v3 Turbo)",
        version="1.0.0",
    )
    application.include_router(voice_config_router(lambda: VOICES_DIR))
    application.include_router(library_router)
    for feature in feature_routers():
        application.include_router(feature)
    application.include_router(jobs_router(_pipeline))
    application.include_router(router)

    if api_only:
        @application.get("/", include_in_schema=False, response_class=HTMLResponse)
        @application.get("/studio/", status_code=404, include_in_schema=False, response_class=HTMLResponse)
        def api_home():
            return ('<html lang="vi"><meta charset="utf-8"><p>Máy chủ này chỉ chạy API giọng đọc.</p>'
                    '<p>Để mở Studio, dừng máy chủ này rồi chạy <code>python -m studio_app</code> '
                    'hoặc chọn cổng khác bằng <code>--port</code>.</p></html>')

    return application


app = create_app()
