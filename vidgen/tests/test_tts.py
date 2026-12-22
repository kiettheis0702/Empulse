import base64
import json

import pytest

from vidgen import tts
from vidgen.timing import Word


def test_cache_key_stable_and_distinct():
    a = tts.cache_key("xin chào", "vi-VN-HoaiMyNeural", "+0%", "+0Hz")
    b = tts.cache_key("xin chào", "vi-VN-HoaiMyNeural", "+0%", "+0Hz")
    c = tts.cache_key("xin chào", "vi-VN-NamMinhNeural", "+0%", "+0Hz")
    assert a == b and a != c and len(a) == 16


def test_resolve_voice_alias():
    assert tts.resolve_voice("namminh") == "vi-VN-NamMinhNeural"
    assert tts.resolve_voice("vi-VN-HoaiMyNeural") == "vi-VN-HoaiMyNeural"


@pytest.mark.parametrize("name, key", [
    ("Adam bựa", "adam-bua"), (" ADAM  BUA ", "adam-bua"),
    ("Hải Đăng", "hai-dang"), ("hai-dang", "hai-dang"),
])
def test_studio_names_follow_native_profile_and_respect_overrides(tmp_path, monkeypatch, name, key):
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    from voicecard.card import VoiceCard, Tuning, save_card
    vid = "vieneu-" + key
    save_card(tmp_path / "voices", VoiceCard(vid, aliases=[key], tuning=Tuning(engine="vieneu")))
    assert tts._studio_target(name, "studio", None) == ("vieneu", vid)
    assert tts._studio_target(vid, "studio", None) == ("vieneu", vid)
    assert tts._studio_target(name, "studio", "voxcpm2") == ("voxcpm2", vid)
    assert tts._studio_target(name, "voxcpm2", None) == ("voxcpm2", vid)
    assert tts._resolved_voice_name(name, "studio") == vid
    assert tts._resolved_voice_name(name, "edge") == name
    old = tts._studio_fingerprint("Xin chào", name)
    profile = tmp_path / "voices" / vid / "profile.json"
    profile.parent.mkdir(parents=True, exist_ok=True)
    profile.write_text("{}")
    assert old != tts._studio_fingerprint("Xin chào", name)
    assert tts._studio_fingerprint("Xin chào", name) == tts._studio_fingerprint("Xin chào", vid)
    custom = tmp_path / "voices" / key / "profile.json"
    custom.parent.mkdir()
    custom.write_text("{}")
    assert tts._studio_target(name, "studio", None) == ("voxcpm2", name)


@pytest.mark.parametrize("name, vid", [
    ("Quốc Huy Pro", "vbee-quoc-huy-pro"), ("quoc-huy-pro", "vbee-quoc-huy-pro"),
    ("Thanh Long Beta", "vbee-thanh-long-beta"), ("THANH  LONG BETA", "vbee-thanh-long-beta"),
])
def test_vbee_names_use_voxcpm_and_track_prompt_bank(tmp_path, monkeypatch, name, vid):
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    from voicecard.card import VoiceCard, save_card
    save_card(tmp_path / "voices", VoiceCard(vid, aliases=[vid[5:]]))
    assert tts._studio_target(name, "studio", None) == ("voxcpm2", vid)
    assert tts._studio_target(name, "studio", "vieneu") == ("vieneu", vid)
    assert tts._resolved_voice_name(name, "studio") == vid
    before = tts._studio_fingerprint("Thử", name)
    prompts = tmp_path / "voices" / vid / "prompts"
    prompts.mkdir(parents=True)
    (prompts / "energetic_48k.wav").write_bytes(b"sample")
    assert before != tts._studio_fingerprint("Thử", name)


def test_studio_config_matches_card_for_alias_id_and_override(tmp_path, monkeypatch):
    from voicecard.card import Tuning, VoiceCard, save_card
    from voicecard.resolve import resolve_voice

    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    root = tmp_path / "voices"
    save_card(root, VoiceCard("v", aliases=["Sao Mai"], tuning=Tuning(
        engine="vieneu", pause_scale_studio=0.4, candidates=3,
    )))
    for name in ("v", "sao-mai"):
        cfg = tts._studio_config(name, "studio", None)
        assert cfg == resolve_voice(name, voices_dir=root, selection="card")
        assert (cfg.voice_id, cfg.engine, cfg.pause_scale, cfg.candidates_per_chunk) == ("v", "vieneu", 0.4, 3)
        override = tts._studio_config(name, "studio", "voxcpm2")
        assert tts._studio_config(name, "studio", "auto") == override
        assert (override.voice_id, override.engine, override.pause_scale, override.candidates_per_chunk) == (
            "v", "voxcpm2", 1.0, 2)


def test_studio_shortcuts_do_not_change_existing_ids_or_files(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    (tmp_path / "Hai Dang").write_text("audio")
    for name in ("Adam", "hf-adam-tiktok-vn", "vieneu-hai-dang", "Hai Dang", "Hải Đăng.wav"):
        assert tts._studio_target(name, "studio", None) == ("voxcpm2", name)


def test_align_keeps_punctuation():
    tokens = "Xin chào, các bạn.".split()
    bounds = [Word("Xin", 0.0, 0.2), Word("chào", 0.2, 0.5), Word("các", 0.6, 0.8), Word("bạn", 0.8, 1.1)]
    words = tts.align_words(tokens, bounds, 1.3)
    assert [w.text for w in words] == ["Xin", "chào,", "các", "bạn."]
    assert words[1].t0 == 0.2 and words[3].t1 == 1.1


def test_align_interpolates_unmatched_tokens():
    tokens = "cách biển 300 m thôi".split()
    # engine spoke "ba trăm mét" for "300 m": boundaries do not match those tokens
    bounds = [Word("cách", 0.0, 0.2), Word("biển", 0.2, 0.5), Word("ba", 0.5, 0.7),
              Word("trăm", 0.7, 0.9), Word("mét", 0.9, 1.2), Word("thôi", 1.3, 1.6)]
    words = tts.align_words(tokens, bounds, 1.8)
    assert [w.text for w in words] == tokens
    assert words[2].t0 >= 0.5 and words[3].t1 <= 1.3
    assert words[4].t0 == 1.3
    for a, b in zip(words, words[1:]):
        assert a.t1 <= b.t0 + 1e-6


def test_align_without_boundaries_falls_back():
    words = tts.align_words("một hai ba".split(), [], 3.0)
    assert len(words) == 3 and words[-1].t1 == 3.0


def test_legacy_gemini_cache_realigns_without_claiming_engine_timestamps(tmp_path, monkeypatch):
    text = "Xin chào."
    key = tts.cache_key(text, "Aoede", "+0%", "+0Hz", "gemini", "|")
    (tmp_path / f"{key}.wav").write_bytes(b"existing-provider-audio")
    metadata = {"file": f"{key}.wav", "duration": 2, "boundaries": True, "whisper": False,
                "words": [{"text": "Xin", "t0": 0, "t1": .1}, {"text": "chào.", "t0": .1, "t1": .2}],
                "envelope": [1]}
    (tmp_path / f"{key}.json").write_text(json.dumps(metadata), encoding="utf-8")
    fresh = [Word("Xin", .1, .6), Word("chào.", .7, 1.8)]
    monkeypatch.setattr(tts, "align_by_pauses", lambda *a: fresh)
    monkeypatch.setattr(tts, "_gemini", lambda *a: pytest.fail("raw cache must avoid API calls"))
    result = tts.synthesize(text, "Aoede", tmp_path, provider="gemini")
    assert result.cached and result.words == fresh and not result.boundaries
    assert result.provider == "gemini" and result.voice == "Aoede"
    assert result.model is None and result.alignment == "pause_estimate"
    unaligned = tts.synthesize(text, "Aoede", tmp_path, provider="gemini", align=False)
    assert unaligned.alignment == "proportional_estimate"
    assert unaligned.words[-1].t1 == 2


def test_new_gemini_cache_preserves_actual_fallback_model(tmp_path, monkeypatch):
    monkeypatch.setattr(tts, "_gemini", lambda *a: (b"audio", ".wav", [], tts.GEMINI_TTS_FALLBACK))
    monkeypatch.setattr(tts.ffmpeg, "probe_duration", lambda *a: 2.0)
    monkeypatch.setattr(tts, "envelope", lambda *a: [1])
    result = tts.synthesize("Xin chào.", "Aoede", tmp_path, provider="gemini", align=False)
    assert result.model == tts.GEMINI_TTS_FALLBACK
    assert result.alignment == "proportional_estimate" and not result.boundaries
    monkeypatch.setattr(tts, "_gemini", lambda *a: pytest.fail("must use cache"))
    cached = tts.synthesize("Xin chào.", "Aoede", tmp_path, provider="gemini", align=False)
    assert cached.cached and cached.model == tts.GEMINI_TTS_FALLBACK


@pytest.mark.integration
def test_edge_synthesis_vietnamese(tmp_path):
    result = tts.synthesize("Xin chào các bạn, hôm nay trời đẹp.", "hoaimy", tmp_path, rate="+5%")
    assert result.mp3.exists()
    assert 1.0 < result.duration < 6.0
    assert result.boundaries is True
    assert [w.text for w in result.words] == "Xin chào các bạn, hôm nay trời đẹp.".split()
    assert result.words[-1].t1 <= result.duration + 0.05
    again = tts.synthesize("Xin chào các bạn, hôm nay trời đẹp.", "hoaimy", tmp_path, rate="+5%")
    assert again.cached is True


def test_gemini_38_library_voice_uses_interactions_api(monkeypatch):
    """vi-vn-* / voice_* ids go to the 3.8 Interactions API: verbatim text, style as speech_metadata, WAV parsed."""
    sent = {}

    def fake_post(url, headers, body, timeout=120):
        sent.update(url=url, body=body)
        wav = base64.b64encode(b"RIFF....WAVEfmt ").decode()
        return json.dumps({"status": "completed", "model": "gemini-3.8-flash-tts",
                           "steps": [{"type": "model_output", "content": [{"type": "audio", "mime_type": "audio/wav", "data": wav}]}]}).encode()

    monkeypatch.setattr(tts.env, "get", lambda name: "k" if name == "GEMINI_API_KEY" else None)
    monkeypatch.setattr(tts, "_post_json", fake_post)
    blob, ext, words, model = tts._gemini("Cạch! Nồi cơm.", "vi-vn-tutor-1", "hào hứng", None)
    assert sent["url"].endswith("/v1beta/interactions") and model == "gemini-3.8-flash-tts"
    part = sent["body"]["input"][0]["content"][0]
    assert part["text"] == "Cạch! Nồi cơm." and part["annotations"] == [{"type": "speech_metadata", "style": "hào hứng"}]
    assert sent["body"]["generation_config"]["speech_config"] == [{"voice": "vi-vn-tutor-1"}]
    assert blob.startswith(b"RIFF") and ext == ".wav" and words == []
    assert tts._gemini_library_voice("voice_w456lqj5k2e9") and not tts._gemini_library_voice("Aoede")


# --------------------------------------------------------------------------------------------
# ViVoice Studio adapter: never start a second GPU job while the local server is still busy
# --------------------------------------------------------------------------------------------

class _Resp:
    def __init__(self, body: bytes) -> None:
        self._body = body

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def read(self) -> bytes:
        return self._body


def _url(req) -> str:
    return req if isinstance(req, str) else req.full_url


def test_studio_does_not_start_cli_job_while_server_is_busy(monkeypatch):
    import socket

    def fake_urlopen(req, timeout=None):
        if _url(req).endswith("/health"):
            return _Resp(b'{"status": "ok"}')
        raise socket.timeout("timed out")

    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setattr(tts.subprocess, "run", lambda *a, **k: pytest.fail("must not launch a second GPU job"))
    with pytest.raises(tts.TTSError, match="chưa xong"):
        tts._studio("Xin chào các bạn.", "", "+0%", None, None, provider="voxcpm2")


def test_studio_reports_server_error_instead_of_retrying_on_cli(monkeypatch):
    import io
    import urllib.error

    def fake_urlopen(req, timeout=None):
        if _url(req).endswith("/health"):
            return _Resp(b'{"status": "ok"}')
        body = io.BytesIO(json.dumps({"detail": "Không tìm thấy hồ sơ giọng 'abc'"}).encode("utf-8"))
        raise urllib.error.HTTPError(_url(req), 400, "Bad Request", {}, body)

    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setattr(tts.subprocess, "run", lambda *a, **k: pytest.fail("must not retry on CLI"))
    with pytest.raises(tts.TTSError, match="hồ sơ giọng"):
        tts._studio("Xin chào.", "abc", "+0%", None, None, provider="voxcpm2")


def test_studio_falls_back_to_cli_only_when_server_is_down(tmp_path, monkeypatch):
    import subprocess
    import urllib.error

    def fake_urlopen(req, timeout=None):
        raise urllib.error.URLError(ConnectionRefusedError(10061, "refused"))

    fake_py = tmp_path / "python.exe"
    fake_py.write_bytes(b"")
    seen = {}

    def fake_run(cmd, **kw):
        seen["cmd"] = cmd
        out_dir = tts.Path(cmd[cmd.index("--out-dir") + 1])
        (out_dir / "voice_48k.wav").write_bytes(b"RIFF")
        (out_dir / "manifest.json").write_text(
            json.dumps({"words": [{"text": "Xin", "t0": 0.0, "t1": 0.3}]}), encoding="utf-8"
        )
        return subprocess.CompletedProcess(cmd, 0, "", "")

    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setenv("VOICE_STUDIO_PYTHON", str(fake_py))
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    monkeypatch.setattr(tts.subprocess, "run", fake_run)
    blob, ext, words, model = tts._studio("Xin chào.", "", "+0%", None, None, provider="vieneu")
    assert blob == b"RIFF" and ext == ".wav" and model == "voice_studio:vieneu"
    # Default VieNeu voice must not be a CC BY-NC preset in a commercial pipeline.
    assert seen["cmd"][seen["cmd"].index("--voice") + 1] == "empire-nam"
    # CLI fallback must clean up its temporary vidgen_tts_<hash> folder after reading WAV
    assert not list((tmp_path / "temp").glob("vidgen_tts_*"))


def test_studio_surfaces_voice_license_warning(tmp_path, monkeypatch, capsys):
    wav = tmp_path / "v.wav"
    wav.write_bytes(b"RIFF")

    def fake_urlopen(req, timeout=None):
        if _url(req).endswith("/health"):
            return _Resp(b'{"status": "ok"}')
        return _Resp(json.dumps({"wav_path": str(wav), "words": [], "license_warning": "Giọng demo Vbee"}).encode("utf-8"))

    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    tts._studio("Xin chào.", "vbee-manh-dung-2-0", "+0%", None, None, provider="voxcpm2")
    assert "Vbee" in capsys.readouterr().err


def test_vidgen_prepare_respects_per_scene_target_duration_with_studio_server(tmp_path, monkeypatch):
    from vidgen import audio as vg_audio, build as vg_build, ffmpeg
    monkeypatch.setattr(tts, "_edge", lambda *a, **kw: pytest.fail("Unexpected Edge fallback"))
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))

    if not ffmpeg.have_ffmpeg():
        pytest.skip("ffmpeg not installed")

    requests = []
    w1 = tmp_path / "s1.wav"
    w2 = tmp_path / "s2.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=220:duration=3.2", "-ar", "48000", "-ac", "1", str(w1)])
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=330:duration=4.5", "-ar", "48000", "-ac", "1", str(w2)])

    def fake_urlopen(req, timeout=None):
        if _url(req).endswith("/health"):
            return _Resp(b'{"status": "ok"}')
        if _url(req).endswith("/v1/text/check"):
            return _Resp(b'{"ok":true,"issues":[]}')
        body = json.loads(req.data.decode("utf-8"))
        requests.append(body)
        assert body["scene_target_durations"] == {"s1": 3.2, "s2": 4.5}
        return _Resp(
            json.dumps({
                "scenes": {
                    "s1": {"audio": str(w1), "duration": 3.2, "words": [{"text": "Cảnh", "t0": 0.1, "t1": 0.5}, {"text": "một.", "t0": 0.6, "t1": 1.1}]},
                    "s2": {"audio": str(w2), "duration": 4.5, "words": [{"text": "Cảnh", "t0": 0.1, "t1": 0.5}, {"text": "hai.", "t0": 0.6, "t1": 1.1}]},
                }
            }).encode("utf-8")
        )

    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setattr(vg_build, "WORK_ROOT", tmp_path / "work")

    proj_dir = tmp_path / "proj"
    proj_dir.mkdir()
    pj = proj_dir / "project.json"
    pj.write_text(
        json.dumps({
            "title": "Scene Target Fit",
            "template": "bespoke",
            "fps": 30,
            "voice": {"provider": "studio", "name": "empire-nam", "engine": "vieneu"},
            "music": {"file": "none"},
            "sfx": False,
            "scenes": [
                {"id": "s1", "kind": "hook", "narration": "Cảnh một.", "voice": "empire-nam", "target_duration": 3.2},
                {"id": "s2", "kind": "outro", "narration": "Cảnh hai.", "voice": "ngoc-huyen-2-0", "target_duration": 4.5},
            ],
        }),
        encoding="utf-8",
    )
    prep = vg_build.prepare(pj, log=lambda *a: None)
    assert requests[0]["engine"] == "vieneu"
    assert prep.timeline[0].duration == pytest.approx(3.2, abs=0.04)
    assert prep.timeline[1].duration == pytest.approx(4.5, abs=0.04)
    assert vg_audio.should_master_voice(prep.project.voice, prep.voice) is False


def test_p0_studio_markup_stripped_from_captions_and_cache_preserves_engine_words(tmp_path, monkeypatch):
    import math
    import struct
    import wave

    src = tmp_path / "src.wav"
    sr = 24000
    with wave.open(str(src), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(
            b"".join(
                struct.pack("<h", int(8000 * math.sin(2 * math.pi * 200 * i / sr)) if (i // (sr // 2)) % 2 == 0 else 0)
                for i in range(4 * sr)
            )
        )

    studio_root = tmp_path / "vs_root"
    (studio_root / "voices" / "empire-nam").mkdir(parents=True)
    lex_file = studio_root / "custom_lexicon.json"
    lex_file.write_text("{}", encoding="utf-8")
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(studio_root))

    text = "[Nam:empire-nam]: [hào hứng] Vì sao âm thanh truyền nhanh? [nghỉ 1.0s] Cùng <en>Empire</en> xem nhé!"
    studio_words = [
        Word("Vì", 0.10, 0.30), Word("sao", 0.30, 0.50), Word("âm", 0.55, 0.75), Word("thanh", 0.75, 0.95),
        Word("truyền", 1.00, 1.25), Word("nhanh?", 1.25, 1.60), Word("Cùng", 2.70, 2.90),
        Word("Empire", 2.90, 3.15), Word("xem", 3.15, 3.30), Word("nhé!", 3.30, 3.55),
    ]
    calls = []

    def fake_studio(txt_in, *a, **k):
        calls.append(txt_in)
        return src.read_bytes(), ".wav", studio_words, "voice_studio:voxcpm2"

    monkeypatch.setattr(tts, "_studio", fake_studio)
    monkeypatch.setattr(tts.ffmpeg, "probe_duration", lambda _p: 4.0)

    cache_dir = tmp_path / "cache"
    r1 = tts.synthesize(text, "empire-nam", cache_dir, provider="studio")
    # 1.1: Raw text with tags went to _studio, but subtitle words have zero '[', ']', or '<en>'
    assert "[hào hứng]" in calls[0] and "[nghỉ 1.0s]" in calls[0]
    assert all("[" not in w.text and "]" not in w.text and "<" not in w.text for w in r1.words)
    assert [w.text for w in r1.words] == [w.text for w in studio_words]

    # 1.2: Cache hit keeps exact engine word boundaries (never degrades to pause_estimate)
    r2 = tts.synthesize(text, "empire-nam", cache_dir, provider="studio")
    assert r2.cached is True
    assert r2.alignment == "engine"
    assert r2.words == r1.words
    assert len(calls) == 1

    # 1.3: Updating custom_lexicon.json invalidates cache and triggers fresh _studio synthesis
    import os
    st = lex_file.stat()
    lex_file.write_text('{"Bernoulli": "Béc nu li"}', encoding="utf-8")
    os.utime(lex_file, ns=(st.st_atime_ns, st.st_mtime_ns + 1_000_000))
    r3 = tts.synthesize(text, "empire-nam", cache_dir, provider="studio")
    assert r3.cached is False
    assert len(calls) == 2


def test_p0_synthesize_script_with_tags_and_non_studio_strips_tags(tmp_path, monkeypatch):
    from vidgen import build as vg_build, compose, ffmpeg
    from vidgen.spec import parse_project

    if not ffmpeg.have_ffmpeg():
        pytest.skip("ffmpeg not installed")

    wav_path = tmp_path / "full.wav"
    ffmpeg.run(["-f", "lavfi", "-i", "sine=frequency=220:duration=4.0", "-ar", "24000", "-ac", "1", str(wav_path)])
    wav_bytes = wav_path.read_bytes()
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path / "vs"))

    # 1.1: synthesize_script with director & pause tags (including trailing pause tag without '.')
    studio_words = [
        Word("Vì", 0.1, 0.3), Word("sao", 0.3, 0.5), Word("nhỉ?", 0.5, 0.9),
        Word("Cùng", 2.0, 2.3), Word("xem", 2.3, 2.6), Word("nhé.", 2.6, 3.0),
    ]
    monkeypatch.setattr(tts, "_studio", lambda *a, **k: (wav_bytes, ".wav", studio_words, "voice_studio:voxcpm2"))
    res = tts.synthesize_script(
        [("s1", "[hào hứng] Vì sao nhỉ? [nghỉ 1.0s]"), ("s2", "[thầm thì] Cùng xem nhé [nghỉ 0.5s]")],
        "empire-nam",
        tmp_path / "sc_cache",
        provider="studio",
        pause=None,
    )
    assert [w.text for w in res["s1"].words] == ["Vì", "sao", "nhỉ?"]
    assert [w.text for w in res["s2"].words] == ["Cùng", "xem", "nhé."]

    # 1.5: Non-studio providers strip tags before sending text and emit warning once
    tts._WARNED_NON_STUDIO_MARKUP.clear()
    edge_received = []
    warnings_logged = []

    def fake_edge(txt_in, *a, **k):
        edge_received.append(txt_in)
        return wav_bytes, ".wav", [Word("Vì", 0.1, 0.4), Word("sao?", 0.4, 0.8)]

    monkeypatch.setattr(tts, "_edge", fake_edge)
    tts.synthesize("[hào hứng] Vì sao?", "hoaimy", tmp_path / "edge_c1", provider="edge", log=warnings_logged.append)
    tts.synthesize("[thầm thì] Vì sao?", "hoaimy", tmp_path / "edge_c2", provider="edge", log=warnings_logged.append)
    assert edge_received == ["Vì sao?", "Vì sao?"]
    assert all("[" not in t for t in edge_received)
    assert len(warnings_logged) == 1 and "studio" in warnings_logged[0]

    # 1.4: build.prepare passes tempo == 1.0 (or explicit rate) and pause=None for studio, and compose strips tags
    seen_payloads = []
    seen_pauses = []
    orig_synth_script = tts.synthesize_script

    def spy_synth_script(items, vname, out_dir, **kw):
        seen_pauses.append(kw.get("pause"))
        return orig_synth_script(items, vname, out_dir, **kw)

    def fake_urlopen(req, timeout=None):
        if _url(req).endswith("/health"):
            return _Resp(b'{"status": "ok"}')
        if _url(req).endswith("/v1/status"):
            return _Resp(b'{"busy": false}')
        if _url(req).endswith("/v1/text/check"):
            return _Resp(b'{"ok":true,"issues":[]}')
        seen_payloads.append(json.loads(req.data.decode("utf-8")))
        return _Resp(
            json.dumps({
                "wav_path": str(wav_path),
                "words": [
                    {"text": "Mở", "t0": 0.1, "t1": 0.4}, {"text": "đầu.", "t0": 0.4, "t1": 0.9},
                    {"text": "Kết", "t0": 2.0, "t1": 2.4}, {"text": "thúc.", "t0": 2.4, "t1": 2.9},
                ],
            }).encode("utf-8")
        )

    monkeypatch.undo()
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path / "vs2"))
    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setattr(tts, "synthesize_script", spy_synth_script)
    monkeypatch.setattr(vg_build, "WORK_ROOT", tmp_path / "work")

    pj = tmp_path / "p_default.json"
    pj.write_text(json.dumps({
        "title": "Studio Defaults",
        "template": "bespoke",
        "voice": {"provider": "studio"},
        "music": {"file": "none"},
        "sfx": False,
        "scenes": [
            {"id": "s1", "kind": "hook", "narration": "[hào hứng] Mở đầu."},
            {"id": "s2", "kind": "outro", "narration": "[nghỉ 1.0s] Kết thúc."},
        ],
    }), encoding="utf-8")
    prep = vg_build.prepare(pj, log=lambda *a: None)
    assert seen_pauses == [None]
    assert seen_payloads[-1]["tempo"] == 1.0
    s1_html = prep.scene_htmls["s1"].read_text(encoding="utf-8")
    assert "[hào hứng]" not in s1_html and "[nghỉ 1.0s]" not in s1_html

    pj_rate = tmp_path / "p_rate.json"
    pj_rate.write_text(json.dumps({
        "title": "Studio Explicit Rate",
        "template": "bespoke",
        "voice": {"provider": "studio", "rate": "+10%"},
        "music": {"file": "none"},
        "sfx": False,
        "scenes": [{"id": "s1", "kind": "hook", "narration": "Mở đầu."}],
    }), encoding="utf-8")
    vg_build.prepare(pj_rate, log=lambda *a: None)
    assert seen_payloads[-1]["tempo"] == 1.10


# --------------------------------------------------------------------------------------------
# Continuous studio mode: a scene without a speaker prefix must return to the project voice
# (voice_studio's chunker carries the last speaker across paragraphs inside one dialogue script).
# --------------------------------------------------------------------------------------------

_DIALOGUE_SCENES = [
    ("s1", "Mở đầu bằng giọng chính nhé."),
    ("s2", "[Minh:empire-nam]: Câu của Minh đây.\n[Lan:ngoc-huyen-beta]: Còn đây là câu của Lan nhé!"),
    ("s3", "Đăng ký kênh để học tốt hơn mỗi ngày nhé."),
]


def test_studio_join_resets_speaker_to_project_voice_after_dialogue():
    full, _ = tts.join_script_texts(_DIALOGUE_SCENES, provider="studio", default_voice="empire-nam")
    paras = full.split("\n\n")
    assert paras[1].startswith("[Minh:empire-nam]:")
    assert paras[2].startswith("[voice:empire-nam]:")
    assert tts.strip_voice_markup(paras[2]) == "Đăng ký kênh để học tốt hơn mỗi ngày nhé."


def test_studio_join_leaves_scripts_without_dialogue_untouched():
    items = [("s1", "Câu một."), ("s2", "[hào hứng] Câu hai!")]
    full, _ = tts.join_script_texts(items, provider="studio", default_voice="empire-nam")
    assert "[voice:" not in full
    full_edge, _ = tts.join_script_texts(_DIALOGUE_SCENES, provider="edge", default_voice="empire-nam")
    assert "[voice:" not in full_edge


def test_synthesize_script_sends_speaker_reset_to_studio(tmp_path, monkeypatch):
    seen = {}

    def fake_synthesize(text, voice, out_dir, *a, **k):
        seen["text"], seen["voice"] = text, voice
        raise RuntimeError("captured")

    monkeypatch.setattr(tts, "synthesize", fake_synthesize)
    with pytest.raises(RuntimeError, match="captured"):
        tts.synthesize_script(_DIALOGUE_SCENES, "empire-nam", tmp_path, provider="studio")
    assert seen["text"].split("\n\n")[2].startswith("[voice:empire-nam]:")


# --------------------------------------------------------------------------------------------
# The studio QA report (manifest.json + review.html + takes) must survive the temp-dir cleanup
# so every vidgen build can be reviewed and handed over with review.html (AGENTS.md).
# --------------------------------------------------------------------------------------------

def test_studio_cli_run_keeps_qa_report_and_flags_needs_review(tmp_path, monkeypatch):
    import subprocess
    import urllib.error

    studio_root = tmp_path / "studio"
    fake_py = studio_root / ".venv" / "Scripts" / "python.exe"
    fake_py.parent.mkdir(parents=True)
    fake_py.write_bytes(b"")
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(studio_root))
    monkeypatch.setenv("VOICE_STUDIO_PYTHON", str(fake_py))

    def fake_urlopen(req, timeout=None):
        raise urllib.error.URLError(ConnectionRefusedError(10061, "refused"))

    def fake_run(cmd, **kw):
        out_dir = tts.Path(cmd[cmd.index("--out-dir") + 1])
        (out_dir / "voice_48k.wav").write_bytes(b"RIFF")
        (out_dir / "voice_48k.mp3").write_bytes(b"ID3")
        (out_dir / "review.html").write_text("<html>review</html>", encoding="utf-8")
        (out_dir / "takes").mkdir()
        (out_dir / "takes" / "chunk_000_best_seed42.wav").write_bytes(b"RIFF")
        (out_dir / "manifest.json").write_text(json.dumps({
            "voice_profile": {"license_warning": None},
            "qa_summary": {"needs_review_chunks": [1], "min_timbre_similarity": 0.52, "modes": {"continuation": 2}},
            "words": [{"text": "Xin", "t0": 0.0, "t1": 0.3}, {"text": "chào.", "t0": 0.3, "t1": 0.6}],
        }), encoding="utf-8")
        return subprocess.CompletedProcess(cmd, 0, "", "")

    monkeypatch.setattr(tts.urllib.request, "urlopen", fake_urlopen)
    monkeypatch.setattr(tts.subprocess, "run", fake_run)
    monkeypatch.setattr(tts.ffmpeg, "probe_duration", lambda p: 0.6)
    monkeypatch.setattr(tts, "envelope", lambda *a: [1])
    logs: list[str] = []

    cache = tmp_path / "cache"
    res = tts.synthesize("Xin chào.", "empire-nam", cache, provider="studio", log=logs.append)

    reports = list(cache.glob("*.studio"))
    assert len(reports) == 1
    rep = reports[0]
    assert (rep / "review.html").is_file() and (rep / "manifest.json").is_file()
    assert (rep / "takes" / "chunk_000_best_seed42.wav").is_file()
    assert not list((studio_root / "temp").glob("vidgen_tts_*"))   # temp job dir still cleaned up
    meta = json.loads((cache / f"{rep.name[:-len('.studio')]}.json").read_text(encoding="utf-8"))
    assert meta["studio_report"]["needs_review"] == [2]               # 1-based for humans
    assert meta["studio_report"]["review_html"].endswith("review.html")
    assert any("cần nghe lại" in m for m in logs)
    from voicecard.card import VoiceCard, save_card
    card = VoiceCard("empire-nam")
    card.rights.internal_only = True
    save_card(studio_root / "voices", card)
    logs.clear()
    assert tts.synthesize("Xin chào.", "empire-nam", cache, provider="studio", log=logs.append).cached
    assert any("nội bộ" in m for m in logs)

    logs.clear()
    again = tts.synthesize("Xin chào.", "empire-nam", cache, provider="studio", log=logs.append)
    assert again.cached and any("cần nghe lại" in m for m in logs)    # still surfaced on cached builds


def test_tuning_change_busts_vidgen_fingerprint(tmp_path, monkeypatch):
    from voicecard.card import VoiceCard, save_card
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    c = VoiceCard("v")
    path = save_card(tmp_path / "voices", c)
    before = tts._studio_fingerprint("x", "v")
    c.tuning.steps = 28
    save_card(tmp_path / "voices", c)
    after = tts._studio_fingerprint("x", "v")
    assert before != after
    c.bench["a"] = 10
    save_card(tmp_path / "voices", c)
    assert tts._studio_fingerprint("x", "v") == after
    path.with_name("lexicon.json").write_text("{}")
    assert tts._studio_fingerprint("x", "v") != after


def test_project_lexicon_bypasses_unaware_server(tmp_path, monkeypatch):
    import subprocess
    monkeypatch.chdir(tmp_path)
    (tmp_path / "override.json").write_text("{}")
    monkeypatch.setenv("VOICE_STUDIO_LEXICON", "override.json")
    monkeypatch.setenv("VOICE_STUDIO_ROOT", str(tmp_path))
    monkeypatch.setenv("VOICE_STUDIO_PYTHON", str(tmp_path / "override.json"))
    monkeypatch.setattr(tts, "_studio_server_up", lambda url: pytest.fail("Server has no project dictionary"))
    def run(cmd, **kw):
        assert kw["env"]["VOICE_STUDIO_LEXICON"] == str(tmp_path / "override.json")
        out = tts.Path(cmd[cmd.index("--out-dir")+1])
        (out / "voice_48k.wav").write_bytes(b"RIFF")
        (out / "manifest.json").write_text("{}")
        return subprocess.CompletedProcess(cmd,0,"","")
    monkeypatch.setattr(tts.subprocess, "run",run)
    assert tts._studio("Thử.", "a", "+0%", None, None)[0] == b"RIFF"
