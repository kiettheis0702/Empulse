"""Let Gemini listen/watch: describe a voice, or A/B a rendered video against a reference (needs GEMINI_API_KEY)."""
from __future__ import annotations

import base64
import json
import mimetypes
import os
import urllib.request
from pathlib import Path
from . import env
from .tts import TTSError, _post_json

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


class JudgedText(str):
    """String-compatible answer with the model actually used after fallback."""
    def __new__(cls, value: str, model: str):
        obj = super().__new__(cls, value)
        obj.model = model
        return obj


def shrink(path: Path, out: Path | None = None, width: int = 540, crf: int = 30) -> Path:
    """Re-encode a video small enough for inline upload (keeps audio at 64 kb/s). Cached next to the source."""
    from . import ffmpeg
    out = out or path.with_name(f"{path.stem}.judge.mp4")
    if out.exists() and out.stat().st_mtime >= path.stat().st_mtime:
        return out
    ffmpeg.run(["-i", str(path), "-vf", f"scale={width}:-2", "-r", "12", "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf),
                "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", str(out)])
    return out


def _part(path: Path) -> dict:
    data = path.read_bytes()
    if len(data) > MAX_INLINE and path.suffix.lower() in (".mp4", ".mov", ".webm"):
        path = shrink(path)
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
        try:
            payload = json.loads(_post_json(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent",
                                           {"x-goog-api-key":key}, body, timeout=timeout))
            candidates = payload.get('candidates') or []
            answer_parts = candidates[0].get('content',{}).get('parts',[]) if candidates else []
            answer = '\n'.join(p['text'] for p in answer_parts if p.get('text') and not p.get('thought')).strip()
            if not answer:
                raise JudgeError(f'{m}: không có câu trả lời văn bản')
            return JudgedText(answer,m)
        except TTSError as exc:
            last = str(exc)
            if exc.status_code not in (404,429,500,502,503,504,None):
                break
        except (ValueError, KeyError, TypeError) as exc:
            last = f'{m}: phản hồi không hợp lệ ({type(exc).__name__})'
    raise JudgeError(last or "Gemini không trả lời")


def describe(path: Path, extra: str = "") -> str:
    return ask([{"text": DESCRIBE_PROMPT + ("\n" + extra if extra else "")}, _part(path)])


def compare(reference: Path, candidate: Path, extra: str = "") -> str:
    return ask([{"text": COMPARE_PROMPT + ("\n" + extra if extra else "")},
                {"text": "File 1 (chuẩn):"}, _part(reference), {"text": "File 2 (của tôi):"}, _part(candidate)])
