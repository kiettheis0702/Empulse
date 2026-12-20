"""Local speaker inventory and completed LoRA bundles. Uploads are provided by the voice bank."""
import re

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from ..ids import asset_id
from ..runtime import state_dir

router = APIRouter(prefix="/v1/tools")


@router.get("/pool-speakers")
def pool_speakers():
    from ..collector import list_local_pool_speakers

    try:
        entries = list_local_pool_speakers(min_minutes=0)
        return {"speakers": [
            {"speaker_id": e.speaker_id, "minutes": e.total_minutes, "clip_count": e.clip_count,
             "license_note": e.license_note}
            for e in entries if re.fullmatch(r"[\w-][\w.:-]{0,127}", e.speaker_id)
        ]}
    except (ValueError, TypeError, OSError, AttributeError) as exc:
        raise HTTPException(503, "Không đọc được danh sách người nói trong kho.") from exc


@router.get("/assets/{aid}")
def download(aid: str):
    root = state_dir().parent
    folder = root / "state" / "lora"
    if re.fullmatch(r"a_[a-f0-9]{20}", aid) and folder.resolve() == root.resolve() / "state" / "lora":
        for path in folder.glob("*.zip"):
            if (re.fullmatch(r"[a-f0-9]{32}\.zip", path.name) and path.is_file()
                    and path.resolve() == folder.resolve() / path.name and asset_id(path, root) == aid):
                return FileResponse(path, media_type="application/zip", filename=f"lora-{aid}.zip",
                                    headers={"X-Content-Type-Options": "nosniff"})
    raise HTTPException(404, "Không tìm thấy gói dữ liệu.")
