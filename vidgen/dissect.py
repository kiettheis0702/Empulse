"""Reverse-engineer a reference video's editing grammar (`vidgen dissect`):
- Scene-cut detection via FFmpeg `scdet` + continuous-motion beat fallback
- Pacing diagnostics: cuts-per-second (CPS), average shot length (ASL), hook vs body cadence, speech-to-silence ratio
- Keyframe extraction + dominant color palette + labeled `beat-sheet.jpg` contact sheet
- Ready-to-use `EDIT-ANATOMY.md` Beat Sheet + `project.json` skeleton (copies grammar, never creative content)
"""
from __future__ import annotations

import json
import re
import subprocess
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from . import edit, ffmpeg
from .spec import slugify

_SCDET_RE = re.compile(r"lavfi\.scd\.score:\s*([0-9.]+).*?lavfi\.scd\.time:\s*([0-9.]+)")
_VOL_MEAN = re.compile(r"mean_volume:\s*([-\d.]+)")
_VOL_MAX = re.compile(r"max_volume:\s*([-\d.]+)")


@dataclass
class BeatShot:
    index: int
    start: float
    end: float
    cut_score: float
    kind_guess: str
    frame_file: str
    dominant_colors: list[str] = field(default_factory=list)

    @property
    def duration(self) -> float:
        return round(max(0.0, self.end - self.start), 3)


@dataclass
class DissectReport:
    source: str
    width: int
    height: int
    aspect_guess: str
    fps: float
    duration: float
    hard_cuts: int
    cuts_per_minute: float
    avg_shot_seconds: float
    edit_mode: str
    mean_db: float | None
    peak_db: float | None
    silence_ratio: float
    palette: list[str]
    beats: list[BeatShot]
    contact_sheet: str | None
    markdown_path: str
    json_path: str


def _guess_aspect(w: int, h: int) -> str:
    if abs(w / max(1, h) - 9 / 16) < 0.08:
        return "9:16"
    if abs(w / max(1, h) - 16 / 9) < 0.08:
        return "16:9"
    if abs(w - h) <= max(w, h) * 0.05:
        return "1:1"
    return f"{w}:{h}"


def detect_scene_cuts(mp4: Path, threshold: float = 12.0, min_gap: float = 0.35) -> list[tuple[float, float]]:
    """Return [(timestamp_sec, scdet_score), ...] sorted by timestamp."""
    proc = subprocess.run(
        [ffmpeg.ffmpeg_bin(), "-hide_banner", "-nostats", "-i", str(mp4),
         "-vf", f"scale=320:-2,scdet=threshold={threshold}", "-an", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    cuts: list[tuple[float, float]] = []
    for line in proc.stderr.splitlines():
        m = _SCDET_RE.search(line)
        if not m:
            continue
        score, ts = float(m.group(1)), float(m.group(2))
        if ts < 0.20:
            continue
        if cuts and ts - cuts[-1][0] < min_gap:
            if score > cuts[-1][1]:
                cuts[-1] = (round(ts, 3), round(score, 2))
            continue
        cuts.append((round(ts, 3), round(score, 2)))
    return cuts


def _probe_loudness(mp4: Path) -> tuple[float | None, float | None]:
    proc = subprocess.run(
        [ffmpeg.ffmpeg_bin(), "-hide_banner", "-nostats", "-i", str(mp4),
         "-af", "volumedetect", "-vn", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
    )
    mean_m = _VOL_MEAN.search(proc.stderr)
    peak_m = _VOL_MAX.search(proc.stderr)
    return (float(mean_m.group(1)) if mean_m else None,
            float(peak_m.group(1)) if peak_m else None)


def _dominant_hex(img_path: Path, top_k: int = 3) -> list[str]:
    try:
        from PIL import Image
        im = Image.open(img_path).convert("RGB").resize((96, 96))
        q = im.quantize(colors=max(4, top_k + 2))
        pal = q.getpalette() or []
        counts = sorted(q.getcolors() or [], reverse=True)
        out: list[str] = []
        for _, idx in counts:
            if idx * 3 + 2 >= len(pal):
                continue
            r, g, b = pal[idx * 3], pal[idx * 3 + 1], pal[idx * 3 + 2]
            hx = f"#{r:02X}{g:02X}{b:02X}"
            if hx not in out:
                out.append(hx)
            if len(out) >= top_k:
                break
        return out
    except Exception:  # noqa: BLE001
        return []


def _build_contact_sheet(frames: list[tuple[str, Path]], out_jpg: Path, width: int, height: int,
                         thumb_w: int = 320, cols: int = 5) -> Path | None:
    if not frames:
        return None
    try:
        from PIL import Image, ImageDraw
        thumb_h = int(round(thumb_w * height / max(1, width)))
        rows = (len(frames) + cols - 1) // cols
        sheet = Image.new("RGB", (thumb_w * cols, (thumb_h + 30) * rows), (18, 20, 26))
        draw = ImageDraw.Draw(sheet)
        for i, (label, fpath) in enumerate(frames):
            x = (i % cols) * thumb_w
            y = (i // cols) * (thumb_h + 30)
            tile = Image.open(fpath).convert("RGB").resize((thumb_w, thumb_h))
            sheet.paste(tile, (x, y + 30))
            draw.text((x + 8, y + 8), label[:38], fill=(245, 245, 245))
        out_jpg.parent.mkdir(parents=True, exist_ok=True)
        sheet.save(out_jpg, quality=86)
        return out_jpg
    except Exception:  # noqa: BLE001
        return None


def _guess_beat_kind(idx: int, total: int, start: float, dur: float) -> str:
    if idx == 1 or start < 1.0:
        return "hook"
    if idx == total:
        return "outro"
    if dur <= 2.5:
        return "stat"
    return "points" if idx % 2 == 0 else "explain"


def dissect_video(mp4_path: Path, out_dir: Path | None = None, *, threshold: float = 12.0,
                  max_beats: int = 24, log=print) -> DissectReport:
    """Analyze a video file into BeatShots, contact sheet, JSON spec, and EDIT-ANATOMY.md."""
    mp4 = Path(mp4_path).resolve()
    if not mp4.is_file():
        raise FileNotFoundError(f"Không tìm thấy file video: {mp4}")
    slug = slugify(mp4.stem)
    out = Path(out_dir) if out_dir else (Path(__file__).resolve().parent.parent / "work" / f"dissect-{slug}")
    frames_dir = out / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    log(f"[1/4] Đọc thông số luồng & âm lượng: {mp4.name}")
    meta = edit.probe_media_info(mp4)
    dur = max(0.2, meta["duration"])
    w, h, fps = meta["width"], meta["height"], meta["fps"]
    aspect_guess = _guess_aspect(w, h)
    mean_db, peak_db = _probe_loudness(mp4) if meta["has_audio"] else (None, None)
    silences = edit.detect_silences(mp4, noise_db=-38.0, min_silence=0.35) if meta["has_audio"] else []
    sil_total = sum(e - s for s, e in silences)
    sil_ratio = round(min(1.0, sil_total / dur), 3)

    log(f"[2/4] Dò điểm cắt cảnh (scdet threshold={threshold})")
    cuts = detect_scene_cuts(mp4, threshold=threshold)
    hard_cuts = len(cuts)
    cpm = round(hard_cuts / (dur / 60.0), 1)

    # Build beat intervals: use hard cuts when >= 2, else sample rhythmic beats for continuous-motion videos
    boundaries: list[tuple[float, float]] = [(0.0, 0.0)]
    if hard_cuts >= 2:
        edit_mode = "fast-cut" if cpm >= 22 else "scene-cut"
        for ts, sc in cuts:
            if dur - ts >= 0.25:
                boundaries.append((ts, sc))
    else:
        edit_mode = "continuous-motion"
        step = max(2.0, min(4.5, round(dur / min(8, max(3, int(round(dur / 3.5)))), 2)))
        t = step
        while t < dur - 0.8:
            boundaries.append((round(t, 2), 0.0))
            t = round(t + step, 2)

    if len(boundaries) > max_beats:
        stride = max(1, len(boundaries) // max_beats)
        boundaries = boundaries[::stride]

    log(f"[3/4] Trích {len(boundaries)} khung hình mốc + bảng màu chủ đạo")
    beats: list[BeatShot] = []
    sheet_tiles: list[tuple[str, Path]] = []
    palette_counts: dict[str, int] = {}

    for i, (st, sc) in enumerate(boundaries):
        en = boundaries[i + 1][0] if i + 1 < len(boundaries) else round(dur, 3)
        sample_t = round(min(dur - 0.05, st + min(0.6, (en - st) * 0.35)), 3)
        fname = f"beat-{i + 1:02d}.jpg"
        fpath = frames_dir / fname
        subprocess.run(
            [ffmpeg.ffmpeg_bin(), "-v", "error", "-y", "-ss", f"{sample_t}", "-i", str(mp4),
             "-frames:v", "1", "-q:v", "3", str(fpath)],
            capture_output=True, check=False,
        )
        cols = _dominant_hex(fpath) if fpath.is_file() else []
        for c in cols:
            palette_counts[c] = palette_counts.get(c, 0) + 1
        kind_g = _guess_beat_kind(i + 1, len(boundaries), st, en - st)
        beats.append(BeatShot(
            index=i + 1, start=round(st, 2), end=round(en, 2), cut_score=sc,
            kind_guess=kind_g, frame_file=f"frames/{fname}", dominant_colors=cols,
        ))
        if fpath.is_file():
            sheet_tiles.append((f"#{i + 1} {st:.1f}-{en:.1f}s ({en - st:.1f}s)", fpath))

    sheet_path = _build_contact_sheet(sheet_tiles, out / "beat-sheet.jpg", w, h)
    top_palette = [c for c, _ in sorted(palette_counts.items(), key=lambda kv: -kv[1])[:5]]
    avg_shot = round(dur / max(1, hard_cuts + 1), 2)

    # Signature moves synthesis
    hook_cuts = sum(1 for ts, _ in cuts if ts <= 3.0)
    sig_moves = [
        f"Nhịp cắt: **{edit_mode}** — {hard_cuts} điểm cắt cứng trong {dur:.1f}s ({cpm} cuts/phút, trung bình {avg_shot:.2f}s/cảnh).",
        f"3 giây mở đầu (Hook): {'có ' + str(hook_cuts) + ' cú cắt nhanh tạo pattern-interrupt' if hook_cuts else 'giữ 1 khung/chuyển động liền mạch từ T=0'}.",
        f"Tỷ lệ khoảng lặng âm thanh: {sil_ratio * 100:.1f}% ({'lời đọc dày, nhịp nhanh kiểu TikTok' if sil_ratio < 0.12 else 'có nhịp thở/ngắt câu rõ'}{f', âm lượng TB {mean_db:.1f} dB' if mean_db is not None else ''}).",
    ]
    if top_palette:
        sig_moves.append(f"Bảng màu trích xuất từ khung hình: `{', '.join(top_palette)}`.")

    skeleton = {
        "title": f"Chuyển thể nhịp dựng từ {mp4.stem}",
        "slug": f"inspired-{slug}"[:48],
        "template": "kinetic/dan-koe" if edit_mode == "fast-cut" else "explainer/vox-grid",
        "aspect": aspect_guess if aspect_guess in ("9:16", "16:9", "1:1") else "9:16",
        "fps": int(round(fps)) if 15 <= fps <= 60 else 30,
        "sfx": "rich",
        "theme": {"vars": {"--accent": top_palette[1] if len(top_palette) > 1 else "#ffd166"}} if top_palette else {},
        "scenes": [
            {
                "id": f"b{b.index}",
                "kind": b.kind_guess if b.kind_guess in ("hook", "points", "stat", "explain", "outro") else "points",
                "title": f"[Điền tiêu đề nhịp #{b.index} (~{b.duration:.1f}s)]",
                "narration": f"[Điền lời đọc mới cho nhịp #{b.index}, thời lượng mục tiêu khoảng {b.duration:.1f} giây.]",
            }
            for b in beats[:8]
        ],
    }

    md_lines = [
        f"# Giải phẫu nhịp dựng (Beat Sheet): `{mp4.name}`",
        "",
        "> Chỉ sao chép **ngữ pháp dựng** (nhịp cắt, bố cục chữ, chuyển động, âm thanh), tuyệt đối không chép nội dung, lời thoại hay footage gốc.",
        "",
        "## 1. Thông số kỹ thuật & Nhịp độ",
        "",
        f"- **Độ phân giải / Tỷ lệ**: `{w}x{h}` (`{aspect_guess}`) @ `{fps:.2f} fps`",
        f"- **Thời lượng**: `{dur:.2f}s` | **Số điểm cắt cứng (`scdet`)**: `{hard_cuts}` (`{cpm}` cuts/phút, ASL `{avg_shot:.2f}s`)",
        f"- **Phân loại nhịp dựng**: `{edit_mode}`",
        f"- **Âm thanh**: mean `{mean_db} dB`, peak `{peak_db} dB`, tỷ lệ khoảng lặng `{sil_ratio * 100:.1f}%`",
        f"- **Contact sheet**: `{sheet_path.name if sheet_path else 'không có'}`",
        "",
        "## 2. Signature Moves (Đặc trưng nhận diện)",
        "",
        *[f"- {m}" for m in sig_moves],
        "",
        "## 3. Bảng phân rã từng Beat (Beat Sheet)",
        "",
        "| Beat | Mốc thời gian | Độ dài | Loại gợi ý | Màu chủ đạo | Khung hình trích | Ghi chú chữ / chuyển động (AI hoặc người điền) |",
        "|---:|---|---:|---|---|---|---|",
    ]
    for b in beats:
        cols_str = ", ".join(f"`{c}`" for c in b.dominant_colors) or "—"
        md_lines.append(
            f"| {b.index} | `{b.start:.2f}s–{b.end:.2f}s` | `{b.duration:.2f}s` | `{b.kind_guess}` | {cols_str} | `{b.frame_file}` | *(xem ảnh trong beat-sheet.jpg)* |"
        )
    md_lines += [
        "",
        "## 4. Khung `project.json` gợi ý theo nhịp dựng này",
        "",
        "```json",
        json.dumps(skeleton, ensure_ascii=False, indent=2),
        "```",
        "",
    ]

    md_path = out / "EDIT-ANATOMY.md"
    json_path = out / "beat-sheet.json"
    log(f"[4/4] Ghi {md_path} & {json_path}")
    md_path.write_text("\n".join(md_lines), encoding="utf-8")

    report = DissectReport(
        source=str(mp4), width=w, height=h, aspect_guess=aspect_guess, fps=fps,
        duration=round(dur, 3), hard_cuts=hard_cuts, cuts_per_minute=cpm,
        avg_shot_seconds=avg_shot, edit_mode=edit_mode, mean_db=mean_db, peak_db=peak_db,
        silence_ratio=sil_ratio, palette=top_palette, beats=beats,
        contact_sheet=str(sheet_path) if sheet_path else None,
        markdown_path=str(md_path), json_path=str(json_path),
    )
    json_path.write_text(json.dumps(asdict(report), ensure_ascii=False, indent=2), encoding="utf-8")
    return report
