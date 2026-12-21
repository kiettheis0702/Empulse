"""Opt-in audio-only review; send no script or subtitle text to the reviewing model."""
import argparse
import base64
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from vidgen import env
from vidgen.tts import _post_json

PROMPT = """Chỉ nghe âm thanh được gửi, không suy diễn hình ảnh.
1. Chép nguyên văn lời tiếng Việt bạn nghe được, giữ các số và tên riêng.
2. Nêu đoạn bị cắt, bỏ tiếng, phát âm đáng ngờ hoặc nhạc át lời; ghi thời điểm gần đúng.
3. Nếu không thấy lỗi, nói rõ. Phân biệt lỗi nghe chắc chắn với điều không chắc.
Trả lời bằng tiếng Việt, dưới 650 từ. Không tự sửa nội dung kiến thức khi chép lời."""


def main(slug: str) -> None:
    folder = ROOT / "work" / slug / "remotion/review"
    audio = folder / "audio.mp3"
    key = env.get("GEMINI_API_KEY")
    if not key:
        raise RuntimeError("GEMINI_API_KEY is not configured")
    model = "gemini-2.5-flash"
    body = {"contents": [{"parts": [
        {"text": PROMPT},
        {"inlineData": {"mimeType": "audio/mp3", "data": base64.b64encode(audio.read_bytes()).decode("ascii")}},
    ]}], "generationConfig": {"maxOutputTokens": 2048, "thinkingConfig": {"thinkingBudget": 0}}}
    result = json.loads(_post_json(
        f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
        {"x-goog-api-key": key}, body, timeout=180))
    content = "\n".join(p.get("text", "") for p in result["candidates"][0]["content"]["parts"])
    (folder / "audio-review.md").write_text(content, encoding="utf-8")
    metadata = {"model": model, "audio_sha256": hashlib.sha256(audio.read_bytes()).hexdigest(),
                "usage": result.get("usageMetadata"), "script_sent": False}
    (folder / "audio-review.json").write_text(json.dumps(metadata, indent=2), encoding="utf-8")
    print(content)
    print(json.dumps(metadata))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("slug")
    parser.add_argument("--use-gemini", action="store_true", required=True,
                        help="Send extracted MP3 to the configured Gemini API; billing may apply.")
    args = parser.parse_args()
    main(args.slug)
