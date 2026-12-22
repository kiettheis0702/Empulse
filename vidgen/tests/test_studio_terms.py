"""End-to-end build contracts, with no network, model or real audio."""
import io
import json
import urllib.error
from pathlib import Path
from types import SimpleNamespace

import pytest

from vidgen import build, hooks, plan, spec, tts

READINGS = dict(terms={"V-ACT": "vi ác"}, packs=["english-grammar"])
ERROR = dict(code="LONE_ENGLISH", severity="error", scene_id="s2", excerpt="WILL",
             message="Từ đứng riêng.", suggestion="Đọc trong câu.")


@pytest.fixture
def studio(tmp_path, monkeypatch):
    monkeypatch.setattr(build, "WORK_ROOT", tmp_path / "work")
    monkeypatch.setattr(tts.env, "get", lambda key: None)
    monkeypatch.setattr(tts, "_studio_root", lambda: tmp_path)
    monkeypatch.setattr(tts, "_studio_server_up", lambda url: True)
    monkeypatch.setattr(tts, "_studio_server_status", lambda url: {})
    monkeypatch.setattr(tts, "_edge", lambda *a, **k: pytest.fail("Edge"))
    monkeypatch.setattr(tts, "envelope", lambda path: [0.1])
    monkeypatch.setattr(tts.ffmpeg, "probe_duration", lambda path: 4)
    monkeypatch.setattr(tts.ffmpeg, "run", lambda cmd: Path(cmd[-1]).touch())
    wav = tmp_path / "voice.wav"
    wav.write_bytes(b"RIFF")
    state = SimpleNamespace(issues=[], checks=[], synth=[], logs=[])

    def respond(req, timeout):
        body = json.loads(req.data)
        if req.full_url.endswith("/v1/text/check"):
            state.checks.append(body)
            result = dict(ok=not any(i["severity"] == "error" for i in state.issues), issues=state.issues)
        else:
            assert req.full_url.endswith("/v1/studio/synthesize")
            state.synth.append(body)
            result = dict(wav_path=str(wav), words=[dict(text=w, t0=i, t1=i+.5)
                                                     for i, w in enumerate(body.get("text", "").split())],
                          scenes={s[0]: dict(audio=str(wav), duration=2) for s in body.get("scenes", [])})
        return io.BytesIO(json.dumps(result).encode())

    monkeypatch.setattr(tts.urllib.request, "urlopen", respond)

    def prepare(mode="continuous", **opts):
        scenes = [dict(id="s1", kind="hook", narration="Đọc V-ACT."),
                  dict(id="s2", kind="outro", narration="Dùng WILL.")]
        if mode == "targets":
            scenes[0]["target_duration"] = 2.0
        if mode == "speakers":
            scenes[1]["voice"] = "guest"
        path = tmp_path / "project.json"
        voice = {"provider": "studio", "name": "demo", "continuous": mode != "separate", **opts}
        path.write_text(json.dumps(dict(title="Demo", template="bespoke", voice=voice, scenes=scenes,
                                        music={"file": "none"}, sfx=False)))
        return build.prepare(path, log=state.logs.append)

    state.prepare = prepare
    return state


@pytest.mark.parametrize("mode", ["continuous", "separate", "targets"])
def test_cache_and_payload(studio, tmp_path, mode):
    initial = studio.prepare(mode)
    # 5572fbd, empty Studio root, demo, +0%, default pitch, style and engine.
    if mode == "continuous":
        assert initial.voice["s1"].audio.stem.startswith("bbfb34db5cd7ebf9-")
    if mode == "targets":
        assert initial.voice["s1"].audio.stem == "studio-sc-ac3c751821c9e0e4"
    first = studio.prepare(mode, **READINGS)
    for payload in [studio.checks[-1], studio.synth[-1]]:
        assert payload["terms"] == READINGS["terms"] and payload["packs"] == READINGS["packs"]
    assert first.voice["s1"].audio != initial.voice["s1"].audio
    assert all(action.cached for action in plan.plan_project(first.project, build.WORK_ROOT).actions)
    assert first.voice["s1"].words[-1].text == "V-ACT."
    studio.checks.clear()
    studio.synth.clear()
    studio.issues = [ERROR]
    assert all(r.cached for r in studio.prepare(mode, **READINGS).voice.values())
    assert not studio.checks and not studio.synth
    studio.issues = []
    second = studio.prepare(mode, terms=READINGS["terms"])
    third = studio.prepare(mode, terms={"V-ACT": "vi ây xi ti"})
    (tmp_path / "state").mkdir()
    lex = tmp_path / "state/lexicon.json"
    lex.write_text("{}")
    fourth = studio.prepare(mode, terms=READINGS["terms"])
    lex.write_text('{"version": 1}')
    fifth = studio.prepare(mode, terms=READINGS["terms"])
    assert len({p.voice["s1"].audio for p in (first, second, third, fourth, fifth)}) == 5


@pytest.mark.parametrize("mode", ["continuous", "separate", "targets"])
def test_check_before_any_synthesis(studio, mode):
    studio.issues = [ERROR]
    with pytest.raises(tts.TTSError) as err:
        studio.prepare(mode, fallback="edge")
    assert all(x in str(err.value) for x in ("LONE_ENGLISH", "s2", "WILL", ERROR["suggestion"]))
    assert not studio.synth
    assert [s["id"] for s in studio.checks[0]["scenes"]] == ["s1", "s2"]
    studio.prepare(mode, check="warn")
    assert studio.synth and any("LONE_ENGLISH" in line for line in studio.logs)
    studio.checks.clear()
    studio.prepare(mode, check="off", **READINGS)
    assert not studio.checks


def test_warning_and_partial_cache(studio):
    studio.issues = [{**ERROR, "severity": "warning"}]
    prep = studio.prepare("separate")
    assert any("LONE_ENGLISH" in msg for msg in studio.logs)
    prep.voice["s1"].audio.unlink()
    studio.prepare("separate")
    assert studio.checks[-1]["scenes"] == [{"id": "s1", "text": "Đọc V-ACT."}]


@pytest.mark.parametrize("server", ["down", "older"])
def test_offline_check_cli(studio, tmp_path, monkeypatch, server):
    exe = tmp_path / ".venv/Scripts/python.exe"
    exe.parent.mkdir(parents=True)
    exe.touch()
    if server == "down":
        monkeypatch.setattr(tts, "_studio_server_up", lambda url: False)
    else:
        def missing(req, timeout):
            raise urllib.error.HTTPError(req.full_url, 404, "Not Found", {}, io.BytesIO(b"{}"))
        monkeypatch.setattr(tts.urllib.request, "urlopen", missing)

    def run(cmd, **kwargs):
        assert cmd[3:5] == ["lint-script", "demo"]
        doc = json.loads(Path(cmd[5]).read_text("utf-8"))
        assert doc["voice"]["terms"] == READINGS["terms"] and doc["voice"]["packs"] == READINGS["packs"]
        return SimpleNamespace(returncode=2, stdout=json.dumps(dict(ok=False, issues=[ERROR])), stderr="")

    monkeypatch.setattr(tts.subprocess, "run", run)
    with pytest.raises(tts.TTSError, match="LONE_ENGLISH"):
        studio.prepare(**READINGS)


@pytest.mark.parametrize("provider", tts.STUDIO_PROVIDERS)
def test_explicit_fallback(studio, monkeypatch, provider):
    calls = []

    def fail(*a, provider, **kw):
        calls.append(provider)
        raise tts.TTSError("Lỗi gốc" if provider != "edge" else "Đã sang Edge")

    monkeypatch.setattr(tts, "synthesize_script", fail)
    with pytest.raises(tts.TTSError, match="Lỗi gốc"):
        studio.prepare(provider=provider)
    with pytest.raises(tts.TTSError, match="Đã sang Edge"):
        studio.prepare(provider=provider, fallback="edge")
    assert calls == [provider, provider, "edge"]
    assert any("Lỗi gốc" in msg and "Edge" in msg for msg in studio.logs)
    studio.checks.clear()
    with pytest.raises(tts.TTSError, match="Đã sang Edge"):
        studio.prepare(provider="auto")
    assert not studio.checks


@pytest.mark.parametrize("opts", [dict(terms={"X": ""}), dict(packs=["../bad"]),
                                   dict(check="yes"), dict(fallback="other")])
def test_invalid_voice_config(studio, opts):
    with pytest.raises(spec.SpecError, match="voice"):
        studio.prepare(**opts)
    assert not studio.checks and not studio.synth


def test_scene_voices_share_synthesis_engine(studio, monkeypatch):
    from voicecard.card import Tuning, VoiceCard, save_card

    save_card(tts._studio_root() / "voices", VoiceCard("guest", tuning=Tuning(engine="vieneu")))
    assert tts._studio_target("guest", "studio", None)[0] == "vieneu"
    studio.prepare("speakers", **READINGS)
    assert [req["voice"] for req in studio.checks] == ["demo", "guest"]
    assert all(req["engine"] == studio.synth[0]["engine"] for req in studio.checks)


def test_hooks_checked_before_base(studio, tmp_path):
    pj = tmp_path / "project.json"
    pj.write_text(json.dumps(dict(
        title="Demo", voice=dict(provider="studio", name="demo", **READINGS),
        scenes=[dict(id="a", kind="hook", narration="Bản gốc.")],
        hook_variants=[dict(id="B", narration="Dùng WILL.")],
    )))
    studio.issues = [{**ERROR, "scene_id": "hook_b"}]
    with pytest.raises(tts.TTSError, match="hook_b"):
        hooks.build_hook_variants(pj)
    assert studio.checks[0]["scenes"] == [dict(id="hook_b", text="Dùng WILL.")]
    assert studio.checks[0]["terms"] == READINGS["terms"]
    assert not studio.synth


@pytest.mark.parametrize("mode, command", [("continuous", "speak"), ("targets", "project")])
def test_cli_payload_and_cached_review(studio, tmp_path, monkeypatch, mode, command):
    exe = tmp_path / ".venv/Scripts/python.exe"
    exe.parent.mkdir(parents=True)
    exe.touch()
    monkeypatch.setattr(tts, "_studio_server_up", lambda url: False)
    calls = []

    def run(cmd, **kwargs):
        calls.append(cmd[3])
        if cmd[3] == "lint-script":
            return SimpleNamespace(returncode=0, stdout='{"ok":true,"issues":[]}')
        out = Path(cmd[cmd.index("--out-dir") + 1])
        wav = out / "voice_48k.wav"
        wav.write_bytes(b"RIFF")
        manifest = dict(qa_summary=dict(needs_review_chunks=[0]))
        if cmd[3] == "speak":
            assert json.loads(Path(cmd[cmd.index("--terms") + 1]).read_text("utf-8")) == READINGS["terms"]
            assert cmd[cmd.index("--pack") + 1] == "english-grammar"
            assert cmd[cmd.index("--project") + 1] == "demo"
            text = Path(cmd[cmd.index("--script-file") + 1]).read_text("utf-8")
            manifest["words"] = [dict(text=w, t0=i, t1=i+.5) for i, w in enumerate(text.split())]
        else:
            doc = json.loads(Path(cmd[4]).read_text("utf-8"))
            assert doc["voice"] == READINGS
            manifest["scenes"] = {s["id"]: dict(audio=str(wav), duration=2) for s in doc["scenes"]}
        (out / "review.html").write_text("ok")
        (out / "manifest.json").write_text(json.dumps(manifest))
        return SimpleNamespace(returncode=0)

    monkeypatch.setattr(tts.subprocess, "run", run)
    studio.prepare(mode, **READINGS)
    studio.logs.clear()
    studio.prepare(mode, **READINGS)
    assert calls == ["lint-script", command]
    review = next(line.split("xem ")[-1] for line in studio.logs if "review.html" in line)
    assert Path(review).is_file()
