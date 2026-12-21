"""Local B-Roll Library Indexer & 1fps 4x6 Contact Mosaic Builder.

Inspired by `Melvynx/video-agent-skills` (`/broll`) and `woven-video/skills` (`/analyze-video`):
- Scans any folder of clips/photos once -> probes dimensions, orientation, duration, builds a 3x2 contact sheet per clip,
  and writes `broll-index.json` + `BROLL-LIBRARY.md` so AI agents can find matching B-roll in 1 grep without opening videos.
- Builds 1fps `4x6` contact mosaics (24 seconds per sheet) for instant multimodal video inspection.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
from dataclasses import asdict, dataclass
from pathlib import Path

from .timeline import ffmpeg_bin, probe_media

MEDIA_EXTS = {".mp4", ".mov", ".m4v", ".webm", ".mkv", ".png", ".jpg", ".jpeg", ".webp"}
PHOTO_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


@dataclass
class BrollItem:
    id: str
    filename: str
    path: str
    kind: str  # video | photo
    width: int
    height: int
    orientation: str  # vertical | landscape | square
    duration: float
    sheet_path: str


def _orient(w: int, h: int) -> str:
    if h > w * 1.12:
        return "vertical"
    if w > h * 1.12:
        return "landscape"
    return "square"


def index_broll_folder(folder: Path, out_dir: Path | None = None) -> tuple[list[BrollItem], Path, Path]:
    """Scan `folder` for video/image assets, build 3x2 preview grids, and write `broll-index.json` + `BROLL-LIBRARY.md`."""
    folder = Path(folder).resolve()
    if not folder.is_dir():
        raise FileNotFoundError(f"Không tìm thấy thư mục B-roll: {folder}")
    dest = Path(out_dir).resolve() if out_dir else (folder / "_broll_index")
    sheets_dir = dest / "sheets"
    sheets_dir.mkdir(parents=True, exist_ok=True)

    items: list[BrollItem] = []
    files = sorted(p for p in folder.rglob("*") if p.is_file() and p.suffix.lower() in MEDIA_EXTS and "_broll_index" not in p.parts)
    for fpath in files:
        cid = hashlib.sha1(str(fpath).encode("utf-8")).hexdigest()[:10]
        is_photo = fpath.suffix.lower() in PHOTO_EXTS
        sheet_jpg = sheets_dir / f"{fpath.stem[:28]}-{cid}.jpg"
        if is_photo:
            from PIL import Image
            with Image.open(fpath) as im:
                w, h = im.size
                im.convert("RGB").thumbnail((480, 480))
                im.convert("RGB").save(sheet_jpg, quality=82)
            dur = 0.0
        else:
            meta = probe_media(fpath)
            w, h, dur = meta["width"], meta["height"], meta["duration"]
            if not sheet_jpg.is_file():
                fps_sample = max(0.2, 6.0 / max(1.0, dur))
                subprocess.run([
                    ffmpeg_bin(), "-hide_banner", "-v", "error", "-y", "-i", str(fpath),
                    "-vf", f"fps={fps_sample:.4f},scale=280:-2,tile=3x2",
                    "-frames:v", "1", "-q:v", "4", str(sheet_jpg),
                ], check=False)
        items.append(BrollItem(
            id=cid,
            filename=fpath.name,
            path=str(fpath),
            kind="photo" if is_photo else "video",
            width=w,
            height=h,
            orientation=_orient(w, h),
            duration=round(dur, 2),
            sheet_path=str(sheet_jpg) if sheet_jpg.is_file() else "",
        ))

    jpath = dest / "broll-index.json"
    mpath = dest / "BROLL-LIBRARY.md"
    jpath.write_text(json.dumps({"folder": str(folder), "count": len(items), "items": [asdict(x) for x in items]},
                                ensure_ascii=False, indent=2), encoding="utf-8")
    lines = [
        f"# Kho B-Roll Cục Bộ (`{folder.name}` — {len(items)} tư liệu)",
        "",
        "| ID | Tên file | Loại | Khung hình | Độ dài | Contact Sheet (3×2) |",
        "|---|---|---|---|---:|---|",
    ]
    for it in items:
        lines.append(
            f"| `{it.id}` | `{it.filename}` | `{it.kind}` | `{it.width}×{it.height}` (`{it.orientation}`) | "
            f"`{it.duration:.1f}s` | `{Path(it.sheet_path).name if it.sheet_path else '—'}` |"
        )
    mpath.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return items, jpath, mpath


def build_1fps_mosaics(video_path: Path, out_dir: Path) -> list[Path]:
    """Extract `4x6` 1fps contact mosaics (each JPEG = 24 seconds of video, cell n = second `(s-1)*24 + n`)."""
    video_path = Path(video_path).resolve()
    out_dir = Path(out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    pattern = out_dir / "mosaic_24s_%03d.jpg"
    subprocess.run([
        ffmpeg_bin(), "-hide_banner", "-v", "error", "-y", "-i", str(video_path),
        "-vf", "fps=1,scale=320:-2,tile=4x6", "-q:v", "3", str(pattern),
    ], check=True)
    return sorted(out_dir.glob("mosaic_24s_*.jpg"))
