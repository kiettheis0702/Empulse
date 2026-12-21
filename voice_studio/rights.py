"""Voice-rights guard: surface known licence/provenance limits of a cloned voice before it is published.

Heuristic by design — it only recognises sources this workstation is known to hold (legacy VieNeu CC BY-NC
samples, Vbee demo previews, third-party TikTok/ElevenLabs/Gemini/Azure clips, HF datasets without a
recorded licence). A voice whose owner has agreed (own host recording, bought licence, written consent)
is cleared by setting `"rights_confirmed": true` in the profile's `extra` block.
"""
from __future__ import annotations

import re
from pathlib import Path

RIGHTS_HINT = (
    "Nếu đã có quyền (giọng của chính bạn/host đã đồng ý bằng văn bản/đã mua license), "
    "đặt \"rights_confirmed\": true trong mục extra của profile.json."
)

_NON_COMMERCIAL = re.compile(r"\bNC\b|non[- ]?commercial|phi thương mại", re.IGNORECASE)
_THIRD_PARTY_DIRS = ("\\sources\\elevenlabs", "\\sources\\tiktok", "\\sources\\gemini_azure", "\\research\\tiktok")
_VIENEU_BUNDLED_MARKERS = ("\\vieneu\\assets\\samples\\", "\\site-packages\\vieneu\\")


def license_warning(profile) -> str | None:
    """Return a Vietnamese warning when the profile's source restricts publishing, else None."""
    extra = getattr(profile, "extra", None) or {}
    from vidgen.voice_card import has_card, load_card, normalize_alias
    vid = getattr(profile, "voice_id", "")
    if vid and hasattr(profile, "dir") and has_card(profile.dir.parent, vid):
        rights = load_card(profile.dir.parent, vid).rights
        if rights.internal_only:
            return f"Giọng '{vid}' chỉ thử nội bộ. {rights.note}"
        if not rights.commercial_ok:
            return f"Giọng '{vid}' chưa rõ quyền. {rights.note}"
        if extra.get("rights_confirmed") is not True:
            return f"Giọng '{vid}' có giấy phép {rights.license}, chưa xác nhận đồng ý đăng kênh. {RIGHTS_HINT}"
        return None
    if extra.get("source_type") == "vieneu_v3_preset":
        if normalize_alias(extra.get("vieneu_preset", "")) in {"pham-tuyen", "ngoc-huyen"}:
            return "Preset VieNeu v3 chỉ thử nội bộ."
        return None if extra.get("rights_confirmed") else "VieNeu v3 Turbo (Apache-2.0), chưa xác nhận quyền đăng kênh."
    if extra.get("rights_confirmed") is True:
        return None
    name = getattr(profile, "display_name", "") or getattr(profile, "voice_id", "")
    lic = str(extra.get("license") or "")
    notes = str(getattr(profile, "notes", "") or "")
    src = str(getattr(profile, "source_file", "") or "").replace("/", "\\").lower()

    if _NON_COMMERCIAL.search(lic):
        return f"Giọng '{name}' mang giấy phép {lic}: không được dùng thương mại (kênh, quảng cáo, khoá học thu phí). {RIGHTS_HINT}"
    if extra.get("vieneu_preset") or extra.get("source_type") in ("vieneu_v3_preset", "vieneu_v1_sample") or any(m in src for m in _VIENEU_BUNDLED_MARKERS):
        return (
            f"Giọng '{name}' thuộc bộ mẫu VieNeu-TTS (CC BY-NC 4.0 — pnnbao-ump): "
            f"chỉ dùng nghiên cứu / phi thương mại, không dùng thương mại. {RIGHTS_HINT}"
        )
    if extra.get("source_type") == "vbee_official_demo" or "vbee" in f"{lic} {notes} {src}".lower():
        return f"Giọng '{name}' được clone từ mẫu demo Vbee: xuất bản cần license API Vbee hoặc thay bằng giọng thu có đồng ý. {RIGHTS_HINT}"
    if any(tag in src for tag in _THIRD_PARTY_DIRS):
        return (
            f"Giọng '{name}' được clone từ nội dung của bên thứ ba ({Path(src).name}): "
            f"cần sự đồng ý của chủ giọng trước khi đăng. {RIGHTS_HINT}"
        )
    if (extra.get("source_ecosystem") == "huggingface_open" or extra.get("source_type") == "huggingface_open") and not lic:
        repo = extra.get("repo_url") or "dataset Hugging Face"
        return f"Giọng '{name}' lấy từ {repo} nhưng chưa ghi giấy phép: kiểm tra license dataset trước khi dùng thương mại. {RIGHTS_HINT}"
    return None
