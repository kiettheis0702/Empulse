"""Preproduction, Storyboard, Revision Animatic & Frame-Accurate Review Engine (`vidgen.preprod`).

Implements the end-to-end preproduction workflow before committing to full motion rendering or paid APIs:
1. Open existing `project.json` non-destructively OR start from a structured Brief + References + Shared Assets.
2. Edit & reorder storyboard scenes with smart review-status invalidation (`pending` / `needs_work` / `approved`)
   and cut-junction flags (`transition_check_needed`).
3. Render lightweight 100% local animatic revisions (`v1`, `v2`, ...) safely across concurrent/out-of-order jobs.
4. Pin timecoded notes (`revision_id` + `scene_id` + `scene_offset_sec`), persist across Hub reloads,
   re-open historic revisions, and project old notes onto newer timelines.
5. Lock an inspected revision and export a verified `vidgen` handoff bundle (`project.json`, `STORYBOARD.md`,
   `OPEN-NOTES.md`, `plan.json` via `vidgen plan`, and source diff preview).
"""
from __future__ import annotations

import copy
import difflib
import hashlib
import json
import os
import shutil
import threading
import time
from collections.abc import Callable
from dataclasses import asdict
from pathlib import Path
from typing import Any

from media_common.ml_env import STUDIO_DATA_ROOT
from vidgen import plan as vidgen_plan
from vidgen.scaffold import BESPOKE_FILM_STARTER, EMPIRE_VISUAL_STARTER
from vidgen.scaffold import ROOT as REPO_ROOT
from vidgen.spec import CORE_KINDS, KINDS, load_project, parse_project, slugify

from .animatic import (
    AnimaticBuildResult,
    AnimaticMediaError,
    build_animatic_revision,
    estimate_narration_seconds,
    resolve_local_path,
    validate_local_media_file,
)

PathUrl = Callable[[Path | str | None], str | None]
VOICE_STUDIO_PYTHON = STUDIO_DATA_ROOT / ".venv" / "Scripts" / "python.exe"
SCHEMA_VERSION = 1
REVIEW_STATUSES = ("pending", "needs_work", "approved")
REVIEW_LABELS_VI = {
    "pending": "Chờ duyệt",
    "needs_work": "Cần sửa",
    "approved": "Đã chốt",
}


def format_timecode(sec: float | None) -> str:
    if sec is None or sec < 0:
        return "--:--.-"
    m = int(sec // 60)
    rem = sec - m * 60
    return f"{m:02d}:{rem:04.1f}"


def _now_iso() -> str:
    return time.strftime("%Y-%m-%d %H:%M:%S")


def _sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _sha256_json(obj: Any) -> str:
    raw = json.dumps(obj, ensure_ascii=False, sort_keys=True).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def _scene_content_hash(
    sc: dict[str, Any],
    shared_by_id: dict[str, dict[str, Any]] | None = None,
    voice_config: dict[str, Any] | None = None,
) -> str:
    vis = sc.get("visual_source") or {}
    aud = sc.get("audio_source") or {}
    vis_mode = str(vis.get("mode") or "sketch_auto")
    vis_shared_id = str(vis.get("shared_asset_id") or "")
    shared_sig = ""
    if vis_mode == "shared_asset" and vis_shared_id and shared_by_id and vis_shared_id in shared_by_id:
        sh = shared_by_id[vis_shared_id]
        shared_sig = f"{sh.get('path') or ''}|{sh.get('continuity_note') or ''}"

    ft_sig = ""
    if voice_config and str(voice_config.get("mode") or "") == "uploaded_full_track":
        ft_path = str(voice_config.get("full_track_path") or "")
        mk = next(
            (m for m in (voice_config.get("full_track_markers") or []) if m.get("scene_id") == sc.get("id")),
            None,
        )
        if mk:
            ft_sig = f"{ft_path}:{mk.get('start_sec')}:{mk.get('end_sec')}"
        elif ft_path:
            ft_sig = f"{ft_path}:auto"

    payload = {
        "kind": str(sc.get("kind") or "points"),
        "title": str(sc.get("title") or "").strip(),
        "narration": str(sc.get("narration") or "").strip(),
        "visual_note": str(sc.get("visual_note") or "").strip(),
        "expected_duration_sec": round(float(sc.get("expected_duration_sec") or 0.0), 2),
        "vis_mode": vis_mode,
        "vis_path": str(vis.get("path") or ""),
        "vis_shared": vis_shared_id,
        "vis_shared_sig": shared_sig,
        "vis_continuity_override": str(vis.get("continuity_override") or "").strip(),
        "vis_ai": str(vis.get("ai_prompt") or ""),
        "aud_mode": str(aud.get("mode") or "none"),
        "aud_path": str(aud.get("path") or ""),
        "ft_sig": ft_sig,
    }
    return _sha256_json(payload)


def _working_inputs_fingerprint(session: dict[str, Any]) -> str:
    vc = session.get("voice_config") or {}
    shared_by_id = {str(a.get("id")): a for a in (session.get("shared_assets") or []) if a.get("id")}
    payload = {
        "aspect": session.get("aspect", "9:16"),
        "brand_mode": session.get("brand_mode", "bespoke"),
        "voice_mode": vc.get("mode", "uploaded_per_scene"),
        "full_track_path": vc.get("full_track_path") or "",
        "full_track_markers": vc.get("full_track_markers") or [],
        "shared_assets": [
            {"id": a.get("id"), "path": a.get("path"), "continuity_note": a.get("continuity_note")}
            for a in (session.get("shared_assets") or [])
        ],
        "scenes": [
            {"id": s.get("id"), "hash": _scene_content_hash(s, shared_by_id, vc)}
            for s in (session.get("scenes") or [])
        ],
    }
    return _sha256_json(payload)


def get_pilot_templates() -> list[dict[str, Any]]:
    """Built-in starter briefs including the Empire Shadow Triangle pilot and Bespoke Probability starter."""
    return [
        {
            "id": "empire-cot-den-bong",
            "title": "Đo chiều cao cột đèn bằng bóng (Pilot Empire · Toán THCS)",
            "slug": "empire-cot-den-bong",
            "brand_mode": "empire",
            "template": "empire/vi-sao",
            "aspect": "9:16",
            "brief": {
                "topic": "Đo chiều cao cột đèn ngoài phố chỉ bằng một que 1 mét và hai cái bóng nắng",
                "audience": "Học sinh đã học tam giác đồng dạng (Toán lớp 8–9)",
                "message": "Tia nắng chiếu gần song song tạo hai tam giác vuông đồng dạng: tỉ lệ chiều cao đúng bằng tỉ lệ độ dài bóng.",
                "target_duration_sec": 40.0,
                "style_notes": "Nền kem sáng Empire (#FFFAF2), vương miện nhỏ gọn, sơ đồ hình học rõ nét từng đoạn đo khớp lời đọc.",
            },
            "references": [
                {
                    "id": "ref-bailearn-16",
                    "role": "style_sample",
                    "title": "BaiLearn — '16 nên dằn hay rút?' (Mẫu đặt câu hỏi từ tình huống quen thuộc)",
                    "url": "https://www.tiktok.com/@bailearn.toan/video/7689428490503884033",
                    "local_path": "",
                    "data_completeness": "caption_only",
                    "observation": "Mở bằng một tình huống/lựa chọn thực tế ngay giây 0, cho người xem tự ước đoán rồi mới dựng hình minh họa lập luận toán học. (Ghi chú từ kho nghiên cứu 23/10/2026: chỉ có caption/ghi chú giải phẫu, không chép nội dung gốc).",
                    "apply_to_scenes": ["hook", "compare-shadows"],
                    "allowed_in_production": False,
                }
            ],
            "shared_assets": [
                {
                    "id": "prop-que-1m",
                    "name": "Que đo chuẩn 1 mét & Cột đèn",
                    "path": "media/diagram-measure.png",
                    "continuity_note": "Giữ que chuẩn màu cam đậm 1 m bên trái cột đèn, mặt đất phẳng ngang và tia nắng chiếu xiên từ góc trên trái xuống phải.",
                    "allowed_in_production": True,
                }
            ],
            "scenes": [
                {
                    "id": "hook",
                    "kind": "hook",
                    "title": "Đo cột đèn cao từ dưới đất?",
                    "narration": "Bạn có thể đo chiều cao cột đèn từ dưới đất, chỉ cần một que cao một mét và hai cái bóng.",
                    "visual_note": "Cho thấy ngay cột đèn, que 1m và hai cái bóng đổ dài trên mặt đất ngay từ giây 0.",
                    "expected_duration_sec": 6.0,
                    "emphasis": ["que cao một mét", "hai cái bóng"],
                    "extra_data": {"cover": "ĐO CỘT ĐÈN\nBẰNG CÁI BÓNG?"},
                },
                {
                    "id": "measure",
                    "kind": "explain",
                    "title": "Đặt que 1m cạnh cột đèn",
                    "narration": "Đặt một que cao một mét cạnh cột. Đo cùng lúc, bóng que dài nửa mét, bóng cột dài ba mét.",
                    "visual_note": "Vẽ que 1m và cột trên cùng mặt đất phẳng; thanh đo 0,5 m và 3 m hiện đúng lúc đọc.",
                    "expected_duration_sec": 10.0,
                    "emphasis": ["nửa mét", "ba mét"],
                    "extra_data": {"chapter": "ĐO CÙNG LÚC", "pill": "Bóng que 0,5 m · Bóng cột 3 m"},
                },
                {
                    "id": "compare-shadows",
                    "kind": "explain",
                    "title": "Hai tam giác vuông đồng dạng",
                    "narration": "Tia nắng chiếu gần như song song. Hai tam giác vuông tạo bởi que, cột và hai cái bóng có cùng góc nghiêng, nên chúng đồng dạng.",
                    "visual_note": "Chồng hai tam giác vuông lên sơ đồ rồi làm nổi cặp góc nghiêng tương ứng bằng cung góc rõ nét.",
                    "expected_duration_sec": 13.0,
                    "emphasis": ["song song", "cùng góc nghiêng", "đồng dạng"],
                    "extra_data": {"chapter": "CƠ CHẾ HÌNH HỌC", "pill": "Cùng góc nắng : 2 tam giác đồng dạng"},
                },
                {
                    "id": "answer",
                    "kind": "answer",
                    "title": "Bóng gấp 6 lần, cột cao 6 mét!",
                    "narration": "Bóng cột dài gấp sáu lần bóng que. Vậy cột cũng cao gấp sáu lần que, tức sáu mét.",
                    "visual_note": "Nối hai cặp cạnh tương ứng (3 m / 0,5 m = 6) suy ra chiều cao cột = 6 × 1 m = 6 m.",
                    "expected_duration_sec": 11.0,
                    "emphasis": ["gấp sáu lần", "sáu mét"],
                    "extra_data": {"chapter": "CHỐT KIẾN THỨC", "takeaway": "Tỉ lệ chiều cao = Tỉ lệ bóng = 6 m"},
                },
            ],
        },
        {
            "id": "bespoke-starter-paradox",
            "title": "Bespoke Mở — Giải thích nghịch lý / câu hỏi thực tế (Mặc định ngoài Empire)",
            "slug": "bespoke-ban-nhap-moi",
            "brand_mode": "bespoke",
            "template": "bespoke",
            "aspect": "9:16",
            "brief": {
                "topic": "Vì sao ước lượng bằng trực giác hay lệch xa xác suất thực tế?",
                "audience": "Người xem trẻ thích khám phá tâm lý & tư duy logic trên TikTok/Reels",
                "message": "Đặt hai lựa chọn trực quan lên bàn cân số liệu giúp thấy ngay điểm mù trực giác.",
                "target_duration_sec": 36.0,
                "style_notes": "Sân khấu tối Bespoke (dark-glass), 1 vật thể trung tâm phát sáng, ít chữ trên khung.",
            },
            "references": [],
            "shared_assets": [],
            "scenes": [
                {
                    "id": "hook",
                    "kind": "hook",
                    "title": "Lựa chọn 50/50 hay cái bẫy?",
                    "narration": "Nếu phải chọn ngay trong ba giây giữa phương án an toàn và bước rút tiếp theo, trực giác của bạn thường nghiêng về bên nào?",
                    "visual_note": "Mở bằng 2 thẻ lựa chọn phát sáng tương phản ngay tại khung hình 0.0s.",
                    "expected_duration_sec": 7.5,
                    "emphasis": ["ba giây", "trực giác"],
                    "extra_data": {},
                },
                {
                    "id": "mechanism",
                    "kind": "explain",
                    "title": "Đếm toàn bộ các trường hợp",
                    "narration": "Thay vì đoán cảm tính, hãy trải tất cả các khả năng ra mặt bàn. Hơn một nửa số nhánh vượt quá giới hạn ngay ở lượt rút kế tiếp.",
                    "visual_note": "Sơ đồ nhánh tách 2 màu xanh/đỏ theo từng cụm lời đọc.",
                    "expected_duration_sec": 14.0,
                    "emphasis": ["hơn một nửa", "vượt quá giới hạn"],
                    "extra_data": {},
                },
                {
                    "id": "takeaway",
                    "kind": "outro",
                    "title": "Nhìn tỉ lệ thay vì cảm giác",
                    "narration": "Khi thấy rõ tỉ lệ trên hình, quyết định khó bỗng trở nên hiển nhiên. Bạn sẽ dừng lại hay rút tiếp?",
                    "visual_note": "Thanh tỉ lệ chốt con số nổi bật + câu hỏi mở cuối video.",
                    "expected_duration_sec": 11.0,
                    "emphasis": ["thấy rõ tỉ lệ", "dừng lại hay rút tiếp"],
                    "extra_data": {},
                },
            ],
        },
    ]


def _path_string(path: Path | str | None) -> str | None:
    return str(path) if path is not None else None


def check_local_voice_readiness(
    engine: str = "voxcpm2",
    voice_id: str = "empire-nam",
    *,
    vs_root: Path | None = None,
    vs_python: Path | None = None,
    voxcpm_model_dirs: list[Path] | None = None,
    file_url: PathUrl | None = None,
) -> dict[str, Any]:
    """Verify local runtime, voice profile, and offline model weights BEFORE attempting local TTS."""
    root = vs_root if vs_root is not None else STUDIO_DATA_ROOT
    vpy = vs_python if vs_python is not None else VOICE_STUDIO_PYTHON

    if not vpy.is_file():
        return {
            "ready": False,
            "reason_code": "missing_runtime",
            "engine": engine,
            "voice_id": voice_id,
            "message": f"Chưa cài môi trường ViVoice Studio local tại {vpy}.",
            "fallback_hint": "Hãy tải file audio thu sẵn (.wav/.mp3/.m4a) theo từng cảnh hoặc 1 track chung để tạo animatic 0đ.",
            "sample_audio_url": None,
            "official_demo_url": None,
        }

    prof_json = root / "voices" / voice_id / "profile.json"
    if not prof_json.is_file():
        return {
            "ready": False,
            "reason_code": "missing_voice_profile",
            "engine": engine,
            "voice_id": voice_id,
            "message": f"Không tìm thấy hồ sơ giọng '{voice_id}' trong {root / 'voices'}.",
            "fallback_hint": "Chọn một giọng khác đã có hồ sơ trên máy hoặc nhập file audio thu sẵn.",
            "sample_audio_url": None,
            "official_demo_url": None,
        }

    try:
        prof = json.loads(prof_json.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        return {
            "ready": False,
            "reason_code": "missing_voice_profile",
            "engine": engine,
            "voice_id": voice_id,
            "message": f"Hồ sơ giọng '{voice_id}' lỗi JSON: {exc}",
            "fallback_hint": "Hãy nhập file audio thu sẵn cho bản nháp.",
            "sample_audio_url": None,
            "official_demo_url": None,
        }

    prompt_wav = Path(prof.get("prompt_wav") or (prof_json.parent / "prompt_48k.wav"))
    if file_url is None:
        file_url = _path_string
    sample_url = file_url(prompt_wav) if prompt_wav.is_file() else None
    notes = str(prof.get("notes") or "")
    official_url = None
    if "preview=http" in notes:
        part = notes.split("preview=", 1)[1].split()[0].rstrip("|,)")
        if part.startswith(("http://", "https://")):
            official_url = part

    if engine == "voxcpm2":
        cand_dirs = voxcpm_model_dirs if voxcpm_model_dirs is not None else [
            Path(os.environ.get(
                "VOXCPM2_MODEL_DIR",
                str(root / "models" / "VoxCPM2"),
            )),
            root / "models" / "VoxCPM2",
        ]
        has_weights = any((d / "model.safetensors").is_file() for d in cand_dirs)
        if not has_weights:
            return {
                "ready": False,
                "reason_code": "missing_model",
                "engine": engine,
                "voice_id": voice_id,
                "message": "Thiếu model checkpoint VoxCPM2 local (model.safetensors chưa có trên ổ đĩa).",
                "fallback_hint": "Không tự tải mạng ở bước nháp. Hãy chọn nhập file audio thu sẵn (.wav/.mp3) hoặc chuẩn bị model trước.",
                "sample_audio_url": sample_url,
                "official_demo_url": official_url,
            }
    elif engine == "vieneu":
        hf_cache = root / "cache" / "huggingface"
        local_vn = root / "models" / "VieNeu-TTS"
        has_vn = local_vn.is_dir() or (hf_cache.is_dir() and any(hf_cache.rglob("*vieneu*")))
        if not has_vn:
            return {
                "ready": False,
                "reason_code": "missing_model",
                "engine": engine,
                "voice_id": voice_id,
                "message": "Thiếu model VieNeu-TTS local trong cache offline.",
                "fallback_hint": "Hãy đổi sang engine đã có model trên máy hoặc nhập file audio thu sẵn theo cảnh.",
                "sample_audio_url": sample_url,
                "official_demo_url": official_url,
            }
    else:
        return {
            "ready": False,
            "reason_code": "unsupported_engine",
            "engine": engine,
            "voice_id": voice_id,
            "message": f"Engine '{engine}' không phải engine giọng local được hỗ trợ.",
            "fallback_hint": "Dùng 'voxcpm2', 'vieneu' hoặc tải file audio thu sẵn.",
            "sample_audio_url": sample_url,
            "official_demo_url": official_url,
        }

    return {
        "ready": True,
        "reason_code": None,
        "engine": engine,
        "voice_id": voice_id,
        "display_name": prof.get("display_name") or voice_id,
        "message": f"Sẵn sàng tổng hợp giọng local 0đ ({prof.get('display_name') or voice_id} · {engine}).",
        "fallback_hint": "",
        "sample_audio_url": sample_url,
        "official_demo_url": official_url,
    }


def _infer_brand_mode(template: str, slug: str, brand: dict[str, Any] | None = None) -> str:
    tpl = (template or "bespoke").strip()
    bname = str((brand or {}).get("name") or "").strip().upper()
    if tpl.startswith("empire") or slug.startswith("empire-") or bname.startswith("EMPIRE"):
        return "empire"
    if tpl == "bespoke":
        return "bespoke"
    return "template"


def _normalize_scene_dict(
    raw_sc: dict[str, Any],
    index: int,
    project_dir: Path | None = None,
    workspace_root: Path | None = None,
) -> dict[str, Any]:
    """Convert either a preprod scene dict OR a `project.json` scene dict into normalized preprod format."""
    sid = slugify(str(raw_sc.get("id") or f"s{index + 1}"), max_len=40)
    kind = str(raw_sc.get("kind") or "points").strip() or "points"
    narration = str(raw_sc.get("narration") or "").strip()
    title = str(raw_sc.get("title") or raw_sc.get("headline") or "").strip()

    # Preserve extra vidgen fields (`cover`, `chapter`, `pill`, `takeaway`, `options`, `answer`, etc.)
    extra_data = dict(raw_sc.get("extra_data") or {})
    reserved = {
        "id", "kind", "narration", "image", "images", "emphasis", "sfx_cues",
        "visual_note", "expected_duration_sec", "visual_source", "audio_source",
        "citations", "style_ref_ids", "review_status", "transition_check_needed",
        "content_hash", "approved_in_revision", "extra_data", "review_label_vi",
    }
    for k, v in raw_sc.items():
        if k not in reserved and k not in extra_data:
            extra_data[k] = v

    if "visual_source" in raw_sc:
        vis_src = dict(raw_sc.get("visual_source") or {})
        vis_src.pop("preview_url", None)
    else:
        img_spec = raw_sc.get("image")
        if isinstance(img_spec, str):
            img_spec = {"url": img_spec} if img_spec.startswith(("http://", "https://")) else {"path": img_spec}

        if isinstance(img_spec, dict) and img_spec.get("path"):
            vis_src = {
                "mode": "local_asset",
                "path": str(img_spec["path"]),
                "shared_asset_id": None,
                "continuity_override": "",
                "ai_prompt": "",
                "production_status": "ready_local",
                "original_image_spec": img_spec,
            }
        elif isinstance(img_spec, dict) and (img_spec.get("video_prompt") or img_spec.get("prompt")):
            prompt_txt = str(img_spec.get("video_prompt") or img_spec.get("prompt") or "")
            vis_src = {
                "mode": "ai_video_pending",
                "path": None,
                "shared_asset_id": None,
                "continuity_override": "",
                "ai_prompt": prompt_txt,
                "production_status": "needs_ai_gen",
                "original_image_spec": img_spec,
            }
        elif isinstance(img_spec, dict):
            vis_src = {
                "mode": "sketch_auto",
                "path": None,
                "shared_asset_id": None,
                "continuity_override": "",
                "ai_prompt": "",
                "production_status": "sketch_placeholder",
                "original_image_spec": img_spec,
            }
        else:
            vis_src = {
                "mode": "sketch_auto",
                "path": None,
                "shared_asset_id": None,
                "continuity_override": "",
                "ai_prompt": "",
                "production_status": "sketch_placeholder",
            }

    vis_src.setdefault("mode", "sketch_auto")
    vis_src.setdefault("path", None)
    vis_src.setdefault("shared_asset_id", None)
    vis_src.setdefault("continuity_override", "")
    vis_src.setdefault("ai_prompt", "")
    if "production_status" not in vis_src:
        if vis_src["mode"] in ("local_asset", "shared_asset") and (vis_src.get("path") or vis_src.get("shared_asset_id")):
            vis_src["production_status"] = "ready_local"
        elif vis_src["mode"] == "ai_video_pending":
            vis_src["production_status"] = "needs_ai_gen"
        else:
            vis_src["production_status"] = "sketch_placeholder"

    aud_src = dict(raw_sc.get("audio_source") or {})
    aud_src.pop("preview_url", None)
    aud_src.setdefault("mode", "none")
    aud_src.setdefault("path", None)
    aud_src.setdefault("measured_duration_sec", None)

    if aud_src["mode"] in ("scene_file", "voice_studio_scene") and aud_src.get("path") and aud_src.get("measured_duration_sec") is None:
        rp = resolve_local_path(aud_src["path"], project_dir, workspace_root)
        chk = validate_local_media_file(rp, expected_kind="audio")
        if chk.get("ok"):
            aud_src["measured_duration_sec"] = chk["duration_sec"]

    exp_dur = float(raw_sc.get("expected_duration_sec") or 0.0)
    if exp_dur <= 0:
        exp_dur = float(aud_src["measured_duration_sec"] or estimate_narration_seconds(narration))

    visual_note = str(raw_sc.get("visual_note") or "").strip()
    if not visual_note:
        if vis_src.get("ai_prompt"):
            visual_note = f"[Dự kiến sinh AI] {vis_src['ai_prompt']}"
        elif extra_data.get("pill"):
            visual_note = f"Minh họa trực quan: {extra_data['pill']}"
        elif extra_data.get("takeaway"):
            visual_note = f"Chốt trực quan: {extra_data['takeaway']}"
        elif extra_data.get("points") and isinstance(extra_data["points"], list):
            visual_note = "Hiện lần lượt theo lời: " + " · ".join(str(x) for x in extra_data["points"][:3])

    rev_status = str(raw_sc.get("review_status") or "pending")
    if rev_status not in REVIEW_STATUSES:
        rev_status = "pending"

    out_sc = {
        "id": sid,
        "kind": kind,
        "title": title or extra_data.get("title") or sid,
        "narration": narration,
        "visual_note": visual_note,
        "expected_duration_sec": round(exp_dur, 2),
        "visual_source": vis_src,
        "audio_source": aud_src,
        "citations": [str(x) for x in (raw_sc.get("citations") or []) if str(x).strip()],
        "style_ref_ids": [str(x) for x in (raw_sc.get("style_ref_ids") or []) if str(x).strip()],
        "emphasis": [str(x) for x in (raw_sc.get("emphasis") or []) if str(x).strip()],
        "sfx_cues": [dict(c) for c in (raw_sc.get("sfx_cues") or []) if isinstance(c, dict) and c.get("type")],
        "extra_data": extra_data,
        "review_status": rev_status,
        "transition_check_needed": bool(raw_sc.get("transition_check_needed", False)),
        "approved_in_revision": raw_sc.get("approved_in_revision"),
    }
    out_sc["content_hash"] = _scene_content_hash(out_sc)
    return out_sc


def _ensure_unique_scene_ids(scenes: list[dict[str, Any]]) -> list[dict[str, Any]]:
    seen: set[str] = set()
    for i, sc in enumerate(scenes):
        base = slugify(str(sc.get("id") or f"s{i + 1}"), max_len=40)
        cand = base
        k = 2
        while cand in seen:
            cand = f"{base}-{k}"
            k += 1
        sc["id"] = cand
        seen.add(cand)
    return scenes


class PreprodManager:
    """Thread-safe coordinator for preproduction sessions, animatic revisions, timecoded notes, and vidgen handoff."""

    def __init__(
        self,
        projects_root: Path | None = None,
        work_root: Path | None = None,
        vs_root: Path | None = None,
        vs_python: Path | None = None,
        *,
        file_url: PathUrl | None = None,
        vtt_url: PathUrl | None = None,
    ) -> None:
        self.projects_root = (projects_root or (REPO_ROOT / "projects")).resolve()
        self.work_root = (work_root or (REPO_ROOT / "work")).resolve()
        self.vs_root = vs_root if vs_root is not None else STUDIO_DATA_ROOT
        self.vs_python = vs_python if vs_python is not None else VOICE_STUDIO_PYTHON
        self._file_url = file_url if file_url is not None else _path_string
        self._vtt_url = vtt_url if vtt_url is not None else _path_string
        self._global_lock = threading.Lock()
        self._slug_locks: dict[str, threading.RLock] = {}

    def _lock_for(self, slug: str) -> threading.RLock:
        with self._global_lock:
            if slug not in self._slug_locks:
                self._slug_locks[slug] = threading.RLock()
            return self._slug_locks[slug]

    def project_dir(self, slug: str) -> Path:
        clean = slugify(slug, max_len=60)
        p = (self.projects_root / clean).resolve()
        p.relative_to(self.projects_root)
        return p

    def sidecar_path(self, slug: str) -> Path:
        return self.project_dir(slug) / "preprod.json"

    def session_work_dir(self, slug: str) -> Path:
        clean = slugify(slug, max_len=60)
        return self.work_root / "preprod" / clean

    def _url_for_file(self, path: Path | None) -> str | None:
        if path is None or not path.is_file():
            return None
        u = self._file_url(path)
        if u:
            return u
        try:
            rel = path.resolve().relative_to(self.work_root.parent.resolve()).as_posix()
            return "/files/repo/" + rel
        except ValueError:
            return None

    def _rel_to_workspace(self, path: Path) -> str:
        base = self.work_root.parent.resolve()
        try:
            return path.resolve().relative_to(base).as_posix()
        except ValueError:
            return str(path.resolve()).replace("\\", "/")

    def _resolve_workspace_file(self, rel_or_abs: str | None, slug: str | None = None) -> Path | None:
        if not rel_or_abs:
            return None
        s = str(rel_or_abs).strip()
        if not s or s.startswith(("http://", "https://")):
            return None
        p = Path(s)
        if p.is_absolute():
            return p.resolve()
        if ".." in p.parts:
            return None

        base = self.work_root.parent.resolve()
        repo_r = REPO_ROOT.resolve()
        allowed_roots: list[Path] = [base, repo_r, self.projects_root.resolve(), self.work_root.resolve()]
        if slug:
            allowed_roots.insert(0, self.project_dir(slug).resolve())

        def _within_allowed(cand: Path) -> bool:
            return any(cand == r or cand.is_relative_to(r) for r in allowed_roots)

        if slug:
            pdir = self.project_dir(slug)
            cand_p = (pdir / p).resolve()
            if _within_allowed(cand_p) and cand_p.exists():
                return cand_p
        cand_b = (base / p).resolve()
        if _within_allowed(cand_b) and cand_b.exists():
            return cand_b
        cand_r = (repo_r / p).resolve()
        if not _within_allowed(cand_r):
            return None
        return cand_r

    # ------------------------------------------------------------------
    # Discovery & Non-destructive Loading
    # ------------------------------------------------------------------
    def list_sessions(self) -> list[dict[str, Any]]:
        items: list[dict[str, Any]] = []
        if not self.projects_root.is_dir():
            return items
        for pdir in sorted(self.projects_root.iterdir()):
            if not pdir.is_dir():
                continue
            slug = pdir.name
            pjson = pdir / "project.json"
            sjson = pdir / "preprod.json"
            if not pjson.is_file() and not sjson.is_file():
                continue
            has_preprod = sjson.is_file()
            title = slug
            template = "bespoke"
            brand_mode = "bespoke"
            rev_count = 0
            approved_rev = None
            open_notes = 0
            scene_count = 0
            mtime = 0.0

            if has_preprod:
                try:
                    sd = json.loads(sjson.read_text(encoding="utf-8"))
                    title = sd.get("title") or slug
                    template = sd.get("template") or "bespoke"
                    brand_mode = sd.get("brand_mode") or _infer_brand_mode(template, slug)
                    rev_count = len(sd.get("revisions") or [])
                    approved_rev = sd.get("approved_revision_id")
                    open_notes = sum(1 for n in (sd.get("notes") or []) if n.get("status") != "resolved")
                    scene_count = len(sd.get("scenes") or [])
                    mtime = sjson.stat().st_mtime
                except Exception:  # noqa: BLE001
                    pass
            elif pjson.is_file():
                try:
                    pd = json.loads(pjson.read_text(encoding="utf-8"))
                    title = pd.get("title") or slug
                    template = pd.get("template") or "bespoke"
                    brand_mode = _infer_brand_mode(template, slug, pd.get("brand"))
                    scene_count = len(pd.get("scenes") or [])
                    mtime = pjson.stat().st_mtime
                except Exception:  # noqa: BLE001
                    continue

            items.append({
                "slug": slug,
                "title": title,
                "template": template,
                "brand_mode": brand_mode,
                "has_preprod": has_preprod,
                "has_source_project": pjson.is_file(),
                "scene_count": scene_count,
                "revision_count": rev_count,
                "approved_revision_id": approved_rev,
                "open_notes_count": open_notes,
                "mtime": round(mtime, 1),
            })

        items.sort(key=lambda x: (0 if x["has_preprod"] else 1, -x["mtime"], x["slug"]))
        return items

    def _derive_session_from_project(self, slug: str) -> dict[str, Any]:
        """Build an in-memory session dict from `projects/<slug>/project.json` WITHOUT writing any file."""
        pdir = self.project_dir(slug)
        pjson = pdir / "project.json"
        if not pjson.is_file():
            raise FileNotFoundError(f"Không tìm thấy project '{slug}' tại {pjson}")
        raw_bytes = pjson.read_bytes()
        raw = json.loads(raw_bytes.decode("utf-8"))
        template = str(raw.get("template") or "bespoke")
        brand_mode = _infer_brand_mode(template, slug, raw.get("brand"))
        scenes = _ensure_unique_scene_ids(
            [_normalize_scene_dict(s, i, pdir) for i, s in enumerate(raw.get("scenes") or [])]
        )

        # Auto-link existing Voice Studio scene WAVs if already rendered on disk
        vs_proj_scenes = self.vs_root / "outputs" / f"project-{slug}" / "scenes"
        for sc in scenes:
            if sc["audio_source"]["mode"] == "none":
                cand_wav = pdir / "media" / "voice" / f"{sc['id']}.wav"
                if not cand_wav.is_file() and vs_proj_scenes.is_dir():
                    cand_wav = vs_proj_scenes / f"{sc['id']}.wav"
                if cand_wav.is_file():
                    chk = validate_local_media_file(cand_wav, expected_kind="audio")
                    if chk.get("ok"):
                        rel_a = (
                            str(cand_wav.relative_to(pdir)).replace("\\", "/")
                            if cand_wav.is_relative_to(pdir)
                            else str(cand_wav)
                        )
                        sc["audio_source"] = {
                            "mode": "scene_file",
                            "path": rel_a,
                            "measured_duration_sec": chk["duration_sec"],
                        }
                        sc["expected_duration_sec"] = round(max(sc["expected_duration_sec"], chk["duration_sec"] + 0.4), 2)
                        sc["content_hash"] = _scene_content_hash(sc)

        refs: list[dict[str, Any]] = []
        for idx, src in enumerate(raw.get("sources") or []):
            if isinstance(src, dict) and (src.get("url") or src.get("supports")):
                refs.append({
                    "id": f"src-{idx + 1}",
                    "role": "content_source",
                    "title": f"Nguồn #{idx + 1}",
                    "url": str(src.get("url") or ""),
                    "local_path": "",
                    "data_completeness": "full",
                    "observation": str(src.get("supports") or ""),
                    "apply_to_scenes": [],
                    "allowed_in_production": False,
                })

        est_total = round(sum(float(s["expected_duration_sec"]) for s in scenes), 1)
        return {
            "schema_version": SCHEMA_VERSION,
            "slug": slug,
            "title": str(raw.get("title") or slug),
            "source_project_path": f"projects/{slug}/project.json",
            "source_snapshot_sha256": _sha256_bytes(raw_bytes),
            "brand_mode": brand_mode,
            "template": template,
            "aspect": str(raw.get("aspect") or "9:16"),
            "fps": int(raw.get("fps") or 30),
            "brief": {
                "topic": str(raw.get("title") or slug),
                "audience": "Học sinh phổ thông" if brand_mode == "empire" else "Người xem video ngắn 9:16",
                "message": scenes[-1]["narration"] if scenes else "",
                "target_duration_sec": est_total or 40.0,
                "style_notes": f"Kế thừa từ project sẵn có ({template}).",
            },
            "references": refs,
            "shared_assets": [],
            "voice_config": {
                "mode": "uploaded_per_scene",
                "voice_id": "empire-nam" if brand_mode == "empire" else "ngoc-huyen-2-0",
                "engine": "voxcpm2",
                "full_track_path": None,
                "full_track_markers": [],
            },
            "scenes": scenes,
            "revisions": [],
            "viewed_revisions": [],
            "active_revision_id": None,
            "approved_revision_id": None,
            "notes": [],
            "metrics": {
                "created_at": _now_iso(),
                "session_started_ts": time.time(),
                "first_animatic_ready_ts": None,
                "minutes_to_first_animatic": None,
                "post_review_edit_cycles": 0,
                "render_count": 0,
            },
        }

    def _read_raw_session(self, slug: str) -> dict[str, Any]:
        sjson = self.sidecar_path(slug)
        if sjson.is_file():
            return json.loads(sjson.read_text(encoding="utf-8"))
        return self._derive_session_from_project(slug)

    def _write_raw_session(self, slug: str, session: dict[str, Any]) -> None:
        sjson = self.sidecar_path(slug)
        sjson.parent.mkdir(parents=True, exist_ok=True)
        tmp = sjson.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(session, ensure_ascii=False, indent=2), encoding="utf-8")
        tmp.replace(sjson)

    def get_session(self, slug: str) -> dict[str, Any]:
        """Read session non-destructively (touches zero files on disk) and enrich URLs + diagnostics for UI."""
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            return self.enrich_session_for_client(session)

    # ------------------------------------------------------------------
    # Creation, Brief, Import & Smart Review-Invalidation Save
    # ------------------------------------------------------------------
    def create_session(self, payload: dict[str, Any]) -> dict[str, Any]:
        preset_id = str(payload.get("preset_id") or "").strip()
        if preset_id:
            preset = next((p for p in get_pilot_templates() if p["id"] == preset_id), None)
            if not preset:
                raise ValueError(f"Không tìm thấy mẫu khởi tạo '{preset_id}'")
            merged = copy.deepcopy(preset)
            if payload.get("slug"):
                merged["slug"] = payload["slug"]
            if payload.get("title"):
                merged["title"] = payload["title"]
            payload = merged

        from_project = str(payload.get("from_project_slug") or "").strip()
        if from_project:
            clean_slug = slugify(from_project, max_len=60)
            with self._lock_for(clean_slug):
                session = self._read_raw_session(clean_slug)
                # Note: still do NOT touch `project.json`; save `preprod.json` only if explicitly requested
                if payload.get("persist", False):
                    self._write_raw_session(clean_slug, session)
                return self.enrich_session_for_client(session)

        raw_title = str(payload.get("title") or (payload.get("brief") or {}).get("topic") or "ban-nhap-moi").strip()
        clean_slug = slugify(str(payload.get("slug") or raw_title), max_len=60)
        with self._lock_for(clean_slug):
            pdir = self.project_dir(clean_slug)
            pjson = pdir / "project.json"
            brand_mode = str(payload.get("brand_mode") or "bespoke").strip().lower()
            if brand_mode not in ("bespoke", "empire", "template"):
                brand_mode = "bespoke"
            default_tpl = "empire/vi-sao" if brand_mode == "empire" else "bespoke"
            template = str(payload.get("template") or default_tpl).strip()
            aspect = str(payload.get("aspect") or "9:16").strip()
            if aspect not in ("9:16", "16:9", "1:1"):
                aspect = "9:16"

            brief_in = dict(payload.get("brief") or {})
            target_dur = float(brief_in.get("target_duration_sec") or 40.0)
            raw_scenes = payload.get("scenes") or [
                {
                    "id": "hook",
                    "kind": "hook",
                    "title": raw_title,
                    "narration": f"{raw_title}. Mở đầu bằng câu hỏi hoặc hình ảnh trực quan ngay giây đầu tiên.",
                    "visual_note": "Vật thể chính xuất hiện ngay ở t=0.0s.",
                    "expected_duration_sec": round(min(8.0, target_dur * 0.2), 1),
                },
                {
                    "id": "explain",
                    "kind": "explain",
                    "title": "Giải thích cơ chế trực quan",
                    "narration": str(brief_in.get("message") or "Điền lời giải thích cơ chế gắn liền với hình minh họa."),
                    "visual_note": "Sơ đồ / vật thể biến đổi theo từng vế câu.",
                    "expected_duration_sec": round(max(10.0, target_dur * 0.55), 1),
                },
                {
                    "id": "answer",
                    "kind": "answer" if brand_mode == "empire" else "outro",
                    "title": "Chốt ý cốt lõi",
                    "narration": "Tóm lại quy luật cốt lõi trong một câu ngắn gọn để người xem nhớ ngay.",
                    "visual_note": "Chốt tỉ lệ / kết luận rõ ràng.",
                    "expected_duration_sec": round(max(6.0, target_dur * 0.25), 1),
                },
            ]
            scenes = _ensure_unique_scene_ids([_normalize_scene_dict(s, i, pdir) for i, s in enumerate(raw_scenes)])

            # Auto-bind local media & pilot voice files if already present in `projects/<slug>/media/`
            for sc in scenes:
                if sc["visual_source"]["mode"] == "sketch_auto":
                    for cand_img in (
                        pdir / "media" / f"{sc['id']}.png",
                        pdir / "media" / f"diagram-{sc['id']}.png",
                    ):
                        if cand_img.is_file():
                            sc["visual_source"]["mode"] = "local_asset"
                            sc["visual_source"]["path"] = f"media/{cand_img.name}"
                            sc["visual_source"]["production_status"] = "ready_local"
                            break
                if sc["audio_source"]["mode"] == "none":
                    for cand_aud in (
                        pdir / "media" / "voice" / f"{sc['id']}.wav",
                        pdir / "media" / f"{sc['id']}.wav",
                        self.session_work_dir(clean_slug) / "pilot-voice" / f"{sc['id']}.wav",
                    ):
                        if cand_aud.is_file():
                            chk = validate_local_media_file(cand_aud, expected_kind="audio")
                            if chk.get("ok"):
                                rel_p = (
                                    str(cand_aud.relative_to(pdir)).replace("\\", "/")
                                    if cand_aud.is_relative_to(pdir)
                                    else self._rel_to_workspace(cand_aud)
                                )
                                sc["audio_source"] = {
                                    "mode": "scene_file",
                                    "path": rel_p,
                                    "measured_duration_sec": chk["duration_sec"],
                                }
                                break
                sc["content_hash"] = _scene_content_hash(sc)

            session = {
                "schema_version": SCHEMA_VERSION,
                "slug": clean_slug,
                "title": raw_title,
                "source_project_path": f"projects/{clean_slug}/project.json" if pjson.is_file() else None,
                "source_snapshot_sha256": _sha256_bytes(pjson.read_bytes()) if pjson.is_file() else None,
                "brand_mode": brand_mode,
                "template": template,
                "aspect": aspect,
                "fps": int(payload.get("fps") or 30),
                "brief": {
                    "topic": str(brief_in.get("topic") or raw_title),
                    "audience": str(brief_in.get("audience") or ""),
                    "message": str(brief_in.get("message") or ""),
                    "target_duration_sec": target_dur,
                    "style_notes": str(brief_in.get("style_notes") or ""),
                },
                "references": list(payload.get("references") or []),
                "shared_assets": list(payload.get("shared_assets") or []),
                "voice_config": {
                    "mode": "uploaded_per_scene",
                    "voice_id": "empire-nam" if brand_mode == "empire" else "ngoc-huyen-2-0",
                    "engine": "voxcpm2",
                    "full_track_path": None,
                    "full_track_markers": [],
                    **(payload.get("voice_config") or {}),
                },
                "scenes": scenes,
                "revisions": [],
                "viewed_revisions": [],
                "active_revision_id": None,
                "approved_revision_id": None,
                "notes": [],
                "metrics": {
                    "created_at": _now_iso(),
                    "session_started_ts": time.time(),
                    "first_animatic_ready_ts": None,
                    "minutes_to_first_animatic": None,
                    "post_review_edit_cycles": 0,
                    "render_count": 0,
                },
            }
            self._write_raw_session(clean_slug, session)
            return self.enrich_session_for_client(session)

    def save_draft(self, slug: str, patch: dict[str, Any]) -> dict[str, Any]:
        """Persist edits to brief, references, shared_assets, voice_config, or scenes with review invalidation."""
        clean = slugify(slug, max_len=60)
        ws_root = self.work_root.parent.resolve()
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            pdir = self.project_dir(clean)
            old_fingerprint = _working_inputs_fingerprint(session)
            old_shared_by_id = {str(a.get("id")): a for a in (session.get("shared_assets") or []) if a.get("id")}
            old_voice_cfg = copy.deepcopy(session.get("voice_config") or {})

            if "title" in patch and str(patch["title"]).strip():
                session["title"] = str(patch["title"]).strip()
            if "brand_mode" in patch and patch["brand_mode"] in ("bespoke", "empire", "template"):
                session["brand_mode"] = patch["brand_mode"]
                if patch["brand_mode"] == "empire" and session.get("template") == "bespoke":
                    session["template"] = "empire/vi-sao"
                elif patch["brand_mode"] == "bespoke" and str(session.get("template", "")).startswith("empire"):
                    session["template"] = "bespoke"
            if "template" in patch and str(patch["template"]).strip():
                session["template"] = str(patch["template"]).strip()
            if "aspect" in patch and patch["aspect"] in ("9:16", "16:9", "1:1"):
                session["aspect"] = patch["aspect"]
            if "brief" in patch and isinstance(patch["brief"], dict):
                session["brief"] = {**session.get("brief", {}), **patch["brief"]}
            if "references" in patch and isinstance(patch["references"], list):
                norm_refs = []
                for i, r in enumerate(patch["references"]):
                    if not isinstance(r, dict):
                        continue
                    role = str(r.get("role") or "content_source")
                    # Style samples are NEVER allowed into production media inputs
                    allowed = False if role == "style_sample" else bool(r.get("allowed_in_production", False))
                    ds_clean = copy.deepcopy(r.get("dissect_summary")) if isinstance(r.get("dissect_summary"), dict) else None
                    if isinstance(ds_clean, dict):
                        ds_clean.pop("contact_sheet_url", None)
                    norm_refs.append({
                        "id": str(r.get("id") or f"ref-{i + 1}"),
                        "role": role,
                        "title": str(r.get("title") or f"Tham khảo #{i + 1}"),
                        "url": str(r.get("url") or "").strip(),
                        "local_path": str(r.get("local_path") or "").strip(),
                        "data_completeness": str(r.get("data_completeness") or "full"),
                        "observation": str(r.get("observation") or "").strip(),
                        "apply_to_scenes": [str(x).strip() for x in (r.get("apply_to_scenes") or []) if str(x).strip()],
                        "dissect_summary": ds_clean,
                        "allowed_in_production": allowed,
                    })
                session["references"] = norm_refs

            if "shared_assets" in patch and isinstance(patch["shared_assets"], list):
                norm_shared = []
                for i, a in enumerate(patch["shared_assets"]):
                    if not isinstance(a, dict):
                        continue
                    norm_shared.append({
                        "id": slugify(str(a.get("id") or a.get("name") or f"asset-{i + 1}"), max_len=36),
                        "name": str(a.get("name") or f"Tài sản #{i + 1}").strip(),
                        "path": str(a.get("path") or "").strip(),
                        "continuity_note": str(a.get("continuity_note") or "").strip(),
                        "allowed_in_production": bool(a.get("allowed_in_production", True)),
                    })
                session["shared_assets"] = norm_shared

            if "voice_config" in patch and isinstance(patch["voice_config"], dict):
                session["voice_config"] = {**session.get("voice_config", {}), **patch["voice_config"]}

            new_shared_by_id = {str(a.get("id")): a for a in (session.get("shared_assets") or []) if a.get("id")}
            new_voice_cfg = session.get("voice_config") or {}

            old_scenes: list[dict[str, Any]] = session.get("scenes") or []
            raw_scenes_in = patch["scenes"] if ("scenes" in patch and isinstance(patch["scenes"], list)) else old_scenes
            if raw_scenes_in is not None:
                old_by_id = {s["id"]: s for s in old_scenes}
                old_ids = [s["id"] for s in old_scenes]
                old_junctions: set[tuple[str, str]] = set()
                for idx_o, oid in enumerate(old_ids):
                    prev_id = "__START__" if idx_o == 0 else old_ids[idx_o - 1]
                    old_junctions.add((prev_id, oid))

                incoming = _ensure_unique_scene_ids(
                    [_normalize_scene_dict(s, i, pdir, ws_root) for i, s in enumerate(raw_scenes_in)]
                )
                new_ids = [s["id"] for s in incoming]
                order_changed = old_ids != new_ids and len(old_ids) > 0

                edit_cycles_added = 0
                for idx_n, sc in enumerate(incoming):
                    sid = sc["id"]
                    sc["content_hash"] = _scene_content_hash(sc, new_shared_by_id, new_voice_cfg)
                    prev_sc = old_by_id.get(sid)
                    if prev_sc is None:
                        sc["review_status"] = "pending"
                        sc["approved_in_revision"] = None
                        sc["transition_check_needed"] = False
                        continue

                    prev_hash = _scene_content_hash(prev_sc, old_shared_by_id, old_voice_cfg)
                    if sc["content_hash"] != prev_hash:
                        # Content, visual, shared asset, audio, or pacing changed -> invalidate this scene's review status!
                        if prev_sc.get("review_status") in ("approved", "needs_work"):
                            edit_cycles_added += 1
                        sc["review_status"] = "pending"
                        sc["approved_in_revision"] = None
                        sc["transition_check_needed"] = False
                    else:
                        # Content & local pacing unchanged -> preserve review status!
                        sc["review_status"] = prev_sc.get("review_status", "pending")
                        sc["approved_in_revision"] = prev_sc.get("approved_in_revision")
                        sc["transition_check_needed"] = bool(prev_sc.get("transition_check_needed", False))

                    # If scene order changed, flag newly formed cut boundaries for transition review
                    if order_changed:
                        prev_neighbor = "__START__" if idx_n == 0 else new_ids[idx_n - 1]
                        if (prev_neighbor, sid) not in old_junctions:
                            sc["transition_check_needed"] = True

                if edit_cycles_added > 0:
                    session["metrics"]["post_review_edit_cycles"] = (
                        int(session["metrics"].get("post_review_edit_cycles") or 0) + edit_cycles_added
                    )
                session["scenes"] = incoming

            new_fingerprint = _working_inputs_fingerprint(session)
            if new_fingerprint != old_fingerprint:
                # Working draft diverged from previously locked revision; historic revisions stay intact
                session["approved_revision_id"] = None

            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    def import_json_scenes(self, slug: str, raw_json_text: str) -> dict[str, Any]:
        """Import either a full `project.json` object or a `scenes` array pasted from AI into the storyboard."""
        data = json.loads(raw_json_text)
        if isinstance(data, list):
            scenes_in = data
            patch: dict[str, Any] = {"scenes": scenes_in}
        elif isinstance(data, dict) and isinstance(data.get("scenes"), list):
            patch = {"scenes": data["scenes"]}
            if data.get("title"):
                patch["title"] = data["title"]
            if data.get("template"):
                patch["template"] = data["template"]
            if data.get("aspect") in ("9:16", "16:9", "1:1"):
                patch["aspect"] = data["aspect"]
        else:
            raise ValueError("JSON nhập vào cần là đối tượng có mảng `scenes` hoặc mảng các cảnh `[...]`.")
        return self.save_draft(slug, patch)

    def set_scene_review_status(
        self,
        slug: str,
        scene_id: str,
        status: str,
        *,
        clear_transition_flag: bool = True,
    ) -> dict[str, Any]:
        if status not in REVIEW_STATUSES:
            raise ValueError(f"Trạng thái duyệt không hợp lệ: {status}")
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            found = False
            for sc in session.get("scenes") or []:
                if sc["id"] == scene_id:
                    sc["review_status"] = status
                    if clear_transition_flag:
                        sc["transition_check_needed"] = False
                    if status == "approved":
                        sc["approved_in_revision"] = session.get("active_revision_id")
                    elif status == "needs_work":
                        session["approved_revision_id"] = None
                    found = True
                    break
            if not found:
                raise KeyError(f"Không tìm thấy cảnh '{scene_id}'")
            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    # ------------------------------------------------------------------
    # Reference Video Dissect Integration (`vidgen dissect`)
    # ------------------------------------------------------------------
    def attach_dissect_to_reference(self, slug: str, ref_id: str, video_path_raw: str) -> dict[str, Any]:
        from vidgen.dissect import dissect_video

        clean = slugify(slug, max_len=60)
        vp = self._resolve_workspace_file(video_path_raw, clean)
        if vp is None or not vp.is_file():
            raise FileNotFoundError(f"Không tìm thấy video mẫu local: {video_path_raw}")

        out_dir = self.session_work_dir(clean) / f"dissect-{slugify(ref_id, max_len=24)}"
        rep = dissect_video(vp, out_dir=out_dir)
        summary = {
            "duration_sec": rep.duration,
            "aspect": rep.aspect_guess,
            "edit_mode": rep.edit_mode,
            "hard_cuts": rep.hard_cuts,
            "cuts_per_minute": rep.cuts_per_minute,
            "avg_shot_seconds": rep.avg_shot_seconds,
            "palette": rep.palette,
            "beats_count": len(rep.beats),
            "beats": [
                {"index": b.index, "start": b.start, "end": b.end, "duration": b.duration, "kind": b.kind_guess}
                for b in rep.beats[:12]
            ],
            "contact_sheet_rel": self._rel_to_workspace(Path(rep.contact_sheet)) if rep.contact_sheet else None,
            "markdown_rel": self._rel_to_workspace(Path(rep.markdown_path)),
        }

        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            updated = False
            for r in session.get("references") or []:
                if r.get("id") == ref_id:
                    r["local_path"] = video_path_raw
                    r["data_completeness"] = "local_dissect"
                    r["dissect_summary"] = summary
                    if r.get("role") == "style_sample":
                        r["allowed_in_production"] = False
                    updated = True
                    break
            if not updated:
                session.setdefault("references", []).append({
                    "id": ref_id or f"ref-{len(session.get('references') or []) + 1}",
                    "role": "style_sample",
                    "title": f"Giải phẫu mẫu: {vp.name}",
                    "url": "",
                    "local_path": video_path_raw,
                    "data_completeness": "local_dissect",
                    "observation": f"Nhịp {rep.edit_mode}: {rep.cuts_per_minute} cuts/phút, ASL {rep.avg_shot_seconds}s.",
                    "apply_to_scenes": [],
                    "dissect_summary": summary,
                    "allowed_in_production": False,
                })
            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    # ------------------------------------------------------------------
    # Animatic Revisions (Thread-safe, Out-of-order & Failure Resilient)
    # ------------------------------------------------------------------
    def allocate_revision(self, slug: str, job_id: str | None = None) -> tuple[str, dict[str, Any]]:
        """Freeze current working scenes & voice config into a new `vN` revision record (`status='rendering'`)."""
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            revs = session.setdefault("revisions", [])
            rev_num = len(revs) + 1
            rev_id = f"v{rev_num}"
            snap = {
                "title": session.get("title", clean),
                "template": session.get("template", "bespoke"),
                "brand_mode": session.get("brand_mode", "bespoke"),
                "aspect": session.get("aspect", "9:16"),
                "fps": int(session.get("fps") or 30),
                "brief": copy.deepcopy(session.get("brief") or {}),
                "scenes": copy.deepcopy(session.get("scenes") or []),
                "shared_assets": copy.deepcopy(session.get("shared_assets") or []),
                "voice_config": copy.deepcopy(session.get("voice_config") or {}),
                "references": copy.deepcopy(session.get("references") or []),
            }
            fp = _working_inputs_fingerprint(session)
            rec = {
                "revision_id": rev_id,
                "revision_number": rev_num,
                "job_id": job_id,
                "created_at": _now_iso(),
                "created_ts": time.time(),
                "finished_at": None,
                "status": "rendering",
                "error": None,
                "inputs_fingerprint": fp,
                "inputs_snapshot": snap,
                "mp4_rel": None,
                "srt_rel": None,
                "sheet_rel": None,
                "total_duration_sec": 0.0,
                "scenes": [],
                "missing_audio_scenes": [],
                "placeholder_visual_scenes": [],
                "overrun_warnings": [],
                "full_track_markers": [],
            }
            revs.append(rec)
            self._write_raw_session(clean, session)
            return rev_id, copy.deepcopy(rec)

    def execute_allocated_revision(self, slug: str, revision_id: str, log=print) -> dict[str, Any]:
        """Run the 100% offline animatic build for `revision_id` and safely commit its outcome."""
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            rev = next((r for r in (session.get("revisions") or []) if r["revision_id"] == revision_id), None)
            if not rev:
                raise KeyError(f"Không tìm thấy revision '{revision_id}' trong '{clean}'")
            snap = copy.deepcopy(rev["inputs_snapshot"])

        rev_dir = self.session_work_dir(clean) / "revisions" / revision_id
        pdir = self.project_dir(clean)
        try:
            res = build_animatic_revision(
                slug=clean,
                revision_id=revision_id,
                aspect=snap["aspect"],
                brand_mode=snap["brand_mode"],
                scenes_snapshot=snap["scenes"],
                shared_assets=snap["shared_assets"],
                voice_config=snap["voice_config"],
                project_dir=pdir,
                rev_dir=rev_dir,
                workspace_root=self.work_root.parent.resolve(),
                log=log,
            )
            return self.complete_revision(clean, revision_id, res)
        except Exception as exc:  # noqa: BLE001
            self.fail_revision(clean, revision_id, str(exc))
            raise

    def complete_revision(self, slug: str, revision_id: str, res: AnimaticBuildResult) -> dict[str, Any]:
        """Attach build artifacts to `revision_id` WITHOUT clobbering newer working drafts or newer ready revisions."""
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            rev = next((r for r in (session.get("revisions") or []) if r["revision_id"] == revision_id), None)
            if not rev:
                raise KeyError(f"Revision '{revision_id}' không tồn tại")

            rev["status"] = "ready"
            rev["error"] = None
            rev["finished_at"] = _now_iso()
            rev["mp4_rel"] = self._rel_to_workspace(res.mp4_path)
            rev["srt_rel"] = self._rel_to_workspace(res.srt_path)
            rev["sheet_rel"] = self._rel_to_workspace(res.sheet_path) if res.sheet_path else None
            rev["total_duration_sec"] = res.total_duration_sec
            rev["scenes"] = res.scenes
            rev["missing_audio_scenes"] = res.missing_audio_scenes
            rev["placeholder_visual_scenes"] = res.placeholder_visual_scenes
            rev["overrun_warnings"] = res.overrun_warnings
            rev["full_track_markers"] = res.full_track_markers

            # Update pilot telemetry
            metrics = session.setdefault("metrics", {})
            metrics["render_count"] = int(metrics.get("render_count") or 0) + 1
            if not metrics.get("first_animatic_ready_ts"):
                now_t = time.time()
                metrics["first_animatic_ready_ts"] = now_t
                started_t = float(metrics.get("session_started_ts") or now_t)
                metrics["minutes_to_first_animatic"] = round(max(0.01, (now_t - started_t) / 60.0), 2)

            # Active revision always tracks the highest-numbered READY revision (so a late v1 never overwrites v2!)
            ready_revs = [r for r in (session.get("revisions") or []) if r.get("status") == "ready"]
            if ready_revs:
                highest_ready = max(ready_revs, key=lambda r: int(r.get("revision_number") or 0))
                session["active_revision_id"] = highest_ready["revision_id"]

            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    def fail_revision(self, slug: str, revision_id: str, error_message: str) -> dict[str, Any]:
        """Mark `revision_id` as failed while keeping the previous successful animatic active & playable."""
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            rev = next((r for r in (session.get("revisions") or []) if r["revision_id"] == revision_id), None)
            if rev:
                rev["status"] = "failed"
                rev["error"] = error_message
                rev["finished_at"] = _now_iso()

            ready_revs = [r for r in (session.get("revisions") or []) if r.get("status") == "ready"]
            if ready_revs:
                highest_ready = max(ready_revs, key=lambda r: int(r.get("revision_number") or 0))
                session["active_revision_id"] = highest_ready["revision_id"]

            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    def render_animatic_sync(self, slug: str, log=print) -> dict[str, Any]:
        """Convenience synchronous wrapper for CLI & unit tests."""
        rev_id, _ = self.allocate_revision(slug)
        return self.execute_allocated_revision(slug, rev_id, log=log)

    def mark_revision_viewed(self, slug: str, revision_id: str) -> dict[str, Any]:
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            rev = next((r for r in (session.get("revisions") or []) if r["revision_id"] == revision_id), None)
            if not rev:
                raise KeyError(f"Không tìm thấy revision '{revision_id}'")
            viewed = set(session.get("viewed_revisions") or [])
            viewed.add(revision_id)
            session["viewed_revisions"] = sorted(viewed)
            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    def prepare_scratch_voice_job(self, slug: str, voice_id: str, engine: str = "voxcpm2") -> tuple[Path, Path, dict[str, Any]]:
        """Validate local Voice Studio readiness and stage a temporary script file inside `work/` (never touching source)."""
        clean = slugify(slug, max_len=60)
        readiness = check_local_voice_readiness(
            engine=engine,
            voice_id=voice_id,
            vs_root=self.vs_root,
            vs_python=self.vs_python,
            file_url=self._file_url,
        )
        if not readiness.get("ready"):
            raise ValueError(f"{readiness['message']} {readiness['fallback_hint']}".strip())

        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            scenes = session.get("scenes") or []
            if not scenes:
                raise ValueError("Chưa có cảnh nào để tổng hợp lời đọc tạm.")
            scratch_dir = self.session_work_dir(clean) / "scratch-voice" / f"{slugify(voice_id)}-{engine}"
            scratch_dir.mkdir(parents=True, exist_ok=True)
            temp_proj = scratch_dir / "temp_scenes.json"
            temp_proj.write_text(
                json.dumps(
                    {
                        "title": session.get("title") or clean,
                        "scenes": [{"id": s["id"], "narration": s.get("narration") or ""} for s in scenes],
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )
            return temp_proj, scratch_dir, readiness

    def bind_scratch_voice_outputs(self, slug: str, out_dir: Path, voice_id: str, engine: str) -> dict[str, Any]:
        """Attach newly synthesized local per-scene WAVs from `out_dir/scenes/*.wav` into the working draft."""
        clean = slugify(slug, max_len=60)
        scenes_wav_dir = out_dir / "scenes"
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            old_vc = copy.deepcopy(session.get("voice_config") or {})
            shared_by_id = {str(a.get("id")): a for a in (session.get("shared_assets") or []) if a.get("id")}
            session.setdefault("voice_config", {})["mode"] = "local_clone"
            session["voice_config"]["voice_id"] = voice_id
            session["voice_config"]["engine"] = engine
            bound = 0
            for sc in session.get("scenes") or []:
                old_h = _scene_content_hash(sc, shared_by_id, old_vc)
                wav_p = scenes_wav_dir / f"{sc['id']}.wav"
                if wav_p.is_file():
                    chk = validate_local_media_file(wav_p, expected_kind="audio")
                    if chk.get("ok"):
                        sc["audio_source"] = {
                            "mode": "voice_studio_scene",
                            "path": self._rel_to_workspace(wav_p),
                            "measured_duration_sec": chk["duration_sec"],
                        }
                        new_h = _scene_content_hash(sc, shared_by_id, session["voice_config"])
                        sc["content_hash"] = new_h
                        if new_h != old_h:
                            sc["review_status"] = "pending"
                            sc["approved_in_revision"] = None
                        bound += 1
            if bound > 0:
                session["approved_revision_id"] = None
            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    # ------------------------------------------------------------------
    # Frame-Accurate Timecoded Notes Across Revisions
    # ------------------------------------------------------------------
    def add_note(
        self,
        slug: str,
        *,
        revision_id: str,
        text: str,
        global_time_sec: float | None = None,
        scene_id: str | None = None,
        scene_offset_sec: float | None = None,
        mark_scene_needs_work: bool = False,
    ) -> dict[str, Any]:
        clean_txt = str(text or "").strip()
        if not clean_txt:
            raise ValueError("Nội dung ghi chú không được để trống.")

        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            rev = next((r for r in (session.get("revisions") or []) if r["revision_id"] == revision_id), None)
            if not rev or rev.get("status") != "ready":
                raise ValueError(f"Cần chọn một bản nháp đã render thành công để ghim ghi chú (revision '{revision_id}' chưa sẵn sàng).")

            rev_scenes: list[dict[str, Any]] = rev.get("scenes") or []
            if not rev_scenes:
                raise ValueError(f"Revision '{revision_id}' không có thông tin mốc cảnh.")

            resolved_sc: dict[str, Any] | None = None
            if scene_id:
                resolved_sc = next((s for s in rev_scenes if s["scene_id"] == scene_id), None)
            if resolved_sc is None and global_time_sec is not None:
                gt = max(0.0, float(global_time_sec))
                for s in rev_scenes:
                    if float(s["start_sec"]) <= gt <= float(s["end_sec"]) + 0.05:
                        resolved_sc = s
                        break
                if resolved_sc is None:
                    resolved_sc = rev_scenes[-1] if gt >= float(rev_scenes[-1]["start_sec"]) else rev_scenes[0]
            if resolved_sc is None:
                resolved_sc = rev_scenes[0]

            sc_start = float(resolved_sc["start_sec"])
            sc_dur = float(resolved_sc["duration_sec"])
            if scene_offset_sec is not None:
                off = max(0.0, min(sc_dur, float(scene_offset_sec)))
            elif global_time_sec is not None:
                off = max(0.0, min(sc_dur, float(global_time_sec) - sc_start))
            else:
                off = 0.0

            gt_exact = round(sc_start + off, 2)
            off_exact = round(off, 2)

            notes = session.setdefault("notes", [])
            next_idx = 1 + max(
                (int(str(n.get("id", "0")).split("-")[-1]) for n in notes if str(n.get("id", "")).startswith("note-")),
                default=0,
            )
            note = {
                "id": f"note-{next_idx:04d}",
                "revision_id": revision_id,
                "scene_id": resolved_sc["scene_id"],
                "scene_offset_sec": off_exact,
                "global_time_sec": gt_exact,
                "text": clean_txt,
                "status": "open",
                "created_at": _now_iso(),
            }
            notes.append(note)

            if mark_scene_needs_work:
                for w_sc in session.get("scenes") or []:
                    if w_sc["id"] == resolved_sc["scene_id"]:
                        w_sc["review_status"] = "needs_work"
                        session["approved_revision_id"] = None
                        break

            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    def update_note(self, slug: str, note_id: str, *, status: str | None = None, text: str | None = None) -> dict[str, Any]:
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            note = next((n for n in (session.get("notes") or []) if n.get("id") == note_id), None)
            if not note:
                raise KeyError(f"Không tìm thấy ghi chú '{note_id}'")
            if status in ("open", "resolved"):
                note["status"] = status
            if text is not None and str(text).strip():
                note["text"] = str(text).strip()
            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    def delete_note(self, slug: str, note_id: str) -> dict[str, Any]:
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            before = len(session.get("notes") or [])
            session["notes"] = [n for n in (session.get("notes") or []) if n.get("id") != note_id]
            if len(session["notes"]) == before:
                raise KeyError(f"Không tìm thấy ghi chú '{note_id}'")
            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    # ------------------------------------------------------------------
    # Revision Approval Gate & Vidgen Handoff Bundle
    # ------------------------------------------------------------------
    def approve_revision(self, slug: str, revision_id: str, *, approve_all_scenes: bool = True) -> dict[str, Any]:
        """Lock an inspected, playable revision so it can be handed off to `vidgen`."""
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            rev = next((r for r in (session.get("revisions") or []) if r["revision_id"] == revision_id), None)
            if not rev or rev.get("status") != "ready":
                raise ValueError(f"Chỉ được chốt phiên bản đã tạo nháp thành công ('{revision_id}' chưa sẵn sàng).")

            mp4_p = self._resolve_workspace_file(rev.get("mp4_rel"), clean)
            if mp4_p is None or not mp4_p.is_file():
                raise ValueError(
                    f"File MP4 nháp của '{revision_id}' trong work/ đã bị dọn. Hãy tạo lại bản nháp và xem kiểm tra trước khi chốt."
                )

            viewed = set(session.get("viewed_revisions") or [])
            if revision_id not in viewed:
                raise ValueError(
                    f"Phiên bản '{revision_id}' chưa được mở phát thử trên trình duyệt. Hãy bấm phát kiểm tra trước khi chốt."
                )

            needs_work_ids = [s["id"] for s in (session.get("scenes") or []) if s.get("review_status") == "needs_work"]
            if needs_work_ids and not approve_all_scenes:
                raise ValueError(f"Còn cảnh đang đánh dấu 'Cần sửa': {', '.join(needs_work_ids)}")

            # Verify if working draft matches the approved revision's inputs; if working draft matches, mark scenes approved
            working_fp = _working_inputs_fingerprint(session)
            if approve_all_scenes and working_fp == rev.get("inputs_fingerprint"):
                for sc in session.get("scenes") or []:
                    sc["review_status"] = "approved"
                    sc["transition_check_needed"] = False
                    sc["approved_in_revision"] = revision_id

            session["approved_revision_id"] = revision_id
            rev["approved_at"] = _now_iso()
            self._write_raw_session(clean, session)
            return self.enrich_session_for_client(session)

    def _build_vidgen_spec_from_revision(
        self,
        slug: str,
        session: dict[str, Any],
        rev: dict[str, Any],
        handoff_dir: Path,
        *,
        preserve_source: bool = False,
    ) -> tuple[dict[str, Any], list[dict[str, Any]]]:
        """Construct a 100% valid `vidgen` `project.json` dict from the frozen `rev` snapshot + stage local media."""
        pdir = self.project_dir(slug)
        source_pjson = pdir / "project.json"
        base_spec: dict[str, Any] = {}
        if source_pjson.is_file():
            try:
                base_spec = json.loads(source_pjson.read_text(encoding="utf-8"))
            except Exception:  # noqa: BLE001
                base_spec = {}

        snap = rev.get("inputs_snapshot") or {}
        brand_mode = str(snap.get("brand_mode") or session.get("brand_mode") or "bespoke")
        template = str(snap.get("template") or session.get("template") or ("empire/vi-sao" if brand_mode == "empire" else "bespoke"))
        renderer = str(base_spec.get("renderer") or "html")
        free_kinds = template in ("bespoke", "creative")

        spec_out: dict[str, Any] = dict(base_spec)
        spec_out["title"] = str(snap.get("title") or session.get("title") or slug)
        spec_out["slug"] = slug
        spec_out["renderer"] = renderer
        spec_out["template"] = template
        spec_out["aspect"] = str(snap.get("aspect") or session.get("aspect") or "9:16")
        spec_out["fps"] = int(snap.get("fps") or session.get("fps") or 30)
        config = snap.get("voice_config") or {}
        if preserve_source and config.get("studio_selection") and config.get("voice_id"):
            spec_out["voice"] = {**(spec_out.get("voice") or {}), "provider": "studio", "name": config["voice_id"]}

        if "voice" not in spec_out:
            spec_out["voice"] = {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+4%", "continuous": True}
        if "sfx" not in spec_out:
            spec_out["sfx"] = "studio" if brand_mode != "empire" else "rich"
        if "brand" not in spec_out:
            if brand_mode == "empire":
                spec_out["brand"] = {"name": "EMPIRE", "series": "VÌ SAO?", "theme": "kem"}
            else:
                spec_out["brand"] = {"name": spec_out["title"], "theme": "midnight-stage"}

        shared_by_id = {
            str(a.get("id")): a
            for a in (snap.get("shared_assets") or [])
            if a.get("id") and bool(a.get("allowed_in_production", True))
        }
        style_ref_paths = {
            str(r.get("local_path")).strip()
            for r in (snap.get("references") or [])
            if r.get("role") == "style_sample" and r.get("local_path")
        }
        style_ref_resolved = {
            rp.resolve()
            for r in (snap.get("references") or [])
            if r.get("role") == "style_sample"
            and r.get("local_path")
            and (rp := self._resolve_workspace_file(str(r.get("local_path")), slug)) is not None
        }

        staged_media_dir = handoff_dir / "media"
        pending_items: list[dict[str, Any]] = []
        out_scenes: list[dict[str, Any]] = []

        originals = {slugify(str(x.get("id") or f"s{i+1}"), max_len=40): x
                     for i, x in enumerate(base_spec.get("scenes") or [])} if preserve_source else {}
        for idx, sc in enumerate(snap.get("scenes") or []):
            sid = str(sc.get("id") or f"s{idx + 1}")
            raw_kind = str(sc.get("kind") or "points").strip() or "points"
            if not free_kinds and raw_kind not in KINDS:
                raw_kind = "explain" if "explain" in KINDS else CORE_KINDS[1]

            sc_obj: dict[str, Any] = {
                "id": sid,
                "kind": raw_kind,
                "narration": str(sc.get("narration") or "").strip(),
            }
            # Merge extra template/bespoke fields (`title`, `options`, `answer`, `pill`, `takeaway`, `cover`, etc.)
            extra = dict(sc.get("extra_data") or {})
            if sc.get("title") and ("title" in extra or raw_kind in KINDS):
                extra["title"] = sc["title"]
            for k, v in extra.items():
                if k not in ("id", "kind", "narration", "image", "images", "emphasis", "sfx_cues"):
                    sc_obj[k] = v

            if sc.get("emphasis"):
                sc_obj["emphasis"] = [str(e) for e in sc["emphasis"] if str(e).strip()]
            if sc.get("sfx_cues"):
                sc_obj["sfx_cues"] = [dict(c) for c in sc["sfx_cues"] if isinstance(c, dict) and c.get("type")]

            vis = dict(sc.get("visual_source") or {})
            vmode = str(vis.get("mode") or "sketch_auto")
            prod_st = str(vis.get("production_status") or "sketch_placeholder")

            chosen_local_file: Path | None = None
            chosen_rel_str: str | None = None

            if vmode == "shared_asset" and vis.get("shared_asset_id"):
                sh = shared_by_id.get(str(vis["shared_asset_id"]))
                if sh and sh.get("path") and sh.get("path") not in style_ref_paths:
                    cand_f = self._resolve_workspace_file(sh["path"], slug)
                    if cand_f is not None and cand_f.resolve() not in style_ref_resolved:
                        chosen_local_file = cand_f
                        chosen_rel_str = str(sh["path"])
            elif vmode == "local_asset" and vis.get("path"):
                raw_vp = str(vis["path"]).strip()
                # Block style-reference assets from leaking into production (both raw & resolved path)
                if raw_vp not in style_ref_paths and bool(vis.get("allowed_in_production", True)):
                    cand_f = self._resolve_workspace_file(raw_vp, slug)
                    if cand_f is not None and cand_f.resolve() not in style_ref_resolved:
                        chosen_local_file = cand_f
                        chosen_rel_str = raw_vp

            if (
                chosen_local_file is not None
                and chosen_local_file.is_file()
                and validate_local_media_file(chosen_local_file, expected_kind="visual").get("ok")
            ):
                # Stage into handoff_dir/media/... so `handoff_dir/project.json` validates self-containedly!
                safe_basename = Path(chosen_local_file.name).name
                if (
                    chosen_rel_str
                    and not Path(chosen_rel_str).is_absolute()
                    and chosen_rel_str.startswith("media/")
                    and ".." not in Path(chosen_rel_str).parts
                ):
                    rel_media = chosen_rel_str
                else:
                    rel_media = f"media/{safe_basename}"
                dest_staged = handoff_dir / rel_media
                if (
                    dest_staged.is_file()
                    and dest_staged.resolve() != chosen_local_file.resolve()
                    and _sha256_bytes(dest_staged.read_bytes()) != _sha256_bytes(chosen_local_file.read_bytes())
                ):
                    rel_media = f"media/{sid}_{safe_basename}"
                    dest_staged = handoff_dir / rel_media
                dest_staged.parent.mkdir(parents=True, exist_ok=True)
                if dest_staged.resolve() != chosen_local_file.resolve():
                    shutil.copyfile(chosen_local_file, dest_staged)
                sc_obj["image"] = {"path": rel_media}
                if prod_st == "needs_shoot":
                    pending_items.append({
                        "scene_id": sid,
                        "status": "needs_shoot",
                        "detail": f"Đang gắn file tạm `{rel_media}` — cần quay/chụp bản chính thức.",
                    })
            elif vmode == "ai_video_pending" and (vis.get("ai_prompt") or vis.get("original_image_spec")):
                orig = vis.get("original_image_spec")
                if isinstance(orig, dict) and (orig.get("video_prompt") or orig.get("prompt")):
                    sc_obj["image"] = dict(orig)
                    if vis.get("ai_prompt"):
                        key_p = "video_prompt" if "video_prompt" in sc_obj["image"] else "prompt"
                        sc_obj["image"][key_p] = str(vis["ai_prompt"])
                else:
                    sc_obj["image"] = {"video_prompt": str(vis["ai_prompt"])}
                pending_items.append({
                    "scene_id": sid,
                    "status": "needs_ai_gen",
                    "detail": f"Chờ sinh AI media (xem chi phí trong `plan.json`): {vis.get('ai_prompt')}",
                })
            else:
                # Sketch placeholder or awaiting live shoot -> do NOT inject fake media path; document in handoff!
                pending_items.append({
                    "scene_id": sid,
                    "status": prod_st,
                    "detail": str(sc.get("visual_note") or "Còn dùng phác thảo storyboard — cần dựng đồ họa Bespoke/Empire hoặc bổ sung footage."),
                })

            original = originals.get(sid)
            if original and not style_ref_paths:
                # Preserve galleries, cue data, custom ids and image options on a narration-only edit.
                merged = {**original, **sc_obj}
                if "id" in original:
                    merged["id"] = original["id"]
                if not vis.get("studio_mode") and "image" in original:
                    merged["image"] = original["image"]
                if vis.get("studio_mode") and "image" not in sc_obj:
                    merged.pop("image", None)
                if not sc.get("emphasis"):
                    merged.pop("emphasis", None)
                sc_obj = merged
            out_scenes.append(sc_obj)

        spec_out["scenes"] = out_scenes

        # Attach content_source URLs to `sources` metadata if present
        content_refs = [
            {"url": r["url"], "supports": r.get("observation") or r.get("title") or ""}
            for r in (snap.get("references") or [])
            if r.get("role") == "content_source" and (r.get("url") or r.get("observation"))
        ]
        if content_refs and not (preserve_source and base_spec.get("sources")):
            spec_out["sources"] = content_refs

        # Parse strictly with repo's `vidgen.spec.parse_project` to guarantee 100% schema compliance
        parse_project(spec_out, root=handoff_dir)
        return spec_out, pending_items

    @staticmethod
    def compute_project_diff(old_spec: dict[str, Any] | None, new_spec: dict[str, Any]) -> dict[str, Any]:
        if not old_spec:
            return {
                "has_existing_source": False,
                "has_changes": True,
                "summary": ["Khởi tạo file `project.json` mới từ bản tiền kỳ đã chốt."],
                "unified_diff": "",
            }

        old_txt = json.dumps(old_spec, ensure_ascii=False, indent=2)
        new_txt = json.dumps(new_spec, ensure_ascii=False, indent=2)
        if old_txt == new_txt:
            return {
                "has_existing_source": True,
                "has_changes": False,
                "summary": ["Không có khác biệt so với `project.json` nguồn hiện tại."],
                "unified_diff": "",
            }

        summary: list[str] = []
        if old_spec.get("title") != new_spec.get("title"):
            summary.append(f"Đổi tiêu đề: '{old_spec.get('title')}' → '{new_spec.get('title')}'")
        if old_spec.get("template") != new_spec.get("template"):
            summary.append(f"Đổi template: `{old_spec.get('template')}` → `{new_spec.get('template')}`")
        if old_spec.get("aspect") != new_spec.get("aspect"):
            summary.append(f"Đổi tỉ lệ khung: `{old_spec.get('aspect')}` → `{new_spec.get('aspect')}`")

        old_scenes = old_spec.get("scenes") or []
        new_scenes = new_spec.get("scenes") or []
        old_order = [str(s.get("id")) for s in old_scenes]
        new_order = [str(s.get("id")) for s in new_scenes]
        if old_order != new_order:
            summary.append(f"Thứ tự cảnh: [{', '.join(old_order)}] → [{', '.join(new_order)}]")

        old_map = {str(s.get("id")): s for s in old_scenes}
        new_map = {str(s.get("id")): s for s in new_scenes}
        for sid in new_order:
            if sid not in old_map:
                summary.append(f"+ Thêm cảnh mới `{sid}`")
            else:
                os_i, ns_i = old_map[sid], new_map[sid]
                if str(os_i.get("narration") or "").strip() != str(ns_i.get("narration") or "").strip():
                    summary.append(f"✎ Sửa lời đọc cảnh `{sid}`")
                if os_i.get("image") != ns_i.get("image"):
                    summary.append(f"🖼 Đổi tài sản hình cảnh `{sid}`")
        for sid in old_order:
            if sid not in new_map:
                summary.append(f"- Xóa cảnh `{sid}`")

        udiff = "\n".join(
            difflib.unified_diff(
                old_txt.splitlines(),
                new_txt.splitlines(),
                fromfile="projects/source/project.json",
                tofile="handoff/project.json",
                lineterm="",
                n=2,
            )
        )
        return {
            "has_existing_source": True,
            "has_changes": True,
            "summary": summary or ["Cập nhật thông số chi tiết trong `project.json`."],
            "unified_diff": udiff[:12000],
        }

    def export_handoff_package(
        self,
        slug: str,
        *,
        revision_id: str | None = None,
        apply_to_source: bool = False,
        verify_source: bool = False,
    ) -> dict[str, Any]:
        """Export `project.json`, `STORYBOARD.md`, `OPEN-NOTES.md`, `vidgen plan --json` & diff from an approved revision."""
        clean = slugify(slug, max_len=60)
        with self._lock_for(clean):
            session = self._read_raw_session(clean)
            target_rev_id = revision_id or session.get("approved_revision_id")
            if not target_rev_id:
                raise ValueError("Chưa có phiên bản nào được chốt. Hãy bấm 'Chốt phiên bản' sau khi xem nháp trước khi bàn giao.")
            if session.get("approved_revision_id") != target_rev_id:
                raise ValueError(
                    f"Phiên bản '{target_rev_id}' chưa ở trạng thái Đã chốt (hiện chốt: {session.get('approved_revision_id') or 'chưa có'})."
                )

            rev = next((r for r in (session.get("revisions") or []) if r["revision_id"] == target_rev_id), None)
            if not rev or rev.get("status") != "ready":
                raise ValueError(f"Không tìm thấy dữ liệu render hợp lệ cho '{target_rev_id}'.")

            handoff_dir = self.session_work_dir(clean) / f"handoff-{target_rev_id}"
            handoff_dir.mkdir(parents=True, exist_ok=True)

            spec_dict, pending_items = self._build_vidgen_spec_from_revision(
                clean, session, rev, handoff_dir, preserve_source=verify_source)
            handoff_pjson = handoff_dir / "project.json"
            handoff_pjson.write_text(json.dumps(spec_dict, ensure_ascii=False, indent=2), encoding="utf-8")

            # Verify via repo parser & run offline `vidgen plan`
            loaded_proj = load_project(handoff_pjson)
            plan_obj = vidgen_plan.plan_project(loaded_proj, work_root=self.work_root)
            plan_dict = asdict(plan_obj)
            plan_dict["uncached_paid_count"] = len(plan_obj.uncached_paid)
            plan_dict["report_text"] = plan_obj.format_report()
            plan_json_path = handoff_dir / "plan.json"
            plan_json_path.write_text(json.dumps(plan_dict, ensure_ascii=False, indent=2), encoding="utf-8")

            # Build STORYBOARD.md
            snap = rev.get("inputs_snapshot") or {}
            brief = snap.get("brief") or session.get("brief") or {}
            sb_lines = [
                f"# STORYBOARD BÀN GIAO SẢN XUẤT — {spec_dict['title']}",
                "",
                f"- **Slug**: `{clean}` · **Phiên bản duyệt chốt**: `{target_rev_id}` ({rev.get('finished_at') or rev.get('created_at')})",
                f"- **Chế độ / Template**: `{spec_dict['template']}` · **Khung hình**: `{spec_dict['aspect']}` @ `{spec_dict['fps']}fps`",
                f"- **Tổng thời lượng bản nháp**: `{rev.get('total_duration_sec', 0):.2f}s` ({len(spec_dict['scenes'])} cảnh)",
                f"- **Đối tượng xem**: {brief.get('audience') or '—'}",
                f"- **Thông điệp cốt lõi**: {brief.get('message') or '—'}",
                "",
                "## 1. Bảng phân cảnh đã chốt",
                "",
                "| # | `scene.id` | `kind` | Mốc nháp | Lời đọc (`narration`) | Minh họa & hành động cần dựng | Tài sản sản xuất | Nguồn dẫn |",
                "|---:|---|---|---|---|---|---|---|",
            ]
            rev_sc_map = {s["scene_id"]: s for s in (rev.get("scenes") or [])}
            snap_sc_map = {s["id"]: s for s in (snap.get("scenes") or [])}
            for idx, sc_s in enumerate(spec_dict["scenes"], start=1):
                sid = sc_s["id"]
                rsc = rev_sc_map.get(sid, {})
                ssc = snap_sc_map.get(sid, {})
                t_span = f"{format_timecode(rsc.get('start_sec', 0))}–{format_timecode(rsc.get('end_sec', 0))}"
                asset_lbl = (
                    f"`{sc_s['image'].get('path')}`"
                    if isinstance(sc_s.get("image"), dict) and sc_s["image"].get("path")
                    else (
                        "⏳ `video_prompt` (Chờ duyệt phí AI)"
                        if isinstance(sc_s.get("image"), dict) and sc_s["image"].get("video_prompt")
                        else "🎨 Đồ họa code / Placeholder cần dựng"
                    )
                )
                srefs = [f"mẫu:{x}" for x in (ssc.get("style_ref_ids") or [])]
                cites = ", ".join([*(ssc.get("citations") or []), *srefs]) or "—"
                vnote = str(ssc.get("visual_note") or "—").replace("|", "\\|").replace("\n", " ")
                nar_clean = str(sc_s["narration"]).replace("|", "\\|").replace("\n", " ")
                sb_lines.append(
                    f"| {idx} | `{sid}` | `{sc_s['kind']}` | `{t_span}` | {nar_clean} | {vnote} | {asset_lbl} | {cites} |"
                )

            if snap.get("shared_assets"):
                sb_lines.extend(["", "## 2. Tài sản & Điểm giữ nhất quán xuyên cảnh (Continuity)", ""])
                for sh in snap["shared_assets"]:
                    sb_lines.append(
                        f"- **`{sh.get('id')}` ({sh.get('name')})** — File: `{sh.get('path') or 'chưa gắn'}` · "
                        f"Điểm phải giữ: *{sh.get('continuity_note') or '—'}*"
                    )

            if snap.get("references"):
                sb_lines.extend(["", "## 3. Reference nghiên cứu (Không tự đưa mẫu phong cách vào media sản xuất)", ""])
                for r in snap["references"]:
                    sb_lines.append(
                        f"- **[{r.get('role')}] {r.get('title')}** (Dữ liệu: `{r.get('data_completeness')}`) "
                        f"{r.get('url') or r.get('local_path') or ''} — Quan sát: {r.get('observation') or '—'} "
                        f"(Áp dụng: {', '.join(r.get('apply_to_scenes') or []) or 'toàn bài'})"
                    )

            if pending_items:
                sb_lines.extend(["", "## 4. Danh mục Placeholder / Cảnh chờ quay hoặc chờ AI Video", ""])
                for pi in pending_items:
                    sb_lines.append(f"- Cảnh **`{pi['scene_id']}`** (`{pi['status']}`): {pi['detail']}")

            storyboard_md_path = handoff_dir / "STORYBOARD.md"
            storyboard_md_path.write_text("\n".join(sb_lines) + "\n", encoding="utf-8")

            # Build OPEN-NOTES.md
            enriched_notes = self._project_notes(session.get("notes") or [], session.get("revisions") or [], target_rev_id, clean)
            open_notes = [n for n in enriched_notes if n["status"] == "open"]
            resolved_notes = [n for n in enriched_notes if n["status"] == "resolved"]
            notes_lines = [
                f"# GHI CHÚ BÀN GIAO CHO AI / NGƯỜI DỰNG — `{clean}` (Chốt bản `{target_rev_id}`)",
                "",
                f"- Ghi chú đang mở cần lưu ý khi dựng: **{len(open_notes)}**",
                f"- Ghi chú đã xử lý ở các vòng nháp trước: **{len(resolved_notes)}**",
                "",
                "## Ghi chú đang mở (Open Notes)",
                "",
            ]
            if open_notes:
                for n in open_notes:
                    proj_str = (
                        f" → tương ứng `{target_rev_id}` @ `{format_timecode(n['projected_global_sec'])}`"
                        if n["revision_id"] != target_rev_id and n["projected_global_sec"] is not None
                        else ""
                    )
                    notes_lines.append(f"- **{n['ai_citation']}**{proj_str}")
            else:
                notes_lines.append("- *(Không còn ghi chú mở — có thể dựng thẳng theo `project.json` và `STORYBOARD.md`)*")

            if pending_items:
                notes_lines.extend(["", "## Hạng mục hình ảnh cần hoàn thiện khi lên bản Full", ""])
                for pi in pending_items:
                    notes_lines.append(f"- Cảnh `{pi['scene_id']}` [`{pi['status']}`]: {pi['detail']}")

            open_notes_path = handoff_dir / "OPEN-NOTES.md"
            open_notes_path.write_text("\n".join(notes_lines) + "\n", encoding="utf-8")

            # Compute diff against existing `projects/<slug>/project.json`
            pdir = self.project_dir(clean)
            source_pjson = pdir / "project.json"
            old_spec = json.loads(source_pjson.read_text(encoding="utf-8")) if source_pjson.is_file() else None
            diff_info = self.compute_project_diff(old_spec, spec_dict)
            diff_path = handoff_dir / "diff.json"
            diff_path.write_text(json.dumps(diff_info, ensure_ascii=False, indent=2), encoding="utf-8")

            applied_to_source = False
            if apply_to_source:
                pdir.mkdir(parents=True, exist_ok=True)
                # Copy any staged `media/*` files into `projects/<slug>/media/` so `projects/<slug>/project.json` resolves locally
                staged_m = handoff_dir / "media"
                if staged_m.is_dir():
                    dest_m = pdir / "media"
                    dest_m.mkdir(parents=True, exist_ok=True)
                    for mf in staged_m.iterdir():
                        if mf.is_file():
                            dst_f = dest_m / mf.name
                            if not dst_f.exists() or dst_f.resolve() != mf.resolve():
                                shutil.copyfile(mf, dst_f)

                target = source_pjson.with_suffix(".json.tmp") if verify_source else source_pjson
                target.write_text(json.dumps(spec_dict, ensure_ascii=False, indent=2), encoding="utf-8")
                if verify_source:
                    if session.get("source_snapshot_sha256") != (
                            _sha256_bytes(source_pjson.read_bytes()) if source_pjson.exists() else None):
                        target.unlink()
                        raise ValueError("Kịch bản gốc đã đổi ngoài Studio.")
                    target.replace(source_pjson)
                (pdir / "STORYBOARD.md").write_text(storyboard_md_path.read_text(encoding="utf-8"), encoding="utf-8")
                # Scaffold starter stage script ONLY if creating a brand-new project that lacks `film.js` / `visual.js`
                if spec_dict["template"] == "bespoke" and not (pdir / "film.js").is_file():
                    (pdir / "film.js").write_text(BESPOKE_FILM_STARTER.format(title=spec_dict["title"]), encoding="utf-8")
                elif spec_dict["template"].startswith("empire/vi-sao") and not (pdir / "visual.js").is_file():
                    (pdir / "visual.js").write_text(EMPIRE_VISUAL_STARTER.format(title=spec_dict["title"]), encoding="utf-8")

                session["source_project_path"] = f"projects/{clean}/project.json"
                session["source_snapshot_sha256"] = _sha256_bytes(source_pjson.read_bytes())
                applied_to_source = True
                self._write_raw_session(clean, session)

            return {
                "ok": True,
                "slug": clean,
                "revision_id": target_rev_id,
                "applied_to_source": applied_to_source,
                "source_project_path": f"projects/{clean}/project.json",
                "handoff_dir_rel": self._rel_to_workspace(handoff_dir),
                "files": {
                    "project_json_rel": self._rel_to_workspace(handoff_pjson),
                    "project_json_url": self._url_for_file(handoff_pjson),
                    "storyboard_md_rel": self._rel_to_workspace(storyboard_md_path),
                    "storyboard_md_url": self._url_for_file(storyboard_md_path),
                    "open_notes_md_rel": self._rel_to_workspace(open_notes_path),
                    "open_notes_md_url": self._url_for_file(open_notes_path),
                    "plan_json_rel": self._rel_to_workspace(plan_json_path),
                    "plan_json_url": self._url_for_file(plan_json_path),
                },
                "storyboard_markdown": storyboard_md_path.read_text(encoding="utf-8"),
                "open_notes_markdown": open_notes_path.read_text(encoding="utf-8"),
                "pending_items": pending_items,
                "plan": plan_dict,
                "diff": diff_info,
            }

    # ------------------------------------------------------------------
    # Diagnostics, Projections & Client Payload Enrichment
    # ------------------------------------------------------------------
    def _project_notes(
        self,
        notes: list[dict[str, Any]],
        revisions: list[dict[str, Any]],
        target_revision_id: str | None,
        slug: str,
    ) -> list[dict[str, Any]]:
        rev_by_id = {r["revision_id"]: r for r in revisions}
        target_rev = rev_by_id.get(target_revision_id or "")
        target_scenes = {s["scene_id"]: s for s in (target_rev.get("scenes") or [])} if target_rev else {}

        out: list[dict[str, Any]] = []
        for n in notes:
            orig_rev = rev_by_id.get(n["revision_id"])
            orig_mp4 = self._resolve_workspace_file(orig_rev.get("mp4_rel") if orig_rev else None, slug)
            origin_exists = bool(orig_mp4 and orig_mp4.is_file())

            proj_sec: float | None = None
            proj_state = "unrendered"
            if target_rev:
                if n["revision_id"] == target_revision_id:
                    proj_sec = float(n["global_time_sec"])
                    proj_state = "exact"
                elif n["scene_id"] in target_scenes:
                    tsc = target_scenes[n["scene_id"]]
                    raw_off = float(n["scene_offset_sec"])
                    clamped = min(raw_off, float(tsc["duration_sec"]))
                    proj_sec = round(float(tsc["start_sec"]) + clamped, 2)
                    proj_state = "clamped" if raw_off > float(tsc["duration_sec"]) else "shifted"
                else:
                    proj_sec = None
                    proj_state = "scene_removed"

            tc_orig = format_timecode(float(n["global_time_sec"]))
            citation = (
                f"cảnh {n['scene_id']}, {n['revision_id']}, {tc_orig} "
                f"(+{float(n['scene_offset_sec']):.1f}s trong cảnh): {n['text']}"
            )
            out.append({
                **n,
                "global_timecode": tc_orig,
                "origin_artifact_exists": origin_exists,
                "projected_global_sec": proj_sec,
                "projected_timecode": format_timecode(proj_sec) if proj_sec is not None else None,
                "projection_state": proj_state,
                "ai_citation": citation,
            })
        out.sort(key=lambda x: (x["projected_global_sec"] if x["projected_global_sec"] is not None else 9999.0, x["global_time_sec"]))
        return out

    def inspect_diagnostics(self, session: dict[str, Any]) -> dict[str, Any]:
        """Compute live health checks: missing local model, corrupted media, missing audio, placeholders, cleaned work/."""
        slug = session["slug"]
        pdir = self.project_dir(slug)
        vc = session.get("voice_config") or {}
        voice_mode = str(vc.get("mode") or "uploaded_per_scene")

        voice_diag = check_local_voice_readiness(
            engine=str(vc.get("engine") or "voxcpm2"),
            voice_id=str(vc.get("voice_id") or "empire-nam"),
            vs_root=self.vs_root,
            vs_python=self.vs_python,
            file_url=self._file_url,
        )

        corrupted_items: list[dict[str, Any]] = []
        missing_audio_ids: list[str] = []
        placeholder_visual_ids: list[str] = []
        ready_visual_count = 0
        ready_audio_count = 0

        shared_by_id = {str(a.get("id")): a for a in (session.get("shared_assets") or []) if a.get("id")}
        for a in session.get("shared_assets") or []:
            if a.get("path"):
                ap = self._resolve_workspace_file(a["path"], slug)
                chk = validate_local_media_file(ap, expected_kind="visual")
                if not chk.get("ok"):
                    corrupted_items.append({
                        "scope": "shared_asset",
                        "id": a.get("id"),
                        "path": a.get("path"),
                        "error": chk.get("error"),
                    })

        if voice_mode == "uploaded_full_track":
            if vc.get("full_track_path"):
                fp = self._resolve_workspace_file(vc["full_track_path"], slug)
                fchk = validate_local_media_file(fp, expected_kind="audio")
                if not fchk.get("ok"):
                    corrupted_items.append({
                        "scope": "full_track_audio",
                        "id": "full-track",
                        "path": vc["full_track_path"],
                        "error": fchk.get("error"),
                    })
                else:
                    ready_audio_count = len(session.get("scenes") or [])
            else:
                missing_audio_ids = [s["id"] for s in (session.get("scenes") or [])]

        for sc in session.get("scenes") or []:
            sid = sc["id"]
            vis = sc.get("visual_source") or {}
            vmode = vis.get("mode", "sketch_auto")
            if vmode == "local_asset" and vis.get("path"):
                vp = self._resolve_workspace_file(vis["path"], slug)
                vchk = validate_local_media_file(vp, expected_kind="visual")
                if not vchk.get("ok"):
                    corrupted_items.append({
                        "scope": "scene_visual",
                        "scene_id": sid,
                        "path": vis["path"],
                        "error": vchk.get("error"),
                    })
                else:
                    ready_visual_count += 1
            elif vmode == "shared_asset" and vis.get("shared_asset_id"):
                sh = shared_by_id.get(str(vis["shared_asset_id"]))
                if sh and sh.get("path"):
                    vp = self._resolve_workspace_file(sh["path"], slug)
                    vchk = validate_local_media_file(vp, expected_kind="visual")
                    if vchk.get("ok"):
                        ready_visual_count += 1
                    else:
                        corrupted_items.append({
                            "scope": "scene_visual",
                            "scene_id": sid,
                            "path": sh["path"],
                            "error": vchk.get("error"),
                        })
                else:
                    placeholder_visual_ids.append(sid)
            else:
                placeholder_visual_ids.append(sid)

            if voice_mode != "uploaded_full_track":
                aud = sc.get("audio_source") or {}
                if aud.get("mode") in ("scene_file", "voice_studio_scene") and aud.get("path"):
                    ap = self._resolve_workspace_file(aud["path"], slug)
                    achk = validate_local_media_file(ap, expected_kind="audio")
                    if not achk.get("ok"):
                        corrupted_items.append({
                            "scope": "scene_audio",
                            "scene_id": sid,
                            "path": aud["path"],
                            "error": achk.get("error"),
                        })
                    else:
                        ready_audio_count += 1
                else:
                    missing_audio_ids.append(sid)

        total_sc = len(session.get("scenes") or [])
        return {
            "voice_readiness": voice_diag,
            "corrupted_media": corrupted_items,
            "missing_audio_scenes": missing_audio_ids,
            "placeholder_visual_scenes": placeholder_visual_ids,
            "coverage": {
                "total_scenes": total_sc,
                "existing_visual_scenes": ready_visual_count,
                "existing_audio_scenes": ready_audio_count,
            },
        }

    def enrich_session_for_client(self, session: dict[str, Any]) -> dict[str, Any]:
        """Produce a rich JSON-serializable view of the session without mutating disk."""
        out = copy.deepcopy(session)
        slug = out["slug"]
        working_fp = _working_inputs_fingerprint(out)
        out["working_fingerprint"] = working_fp

        # Enrich scene media/audio preview URLs
        for sc in out.get("scenes") or []:
            vis = sc.get("visual_source") or {}
            if vis.get("path"):
                vp = self._resolve_workspace_file(vis["path"], slug)
                vis["preview_url"] = self._url_for_file(vp)
            aud = sc.get("audio_source") or {}
            if aud.get("path"):
                ap = self._resolve_workspace_file(aud["path"], slug)
                aud["preview_url"] = self._url_for_file(ap)
            sc["review_label_vi"] = REVIEW_LABELS_VI.get(sc.get("review_status", "pending"), "Chờ duyệt")

        for sh in out.get("shared_assets") or []:
            if sh.get("path"):
                sp = self._resolve_workspace_file(sh["path"], slug)
                sh["preview_url"] = self._url_for_file(sp)

        for rf in out.get("references") or []:
            ds = rf.get("dissect_summary")
            if isinstance(ds, dict) and ds.get("contact_sheet_rel"):
                cp = self._resolve_workspace_file(ds["contact_sheet_rel"], slug)
                ds["contact_sheet_url"] = self._url_for_file(cp)

        # Enrich revisions & detect cleaned `work/` artifacts
        viewed_set = set(out.get("viewed_revisions") or [])
        for rev in out.get("revisions") or []:
            mp4_p = self._resolve_workspace_file(rev.get("mp4_rel"), slug)
            srt_p = self._resolve_workspace_file(rev.get("srt_rel"), slug)
            sh_p = self._resolve_workspace_file(rev.get("sheet_rel"), slug)
            exists = bool(mp4_p and mp4_p.is_file())
            rev["artifact_exists"] = exists
            rev["needs_rerender"] = rev.get("status") == "ready" and not exists
            rev["mp4_url"] = self._url_for_file(mp4_p) if exists else None
            rev["vtt_url"] = self._vtt_url(srt_p) if (srt_p and srt_p.is_file()) else None
            rev["sheet_url"] = self._url_for_file(sh_p) if (sh_p and sh_p.is_file()) else None
            rev["is_viewed"] = rev["revision_id"] in viewed_set
            rev["matches_working_draft"] = rev.get("inputs_fingerprint") == working_fp
            # Strip bulky `inputs_snapshot` from wire payload to keep UI snappy
            rev.pop("inputs_snapshot", None)

        active_rev_id = out.get("active_revision_id")
        out["notes_enriched"] = self._project_notes(
            out.get("notes") or [],
            session.get("revisions") or [],
            active_rev_id,
            slug,
        )
        out["diagnostics"] = self.inspect_diagnostics(session)

        # Check if working draft has unrendered edits compared to active revision
        active_rev = next((r for r in (out.get("revisions") or []) if r["revision_id"] == active_rev_id), None)
        out["has_unrendered_changes"] = bool(active_rev is None or not active_rev.get("matches_working_draft"))
        return out
