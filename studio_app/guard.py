"""Reject untrusted browser requests before routing, parsing or streaming a body."""
import secrets

from starlette.requests import Request
from starlette.responses import Response
from starlette.types import ASGIApp, Receive, Scope, Send

PREFIX = "/v1/studio-chat"
COOKIE = "studio_session"


class ChatGuard:
    def __init__(self, app: ASGIApp):
        self.app = app
        self.token = secrets.token_urlsafe(32)

    def trusted(self, req: Request, bootstrap: bool) -> bool:
        headers = req.headers
        port = req.scope["server"][1]
        hosts = [f"{h}:{port}" for h in ("127.0.0.1", "localhost")]
        if port == 80:
            hosts.extend(["127.0.0.1", "localhost"])
        host = headers.get("host")
        if host not in hosts or len(headers.getlist("host")) != 1:
            return False
        origins = headers.getlist("origin")
        mcp = req.scope["path"] == "/mcp"
        if origins or not mcp and req.method not in ("GET", "HEAD"):
            if origins != [f"http://{host}"]:
                return False
        if bootstrap:
            return True
        if headers.get("sec-fetch-site", "same-origin") not in ("same-origin", "none"):
            return False
        if mcp:
            return True  # Bearer authentication at the MCP endpoint.
        return secrets.compare_digest(req.cookies.get(COOKIE, "").encode(), self.token.encode())

    async def __call__(self, scope: Scope, receive: Receive, send: Send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        path = scope["path"]
        bootstrap = scope["method"] == "GET" and path in ("/studio/", "/studio/index.html")
        if not bootstrap and path != "/mcp" and not path.startswith((
                PREFIX, "/v1/videos", "/v1/work", "/v1/create", "/v1/edit", "/v1/shelf")):
            return await self.app(scope, receive, send)
        if not self.trusted(Request(scope), bootstrap):
            return await Response(status_code=403)(scope, receive, send)
        runner = getattr(scope["app"].state, "chat_runner", None)
        if runner:
            runner.url = f"http://127.0.0.1:{scope['server'][1]}"

        async def with_cookie(message):
            if message["type"] == "http.response.start":
                cookie = Response()
                cookie.set_cookie(COOKIE, self.token, httponly=True, samesite="strict", path="/v1")
                message["headers"].append((b"set-cookie", cookie.headers["set-cookie"].encode()))
                message["headers"].append((b"x-frame-options", b"DENY"))
            await send(message)

        await self.app(scope, receive, with_cookie if bootstrap else send)
