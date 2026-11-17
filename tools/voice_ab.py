"""Voice A/B page for the Empire brand voice: same script read by each candidate + reference clips.

  .venv\\Scripts\\python tools/voice_ab.py

Round 2 (23/10/2026): Gemini 3.8 Flash TTS native Vietnamese voices (Extended Voice Library, ids vi-vn-*) and two
designed "Empire host" voices (POST /v1beta/voices, stored; ids saved in research/voice-2026-10-23/designed.json),
plus the round-1 voices as baselines. Needs GEMINI_API_KEY. Output: output/final/empire-voice-ab/index.html (+ mp3).
Decide by ear; no automatic score is treated as proof.
"""
from __future__ import annotations

import base64
import html
import json
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.stdout.reconfigure(encoding="utf-8")
from vidgen import env  # noqa: E402
from vidgen.tts import synthesize  # noqa: E402

OUT = ROOT / "output" / "final" / "empire-voice-ab"
RESEARCH = ROOT / "research" / "voice-2026-10-23"
TEXT = ("Cơm vừa chín là… cạch! Nồi cơm điện tự nhảy sang Ủ. Không hẹn giờ, cũng không ai bấm. "
        "Vậy làm sao nó biết cơm đã chín? Bí mật nằm ở một cục nam châm dưới đáy nồi.")
STYLE = "Hào hứng, nhịp nhanh, rõ chữ, như người dẫn video khoa học trên TikTok"
DESIGNED = {
    "empire-host-nu": ("female", "Empire host · nữ", "A bright, energetic young Vietnamese woman in her mid-twenties from Hanoi, "
                       "standard Northern Hà Nội accent, crisp articulation, upbeat and friendly like a popular science TikTok host."),
    "empire-host-nam": ("male", "Empire host · nam", "An energetic young Vietnamese man in his late twenties from Hanoi, standard Northern "
                        "Hà Nội accent, warm, confident and slightly playful, crisp articulation like a science explainer host on TikTok."),
}
LIBRARY = [  # (voice id, label) — picks from GET /v1beta/voices?language_code=vi-VN suited to an energetic explainer host
    ("vi-vn-tutor-1", "Nữ · 'giáo sư' năng lượng, nhiều màu sắc, nhanh"),
    ("vi-vn-tutor-3", "Nữ · giáo viên nói nhanh, rõ, năng lượng"),
    ("vi-vn-advisor-6", "Nữ · kể chuyện hào hứng, vui"),
    ("vi-vn-assistant-8", "Nữ · 24 tuổi, trò chuyện, hơi hài hước"),
    ("vi-vn-tutor-8", "Nữ · 22 tuổi, tự tin, rõ"),
    ("vi-vn-tutor-5", "Nữ · 22 tuổi, giọng trung"),
    ("vi-vn-training-1", "Nữ · dẫn video hướng dẫn, điềm tĩnh tự tin"),
    ("vi-vn-csagent-4", "Nữ · 24 tuổi, ấm, cuốn hút"),
    ("vi-vn-training-6", "Nam · dẫn video, nói nhanh, rõ, năng lượng"),
    ("vi-vn-advisor-5", "Nam · sáng, thoải mái, trẻ trung"),
    ("vi-vn-concierge-2", "Nam · 23 tuổi, cuốn hút, đồng cảm"),
    ("vi-vn-assistant-3", "Nam · 30 tuổi, ấm, cuốn hút"),
    ("vi-vn-tutor-4", "Nam · thầy giáo thoải mái, khích lệ"),
    ("vi-vn-training-8", "Nam · dẫn video, chuyên nghiệp gần gũi"),
]
BASELINES = [  # round-1 voices kept for comparison
    ("edge-hoaimy-fast", "Mốc cũ · Edge Hoài My +10% (đang dùng trong 3 video)", dict(provider="edge", voice="hoaimy", rate="+10%")),
    ("gemini31-aoede-tiktok", "Mốc cũ · Gemini 3.1 Aoede (giọng quốc tế đọc tiếng Việt)", dict(provider="gemini", voice="Aoede",
     style="Giọng dẫn video khoa học trên TikTok: nhanh, rõ, hào hứng, nhấn vào từ bất ngờ.")),
]
REFS = ROOT / "research" / "tiktok-2026-10-23" / "audio"
REF_INFO = {  # speech clips only (two downloads were music tracks, see research/tiktok-2026-10-23/voice-probe.json)
    "7501238654557275154-7689428490503884033": "BaiLearn · xì dách 16 điểm (1,1M view) · nam, có vẻ người thật",
    "7501238654557275154-7676798201810128145": "BaiLearn · thái cực bát quái (489K) · nữ, có vẻ TTS",
    "7533540092407170055-7697202848299240724": "29edu · dấu hệ số hàm phân thức (512K) · nữ, có vẻ TTS",
    "7632539351353066503-7672574131778473224": "Trạm Dừng Toán Học · công thức dây giày (2,2M) · nam, có vẻ TTS",
    "7489657447449592850-7695958845906111752": "Aiducation · hiện tượng hoá học (202K) · nam, có vẻ người thật",
}


def designed_voices() -> dict[str, str]:
    """Create (once) the two Empire host voices; ids are persistent (expire 1 year after last use)."""
    RESEARCH.mkdir(parents=True, exist_ok=True)
    store = RESEARCH / "designed.json"
    known = json.loads(store.read_text(encoding="utf-8")) if store.exists() else {}
    key = env.get("GEMINI_API_KEY")
    for name, (gender, label, desc) in DESIGNED.items():
        if name in known:
            continue
        body = {"store": True, "voice": {"model": "gemini-3.8-flash-tts", "type": "prompted", "display_name": label,
                                         "gender": gender, "language_code": "vi-VN", "prompted": {"input": desc}}}
        req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/voices", data=json.dumps(body).encode(),
                                     headers={"x-goog-api-key": key, "Content-Type": "application/json"})
        d = None
        for attempt in range(3):
            try:
                d = json.load(urllib.request.urlopen(req, timeout=180))  # noqa: S310
                break
            except urllib.error.HTTPError as exc:
                print("design failed", name, exc.code, exc.read().decode("utf-8", "replace")[:200])
                if exc.code not in (429, 503):
                    break
                time.sleep(35)
        if d is None:
            continue
        known[name] = {"id": d.get("id"), "label": label, "description": desc}
        sample = (d.get("sample_audio") or {}).get("data")
        if sample:
            (RESEARCH / f"{name}-preview.wav").write_bytes(base64.b64decode(sample))
        print("designed", name, d.get("id"))
    store.write_text(json.dumps(known, ensure_ascii=False, indent=1), encoding="utf-8")
    return {n: v["id"] for n, v in known.items() if v.get("id")}


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.mp3"):
        old.unlink()
    plan = []
    for name, vid in designed_voices().items():
        plan.append((name, f"Thiết kế riêng · {DESIGNED[name][1]} (ID {vid})", dict(provider="gemini", voice=vid, style=STYLE), "Gemini 3.8 · giọng thiết kế cho Empire"))
    for vid, label in LIBRARY:
        plan.append((vid, label, dict(provider="gemini", voice=vid, style=STYLE), "Gemini 3.8 · giọng Việt bản địa"))
    for key, label, kw in BASELINES:
        plan.append((key, label, kw, "Mốc vòng 1"))
    rows = []
    for key, label, kw, group in plan:
        try:
            for attempt in range(3):   # free tier: 3 requests/minute for gemini-3.8-flash-tts; 503s are transient
                try:
                    r = synthesize(TEXT, kw["voice"], ROOT / "work" / "_tts-cache", rate=kw.get("rate", "+0%"),
                                   provider=kw["provider"], style=kw.get("style"))
                    break
                except Exception as exc:  # noqa: BLE001
                    if attempt == 2 or not any(c in str(exc) for c in ("429", "503")):
                        raise
                    time.sleep(35)
            if not r.cached and str(r.model or "").startswith("gemini-3.8"):
                time.sleep(21)
            dst = OUT / f"{key}.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(r.audio), "-ac", "1", "-b:a", "96k", str(dst)], check=True)
            rows.append({"key": key, "label": label, "group": group, "file": dst.name, "duration": round(r.duration, 2),
                         "provider": r.provider, "voice": r.voice, "model": r.model})
            print("ok", key, f"{r.duration:.1f}s", r.model)
        except Exception as exc:  # noqa: BLE001 - keep the page usable when one voice fails or quota runs out
            rows.append({"key": key, "label": label, "group": group, "error": str(exc)[:200]})
            print("skip", key, str(exc)[:160])
    refs = []
    for stem, label in REF_INFO.items():
        src = REFS / f"{stem}.mp3"
        if src.exists():
            dst = OUT / f"ref-{stem.split('-')[-1]}.mp3"
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-t", "20", "-ac", "1", "-b:a", "96k", str(dst)], check=True)
            refs.append({"label": label, "file": dst.name})
    (OUT / "voices.json").write_text(json.dumps({"text": TEXT, "style": STYLE, "candidates": rows, "references": refs},
                                                ensure_ascii=False, indent=1), encoding="utf-8")
    e = html.escape
    sections = []
    for group in dict.fromkeys(r["group"] for r in rows):
        items = "".join(
            f'<li><b>{e(r["label"])}</b><code>{e(r["voice"] if "voice" in r else r["key"])}</code>'
            + (f'<audio controls preload="none" src="{e(r["file"])}"></audio><small>{e(r["model"] or r["provider"])} · {r["duration"]}s</small>'
               if "file" in r else f'<small>Không tạo được: {e(r["error"])}</small>') + "</li>"
            for r in rows if r["group"] == group)
        sections.append(f"<h2>{e(group)}</h2><ul>{items}</ul>")
    ref = "".join(f'<li><b>{e(r["label"])}</b><audio controls preload="none" src="{e(r["file"])}"></audio><small>20 giây đầu, có nhạc nền của kênh</small></li>' for r in refs)
    page = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chọn giọng Empire</title><style>
body{{margin:0;background:#0b1e33;color:#f6f1e7;font:16px/1.5 system-ui,'Segoe UI',sans-serif}}main{{max-width:760px;margin:auto;padding:24px 16px 60px}}
h1{{font-size:26px;margin:0 0 4px}}h2{{color:#f9a619;font-size:18px;margin:32px 0 8px}}p{{color:#9fb2c6}}
ul{{list-style:none;padding:0;margin:0}}li{{background:#13324f;border-radius:12px;padding:12px 14px;margin:10px 0}}
code{{float:right;color:#9fb2c6;font-size:12px}}audio{{display:block;width:100%;margin:8px 0 4px}}small{{color:#9fb2c6}}
blockquote{{margin:0;padding:12px 14px;background:#071423;border-left:4px solid #f9a619;border-radius:8px}}
</style></head><body><main><h1>Chọn giọng cho Empire · vòng 2</h1>
<p>Cùng một đoạn kịch bản. Vòng 2 dùng Gemini 3.8 Flash TTS: giọng Việt bản địa và 2 giọng thiết kế riêng cho Empire. Chọn bằng tai, gửi lại mã giọng (cột phải).</p>
<blockquote>{e(TEXT)}</blockquote><p><small>Chỉ dẫn đọc: “{e(STYLE)}”</small></p>{''.join(sections)}
<h2>Giọng các kênh tham khảo</h2><p>Đoạn trích chỉ để so cảm giác giọng; nhận định người thật/TTS là phỏng đoán từ mô hình nghe, chưa xác minh.</p><ul>{ref}</ul>
</main></body></html>"""
    (OUT / "index.html").write_text(page, encoding="utf-8")
    print(OUT / "index.html")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
