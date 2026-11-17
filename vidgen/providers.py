"""Next-gen AI media providers (Higgsfield AI, fal.ai) + Cinema Studio v4 / Katana prompt compiler.

All paid providers are strictly opt-in, cached by content hash, and never invoked during `vidgen plan` / `--dry-run`.
"""
from __future__ import annotations

import base64
import hashlib
import json
import mimetypes
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path
from typing import Any, Callable

from . import env

HIGGSFIELD_BASE_URL = "https://api.higgsfield.ai"
FAL_QUEUE_BASE_URL = "https://queue.fal.run"
USER_AGENT = "vidgen/0.3 (+agent-native video pipeline)"

CAMERA_PRESETS: dict[str, str] = {
    "static": "locked static camera on tripod, zero camera movement",
    "dolly_in": "smooth dolly-in camera movement pushing steadily toward the subject",
    "dolly_out": "smooth dolly-out camera pull-back revealing the environment",
    "slow_push": "gradual cinematic slow push-in building focus",
    "pan_left": "fluid horizontal camera pan to the left",
    "pan_right": "fluid horizontal camera pan to the right",
    "tilt_up": "smooth vertical tilt-up reveal",
    "tilt_down": "smooth vertical tilt-down framing",
    "orbit": "180-degree orbital camera sweep circling smoothly around the subject",
    "tracking": "dynamic tracking shot following the subject's motion",
    "crane_up": "sweeping crane-up elevation shot",
    "helicopter": "high-altitude aerial helicopter sweep",
    "handheld": "organic handheld documentary camera micro-movement",
    "pov": "immersive first-person POV camera perspective",
    "robot_arm": "high-precision Bolt cinema robot-arm tracking move",
    "crash_zoom": "fast high-energy crash zoom into the focal subject",
    "bullet_time": "frozen-moment bullet-time orbital sweep around suspended action",
}

OPTICS_PRESETS: dict[str, str] = {
    "35mm_anamorphic": "35mm Film body, Anamorphic Cinema lens, subtle horizontal flare, natural film grain",
    "vintage_anamorphic": "35mm Film, Vintage Anamorphic lens, warm halation edges",
    "35mm_film": "35mm Kodak Vision3 film stock, organic grain, rich dynamic range",
    "vintage_8mm": "Vintage 8mm film camcorder texture, nostalgic grain and warm gate weave",
    "dv_camcorder": "Late-90s DV camcorder aesthetic, authenticccd sensor texture",
    "modern_digital": "ARRI Alexa Modern Digital cinema sensor, crisp Sharp prime lens",
    "clean_sharp": "Clean Sharp commercial prime lens, crisp micro-contrast, studio clarity",
    "halation_vintage": "Warm Vintage prime lens with soft highlight halation",
}

SOUL_PRESETS: dict[str, str] = {
    "soul_cinema": "Soul Cinema editorial grade, authentic natural textures, curated cinematic lighting",
    "quiet_luxury": "Quiet Luxury aesthetic, muted warm neutrals, soft architectural daylight",
    "hallway_noir": "Hallway Noir mood, dramatic chiaroscuro shadows, tungsten practicals",
    "cctv": "High-angle CCTV security monitor aesthetic, subtle scanlines, wide lens",
    "fisheye": "Ultra-wide 8mm fisheye lens barrel distortion, street editorial energy",
    "halation_glow": "Dreamy halation glow on highlights, rich filmic color separation",
    "afterparty_cam": "Direct-flash 35mm point-and-shoot afterparty aesthetic, crisp foreground",
    "indie_sleaze": "Raw 2000s editorial flash photography, high contrast, lived-in texture",
}

KATANA_PRESETS: set[str] = {
    "@World morphing",
    "@Act natural",
    "@Smash and grab",
    "@Street colossus",
    "@Wild ride",
}

HIGGSFIELD_IMAGE_MODELS: dict[str, str] = {
    "soul": "higgsfield-ai/soul/v2/standard",
    "soul-v2": "higgsfield-ai/soul/v2/standard",
    "soul-cinema": "higgsfield-ai/soul/cinema",
    "flux": "black-forest-labs/flux-2-pro",
    "nano-banana": "google/nano-banana-pro",
}

HIGGSFIELD_VIDEO_MODELS: dict[str, str] = {
    "dop": "higgsfield-ai/dop/standard",
    "soul-video": "higgsfield-ai/soul-cinema/video",
    "kling": "kling-ai/kling-v3",
    "seedance": "bytedance/seedance-2.0",
    "wan": "wan-ai/wan-2.2",
    "veo": "google/veo-3.1",
    "minimax": "minimax/hailuo-02",
}

FAL_IMAGE_MODELS: dict[str, str] = {
    "flux": "fal-ai/flux/dev",
    "flux-pro": "fal-ai/flux-pro/v1.1",
    "recraft": "fal-ai/recraft-v3",
}

FAL_VIDEO_T2V_MODELS: dict[str, str] = {
    "kling": "fal-ai/kling-video/v3/text-to-video",
    "seedance": "seedance/seedance-2.0",
    "wan": "fal-ai/wan-t2v",
}

FAL_VIDEO_I2V_MODELS: dict[str, str] = {
    "kling": "fal-ai/kling-video/v3/image-to-video",
    "seedance": "seedance/seedance-2.0",
    "wan": "fal-ai/wan-i2v",
}


class ProviderError(RuntimeError):
    """Raised when an external AI media provider returns an error or times out."""


JsonHttpFn = Callable[[str, str, dict[str, str], bytes | None, int], tuple[int, bytes, str]]


def _default_http(method: str, url: str, headers: dict[str, str], body: bytes | None = None,
                  timeout: int = 120) -> tuple[int, bytes, str]:
    req = urllib.request.Request(url, data=body, method=method,
                                 headers={"User-Agent": USER_AGENT, **headers})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310 - documented API endpoints
            return resp.status, resp.read(), resp.headers.get("Content-Type", "")
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")[:400]
        raise ProviderError(f"HTTP {exc.code} from {urllib.parse.urlsplit(url).netloc}: {detail}") from exc


def _hash_key(*parts: str) -> str:
    return hashlib.sha1("|".join(parts).encode("utf-8")).hexdigest()[:16]


def _file_sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def _data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or "image/png"
    b64 = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{b64}"


def higgsfield_auth_header() -> str | None:
    """Resolve Higgsfield credentials from HF_KEY, HF_CREDENTIALS, HF_API_KEY(+SECRET), or HIGGSFIELD_API_KEY."""
    combined = env.get("HF_KEY") or env.get("HF_CREDENTIALS")
    if combined:
        combined = combined.strip()
        return combined if combined.lower().startswith(("key ", "bearer ")) else f"Key {combined}"
    key_id = env.get("HF_API_KEY") or env.get("HF_API_KEY_ID")
    secret = env.get("HF_API_SECRET")
    if key_id and secret:
        return f"Key {key_id.strip()}:{secret.strip()}"
    single = env.get("HIGGSFIELD_API_KEY")
    if single:
        single = single.strip()
        if single.lower().startswith(("key ", "bearer ")):
            return single
        return f"Key {single}" if ":" in single else f"Bearer {single}"
    return None


def fal_auth_header() -> str | None:
    key = env.get("FAL_KEY")
    if not key:
        return None
    key = key.strip()
    return key if key.lower().startswith("key ") else f"Key {key}"


def resolve_higgsfield_model(model: str | None, kind: str) -> str:
    table = HIGGSFIELD_VIDEO_MODELS if kind == "video" else HIGGSFIELD_IMAGE_MODELS
    default = "dop" if kind == "video" else "soul-v2"
    raw = (model or default).strip()
    return table.get(raw.lower(), raw)


def resolve_fal_model(model: str | None, kind: str, has_keyframe: bool = False) -> str:
    if kind == "image":
        raw = (model or "flux").strip()
        return FAL_IMAGE_MODELS.get(raw.lower(), raw)
    raw = (model or "kling").strip()
    table = FAL_VIDEO_I2V_MODELS if has_keyframe else FAL_VIDEO_T2V_MODELS
    return table.get(raw.lower(), raw)


def compile_cinema_prompt(prompt: str, *, style: str | None = None, camera: str | None = None,
                          optics: str | None = None, aperture: str | None = None,
                          style_preset: str | None = None, katana_preset: str | None = None,
                          soul_id: str | None = None, kind: str = "video",
                          has_keyframe: bool = False) -> str:
    """Compile structured Cinema Studio v4 / Katana / Soul parameters into an anti-slop prompt."""
    parts: list[str] = []
    if katana_preset:
        kp = katana_preset.strip()
        if not kp.startswith("@"):
            kp = "@" + kp
        parts.append(f"{kp} applied to scene")
    core = prompt.strip()
    if soul_id:
        sid = soul_id.strip()
        if sid not in core:
            core = f"{sid} — {core}"
    parts.append(core)
    if camera:
        cam_desc = CAMERA_PRESETS.get(camera.strip().lower(), camera.strip())
        parts.append(f"Camera: {cam_desc}")
    if optics or aperture:
        opt_bits = []
        if optics:
            opt_bits.append(OPTICS_PRESETS.get(optics.strip().lower(), optics.strip()))
        if aperture:
            opt_bits.append(f"{aperture.strip()} aperture")
        parts.append("Optics: " + ", ".join(opt_bits))
    if style_preset:
        parts.append(SOUL_PRESETS.get(style_preset.strip().lower(), style_preset.strip()))
    if style:
        parts.append(style.strip())
    if kind == "video":
        if has_keyframe:
            parts.append("Subtle living motion belonging strictly to existing elements in frame; "
                         "the composition stays anchored as framed; no morphing, no added text or watermark")
        else:
            parts.append("Cohesive temporal consistency, no garbled on-screen text, no watermark")
    else:
        parts.append("No garbled text, no watermark")
    return ". ".join(p.rstrip(".") for p in parts if p) + "."


def _extract_media_url(payload: dict[str, Any], kind: str) -> str | None:
    """Extract resulting media URL across Higgsfield and fal.ai response schemas."""
    if isinstance(payload.get("url"), str):
        return payload["url"]
    if kind == "video":
        vid = payload.get("video")
        if isinstance(vid, dict) and isinstance(vid.get("url"), str):
            return vid["url"]
        if isinstance(vid, str):
            return vid
        vids = payload.get("videos")
        if isinstance(vids, list) and vids:
            first = vids[0]
            return first.get("url") if isinstance(first, dict) else str(first)
    imgs = payload.get("images")
    if isinstance(imgs, list) and imgs:
        first = imgs[0]
        return first.get("url") if isinstance(first, dict) else str(first)
    out = payload.get("output") or payload.get("result") or payload.get("data")
    if isinstance(out, str) and out.startswith(("http://", "https://")):
        return out
    if isinstance(out, list) and out:
        first = out[0]
        if isinstance(first, str):
            return first
        if isinstance(first, dict):
            return _extract_media_url(first, kind)
    if isinstance(out, dict):
        return _extract_media_url(out, kind)
    return None


def higgsfield_generate(prompt: str, dest_dir: Path, *, kind: str = "video", model: str | None = None,
                        aspect: str = "9:16", duration: int = 5, seed: int | None = None,
                        keyframe: Path | str | None = None, extra_params: dict[str, Any] | None = None,
                        http_fn: JsonHttpFn = _default_http, poll_interval: float = 3.0,
                        max_polls: int = 120, log=print) -> Path:
    """Submit an async generation job to Higgsfield (`api.higgsfield.ai`), poll until completed, and cache."""
    auth = higgsfield_auth_header()
    if not auth:
        raise ProviderError("Chưa đặt key Higgsfield (HF_KEY='id:secret' hoặc HF_API_KEY + HF_API_SECRET)")
    model_id = resolve_higgsfield_model(model, kind)
    kf_sig = ""
    image_input: str | None = None
    if isinstance(keyframe, Path):
        kf_sig = _file_sha256(keyframe)
        image_input = _data_uri(keyframe)
    elif isinstance(keyframe, str) and keyframe.strip():
        kf_sig = keyframe.strip()
        image_input = kf_sig
    ext_default = ".mp4" if kind == "video" else ".png"
    key = _hash_key("higgsfield", kind, model_id, prompt, aspect, str(duration), str(seed or ""), kf_sig)
    dest_dir.mkdir(parents=True, exist_ok=True)
    existing = list(dest_dir.glob(f"hf-{key}.*"))
    if existing:
        return existing[0]

    payload: dict[str, Any] = {"prompt": prompt, "aspect_ratio": aspect}
    if kind == "video":
        payload["duration"] = int(duration)
    if seed is not None:
        payload["seed"] = int(seed)
    if image_input:
        payload["image_url"] = image_input
    if extra_params:
        payload.update(extra_params)

    headers = {
        "Authorization": auth,
        "Content-Type": "application/json",
        "Idempotency-Key": str(uuid.uuid5(uuid.NAMESPACE_URL, f"vidgen:{key}")),
    }
    endpoint = f"{HIGGSFIELD_BASE_URL}/{model_id.lstrip('/')}"
    log(f"    Higgsfield {kind} ({model_id}, {aspect}, trả phí) ...")
    _, raw, _ = http_fn("POST", endpoint, headers, json.dumps(payload).encode("utf-8"), 120)
    submit_data = json.loads(raw.decode("utf-8"))
    direct_url = _extract_media_url(submit_data, kind)
    if submit_data.get("status") in ("completed", "COMPLETED") and direct_url:
        media_url = direct_url
    else:
        req_id = submit_data.get("request_id") or submit_data.get("id")
        if not req_id and not submit_data.get("status_url"):
            raise ProviderError(f"Higgsfield không trả request_id: {str(submit_data)[:240]}")
        status_url = submit_data.get("status_url") or f"{HIGGSFIELD_BASE_URL}/requests/{req_id}/status"
        media_url = None
        for _ in range(max_polls):
            _, s_raw, _ = http_fn("GET", status_url, {"Authorization": auth}, None, 60)
            s_data = json.loads(s_raw.decode("utf-8"))
            st = str(s_data.get("status") or "").lower()
            if st in ("completed", "succeeded", "done"):
                media_url = _extract_media_url(s_data, kind)
                if not media_url and s_data.get("response_url"):
                    _, r_raw, _ = http_fn("GET", s_data["response_url"], {"Authorization": auth}, None, 60)
                    media_url = _extract_media_url(json.loads(r_raw.decode("utf-8")), kind)
                break
            if st in ("failed", "error", "cancelled", "canceled"):
                raise ProviderError(f"Higgsfield thất bại: {s_data.get('error') or s_data}")
            if poll_interval > 0:
                time.sleep(poll_interval)
        if not media_url:
            raise ProviderError(f"Higgsfield hết thời gian chờ hoặc thiếu URL đầu ra ({req_id})")

    _, media_bytes, ctype = http_fn("GET", media_url, {}, None, 180)
    guessed = mimetypes.guess_extension(ctype.split(";")[0].strip()) if ctype else None
    suffix = guessed if guessed in {".mp4", ".webm", ".mov", ".png", ".jpg", ".jpeg", ".webp"} else ext_default
    out_path = dest_dir / f"hf-{key}{suffix}"
    out_path.write_bytes(media_bytes)
    return out_path


def fal_generate(prompt: str, dest_dir: Path, *, kind: str = "video", model: str | None = None,
                 aspect: str = "9:16", duration: int = 5, seed: int | None = None,
                 keyframe: Path | str | None = None, extra_params: dict[str, Any] | None = None,
                 http_fn: JsonHttpFn = _default_http, poll_interval: float = 4.0,
                 max_polls: int = 120, log=print) -> Path:
    """Submit an async generation job to fal.ai Queue (`queue.fal.run`), poll until COMPLETED, and cache."""
    auth = fal_auth_header()
    if not auth:
        raise ProviderError("Chưa đặt FAL_KEY cho fal.ai")
    has_kf = keyframe is not None and (isinstance(keyframe, Path) or bool(str(keyframe).strip()))
    model_id = resolve_fal_model(model, kind, has_keyframe=has_kf)
    kf_sig = ""
    image_input: str | None = None
    if isinstance(keyframe, Path):
        kf_sig = _file_sha256(keyframe)
        image_input = _data_uri(keyframe)
    elif isinstance(keyframe, str) and keyframe.strip():
        kf_sig = keyframe.strip()
        image_input = kf_sig
    ext_default = ".mp4" if kind == "video" else ".png"
    key = _hash_key("fal", kind, model_id, prompt, aspect, str(duration), str(seed or ""), kf_sig)
    dest_dir.mkdir(parents=True, exist_ok=True)
    existing = list(dest_dir.glob(f"fal-{key}.*"))
    if existing:
        return existing[0]

    payload: dict[str, Any] = {"prompt": prompt, "aspect_ratio": aspect}
    if kind == "video":
        payload["duration"] = str(duration)
    if seed is not None:
        payload["seed"] = int(seed)
    if image_input:
        payload["image_url"] = image_input
    if extra_params:
        payload.update(extra_params)

    headers = {"Authorization": auth, "Content-Type": "application/json"}
    submit_url = f"{FAL_QUEUE_BASE_URL}/{model_id.lstrip('/')}"
    log(f"    fal.ai {kind} ({model_id}, {aspect}, trả phí) ...")
    _, raw, _ = http_fn("POST", submit_url, headers, json.dumps(payload).encode("utf-8"), 120)
    submit_data = json.loads(raw.decode("utf-8"))
    req_id = submit_data.get("request_id")
    status_url = submit_data.get("status_url") or f"{submit_url}/requests/{req_id}/status"
    response_url = submit_data.get("response_url") or f"{submit_url}/requests/{req_id}"

    done_payload: dict[str, Any] | None = None
    if str(submit_data.get("status") or "").upper() == "COMPLETED":
        done_payload = submit_data
    else:
        for _ in range(max_polls):
            _, s_raw, _ = http_fn("GET", status_url, {"Authorization": auth}, None, 60)
            s_data = json.loads(s_raw.decode("utf-8"))
            st = str(s_data.get("status") or "").upper()
            if st == "COMPLETED":
                _, r_raw, _ = http_fn("GET", response_url, {"Authorization": auth}, None, 60)
                done_payload = json.loads(r_raw.decode("utf-8"))
                break
            if st in ("FAILED", "ERROR", "CANCELLED"):
                raise ProviderError(f"fal.ai thất bại: {s_data}")
            if poll_interval > 0:
                time.sleep(poll_interval)
    if not done_payload:
        raise ProviderError(f"fal.ai hết thời gian chờ ({req_id})")
    media_url = _extract_media_url(done_payload, kind)
    if not media_url:
        raise ProviderError(f"fal.ai không trả URL media: {str(done_payload)[:240]}")

    _, media_bytes, ctype = http_fn("GET", media_url, {}, None, 180)
    guessed = mimetypes.guess_extension(ctype.split(";")[0].strip()) if ctype else None
    suffix = guessed if guessed in {".mp4", ".webm", ".mov", ".png", ".jpg", ".jpeg", ".webp"} else ext_default
    out_path = dest_dir / f"fal-{key}{suffix}"
    out_path.write_bytes(media_bytes)
    return out_path
