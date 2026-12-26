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


@pytest.mark.parametrize("public", [False, True])
def test_curl_connections_use_the_same_guard(public):
    """TikTok downloads use curl_cffi, whose native sockets raise no Python audit events."""
    pytest.importorskip("curl_cffi")
    code = """
import sys
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
from curl_cffi import requests
from media_common import public_url

hits = []

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        hits.append(self.path)
        self.send_response(302 if self.path == "/redirect" else 200)
        if self.path == "/redirect":
            self.send_header("Location", "/private")
        self.send_header("Content-Length", "0" if self.path == "/redirect" else "4")
        self.end_headers()
        if self.path != "/redirect":
            self.wfile.write(b"body")

    def log_message(self, *args):
        pass

server = HTTPServer(("127.0.0.1", 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
if sys.argv[1] == "True":  # Prove that allowed sockets still work, including after a redirect.
    public_url.public_ip = lambda value: value == "127.0.0.1"
public_url.guard_curl()
session = requests.Session(impersonate="chrome", trust_env=False)
results = []
for path, stream in (("/redirect", False), ("/private", True)):
    try:
        response = session.get(f"http://127.0.0.1:{server.server_port}{path}", stream=stream, timeout=5)
        results.append(b"".join(response.iter_content()) if stream else response.content)
    except requests.exceptions.ConnectionError:
        results.append(None)
print(results, hits)
"""
    p = subprocess.run([sys.executable, "-X", "utf8", "-c", code, str(public)],
                       capture_output=True, timeout=30, text=True, encoding="utf8")
    assert p.returncode == 0, p.stderr
    expected = ([b"body", b"body"], ["/redirect", "/private", "/private"]) if public else ([None, None], [])
    assert p.stdout.strip() == f"{expected[0]} {expected[1]}"
