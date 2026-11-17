"""Local FastAPI Server (OpenAI-compatible `/v1/audio/speech` + Rich `/v1/studio/synthesize` for `gen-video`)."""
from __future__ import annotations

import shutil
from dataclasses import asdict
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel

from .config import TEMP_DIR
from .engines.base import SynthesisConfig
from .enroll import enroll_voice, list_voice_profiles
from .pipeline import VoiceStudioPipeline

app = FastAPI(
    title="ViVoice Studio API",
    description="48 kHz Vietnamese Voice Cloning & TTS Server (VoxCPM2 + VieNeu-TTS v3 Turbo)",
    version="1.0.0",
)

_pipeline = VoiceStudioPipeline()


class OpenAISpeechRequest(BaseModel):
    model: str = "voxcpm2"
    input: str
    voice: str = "empire-nam"
    response_format: Literal["wav", "mp3"] = "wav"
    speed: float = 1.0
    instructions: str | None = None


class StudioSynthesizeRequest(BaseModel):
    voice: str = "empire-nam"
    text: str | None = None
    scenes: list[tuple[str, str]] | None = None
    engine: Literal["voxcpm2", "vieneu"] = "voxcpm2"
    candidates_per_chunk: int = 2
    enable_asr_rerank: bool = True
    bilingual_mode: Literal["auto_switch", "unified_ref", "continuation_only"] = "auto_switch"
    lora_path: str | None = None


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "engines": ["voxcpm2", "vieneu"]}


@app.get("/v1/voices")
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


@app.post("/v1/voices/enroll")
async def api_enroll_voice(
    file: UploadFile = File(...),
    display_name: str = Form("Custom Voice"),
    transcript: str = Form(""),
    accent: str = Form("Bắc"),
    separate_vocals: Literal["auto", "always", "never"] = Form("auto"),
) -> dict:
    suffix = Path(file.filename or "sample.wav").suffix or ".wav"
    tmp_in = TEMP_DIR / f"upload_{ file.filename or 'voice' }{suffix}"
    with tmp_in.open("wb") as out_f:
        shutil.copyfileobj(file.file, out_f)
    try:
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


@app.post("/v1/audio/speech")
def openai_compatible_speech(req: OpenAISpeechRequest):
    engine_name: Literal["voxcpm2", "vieneu"] = (
        "vieneu" if "vieneu" in req.model.lower() else "voxcpm2"
    )
    cfg = SynthesisConfig(
        engine=engine_name,
        style_instruction=req.instructions or "",
        cloning_mode="controllable" if req.instructions else "auto",
        candidates_per_chunk=1,
        enable_asr_rerank=False,
    )
    try:
        res = _pipeline.synthesize(voice=req.voice, text=req.input, config=cfg)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    if req.response_format == "mp3" and res.mp3_path and res.mp3_path.exists():
        return FileResponse(str(res.mp3_path), media_type="audio/mpeg", filename="speech.mp3")
    return FileResponse(str(res.wav_path), media_type="audio/wav", filename="speech.wav")


@app.post("/v1/studio/synthesize")
def studio_synthesize(req: StudioSynthesizeRequest) -> dict:
    cfg = SynthesisConfig(
        engine=req.engine,
        bilingual_mode=req.bilingual_mode,
        candidates_per_chunk=req.candidates_per_chunk,
        enable_asr_rerank=req.enable_asr_rerank,
    )
    try:
        res = _pipeline.synthesize(
            voice=req.voice,
            text=req.text,
            scenes=req.scenes,
            config=cfg,
            lora_path=req.lora_path,
        )
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return {
        "job_dir": str(res.job_dir),
        "engine": res.engine,
        "voice_id": res.voice_id,
        "wav_path": str(res.wav_path),
        "mp3_path": str(res.mp3_path) if res.mp3_path else None,
        "srt_path": str(res.srt_path),
        "review_html_path": str(res.review_html_path),
        "duration_sec": res.duration_sec,
        "mean_score": res.mean_score,
        "mean_cer": res.mean_cer,
        "words": [asdict(w) for w in res.words],
        "scenes": res.scene_outputs,
    }
