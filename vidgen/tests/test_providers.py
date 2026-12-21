"""Unit tests for Higgsfield AI, fal.ai Queue, Cinema Studio v4 / Katana prompt compiler, and assets.video_prompt."""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from vidgen import assets, providers
from vidgen.spec import parse_project


def test_compile_cinema_prompt_layers_katana_soul_optics_and_i2v_guardrail():
    out = providers.compile_cinema_prompt(
        "Sneaker splashes on neon asphalt",
        camera="dolly_in",
        optics="35mm_anamorphic",
        aperture="f/1.4",
        style_preset="soul_cinema",
        katana_preset="World morphing",
        soul_id="@runner_hero",
        kind="video",
        has_keyframe=True,
    )
    assert "@World morphing applied to scene" in out
    assert "@runner_hero — Sneaker splashes" in out
    assert "dolly-in" in out
    assert "Anamorphic" in out and "f/1.4 aperture" in out
    assert "Soul Cinema" in out
    assert "composition stays anchored" in out


def test_higgsfield_auth_header_variants(monkeypatch):
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
    for k in ("HF_KEY", "HF_CREDENTIALS", "HF_API_KEY", "HF_API_KEY_ID", "HF_API_SECRET", "HIGGSFIELD_API_KEY"):
        monkeypatch.delenv(k, raising=False)
    assert providers.higgsfield_auth_header() is None

    monkeypatch.setenv("HF_KEY", "myid:mysecret")
    assert providers.higgsfield_auth_header() == "Key myid:mysecret"
    monkeypatch.delenv("HF_KEY")

    monkeypatch.setenv("HF_API_KEY", "kid")
    monkeypatch.setenv("HF_API_SECRET", "ksec")
    assert providers.higgsfield_auth_header() == "Key kid:ksec"


def test_higgsfield_async_submit_poll_and_cache(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
    monkeypatch.setenv("HF_KEY", "demo:secret")
    calls: list[tuple[str, str]] = []

    def fake_http(method: str, url: str, headers: dict, body: bytes | None, timeout: int):
        calls.append((method, url))
        if method == "POST":
            assert headers["Authorization"] == "Key demo:secret"
            assert "Idempotency-Key" in headers
            payload = json.loads(body.decode("utf-8"))
            assert payload["aspect_ratio"] == "9:16"
            assert payload["duration"] == 5
            return 200, json.dumps({"request_id": "req_123", "status": "queued"}).encode(), "application/json"
        if url.endswith("/requests/req_123/status"):
            if len([c for c in calls if c[1].endswith("/status")]) == 1:
                return 200, json.dumps({"status": "in_progress"}).encode(), "application/json"
            return 200, json.dumps({"status": "completed", "video": {"url": "https://cdn.higgsfield.test/out.mp4"}}).encode(), "application/json"
        if url == "https://cdn.higgsfield.test/out.mp4":
            return 200, b"FAKE_MP4_BYTES", "video/mp4"
        raise AssertionError(f"unexpected {method} {url}")

    out1 = providers.higgsfield_generate(
        "Cinematic rain", tmp_path, kind="video", model="dop", aspect="9:16",
        duration=5, http_fn=fake_http, poll_interval=0, log=lambda *_: None,
    )
    assert out1.exists() and out1.suffix == ".mp4"
    assert out1.read_bytes() == b"FAKE_MP4_BYTES"
    first_call_count = len(calls)
    assert first_call_count == 4  # 1 POST + 2 status polls + 1 media download

    # Second call with identical inputs hits deterministic local cache with zero HTTP calls
    out2 = providers.higgsfield_generate(
        "Cinematic rain", tmp_path, kind="video", model="dop", aspect="9:16",
        duration=5, http_fn=fake_http, poll_interval=0, log=lambda *_: None,
    )
    assert out2 == out1
    assert len(calls) == first_call_count


def test_fal_queue_image_to_video_switches_endpoint_and_embeds_keyframe(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
    monkeypatch.setenv("FAL_KEY", "fal_secret")
    kf = tmp_path / "poster.png"
    kf.write_bytes(b"\x89PNG\r\n\x1a\nPosterBytes")
    seen_urls: list[str] = []
    seen_body: dict = {}

    def fake_http(method: str, url: str, headers: dict, body: bytes | None, timeout: int):
        seen_urls.append(url)
        if method == "POST":
            seen_body.update(json.loads(body.decode("utf-8")))
            return 200, json.dumps({
                "request_id": "fal_99",
                "status_url": "https://queue.fal.run/fal-ai/kling-video/requests/fal_99/status",
                "response_url": "https://queue.fal.run/fal-ai/kling-video/requests/fal_99",
            }).encode(), "application/json"
        if url.endswith("/status"):
            return 200, json.dumps({"status": "COMPLETED"}).encode(), "application/json"
        if url.endswith("/fal_99"):
            return 200, json.dumps({"video": {"url": "https://fal.media/clip.mp4"}}).encode(), "application/json"
        return 200, b"FAL_VIDEO_DATA", "video/mp4"

    out = providers.fal_generate(
        "Subtle living motion", tmp_path / "out", kind="video", model="kling",
        keyframe=kf, http_fn=fake_http, poll_interval=0, log=lambda *_: None,
    )
    assert "image-to-video" in seen_urls[0]
    assert seen_body["image_url"].startswith("data:image/png;base64,")
    assert out.read_bytes() == b"FAL_VIDEO_DATA"


def test_video_prompt_without_keys_warns_and_falls_back_cleanly(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("VIDGEN_NO_REGISTRY", "1")
    for k in ("HF_KEY", "HF_CREDENTIALS", "HF_API_KEY", "HF_API_SECRET", "HIGGSFIELD_API_KEY", "FAL_KEY"):
        monkeypatch.delenv(k, raising=False)
    proj = parse_project({
        "title": "Test AI video fallback",
        "scenes": [{
            "id": "s1", "kind": "hook", "narration": "Thử cảnh video AI không có key.",
            "image": {"video_prompt": "Slow dolly shot of coffee cup", "camera": "dolly_in"},
        }],
    }, tmp_path)
    logs: list[str] = []
    media, _ = assets.resolve_media(proj, tmp_path / "work", log=logs.append)
    assert media["s1"] is None
    assert any("video_prompt" in m for m in logs)
