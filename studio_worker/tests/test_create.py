import json
from pathlib import Path
import shutil
import subprocess
import sys

import pytest

from studio_worker import create


def test_all_real_projects_open_without_hub_files(tmp_path):
    for path in Path("projects").glob("*/project.json"):
        slug = path.parent.name
        target = tmp_path / path
        target.parent.mkdir(parents=True)
        shutil.copyfile(path, target)
        before = target.read_bytes()
        session = create.load(tmp_path, slug)
        assert session["slug"] == slug
        assert len(session["scenes"]) == len(json.loads(before)["scenes"])
        assert target.read_bytes() == before
        assert str(tmp_path) not in json.dumps(session, ensure_ascii=False)


def test_style_reference_does_not_become_media(tmp_path):
    sample = dict(path=str(tmp_path / "sample.mp4"), beats=[1.5, 2.7])
    s = create.create(tmp_path, "Video", "Một bài", "9:16", 4.2, "bespoke", "", sample)
    assert [x["seconds"] for x in s["scenes"]] == sample["beats"]
    raw = create.Draft(tmp_path, s["slug"]).read()
    assert raw["references"][0]["role"] == "style_sample"
    assert not raw["references"][0]["allowed_in_production"]
    assert all(not x["visual_source"]["path"] for x in raw["scenes"])
    assert "sample.mp4" not in json.dumps(s)


def test_ai_prompt_saved_without_api_call(tmp_path):
    s = create.create(tmp_path, "Video", "Một bài", "9:16", 45, "bespoke", "")
    s["scenes"][0].update(mode="ai", note="Trời xanh", text="Một cảnh")
    create.save(tmp_path, s["slug"], s["base"], s, {})
    raw = create.Draft(tmp_path, s["slug"]).read()
    assert raw["scenes"][0]["visual_source"]["ai_prompt"] == "Trời xanh"
    with pytest.raises(create.Conflict):
        create.save(tmp_path, s["slug"], s["base"], s, {})


def test_screenshot_works_with_guard_and_offline_page(tmp_path):
    # Run the audit hook only in an isolated job process.
    code = """
import sys, urllib.request
from pathlib import Path
from io import BytesIO
from studio_worker.create import shot
import media_common.public_url as public

class Offline:
    def open(self, url, timeout):
        response = BytesIO(b'<html><body>Studio</body></html>')
        response.headers = {'Content-Type':'text/html'}
        return response

urllib.request.build_opener = lambda *a: Offline()
public.check_url = lambda url: None
dest = Path(sys.argv[1])
result = shot(dest.parent, print, 'https://example.org', str(dest), 'tep:1', 's1')
assert result == {'ref':'tep:1', 'scene':'s1'}
"""
    path = tmp_path / "shot.png"
    subprocess.run([sys.executable, "-X", "utf8", "-c", code, str(path)], timeout=45, check=True)
    assert path.read_bytes().startswith(b"\x89PNG")
