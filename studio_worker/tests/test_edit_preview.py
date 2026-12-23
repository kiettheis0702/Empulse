import json
import subprocess
from pathlib import Path

import numpy as np
import pytest

from edit_studio.shorts import _compute_source_fingerprint
from edit_studio.timeline import EditProject, ClipSegment
from media_common.video import ffmpeg_bin, ffprobe_bin, probe_media
from studio_worker import edit, shelf


def lab(rgb):
    rgb = np.clip(rgb, 0, 1)
    linear = np.where(rgb <= .04045, rgb / 12.92, ((rgb + .055) / 1.055) ** 2.4)
    xyz = linear @ np.array([[.4124564, .3575761, .1804375], [.2126729, .7151522, .0721750],
                             [.0193339, .1191920, .9503041]]).T / [.95047, 1, 1.08883]
    x, y, z = np.where(xyz > (6/29)**3, np.cbrt(xyz), xyz / (3*(6/29)**2) + 4/29).T
    return np.stack([116*y-16, 500*(x-y), 200*(y-z)], axis=1)


def test_srgb_lut_accuracy(tmp_path):
    looks = shelf.catalog(tmp_path)["looks"]
    assert len(looks) == 7
    rgb = np.indices((9, 9, 9))[::-1].reshape(3, -1).T / 8
    for look in looks:
        matrix = np.array(look["matrix"]).reshape(4, 5)
        assert list(matrix[3]) == [0, 0, 0, 1, 0]
        expected = rgb
        if look["id"] != "none":
            path = Path("assets/luts") / (look["id"] + ".cube")
            cube = np.loadtxt(path, skiprows=4).reshape(33, 33, 33, 3)
            expected = cube[::4, ::4, ::4].reshape(-1, 3)
        actual = rgb @ matrix[:3, :3].T + matrix[:3, 4]
        mean = np.linalg.norm(lab(actual) - lab(expected), axis=1).mean()
        print(look["id"], round(mean, 3))
        assert mean <= 4


def sample(repo, pattern="testsrc2"):
    src = repo / "clip.mp4"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-f", "lavfi", "-i", f"{pattern}=size=160x90:rate=12:duration=7",
                    "-c:v", "libx264", "-threads", "1", str(src)], check=True)
    return src


@pytest.mark.parametrize("mode", ["video", "tep", "nhac", "mau"])
def test_neutral_defaults_and_motion(tmp_path, mode):
    source = sample(tmp_path)
    ref = ("video" if mode == "video" else "tep") + ":a"
    montage = mode in {"nhac", "mau"}
    session = edit.reserve(tmp_path, "A", {"ref": ref}, {ref: str(source)}, "ghep" if montage else "chinh")
    edit.prepare(tmp_path, lambda *a: None, session, [ref], dict(
        profile="empire-edu", aspect="16:9", cut_silence=False, captions=False, sfx=False,
        mode=mode, reference=ref, length=6, music="music:calm-synth.mp3"))
    doc = edit.document(tmp_path, session)
    p = doc["project"]
    if mode == "tep":
        assert p["lut"] == "clean-crisp-edu"
    else:
        assert p["lut"] == "none" and not p["vignette"] and not p["film_grain"]
        assert not p["sfx_cues"]
        if not montage:
            assert all(s["zoom"] == 1 and s["motion"] == "static" for s in p["segments"])
    assert doc["windows"] == []
    assert doc["assets"][ref]["freezes"] == []


def test_freeze_until_end_and_progress(tmp_path):
    src = sample(tmp_path, "color")
    session = edit.reserve(tmp_path, "A", {}, {"tep:x": str(src)}, "chinh")
    events = []
    edit.prepare(tmp_path, lambda stage, step=0, total=0, progress=None: events.append(progress),
                 session, ["tep:x"], dict(profile="empire-edu", aspect="16:9", cut_silence=False,
                                          captions=False, sfx=False))
    doc = edit.document(tmp_path, session)
    assert doc["windows"] == [[0, 7]]
    assert [v for v in events if v is not None][-1] == 100


@pytest.mark.parametrize("valid", [True, False])
def test_shorts_bench_reuses_only_matching_source(tmp_path, valid):
    src = sample(tmp_path)
    slug = "shorts-0123456789abcdef"
    directory = tmp_path / "work/shorts" / slug
    fingerprint = _compute_source_fingerprint(src, probe_media(src))
    if not valid:
        fingerprint["mtime_ns"] += 1
    edit.write(directory / "session.json", dict(source_fingerprint=fingerprint, source_ref="tep:1",
                                                 source_path=str(src), source_duration=7))
    proxy = directory / "proxy.mp4"
    proxy.write_bytes(src.read_bytes())
    (directory / "ready").touch()
    project = EditProject("A", str(src), segments=[ClipSegment(1, 1, 6, note="clip-01 (00:01.0-00:06.0)")])
    sid = edit.create_from_project(tmp_path, project, title="A", origin=dict(session_slug=slug, clip_id="clip-01"))
    doc = edit.document(tmp_path, sid)
    asset = doc["assets"][doc["project"]["source"]]
    assert bool(doc["pending"]) != valid
    assert asset["url"] if valid else not asset["url"]
    assert asset["poster"] and edit.recent(tmp_path)[0]["poster"]
    assert not doc["project"]["segments"][0]["note"]
    assert project.segments[0].note.startswith("clip-01")
    token = asset["poster"].rsplit("/", 1)[1]
    assert edit.poster_source(tmp_path, sid, token) == str(src)
    if valid:
        assert not list((edit.folder(tmp_path, sid) / "proxy").glob("*.mp4"))
        assert asset["url"] == f"/v1/edit/shorts/{slug}/proxy" and "shorts" not in asset
        assert proxy.stat().st_nlink == 1
        edit.proxies(tmp_path, lambda *args: pytest.fail("Unexpected re-encode"), sid, [doc["project"]["source"]])
        proxy.unlink()
        missing = edit.document(tmp_path, sid)
        assert missing["pending"] and not missing["assets"][doc["project"]["source"]]["url"]


@pytest.mark.parametrize("changed", ["source", "proxy", "session", "ready", "hardlink"])
def test_borrowed_proxy_invalidated(tmp_path, changed):
    src = sample(tmp_path)
    slug = "shorts-test"
    directory = tmp_path / "work/shorts" / slug
    fp = _compute_source_fingerprint(src, probe_media(src))
    edit.write(directory / "session.json", dict(source_fingerprint=fp))
    proxy = directory / "proxy.mp4"
    proxy.write_bytes(src.read_bytes())
    (directory / "ready").touch()
    project = EditProject("A", str(src), segments=[ClipSegment(1, 1, 6)])
    sid = edit.create_from_project(tmp_path, project, title="A", origin=dict(session_slug=slug))
    doc = edit.document(tmp_path, sid)
    assert not doc["pending"]
    if changed == "source":
        src.touch()
    elif changed == "session":
        edit.write(directory / "session.json", dict(source_fingerprint={}))
    elif changed == "ready":
        (directory / "ready").unlink()
    elif changed == "hardlink":
        (tmp_path / "other.mp4").hardlink_to(proxy)
    else:
        proxy.write_bytes(b"replaced")
    ref = doc["project"]["source"]
    assert edit.document(tmp_path, sid, known=doc["base"])["pending"] == [ref]
    assert not edit.document(tmp_path, sid)["assets"][ref]["url"]


def test_freezes_edited_clock_and_covered_intervals():
    from edit_studio.timeline import BrollOverlay, CalloutOverlay, VfxCue
    from studio_worker.edit_freezes import windows

    project = EditProject("T", "a", segments=[ClipSegment(1, 0, 4), ClipSegment(2, 10, 60, speed=2)],
                          brolls=[BrollOverlay(1, 8, 1, "b")], callouts=[CalloutOverlay(1, 13, 2)],
                          vfx_cues=[VfxCue(1, "impact_shake", 22, 4)])
    assert windows(project, {"a": [[10, 60]]}) == [[4, 8], [9, 13], [15, 22]]


def test_full_range_proxy_for_browser(tmp_path):
    src = tmp_path / "full.mp4"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-f", "lavfi", "-i",
                    "testsrc2=s=96x54:d=1:r=12", "-vf", "scale=out_range=pc",
                    "-color_range", "pc", "-c:v", "libx264", "-threads", "1", str(src)], check=True)
    sid = edit.reserve(tmp_path, "A", {}, {"tep:x": str(src)}, "chinh")
    edit.proxies(tmp_path, lambda *args: None, sid, ["tep:x"])
    proxy = next((edit.folder(tmp_path, sid) / "proxy").glob("*.mp4"))
    data = subprocess.check_output([ffprobe_bin(), "-v", "error", "-show_entries",
                                    "stream=pix_fmt", "-of", "csv=p=0", str(proxy)])
    assert data.strip() == b"yuv420p"
