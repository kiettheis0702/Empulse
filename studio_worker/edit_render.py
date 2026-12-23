"""Publish an immutable render once, even when WorkLane retries the request."""
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from edit_studio import renderer
from edit_studio.subtitles_asr import write_srt_from_cues
from .edit_store import read, session_info, write

STAGES = ("Cắt và dựng từng đoạn", "Chèn hình và hiệu ứng", "Trộn âm thanh", "Đóng gói video")


def filename(out, session, key):
    if key:
        pattern = re.compile(re.escape(key) + r"\.ban-dung-(\d+)\.mp4", re.I)
        numbers = (int(m[1]) for f in out.parent.glob("edit-*/*.mp4") if (m := pattern.fullmatch(f.name)))
        return f"{key}.ban-dung-{max(numbers, default=0) + 1}.mp4"
    name = session + ".mp4"
    number = 1
    while (out / name).exists():
        number += 1
        name = f"{session}.ban-{number}.mp4"
    return name


def render(repo, root, session, project, report, request, library_key):
    meta = session_info(repo, session)
    key = library_key or (meta["key"] if meta["kind"] == "chinh" and
                          (meta["ref"] or "").startswith("video:") else None)
    if key and (Path(key).name != key or ":" in key or key in {".", ".."}):
        raise ValueError("Sai mã video.")
    result = dict(key=key or session)
    out = repo / "output" / session
    if out.resolve() != out:
        raise ValueError("Sai thư mục xuất.")
    # WorkLane serializes heavy jobs. Each filename belongs to one request, even
    # between the final atomic rename and WorkLane recording its success.
    ledger = root / "renders.json"
    names = read(ledger) if ledger.exists() else {}
    for name, owner in names.items():
        if owner == request and (out / name).is_file():
            return result

    def progress(stage, completed):
        count = len(project.segments)
        pct = 50 * completed / (count + 1) if stage == 1 else (50, 80, 95)[stage - 2]
        report(STAGES[stage - 1] + ". Bạn có thể rời trang, việc vẫn chạy.", stage, 4, round(pct, 3))

    with TemporaryDirectory(dir=root) as tmp:
        mp4 = Path(tmp) / "render.mp4"
        renderer.render_project(project, mp4, Path(tmp), log=lambda _: None, progress=progress)
        srt = write_srt_from_cues(project.captions, mp4.with_suffix(".srt"))
        out.mkdir(parents=True, exist_ok=True)
        if not key:
            write(out / "studio.json", {"titles": {session: meta["title"]}})
        name = filename(out, session, key)
        names[name] = request
        write(ledger, names)
        srt.replace((out / name).with_suffix(".srt"))
        mp4.replace(out / name)
    report(STAGES[-1] + ". Bạn có thể rời trang, việc vẫn chạy.", 4, 4, 100)
    return result
