"""Dynamic workspace & studio inventory scanner across `vidgen`, `voice_studio`, and `edit_studio`."""
from __future__ import annotations

import json
from http.client import HTTPConnection, HTTPException
import os
import re
import shutil
import socket
import sys
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote

from edit_studio import cutout, exporters, subtitles_asr
from edit_studio.catalog import AssetCatalog
from vidgen import compose, env
from vidgen.tts import EDGE_VI_VOICES, FPT_VOICES, GEMINI_VOICES, OPENAI_VOICES

REPO_ROOT = Path(__file__).resolve().parent.parent
VOICE_STUDIO_ROOT = Path(os.environ.get("VOICE_STUDIO_ROOT", r"D:\AI\VoiceStudio"))
VOICE_STUDIO_PYTHON = VOICE_STUDIO_ROOT / ".venv" / "Scripts" / "python.exe"


def repo_python(root: Path = REPO_ROOT) -> Path:
    """Worktrees can share the interpreter that launched the hub."""
    for name in ("Scripts/python.exe", "bin/python"):
        python = root / ".venv" / name
        if python.is_file():
            return python
    return Path(sys.executable)


REPO_PYTHON = repo_python()

_DOCTOR_CACHE: tuple[float, dict[str, Any]] | None = None


def file_url(path: Path | str | None) -> str | None:
    """Return a clean URL under `/files/repo/...` or `/files/vs/...` if inside an allowed studio root."""
    if not path:
        return None
    p = Path(path)
    try:
        rp = p.resolve()
    except OSError:
        return None
    if not rp.is_file():
        return None
    try:
        rel = rp.relative_to(REPO_ROOT.resolve()).as_posix()
        return "/files/repo/" + "/".join(quote(seg) for seg in rel.split("/"))
    except ValueError:
        pass
    if VOICE_STUDIO_ROOT.exists():
        try:
            rel = rp.relative_to(VOICE_STUDIO_ROOT.resolve()).as_posix()
            return "/files/vs/" + "/".join(quote(seg) for seg in rel.split("/"))
        except ValueError:
            pass
    return None


def vtt_url(srt_path: Path | str | None) -> str | None:
    """Return an on-the-fly SRT -> WebVTT URL (`/api/vtt?src=repo:...`)."""
    if not srt_path:
        return None
    p = Path(srt_path)
    try:
        rp = p.resolve()
    except OSError:
        return None
    if not rp.is_file():
        return None
    try:
        rel = rp.relative_to(REPO_ROOT.resolve()).as_posix()
        return f"/api/vtt?src={quote('repo:' + rel)}"
    except ValueError:
        pass
    if VOICE_STUDIO_ROOT.exists():
        try:
            rel = rp.relative_to(VOICE_STUDIO_ROOT.resolve()).as_posix()
            return f"/api/vtt?src={quote('vs:' + rel)}"
        except ValueError:
            pass
    return None


def resolve_src_token(token: str) -> Path | None:
    """Safely resolve `repo:<rel>` or `vs:<rel>` into a verified Path inside the corresponding root."""
    if not token or ":" not in token:
        return None
    prefix, _, rel = token.partition(":")
    rel = rel.lstrip("/\\")
    if prefix == "repo":
        base = REPO_ROOT.resolve()
    elif prefix == "vs" and VOICE_STUDIO_ROOT.exists():
        base = VOICE_STUDIO_ROOT.resolve()
    else:
        return None
    try:
        cand = (base / rel).resolve()
        cand.relative_to(base)
        return cand
    except (OSError, ValueError):
        return None


def _port_open(port: int, host: str = "127.0.0.1", timeout: float = 0.12) -> bool:
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


def _size_mb(p: Path) -> float:
    try:
        return round(p.stat().st_size / (1024 * 1024), 2)
    except OSError:
        return 0.0


def _voice_mode():
    mode = os.getenv("VIVOICE_UI")
    if mode in ("gradio", "next"):
        return mode
    try:
        data = json.loads((VOICE_STUDIO_ROOT / "state/settings.json").read_text(encoding="utf-8"))
        if isinstance(data, dict) and data.get("ui") == "next":
            return "next"
    except (ValueError, OSError):
        pass
    return "gradio"


def _voice_health(port, mode):
    conn = HTTPConnection("127.0.0.1", port, timeout=0.5)
    try:
        conn.request("GET", {"next": "/studio/", "api": "/health", "gradio": "/config"}[mode])
        response = conn.getresponse()
        if response.status != 200:
            return False
        if mode == "next":
            # An API-only server also answers /health, but cannot bootstrap the browser session.
            return "studio_session=" in (response.getheader("Set-Cookie") or "")
        data = json.loads(response.read(1024 * 1024))
        return isinstance(data, dict) and (
            data.get("status") == "ok" and "voxcpm2" in (data.get("engines") or [])
            if mode == "api" else "components" in data and "version" in data
        )
    except (ValueError, TypeError, HTTPException, OSError):
        return False
    finally:
        conn.close()


def _studio_port():
    # After a crash app.port may remain. Trust a custom port only if Studio answers.
    try:
        port = int((VOICE_STUDIO_ROOT / "state/studio/app.port").read_text(encoding="ascii"))
        if 0 < port <= 65535 and port != 8010 and _voice_health(port, "next"):
            return port
    except (ValueError, OSError):
        pass
    return 8010


def probe_ports() -> dict[str, Any]:
    mode = _voice_mode()
    studio_port = _studio_port()
    port = studio_port if mode == "next" else 7865
    url = f"http://127.0.0.1:{port}" + ("/studio/" if mode == "next" else "")
    return {
        "voice_gradio": {"port": port, "url": url, "mode": mode, "online": _voice_health(port, mode)},
        "voice_api": {"port": studio_port, "url": f"http://127.0.0.1:{studio_port}/docs",
                      "online": _voice_health(studio_port, "api")},
        "edit_timeline": {"port": 8765, "url": "http://127.0.0.1:8765", "online": _port_open(8765)},
    }


def _safe_exists(p: Path) -> bool:
    try:
        return p.exists()
    except OSError:
        return False


def _safe_is_file(p: Path) -> bool:
    try:
        return p.is_file()
    except OSError:
        return False


def scan_doctor(force: bool = False) -> dict[str, Any]:
    global _DOCTOR_CACHE
    now = time.time()
    if not force and _DOCTOR_CACHE and (now - _DOCTOR_CACHE[0] < 20.0):
        cached = dict(_DOCTOR_CACHE[1])
        cached["ports"] = probe_ports()
        return cached

    ff_ok = bool(shutil.which("ffmpeg") and shutil.which("ffprobe"))
    browsers = [
        p for p in (
            Path(os.environ.get("ProgramFiles", r"C:\Program Files")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Google/Chrome/Application/chrome.exe",
            Path(os.environ.get("ProgramFiles(x86)", r"C:\Program Files (x86)")) / "Microsoft/Edge/Application/msedge.exe",
            Path(os.environ.get("LOCALAPPDATA", "")) / "ms-playwright",
        )
        if _safe_exists(p)
    ]
    shared = REPO_ROOT / "templates" / "_shared"
    fonts_ok = _safe_is_file(shared / "fonts" / "BeVietnamPro-Regular.ttf")
    bespoke_ok = _safe_is_file(shared / "bespoke-engine.js")

    try:
        from vidgen.render import pick_encoder
        encoder = pick_encoder()
    except Exception:
        encoder = "libx264"

    cat = AssetCatalog(REPO_ROOT)
    try:
        cc_dir = exporters.detect_capcut_drafts_dir()
    except OSError:
        cc_dir = None
    try:
        cc_ver = exporters.detect_capcut_app_version()
    except OSError:
        cc_ver = None
    try:
        wh_ok = subtitles_asr.have_local_whisper()
    except OSError:
        wh_ok = False
    try:
        cut_ok = cutout.have_cutout_model()
    except OSError:
        cut_ok = False

    voxcpm_candidates = [
        Path(os.environ.get("VOXCPM2_MODEL_DIR", r"C:\Users\ADMIN\Documents\Codex\2026-11-16\https-github-com-openbmb-voxcpm-git\outputs\VoxCPM\pretrained_models\VoxCPM2")),
        VOICE_STUDIO_ROOT / "models" / "VoxCPM2",
    ]
    voxcpm_ok = any(_safe_is_file(p / "model.safetensors") for p in voxcpm_candidates)
    vs_venv_ok = _safe_is_file(VOICE_STUDIO_PYTHON)

    try:
        c_free = round(shutil.disk_usage("C:\\").free / (1024 ** 3), 1) if _safe_exists(Path("C:\\")) else 0.0
    except OSError:
        c_free = 0.0
    try:
        d_free = round(shutil.disk_usage("D:\\").free / (1024 ** 3), 1) if _safe_exists(Path("D:\\")) else 0.0
    except OSError:
        d_free = 0.0

    ram_total = 0.0
    ram_free = 0.0
    try:
        import psutil
        vm = psutil.virtual_memory()
        ram_total = round(vm.total / (1024 ** 3), 1)
        ram_free = round(vm.available / (1024 ** 3), 1)
    except Exception:
        pass

    api_keys = {
        k: bool(env.get(k))
        for k in ("GEMINI_API_KEY", "PEXELS_API_KEY", "PIXABAY_API_KEY", "OPENAI_API_KEY", "FPT_API_KEY", "FAL_KEY", "HF_KEY")
    }

    checks = [
        {"id": "ffmpeg", "pillar": "core", "label": "FFmpeg + FFprobe", "ok": ff_ok, "detail": "Sẵn sàng render & tách âm 48kHz" if ff_ok else "Thiếu FFmpeg trong PATH"},
        {"id": "encoder", "pillar": "vidgen", "label": f"Video Encoder ({encoder})", "ok": True, "detail": "GPU NVIDIA NVENC tăng tốc phần cứng" if encoder == "h264_nvenc" else "CPU libx264"},
        {"id": "browser", "pillar": "vidgen", "label": "Chrome / Edge + Playwright", "ok": bool(browsers), "detail": f"Tìm thấy {len(browsers)} trình duyệt Chromium cục bộ"},
        {"id": "bespoke", "pillar": "vidgen", "label": "Bespoke 3D Film Engine + Local Fonts", "ok": fonts_ok and bespoke_ok, "detail": "window.BF + Be Vietnam Pro / Playfair / Patrick Hand"},
        {"id": "vs_venv", "pillar": "voice", "label": "ViVoice Studio Runtime (Ổ D:)", "ok": vs_venv_ok, "detail": str(VOICE_STUDIO_ROOT) if vs_venv_ok else "Chưa thấy venv tại D:\\AI\\VoiceStudio"},
        {"id": "voxcpm2", "pillar": "voice", "label": "VoxCPM2 2B + VieNeu v3 48kHz", "ok": voxcpm_ok, "detail": "Checkpoint local sẵn sàng (Clone 1 chạm 0đ)" if voxcpm_ok else "Sẽ tải từ HuggingFace khi chạy lần đầu"},
        {"id": "whisper", "pillar": "edit", "label": "Whisper-large-v3-turbo GPU Offline", "ok": wh_ok, "detail": "Tự bóc sub từng chữ & chấm CER chống ngọng (0đ)" if wh_ok else "Chưa tải model local"},
        {"id": "sfx_luts", "pillar": "edit", "label": f"Kho {len(cat.list_sfx())} SFX 48kHz + {len(cat.list_luts())} LUTs (.cube)", "ok": len(cat.list_sfx()) >= 60, "detail": "Chuẩn hoá -3 dBFS Stereo WAV CC0/MIT"},
        {"id": "cutout", "pillar": "edit", "label": "AI Subject Cutout (--hook-behind)", "ok": cut_ok, "detail": "u2netp.onnx sẵn sàng tách người đặt chữ sau lưng" if cut_ok else "Chưa tải u2netp.onnx"},
        {"id": "capcut", "pillar": "edit", "label": "Liên kết CapCut Desktop", "ok": cc_dir is not None, "detail": f"CapCut v{cc_ver or '9.x'} ({cc_dir})" if cc_dir else "Vẫn xuất gói nháp ra thư mục exports/"},
    ]

    result = {
        "checks": checks,
        "hardware": {
            "encoder": encoder,
            "ram_total_gb": ram_total,
            "ram_free_gb": ram_free,
            "c_free_gb": c_free,
            "d_free_gb": d_free,
            "capcut_version": cc_ver,
            "capcut_drafts_dir": str(cc_dir) if cc_dir else None,
        },
        "api_keys": api_keys,
        "ports": probe_ports(),
    }
    _DOCTOR_CACHE = (now, result)
    return result


TEMPLATE_GROUP_LABELS: dict[str, str] = {
    "bespoke": "Bespoke AI Film (Mặc định tự đạo diễn)",
    "empire": "Giáo Dục Empire (Khoa học · Toán · Tiếng Anh)",
    "kinetic": "Kinetic Typography (Dan Koe / Tư duy)",
    "explainer": "Phóng Sự Giải Thích (Vox Grid)",
    "cinema": "AI Cinema & Motion Reel (Higgsfield)",
    "whiteboard": "Bảng Trắng & Vẽ Tay (Hand / Paper / Sketch)",
    "compare": "Sân Khấu Đối Đầu A vs B (Mascot)",
    "geo": "Địa Chính Trị & Bản Đồ Thế Giới",
    "news": "Bản Tin & Báo Chí Đương Đại",
    "tech": "Công Nghệ, AI & Sản Phẩm Số",
    "finance": "Tài Chính, Chứng Khoán & Crypto",
    "education": "Bài Giảng Toán, Campus & Tuyển Sinh",
    "cinematic": "Điện Ảnh Kể Chuyện & Chữa Lành",
    "mindful": "Tĩnh Tâm & Tạp Chí Chữa Lành",
    "story": "Spatial 3D, Website Demo & Pixel Retro",
    "entertainment": "Giải Trí, Điện Ảnh & Tạp Chí Sao",
    "sports": "Thể Thao & Bảng Tỉ Số",
    "health": "Y Tế & Cảnh Báo Sức Khỏe",
    "beauty": "Mỹ Phẩm & Tạp Chí Làm Đẹp",
    "realestate": "Kiến Trúc & Bất Động Sản",
    "auto": "Ô Tô, Showroom & Grand Touring",
    "travel": "Du Lịch, Cẩm Nang & Postcard",
    "podcast": "Podcast Sóng Âm",
    "creative": "Custom HTML Tự Do",
}


def _find_template_sample_video(tpl_name: str) -> tuple[str | None, str | None]:
    """Match a template name (`group/sub` or `bespoke`) to an existing rendered MP4 + SRT if present."""
    out_dir = REPO_ROOT / "output"
    slug = tpl_name.replace("/", "-")
    direct_map = {
        "bespoke": [out_dir / "hieu-ung-zeigarnik-2026.mp4"],
        "empire/vi-sao": [
            out_dir / "empire-visao-02-noi-com.mp4",
            out_dir / "empire-visao-01-kim-loai-go.mp4",
            out_dir / "empire - noi com.mp4",
        ],
        "empire/discovery-motion": [
            out_dir / "final" / "empire-buoyancy-continuous" / "Empire-Tau-thep-motion-lien-tuc-v2.mp4",
            out_dir / "empire-suez-motion.mp4",
        ],
        "empire/english-review": [out_dir / "english9-motion.mp4", out_dir / "english9-quiz.mp4"],
        "empire/thermal-touch": [out_dir / "empire-thermal-touch.preview.mp4"],
        "empire/science-lab": [out_dir / "empire-science-buoyancy.mp4"],
        "whiteboard/hand": [
            out_dir / "final" / "production-v2" / "release-khoa-hoc-tau-thep.mp4",
            out_dir / "max-khoa-hoc-tau-thep.mp4",
            out_dir / "final" / "final-wb-hand.mp4",
        ],
        "compare/duo-dark": [
            out_dir / "final" / "production-v2" / "release-cong-nghe-ssd-hdd.mp4",
            out_dir / "max-cong-nghe-ssd-hdd.mp4",
        ],
        "compare/duo-light": [out_dir / "demo-compare-duo-light.preview.mp4"],
        "geo/map-dark": [
            out_dir / "final" / "production-v2" / "release-dia-ly-suez.mp4",
            out_dir / "max-dia-ly-suez.mp4",
        ],
        "cinematic/video-bg": [
            out_dir / "final" / "production-v2" / "release-cinematic-song-cham.mp4",
            out_dir / "max-cinematic-song-cham.mp4",
        ],
        "cinematic/quote": [out_dir / "bench-cinematic-quote.mp4"],
        "news/light": [out_dir / "final" / "final-news-light.mp4", out_dir / "bench-news-light.mp4"],
        "tech/dark": [out_dir / "final" / "final-tech-dark.mp4", out_dir / "bench-tech-dark.mp4"],
        "finance/stock-dark": [out_dir / "bench-finance-stock-dark.mp4"],
        "finance/ledger-light": [out_dir / "t-ledger.preview.mp4"],
        "entertainment/premiere": [out_dir / "bench-entertainment-premiere.mp4", out_dir / "t-prem.preview.mp4"],
        "realestate/architecture": [out_dir / "bench-realestate-architecture.mp4", out_dir / "t-realestate-architecture.preview.mp4"],
        "story/spatial-flow": [out_dir / "bench-story-spatial-flow.mp4", out_dir / "t-story-spatial-flow-story.preview.mp4"],
        "travel/postcard": [out_dir / "bench-travel-postcard.mp4"],
        "health/briefing-light": [out_dir / "t-hbl.preview.mp4"],
    }
    candidates = list(direct_map.get(tpl_name, []))
    candidates.append(out_dir / f"bench-{slug}.mp4")
    candidates.append(out_dir / f"t-{slug}.preview.mp4")
    for mp4 in candidates:
        if mp4.is_file():
            srt = mp4.with_suffix(".srt")
            if not srt.is_file() and mp4.name.endswith(".preview.mp4"):
                srt = mp4.with_name(mp4.name[:-12] + ".srt")
            return file_url(mp4), vtt_url(srt) if srt.is_file() else None
    return None, None


def scan_templates() -> dict[str, Any]:
    items: list[dict[str, Any]] = []
    for name, meta in compose.list_templates():
        group = name.split("/")[0] if "/" in name else name
        sample_mp4, sample_vtt = _find_template_sample_video(name)
        items.append({
            "name": name,
            "group": group,
            "group_label": TEMPLATE_GROUP_LABELS.get(group, group.title()),
            "title": meta.get("title") or name,
            "description": meta.get("description") or "",
            "kinds": meta.get("kinds") or [],
            "sample_mp4": sample_mp4,
            "sample_vtt": sample_vtt,
            "is_bespoke": name == "bespoke",
        })
    # Include Remotion backend option
    rem_mp4 = None
    rem_dir = REPO_ROOT / "output" / "final" / "empire-remotion"
    if rem_dir.is_dir():
        mp4s = sorted(rem_dir.glob("*.mp4"))
        if mp4s:
            rem_mp4 = file_url(mp4s[0])
    items.append({
        "name": "empire/remotion",
        "group": "empire",
        "group_label": TEMPLATE_GROUP_LABELS["empire"],
        "title": "Empire Motion Graphics (React / Remotion Backend)",
        "description": "Backend Remotion tùy chọn (`renderer: 'remotion'`) cho quiz phần trăm, giải thích lực đẩy Ác-si-mét và so sánh khối lượng/trọng lượng.",
        "kinds": ["hook", "quiz", "simulation", "compare", "outro"],
        "sample_mp4": rem_mp4,
        "sample_vtt": None,
        "is_bespoke": False,
    })

    # Put bespoke first, then empire, kinetic, explainer, cinema, whiteboard, compare, geo, etc.
    priority = ["bespoke", "empire", "kinetic", "explainer", "cinema", "whiteboard", "compare", "geo", "news", "tech", "finance", "education"]
    items.sort(key=lambda x: (priority.index(x["group"]) if x["group"] in priority else 99, x["name"]))

    bespoke_themes = [
        {"id": "dark-glass", "title": "Dark Glass Stage", "palette": ["#070b14", "#38bdf8", "#a78bfa"], "desc": "Kính mờ hiện đại, ánh sáng viền neon sâu; hợp công nghệ, AI, tâm lý học, xác suất."},
        {"id": "editorial-paper", "title": "Editorial Paper", "palette": ["#f6f2e9", "#18222d", "#d9483b"], "desc": "Giấy báo ấm, bút dạ quang quét chữ, thẻ trích nguồn; hợp lịch sử, kinh tế, thời sự."},
        {"id": "zine-collage", "title": "Zine Collage & Torn Note", "palette": ["#f4efe6", "#111827", "#f59e0b"], "desc": "Cắt dán polaroid, giấy xé, sticker nghiêng; hợp văn hoá, đời sống, kể chuyện sáng tạo."},
        {"id": "cinema-noir", "title": "Cinema Noir & Warm Bokeh", "palette": ["#0b0a0e", "#f3d39c", "#e11d48"], "desc": " Tương phản điện ảnh, độ sâu trường ảnh 3D DoF, hạt phim; hợp triết lý, tản văn, chân dung."},
        {"id": "swiss-grid", "title": "Swiss Grid Clean", "palette": ["#f8fafc", "#0f172a", "#0284c7"], "desc": "Lưới trục chuẩn Thụy Sĩ, số liệu sắc nét, thoáng sạch; hợp sản phẩm, y tế, kiến trúc."},
        {"id": "cyber-terminal", "title": "Cyber Terminal", "palette": ["#050a0e", "#22c55e", "#38bdf8"], "desc": "Cửa sổ code, con trỏ gõ lệnh, radar số liệu; hợp lập trình, bảo mật, hệ thống."},
    ]
    return {"count": len(items), "items": items, "bespoke_themes": bespoke_themes}


def _find_project_outputs(slug: str) -> dict[str, str | None]:
    out_dir = REPO_ROOT / "output"
    mp4_candidates = [
        out_dir / f"{slug}.mp4",
        out_dir / "final" / slug / f"{slug}.mp4",
        out_dir / f"release-{slug.removeprefix('max-')}.mp4",
        out_dir / "final" / "production-v2" / f"release-{slug.removeprefix('max-')}.mp4",
        out_dir / f"{slug}.preview.mp4",
    ]
    if slug == "empire-buoyancy-continuous":
        mp4_candidates.insert(0, out_dir / "final" / "empire-buoyancy-continuous" / "Empire-Tau-thep-motion-lien-tuc-v2.mp4")
    if slug == "empire-birthday-23":
        mp4_candidates.insert(0, out_dir / "final" / "Empire-23-nguoi-trung-sinh-nhat-vang-20s.mp4")

    mp4_path = next((p for p in mp4_candidates if p.is_file()), None)
    preview_path = out_dir / f"{slug}.preview.mp4"
    srt_candidates = [
        out_dir / f"{slug}.srt",
        mp4_path.with_suffix(".srt") if mp4_path else None,
    ]
    srt_path = next((p for p in srt_candidates if p and p.is_file()), None)

    poster_candidates = [
        out_dir / "director-showcase-assets" / f"{slug}.jpg",
        out_dir / "final" / "production-v2" / f"release-{slug.removeprefix('max-')}.jpg",
        out_dir / "final" / slug / "poster.jpg",
    ]
    poster_path = next((p for p in poster_candidates if p.is_file()), None)

    qa_candidates = [
        REPO_ROOT / "work" / slug / "qa" / "qa-sheet.jpg",
        out_dir / f"{slug}-review" / "qa-sheet.jpg",
    ]
    qa_sheet = next((p for p in qa_candidates if p.is_file()), None)

    return {
        "mp4_url": file_url(mp4_path),
        "mp4_path": str(mp4_path.relative_to(REPO_ROOT)).replace("\\", "/") if mp4_path and mp4_path.is_relative_to(REPO_ROOT) else None,
        "mp4_size_mb": _size_mb(mp4_path) if mp4_path else 0.0,
        "is_preview_only": bool(mp4_path and mp4_path.name.endswith(".preview.mp4")),
        "preview_url": file_url(preview_path) if preview_path.is_file() else None,
        "srt_url": file_url(srt_path),
        "vtt_url": vtt_url(srt_path),
        "poster_url": file_url(poster_path),
        "qa_sheet_url": file_url(qa_sheet),
    }


def scan_projects() -> list[dict[str, Any]]:
    proj_root = REPO_ROOT / "projects"
    if not proj_root.is_dir():
        return []
    projects: list[dict[str, Any]] = []
    for pjson in sorted(proj_root.glob("*/project.json")):
        pdir = pjson.parent
        slug = pdir.name
        try:
            raw = json.loads(pjson.read_text(encoding="utf-8"))
        except Exception:
            continue
        scenes = raw.get("scenes") or []
        voice = raw.get("voice")
        if isinstance(voice, str):
            voice_summary = voice
        elif isinstance(voice, dict):
            prov = voice.get("provider", "auto")
            vname = voice.get("name", "auto")
            voice_summary = f"{prov}:{vname}"
        else:
            voice_summary = "auto"

        template = str(raw.get("template") or "bespoke")
        renderer_name = str(raw.get("renderer") or "html")
        outs = _find_project_outputs(slug)
        has_film_js = (pdir / "film.js").is_file()
        has_visual_js = (pdir / "visual.js").is_file()
        has_storyboard = (pdir / "STORYBOARD.txt").is_file()

        projects.append({
            "slug": slug,
            "path": f"projects/{slug}/project.json",
            "title": raw.get("title") or slug,
            "template": template,
            "renderer": renderer_name,
            "aspect": raw.get("aspect") or "9:16",
            "fps": raw.get("fps") or 30,
            "voice": voice_summary,
            "sfx": raw.get("sfx", "studio"),
            "scene_count": len(scenes),
            "scene_kinds": [str(s.get("kind", "")) for s in scenes[:8]],
            "hook_excerpt": (scenes[0].get("narration", "")[:140] if scenes else ""),
            "has_film_js": has_film_js,
            "has_visual_js": has_visual_js,
            "has_storyboard": has_storyboard,
            "has_hook_variants": bool(raw.get("hook_variants")),
            "mtime": round(pjson.stat().st_mtime, 1),
            **outs,
        })

    # Sort: projects with rendered MP4s and bespoke/empire/max first
    def _rank(item: dict[str, Any]) -> tuple[int, int, str]:
        has_vid = 0 if (item["mp4_url"] and not item["is_preview_only"]) else (1 if item["mp4_url"] else 2)
        feat = 0 if (item["template"] == "bespoke" or item["slug"].startswith(("empire-visao", "max-", "english9", "hieu-ung"))) else 1
        return (has_vid, feat, item["slug"])

    projects.sort(key=_rank)
    return projects


def get_project_detail(slug: str) -> dict[str, Any] | None:
    pdir = (REPO_ROOT / "projects" / slug).resolve()
    try:
        pdir.relative_to((REPO_ROOT / "projects").resolve())
    except ValueError:
        return None
    pjson = pdir / "project.json"
    if not pjson.is_file():
        return None
    raw = json.loads(pjson.read_text(encoding="utf-8"))
    outs = _find_project_outputs(slug)
    extra_files: dict[str, str] = {}
    for fname in ("STORYBOARD.txt", "film.js", "visual.js", "QA.txt", "DIRECTOR.md"):
        fp = pdir / fname
        if fp.is_file():
            extra_files[fname] = fp.read_text(encoding="utf-8", errors="replace")[:12000]

    bak_p = pdir / "project.json.bak"
    has_backup = bak_p.is_file()
    backup_mtime = time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(bak_p.stat().st_mtime)) if has_backup else None

    work_dir = REPO_ROOT / "work" / slug
    composed_scenes: list[dict[str, Any]] = []
    if work_dir.is_dir():
        for idx, sc in enumerate(raw.get("scenes") or []):
            sid = str(sc.get("id") or f"s{idx + 1}")
            cands = [
                work_dir / "scenes" / f"{idx:02d}-{sid}.html",
                work_dir / f"scene-{sid}.html",
                *sorted(work_dir.glob(f"**/*{sid}*.html")),
            ]
            hit = next((c for c in cands if c.is_file()), None)
            if hit:
                composed_scenes.append({
                    "id": sid,
                    "html_path": str(hit.relative_to(REPO_ROOT)).replace("\\", "/"),
                    "html_url": file_url(hit),
                })

    snaps_dir = work_dir / "snaps"
    snaps: list[dict[str, Any]] = []
    if snaps_dir.is_dir():
        for sp in sorted(snaps_dir.glob("*.png"), key=lambda p: p.stat().st_mtime, reverse=True)[:12]:
            snaps.append({
                "name": sp.name,
                "url": file_url(sp),
                "mtime": time.strftime("%H:%M:%S", time.localtime(sp.stat().st_mtime)),
            })

    return {
        "slug": slug,
        "path": f"projects/{slug}/project.json",
        "spec": raw,
        "outputs": outs,
        "extra_files": extra_files,
        "has_backup": has_backup,
        "backup_mtime": backup_mtime,
        "composed_scenes": composed_scenes,
        "snaps": snaps,
    }


def scan_showcase() -> list[dict[str, Any]]:
    """Curated flagship showcase videos across the studio's visual modes."""
    out = REPO_ROOT / "output"
    candidates = [
        {
            "id": "zeigarnik-bespoke",
            "badge": "Bespoke AI Film · window.BF",
            "pillar": "vidgen",
            "title": "Vì sao việc làm dở luôn ám ảnh tâm trí bạn? (Hiệu ứng Zeigarnik)",
            "desc": "Đạo diễn tự do bằng `projects/hieu-ung-zeigarnik-2026/film.js`: sân khấu tối, đồng hồ/vòng tròn chạy ngầm, SFX theo từng từ nhấn.",
            "mp4": out / "hieu-ung-zeigarnik-2026.mp4",
            "srt": out / "hieu-ung-zeigarnik-2026.srt",
            "poster": None,
            "project_slug": "hieu-ung-zeigarnik-2026",
        },
        {
            "id": "empire-buoyancy",
            "badge": "Empire Giáo Dục · Motion Liên Tục",
            "pillar": "vidgen",
            "title": "Vì sao tàu thép hàng vạn tấn vẫn nổi trên mặt nước?",
            "desc": "Chuẩn chuyển động liên tục xuyên cảnh của nhánh giáo dục Empire: vật thể biến đổi theo lực đẩy Ác-si-mét khớp lời giảng.",
            "mp4": out / "final" / "empire-buoyancy-continuous" / "Empire-Tau-thep-motion-lien-tuc-v2.mp4",
            "srt": out / "final" / "empire-buoyancy-continuous" / "Empire-Tau-thep-motion-lien-tuc-v2.srt",
            "poster": out / "final" / "empire-buoyancy-continuous" / "poster.jpg",
            "project_slug": "empire-buoyancy-continuous",
        },
        {
            "id": "empire-noi-com",
            "badge": "Empire Vì Sao · Vật Lý THPT",
            "pillar": "vidgen",
            "title": "Cơm vừa chín là 'cạch'! Vì sao nồi cơm điện tự biết nhảy nút?",
            "desc": "Kết hợp kit `empire/vi-sao` + `visual.js` mô phỏng nhiệt độ Curie 103°C của đĩa từ dưới đáy nồi + kho SFX phòng thu.",
            "mp4": out / "empire - noi com.mp4" if (out / "empire - noi com.mp4").is_file() else out / "empire-visao-02-noi-com.mp4",
            "srt": out / "empire-visao-02-noi-com.srt",
            "poster": None,
            "project_slug": "empire-visao-02-noi-com",
        },
        {
            "id": "prod-ssd-hdd",
            "badge": "So Sánh A/B · Mascot Đổi Biểu Cảm",
            "pillar": "vidgen",
            "title": "SSD và HDD: Cùng lưu dữ liệu, khác cách làm",
            "desc": "Sân khấu đối đầu 2 cột cố định `compare/duo-dark` có nhân vật dẫn chuyện đổi tư thế theo cảnh và dải phụ đề trung tâm.",
            "mp4": out / "final" / "production-v2" / "release-cong-nghe-ssd-hdd.mp4",
            "srt": out / "final" / "production-v2" / "release-cong-nghe-ssd-hdd.srt",
            "poster": out / "final" / "production-v2" / "release-cong-nghe-ssd-hdd.jpg",
            "project_slug": "max-cong-nghe-ssd-hdd",
        },
        {
            "id": "prod-suez",
            "badge": "Địa Lý & Lịch Sử · Bản Đồ Zoom",
            "pillar": "vidgen",
            "title": "Kênh đào Suez: Lối tắt giữa hai biển",
            "desc": "Bản đồ thế giới tự zoom quốc gia theo mã ISO3 (`VG.map`), vẽ hải trình so sánh và các cột mốc lịch sử.",
            "mp4": out / "final" / "production-v2" / "release-dia-ly-suez.mp4",
            "srt": out / "final" / "production-v2" / "release-dia-ly-suez.srt",
            "poster": out / "final" / "production-v2" / "release-dia-ly-suez.jpg",
            "project_slug": "max-dia-ly-suez",
        },
        {
            "id": "prod-whiteboard",
            "badge": "Khoa Học · Bàn Tay Vẽ Nét",
            "pillar": "vidgen",
            "title": "Thép chìm, sao tàu thép lại nổi? (Whiteboard Hand)",
            "desc": "Bàn tay cầm bút lông di chuyển theo từng nét phác họa icon và từng chữ viết tay trên bảng trắng.",
            "mp4": out / "final" / "production-v2" / "release-khoa-hoc-tau-thep.mp4",
            "srt": out / "final" / "production-v2" / "release-khoa-hoc-tau-thep.srt",
            "poster": out / "final" / "production-v2" / "release-khoa-hoc-tau-thep.jpg",
            "project_slug": "max-khoa-hoc-tau-thep",
        },
        {
            "id": "prod-cinematic",
            "badge": "Cinematic · Sống Chậm",
            "pillar": "vidgen",
            "title": "Một chút chậm giữa ngày dài",
            "desc": "Tản văn điện ảnh nền tối phủ mờ, hạt phim nhẹ, chữ serif Playfair hai sắc độ và giọng đọc ấm.",
            "mp4": out / "final" / "production-v2" / "release-cinematic-song-cham.mp4",
            "srt": out / "final" / "production-v2" / "release-cinematic-song-cham.srt",
            "poster": out / "final" / "production-v2" / "release-cinematic-song-cham.jpg",
            "project_slug": "max-cinematic-song-cham",
        },
        {
            "id": "english9-motion",
            "badge": "Ôn Tập Tiếng Anh 9 · Song Ngữ",
            "pillar": "vidgen",
            "title": "Tiếng Anh 9 Motion + SFX Phòng Thu",
            "desc": "Bài giảng tổng hợp ngữ pháp & từ vựng có phối âm thanh hiệu ứng 48 kHz theo từng nhịp chuyển thẻ.",
            "mp4": out / "english9-motion.mp4",
            "srt": None,
            "poster": None,
            "project_slug": "english9-motion",
        },
    ]
    items: list[dict[str, Any]] = []
    for c in candidates:
        mp4: Path = c["mp4"]
        if not mp4.is_file():
            continue
        srt: Path | None = c["srt"]
        poster: Path | None = c["poster"]
        items.append({
            "id": c["id"],
            "badge": c["badge"],
            "pillar": c["pillar"],
            "title": c["title"],
            "desc": c["desc"],
            "mp4_url": file_url(mp4),
            "mp4_size_mb": _size_mb(mp4),
            "srt_url": file_url(srt) if srt and srt.is_file() else None,
            "vtt_url": vtt_url(srt) if srt and srt.is_file() else None,
            "poster_url": file_url(poster) if poster and poster.is_file() else None,
            "project_slug": c["project_slug"],
        })
    return items


_PREVIEW_URL_RE = re.compile(r"preview=(https?://\S+)")


def scan_voices() -> dict[str, Any]:
    """Scan all 48kHz clone voice profiles, A/B evaluations, and cloud/free TTS engines with direct audio previews."""
    clone_profiles: list[dict[str, Any]] = []
    voices_dir = VOICE_STUDIO_ROOT / "voices"
    if voices_dir.is_dir():
        for pjson in sorted(voices_dir.glob("*/profile.json")):
            try:
                d = json.loads(pjson.read_text(encoding="utf-8"))
            except Exception:
                continue
            vid = d.get("voice_id") or pjson.parent.name
            prompt_wav = Path(d.get("prompt_wav") or (pjson.parent / "prompt_48k.wav"))
            ref_wav = Path(d.get("reference_wav") or (pjson.parent / "reference_48k.wav"))
            notes = str(d.get("notes") or "")
            m_url = _PREVIEW_URL_RE.search(notes)
            official_demo_url = m_url.group(1).rstrip("|,)") if m_url else None
            extra = d.get("extra") if isinstance(d.get("extra"), dict) else {}
            acoustics = extra.get("acoustics") if isinstance(extra.get("acoustics"), dict) else {}
            clone_grade = str(acoustics.get("clone_grade") or "")
            disp_lower = f"{vid} {d.get('display_name') or ''}".lower()
            if "2-0" in disp_lower or "2.0" in disp_lower:
                version_tag = "2.0"
            elif "1-0" in disp_lower or "1.0" in disp_lower:
                version_tag = "1.0"
            elif "beta" in disp_lower:
                version_tag = "Beta"
            elif extra.get("vieneu_preset") or vid.startswith("vieneu"):
                version_tag = "VieNeu"
            else:
                version_tag = "Clone 48kHz"

            clone_profiles.append({
                "voice_id": vid,
                "display_name": d.get("display_name") or vid,
                "gender": d.get("gender") or "unknown",
                "accent": d.get("accent") or "Bắc",
                "version_tag": version_tag,
                "clone_grade": clone_grade,
                "sample_rate": d.get("sample_rate") or 48000,
                "prompt_duration_sec": round(float(d.get("prompt_duration_sec") or 0), 2),
                "reference_duration_sec": round(float(d.get("reference_duration_sec") or 0), 2),
                "snr_db": round(float(d.get("snr_db") or 0), 1),
                "vocal_separated": bool(d.get("vocal_separated")),
                "prompt_text": d.get("raw_transcript") or d.get("prompt_text") or "",
                "notes": notes,
                "lora_path": d.get("lora_path"),
                "prompt_audio_url": file_url(prompt_wav),
                "reference_audio_url": file_url(ref_wav),
                "official_demo_url": official_demo_url,
            })

    # Prioritize flagship voices first (`empire-nam`, `ngoc-huyen-2-0`, `ngoc-huyen-1-0`, `ngoc-huyen-beta`, named speakers, auto-*)
    def _v_rank(v: dict[str, Any]) -> tuple[int, str]:
        vid = v["voice_id"]
        if vid == "empire-nam":
            return (0, vid)
        if vid.startswith("ngoc-huyen"):
            order = {"ngoc-huyen-2-0": 1, "ngoc-huyen-1-0": 2, "ngoc-huyen-beta": 3}
            return (order.get(vid, 4), vid)
        if vid.startswith("auto-"):
            return (20, vid)
        return (10, vid)

    clone_profiles.sort(key=_v_rank)

    # Scan A/B evaluations on D:\AI\VoiceStudio\outputs
    ab_suites: list[dict[str, Any]] = []
    nh_eval_json = VOICE_STUDIO_ROOT / "outputs" / "ngoc-huyen-clone-eval" / "eval_summary.json"
    if nh_eval_json.is_file():
        try:
            nh = json.loads(nh_eval_json.read_text(encoding="utf-8"))
            nh_base = nh_eval_json.parent
            runs_out = []
            for vid, engines in (nh.get("runs") or {}).items():
                src_info = (nh.get("sources") or {}).get(vid) or {}
                for eng, cases in engines.items():
                    for cid, cdata in cases.items():
                        wav_p = nh_base / cdata.get("wav_rel", "")
                        mp3_p = nh_base / cdata.get("mp3_rel", "")
                        runs_out.append({
                            "voice_id": vid,
                            "voice_code": src_info.get("voice_code", ""),
                            "official_url": src_info.get("official_url"),
                            "engine": eng,
                            "case_id": cid,
                            "label": cdata.get("label", cid),
                            "script": cdata.get("script", ""),
                            "duration_sec": cdata.get("duration_sec", 0),
                            "mean_score": cdata.get("mean_score", 0),
                            "mean_cer": cdata.get("mean_cer", 0),
                            "audio_url": file_url(mp3_p if mp3_p.is_file() else wav_p),
                            "wav_url": file_url(wav_p),
                        })
            ab_suites.append({
                "id": "ngoc-huyen-clone-eval",
                "title": "Đối Chiếu 3 Phiên Bản Ngọc Huyền (2.0 vs 1.0 vs Beta) × 2 Engine 48kHz",
                "subtitle": "Tách biệt rõ từng mã giọng gốc (24k-st / 48k-fhg / 24k-stl) kèm link mẫu chính thức và bản clone 48kHz thực tế.",
                "standalone_html_url": file_url(nh_base / "index.html"),
                "items": runs_out,
            })
        except Exception:
            pass

    emp_ab_json = VOICE_STUDIO_ROOT / "outputs" / "ab-empire-nam-v2" / "ab_results.json"
    if emp_ab_json.is_file():
        try:
            eab = json.loads(emp_ab_json.read_text(encoding="utf-8"))
            ebase = emp_ab_json.parent
            runs_out = []
            for case in eab.get("cases") or []:
                for eng, rdata in (case.get("runs") or {}).items():
                    wav_p = ebase / rdata.get("wav", "")
                    mp3_p = ebase / rdata.get("mp3", "")
                    runs_out.append({
                        "voice_id": "empire-nam",
                        "voice_code": "empire-reference",
                        "official_url": file_url(ebase / "reference_prompt.wav"),
                        "engine": eng,
                        "case_id": case.get("id", ""),
                        "label": case.get("label", ""),
                        "script": case.get("script", ""),
                        "duration_sec": rdata.get("duration", 0),
                        "mean_score": rdata.get("mean_score", 0),
                        "mean_cer": rdata.get("mean_cer", 0),
                        "audio_url": file_url(mp3_p if mp3_p.is_file() else wav_p),
                        "wav_url": file_url(wav_p),
                    })
            ab_suites.append({
                "id": "ab-empire-nam-v2",
                "title": "Bảng Đấu A/B Giọng Empire Host Nam: VoxCPM2 vs VieNeu-TTS v3 Turbo",
                "subtitle": "Kiểm tra trên 3 bài chuẩn: Thuần Việt 6 thanh điệu, Công thức Toán–Lý THPT (<math>b² - 4ac</math>) và Song ngữ Anh–Việt.",
                "standalone_html_url": file_url(ebase / "index.html"),
                "items": runs_out,
            })
        except Exception:
            pass

    # The bundled samples work on a fresh checkout, before any local renders.
    v_samples_dir = REPO_ROOT / "assets" / "voice-samples"
    emp_v_ab_dir = REPO_ROOT / "output" / "final" / "empire-voice-ab"
    tts_catalog = [
        {
            "provider": "edge",
            "title": "Microsoft Edge Neural TTS (Miễn phí 0đ · Có mốc từng từ)",
            "requires_key": None,
            "voices": [
                {
                    "id": "hoaimy",
                    "full_id": "vi-VN-HoaiMyNeural",
                    "desc": EDGE_VI_VOICES.get("hoaimy", "Nữ miền Nam, tự nhiên, rõ ràng"),
                    "sample_url": file_url(emp_v_ab_dir / "edge-hoaimy-fast.mp3") or file_url(v_samples_dir / "edge-hoaimy-du-phong.mp3"),
                    "sample_note": "Mẫu nghe trực tiếp trên máy (vi-VN-HoaiMyNeural)",
                },
                {
                    "id": "namminh",
                    "full_id": "vi-VN-NamMinhNeural",
                    "desc": EDGE_VI_VOICES.get("namminh", "Nam miền Bắc, trầm vừa, hợp tin tức/công nghệ"),
                    "sample_url": file_url(REPO_ROOT / "output" / "final" / "birthday-voice-free-20261025" / "D-nam-nhanh-ro.mp3"),
                    "sample_note": "Mẫu nghe trực tiếp trên máy (vi-VN-NamMinhNeural)",
                },
            ],
        },
        {
            "provider": "gemini",
            "title": "Google Gemini Flash TTS (Cần GEMINI_API_KEY · Hỗ trợ chỉ dẫn cảm xúc `style`)",
            "requires_key": "GEMINI_API_KEY",
            "voices": [
                {
                    "id": "empire-host-nu",
                    "full_id": "voice_w456lqj5k2e9",
                    "desc": "Thiết kế riêng · Empire Host Nữ (Gemini 3.8 Flash TTS)",
                    "sample_url": file_url(emp_v_ab_dir / "empire-host-nu.mp3"),
                    "sample_note": "Mẫu nghe trực tiếp vòng 2 (gemini-3.8-flash-tts)",
                },
                {
                    "id": "empire-host-nam",
                    "full_id": "voice_5ww5bfb47o5b",
                    "desc": "Thiết kế riêng · Empire Host Nam (Gemini 3.8 Flash TTS)",
                    "sample_url": file_url(emp_v_ab_dir / "empire-host-nam.mp3"),
                    "sample_note": "Mẫu nghe trực tiếp vòng 2 (gemini-3.8-flash-tts)",
                },
                {
                    "id": "vi-vn-tutor-1",
                    "full_id": "vi-vn-tutor-1",
                    "desc": "Giọng Việt bản địa · Nữ 'giáo sư' năng lượng, nhanh, rõ",
                    "sample_url": file_url(emp_v_ab_dir / "vi-vn-tutor-1.mp3"),
                    "sample_note": "Mẫu nghe trực tiếp vòng 2 (gemini-3.8-flash-tts)",
                },
                {
                    "id": "vi-vn-tutor-8",
                    "full_id": "vi-vn-tutor-8",
                    "desc": "Giọng Việt bản địa · Nữ 22 tuổi, tự tin, sáng rõ",
                    "sample_url": file_url(emp_v_ab_dir / "vi-vn-tutor-8.mp3"),
                    "sample_note": "Mẫu nghe trực tiếp vòng 2 (gemini-3.8-flash-tts)",
                },
                {
                    "id": "Aoede",
                    "full_id": "Aoede",
                    "desc": "Gemini Aoede (Nữ ấm · lưu ý là giọng đa ngữ đọc tiếng Việt)",
                    "sample_url": file_url(v_samples_dir / "gemini-aoede-nu.mp3"),
                    "sample_note": "Mẫu đối chiếu Aoede trên máy",
                },
                {
                    "id": "Charon",
                    "full_id": "Charon",
                    "desc": "Gemini Charon (Nam trầm · hợp bản đồ/lịch sử/so sánh)",
                    "sample_url": file_url(v_samples_dir / "gemini-charon-nam.mp3"),
                    "sample_note": "Mẫu đối chiếu Charon trên máy",
                },
            ],
            "all_preset_names": list(GEMINI_VOICES),
        },
        {
            "provider": "fpt",
            "title": "FPT.AI TTS Tiếng Việt Vùng Miền (Cần FPT_API_KEY)",
            "requires_key": "FPT_API_KEY",
            "voices": [
                {"id": k, "full_id": k, "desc": desc, "sample_url": None, "sample_note": "Nghe thử tại console.fpt.ai (chọn đúng tên giọng)"}
                for k, desc in FPT_VOICES.items()
            ],
        },
        {
            "provider": "openai",
            "title": "OpenAI gpt-4o-mini-tts (Cần OPENAI_API_KEY · Đã loại `marin` realtime 03/11)",
            "requires_key": "OPENAI_API_KEY",
            "voices": [
                {"id": v, "full_id": v, "desc": f"OpenAI {v} (Kiểm phát âm thuần Việt trước khi dùng bản dài)", "sample_url": None, "sample_note": "Dùng lệnh `vidgen tts` với OPENAI_API_KEY để xuất mẫu kiểm tra"}
                for v in OPENAI_VOICES
            ],
        },
    ]

    loras: list[dict[str, str]] = []
    loras_dir = VOICE_STUDIO_ROOT / "loras"
    if _safe_exists(loras_dir):
        try:
            for lp in sorted(loras_dir.iterdir()):
                if lp.is_dir() or lp.suffix.lower() in {".safetensors", ".pt", ".bin"}:
                    loras.append({"name": lp.name, "path": str(lp)})
        except OSError:
            pass

    recent_takes: list[dict[str, Any]] = []
    vs_out_dir = VOICE_STUDIO_ROOT / "outputs"
    if _safe_exists(vs_out_dir):
        try:
            cand_dirs = sorted(
                [p for p in vs_out_dir.iterdir() if p.is_dir()],
                key=lambda p: p.stat().st_mtime,
                reverse=True,
            )[:18]
            for od in cand_dirs:
                wavs = [w for w in od.glob("*.wav") if not w.name.startswith("reference")]
                mp3s = list(od.glob("*.mp3"))
                main_aud = next((w for w in wavs if "master" in w.name or "voice" in w.name or "final" in w.name), None)
                if not main_aud:
                    main_aud = (mp3s or wavs or [None])[0]
                if not main_aud or not main_aud.is_file():
                    continue
                rev_html = next(iter(od.glob("*.html")), None)
                srt_f = next(iter(od.glob("*.srt")), None)
                recent_takes.append({
                    "id": od.name,
                    "title": od.name,
                    "audio_url": file_url(main_aud),
                    "srt_url": file_url(srt_f) if srt_f else None,
                    "review_html_url": file_url(rev_html) if rev_html else None,
                    "size_mb": _size_mb(main_aud),
                    "mtime": time.strftime("%Y-%m-%d %H:%M", time.localtime(main_aud.stat().st_mtime)),
                })
                if len(recent_takes) >= 12:
                    break
        except OSError:
            pass

    return {
        "clone_count": len(clone_profiles),
        "clone_profiles": clone_profiles,
        "loras": loras,
        "recent_takes": recent_takes,
        "ab_suites": ab_suites,
        "tts_catalog": tts_catalog,
        "empire_voice_ab_html": file_url(emp_v_ab_dir / "index.html"),
    }


LUT_METADATA: dict[str, dict[str, str]] = {
    "clean-crisp-edu": {
        "title": "Clean Crisp Edu",
        "css_filter": "contrast(1.06) saturate(1.10) brightness(1.03)",
        "swatch": "linear-gradient(135deg, #f8fafc 0%, #38bdf8 55%, #0f172a 100%)",
        "desc": "Sáng trong, rõ nét phấn/bảng và da mặt tự nhiên — mặc định cho bài giảng giáo dục Empire.",
    },
    "vibrant-tiktok-pop": {
        "title": "Vibrant TikTok Pop",
        "css_filter": "contrast(1.12) saturate(1.26) brightness(1.02)",
        "swatch": "linear-gradient(135deg, #f59e0b 0%, #ec4899 50%, #6366f1 100%)",
        "desc": "Đẩy độ bão hoà và tương phản năng lượng cao kiểu Hormozi / creator nói trực diện.",
    },
    "moody-dan-koe": {
        "title": "Moody Minimal Dark",
        "css_filter": "contrast(1.16) saturate(0.76) brightness(0.92)",
        "swatch": "linear-gradient(135deg, #090d16 0%, #334155 60%, #94a3b8 100%)",
        "desc": "Hạ bão hoà sang trọng, dải tối sâu cho bình luận triết lý / tư duy hệ thống kiểu Dan Koe.",
    },
    "kodak-warm-film": {
        "title": "Kodak 2383 Warm Film",
        "css_filter": "contrast(1.08) sepia(0.18) saturate(1.12)",
        "swatch": "linear-gradient(135deg, #78350f 0%, #d97706 52%, #fef3c7 100%)",
        "desc": "Màu phim tài liệu ấm áp kiểu Vox Explainer / kể chuyện lịch sử & văn hoá.",
    },
    "cinema-teal-orange": {
        "title": "Cinema Teal & Orange",
        "css_filter": "contrast(1.15) saturate(1.18) hue-rotate(-6deg)",
        "swatch": "linear-gradient(135deg, #0f766e 0%, #0f172a 48%, #ea580c 100%)",
        "desc": "Tách vùng tối xanh cổ vịt và vùng da cam ấm chuẩn điện ảnh / B-roll Higgsfield.",
    },
    "vintage-halation-soft": {
        "title": "Vintage Halation Soft",
        "css_filter": "contrast(0.97) sepia(0.22) brightness(1.04) saturate(0.92)",
        "swatch": "linear-gradient(135deg, #fde68a 0%, #fda4af 52%, #475569 100%)",
        "desc": "Mềm vùng sáng, hơi thở hoài niệm cho vlog, tản văn sống chậm và hồi ức.",
    },
}

CAPTION_STYLES: list[dict[str, str]] = [
    {"id": "tiktok-pop", "title": "TikTok Pop", "sample": "TỪ KHOÁ NẢY SÁNG", "desc": "Chữ trắng viền đen dày, từ đang đọc phóng nhẹ và tô màu nổi bật — dễ đọc trên mọi nền."},
    {"id": "neon-glow", "title": "Neon Glow", "sample": "ÁNH SÁNG ĐIỆN QUANG", "desc": "Hào quang phát sáng mềm quanh từ đang nói — rất bắt mắt trên nền tối / công nghệ / hook."},
    {"id": "hormozi", "title": "Hormozi Bold", "sample": "GIỮ CHÂN 3 GIÂY ĐẦU", "desc": "In hoa siêu đậm, đổi màu vàng/xanh lá theo cụm nhịp nhanh cho talking-head."},
    {"id": "empire-clean", "title": "Empire Clean", "sample": "Lực đẩy Ác-si-mét", "desc": "Gọn sạch chuẩn học thuật, giữ nguyên hoa/thường cho công thức và thuật ngữ giáo khoa."},
    {"id": "karaoke", "title": "Karaoke Sweep", "sample": "Quét màu từng chữ mượt", "desc": "Quét màu liên tục theo mốc mili-giây từng từ của Whisper / Edge."},
    {"id": "dan-koe", "title": "Dan Koe Minimal", "sample": "ít chữ nhưng thấm sâu.", "desc": "Chữ mảnh tinh tế đặt thoáng trên nền tối trầm, không viền thô."},
    {"id": "box-pill", "title": "Vox Box Pill", "sample": "Hộp mờ kiểu phóng sự", "desc": "Nền thẻ bo góc bán trong suốt giúp đọc rõ trên cảnh quay nhiều chi tiết."},
]


def scan_edit_studio() -> dict[str, Any]:
    cat = AssetCatalog(REPO_ROOT)
    sfx_list = [
        {
            "id": s.id,
            "category": s.category,
            "duration": round(s.duration, 2),
            "peak_db": s.peak_db,
            "gain": s.default_gain,
            "tags": list(s.tags),
            "desc": s.use_case_vi,
            "license": s.license,
            "source": s.source,
            "url": file_url(s.path),
        }
        for s in cat.list_sfx()
    ]

    luts = []
    for lp in cat.list_luts():
        meta = LUT_METADATA.get(lp.stem, {})
        luts.append({
            "id": lp.stem,
            "filename": lp.name,
            "title": meta.get("title") or lp.stem,
            "css_filter": meta.get("css_filter", "none"),
            "swatch": meta.get("swatch", "linear-gradient(135deg,#334155,#0f172a)"),
            "desc": meta.get("desc", "3D Color LUT 33×33×33 (.cube) dùng cho FFmpeg, CapCut và Premiere."),
            "url": file_url(lp),
        })

    profiles = [
        {"id": pid, **pdata}
        for pid, pdata in cat.profiles.items()
    ]

    overlays_dir = REPO_ROOT / "assets" / "overlays"
    overlays = []
    if overlays_dir.is_dir():
        for op in sorted(overlays_dir.iterdir()):
            if op.is_file() and op.suffix.lower() in {".png", ".mp4", ".mov", ".webm"}:
                overlays.append({
                    "name": op.name,
                    "kind": "video" if op.suffix.lower() in {".mp4", ".mov", ".webm"} else "image",
                    "size_mb": _size_mb(op),
                    "url": file_url(op),
                })

    music_dir = REPO_ROOT / "assets" / "music"
    music = []
    if music_dir.is_dir():
        for mp in sorted(music_dir.iterdir()):
            if mp.is_file() and mp.suffix.lower() in {".mp3", ".wav", ".m4a", ".ogg"}:
                music.append({
                    "name": mp.name,
                    "size_mb": _size_mb(mp),
                    "url": file_url(mp),
                })

    # Available source videos in `work/hub-uploads/`, `work/fetched/`, and `output/` for quick testing in Edit Studio
    source_videos: list[dict[str, Any]] = []
    for sub_label, vdir in (("[Đã tải lên]", REPO_ROOT / "work" / "hub-uploads"), ("[Tải từ URL]", REPO_ROOT / "work" / "fetched")):
        if vdir.is_dir():
            for up in sorted(vdir.glob("*"), key=lambda p: p.stat().st_mtime, reverse=True):
                if up.is_file() and up.suffix.lower() in {".mp4", ".mov", ".mkv", ".webm"}:
                    source_videos.append({
                        "label": f"{sub_label} {up.name} ({_size_mb(up)} MB)",
                        "path": str(up.relative_to(REPO_ROOT)).replace("\\", "/"),
                        "size_mb": _size_mb(up),
                        "url": file_url(up),
                    })

    out_dir = REPO_ROOT / "output"
    if out_dir.is_dir():
        for vp in sorted(out_dir.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)[:45]:
            if vp.name.endswith(".judge.mp4"):
                continue
            source_videos.append({
                "label": f"output/{vp.name} ({_size_mb(vp)} MB)",
                "path": f"output/{vp.name}",
                "size_mb": _size_mb(vp),
                "url": file_url(vp),
            })

    exports_dir = REPO_ROOT / "exports"
    exports_list = []
    if exports_dir.is_dir():
        for ep in sorted(exports_dir.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True)[:20]:
            exports_list.append({
                "name": ep.name,
                "kind": "dir" if ep.is_dir() else ep.suffix.lstrip("."),
                "url": file_url(ep) if ep.is_file() else None,
            })

    return {
        "sfx_count": len(sfx_list),
        "sfx_categories": cat.categories,
        "sfx": sfx_list,
        "luts": luts,
        "profiles": profiles,
        "caption_styles": CAPTION_STYLES,
        "overlays": overlays,
        "safezone_overlay_url": file_url(overlays_dir / "tiktok-safe-zone-1080x1920.png"),
        "audition_html_url": file_url(REPO_ROOT / "assets" / "sfx" / "audition.html"),
        "music": music,
        "source_videos": source_videos,
        "exports": exports_list,
    }


PRO_EDIT_ARCHETYPES: list[dict[str, Any]] = [
    {
        "id": "claude-hud-tech",
        "title": "Claude Programmatic HUD & Frosted Counter",
        "engine_badge": "Claude Code VFX",
        "profile": "claude-hud-tech",
        "reframe": "cover",
        "lut": "clean-crisp-edu",
        "caption_style": "neon-glow",
        "vfx_stack": ["hud_track", "counter_card", "rgb_glitch", "freeze_cutout"],
        "best_for": "Review công nghệ, tài chính, săn sale, phân tích số liệu kiểu Devin Jatho / Iman Gadzhi",
        "desc": "Khung ngắm AI bám chuyển động chủ thể (u2netp.onnx), thẻ kính mờ GaussianBlur đếm số tăng dần kèm biểu đồ Sparkline và chuyển cảnh tách kênh màu RGB.",
    },
    {
        "id": "katana-velocity",
        "title": "Higgsfield Katana Velocity & Action Drop",
        "engine_badge": "Katana + VFX",
        "profile": "katana-velocity",
        "reframe": "cover",
        "lut": "cinema-teal-orange",
        "caption_style": "hormozi",
        "vfx_stack": ["fast_in_slow", "impact_shake", "hud_track", "freeze_cutout"],
        "best_for": "Ô tô, thể thao, highlight sự kiện, chuyển động năng lượng cao",
        "desc": "Biến tốc mượt 2.4x vút thẳng vào Slow-Mo 0.55x ngay nhịp Bass Drop, rung chấn máy quay, tách chủ thể và phủ màu điện ảnh Teal & Orange.",
    },
    {
        "id": "scrapbook-paparazzi",
        "title": "Y2K Paparazzi Cutout & Mixed-Media Zine",
        "engine_badge": "AI Cutout + Zine",
        "profile": "scrapbook-paparazzi",
        "reframe": "scrapbook",
        "lut": "kodak-warm-film",
        "caption_style": "box-pill",
        "vfx_stack": ["freeze_cutout", "scrapbook", "impact_shake", "rgb_glitch"],
        "best_for": "Dance, thời trang, văn hoá đại chúng, lưu trữ khoảnh khắc & câu chốt Hot-Take",
        "desc": "Đặt khung Polaroid dán băng keo Washi trên giấy nhám lưới chấm; đứng hình tách người viền giấy trắng + 2 bóng nhân bản Neon + flash máy ảnh.",
    },
    {
        "id": "hook-behind-story",
        "title": "Non-Linear Story Cut & 3D Text Behind Person",
        "engine_badge": "Claude Story + Cutout",
        "profile": "vox-explainer",
        "reframe": "cover",
        "lut": "cinema-teal-orange",
        "caption_style": "neon-glow",
        "vfx_stack": ["hook_behind", "split_top_broll", "callouts"],
        "best_for": "Podcast, phỏng vấn nghề, kể chuyện phi tuyến, bài học chuyên sâu",
        "desc": "Đảo đoạn cao trào lên 3s đầu, đặt tiêu đề lớn phát sáng sau lưng người nói (u2netp.onnx), đắp B-Roll split_top giữ trọn mặt người nói nửa dưới.",
    },
    {
        "id": "higgsfield-cinema-broll",
        "title": "Higgsfield Cinema Studio v4 + Image-First I2V",
        "engine_badge": "Higgsfield Cinema v4",
        "profile": "higgsfield-cinema-hook",
        "reframe": "cover",
        "lut": "cinema-teal-orange",
        "caption_style": "karaoke",
        "vfx_stack": ["slot_00_hook", "dop_camera", "35mm_anamorphic", "pip_card"],
        "best_for": "Phim ngắn giải thích, B-Roll điện ảnh xoá các đoạn nói tĩnh > 4 giây",
        "desc": "Tự dò vùng hình tĩnh > 4s, trích Keyframe gốc 0đ và biên dịch bộ tham số DoP / Soul / Seedance / Kling (17 chuyển động máy, 8 ống kính, 5 Katana VFX).",
    },
    {
        "id": "katana-pacing-clone",
        "title": "Katana Reference Pacing-Clone 1:1 (Offline 0đ)",
        "engine_badge": "Katana Clone",
        "profile": "katana-velocity",
        "reframe": "cover",
        "lut": "cinema-teal-orange",
        "caption_style": "hormozi",
        "vfx_stack": ["scdet_beat_clone", "fast_in_slow", "impact_shake"],
        "best_for": "Sao chép cấu trúc nhịp cắt & điểm rơi âm nhạc từ 1 video triệu view có sẵn",
        "desc": "Đo tự động toàn bộ vết cắt cảnh (scdet) và đỉnh phách (BeatPeak) từ video mẫu để áp tỷ lệ 1:1 sang kho clip thô của bạn.",
    },
]

_CURATED_PRO_OUTPUTS: dict[str, dict[str, str]] = {
    "edit-studio-iphone-air-20-trieu-devin-jatho-hud-edit": {
        "pro_mp4": "output/heavy-2-vatvo-claude-hud.mp4",
        "compare_mp4": "output/heavy-2-vatvo-compare-ab.mp4",
        "safezone_jpg": "output/heavy-2-vatvo-claude-hud.safezone.jpg",
        "hero_frame": "output/heavy-2-vatvo-hook-frame.jpg",
        "review_html": "output/heavy-2-vatvo-claude-hud.review.html",
        "note": "Mẫu phân tích chuẩn Claude Code Programmatic UI & HUD (kiểu Devin Jatho / Iman Gadzhi): cắt phi tuyến 6 đoạn + HUD bám chủ thể + Freeze Cutout + 2 thẻ kính mờ đếm số 32M -> 20M Đ.",
    },
    "edit-studio-bugatti-chiron-katana-velocity-edit": {
        "pro_mp4": "output/heavy-1-bugatti-katana-velocity.mp4",
        "compare_mp4": "output/heavy-1-bugatti-compare-ab.mp4",
        "safezone_jpg": "output/heavy-1-bugatti-katana-velocity.safezone.jpg",
        "hero_frame": "output/heavy-1-bugatti-hud-frame.jpg",
        "review_html": "output/heavy-1-bugatti-katana-velocity.review.html",
        "note": "Mẫu phân tích chuẩn Higgsfield Katana Velocity: zoom 1.34x cắt viền đen 2.35:1, biến tốc 2.4x -> 0.55x ngay nhịp drop, HUD Telemetry 1,500 HP + Shake + Glitch + Freeze Cutout.",
    },
    "edit-studio-mt-pop-vn-dance-archive": {
        "pro_mp4": "output/heavy-3-mtpop-scrapbook.mp4",
        "compare_mp4": "output/heavy-3-mtpop-compare-ab.mp4",
        "safezone_jpg": "output/heavy-3-mtpop-scrapbook.safezone.jpg",
        "hero_frame": "output/heavy-3-mtpop-paparazzi-frame.jpg",
        "review_html": "output/heavy-3-mtpop-scrapbook.review.html",
        "note": "Mẫu phân tích chuẩn Y2K Paparazzi Cutout & Scrapbook Zine: khung Polaroid dán băng keo Washi + AI tách người bao viền giấy trắng + bóng Neon + tiếng màn trập liên thanh.",
    },
    "edit-studio-vietcetera-10000h-wedding-planner-pro-edit": {
        "pro_mp4": "output/vietcetera-edit-studio-pro.mp4",
        "compare_mp4": "output/vietcetera-compare-ab.mp4",
        "safezone_jpg": "output/vietcetera-edit-studio-pro.safezone.jpg",
        "hero_frame": "output/vietcetera-compare-ab-hook.jpg",
        "review_html": "output/vietcetera-edit-studio-pro.review.html",
        "note": "Mẫu phân tích chuẩn Kể chuyện phi tuyến & Chữ 3D sau lưng người nói ('NGHỀ THỢ ĐỤNG') + khóa từ mượn 'wedding planner' bằng --script + 2 khe B-Roll split_top giữ mặt 50% dưới.",
    },
}


def _resolve_pro_project_media(folder: Path, proj_title: str, source_str: str, repo_base: Path = REPO_ROOT) -> dict[str, Any]:
    fid = folder.name
    curated = _CURATED_PRO_OUTPUTS.get(fid, {})
    out_dir = repo_base / "output"

    slug_part = fid
    for pref in ("edit-studio-", "katana-"):
        if slug_part.startswith(pref):
            slug_part = slug_part[len(pref):]
            break

    pro_candidates: list[Path] = []
    if curated.get("pro_mp4"):
        pro_candidates.append(repo_base / curated["pro_mp4"])
    pro_candidates.extend([
        out_dir / f"{slug_part}-pro.mp4",
        out_dir / f"{slug_part}.mp4",
        out_dir / f"{slug_part}-pro.preview.mp4",
        out_dir / f"{slug_part}.preview.mp4",
    ])
    pro_mp4 = next((p for p in pro_candidates if _safe_is_file(p)), None)

    cmp_candidates: list[Path] = []
    if curated.get("compare_mp4"):
        cmp_candidates.append(repo_base / curated["compare_mp4"])
    if pro_mp4:
        cmp_candidates.append(out_dir / f"{pro_mp4.stem}-compare-ab.mp4")
    cmp_candidates.append(out_dir / f"{slug_part}-compare-ab.mp4")
    cmp_mp4 = next((p for p in cmp_candidates if _safe_is_file(p)), None)

    sz_candidates: list[Path] = []
    if curated.get("safezone_jpg"):
        sz_candidates.append(repo_base / curated["safezone_jpg"])
    if pro_mp4:
        sz_candidates.append(pro_mp4.with_suffix(".safezone.jpg"))
    sz_jpg = next((p for p in sz_candidates if _safe_is_file(p)), None)

    rev_candidates: list[Path] = []
    if curated.get("review_html"):
        rev_candidates.append(repo_base / curated["review_html"])
    if pro_mp4:
        rev_candidates.append(pro_mp4.with_suffix(".review.html"))
    rev_html = next((p for p in rev_candidates if _safe_is_file(p)), None)

    hero_img = (repo_base / curated["hero_frame"]) if curated.get("hero_frame") and _safe_is_file(repo_base / curated["hero_frame"]) else sz_jpg

    raw_p = Path(source_str) if source_str else None
    if raw_p and not raw_p.is_absolute():
        raw_p = repo_base / raw_p
    raw_ok = raw_p if (raw_p and _safe_is_file(raw_p)) else None

    def _rel(p: Path | None) -> str | None:
        if not p:
            return None
        try:
            return p.resolve().relative_to(repo_base.resolve()).as_posix()
        except ValueError:
            return str(p)

    return {
        "pro_mp4_url": file_url(pro_mp4),
        "pro_mp4_rel": _rel(pro_mp4),
        "raw_mp4_url": file_url(raw_ok),
        "raw_mp4_rel": _rel(raw_ok),
        "compare_mp4_url": file_url(cmp_mp4),
        "safezone_jpg_url": file_url(sz_jpg),
        "hero_frame_url": file_url(hero_img),
        "review_html_url": file_url(rev_html),
        "is_case_study": fid in _CURATED_PRO_OUTPUTS,
        "case_study_note": curated.get("note", ""),
    }


def compute_pro_edit_warnings(proj: Any) -> list[str]:
    """Check upper-screen graphic collisions per `heavy-viral-styles-2026.md` Rule 1."""
    windows: list[tuple[float, float, str]] = []
    if getattr(proj, "hook_behind_text", "").strip():
        windows.append((0.0, 2.4, f"hook_behind ('{proj.hook_behind_text}')"))
    for c in getattr(proj, "callouts", []) or []:
        t0 = float(getattr(c, "timeline_start", 0.0))
        t1 = t0 + float(getattr(c, "duration", 2.4))
        windows.append((t0, t1, f"callout '{getattr(c, 'title', '') or 'thẻ chữ'}'"))
    for v in getattr(proj, "vfx_cues", []) or []:
        eff = getattr(v, "effect", "")
        if eff in ("hud_track", "counter_card", "freeze_cutout"):
            t0 = float(getattr(v, "time", 0.0))
            t1 = t0 + float(getattr(v, "duration", 1.0))
            lbl = getattr(v, "title", "") or eff
            windows.append((t0, t1, f"{eff} ('{lbl}')"))

    windows.sort(key=lambda x: x[0])
    warnings: list[str] = []
    for i in range(len(windows)):
        a0, a1, albl = windows[i]
        for j in range(i + 1, len(windows)):
            b0, b1, blbl = windows[j]
            if b0 < a1 - 0.08 and a0 < b1 - 0.08:
                warnings.append(
                    f"Trùng lớp đồ hoạ nửa trên màn hình ({max(a0, b0):.2f}s–{min(a1, b1):.2f}s): {albl} đè thời gian với {blbl}."
                )
    return warnings


def scan_higgsfield_catalog() -> dict[str, Any]:
    from vidgen import providers

    return {
        "hf_key_ready": bool(providers.higgsfield_auth_header()),
        "fal_key_ready": bool(env.get("FAL_KEY")),
        "video_models": [
            {"id": k, "endpoint": v}
            for k, v in providers.HIGGSFIELD_VIDEO_MODELS.items()
        ],
        "image_models": [
            {"id": k, "endpoint": v}
            for k, v in providers.HIGGSFIELD_IMAGE_MODELS.items()
        ],
        "cameras": [
            {"id": k, "desc": v}
            for k, v in providers.CAMERA_PRESETS.items()
        ],
        "optics": [
            {"id": k, "desc": v}
            for k, v in providers.OPTICS_PRESETS.items()
        ],
        "soul_presets": [
            {"id": k, "desc": v}
            for k, v in providers.SOUL_PRESETS.items()
        ],
        "katana_presets": sorted(providers.KATANA_PRESETS),
    }


def scan_pro_edit(work_root: Path | None = None) -> dict[str, Any]:
    from edit_studio import timeline

    wroot = (work_root or (REPO_ROOT / "work")).resolve()
    repo_base = wroot.parent if wroot.name == "work" else REPO_ROOT
    projects: list[dict[str, Any]] = []

    if _safe_exists(wroot):
        cand_dirs: list[Path] = []
        for pat in ("edit-studio-*", "katana-*"):
            cand_dirs.extend([d for d in wroot.glob(pat) if d.is_dir()])

        def _sort_key(d: Path) -> tuple[int, float]:
            curated_rank = 0 if d.name in _CURATED_PRO_OUTPUTS else 1
            try:
                mt = -(d / "edit-project.json").stat().st_mtime
            except OSError:
                mt = 0.0
            return (curated_rank, mt)

        for folder in sorted(cand_dirs, key=_sort_key):
            pjson = folder / "edit-project.json"
            if not _safe_is_file(pjson):
                continue
            try:
                raw = json.loads(pjson.read_text(encoding="utf-8"))
                proj = timeline.EditProject.from_dict(raw)
            except Exception:
                continue
            media = _resolve_pro_project_media(folder, proj.title, proj.source, repo_base=repo_base)
            vfx_types: list[str] = []
            for v in proj.vfx_cues:
                if v.effect not in vfx_types:
                    vfx_types.append(v.effect)
            if any(s.speed_ramp != "none" for s in proj.segments) and "speed_ramp" not in vfx_types:
                vfx_types.append("speed_ramp")
            if proj.hook_behind_text and "hook_behind" not in vfx_types:
                vfx_types.insert(0, "hook_behind")

            projects.append({
                "id": folder.name,
                "json_rel_path": f"work/{folder.name}/edit-project.json",
                "title": proj.title,
                "profile": proj.profile,
                "aspect": proj.aspect,
                "reframe": proj.reframe,
                "lut": proj.lut,
                "caption_style": proj.caption_style,
                "hook_behind_text": proj.hook_behind_text,
                "original_duration": round(proj.original_duration, 2),
                "edited_duration": round(proj.edited_duration, 2),
                "saved_pct": proj.saved_pct,
                "segments_count": len(proj.segments),
                "vfx_count": len(proj.vfx_cues),
                "callouts_count": len(proj.callouts),
                "brolls_count": len(proj.brolls),
                "layers_count": len(proj.vfx_cues) + len(proj.callouts) + len(proj.brolls) + (1 if proj.hook_behind_text else 0),
                "sfx_count": len(proj.sfx_cues),
                "vfx_types": vfx_types,
                "has_backup": _safe_is_file(folder / "edit-project.json.bak"),
                "has_broll_plan": _safe_is_file(folder / "broll-plan" / "broll-plan.json"),
                **media,
            })

    return {
        "archetypes": PRO_EDIT_ARCHETYPES,
        "projects": projects,
        "higgsfield": scan_higgsfield_catalog(),
    }


def get_pro_edit_detail(proj_id: str, work_root: Path | None = None) -> dict[str, Any] | None:
    from edit_studio import beats, timeline

    clean_id = (proj_id or "").strip().strip("/\\")
    if not clean_id or ".." in clean_id or "/" in clean_id or "\\" in clean_id:
        return None
    wroot = (work_root or (REPO_ROOT / "work")).resolve()
    repo_base = wroot.parent if wroot.name == "work" else REPO_ROOT
    folder = (wroot / clean_id).resolve()
    try:
        folder.relative_to(wroot)
    except ValueError:
        return None
    pjson = folder / "edit-project.json"
    if not _safe_is_file(pjson):
        return None
    raw = json.loads(pjson.read_text(encoding="utf-8"))
    proj = timeline.EditProject.from_dict(raw)
    starts = proj.segment_timeline_starts()
    dur = max(0.2, proj.edited_duration)
    vis_events = [
        *starts,
        *[b.timeline_start for b in proj.brolls],
        *[b.timeline_start + b.duration for b in proj.brolls],
        *[v.time for v in proj.vfx_cues],
        *[c.timeline_start for c in proj.callouts],
    ]
    dead_zones = beats.find_visual_fatigue_windows(dur, vis_events, max_static_seconds=4.0)
    warnings = compute_pro_edit_warnings(proj)
    media = _resolve_pro_project_media(folder, proj.title, proj.source, repo_base=repo_base)

    broll_plan_data: dict[str, Any] | None = None
    bp_file = folder / "broll-plan" / "broll-plan.json"
    if _safe_is_file(bp_file):
        try:
            bp_raw = json.loads(bp_file.read_text(encoding="utf-8"))
            for sl in bp_raw.get("slots", []):
                kf = sl.get("keyframe_path")
                sl["keyframe_url"] = file_url(kf) if kf else None
            bp_raw["storyboard_md_url"] = file_url(folder / "broll-plan" / "BROLL-STORYBOARD.md")
            broll_plan_data = bp_raw
        except Exception:
            broll_plan_data = None

    bak_path = folder / "edit-project.json.bak"
    proj_dict = proj.to_dict()
    if raw.get("source_srt"):
        proj_dict["source_srt"] = raw["source_srt"]
    if "auto_focus" in raw:
        proj_dict["auto_focus"] = bool(raw["auto_focus"])

    return {
        "id": folder.name,
        "json_rel_path": f"work/{folder.name}/edit-project.json",
        "project": proj_dict,
        "segment_starts": starts,
        "dead_zones": [[round(w0, 2), round(w1, 2)] for w0, w1 in dead_zones],
        "warnings": warnings,
        "has_backup": _safe_is_file(bak_path),
        "backup_mtime": time.strftime("%Y-%m-%d %H:%M", time.localtime(bak_path.stat().st_mtime)) if _safe_is_file(bak_path) else None,
        "broll_plan": broll_plan_data,
        **media,
    }


def _parse_frontmatter(md_path: Path) -> tuple[str, str]:
    txt = md_path.read_text(encoding="utf-8", errors="replace")
    name = md_path.parent.name
    desc = ""
    if txt.startswith("---"):
        parts = txt.split("---", 2)
        if len(parts) >= 3:
            for line in parts[1].splitlines():
                if line.startswith("name:"):
                    name = line.partition(":")[2].strip().strip('"\'')
                elif line.startswith("description:"):
                    desc = line.partition(":")[2].strip().strip('"\'')
    return name, desc


def scan_skills_and_pages() -> dict[str, Any]:
    skills_root = REPO_ROOT / "skills"
    skills = []
    if skills_root.is_dir():
        for sk in sorted(skills_root.glob("*/SKILL.md")):
            name, desc = _parse_frontmatter(sk)
            skills.append({
                "name": name,
                "path": f"skills/{sk.parent.name}/SKILL.md",
                "description": desc,
            })

    standalone_pages = [
        {"title": "Production v2 Showcase (4 Cách Kể Chuyện)", "tag": "Gen Video", "url": file_url(REPO_ROOT / "output" / "final" / "production-v2" / "index.html")},
        {"title": "Director Showcase (Dark Mode)", "tag": "Gen Video", "url": file_url(REPO_ROOT / "output" / "director-showcase.html")},
        {"title": "Empire Tàu Thép Motion Liên Tục v2", "tag": "Empire", "url": file_url(REPO_ROOT / "output" / "final" / "empire-buoyancy-continuous" / "index.html")},
        {"title": "Empire Remotion 3 Video Mẫu", "tag": "Remotion", "url": file_url(REPO_ROOT / "output" / "final" / "empire-remotion" / "index.html")},
        {"title": "Bàn Nghe Chọn Giọng Empire (Vòng 2)", "tag": "Voice", "url": file_url(REPO_ROOT / "output" / "final" / "empire-voice-ab" / "index.html")},
        {"title": "Đối Chiếu Clone Ngọc Huyền 1.0 / 2.0 / Beta", "tag": "Voice 48kHz", "url": file_url(VOICE_STUDIO_ROOT / "outputs" / "ngoc-huyen-clone-eval" / "index.html")},
        {"title": "Bảng Đấu A/B VoxCPM2 vs VieNeu (Empire Nam)", "tag": "Voice 48kHz", "url": file_url(VOICE_STUDIO_ROOT / "outputs" / "ab-empire-nam-v2" / "index.html")},
        {"title": "Kho Audition 73 SFX Phòng Thu 48kHz", "tag": "Edit & SFX", "url": file_url(REPO_ROOT / "assets" / "sfx" / "audition.html")},
    ]
    standalone_pages = [p for p in standalone_pages if p["url"]]
    return {"skills": skills, "standalone_pages": standalone_pages}


def build_bootstrap_payload(force_doctor: bool = False) -> dict[str, Any]:
    from vidgen.preprod import PreprodManager, get_pilot_templates

    doctor = scan_doctor(force=force_doctor)
    templates_data = scan_templates()
    projects = scan_projects()
    showcase = scan_showcase()
    voices = scan_voices()
    edit = scan_edit_studio()
    pro_edit = scan_pro_edit()
    meta = scan_skills_and_pages()
    preprod_sessions = PreprodManager(file_url=file_url, vtt_url=vtt_url).list_sessions()
    preprod_active = sum(1 for s in preprod_sessions if s.get("has_preprod"))

    rendered_count = sum(1 for p in projects if p["mp4_url"])
    return {
        "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "repo_root": str(REPO_ROOT),
        "voice_studio_root": str(VOICE_STUDIO_ROOT),
        "summary": {
            "preprod_count": preprod_active,
            "pro_edit_count": len(pro_edit["projects"]),
            "templates_count": templates_data["count"],
            "bespoke_themes_count": len(templates_data["bespoke_themes"]),
            "projects_count": len(projects),
            "rendered_projects_count": rendered_count,
            "showcase_count": len(showcase),
            "clone_voices_count": voices["clone_count"],
            "tts_providers_count": len(voices["tts_catalog"]),
            "sfx_count": edit["sfx_count"],
            "luts_count": len(edit["luts"]),
            "profiles_count": len(edit["profiles"]),
            "caption_styles_count": len(edit["caption_styles"]),
            "skills_count": len(meta["skills"]),
        },
        "doctor": doctor,
        "showcase": showcase,
        "preprod": {
            "sessions": preprod_sessions,
            "pilot_templates": get_pilot_templates(),
        },
        "vidgen": {
            "templates": templates_data["items"],
            "bespoke_themes": templates_data["bespoke_themes"],
            "projects": projects,
        },
        "voice_studio": voices,
        "edit_studio": edit,
        "pro_edit": pro_edit,
        "skills": meta["skills"],
        "standalone_pages": meta["standalone_pages"],
    }
