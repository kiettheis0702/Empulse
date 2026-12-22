"""Preflight execution & paid-API planner (`vidgen plan` / `vidgen build --dry-run`).

Inspects project.json and local caches with ZERO network calls so users and agents can approve any paid
requests (OpenAI, Gemini, FPT, Higgsfield, fal.ai) before spending credits.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from . import env, providers, studio_check, tts
from .spec import Project, load_project

ROOT = Path(__file__).resolve().parent.parent
WORK_ROOT = ROOT / "work"


@dataclass
class PlannedAction:
    stage: str           # 'tts' | 'whisper' | 'image' | 'video' | 'stock' | 'website'
    scene_id: str
    provider: str
    model: str
    cached: bool
    paid: bool
    detail: str


@dataclass
class ProjectPlan:
    slug: str
    template: str
    renderer: str
    aspect: str
    fps: int
    scenes: int
    hook_variants: int
    actions: list[PlannedAction] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def uncached_paid(self) -> list[PlannedAction]:
        return [a for a in self.actions if a.paid and not a.cached]

    def format_report(self) -> str:
        lines = [
            f"=== KẾ HOẠCH BUILD (DRY-RUN, KHÔNG GỌI MẠNG): {self.slug} ===",
            f"Template: {self.template} ({self.renderer}) | Tỷ lệ: {self.aspect} @ {self.fps}fps | Cảnh: {self.scenes}"
            + (f" | Hook variants: +{self.hook_variants}" if self.hook_variants else ""),
            "",
        ]
        if not self.actions:
            lines.append("Không có yêu cầu API/mạng bên ngoài (100% offline/local).")
        else:
            lines.append("Các tác vụ tài nguyên & API dự kiến:")
            for a in self.actions:
                tag = "CACHE" if a.cached else ("TRẢ PHÍ/CREDITS" if a.paid else "MIỄN PHÍ/KEY")
                lines.append(f"  [{tag:15s}] {a.stage:8s} | {a.scene_id:12s} | {a.provider}:{a.model} — {a.detail}")
        paid = self.uncached_paid
        lines.append("")
        if paid:
            lines.append(f"CẢNH BÁO CHI PHÍ: Có {len(paid)} lượt gọi dịch vụ có thể tốn phí/credits chưa có trong cache.")
            lines.append("Cần người dùng xác nhận cấu hình và chi phí trước khi chạy `vidgen build` thật.")
        else:
            lines.append("An toàn chi phí: 0 lượt gọi API trả phí mới (mọi tài nguyên trả phí đã cache hoặc dùng nguồn miễn phí/local).")
        if self.warnings:
            lines.append("\nLưu ý:")
            for w in self.warnings:
                lines.append(f"  - {w}")
        return "\n".join(lines)


def _join_script(scenes: list[tuple[str, str]], provider: str = "edge", voice: str | None = None) -> str:
    # Must match tts.synthesize_script exactly (incl. the speaker reset), or the plan reports false cache misses.
    full, _ = tts.join_script_texts(scenes, provider=provider, default_voice=tts._resolved_voice_name(voice, provider))
    return full


def plan_project(project_path: Path | Project, work_root: Path = WORK_ROOT) -> ProjectPlan:
    project = load_project(project_path) if not isinstance(project_path, Project) else project_path
    plan = ProjectPlan(
        slug=project.slug, template=project.template, renderer=project.renderer,
        aspect=project.aspect, fps=project.fps, scenes=len(project.scenes),
        hook_variants=len(project.hook_variants),
    )
    cache_dir = work_root / "_tts-cache"
    asset_dir = work_root / project.slug / "assets"

    # 1. Voice / TTS plan
    v = dict(project.voice)
    prov = tts.pick_provider(v.get("provider"))
    name = v.get("name") or "auto"
    if (name in ("auto", "default")
            or (prov != "edge" and str(name).startswith("vi-VN-"))
            or (prov == "edge" and name in tts.DEFAULT_NAMES.values() and not str(name).startswith("vi-VN-"))):
        name = tts.DEFAULT_NAMES.get(prov, "auto")
    is_studio = prov in tts.STUDIO_PROVIDERS
    v_user = getattr(project, "voice_user", None) or {}
    rate = str(v_user["rate"]) if (is_studio and "rate" in v_user) else ("+0%" if is_studio else str(v.get("rate", "+0%")))
    pitch = "+0Hz" if is_studio else str(v.get("pitch", "+0Hz"))
    style, model = v.get("style"), v.get("model")
    tts_model = str(model or (tts.GEMINI_TTS_MODEL if prov == "gemini" else (tts.OPENAI_TTS_MODEL if prov == "openai" else name)))
    tts_paid = prov in ("openai", "gemini", "fpt")
    continuous = bool(v.get("continuous", True)) and len(project.scenes) > 1
    options = studio_check.readings(project) if is_studio else {}
    if is_studio and (batch := studio_check.scene_batch(project)):
        paths, signature = tts.studio_scene_files(batch, name, cache_dir, rate=rate, style=style, model=model,
                                                  provider=prov, **options)
        hit = bool(tts.cached_studio_scenes(paths, signature))
        plan.actions.append(PlannedAction("tts", "all-scenes", prov, f"{name}/{tts_model}", hit, False,
                                          f"ViVoice theo cảnh ({len(batch)} cảnh)"))
    elif continuous:
        full_text = _join_script([(s.id, s.narration) for s in project.scenes], provider=prov, voice=name)
        hit = studio_check.cached(cache_dir, full_text, name, rate, pitch, prov, style, model, **options)
        plan.actions.append(PlannedAction("tts", "all-scenes", prov, f"{name}/{tts_model}", hit, tts_paid,
                                          f"continuous {len(full_text)} ký tự"))
        if not hit and prov not in ("edge", *tts.STUDIO_PROVIDERS) and bool(v.get("align", True)) and bool(env.get("OPENAI_API_KEY")):
            plan.actions.append(PlannedAction("whisper", "all-scenes", "openai", "whisper-1", False, True,
                                              "căn mốc từng từ cho audio mới"))
    else:
        for sc in project.scenes:
            hit = studio_check.cached(cache_dir, sc.narration.strip(), name, rate, pitch, prov, style, model, **options)
            plan.actions.append(PlannedAction("tts", sc.id, prov, f"{name}/{tts_model}", hit, tts_paid,
                                              f"{len(sc.narration)} ký tự"))
            if not hit and prov not in ("edge", *tts.STUDIO_PROVIDERS) and bool(v.get("align", True)) and bool(env.get("OPENAI_API_KEY")):
                plan.actions.append(PlannedAction("whisper", sc.id, "openai", "whisper-1", False, True,
                                                  "căn mốc từng từ"))

    # 2. Scene media blocks
    img_defaults = project.images or {}
    vid_defaults = project.videos or {}
    for sc in project.scenes:
        blocks: list[tuple[str, dict[str, Any]]] = []
        if sc.image:
            blocks.append((sc.id, sc.image))
        for idx, g in enumerate(sc.images):
            blocks.append((f"{sc.id}[{idx}]", g))
        for label, b in blocks:
            if b.get("path"):
                p = Path(b["path"])
                if not p.is_absolute():
                    p = project.root / p
                if not p.exists():
                    plan.warnings.append(f"[{label}] thiếu file local: {p}")
                continue
            if b.get("video_prompt"):
                vp = (b.get("provider") or vid_defaults.get("provider") or "auto").strip().lower()
                if vp in ("", "auto"):
                    vp = "higgsfield" if providers.higgsfield_auth_header() else ("fal" if providers.fal_auth_header() else "missing-key")
                dur = int(b.get("duration") or vid_defaults.get("duration") or 5)
                kf = b.get("keyframe")
                mode = "I2V" if kf else "T2V"
                if vp == "higgsfield":
                    mid = providers.resolve_higgsfield_model(b.get("model") or vid_defaults.get("model"), "video")
                    compiled = providers.compile_cinema_prompt(
                        b["video_prompt"],
                        style=b.get("style") or vid_defaults.get("style"),
                        camera=b.get("camera") or vid_defaults.get("camera"),
                        optics=b.get("optics") or vid_defaults.get("optics"),
                        aperture=b.get("aperture") or vid_defaults.get("aperture"),
                        style_preset=b.get("style_preset") or vid_defaults.get("style_preset"),
                        katana_preset=b.get("katana_preset"),
                        soul_id=b.get("soul_id") or vid_defaults.get("soul_id"),
                        kind="video", has_keyframe=bool(kf),
                    )
                    kf_sig = ""
                    if isinstance(kf, str) and kf.strip():
                        kfp = Path(kf) if not kf.startswith(("http://", "https://")) else None
                        if kfp is not None:
                            kfp = kfp if kfp.is_absolute() else (project.root / kfp)
                            kf_sig = providers._file_sha256(kfp) if kfp.is_file() else "missing"
                        else:
                            kf_sig = kf.strip()
                    key = providers._hash_key("higgsfield", "video", mid, compiled, project.aspect,
                                              str(dur), str(b.get("seed", vid_defaults.get("seed")) or ""), kf_sig)
                    hit = bool(list(asset_dir.glob(f"hf-{key}.*")))
                    plan.actions.append(PlannedAction("video", label, "higgsfield", mid, hit, True,
                                                      f"{mode} {dur}s — {compiled[:80]}"))
                elif vp == "fal":
                    mid = providers.resolve_fal_model(b.get("model") or vid_defaults.get("model"), "video", has_keyframe=bool(kf))
                    plan.actions.append(PlannedAction("video", label, "fal", mid, False, True,
                                                      f"{mode} {dur}s — {b['video_prompt'][:70]}"))
                else:
                    plan.warnings.append(f"[{label}] video_prompt chưa có HF_KEY hoặc FAL_KEY (sẽ dùng nền fallback)")
            elif b.get("prompt"):
                ip = (b.get("provider") or img_defaults.get("provider") or "auto").strip().lower()
                if ip in ("auto", "best"):
                    ip = "openai" if env.get("OPENAI_API_KEY") else ("gemini" if env.get("GEMINI_API_KEY") else "pollinations")
                if ip == "free":
                    ip = "pollinations"
                paid = ip in ("openai", "gemini", "higgsfield", "fal")
                model_lbl = str(b.get("model") or img_defaults.get("model") or ip)
                plan.actions.append(PlannedAction("image", label, ip, model_lbl, False, paid,
                                                  f"prompt: {b['prompt'][:65]}"))
            elif b.get("query") or b.get("video_query"):
                has_stock = bool(env.get("PEXELS_API_KEY") or env.get("PIXABAY_API_KEY"))
                q = b.get("video_query") or b.get("query")
                plan.actions.append(PlannedAction("stock", label, "pexels/pixabay", "video" if b.get("video_query") else "photo",
                                                  False, False, f"query='{q}'" + ("" if has_stock else " (thiếu key stock)")))
            elif b.get("website"):
                plan.actions.append(PlannedAction("website", label, "playwright", "chrome", False, False, b["website"]))
    return plan
