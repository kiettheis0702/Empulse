"""Deterministic HTML -> MP4 rendering: Playwright drives the installed Chrome, seeks every frame, pipes JPEGs to ffmpeg."""
from __future__ import annotations

import hashlib
import math
import subprocess
import time
from pathlib import Path

from . import ffmpeg

CHANNELS = ("chrome", "msedge", None)   # None = Playwright's bundled chromium (needs `playwright install chromium`)
READY_TIMEOUT_MS = 60_000
_ENCODER: str | None = None


def pick_encoder() -> str:
    """h264_nvenc when an NVIDIA GPU encoder works (much faster), else libx264. Override with VIDGEN_ENCODER."""
    global _ENCODER
    if _ENCODER:
        return _ENCODER
    import os
    forced = os.environ.get("VIDGEN_ENCODER")
    if forced:
        _ENCODER = forced
        return forced
    _ENCODER = "libx264"
    try:
        probe = subprocess.run([ffmpeg.ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", "color=c=black:s=256x256:d=0.2",
                                "-c:v", "h264_nvenc", "-f", "null", "-"], capture_output=True, timeout=30)
        if probe.returncode == 0:
            _ENCODER = "h264_nvenc"
    except Exception:  # noqa: BLE001
        pass
    return _ENCODER


def encoder_args(preview: bool) -> list[str]:
    enc = pick_encoder()
    if enc == "h264_nvenc":
        return ["-c:v", "h264_nvenc", "-preset", "p4" if preview else "p6", "-rc", "vbr", "-cq", "28" if preview else "19", "-b:v", "0"]
    return ["-c:v", "libx264", "-preset", "veryfast" if preview else "medium", "-crf", "28" if preview else "18"]


class RenderError(RuntimeError):
    pass


def launch_browser(playwright):
    last: Exception | None = None
    for channel in CHANNELS:
        try:
            kwargs = {"headless": True, "args": ["--disable-gpu-vsync", "--font-render-hinting=none", "--hide-scrollbars"]}
            if channel:
                kwargs["channel"] = channel
            return playwright.chromium.launch(**kwargs)
        except Exception as exc:  # noqa: BLE001
            last = exc
    raise RenderError(f"no Chromium-based browser found (tried chrome, msedge, bundled). Last error: {last}")


class Renderer:
    """Keeps one browser open across scenes. Use as a context manager."""

    def __init__(self, width: int, height: int, fps: int, preview: bool = False, log=None):
        self.width, self.height, self.fps, self.preview, self.log = width, height, fps, preview, log
        self.scale = 0.5 if preview else 1.0
        self.fps_eff = min(fps, 12) if preview else fps
        self._pw = None
        self._browser = None

    def __enter__(self):
        from playwright.sync_api import sync_playwright
        self._pw = sync_playwright().start()
        self._browser = launch_browser(self._pw)
        return self

    def __exit__(self, *exc):
        if self._browser:
            self._browser.close()
        if self._pw:
            self._pw.stop()

    @property
    def out_size(self) -> tuple[int, int]:
        w, h = int(round(self.width * self.scale)), int(round(self.height * self.scale))
        return w - w % 2, h - h % 2

    def _page(self, html: Path):
        ctx = self._browser.new_context(viewport={"width": self.width, "height": self.height},
                                        device_scale_factor=self.scale, locale="vi-VN")
        page = ctx.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(html.resolve().as_uri())
        try:
            page.wait_for_function("window.__vgReady === true", timeout=READY_TIMEOUT_MS)
        except Exception as exc:  # noqa: BLE001
            raise RenderError(f"{html.name}: page never became ready ({exc}). JS errors: {errors or 'none'}") from exc
        if errors:
            raise RenderError(f"{html.name}: JS errors: {errors}")
        return ctx, page

    def cache_key(self, html: Path, duration: float) -> str:
        h = hashlib.sha1(html.read_bytes())
        h.update(f"|{self.width}x{self.height}|{self.fps_eff}|{self.scale}|{duration:.3f}".encode())
        return h.hexdigest()[:16]

    def render_scene(self, html: Path, out_mp4: Path, duration: float, force: bool = False) -> Path:
        out_mp4.parent.mkdir(parents=True, exist_ok=True)
        stamp = out_mp4.with_suffix(".hash")
        key = self.cache_key(html, duration)
        if not force and out_mp4.exists() and stamp.exists() and stamp.read_text() == key:
            if self.log:
                self.log(f"  {html.stem}: cached")
            return out_mp4
        frames = max(1, int(math.ceil(duration * self.fps_eff - 1e-6)))
        w, h = self.out_size
        ctx, page = self._page(html)
        cmd = [ffmpeg.ffmpeg_bin(), "-hide_banner", "-loglevel", "error", "-y",
               "-f", "image2pipe", "-framerate", str(self.fps_eff), "-vcodec", "mjpeg", "-i", "-",
               "-vf", f"scale={w}:{h}", *encoder_args(self.preview), "-pix_fmt", "yuv420p", "-r", str(self.fps_eff),
               "-movflags", "+faststart", str(out_mp4)]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
        started = time.time()
        try:
            for i in range(frames):
                t = i / self.fps_eff
                page.evaluate("t => window.__seek(t)", t)
                proc.stdin.write(page.screenshot(type="jpeg", quality=88))
            proc.stdin.close()
            proc.wait()
        finally:
            ctx.close()
        if proc.returncode != 0:
            raise RenderError(f"ffmpeg failed for {html.name}: {proc.stderr.read().decode('utf-8', 'replace')[-800:]}")
        stamp.write_text(key)
        if self.log:
            self.log(f"  {html.stem}: {frames} frames in {time.time() - started:.1f}s")
        return out_mp4

    def snapshot(self, html: Path, t: float, out_png: Path) -> Path:
        ctx, page = self._page(html)
        try:
            page.evaluate("t => window.__seek(t)", t)
            out_png.parent.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(out_png), type="png")
        finally:
            ctx.close()
        return out_png


def concat_videos(parts: list[Path], out_mp4: Path) -> Path:
    listing = out_mp4.with_suffix(".txt")
    listing.write_text("".join(f"file '{p.resolve().as_posix()}'\n" for p in parts), encoding="utf-8")
    ffmpeg.run(["-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", str(out_mp4)])
    return out_mp4


def mux(video: Path, audio: Path, out: Path) -> Path:
    out.parent.mkdir(parents=True, exist_ok=True)
    ffmpeg.run(["-i", str(video), "-i", str(audio), "-map", "0:v:0", "-map", "1:a:0",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", str(out)])
    return out
