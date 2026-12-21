"""Asynchronous local job runner & sub-server manager for `studio_hub`."""
from __future__ import annotations

import json
import os
import re
import subprocess
import threading
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .inventory import REPO_PYTHON, REPO_ROOT, VOICE_STUDIO_PYTHON, VOICE_STUDIO_ROOT, file_url, probe_ports, vtt_url


def _voice_studio_env() -> dict[str, str]:
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    env.setdefault("VOICE_STUDIO_ROOT", str(VOICE_STUDIO_ROOT))
    env.setdefault("HF_HOME", str(VOICE_STUDIO_ROOT / "cache" / "huggingface"))
    torch_cache = Path(r"D:\AI\VoxCPM\cache\torch")
    env.setdefault("TORCH_HOME", str(torch_cache if torch_cache.exists() else VOICE_STUDIO_ROOT / "cache" / "torch"))
    env.setdefault("TEMP", str(VOICE_STUDIO_ROOT / "temp"))
    env.setdefault("TMP", str(VOICE_STUDIO_ROOT / "temp"))
    return env


def _repo_env() -> dict[str, str]:
    env = dict(os.environ)
    env["PYTHONIOENCODING"] = "utf-8"
    return env


_WIN_PATH_RE = re.compile(r"([A-Za-z]:[\\/][^\r\n\"'<>|]+?\.(?:mp4|wav|mp3|srt|jpg|jpeg|png|html|md|json|fcpxml|xml|zip))", re.I)
_REL_PATH_RE = re.compile(r"((?:output|work|exports|projects)[\\/][^\r\n\"'<>|]+?\.(?:mp4|wav|mp3|srt|jpg|jpeg|png|html|md|json|fcpxml|xml|zip))", re.I)


def _classify_artifact(path: Path) -> dict[str, Any] | None:
    if not path.is_file():
        return None
    url = file_url(path)
    if not url:
        return None
    ext = path.suffix.lower()
    if ext in {".mp4", ".webm", ".mov"}:
        kind = "video"
    elif ext in {".wav", ".mp3", ".m4a", ".ogg"}:
        kind = "audio"
    elif ext in {".jpg", ".jpeg", ".png", ".webp"}:
        kind = "image"
    elif ext == ".html":
        kind = "html"
    elif ext == ".srt":
        kind = "srt"
    else:
        kind = "file"
    item: dict[str, Any] = {
        "name": path.name,
        "path": str(path),
        "kind": kind,
        "url": url,
    }
    if ext == ".srt":
        item["vtt_url"] = vtt_url(path)
    if kind == "video":
        srt_cand = path.with_suffix(".srt")
        if srt_cand.is_file():
            item["vtt_url"] = vtt_url(srt_cand)
        review_cand = path.with_suffix(".review.html")
        if review_cand.is_file():
            item["review_url"] = file_url(review_cand)
        safe_cand = path.with_suffix(".safezone.jpg")
        if safe_cand.is_file():
            item["safezone_url"] = file_url(safe_cand)
    return item


def _extract_artifacts(lines: list[str]) -> tuple[list[dict[str, Any]], dict[str, Any]]:
    text = "\n".join(lines)
    seen: set[str] = set()
    artifacts: list[dict[str, Any]] = []
    meta: dict[str, Any] = {}

    def _try_add(p_str: str) -> None:
        p_clean = p_str.strip().rstrip(".,;)")
        cand = Path(p_clean)
        if not cand.is_absolute():
            cand = REPO_ROOT / cand
        try:
            rp = cand.resolve()
        except OSError:
            return
        key = str(rp).lower()
        if key in seen or not rp.is_file():
            return
        art = _classify_artifact(rp)
        if art:
            seen.add(key)
            artifacts.append(art)

    for m in _WIN_PATH_RE.finditer(text):
        _try_add(m.group(1))
    for m in _REL_PATH_RE.finditer(text):
        _try_add(m.group(1))

    # Also parse trailing JSON block if present (e.g., `voice_studio speak` / `project` / `vidgen plan --json`)
    brace_idx = text.rfind("\n{")
    if brace_idx == -1 and text.lstrip().startswith("{"):
        brace_idx = text.find("{")
    if brace_idx != -1:
        try:
            parsed = json.loads(text[brace_idx:].strip())
            if isinstance(parsed, dict):
                meta = parsed
                for k in ("wav", "mp3", "srt", "review_html", "prompt_wav", "ab_html", "zip_path"):
                    if isinstance(parsed.get(k), str):
                        _try_add(parsed[k])
        except Exception:
            pass

    return artifacts, meta


@dataclass
class JobRecord:
    id: str
    action: str
    pillar: str
    title: str
    command_display: str
    created_at: float = field(default_factory=time.time)
    finished_at: float | None = None
    status: str = "running"  # running | done | failed | cancelled
    returncode: int | None = None
    logs: list[str] = field(default_factory=list)
    artifacts: list[dict[str, Any]] = field(default_factory=list)
    result_meta: dict[str, Any] = field(default_factory=dict)
    _proc: subprocess.Popen[str] | None = field(default=None, repr=False)

    def to_dict(self) -> dict[str, Any]:
        end_t = self.finished_at or time.time()
        return {
            "id": self.id,
            "action": self.action,
            "pillar": self.pillar,
            "title": self.title,
            "command": self.command_display,
            "status": self.status,
            "returncode": self.returncode,
            "elapsed_sec": round(max(0.0, end_t - self.created_at), 1),
            "logs": self.logs[-350:],
            "artifacts": self.artifacts,
            "result_meta": self.result_meta,
        }


def _resolve_input_path(raw: str) -> Path:
    p = Path(raw.strip().strip('"'))
    if not p.is_absolute():
        p = REPO_ROOT / p
    return p.resolve()


class JobManager:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._counter = 0
        self._jobs: dict[str, JobRecord] = {}
        self._services: dict[str, subprocess.Popen[str]] = {}

    def build_command(self, action: str, params: dict[str, Any]) -> tuple[str, str, list[str], dict[str, str]]:
        """Map a safe named UI action + parameters into (pillar, title, argv, env)."""
        py = str(REPO_PYTHON)
        vpy = str(VOICE_STUDIO_PYTHON)

        if action == "vidgen_plan":
            proj = str(params.get("project") or "projects/hieu-ung-zeigarnik-2026/project.json")
            return ("vidgen", f"Kiểm tra chi phí & cache: {proj}", [py, "-m", "vidgen", "plan", proj], _repo_env())

        if action == "vidgen_qa":
            proj = str(params.get("project") or "projects/hieu-ung-zeigarnik-2026/project.json")
            widths = str(params.get("widths") or "320,360,736")
            return ("vidgen", f"Kiểm định va chạm & Safe-Zone: {proj}", [py, "-m", "vidgen", "qa", proj, "--widths", widths], _repo_env())

        if action == "vidgen_compose":
            proj = str(params.get("project") or "projects/hieu-ung-zeigarnik-2026/project.json")
            return ("vidgen", f"Compose HTML cảnh & Timeline: {proj}", [py, "-m", "vidgen", "compose", proj], _repo_env())

        if action in ("vidgen_build_preview", "vidgen_build_full"):
            proj = str(params.get("project") or "projects/hieu-ung-zeigarnik-2026/project.json")
            cmd = [py, "-m", "vidgen", "build", proj]
            if action == "vidgen_build_preview":
                cmd.append("--preview")
            scene = str(params.get("scene") or "").strip()
            if scene:
                cmd.extend(["--scene", scene])
            if params.get("force"):
                cmd.append("--force")
            label = "Dựng nhanh Preview" if action == "vidgen_build_preview" else "Dựng Full HD 1080×1920"
            return ("vidgen", f"{label}: {proj}", cmd, _repo_env())

        if action == "vidgen_hooks":
            proj = str(params.get("project") or "")
            if not proj:
                raise ValueError("Chưa chọn project.json")
            return ("vidgen", f"Dựng Hook Variants A/B: {proj}", [py, "-m", "vidgen", "hooks", proj, "--preview"], _repo_env())

        if action == "vidgen_scaffold":
            slug = str(params.get("slug") or "").strip()
            mode = str(params.get("mode") or "bespoke").strip()
            title = str(params.get("title") or "").strip()
            if not slug:
                raise ValueError("Hãy nhập slug hoặc tiêu đề cho project mới")
            cmd = [py, "-m", "vidgen", "scaffold", slug, "--mode", mode]
            if title:
                cmd.extend(["--title", title])
            return ("vidgen", f"Khởi tạo project mới ({mode}): {slug}", cmd, _repo_env())

        if action == "vidgen_dissect":
            video = str(_resolve_input_path(str(params.get("video") or "")))
            cmd = [py, "-m", "vidgen", "dissect", video]
            if params.get("threshold") not in (None, ""):
                cmd.extend(["--threshold", str(float(params["threshold"]))])
            if params.get("max_beats") not in (None, ""):
                cmd.extend(["--max-beats", str(int(params["max_beats"]))])
            return ("vidgen", f"Giải phẫu nhịp dựng video mẫu: {Path(video).name}", cmd, _repo_env())

        if action == "vidgen_shot":
            url = str(params.get("url") or "").strip()
            if not url.startswith(("http://", "https://")):
                raise ValueError("URL chụp website phải bắt đầu bằng http:// hoặc https://")
            width = str(int(params.get("width") or 1080))
            safe_slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", url.split("://", 1)[1])[:40].strip("-") or "site"
            out_png = REPO_ROOT / "work" / "hub-shots" / f"{safe_slug}-{int(time.time())}.png"
            out_png.parent.mkdir(parents=True, exist_ok=True)
            return (
                "vidgen",
                f"Chụp giao diện Website: {url[:48]}",
                [py, "-m", "vidgen", "shot", url, "--width", width, "--out", str(out_png)],
                _repo_env(),
            )

        if action == "vidgen_music_gen":
            return ("vidgen", "Tạo bộ nhạc nền mẫu CC0 (calm, news, tech)", [py, "-m", "vidgen", "music", "gen"], _repo_env())

        if action == "vidgen_doctor":
            return ("vidgen", "Kiểm tra môi trường vidgen doctor", [py, "-m", "vidgen", "doctor"], _repo_env())

        if action in ("edge_tts_preview", "vidgen_tts_preview"):
            text = str(params.get("text") or "").strip()
            if not text:
                raise ValueError("Hãy nhập câu văn bản cần đọc thử")
            provider = "edge" if action == "edge_tts_preview" else str(params.get("provider") or "edge").strip()
            voice = str(params.get("voice") or "hoaimy").strip()
            rate = str(params.get("rate") or "+0%").strip()
            style = str(params.get("style") or "").strip()
            cmd = [py, "-m", "vidgen", "tts", text, "--voice", voice, "--rate", rate, "--provider", provider]
            if style:
                cmd.extend(["--style", style])
            return ("voice", f"Đọc thử TTS ({provider}:{voice}, {rate})", cmd, _repo_env())

        if action == "voice_studio_speak":
            if not VOICE_STUDIO_PYTHON.is_file():
                raise ValueError(f"Không tìm thấy môi trường ViVoice Studio tại {VOICE_STUDIO_PYTHON}")
            text = str(params.get("text") or "").strip()
            if not text:
                raise ValueError("Hãy nhập kịch bản cần tổng hợp 48 kHz")
            voice_file = str(params.get("voice_file") or "").strip()
            voice = str(_resolve_input_path(voice_file)) if voice_file else str(params.get("voice") or "empire-nam").strip()
            engine = str(params.get("engine") or "voxcpm2").strip()
            candidates = str(int(params.get("candidates") or 2))
            preset = str(params.get("preset") or "studio").strip()
            tempo = str(float(params.get("tempo") or 1.0))
            steps = str(int(params.get("steps") or 24))
            bilingual = str(params.get("bilingual") or "auto_switch").strip()
            cmd = [
                vpy, "-m", "voice_studio", "speak",
                "--voice", voice,
                "--text", text,
                "--engine", engine,
                "--candidates", candidates,
                "--preset", preset,
                "--tempo", tempo,
                "--steps", steps,
                "--bilingual", bilingual,
            ]
            cfg_val = str(params.get("cfg") or "").strip()
            if cfg_val:
                cmd.extend(["--cfg", str(float(cfg_val))])
            lora_val = str(params.get("lora") or "").strip()
            if lora_val:
                cmd.extend(["--lora", lora_val])
            if params.get("no_asr"):
                cmd.append("--no-asr")
            if params.get("no_master"):
                cmd.append("--no-master")
            v_lbl = Path(voice).name if voice_file else voice
            return ("voice", f"Clone 48kHz ({engine} · {preset} · {v_lbl})", cmd, _voice_studio_env())

        if action == "voice_studio_enroll":
            if not VOICE_STUDIO_PYTHON.is_file():
                raise ValueError(f"Không tìm thấy môi trường ViVoice Studio tại {VOICE_STUDIO_PYTHON}")
            media = str(_resolve_input_path(str(params.get("media") or "")))
            name = str(params.get("name") or Path(media).stem).strip()
            accent = str(params.get("accent") or "Bắc").strip()
            separate = str(params.get("separate") or "auto").strip()
            cmd = [vpy, "-m", "voice_studio", "enroll", media, "--name", name, "--accent", accent, "--separate", separate]
            vid_custom = str(params.get("id") or "").strip()
            if vid_custom:
                cmd.extend(["--id", vid_custom])
            tx = str(params.get("transcript") or "").strip()
            if tx:
                cmd.extend(["--transcript", tx])
            lora_p = str(params.get("lora") or "").strip()
            if lora_p:
                cmd.extend(["--lora", lora_p])
            return ("voice", f"Tạo hồ sơ giọng clone 48kHz: {name}", cmd, _voice_studio_env())

        if action == "voice_studio_project":
            if not VOICE_STUDIO_PYTHON.is_file():
                raise ValueError(f"Không tìm thấy môi trường ViVoice Studio tại {VOICE_STUDIO_PYTHON}")
            proj = str(params.get("project") or "")
            voice = str(params.get("voice") or "empire-nam").strip()
            engine = str(params.get("engine") or "voxcpm2").strip()
            preset = str(params.get("preset") or "studio").strip()
            tempo = str(float(params.get("tempo") or 1.0))
            candidates = str(int(params.get("candidates") or 2))
            return (
                "voice",
                f"Lồng tiếng 48kHz trọn project ({voice} · {engine} · {preset}): {proj}",
                [
                    vpy, "-m", "voice_studio", "project", proj,
                    "--voice", voice, "--engine", engine,
                    "--preset", preset, "--tempo", tempo, "--candidates", candidates,
                ],
                _voice_studio_env(),
            )

        if action == "voice_studio_ab":
            if not VOICE_STUDIO_PYTHON.is_file():
                raise ValueError(f"Không tìm thấy môi trường ViVoice Studio tại {VOICE_STUDIO_PYTHON}")
            voice = str(params.get("voice") or "empire-nam").strip()
            candidates = str(int(params.get("candidates") or 2))
            return (
                "voice",
                f"Chạy bảng đấu A/B VoxCPM2 vs VieNeu: {voice}",
                [vpy, "-m", "voice_studio", "ab", "--voice", voice, "--candidates", candidates],
                _voice_studio_env(),
            )

        if action == "voice_studio_lora_prep":
            if not VOICE_STUDIO_PYTHON.is_file():
                raise ValueError(f"Không tìm thấy môi trường ViVoice Studio tại {VOICE_STUDIO_PYTHON}")
            raw_inputs = params.get("inputs") or []
            if isinstance(raw_inputs, str):
                raw_inputs = [x.strip() for x in raw_inputs.split(";") if x.strip()]
            inputs = [str(_resolve_input_path(x)) for x in raw_inputs if str(x).strip()]
            if not inputs:
                raise ValueError("Hãy chọn ít nhất 1 file hoặc thư mục audio/video thu âm")
            name = str(params.get("name") or "").strip()
            if not name:
                raise ValueError("Hãy nhập tên định danh cho gói LoRA (ví dụ: empire_nam_v1)")
            separate = str(params.get("separate") or "auto").strip()
            cmd = [vpy, "-m", "voice_studio", "prepare-lora", *inputs, "--name", name, "--separate", separate]
            warm = str(params.get("warm_start_lora") or "").strip()
            if warm:
                cmd.extend(["--warm-start-lora", warm])
            if params.get("allow_short_debug"):
                cmd.append("--allow-short-debug")
            return ("voice", f"Đóng gói dữ liệu ZIP Train LoRA Colab: {name}", cmd, _voice_studio_env())

        if action == "edit_fetch":
            url = str(params.get("url") or "").strip()
            if not url.startswith(("http://", "https://")):
                raise ValueError("Hãy nhập URL video hợp lệ (http:// hoặc https://)")
            out_dir = REPO_ROOT / "work" / "fetched"
            out_dir.mkdir(parents=True, exist_ok=True)
            out_mp4 = out_dir / f"fetch-{int(time.time())}.mp4"
            cmd = [py, "-m", "edit_studio", "fetch", url, "--max-height", str(int(params.get("max_height") or 1080)), "--out", str(out_mp4)]
            if params.get("start") not in (None, ""):
                cmd.extend(["--start", str(float(params["start"]))])
            if params.get("duration") not in (None, ""):
                cmd.extend(["--duration", str(float(params["duration"]))])
            return ("edit", f"Tải video nguồn từ URL: {url[:44]}", cmd, _repo_env())

        if action == "edit_plan":
            video = str(_resolve_input_path(str(params.get("video") or "")))
            profile = str(params.get("profile") or "empire-edu")
            aspect = str(params.get("aspect") or "9:16")
            reframe = str(params.get("reframe") or "cover")
            cmd = [py, "-m", "edit_studio", "plan", video, "--profile", profile, "--aspect", aspect, "--reframe", reframe]
            if params.get("auto_sub"):
                cmd.append("--auto-sub")
            script_txt = str(params.get("script") or "").strip()
            if script_txt:
                cmd.extend(["--script", script_txt])
            if params.get("no_cut_silence"):
                cmd.append("--no-cut-silence")
            if params.get("no_sfx"):
                cmd.append("--no-sfx")
            return ("edit", f"Phân tích nhịp cắt & Auto-SFX (0đ): {Path(video).name}", cmd, _repo_env())

        if action == "edit_sub":
            video = str(_resolve_input_path(str(params.get("video") or "")))
            cmd = [py, "-m", "edit_studio", "sub", video]
            lang = str(params.get("lang") or "").strip()
            if lang:
                cmd.extend(["--lang", lang])
            style = str(params.get("caption_style") or "").strip()
            if style:
                cmd.extend(["--style", style])
            script_txt = str(params.get("script") or "").strip()
            if script_txt:
                cmd.extend(["--script", script_txt])
            if params.get("force"):
                cmd.append("--force")
            return ("edit", f"Bóc phụ đề từng chữ Whisper GPU: {Path(video).name}", cmd, _repo_env())

        if action == "edit_mosaic":
            video = str(_resolve_input_path(str(params.get("video") or "")))
            return ("edit", f"Trích lưới ảnh Mosaic 1fps: {Path(video).name}", [py, "-m", "edit_studio", "mosaic", video], _repo_env())

        if action == "edit_broll_plan":
            video = str(_resolve_input_path(str(params.get("video") or "")))
            topic = str(params.get("topic") or "").strip()
            cmd = [py, "-m", "edit_studio", "broll-plan", video]
            if topic:
                cmd.extend(["--topic", topic])
            if params.get("max_static") not in (None, ""):
                cmd.extend(["--max-static", str(float(params["max_static"]))])
            if params.get("no_hook_vfx"):
                cmd.append("--no-hook-vfx")
            out_dir = str(params.get("out") or "").strip()
            if out_dir:
                cmd.extend(["--out", str(_resolve_input_path(out_dir))])
            elif video.lower().endswith(".json"):
                cmd.extend(["--out", str(Path(video).parent / "broll-plan")])
            return ("edit", f"Lên kế hoạch Higgsfield B-Roll 0đ: {Path(video).name}", cmd, _repo_env())

        if action == "edit_render":
            video = str(_resolve_input_path(str(params.get("video") or "")))
            is_json = video.lower().endswith(".json")
            profile = str(params.get("profile") or "empire-edu")
            aspect = str(params.get("aspect") or "9:16")
            reframe = str(params.get("reframe") or "cover")
            lut = str(params.get("lut") or "")
            cap_style = str(params.get("caption_style") or ("" if is_json else "tiktok-pop"))
            hook_behind = str(params.get("hook_behind") or "").strip()
            music = str(params.get("music") or "").strip()
            script_txt = str(params.get("script") or "").strip()
            lang = str(params.get("lang") or "").strip()
            cmd = [
                py, "-m", "edit_studio", "render", video,
                "--profile", profile, "--aspect", aspect, "--reframe", reframe, "--qa-sheet",
            ]
            if cap_style:
                cmd.extend(["--caption-style", cap_style])
            if lut:
                cmd.extend(["--lut", lut])
            if hook_behind:
                cmd.extend(["--hook-behind", hook_behind])
            if music:
                cmd.extend(["--music", music])
            if script_txt:
                cmd.extend(["--script", script_txt])
            if lang:
                cmd.extend(["--lang", lang])
            if is_json and not params.get("work_dir"):
                cmd.extend(["--work-dir", str(Path(video).parent)])
            elif params.get("work_dir"):
                cmd.extend(["--work-dir", str(_resolve_input_path(str(params["work_dir"])))])
            if params.get("out"):
                cmd.extend(["--out", str(_resolve_input_path(str(params["out"])))])
            if params.get("auto_sub"):
                cmd.append("--auto-sub")
            if params.get("preview"):
                cmd.append("--preview")
            if params.get("no_cut_silence"):
                cmd.append("--no-cut-silence")
            if params.get("no_sfx"):
                cmd.append("--no-sfx")
            if params.get("progress_bar"):
                cmd.append("--progress-bar")
            lbl_target = Path(video).parent.name if is_json else Path(video).name
            return ("edit", f"Render Hậu Kỳ ({profile} · {reframe}): {lbl_target}", cmd, _repo_env())

        if action == "edit_export":
            video = str(_resolve_input_path(str(params.get("video") or "")))
            profile = str(params.get("profile") or "empire-edu")
            aspect = str(params.get("aspect") or "9:16")
            reframe = str(params.get("reframe") or "cover")
            fmt = str(params.get("format") or "capcut")
            cmd = [py, "-m", "edit_studio", "export", video, "--profile", profile, "--aspect", aspect, "--reframe", reframe, "--format", fmt]
            draft_name = str(params.get("name") or "").strip()
            if draft_name:
                cmd.extend(["--name", draft_name])
            music = str(params.get("music") or "").strip()
            if music:
                cmd.extend(["--music", music])
            script_txt = str(params.get("script") or "").strip()
            if script_txt:
                cmd.extend(["--script", script_txt])
            if fmt == "capcut" and params.get("install_capcut", True):
                cmd.append("--install-capcut")
            if params.get("auto_sub"):
                cmd.append("--auto-sub")
            if params.get("no_cut_silence"):
                cmd.append("--no-cut-silence")
            if params.get("no_sfx"):
                cmd.append("--no-sfx")
            return ("edit", f"Xuất Timeline sang {fmt.upper()}: {Path(video).name}", cmd, _repo_env())

        if action == "edit_from_vidgen":
            proj = str(params.get("project") or "")
            profile = str(params.get("profile") or "empire-edu")
            fmt = str(params.get("format") or "capcut")
            cmd = [py, "-m", "edit_studio", "from-vidgen", proj, "--profile", profile, "--export", fmt]
            if fmt == "capcut" and params.get("install_capcut", True):
                cmd.append("--install-capcut")
            return ("edit", f"Đẩy project vidgen sang {fmt.upper()}: {proj}", cmd, _repo_env())

        if action == "edit_katana":
            ref_vid = str(_resolve_input_path(str(params.get("reference") or "")))
            raw_clips = params.get("clips") or []
            if isinstance(raw_clips, str):
                raw_clips = [x.strip() for x in raw_clips.split(";") if x.strip()]
            clips = [str(_resolve_input_path(x)) for x in raw_clips if str(x).strip()]
            if not clips:
                raise ValueError("Hãy chọn ít nhất 1 clip nguồn của bạn để clone nhịp")
            profile = str(params.get("profile") or "katana-velocity")
            aspect = str(params.get("aspect") or "9:16")
            cmd = [py, "-m", "edit_studio", "katana", ref_vid, *clips, "--profile", profile, "--aspect", aspect, "--qa-sheet"]
            music = str(params.get("music") or "").strip()
            if music:
                cmd.extend(["--music", music])
            if params.get("duration") not in (None, "", 0, "0"):
                cmd.extend(["--duration", str(float(params["duration"]))])
            if params.get("preview"):
                cmd.append("--preview")
            return ("edit", f"Katana Viral Clone ({Path(ref_vid).name} -> {len(clips)} clip)", cmd, _repo_env())

        if action == "edit_montage":
            raw_clips = params.get("clips") or []
            if isinstance(raw_clips, str):
                raw_clips = [x.strip() for x in raw_clips.split(";") if x.strip()]
            clips = [str(_resolve_input_path(x)) for x in raw_clips if str(x).strip()]
            if not clips:
                raise ValueError("Hãy chọn ít nhất 1 clip hoặc ảnh để dựng Beat Montage")
            music_raw = str(params.get("music") or "").strip()
            if not music_raw:
                raise ValueError("Hãy chọn 1 bài nhạc nền để bắt nhịp trống (beat)")
            music = str(_resolve_input_path(music_raw)) if ("/" in music_raw or "\\" in music_raw) else str((REPO_ROOT / "assets" / "music" / music_raw).resolve())
            profile = str(params.get("profile") or "higgsfield-cinema-hook")
            aspect = str(params.get("aspect") or "9:16")
            duration = str(float(params.get("duration") or 12.0))
            cmd = [py, "-m", "edit_studio", "montage", *clips, "--music", music, "--profile", profile, "--aspect", aspect, "--duration", duration]
            if params.get("preview"):
                cmd.append("--preview")
            return ("edit", f"Beat Montage khớp nhạc ({len(clips)} clip · {duration}s)", cmd, _repo_env())

        if action == "edit_doctor":
            return ("edit", "Kiểm tra môi trường edit_studio doctor", [py, "-m", "edit_studio", "doctor"], _repo_env())

        if action == "edit_compare":
            left = str(_resolve_input_path(str(params.get("left") or "")))
            right = str(_resolve_input_path(str(params.get("right") or "")))
            left_lbl = str(params.get("left_label") or "BẢN CREATOR / GỐC").strip()
            right_lbl = str(params.get("right_label") or "EDIT STUDIO AI").strip()
            aud = str(params.get("audio") or "right").strip()
            return (
                "edit",
                f"Ghép video So sánh A/B: {Path(left).name} vs {Path(right).name}",
                [py, "-m", "edit_studio", "compare", left, right, "--left-label", left_lbl, "--right-label", right_lbl, "--audio", aud],
                _repo_env(),
            )

        if action == "edit_broll_index":
            folder = str(_resolve_input_path(str(params.get("folder") or "")))
            return ("edit", f"Quét lập chỉ mục kho B-Roll: {Path(folder).name}", [py, "-m", "edit_studio", "broll-index", folder], _repo_env())

        raise ValueError(f"Hành động không hỗ trợ: {action}")

    def start_job(self, action: str, params: dict[str, Any]) -> JobRecord:
        pillar, title, argv, env = self.build_command(action, params)
        display_parts = []
        for a in argv:
            display_parts.append(f'"{a}"' if " " in a else a)
        cmd_display = " ".join(display_parts)

        with self._lock:
            self._counter += 1
            jid = f"job-{self._counter:04d}"
            rec = JobRecord(id=jid, action=action, pillar=pillar, title=title, command_display=cmd_display)
            self._jobs[jid] = rec

        def _worker() -> None:
            try:
                proc = subprocess.Popen(
                    argv,
                    cwd=str(REPO_ROOT),
                    env=env,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                )
                rec._proc = proc
                assert proc.stdout is not None
                for raw_line in proc.stdout:
                    line = raw_line.rstrip("\r\n")
                    with self._lock:
                        rec.logs.append(line)
                        if len(rec.logs) > 800:
                            rec.logs = rec.logs[-600:]
                rc = proc.wait()
                arts, meta = _extract_artifacts(rec.logs)
                with self._lock:
                    rec.returncode = rc
                    rec.finished_at = time.time()
                    rec.artifacts = arts
                    rec.result_meta = meta
                    if rec.status != "cancelled":
                        rec.status = "done" if rc == 0 else "failed"
            except Exception as exc:  # noqa: BLE001
                with self._lock:
                    rec.logs.append(f"LỖI KHỞI CHẠY: {exc}")
                    rec.finished_at = time.time()
                    rec.status = "failed"
                    rec.returncode = -1

        threading.Thread(target=_worker, daemon=True, name=f"hub-{jid}").start()
        return rec

    def start_callable_job(
        self,
        *,
        pillar: str,
        action: str,
        title: str,
        command_display: str,
        worker_fn: Any,
    ) -> JobRecord:
        """Run an in-process thread-safe Python callable `worker_fn(log_fn, rec)` with live log streaming."""
        with self._lock:
            self._counter += 1
            jid = f"job-{self._counter:04d}"
            rec = JobRecord(id=jid, action=action, pillar=pillar, title=title, command_display=command_display)
            self._jobs[jid] = rec

        def _append_log(msg: str) -> None:
            for line in str(msg).splitlines():
                with self._lock:
                    rec.logs.append(line)
                    if len(rec.logs) > 800:
                        rec.logs = rec.logs[-600:]

        def _runner() -> None:
            try:
                meta = worker_fn(_append_log, rec) or {}
                arts, parsed_meta = _extract_artifacts(rec.logs)
                merged_meta = {**parsed_meta, **(meta if isinstance(meta, dict) else {})}
                for extra_p in (merged_meta.get("_artifact_paths") or []):
                    cand = Path(extra_p)
                    if cand.is_file():
                        art = _classify_artifact(cand)
                        if art and all(a["path"] != art["path"] for a in arts):
                            arts.append(art)
                merged_meta.pop("_artifact_paths", None)
                with self._lock:
                    rec.returncode = 0
                    rec.finished_at = time.time()
                    rec.artifacts = arts
                    rec.result_meta = merged_meta
                    if rec.status != "cancelled":
                        rec.status = "done"
            except Exception as exc:  # noqa: BLE001
                _append_log(f"LỖI: {exc}")
                with self._lock:
                    rec.finished_at = time.time()
                    rec.status = "failed"
                    rec.returncode = 1

        threading.Thread(target=_runner, daemon=True, name=f"hub-fn-{jid}").start()
        return rec

    def list_jobs(self) -> list[dict[str, Any]]:
        with self._lock:
            items = sorted(self._jobs.values(), key=lambda j: j.created_at, reverse=True)[:30]
            return [j.to_dict() for j in items]

    def get_job(self, job_id: str) -> dict[str, Any] | None:
        with self._lock:
            j = self._jobs.get(job_id)
            return j.to_dict() if j else None

    def cancel_job(self, job_id: str) -> bool:
        with self._lock:
            j = self._jobs.get(job_id)
            if not j or j.status != "running" or not j._proc:
                return False
            j.status = "cancelled"
            proc = j._proc
        try:
            proc.terminate()
        except Exception:
            pass
        return True

    def start_sub_service(self, service: str, params: dict[str, Any]) -> dict[str, Any]:
        """Launch or switch `edit_timeline` (:8765) or `voice_gradio` (:7865) in the background."""
        if service == "edit_timeline":
            raw_in = str(params.get("video") or params.get("input") or "").strip()
            if not raw_in:
                # Default to first available showcase MP4
                cands = list((REPO_ROOT / "output").glob("*.mp4"))
                if not cands:
                    raise ValueError("Chưa có video .mp4 nào để mở bàn dựng")
                target = cands[0]
            else:
                target = _resolve_input_path(raw_in)
            if not target.is_file():
                raise ValueError(f"Không tìm thấy file: {target}")

            old = self._services.pop("edit_timeline", None)
            if old and old.poll() is None:
                try:
                    old.terminate()
                    old.wait(timeout=2.0)
                except Exception:
                    pass

            argv = [str(REPO_PYTHON), "-m", "edit_studio", "studio", str(target), "--port", "8765", "--no-browser"]
            if params.get("profile"):
                argv.extend(["--profile", str(params["profile"])])
            if params.get("auto_sub"):
                argv.append("--auto-sub")

            proc = subprocess.Popen(
                argv,
                cwd=str(REPO_ROOT),
                env=_repo_env(),
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            self._services["edit_timeline"] = proc
            for _ in range(25):
                if probe_ports()["edit_timeline"]["online"]:
                    break
                time.sleep(0.2)
            return {
                "service": "edit_timeline",
                "url": "http://127.0.0.1:8765",
                "online": probe_ports()["edit_timeline"]["online"],
                "source": str(target),
            }

        if service == "voice_gradio":
            from urllib.parse import quote
            from .inventory import _port_open, _voice_health

            info = probe_ports()["voice_gradio"]
            url = info["url"]
            slug = str(params.get("slug") or "")
            if info["mode"] == "next" and slug:
                url += "#/du-an?slug=" + quote(slug, safe="")
            result = {"service": service, **info, "url": url}
            if info["online"]:
                return result
            old = self._services.get(service)
            if old is not None and old.poll() is None:
                return {**result, "note": "ViVoice đang khởi động hoặc đã đổi giao diện. Hãy kiểm tra cổng 7865."}
            if _port_open(7865):
                raise ValueError("Cổng 7865 đang dùng giao diện khác hoặc chưa sẵn sàng. Hãy kiểm tra trước khi mở lại.")
            if not VOICE_STUDIO_PYTHON.is_file():
                raise ValueError("Không tìm thấy môi trường Python của ViVoice Studio.")
            self._services[service] = subprocess.Popen(
                [str(VOICE_STUDIO_PYTHON), "-m", "voice_studio", "ui", "--port", "7865", "--no-browser"],
                cwd=str(REPO_ROOT), env=_voice_studio_env(),
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            for _ in range(40):
                if _voice_health(7865, info["mode"]):
                    return {**result, "online": True}
                if self._services[service].poll() is not None:
                    raise ValueError("ViVoice đã dừng khi khởi động. Hãy kiểm tra nhật ký máy chủ.")
                time.sleep(0.25)
            return {**result, "note": "ViVoice đang khởi động. Hãy thử mở lại sau vài giây."}

        if service == "voice_api":
            if probe_ports()["voice_api"]["online"]:
                return {"service": "voice_api", "url": "http://127.0.0.1:8010/docs", "online": True}
            if not VOICE_STUDIO_PYTHON.is_file():
                raise ValueError(f"Không tìm thấy ViVoice Studio tại {VOICE_STUDIO_PYTHON}")
            proc = subprocess.Popen(
                [str(VOICE_STUDIO_PYTHON), "-m", "voice_studio", "serve", "--port", "8010"],
                cwd=str(REPO_ROOT),
                env=_voice_studio_env(),
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            self._services["voice_api"] = proc
            for _ in range(20):
                if probe_ports()["voice_api"]["online"]:
                    break
                time.sleep(0.25)
            return {
                "service": "voice_api",
                "url": "http://127.0.0.1:8010/docs",
                "online": probe_ports()["voice_api"]["online"],
            }

        raise ValueError(f"Service không hợp lệ: {service}")
