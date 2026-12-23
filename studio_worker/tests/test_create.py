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
from PIL import Image
from pathlib import Path
from io import BytesIO
from studio_worker.create import shot
import media_common.public_url as public

calls = []
class Offline:
    def open(self, url, timeout):
        name = getattr(url, 'full_url', url)
        calls.append(name)
        if name.endswith('/submit'):
            assert url.get_method() == 'POST' and url.data == b'test'
            assert 'Chrome/' in url.get_header('User-agent')
            body, code = b'ok', 201
        else:
            body, code = b'''<html><body><script>
            fetch("http://127.0.0.1/private").catch(()=>{})
            fetch("/submit",{method:"POST",body:"test"}).then(r=>{
              if(r.status===201 && !window.RTCPeerConnection)document.body.style.background="red"
            })
            </script></body></html>''', 200
        response = BytesIO(body)
        response.status = code
        response.headers = {'Content-Type':'text/html'}
        return response

urllib.request.build_opener = lambda *a: Offline()
original = public.check_url
checked = []
def check(url):
    checked.append(url)
    if not url.startswith("https://example.org"):
        original(url)
public.check_url = check
dest = Path(sys.argv[1])
result = shot(dest.parent, print, 'https://example.org', str(dest), 'tep:1', 's1')
assert result == {'ref':'tep:1', 'scene':'s1'}
assert 'http://127.0.0.1/private' in checked
assert 'http://127.0.0.1/private' not in calls
image = Image.open(dest)
assert image.size == (2560, 1440) and image.getpixel((50,50))[:3] == (255,0,0)
"""
    path = tmp_path / "shot.png"
    subprocess.run([sys.executable, "-X", "utf8", "-c", code, str(path)], timeout=45, check=True)
    assert path.read_bytes().startswith(b"\x89PNG")


def project(tmp_path):
    target = tmp_path / "projects/demo/project.json"
    target.parent.mkdir(parents=True)
    target.write_text(json.dumps(dict(title="Old", slug="demo", scenes=[dict(id="s1", narration="Hi")])))
    return target


def test_read_only_and_stable(tmp_path):
    target = project(tmp_path)
    first = create.load(tmp_path, "demo")
    assert not target.with_name("preprod.json").exists()
    assert not (tmp_path / "work").exists()
    assert not create.recent(tmp_path)
    assert first["base"] == create.load(tmp_path, "demo")["base"]
    create.save(tmp_path, "demo", first["base"], first, {})
    assert target.with_name("preprod.json").exists()


def test_clean_draft_refreshes_automatically(tmp_path):
    target = project(tmp_path)
    form = create.load(tmp_path, "demo")
    create.save(tmp_path, "demo", form["base"], form, {})
    target.write_text(json.dumps(dict(title="New", slug="demo", scenes=[dict(id="s1", narration="New")],
                                      voice=dict(provider="studio", name="local"))))
    result = create.load(tmp_path, "demo")
    assert not result["changed"]
    assert result["voice"] == "local" and result["title"] == "New"
    assert result["scenes"][0]["text"] == "New"
    assert result["base"] == create.load(tmp_path, "demo")["base"]


def test_capture_rechecks_redirects():
    from urllib.request import Request
    from studio_worker.create_shot import PublicRedirect
    with pytest.raises(ValueError, match="nội bộ"):
        PublicRedirect().redirect_request(Request("https://example.org"), None, 302, "", {},
                                          "http://127.0.0.1/private")


def test_capture_rejects_non_web_input_before_opening_browser(monkeypatch, tmp_path):
    def unexpected(*args):
        pytest.fail("Non-web input reached the browser")
    monkeypatch.setattr("studio_worker.create_shot.capture", unexpected)
    with pytest.raises(ValueError, match="Không chụp được trang web"):
        create.shot(tmp_path, print, "file:///invalid.html", "out.png", "tep:1", "s1")


def test_studio_fields_on_reimport(tmp_path):
    target = project(tmp_path)
    form = create.load(tmp_path, "demo")
    image = tmp_path / "photo.png"
    image.touch()
    form["scenes"][0].update(mode="tep", ref="tep:photo", note="Old note")
    initial = create.save(tmp_path, "demo", form["base"], form, {"tep:photo": str(image)})
    target.write_text(json.dumps(dict(title="New", slug="demo", scenes=[dict(id="s1", narration="New")])))
    current = create.load(tmp_path, "demo")
    assert current["changed"]
    result = create.reimport(tmp_path, "demo", initial["base"], current["latest"])
    sc = result["scenes"][0]
    assert sc["ref"] == "tep:photo" and sc["mode"] == "tep" and sc["note"] == "Old note"
    assert create.Draft(tmp_path, "demo").read()["scenes"][0]["visual_source"]["path"]


def test_preserve_scene_whitespace_through_handoff(tmp_path):
    path = project(tmp_path)
    original = dict(id="s1", title="  23 người.\nTrùng sinh nhật?\t ", narration=" \tLời một.\nLời hai.  ",
                    visual_note="  Ảnh\nthử\t ", emphasis=["  Hai, ba\nbốn\t", "Chữ hai "])
    path.write_text(json.dumps(dict(title="Demo", slug="demo", scenes=[original])))
    data = create.load(tmp_path, "demo")
    row = data["scenes"][0]
    assert row["title"] == original["title"]
    assert row["text"] == original["narration"]
    assert row["note"] == original["visual_note"]
    row["title"] = row["title"].replace("23", "24")
    saved = create.save(tmp_path, "demo", data["base"], data, {})
    assert saved["scenes"][0]["title"] == row["title"]
    draft = create.Draft(tmp_path, "demo")
    session = draft.read()
    _, rev = draft.allocate_revision("demo")
    spec, _ = draft._build_vidgen_spec_from_revision("demo", session, rev, tmp_path, preserve_source=True)
    assert spec["scenes"][0] == {**original, "kind": "points", "title": row["title"]}
