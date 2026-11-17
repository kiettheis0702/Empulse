"""Scene media: local files, URLs, Pexels/Pixabay photos & videos, AI images (Pollinations/Gemini/OpenAI/Higgsfield/fal), AI videos (Higgsfield/fal), website screenshots."""
from __future__ import annotations

import base64
import hashlib
import json
import mimetypes
import shutil
import time
import urllib.parse
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

from .spec import Project
from . import env

USER_AGENT = "vidgen/0.3 (+local video renderer)"
PEXELS_PHOTO_URL = "https://api.pexels.com/v1/search"
PEXELS_VIDEO_URL = "https://api.pexels.com/videos/search"
POLLINATIONS_URL = "https://image.pollinations.ai/prompt/"
GEMINI_IMAGE_MODEL = "gemini-2.5-flash-image"
OPENAI_IMAGE_MODEL = "gpt-image-1"
VIDEO_EXT = {".mp4", ".webm", ".mov", ".m4v"}


@dataclass
class MediaAsset:
    path: Path
    credit: str | None
    source: str          # 'path' | 'url' | 'pexels' | 'pexels-video' | 'pollinations' | 'gemini' | 'openai' | 'higgsfield' | 'fal' | 'website'
    kind: str = "image"  # 'image' | 'video'
    caption: str | None = None


ImageAsset = MediaAsset  # backwards-compatible name


def _http_get(url: str, headers: dict[str, str] | None = None, timeout: int = 120,
              data: bytes | None = None) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, **(headers or {})}, data=data)
    with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310 - user supplied media URLs
        return resp.read(), resp.headers.get("Content-Type", "")


Fetcher = Callable[[str, dict[str, str] | None], tuple[bytes, str]]


def _ext_for(url: str, content_type: str) -> str:
    ext = Path(urllib.parse.urlparse(url).path).suffix.lower()
    if ext in {".jpg", ".jpeg", ".png", ".webp", ".gif"} | VIDEO_EXT:
        return ext
    guessed = mimetypes.guess_extension(content_type.split(";")[0].strip()) if content_type else None
    return guessed or ".jpg"


def _key(*parts: str) -> str:
    return hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:16]


def download(url: str, dest_dir: Path, fetch: Fetcher = _http_get, headers: dict[str, str] | None = None) -> Path:
    """Download url into dest_dir, cached by url hash. Returns the local path."""
    dest_dir.mkdir(parents=True, exist_ok=True)
    key = _key(url)
    existing = list(dest_dir.glob(f"{key}.*"))
    if existing:
        return existing[0]
    data, content_type = fetch(url, headers)
    path = dest_dir / f"{key}{_ext_for(url, content_type)}"
    path.write_bytes(data)
    return path


def pexels_search(query: str, api_key: str, orientation: str = "portrait", per_page: int = 5,
                  fetch: Fetcher = _http_get) -> list[dict]:
    params = urllib.parse.urlencode({"query": query, "orientation": orientation, "per_page": per_page})
    data, _ = fetch(f"{PEXELS_PHOTO_URL}?{params}", {"Authorization": api_key})
    return list(json.loads(data.decode("utf-8")).get("photos") or [])


def pexels_video_search(query: str, api_key: str, orientation: str = "portrait", per_page: int = 5,
                        fetch: Fetcher = _http_get) -> list[dict]:
    params = urllib.parse.urlencode({"query": query, "orientation": orientation, "per_page": per_page, "size": "medium"})
    data, _ = fetch(f"{PEXELS_VIDEO_URL}?{params}", {"Authorization": api_key})
    return list(json.loads(data.decode("utf-8")).get("videos") or [])


PIXABAY_PHOTO_URL = "https://pixabay.com/api/"
PIXABAY_VIDEO_URL = "https://pixabay.com/api/videos/"


def pixabay_search(query: str, api_key: str, orientation: str = "portrait", per_page: int = 5,
                   fetch: Fetcher = _http_get) -> list[dict]:
    """Pixabay photos (free key, 100 req/min). Returns normalised dicts: {url, photographer, width, height}."""
    orient = "vertical" if orientation == "portrait" else ("horizontal" if orientation == "landscape" else "all")
    params = urllib.parse.urlencode({"key": api_key, "q": query, "orientation": orient, "image_type": "photo",
                                     "per_page": max(3, per_page), "safesearch": "true"})
    data, _ = fetch(f"{PIXABAY_PHOTO_URL}?{params}", None)
    hits = json.loads(data.decode("utf-8")).get("hits") or []
    return [{"url": h.get("largeImageURL") or h.get("webformatURL"), "photographer": h.get("user") or "Pixabay",
             "width": h.get("imageWidth"), "height": h.get("imageHeight")} for h in hits if h.get("largeImageURL") or h.get("webformatURL")]


def pixabay_video_search(query: str, api_key: str, orientation: str = "portrait", per_page: int = 5,
                         fetch: Fetcher = _http_get, target_h: int = 1080) -> list[dict]:
    """Pixabay videos, filtered by orientation. Returns normalised dicts: {url, photographer, width, height}."""
    params = urllib.parse.urlencode({"key": api_key, "q": query, "per_page": max(3, per_page), "safesearch": "true"})
    data, _ = fetch(f"{PIXABAY_VIDEO_URL}?{params}", None)
    out = []
    for h in json.loads(data.decode("utf-8")).get("hits") or []:
        files = [v for v in (h.get("videos") or {}).values() if v.get("url") and v.get("width") and v.get("height")]
        if not files:
            continue
        best = _best_rendition(files, target_h)
        w, hh = int(best["width"]), int(best["height"])
        if orientation == "portrait" and hh <= w:
            continue
        if orientation == "landscape" and w <= hh:
            continue
        out.append({"url": best["url"], "photographer": h.get("user") or "Pixabay", "width": w, "height": hh})
    return out


def pick_video_file(video: dict, target_h: int = 1080) -> dict | None:
    """Choose the mp4 rendition closest to target height (avoids 4K downloads)."""
    files = [f for f in video.get("video_files", []) if (f.get("file_type") or "").endswith("mp4") and f.get("height")]
    if not files:
        return None
    return _best_rendition(files, target_h)


def _best_rendition(files: list[dict], target_h: int) -> dict:
    """Smallest rendition that still reaches target_h (no upscaling), else the largest available."""
    good = [f for f in files if int(f["height"]) >= target_h]
    return min(good, key=lambda f: int(f["height"])) if good else max(files, key=lambda f: int(f["height"]))


def pollinations_url(prompt: str, width: int, height: int, seed: int, model: str = "flux") -> str:
    q = urllib.parse.urlencode({"width": width, "height": height, "seed": seed, "nologo": "true", "model": model})
    return POLLINATIONS_URL + urllib.parse.quote(prompt, safe="") + "?" + q


def generate_image(prompt: str, width: int, height: int, dest_dir: Path, style: str | None = None,
                   provider: str = "auto", fetch: Fetcher = _http_get, log=print, quality: str = "medium",
                   seed: int | None = None, transparent: bool = False, model: str | None = None) -> tuple[Path, str]:
    """AI image. provider: auto (best available: openai > gemini > pollinations) | free | openai | gemini | pollinations | higgsfield | fal.
    transparent=True asks for a PNG with alpha (only OpenAI gpt-image-1 supports it)."""
    full_prompt = f"{prompt}, {style}" if style else prompt
    dest_dir.mkdir(parents=True, exist_ok=True)
    aspect = "9:16" if height > width else ("16:9" if width > height else "1:1")
    if provider == "higgsfield":
        from . import providers
        compiled = providers.compile_cinema_prompt(prompt, style=style, kind="image")
        return providers.higgsfield_generate(compiled, dest_dir, kind="image", model=model, aspect=aspect,
                                             seed=seed, log=log), "higgsfield"
    if provider == "fal":
        from . import providers
        compiled = providers.compile_cinema_prompt(prompt, style=style, kind="image")
        return providers.fal_generate(compiled, dest_dir, kind="image", model=model, aspect=aspect,
                                      seed=seed, log=log), "fal"
    gemini_key = env.get("GEMINI_API_KEY")
    openai_key = env.get("OPENAI_API_KEY")
    if provider in ("auto", "best"):
        provider = "openai" if openai_key else ("gemini" if gemini_key else "pollinations")
    if provider == "free":
        provider = "pollinations"
    if provider == "openai":
        if not openai_key:
            raise RuntimeError("OPENAI_API_KEY chưa đặt")
        size = "1024x1536" if height > width else ("1536x1024" if width > height else "1024x1024")
        key = _key("openai", OPENAI_IMAGE_MODEL, full_prompt, size, quality, "alpha" if transparent else "")
        existing = list(dest_dir.glob(f"{key}.*"))
        if existing:
            return existing[0], "openai"
        req = {"model": OPENAI_IMAGE_MODEL, "prompt": full_prompt, "size": size, "quality": quality, "n": 1}
        if transparent:
            req.update({"background": "transparent", "output_format": "png"})
        body = json.dumps(req).encode()
        log(f"    ảnh AI OpenAI {OPENAI_IMAGE_MODEL} ({quality}, trả phí) ...")
        data, _ = _http_get("https://api.openai.com/v1/images/generations",
                            {"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"}, data=body, timeout=180)
        item = json.loads(data.decode("utf-8"))["data"][0]
        if item.get("b64_json"):
            path = dest_dir / f"{key}.png"
            path.write_bytes(base64.b64decode(item["b64_json"]))
            return path, "openai"
        return download(item["url"], dest_dir, fetch), "openai"
    if provider == "gemini":
        if not gemini_key:
            raise RuntimeError("GEMINI_API_KEY chưa đặt")
        key = _key("gemini", full_prompt, f"{width}x{height}")
        existing = list(dest_dir.glob(f"{key}.*"))
        if existing:
            return existing[0], "gemini"
        body = json.dumps({"contents": [{"parts": [{"text": full_prompt}]}],
                           "generationConfig": {"responseModalities": ["IMAGE"]}}).encode()
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_IMAGE_MODEL}:generateContent"
        data, _ = _http_get(url, {"x-goog-api-key": gemini_key, "Content-Type": "application/json"}, data=body)
        payload = json.loads(data.decode("utf-8"))
        for part in payload["candidates"][0]["content"]["parts"]:
            inline = part.get("inlineData")
            if inline:
                ext = mimetypes.guess_extension(inline.get("mimeType", "image/png")) or ".png"
                path = dest_dir / f"{key}{ext}"
                path.write_bytes(base64.b64decode(inline["data"]))
                return path, "gemini"
        raise RuntimeError("Gemini không trả về ảnh")
    seed = int(seed) if seed is not None else int(_key(full_prompt), 16) % 100000
    url = pollinations_url(full_prompt, width, height, seed)
    last: Exception | None = None
    for attempt in range(4):
        try:
            return download(url, dest_dir, fetch), "pollinations"
        except Exception as exc:  # noqa: BLE001 - free endpoint rate limits
            last = exc
            log(f"    pollinations thử lại {attempt + 1}/4 ({type(exc).__name__})")
            time.sleep(6 + attempt * 6)
    raise RuntimeError(f"pollinations failed: {last}")


def screenshot_website(url: str, out_png: Path, width: int = 1080, max_height: int = 6000, scale: float = 1.0) -> Path:
    """Full-page screenshot of a website (Chrome via Playwright); templates scroll through it."""
    from .render import launch_browser
    from playwright.sync_api import sync_playwright

    out_png.parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = launch_browser(p)
        ctx = browser.new_context(viewport={"width": width, "height": 1600}, device_scale_factor=scale, locale="vi-VN")
        page = ctx.new_page()
        page.goto(url, wait_until="networkidle", timeout=60_000)
        page.wait_for_timeout(800)
        height = min(max_height, int(page.evaluate("document.documentElement.scrollHeight")))
        page.screenshot(path=str(out_png), clip={"x": 0, "y": 0, "width": width, "height": height}, full_page=True)
        browser.close()
    return out_png


def resolve_block(block: dict, project: Project, asset_dir: Path, pexels_key: str | None,
                  fetch: Fetcher, log, label: str) -> MediaAsset | None:
    credit = block.get("credit")
    caption = block.get("caption")
    portrait = project.height > project.width
    orientation = "portrait" if portrait else ("square" if project.height == project.width else "landscape")
    if block.get("path"):
        src = Path(block["path"])
        if not src.is_absolute():
            src = project.root / src
        if not src.exists():
            raise FileNotFoundError(src)
        asset_dir.mkdir(parents=True, exist_ok=True)
        content_hash = hashlib.sha256()
        with src.open("rb") as source:
            for chunk in iter(lambda: source.read(1024 * 1024), b""):
                content_hash.update(chunk)
        dst = asset_dir / (_key(str(src.resolve()), content_hash.hexdigest()) + src.suffix.lower())
        if not dst.exists():
            shutil.copyfile(src, dst)
        kind = "video" if src.suffix.lower() in VIDEO_EXT else "image"
        return MediaAsset(dst, credit, "path", kind, caption)
    if block.get("url"):
        path = download(block["url"], asset_dir, fetch)
        return MediaAsset(path, credit, "url", "video" if path.suffix in VIDEO_EXT else "image", caption)
    if block.get("video_url"):
        return MediaAsset(download(block["video_url"], asset_dir, fetch), credit, "url", "video", caption)
    if block.get("website"):
        path = asset_dir / f"site-{_key(block['website'])}.png"
        if not path.exists():
            screenshot_website(block["website"], path, width=1080 if portrait else 1440)
        return MediaAsset(path, credit or block["website"], "website", "image", caption)
    if block.get("video_prompt"):
        from . import providers
        vdefaults = getattr(project, "videos", None) or {}
        prov = (block.get("provider") or vdefaults.get("provider") or "").strip().lower()
        if prov in ("", "auto"):
            prov = "higgsfield" if providers.higgsfield_auth_header() else ("fal" if providers.fal_auth_header() else "")
        if prov not in ("higgsfield", "fal"):
            log(f"  [{label}] video_prompt cần cấu hình provider 'higgsfield' (HF_KEY) hoặc 'fal' (FAL_KEY); dùng nền fallback")
            return None
        kf_raw = block.get("keyframe")
        keyframe: Path | str | None = None
        if isinstance(kf_raw, str) and kf_raw.strip():
            if kf_raw.startswith(("http://", "https://")):
                keyframe = kf_raw.strip()
            else:
                kf_path = Path(kf_raw)
                if not kf_path.is_absolute():
                    kf_path = project.root / kf_path
                if not kf_path.exists():
                    raise FileNotFoundError(kf_path)
                keyframe = kf_path
        compiled = providers.compile_cinema_prompt(
            block["video_prompt"],
            style=block.get("style") or vdefaults.get("style"),
            camera=block.get("camera") or vdefaults.get("camera"),
            optics=block.get("optics") or vdefaults.get("optics"),
            aperture=block.get("aperture") or vdefaults.get("aperture"),
            style_preset=block.get("style_preset") or vdefaults.get("style_preset"),
            katana_preset=block.get("katana_preset"),
            soul_id=block.get("soul_id") or vdefaults.get("soul_id"),
            kind="video",
            has_keyframe=keyframe is not None,
        )
        dur = int(block.get("duration") or vdefaults.get("duration") or 5)
        seed = block.get("seed", vdefaults.get("seed"))
        model = block.get("model") or vdefaults.get("model")
        gen_fn = providers.higgsfield_generate if prov == "higgsfield" else providers.fal_generate
        vpath = gen_fn(compiled, asset_dir, kind="video", model=model, aspect=project.aspect,
                       duration=dur, seed=seed, keyframe=keyframe, log=log)
        return MediaAsset(vpath, credit or f"Video minh hoạ: AI ({prov})", prov, "video", caption)
    if block.get("prompt"):
        w, h = (1080, 1920) if portrait else (1920, 1080)
        if orientation == "square":
            w = h = 1080
        defaults = getattr(project, "images", None) or {}
        model_val = block.get("model") or defaults.get("model")
        extra_kw = {"model": model_val} if model_val else {}
        path, src = generate_image(block["prompt"], w, h, asset_dir, style=block.get("style") or defaults.get("style"),
                                   provider=block.get("provider") or defaults.get("provider") or "auto", fetch=fetch, log=log,
                                   quality=block.get("quality") or defaults.get("quality") or "medium",
                                   seed=block.get("seed", defaults.get("seed")), **extra_kw)
        return MediaAsset(path, credit or ("Ảnh minh hoạ: AI"), src, "image", caption)
    if block.get("query") or block.get("video_query"):
        pixabay_key = env.get("PIXABAY_API_KEY")
        if not pexels_key and not pixabay_key:
            log(f"  [{label}] không có PEXELS_API_KEY / PIXABAY_API_KEY: bỏ qua tìm '{block.get('query') or block.get('video_query')}'")
            return None
        if block.get("video_query"):
            q = block["video_query"]
            if pexels_key:
                for video in pexels_video_search(q, pexels_key, orientation, fetch=fetch):
                    f = pick_video_file(video, target_h=1080 if portrait else 720)
                    if f:
                        who = (video.get("user") or {}).get("name") or "Pexels"
                        return MediaAsset(download(f["link"], asset_dir, fetch), credit or f"Video: {who} / Pexels", "pexels-video", "video", caption)
            if pixabay_key:
                for v in pixabay_video_search(q, pixabay_key, orientation, fetch=fetch, target_h=1080 if portrait else 720):
                    return MediaAsset(download(v["url"], asset_dir, fetch), credit or f"Video: {v['photographer']} / Pixabay", "pixabay-video", "video", caption)
            log(f"  [{label}] không có video stock cho '{q}'")
            return None
        q = block["query"]
        if pexels_key:
            photos = pexels_search(q, pexels_key, orientation, fetch=fetch)
            if photos:
                photo = photos[0]
                url = photo["src"].get("large2x") or photo["src"].get("large") or photo["src"]["original"]
                who = photo.get("photographer") or "Pexels"
                return MediaAsset(download(url, asset_dir, fetch), credit or f"Ảnh: {who} / Pexels", "pexels", "image", caption)
        if pixabay_key:
            hits = pixabay_search(q, pixabay_key, orientation, fetch=fetch)
            if hits:
                h = hits[0]
                return MediaAsset(download(h["url"], asset_dir, fetch), credit or f"Ảnh: {h['photographer']} / Pixabay", "pixabay", "image", caption)
        log(f"  [{label}] không có ảnh stock cho '{q}'")
        return None
    return None


MASCOT_POSES = ("neutral", "point", "think", "idea", "happy")
POSE_PROMPTS = {
    "neutral": "standing relaxed, smiling at the viewer",
    "point": "pointing to the side with one hand, smiling",
    "think": "thinking with one hand on the chin, puzzled face, small question marks floating above the head",
    "idea": "excited, one index finger raised, a glowing yellow lightbulb above the head",
    "happy": "cheering with both arms up, big smile",
}
MASCOT_STYLE = ("full body chibi mascot sticker, flat vector illustration with thick clean outlines, soft cel shading, "
                "centered, isolated, transparent background, no text, no watermark, no shadow")


def resolve_mascot(project: Project, work_dir: Path, fetch: Fetcher = _http_get, log=print) -> dict[str, Path]:
    """project.mascot -> {pose: png path}. `poses` = user PNGs with alpha (path/url per pose); `prompt` = AI images with
    transparent background (OpenAI gpt-image-1; free providers cannot return alpha, so they are skipped with a warning)."""
    cfg = getattr(project, "mascot", None) or {}
    if not cfg:
        return {}
    asset_dir = work_dir / "assets" / "mascot"
    out: dict[str, Path] = {}
    poses = cfg.get("poses") or {}
    for pose, ref in poses.items():
        block = ref if isinstance(ref, dict) else ({"url": ref} if str(ref).startswith(("http://", "https://")) else {"path": ref})
        try:
            asset = resolve_block(block, project, asset_dir, None, fetch, log, f"mascot.{pose}")
        except Exception as exc:  # noqa: BLE001
            log(f"  [mascot.{pose}] lỗi ({type(exc).__name__}: {exc}); bỏ qua tư thế này")
            asset = None
        if asset is not None:
            out[str(pose)] = asset.path
    prompt = cfg.get("prompt")
    if prompt and not out:
        provider = cfg.get("provider") or "auto"
        if provider in ("auto", "best", "openai") and env.get("OPENAI_API_KEY"):
            for pose in cfg.get("pose_list") or MASCOT_POSES:
                text = f"{prompt}, {POSE_PROMPTS.get(pose, pose)}, {MASCOT_STYLE}"
                try:
                    path, _ = generate_image(text, 1024, 1536, asset_dir, provider="openai", fetch=fetch, log=log,
                                             quality=cfg.get("quality") or "medium", transparent=True)
                    out[pose] = path
                except Exception as exc:  # noqa: BLE001
                    log(f"  [mascot.{pose}] ảnh AI lỗi ({type(exc).__name__}: {exc})")
        else:
            log("  [mascot] ảnh AI trong suốt cần OPENAI_API_KEY (gpt-image-1); nhà cung cấp miễn phí không trả nền trong suốt. "
                "Dùng mascot.poses với PNG có alpha, hoặc bỏ mascot (template dùng nhân vật vẽ sẵn).")
    return out


def resolve_media(project: Project, work_dir: Path, pexels_key: str | None = None,
                  fetch: Fetcher = _http_get, log=print) -> tuple[dict[str, MediaAsset | None], dict[str, list[MediaAsset]]]:
    """Resolve every scene's `image` (single) and `images` (gallery). Failures become warnings, never errors."""
    pexels_key = pexels_key if pexels_key is not None else env.get("PEXELS_API_KEY")
    asset_dir = work_dir / "assets"
    single: dict[str, MediaAsset | None] = {}
    gallery: dict[str, list[MediaAsset]] = {}
    for scene in project.scenes:
        single[scene.id] = None
        gallery[scene.id] = []
        blocks = ([("image", scene.image)] if scene.image else []) + [(f"images[{i}]", b) for i, b in enumerate(scene.images)]
        for name, block in blocks:
            try:
                asset = resolve_block(block, project, asset_dir, pexels_key, fetch, log, f"{scene.id}.{name}")
            except Exception as exc:  # noqa: BLE001 - never fail the build over media
                log(f"  [{scene.id}.{name}] media lỗi ({type(exc).__name__}: {exc}); dùng nền fallback")
                asset = None
            if name == "image":
                single[scene.id] = asset
            elif asset is not None:
                gallery[scene.id].append(asset)
    return single, gallery


def resolve_images(project: Project, work_dir: Path, pexels_key: str | None = None,
                   fetch: Fetcher = _http_get, log=print) -> dict[str, MediaAsset | None]:
    return resolve_media(project, work_dir, pexels_key, fetch, log)[0]
