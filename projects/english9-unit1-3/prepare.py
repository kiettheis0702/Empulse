"""Prepare the English 9 visual package offline. No TTS, network, API or rendering."""
from __future__ import annotations

import hashlib
import json
import re
import shutil
from pathlib import Path

P = Path(__file__).resolve().parent
ROOT = P.parents[1]
ASSETS = {
    "desk": {"source": "sticker-5.png", "size": [870, 682], "box": [57, 58, 823, 668]},
    "books": {"source": "sticker-7.png", "size": [3375, 3192], "box": [1077, 155, 2328, 3087]},
    "study": {"source": "sticker-6.png", "size": [3375, 3192], "box": [324, 151, 3048, 3052]},
    "score": {"source": "sticker-3.png", "size": [953, 1650], "box": [53, 105, 927, 1610]},
}


def prepare() -> dict:
    story = json.loads((P / "story.json").read_text(encoding="utf-8"))
    ids = [s["id"] for s in story["scenes"]]
    assert len(ids) == len(set(ids)) and len(ids) == 28
    for s in story["scenes"]:
        assert s["narration"].strip() and s["duration"] > 0
    for folder in ["assets", "fonts"]:
        (P / folder).mkdir(exist_ok=True)
    for key, a in ASSETS.items():
        source = ROOT / "research/english9-2026-11-03/assets" / a["source"]
        dest = P / "assets" / f"{key}.png"
        shutil.copy2(source, dest)
        a["path"] = f"assets/{key}.png"
        a["sha256"] = hashlib.sha256(dest.read_bytes()).hexdigest()
    for weight in ["Regular", "SemiBold", "Bold", "ExtraBold", "Black"]:
        name = f"BeVietnamPro-{weight}.ttf"
        shutil.copy2(ROOT / "templates/_shared/fonts" / name, P / "fonts" / name)
    kit = (ROOT / "templates/empire/_kit/kit.js").read_text(encoding="utf-8")
    crown = re.search(r"EK.CROWN_D = \[(.*?)\];", kit, re.S)
    assert crown
    story["crownPaths"] = re.findall(r"'([^']+)'", crown.group(1))
    assert len(story["crownPaths"]) == 5
    story["assets"] = ASSETS
    story["timingStatus"] = "nominal_without_voice"
    story["paidApiRequests"] = 0
    (P / "data.js").write_text("window.ENGLISH_DATA = " + json.dumps(story, ensure_ascii=False) + ";\n", encoding="utf-8")
    project = {
        "title": story["title"], "slug": story["slug"], "template": "empire/english-review",
        "renderer": "html", "aspect": "9:16", "fps": 30,
        "voice": {"provider": "edge", "name": "vi-VN-HoaiMyNeural", "rate": "+4%", "pitch": "+0Hz", "continuous": True, "pause": 0.6, "align": False},
        "music": {"file": "none"}, "sfx": False,
        "brand": {"name": "EMPIRE", "series": "ÔN GỌN", "source": "Tài liệu tổng ôn Tiếng Anh 9 Unit 1–3 do người dùng cung cấp"},
        "sources": story["sources"],
        "scenes": [{"id": s["id"], "kind": "hook" if s["type"] == "hook" else "outro" if s["type"] == "outro" else "explain",
                    "narration": s["narration"], "title": s["title"], "chapter": s["eyebrow"], "emphasis": []} for s in story["scenes"]],
    }
    (P / "project.json").write_text(json.dumps(project, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    clock = 0
    lines = [story["title"], "Kịch bản đề xuất — thời gian danh định, chưa có giọng đọc.", ""]
    for s in story["scenes"]:
        lines += [f"[{clock//60:02d}:{clock%60:02d}] {s['id']} — {s['title'].replace(chr(10), ' ')}", s["narration"], ""]
        clock += s["duration"]
    (P / "SCRIPT.txt").write_text("\n".join(lines), encoding="utf-8")
    (P / "STORYBOARD.txt").write_text("\n".join(f"{s['id']} | {s['type']} | {s['duration']} s | {s['caption']} | sticker={s['sticker']}" for s in story["scenes"]), encoding="utf-8")
    if all((P / f).is_file() for f in ["preview.html", "visual.js", "style.css", "player.js"]):
        target = ROOT / "output/final/English9-Unit1-3-preview"
        target.mkdir(parents=True, exist_ok=True)
        for name in ["preview.html", "visual.js", "style.css", "player.js", "data.js", "SCRIPT.txt", "STORYBOARD.txt"]:
            shutil.copy2(P / name, target / ("index.html" if name == "preview.html" else name))
        for folder in ["assets", "fonts"]:
            shutil.copytree(P / folder, target / folder, dirs_exist_ok=True)
        for name in ["README.txt", "QA-HANDOFF.txt", "layout-qa.json", "content-qa.json", "voice-sample-plan.json", "voice-sample-request.json", "preview-proof.jpg"]:
            if (P / name).is_file():
                shutil.copy2(P / name, target / name)
    report = {"scenes": len(ids), "nominal_seconds": clock, "narration_tokens": sum(len(s["narration"].split()) for s in story["scenes"]), "paid_api_requests": 0}
    print(json.dumps(report, ensure_ascii=False))
    return report


if __name__ == "__main__":
    prepare()
