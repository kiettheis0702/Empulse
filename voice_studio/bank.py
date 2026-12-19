"""Inventory, provenance, and human review of the local voice library."""
from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path

from vidgen.studio_voices import studio_shortcut
from vidgen.voice_card import (Rights, Tuning, VoiceCard, has_card, load_card,
                               normalize_alias, save_card, valid_id)

from .config import VOICES_DIR

V3_URL = "https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo"
RESTRICTED = {"ngoc-huyen", "pham-tuyen"}
# Only used to migrate the four legacy profiles. Runtime settings live on each card.
_LEGACY = {
    "vbee-quoc-huy-pro": ("Quốc Huy Pro", 0.35),
    "vbee-thanh-long-beta": ("Thanh Long Beta", 0.45),
    "vieneu-hai-dang": ("Hải Đăng", 0.45),
    "vieneu-adam-bua": ("Adam bựa", 0.45),
}


def resolve_id(name: str, root: Path) -> str:
    vid = studio_shortcut(name, root) or (name if valid_id(name) else normalize_alias(name))
    if not valid_id(vid) or not (root / vid / "profile.json").is_file():
        raise ValueError(f"Không tìm thấy giọng {name!r}")
    return vid


def _seed(p: dict, vid: str) -> VoiceCard:
    x = p.get("extra") or {}
    source = str(p.get("source_file", "")).lower().replace("\\", "/")
    kind = x.get("source_type") or x.get("source_ecosystem")
    preset = x.get("vieneu_preset", "")
    url = x.get("repo_url", "")
    rights = Rights(source_url=url)
    card = VoiceCard(vid, rights=rights)
    if vid.startswith(("vbee-", "ngoc-huyen-")) or "/vbee/" in source or kind == "vbee_official_demo":
        kind = "vbee_official_demo"
        card.rights = Rights("demo", internal_only=True, source_url=url, note="Demo Vbee")
        card.tuning.room_tone = False
    elif vid.startswith(("auto-", "co-mai")) or any(k in source for k in ("elevenlabs", "gemini_azure", "tiktok/","tiktok-", "tiktok_viral")):
        kind = kind or "third-party"
        card.rights = Rights("third-party", internal_only=True, source_url=url)
    elif kind == "vieneu_v3_preset" and preset:
        internal = normalize_alias(preset) in RESTRICTED
        card.rights = Rights("Apache-2.0 (VieNeu v3 Turbo)", not internal, internal, url or V3_URL,
                             note="Giấy phép model. Kiểm tra đồng ý của người đọc trước khi đăng.")
        card.aliases = [preset]
        card.tuning.room_tone = False
    elif kind == "vieneu_v1_sample" or "/vieneu/assets/samples/" in source:
        kind = "vieneu_v1_sample"
        if (p.get("reference_duration_sec") or 0) < 8:
            card.status = "retired"
    elif vid.startswith("hf-") or kind == "huggingface_open":
        kind = "huggingface_open"
        if url.endswith("/dolly-vn/dolly-audio-1000h-vietnamese"):
            card.rights = Rights("CC-BY-NC-SA-4.0", internal_only=True, source_url=url,
                                 note="Dolly AI Team. Chỉ dùng nghiên cứu phi thương mại.")
        elif url.endswith("/Phitran21/Vietnamese-Adam-TTS-50h"):
            card.rights = Rights("CC-BY-4.0", internal_only=True, source_url=url,
                                 note="Phitran21. Chưa xác minh quyền nguồn giọng tổng hợp.")
    elif x.get("rights_confirmed") is True:
        card.rights = Rights("consent", commercial_ok=True, source_url=url)
    card.tags = dict(source_type=kind or "unknown", gender=p.get("gender"), accent=p.get("accent"),
                     styles=list(x.get("prompt_bank") or {}))
    if vid in _LEGACY:
        alias, scale = _LEGACY[vid]
        card.status = "tested"
        card.aliases = [alias, normalize_alias(alias)]
        native = vid.startswith("vieneu-")
        card.tuning = Tuning(engine="vieneu" if native else "voxcpm2", pause_scale_studio=scale, room_tone=False)
        card.tags["cuda_graph"] = not native
    return card


def migrate_cards(voices_dir: Path, *, overwrite: bool = False) -> list[str]:
    created = []
    for path in sorted(voices_dir.glob("*/profile.json")):
        vid = path.parent.name
        if not overwrite and has_card(voices_dir, vid):
            continue
        p = json.loads(path.read_text(encoding="utf-8-sig"))
        if p.get("voice_id", vid) != vid:
            raise ValueError(f"Mã giọng không khớp {path}")
        save_card(voices_dir, _seed(p, vid))
        created.append(vid)
    return created


def _held_out(folder, extra):
    refs = extra.get("held_out") or []
    if isinstance(refs, str):
        refs = [refs]
    paths = [folder / p for p in refs] + sorted((folder / "held_out").glob("*.wav"))
    return list(dict.fromkeys(p.resolve() for p in paths if p.is_file()))


def audit_bank(voices_dir: Path) -> list[dict]:
    rows = []
    for path in sorted(voices_dir.glob("*/profile.json")):
        vid = path.parent.name
        problems = []
        try:
            p = json.loads(path.read_text(encoding="utf-8-sig"))
        except (OSError, ValueError):
            p = {}
            problems.append("bad_profile")
        try:
            c = load_card(voices_dir, vid, strict=True)
        except (ValueError, TypeError, OSError):
            problems.append("bad_card")
            c = VoiceCard(vid)
        x = p.get("extra") or {}
        sec = p.get("reference_duration_sec") or 0
        held = bool(_held_out(path.parent, x))
        for flag, problem in [(not has_card(voices_dir, vid), "missing_card"), (sec < 8, "short_reference"),
                              (not held, "missing_held_out"), (c.rights.license == "unknown", "unknown_rights"),
                              (not p.get("source_file") or not Path(p["source_file"]).exists(), "missing_source")]:
            if flag:
                problems.append(problem)
        rows.append(dict(voice_id=vid, status=c.status, gender=c.tags.get("gender") or p.get("gender"),
                         accent=c.tags.get("accent") or p.get("accent"), reference_sec=sec, has_held_out=held,
                         styles=c.tags.get("styles") or list(x.get("prompt_bank") or {}),
                         license=c.rights.license, commercial_ok=c.rights.commercial_ok,
                         internal_only=c.rights.internal_only, problems=problems))
    return rows


def record_verdict(voices_dir: Path, voice_id: str, verdict: str, note: str = "", **choice) -> VoiceCard:
    status = {"dat": "certified", "can-sua": "tested", "loai": "retired"}
    if verdict not in status:
        raise ValueError("Phán quyết không hợp lệ")
    vid = resolve_id(voice_id, voices_dir)
    card = load_card(voices_dir, vid, strict=True)
    card.human.append(dict(date=datetime.now().astimezone().isoformat(), verdict=verdict, note=note, **choice))
    card.status = status[verdict]
    save_card(voices_dir, card)
    return card
