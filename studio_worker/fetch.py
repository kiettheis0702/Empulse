import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from time import monotonic

from media_common.public_url import check_url, guard_connection, guard_curl


def fetch(repo: Path, report, *, url, ref):
    from edit_studio.fetcher import fetch_video

    check_url(url)
    guard_curl()
    sys.addaudithook(guard_connection)  # One isolated process for this download.
    folder = repo / "input" / "studio" / ref.removeprefix("tep:")
    if folder.resolve(strict=True) != folder or folder.parent != repo / "input" / "studio":
        raise ValueError("Sai thư mục nguồn.")
    last = 0

    def progress(row):
        nonlocal last
        if monotonic() - last < .25 and row["status"] == "downloading":
            return
        last = monotonic()
        n = row.get("downloaded_bytes", 0)
        total = row.get("total_bytes") or row.get("total_bytes_estimate")
        report("Đang tải video", n, total or 0, min(100, 100 * n / total) if total else None)

    with TemporaryDirectory(dir=folder) as tmp:
        path, _ = fetch_video(url, Path(tmp) / "video.mp4", progress_hook=progress)
        os.link(path, folder / "video.mp4")
    return {"ref": ref}
