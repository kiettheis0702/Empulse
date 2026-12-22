"""Read-only voice settings and text preview. No synthesis pipeline required."""
from __future__ import annotations

from pathlib import Path
from typing import Callable, Literal

from fastapi import APIRouter, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute
from pydantic import BaseModel, Field, ValidationError

from voicecard.card import normalize_alias, valid_id
from voicecard.terms import TermError, TermSet, load_terms

from .chunker import ProsodicChunker
from .lexicon import WINDOWS_PATH
from .normalizer import VietnameseTextNormalizer
from .script_check import ScriptReport, check_script
from .voice_config import ResolvedVoice, Selection, build_synthesis_config, resolve_voice


class TextRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()

        async def localized(request):
            try:
                return await handler(request)
            except RequestValidationError as exc:
                raise HTTPException(422, "Yêu cầu không hợp lệ. Hãy kiểm tra các trường đã nhập.") from exc
            except TimeoutError as exc:
                raise HTTPException(422, "Biểu thức mất quá nhiều thời gian. Hãy rút gọn mẫu.") from exc
            except (OSError, ValidationError) as exc:
                raise HTTPException(503, "Không thể truy cập dữ liệu phát âm. Hãy kiểm tra lại.") from exc

        return localized


class ReadingRequest(BaseModel):
    terms: dict | None = None
    packs: list[str] = Field(default_factory=list)
    project: str | None = Field(default=None, pattern=r"^[\w-][\w.-]{0,127}$")

    def readings(self) -> TermSet:
        try:
            return load_terms(self.terms, self.packs)
        except TermError as exc:
            raise HTTPException(422, str(exc)) from exc


class PreviewRequest(ReadingRequest):
    voice: str
    text: str


class CheckScene(BaseModel):
    id: str = Field(pattern=r"\S")
    text: str = Field(pattern=r"\S")


class CheckRequest(PreviewRequest):
    engine: Literal["voxcpm2", "vieneu"] | None = None
    text: str | None = Field(default=None, pattern=r"\S")
    scenes: list[CheckScene] | None = Field(default=None, min_length=1)


def check_text(*values: str):
    if any(WINDOWS_PATH.search(value) for value in values):
        raise HTTPException(422, "Lời đọc không hợp lệ. Hãy bỏ đường dẫn tệp.")


def _profile(name: str, root: Path, selection: Selection = "card") -> ResolvedVoice:
    # Synthesis accepts uploaded paths. These endpoints accept library voices only.
    if valid_id(normalize_alias(name)):
        resolved = resolve_voice(name, voices_dir=root, selection=selection)
        folder = root / resolved.voice_id
        if (valid_id(resolved.voice_id) and folder.resolve().is_relative_to(root.resolve())
                and (folder / "profile.json").is_file()):
            return resolved
    raise HTTPException(404, "Không tìm thấy giọng trong kho. Hãy chọn lại giọng.")


def voice_config_router(voices_dir: Callable[[], Path]) -> APIRouter:
    router = APIRouter(route_class=TextRoute)

    @router.get("/v1/voices/{voice_id}/config")
    def voice_config(voice_id: str, selection: Selection = "card") -> dict:
        root = voices_dir()
        resolved = _profile(voice_id, root, selection)
        legacy = resolve_voice(resolved.voice_id, voices_dir=root)
        fields = ("voice_id", "engine", "pause_scale", "style_preset", "candidates_per_chunk",
                  "enable_asr_rerank", "tempo")
        return {
            **{key: getattr(resolved, key) for key in fields},
            "source": {key: resolved.source[key] for key in fields},
            "legacy_id_engine": legacy.engine,
        }

    @router.post("/v1/text/check")
    def text_check(req: CheckRequest) -> ScriptReport:
        if (req.text is None) == (req.scenes is None):
            raise HTTPException(422, "Hãy nhập lời đọc hoặc danh sách cảnh.")
        scenes = [(s.id, s.text) for s in req.scenes] if req.scenes else [(None, req.text)]
        for sid, text in scenes:
            check_text(sid or "", text)
        root = voices_dir()
        resolved = _profile(req.voice, root)
        if req.engine:
            resolved = resolve_voice(resolved.voice_id, voices_dir=root, overrides={"engine": req.engine})
        report = check_script(scenes, voice_id=resolved.voice_id, voices_dir=root,
                              normalizer=VietnameseTextNormalizer(project=req.project, terms=req.readings()),
                              config=build_synthesis_config(resolved))
        for chunk in report.chunks:
            check_text(chunk["normalized_text"])
        return report

    @router.post("/v1/text/preview")
    def text_preview(req: PreviewRequest) -> dict:
        root = voices_dir()
        resolved = _profile(req.voice, root)
        check_text(req.text)
        chunker = ProsodicChunker()
        chunker.normalizer.project = req.project
        chunker.normalizer.terms = req.readings()
        lexicon = root / resolved.voice_id / "lexicon.json"
        if lexicon.resolve().is_relative_to(root.resolve()):
            chunker.normalizer.set_voice_lexicon(lexicon)
        chunks = []
        applied = []
        for chunk in chunker.chunk_text(req.text, auto_en=True):
            check_text(chunk.normalized.voxcpm_text)
            applied.extend(chunk.normalized.applied)
            langs = {span.lang for span in chunk.normalized.spans}
            chunks.append({
                "index": chunk.index, "raw_text": chunk.raw_text,
                "normalized_text": chunk.normalized.voxcpm_text,
                "lang": "mixed" if len(langs) > 1 else next(iter(langs), "vi"),
            })
        return {"normalized": " ".join(c["normalized_text"] for c in chunks), "chunks": chunks,
                "applied": applied}

    return router
