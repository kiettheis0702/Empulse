"""Fair check of a short clone against REAL held-out recordings of the same person (`vs clone-check`).

Why: per-chunk ECAPA vs the enrollment reference punishes short sentences (< ~3 s) and favours copies of the
prompt. Here every audio is scored with the same fixed 4 s windows against the centroid of held-out real clips
that were NOT used to build the voice, next to other real sessions of that person (their natural spread) and
other voices (negative control). Also writes a side-by-side listening page; the ear has the last word.
"""
from __future__ import annotations

import html
import json
import shutil
import subprocess
from pathlib import Path
from typing import Any, Callable

import numpy as np
import soundfile as sf

WINDOW_SEC = 4.0
HOP_SEC = 2.0
_SR = 16000


def _load16(path: str | Path) -> np.ndarray:
    import librosa

    y, sr = sf.read(str(path), dtype="float32", always_2d=True)
    y = y.mean(axis=1)
    return librosa.resample(y, orig_sr=sr, target_sr=_SR) if sr != _SR else y


def _unit(v: np.ndarray) -> np.ndarray:
    v = np.asarray(v, dtype=np.float32)
    return v / max(float(np.linalg.norm(v)), 1e-8)


def _windows(y: np.ndarray) -> list[np.ndarray]:
    n, h = int(WINDOW_SEC * _SR), int(HOP_SEC * _SR)
    return [y[a : a + n] for a in range(0, max(len(y) - n + 1, 0), h) if float(np.sqrt(np.mean(y[a : a + n] ** 2))) > 0.01]


def _f0_median(y: np.ndarray) -> float | None:
    import librosa

    f0, _, _ = librosa.pyin(y, fmin=70, fmax=500, sr=_SR, frame_length=1024)
    f0 = f0[~np.isnan(f0)]
    return round(float(np.median(f0)), 1) if len(f0) else None


def _score(role: str, label: str, path: Path, centroid: np.ndarray, enc: Any) -> dict[str, Any]:
    y = _load16(path)
    sims = [float(np.dot(_unit(enc.embed(w, _SR)), centroid)) for w in _windows(y)]
    return {
        "role": role,
        "label": label,
        "path": str(path),
        "n_windows": len(sims),
        "window_mean": round(float(np.mean(sims)), 4) if sims else None,
        "window_min": round(float(np.min(sims)), 4) if sims else None,
        "full_clip": round(float(np.dot(_unit(enc.embed(y, _SR)), centroid)), 4),
        "f0_median_hz": _f0_median(y),
    }


def _label(p: str | Path) -> str:
    p = Path(p)
    return f"{p.parent.name}/{p.name}" if p.parent.name else p.name


def _to_page_audio(src: Path, out_dir: Path, name: str) -> str:
    from .enroll import find_ffmpeg

    dst = out_dir / "audio" / f"{name}.mp3"
    try:
        subprocess.run([find_ffmpeg(), "-v", "error", "-y", "-i", str(src), "-ac", "1", "-b:a", "192k", str(dst)], check=True)
    except Exception:
        dst = out_dir / "audio" / f"{name}{src.suffix}"
        shutil.copy2(src, dst)
    return f"audio/{dst.name}"


def run_clone_check(
    speak_dir: str | Path,
    *,
    heldout: list[str | Path],
    real: list[str | Path] | None = None,
    others: list[str | Path] | None = None,
    out_dir: str | Path,
    encoder: Any = None,
    title: str = "Kiểm clone ngắn",
    boundary: Callable[[str, int, int], None] = lambda stage, done, total: None,
) -> dict[str, Any]:
    """Score `speak_dir/voice_48k.wav` (output of `vs speak`) and build `out_dir/index.html` + `report.json`."""
    speak_dir, out_dir = Path(speak_dir), Path(out_dir)
    if not heldout:
        raise ValueError("Cần ít nhất 1 file giọng thật giữ riêng (--heldout).")
    if encoder is None:
        from .speaker import get_speaker_encoder

        encoder = get_speaker_encoder()
        if encoder is None:
            raise RuntimeError("Chưa có checkpoint ECAPA (voice_studio.speaker).")
    if out_dir.exists():
        shutil.rmtree(out_dir)
    (out_dir / "audio").mkdir(parents=True)

    embeddings = []
    for i, p in enumerate(heldout):
        boundary("reference", i, len(heldout))
        embeddings.append(_unit(encoder.embed(_load16(p), _SR)))
    centroid = _unit(np.mean(embeddings, axis=0))
    total = len(real or []) + 1 + len(others or [])
    rows: list[dict[str, Any]] = []
    for p in real or []:
        boundary("checking", len(rows), total)
        rows.append(_score("real", f"Thật · {_label(p)}", Path(p), centroid, encoder))
    boundary("checking", len(rows), total)
    clone_wav = speak_dir / "voice_48k.wav"
    rows.append(_score("clone", "Clone · cả đoạn", clone_wav, centroid, encoder))
    for p in others or []:
        boundary("checking", len(rows), total)
        rows.append(_score("other", f"Giọng khác · {_label(p)}", Path(p), centroid, encoder))

    audio_files: list[str] = []
    table = []
    for i, r in enumerate(rows):
        boundary("report", i, len(rows))
        a = _to_page_audio(Path(r["path"]), out_dir, f"{i:02d}_{r['role']}")
        audio_files.append(a)
        wm = "—" if r["window_mean"] is None else f"{r['window_mean']:.3f}"
        table.append(
            f"<tr><td>{html.escape(r['label'])}</td><td>{wm}</td><td>{r['full_clip']:.3f}</td>"
            f"<td>{r['f0_median_hz'] or '—'}</td><td><audio controls preload='none' src='{a}'></audio></td></tr>"
        )

    chunks_html = []
    manifest_p = speak_dir / "manifest.json"
    if manifest_p.is_file():
        chunks = json.loads(manifest_p.read_text(encoding="utf-8")).get("chunks", [])
        for i, c in enumerate(chunks):
            boundary("report", i, len(chunks))
            s = c.get("selected") or {}
            src = Path(str(s.get("file") or ""))
            src = src if src.is_absolute() else speak_dir / src
            if not src.is_file():
                continue
            a = _to_page_audio(src, out_dir, f"chunk_{int(c.get('index', 0)):02d}")
            audio_files.append(a)
            chunks_html.append(
                f"<tr><td>{html.escape(str(c.get('raw_text') or ''))}<br><small>ECAPA so với mẫu tham chiếu "
                f"{float(s.get('timbre_similarity') or 0):.2f} · lỗi âm tiết {float(s.get('syllable_errors') or 0):.0f} · "
                f"Whisper nghe: {html.escape(str(s.get('asr_text') or ''))}</small></td>"
                f"<td><audio controls preload='none' src='{a}'></audio></td></tr>"
            )

    report = {
        "title": title,
        "method": f"ECAPA, cửa sổ {WINDOW_SEC:g} s bước {HOP_SEC:g} s, so với tâm các file giọng thật giữ riêng",
        "heldout": [str(p) for p in heldout],
        "rows": rows,
        "audio_files": audio_files,
    }
    (out_dir / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    page = f"""<!doctype html><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>
<title>{html.escape(title)}</title>
<style>body{{font:15px system-ui;margin:16px;max-width:1000px}}table{{border-collapse:collapse;width:100%}}
td,th{{border:1px solid #ccc;padding:8px;vertical-align:top;text-align:left}}small{{color:#555}}.wrap{{overflow-x:auto}}</style>
<h1>{html.escape(title)}</h1>
<p>Độ giống giọng: ECAPA trên cửa sổ {WINDOW_SEC:g} s, so với tâm của {len(heldout)} file giọng thật <b>không dùng để tạo giọng</b>.
"Thật" là các buổi khác của chính người đó (biên độ tự nhiên). "Giọng khác" là đối chứng. Số chỉ để lọc; tai người nghe quyết định.</p>
<div class='wrap'><table><tr><th>Bản</th><th>Giống TB (cửa sổ)</th><th>Cả đoạn</th><th>Cao độ (Hz)</th><th>Nghe</th></tr>{''.join(table)}</table></div>
<h2>Từng câu của clone</h2><div class='wrap'><table>{''.join(chunks_html)}</table></div>
<p><small>Câu dưới khoảng 3 s luôn có ECAPA thấp hơn thực tế.</small></p>"""
    (out_dir / "index.html").write_text(page, encoding="utf-8")
    return report
