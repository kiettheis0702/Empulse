import pytest

BASE = "/v1/studio-chat"


def test_cookie_and_both_lifespans(client):
    assert client.app.state.jobs and client.app.state.chat_store
    assert client.get("/health").json()["status"] == "ok"
    assert client.post("/v1/studio/synthesize", json={"engine": "invalid"}).status_code == 422
    assert client.get(BASE + "/conversations").status_code == 403
    r = client.get("/studio/")
    assert r.status_code == 200
    cookie = r.headers["set-cookie"].lower()
    assert "studio_session=" in cookie and "httponly" in cookie and "samesite=strict" in cookie
    assert client.get(BASE + "/conversations").json() == []


@pytest.mark.parametrize("headers", [
    {"host": "evil.com", "origin": "http://evil.com"},
    {"host": "127.0.0.1:7999"}, {"origin": "http://evil.com"},
    {"origin": "null"}, {"origin": "http://127.0.0.1:7895"},
    {"cookie": "studio_session=guess"}, {"sec-fetch-site": "cross-site"},
    [("origin", "http://127.0.0.1:7894"), ("origin", "http://evil.com")],
])
def test_guard_before_routing_or_body(client, headers):
    client.get("/studio/")
    for method, path in [("GET", "/conversations/x/events"), ("POST", "/uploads"),
                         ("POST", "/conversations/x/messages"), ("DELETE", "/conversations/x")]:
        assert client.request(method, BASE + path, headers=headers).status_code == 403


def test_missing_origin_and_rebinding(client):
    client.headers.pop("origin")
    assert client.get("/studio/", headers={"host": "evil.com"}).status_code == 403
    client.get("/studio/")
    assert client.get(BASE + "/conversations").status_code == 200
    assert client.post(BASE + "/conversations", json={}).status_code == 403


def test_no_host_switch():
    from studio_app.__main__ import main
    with pytest.raises(SystemExit) as exc:
        main(["--host", "0.0.0.0"])
    assert exc.value.code == 2
