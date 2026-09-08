"""Let Gemini listen/watch: describe a voice, or A/B a rendered video against a reference (needs GEMINI_API_KEY)."""
from __future__ import annotations

import base64
import json
import mimetypes
import os
import urllib.request
from pathlib import Path
from . import env

JUDGE_MODELS = ("gemini-3.5-flash", "gemini-2.5-flash")
MAX_INLINE = 19 * 1024 * 1024

DESCRIBE_PROMPT = (
    "Nghe/xem file này (video ngắn tiếng Việt có giọng đọc AI). Trả lời tiếng Việt, gạch đầu dòng, ngắn gọn:\n"
    "- Giọng: giới tính, tốc độ, ngữ điệu (phẳng/vừa/nhiều), ngắt nghỉ (ngắn/vừa/dài), chất âm (mỏng/đầy, có tiếng kim loại?).\n"
    "- Phát âm: từ nào sượng hoặc sai (đặc biệt từ tiếng Anh, số, viết tắt).\n"
    "- Âm lượng và nhạc nền: cân bằng chưa, nhạc có át lời không.\n"
    "- Nếu là video: chữ có tràn/khó đọc, phụ đề có khớp lời không, cảnh nào quá dài hoặc trống.\n"
    "- Chấm 1-10 cho giọng đọc và 1-10 cho tổng thể, kèm 3 việc nên sửa trước tiên (cụ thể, có số)."
)
COMPARE_PROMPT = (
    "File 1 là mẫu chuẩn người dùng thích. File 2 là bản do hệ thống của tôi tạo. "
    "So sánh cụ thể giọng đọc (tốc độ, ngắt nghỉ, cao độ, ngữ điệu, chất âm, âm lượng), nhạc nền và (nếu có hình) cách dựng. "
    "Chấm file 2 theo thang 1-10 so với file 1 = 10, rồi nêu 5 thay đổi kỹ thuật cụ thể có số để file 2 giống file 1 hơn. "
    "Trả lời tiếng Việt, gạch đầu dòng, ngắn gọn."
)


class JudgeError(RuntimeError):
    pass


def _part(path: Path) -> dict:
    data = path.read_bytes()
    if len(data) > MAX_INLINE:
        raise JudgeError(f"{path.name} lớn hơn 19 MB; dùng bản --preview hoặc cắt ngắn")
    mime = mimetypes.guess_type(str(path))[0] or ("video/mp4" if path.suffix == ".mp4" else "audio/mpeg")
    if path.suffix == ".mp3":
        mime = "audio/mp3"
    return {"inlineData": {"mimeType": mime, "data": base64.b64encode(data).decode()}}


def ask(parts: list[dict], model: str | None = None, timeout: int = 300) -> str:
    key = env.get("GEMINI_API_KEY")
    if not key:
        raise JudgeError("cần GEMINI_API_KEY (miễn phí tại aistudio.google.com) để Gemini nghe/xem")
    last = ""
    for m in ([model] if model else JUDGE_MODELS):
        body = {"contents": [{"parts": parts}]}
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",
                                     data=json.dumps(body).encode("utf-8"),
                                     headers={"x-goog-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:  # noqa: S310
                payload = json.loads(resp.read().decode("utf-8"))
            return payload["candidates"][0]["content"]["parts"][0]["text"].strip()
        except urllib.error.HTTPError as exc:  # type: ignore[attr-defined]
            last = f"HTTP {exc.code} ({m}): {exc.read().decode('utf-8', 'replace')[:200]}"
    raise JudgeError(last or "Gemini không trả lời")


def describe(path: Path, extra: str = "") -> str:
    return ask([{"text": DESCRIBE_PROMPT + ("\n" + extra if extra else "")}, _part(path)])


def compare(reference: Path, candidate: Path, extra: str = "") -> str:
    return ask([{"text": COMPARE_PROMPT + ("\n" + extra if extra else "")},
                {"text": "File 1 (chuẩn):"}, _part(reference), {"text": "File 2 (của tôi):"}, _part(candidate)])
