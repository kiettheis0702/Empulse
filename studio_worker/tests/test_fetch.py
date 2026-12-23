import json
import subprocess
import sys

import pytest

from media_common.public_url import guard_connection


@pytest.mark.parametrize("ip", ["127.0.0.1", "169.254.169.254", "::1", "::ffff:10.1.1.1", "192.168.0.8"])
def test_redirect_to_local_is_denied(ip):
    with pytest.raises(PermissionError):
        guard_connection("socket.connect", (None, (ip, 443)))


def test_fetch_progress_and_private_destination(tmp_path):
    # Exercise the actual job protocol without making any network calls.
    folder = tmp_path / "input/studio/abc"
    folder.mkdir(parents=True)
    params = tmp_path / "params.json"
    params.write_text(json.dumps({"url": "https://example.org", "ref": "tep:abc"}))
    code = """
from studio_worker import fetch
from studio_worker.__main__ import main
from edit_studio import fetcher

def download(url, path, progress_hook):
    print("debug")
    progress_hook(dict(status="downloading", downloaded_bytes=42, total_bytes=100))
    path.write_bytes(b"media")
    return path, {}

fetch.check_url = lambda url: None
fetcher.fetch_video = download
main()
"""
    p = subprocess.run([sys.executable, "-X", "utf8", "-c", code, "job", "fetch", str(params),
                        "--repo", str(tmp_path)], capture_output=True, timeout=20, check=True,
                       text=True, encoding="utf8")
    progress, done = map(json.loads, p.stdout.splitlines())
    assert progress == dict(stage="Đang tải video", step=42, total=100, progress=42)
    assert done == {"result": {"ref": "tep:abc"}}
    assert (folder / "video.mp4").read_bytes() == b"media"
