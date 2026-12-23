import json
import subprocess
import sys


def run(tmp_path, code):
    result = subprocess.run([sys.executable, "-c", """
import sys, subprocess, threading
from pathlib import Path
from studio_worker import shelf
repo = Path(sys.argv[1]).resolve()
""" + code, str(tmp_path)], capture_output=True, text=True, timeout=60)
    assert result.returncode == 0, result.stderr
    return result.stdout


def test_catalog(tmp_path):
    data = json.loads(run(tmp_path, """
import json
from vidgen import compose
from vidgen.catalog import AssetCatalog
from edit_studio.timeline import CAPTION_STYLES
from edit_studio.shelf import resolve_music
original = compose.list_templates()
compose.list_templates = lambda: original + [("_internal", {}), ("example/_hidden", {})]
c = shelf.catalog(repo)
assert {x['id'] for x in c['captions']} == set(CAPTION_STYLES)
assert {x['id'] for x in c['profiles']} == set(AssetCatalog().profiles)
assert not AssetCatalog().resolve_lut(c["looks"][0]["id"])
assert all(set(x) == {"id", "name", "note", "matrix"} for x in c["looks"])
assert all(AssetCatalog().resolve_lut(x['id']) for x in c['looks'][1:])
assert all(resolve_music(repo,x['id']).is_file() for x in c['music'])
print(json.dumps(c))
"""))
    assert data["counts"]["templates"] == len(data["templates"]) > 0
    assert any(x["id"] == "creative" for x in data["templates"])
    assert not any("_hidden" in x["id"] or x["id"].startswith("_") for x in data["templates"])
    assert data["counts"]["sounds"] == len(data["sounds"]) == 73
    names = [s["name"] for s in data["sounds"]]
    assert len({n.casefold() for n in names}) == 73
    assert all(1 <= len(n.split()) <= 4 for n in names)
    assert all(s["use"] and s["use"] != s["name"] for s in data["sounds"])
    templates = {t["id"]: t for t in data["templates"]}
    assert templates["bespoke"]["name"] == "Thiết kế riêng cho video này"
    assert templates["creative"]["name"] == "Cảnh viết tay từng phần"
    assert templates["cinema/higgsfield-reel"]["name"] == "Phim ngắn dọc từ clip AI"
    assert templates["kinetic/dan-koe"]["name"] == "Chữ chuyển động tối giản"
    assert templates["empire/on-thi"]["name"] == "Empire, ôn thi theo chương"
    assert not any(marker in t["description"] for t in templates.values()
                   for marker in ("<", "projects/", "window.", ".js", "HTML", "_kit", "cubic-bezier"))
    assert data["counts"]["looks"] == 6


def test_incremental_index_and_drive_loss(tmp_path):
    run(tmp_path, """
from PIL import Image
root = repo / "Bài học"
folder = root / "Ảnh"
folder.mkdir(parents=True)
for i in range(2000):
    Image.new("RGB",(2,4)).save(folder / f"{i}.jpg")
(folder / "hỏng.jpg").write_bytes(b"invalid")
calls = []
def scan():
    return shelf.index(repo,lambda *a:None,str(root))
assert scan()['skipped'] == 1
original = shelf.picture
def track(p):
    calls.append(p)
    return original(p)
shelf.picture = track
Image.new("RGB",(8,6)).save(folder / "5.jpg")
Image.new("RGB",(4,8)).save(root / "mới.png")
assert scan()['count'] == 2001 and len(calls) == 2
def unplug(path):
    if path.name == '4.jpg':
        raise OSError()
    return track(path)
shelf.picture = unplug
Image.new("RGB",(7,3)).save(folder / "4.jpg")
assert scan()['skipped'] == 2
root.rename(repo / "removed")
try:
    scan()
except ValueError:
    assert len(shelf.read_index(repo)['items']) == 2000
else:
    assert False
""")


def test_picker_single_cancel_timeout(tmp_path):
    run(tmp_path, """
gate = threading.Event()
calls = []
class Window:
    returncode = 0
    def __init__(self, *a, **kw):
        self.child = self
    def communicate(self, timeout):
        calls.append(timeout)
        assert gate.wait(2)
        return b"null", None
    def close(self):
        calls.append('closed')
shelf.ProcessTree = Window
assert shelf.picker(repo, True)['pending']
assert shelf.picker(repo, True)['pending']
gate.set()
shelf._selection.result(timeout=2)
assert calls == [120, 'closed'] and shelf.picker(repo) == {"pending":False, "folder":None}
def timeout(*a,**kw):
    raise subprocess.TimeoutExpired("tk",kw["timeout"])
Window.communicate = timeout
try:
    shelf.picker(repo,True)
    shelf._selection.result(timeout=2)
except ValueError as exc:
    assert 'hết thời gian' in str(exc)
    assert calls.count('closed') == 2
else:
    assert False
""")
