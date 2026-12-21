"""Preset library, per-line direction and playback of matched, indexed pairs."""
import re

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ..effects.presets import CONTROLS, Chain, presets, save
from ..effects.renders import load, source
from ..ids import asset_id
from ..library import api
from ..library.voices import public
from ..prosody_mirror import suggestions


class EffectsRoute(api.LibraryRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()

        async def handle(request):
            try:
                return await handler(request)
            except LookupError as exc:
                raise HTTPException(404, "Không tìm thấy bản đọc hoặc bộ hiệu ứng.") from exc
            except (TypeError, ValueError, RuntimeError) as exc:
                raise HTTPException(422, "Không đọc được dữ liệu. Kiểm tra bộ hiệu ứng và mẫu giọng.") from exc

        return handle


router = APIRouter(prefix="/v1/effects", route_class=EffectsRoute)


@router.get("")
def catalog():
    return dict(controls=CONTROLS, chains=presets(api.library.data))


@router.post("")
def create(chain: Chain):
    return save(api.library.data, chain)


@router.get("/{history_id}")
def detail(history_id: str):
    _, doc, _, _ = load(history_id)
    return public(dict(result=doc.get("effects_result")))


@router.get("/{history_id}/prosody")
def lines(history_id: str):
    item, doc, wav, _ = source(history_id)
    return {"lines": [row for row, _, _ in suggestions(api.library.data, doc, item, wav)]}


@router.get("/{history_id}/listen/{aid}")
def listen(history_id: str, aid: str):
    _, _, _, folder = load(history_id)
    if re.fullmatch(r"(effects|prosody)-[\w-]+", folder.name):
        for side in ("a", "b"):
            path = folder / f"listen-{side}.wav"
            if path.resolve() == path and path.is_file() and asset_id(path, api.library.data) == aid:
                return FileResponse(path, media_type="audio/wav")
    raise HTTPException(404, "Không tìm thấy bản nghe thử.")
