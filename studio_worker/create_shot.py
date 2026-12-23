"""Capture a rendered public page in an isolated job, without direct browser networking."""
import asyncio
from concurrent.futures import Future
from queue import Empty, Queue
import sys
from threading import Thread
from time import monotonic
from urllib import request
from urllib.error import HTTPError
from urllib.parse import quote, urlsplit

from media_common import public_url

FAILED = "Không chụp được trang web. Hãy kiểm tra đường dẫn hoặc thử lại sau."
LIMITED = "Trang web đang hạn chế lượt truy cập. Hãy thử lại sau."
LIMIT = 16 * 1024 * 1024


class PublicRedirect(request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        public_url.check_url(newurl)
        next_req = super().redirect_request(req, fp, code, msg, headers, newurl)
        if next_req and urlsplit(req.full_url)[:2] != urlsplit(newurl)[:2]:
            next_req.remove_header("Cookie")
            next_req.remove_header("Authorization")
        return next_req


def download(url, method, headers, data, timeout):
    public_url.check_url(url)
    opener = request.build_opener(request.ProxyHandler({}), PublicRedirect())
    req = request.Request(quote(url, safe=":/?&=%#;+@!$'()*,-._~[]"), method=method, data=data, headers=headers)
    try:
        response = opener.open(req, timeout=timeout)
    except HTTPError as exc:
        response = exc
    with response:
        body = response.read(LIMIT + 1)
        if len(body) > LIMIT or 300 <= response.status < 400:
            raise ValueError(FAILED)
        # urllib consumes transfer framing. Chromium must not follow any redirects on its own.
        keep = {"content-type", "content-encoding", "content-security-policy", "content-disposition",
                "access-control-allow-origin", "access-control-allow-methods", "access-control-allow-headers",
                "access-control-allow-credentials", "cross-origin-resource-policy", "set-cookie", "vary"}
        fields = {k: v for k, v in response.headers.items() if k.lower() in keep}
        if "attachment" in response.headers.get("Content-Disposition", "").lower():
            raise ValueError(FAILED)
        return dict(status=response.status, headers=fields, body=body)


def fetch_resources(queue):
    # A stalled DNS lookup or a trickling HTTP response cannot be cancelled
    # by asyncio. Daemon workers let the isolated job exit at its deadline.
    while item := queue.get():
        future, args = item
        if not future.set_running_or_notify_cancel():
            continue
        try:
            future.set_result(download(*args))
        except Exception as exc:
            future.set_exception(exc)


async def capture(url, path):
    from playwright.async_api import async_playwright, Error, TimeoutError
    from vidgen.render import CHANNELS

    async with async_playwright() as pw:
        # Fail closed for requests outside of routing (including speculative loads).
        flags = ["--disable-background-networking", "--disable-quic", "--disable-gpu",
                 "--host-resolver-rules=MAP * ~NOTFOUND", "--proxy-server=http://blocked.invalid",
                 "--proxy-bypass-list=<-loopback>", "--force-webrtc-ip-handling-policy=disable_non_proxied_udp"]
        for channel in CHANNELS:
            try:
                browser = await pw.chromium.launch(channel=channel, args=flags, timeout=5000)
                break
            except Error:
                continue
        else:
            raise ValueError("Không mở được trình duyệt để chụp trang.")
        context = await browser.new_context(viewport={"width": 1280, "height": 720}, device_scale_factor=2,
                                            accept_downloads=False, service_workers="block", locale="vi-VN")
        await context.add_init_script("""for(const key of ['RTCPeerConnection','webkitRTCPeerConnection',
            'RTCDataChannel','WebTransport','WebSocket']) Object.defineProperty(globalThis,key,{value:undefined})""")
        await context.route_web_socket("**/*", lambda ws: ws.close())
        page = await context.new_page()
        agent = await page.evaluate("navigator.userAgent")
        queue = Queue(maxsize=256)
        # The Windows event loop uses a socketpair at startup. Guard all actual outbound connects after startup.
        sys.addaudithook(public_url.guard_connection)
        for _ in range(8):
            Thread(target=fetch_resources, args=(queue,), daemon=True).start()
        deadline = monotonic() + 27

        async def load_public(route):
            req = route.request
            try:
                left = deadline - monotonic()
                if left <= 0 or req.resource_type in ("media", "eventsource") or req.method not in (
                        "GET", "HEAD", "POST", "OPTIONS"):
                    await route.abort()
                    return
                headers = {k: v for k, v in (await req.all_headers()).items() if k not in (
                    "accept-encoding", "connection", "host", "content-length", "proxy-authorization", "user-agent")}
                headers.update({"User-Agent": agent, "Accept-Encoding": "identity"})
                seconds = min(left, 12 if req.resource_type == "document" else 4)
                future = Future()
                queue.put_nowait((future, (req.url, req.method, headers, req.post_data_buffer, seconds)))
                await route.fulfill(**await asyncio.wait_for(asyncio.wrap_future(future), seconds))
            except Exception:
                try:
                    await route.abort()
                except Error:
                    pass

        try:
            await context.route("**/*", load_public)
            response = await page.goto(url, wait_until="commit", timeout=16000)
            if response and response.status == 429:
                raise ValueError(LIMITED)
            if not response or not response.ok:
                raise ValueError(FAILED)
            # A stalled analytics script or image must not discard an otherwise usable page.
            try:
                await page.wait_for_load_state("domcontentloaded", timeout=6000)
                await page.wait_for_load_state("networkidle", timeout=3500)
            except TimeoutError:
                pass
            await page.screenshot(path=path, timeout=5000, animations="disabled")
        finally:
            deadline = 0
            while True:
                try:
                    queue.get_nowait()[0].cancel()
                except Empty:
                    break
            for _ in range(8):
                queue.put_nowait(None)
            await browser.close()


def shot(repo, report, url, path, ref, scene):
    report("Chụp trang")
    try:
        if urlsplit(url).scheme not in ("http", "https"):
            raise ValueError(FAILED)
        asyncio.run(asyncio.wait_for(capture(url, path), timeout=35))
    except Exception as exc:
        message = LIMITED if str(exc) == LIMITED else FAILED
        report(message)
        raise ValueError(message) from None
    return dict(ref=ref, scene=scene)
