"""TTS failures are injected locally; these tests never call a speech API."""
import base64
import io
import json
import urllib.error

import pytest

from vidgen import tts


def http_error(code, detail="temporary failure", headers=None):
    return urllib.error.HTTPError("https://example.invalid/tts", code, "failed", headers or {},
                                  io.BytesIO(detail.encode()))


def install_responses(monkeypatch, responses):
    calls, sleeps = [], []

    def urlopen(request, **kwargs):
        calls.append(request)
        response = responses[len(calls) - 1]
        if isinstance(response, Exception):
            raise response
        return io.BytesIO(response)

    monkeypatch.setattr(tts.urllib.request, "urlopen", urlopen)
    monkeypatch.setattr(tts.time, "sleep", sleeps.append)
    return calls, sleeps


@pytest.mark.parametrize("failure", [http_error(503), TimeoutError("read timed out"),
                                     urllib.error.URLError("connection reset")])
def test_transient_failure_keeps_provider_and_recovers(monkeypatch, failure):
    calls, sleeps = install_responses(monkeypatch, [failure, b"audio"])
    assert tts._post_json("https://example.invalid/tts", {}, {"text": "test"}) == b"audio"
    assert len(calls) == 2 and sleeps == [1.0]


def test_retries_are_bounded_and_transport_failure_is_tts_error(monkeypatch):
    calls, sleeps = install_responses(monkeypatch, [TimeoutError("secret transport detail")] * 4)
    with pytest.raises(tts.TTSError, match="4") as error:
        tts._post_json("https://example.invalid/tts?key=secret", {}, {})
    assert len(calls) == 4 and sleeps == [1.0, 2.0, 4.0]
    assert "secret" not in str(error.value)


@pytest.mark.parametrize("status", [400, 401, 403, 404])
def test_permanent_http_errors_are_not_retried(monkeypatch, status):
    calls, sleeps = install_responses(monkeypatch, [http_error(status)])
    with pytest.raises(tts.TTSError, match=f"HTTP {status}"):
        tts._post_json("https://example.invalid/tts", {}, {})
    assert len(calls) == 1 and not sleeps


def test_rate_limit_obeys_retry_after(monkeypatch):
    calls, sleeps = install_responses(monkeypatch, [http_error(429, headers={"Retry-After": "3"}), b"audio"])
    assert tts._post_json("https://example.invalid/tts", {}, {}) == b"audio"
    assert len(calls) == 2 and sleeps == [3.0]


@pytest.mark.parametrize("detail", [
    '{"error":{"code":429,"details":[{"violations":[{"quotaId":"GenerateRequestsPerDayPerProjectPerModel"}]}]}}',
    '{"error":{"code":"insufficient_quota"}}',
    "Quota exceeded for metric: requests, limit: 0",
])
def test_exhausted_daily_or_disabled_quota_is_not_retried(monkeypatch, detail):
    calls, sleeps = install_responses(monkeypatch, [http_error(429, detail)])
    with pytest.raises(tts.TTSError, match="HTTP 429"):
        tts._post_json("https://example.invalid/tts", {}, {})
    assert len(calls) == 1 and not sleeps


def test_long_retry_after_does_not_retry_before_server_allows(monkeypatch):
    calls, sleeps = install_responses(monkeypatch, [http_error(429, headers={"Retry-After": "3600"})])
    with pytest.raises(tts.TTSError, match="HTTP 429"):
        tts._post_json("https://example.invalid/tts", {}, {})
    assert len(calls) == 1 and not sleeps


@pytest.mark.parametrize("status", [404, 429])
def test_gemini_preserves_model_fallback_for_unavailable_model_or_quota(monkeypatch, status):
    monkeypatch.setattr(tts.env, "get", lambda key: "fake-key")
    payload = json.dumps({"candidates": [{"content": {"parts": [{"inlineData": {
        "data": base64.b64encode(b"\0\0" * 24).decode(), "mimeType": "audio/L16;rate=24000"
    }}]}}]}).encode()
    calls, sleeps = install_responses(monkeypatch, [http_error(status, "daily quota exhausted"), payload])
    data, ext, _, model = tts._gemini("test", "Aoede", None, None)
    assert ext == ".wav" and data.startswith(b"RIFF")
    assert tts.GEMINI_TTS_MODEL in calls[0].full_url
    assert tts.GEMINI_TTS_FALLBACK in calls[1].full_url
    assert model == tts.GEMINI_TTS_FALLBACK
    assert not sleeps


def test_http_error_does_not_expose_authentication_values(monkeypatch):
    install_responses(monkeypatch, [http_error(403, "Invalid API key: fake-secret")])
    with pytest.raises(tts.TTSError) as error:
        tts._post_json("https://example.invalid/tts?key=fake-secret", {"x-goog-api-key": "fake-secret"}, {})
    assert "fake-secret" not in str(error.value)


def test_google_retry_info_obeys_delay(monkeypatch):
    detail = '{"error":{"details":[{"@type":"type.googleapis.com/google.rpc.RetryInfo","retryDelay":"2.5s"}]}}'
    calls, sleeps = install_responses(monkeypatch, [http_error(429, detail), b"audio"])
    assert tts._post_json("https://example.invalid/tts", {}, {}) == b"audio"
    assert len(calls) == 2 and sleeps == [2.5]
