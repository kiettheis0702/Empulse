"""Inventory, provenance, and human review of the local voice library."""
from __future__ import annotations

import json
import threading
from datetime import datetime
from pathlib import Path

from voicecard.studio_voices import studio_shortcut
from voicecard.card import (Rights, Tuning, VoiceCard, has_card, load_card,
                               normalize_alias, save_card, valid_id)

from .config import SOURCES_DIR, VOICES_DIR

CARD_LOCK = threading.Lock()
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
    url = x.get("repo_url") or x.get("official_demo_url") or ""
    rights = Rights(source_url=url)
    card = VoiceCard(vid, rights=rights)
    if vid.startswith(("vbee-", "ngoc-huyen-")) or "/vbee/" in source or kind == "vbee_official_demo":
        kind = "vbee_official_demo"
        card.rights = Rights("demo", internal_only=True, source_url=url, note="Demo Vbee")
        card.tuning.room_tone = False
    elif vid.startswith(("auto-", "co-mai")) or any(k in source for k in ("elevenlabs", "gemini_azure", "/tiktok/", "/tiktok-", "/tiktok_viral")):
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


def held_out_paths(profile) -> list[Path]:
    return _held_out(profile.dir, profile.extra or {})


def make_held_out(voice_id: str, source: Path, start: float, end: float, *, force=False) -> Path:
    import re
    import soundfile as sf

    folder = VOICES_DIR / resolve_id(voice_id, VOICES_DIR)
    p = json.loads((folder / "profile.json").read_text(encoding="utf-8"))
    if start < 0 or not 6 <= end - start <= 15:
        raise ValueError("Cần đoạn từ 6 đến 15 giây")
    if any(p.get(k) and source.resolve() == Path(p[k]).resolve() for k in ("prompt_wav", "reference_wav")):
        raise ValueError("Nguồn trùng mẫu tham chiếu")
    windows = [(float(a), float(b)) for a, b in re.findall(
        r"(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)\s*(?=giây|s\b|và|,|$)", p.get("notes", ""))]
    for slot in (p.get("extra", {}).get("prompt_bank") or {}).values():
        for a, b in [("start", "end"), ("start_sec", "end_sec"), ("source_start", "source_end")]:
            if a in slot and b in slot:
                windows.append((float(slot[a]), float(slot[b])))
    if any(start < b and end > a for a, b in windows):
        raise ValueError("Đoạn trùng với prompt hoặc reference")
    if not windows and not force:
        raise ValueError("Không biết mốc mẫu. Xác minh thủ công trước khi dùng --force.")
    with sf.SoundFile(source) as f:
        sr = f.samplerate
        if round(end * sr) > len(f):
            raise ValueError("Mốc vượt độ dài nguồn")
        f.seek(round(start*sr))
        y = f.read(round(end*sr) - round(start*sr), dtype="float32")
    dest = folder / "held_out" / f"{source.stem}-{round(start*1000)}-{round(end*1000)}.wav"
    dest.parent.mkdir(exist_ok=True)
    sf.write(dest, y, sr, subtype="PCM_24")
    return dest


NEW_PRESETS = ["Xuân Vĩnh", "Thanh Bình", "Ngọc Linh", "Đoan Trang", "Thục Đoan",
               "Minh Triết", "Đức Trí", "Kim Thanh", "Adam", "Ngọc Huyền", "Phạm Tuyên"]

# Installer catalog only. The local model supplies the audio on the target machine.
STARTER_PRESETS = {
    "Bắc": ("Hải Đăng", "Adam bựa", "Thiện Minh", "Thiền Tâm Đức", "Mai Anh", "Minh Đức",
            "Trúc Ly", "Quỳnh Anh", "Quốc Tuấn", "Xuân Vĩnh", "Thanh Bình", "Ngọc Linh", "Đoan Trang"),
    "Trung": ("Quang Sơn", "Ngọc Trân"),
    "Nam": ("Thùy Dung", "Thái Sơn", "Mỹ Duyên", "Thục Đoan", "Minh Triết", "Đức Trí", "Kim Thanh", "Adam"),
}


def _native_audio(names, passage):
    import numpy as np
    from .config import check_hardware
    from .engines.vieneu_engine import VieNeuV3TurboEngine

    if not names:
        return
    check_hardware(8)
    engine = VieNeuV3TurboEngine()
    try:
        presets = {p["name"]: p for p in engine.list_builtin_presets()}
        for name in names:
            check_hardware(8)
            if name not in presets:
                raise ValueError(f"Thiếu preset {name}")
            audio = engine.tts.infer(text=passage, voice=name, denoise=False, use_ref_codes=True,
                                     temperature=.78, top_k=25, top_p=.95, apply_watermark=True, batch_size=1)
            yield name, np.asarray(audio, dtype=np.float32).reshape(-1), engine.sample_rate, presets[name]["gender"]
    finally:
        engine.unload()


def _enroll(source, **kwargs):
    from .enroll import enroll_voice
    return enroll_voice(source, **kwargs)


def import_vieneu_presets(names: list[str], *, passage: str, internal_only: set[str]) -> list[str]:
    import soundfile as sf
    from .enroll import slugify_voice_id

    missing = {name: "vieneu-" + slugify_voice_id(name) for name in names}
    missing = {name: vid for name, vid in missing.items() if not (VOICES_DIR / vid / "profile.json").exists()}
    created = []
    for name, audio, sr, gender in _native_audio(list(missing), passage):
        vid = missing[name]
        dest = SOURCES_DIR / "vieneu_v3_presets" / f"{vid}.wav"
        dest.parent.mkdir(parents=True, exist_ok=True)
        if dest.exists():
            raise FileExistsError(dest)
        if not 12 <= len(audio) / sr <= 15.5:
            # Enrollment ignores a manual transcript beyond 15.5 seconds.
            from .mastering import _apply_pitch_preserving_tempo
            audio = _apply_pitch_preserving_tempo(audio, sr, (len(audio) / sr) / 12.6)
        if not 12 <= len(audio) / sr <= 15.5:
            raise ValueError(f"{name}: độ dài mẫu ngoài giới hạn")
        sf.write(dest, audio, sr, subtype="PCM_24")
        extra = dict(vieneu_preset=name, source_type="vieneu_v3_preset", license="Apache-2.0", repo_url=V3_URL)
        accent = next((region for region, presets in STARTER_PRESETS.items() if name in presets), "Bắc")
        _enroll(dest, voice_id=vid, display_name=name, gender=gender or "auto", separate_vocals="never",
                accent=accent, transcript=passage, extra=extra)
        card = _seed(json.loads((VOICES_DIR / vid / "profile.json").read_text(encoding="utf-8")), vid)
        # A new recording has not inherited listening approval from a legacy profile.
        card.status = "draft"
        card.tuning.engine = "vieneu"
        if name in internal_only:
            card.rights.internal_only = True
            card.rights.commercial_ok = False
        save_card(VOICES_DIR, card)
        created.append(vid)
    return created


def render_preset_references(root: Path, *, only: set[str] | None = None) -> list[str]:
    import soundfile as sf
    names = {}
    for path in root.glob("*/profile.json"):
        if only is not None and path.parent.name not in only:
            continue
        p = json.loads(path.read_text(encoding="utf-8"))
        extra = p.get("extra", {})
        if extra.get("vieneu_preset") and not _held_out(path.parent, extra):
            names[extra["vieneu_preset"]] = path.parent
    text = ("Chúng ta cùng thử một cách khác nhé. Hãy đặt tờ giấy bên cạnh chiếc cốc, "
            "rồi từ từ rót nước vào cho đến khi nhìn thấy hình vẽ thay đổi.")
    created = []
    for name, audio, sr, _ in _native_audio(list(names), text):
        folder = names[name]
        if not 6 <= len(audio) / sr <= 15:
            continue
        card = load_card(root, folder.name, strict=True)
        path = folder / "held_out" / "native.wav"
        path.parent.mkdir(exist_ok=True)
        sf.write(path, audio, sr, subtype="PCM_24")
        card.tags["held_out_kind"] = "native_render"
        save_card(root, card)
        created.append(folder.name)
    return created


def bank_calibration(voices_dir: Path) -> dict:
    votes = [v for p in voices_dir.glob("*/card.json") for v in load_card(voices_dir, p.parent.name).human
             if v.get("picked") and v.get("choice")]
    result = dict(count=len(votes), winner_rate=None, spearman=None)
    if len(votes) >= 20:
        from scipy.stats import spearmanr
        result["winner_rate"] = sum(v["choice"]["role"] == "winner" for v in votes) / len(votes)
        pairs = [(mos, label == v["picked"]) for v in votes for label, mos in v.get("options", {}).items()
                 if mos is not None]
        if len({p[0] for p in pairs}) > 1 and len({p[1] for p in pairs}) > 1:
            result["spearman"] = float(spearmanr(*zip(*pairs)).statistic)
    return result


def lint_script(voice_id: str, text: str) -> list[str]:
    """Legacy list of messages, including the original manual math and word checks."""
    import re
    from .normalizer import VietnameseTextNormalizer, is_plausible_vietnamese_ascii_syllable
    from .script_check import check_script

    vid = resolve_id(voice_id, VOICES_DIR)
    normalizer = VietnameseTextNormalizer()
    report = check_script([(None, text)], voice_id=vid, voices_dir=VOICES_DIR, normalizer=normalizer)
    warnings = [issue.message for issue in report.issues]
    plain = re.sub(r"<(math|en)>.*?</\1>|\[[^\]]*\]", " ", text, flags=re.S | re.I)

    def covered(w):
        return w in normalizer.abbreviations or any(
            k.casefold() == w.casefold() and ic for k, ic in normalizer._lexicon_case_flags.items())

    for symbol in re.findall(r"[²³√∑≈≠≤≥×÷π∞∫±=^]", plain):
        if not covered(symbol):
            warnings.append(f"Kiểm tra {symbol} ngoài <math>.")
    english = {word for chunk in report.chunks for word in re.findall(r"\b[A-Za-z]{2,}\b", chunk["normalized_text"])}
    for word in re.findall(r"\b[A-Za-z]{2,}\b", plain):
        if word in english and not covered(word) and not is_plausible_vietnamese_ascii_syllable(word):
            warnings.append(f"Kiểm tra từ {word} ngoài <en>.")
    return list(dict.fromkeys(warnings))
