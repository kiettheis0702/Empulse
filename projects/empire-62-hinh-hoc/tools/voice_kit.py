"""Voice kit for "62 công thức hình học".

  script                     -> VOICE-SCRIPT.md + voice-script.txt (narration exported from project.json)
  variant TAG --voice P:NAME -> project.giong-TAG.json (own slug, so each voice gets its own MP4)
          [--sample]         -> 7-scene sample (~45 s) to compare voices before a full build
          [--rate +15%] [--style tiktok-viral] [--per-scene]

project.json (written by gen_scenes.py) stays the source of truth; variants are copies of it.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAMPLE = ["hook", "twist", "m1", "p01", "m4", "p36", "cta"]
SECTIONS = [
    ("hook", "Mở đầu"), ("m1", "Mẹ 1 · ½ab·sinC (hình 01–10)"), ("m2", "Mẹ 2 · ½αr² (hình 11–17)"),
    ("m3", "Mẹ 3 · Ác-si-mét ⅔Dh (hình 18–22)"), ("l1", "Nhắc lưu giữa video"),
    ("m4", "Mẹ 4 · Xim-xơn (hình 23–46)"), ("m5", "Mẹ 5 · tích phân lát cắt (hình 47–56)"),
    ("dacbiet", "6 công thức đặc biệt (hình 57–62)"), ("tong", "Tổng kết + CTA"),
]


def load() -> dict:
    return json.loads((ROOT / "project.json").read_text(encoding="utf-8"))


def cmd_script(_args) -> None:
    pj = load()
    starts = dict(SECTIONS)
    md = ["# Kịch bản giọng đọc — 62 công thức hình học (Empire Team)", "",
          "Lời đọc xuất thẳng từ `project.json` (nguồn sự thật: `tools/gen_scenes.py`). "
          "Chữ đã viết theo cách đọc: số viết bằng chữ, tên riêng phiên âm. Đọc đúng như chữ, không tự đổi.", "",
          f"{len(pj['scenes'])} cảnh · {sum(len(s['narration'].split()) for s in pj['scenes'])} từ · "
          "bản cuối khoảng 7 phút (hình công thức được giữ thêm sau lời đọc).", "",
          "Phát âm cần nghe lại: vi ây xi ti (V-ACT, đọc từng chữ cái) · hai ca chín (2K9) · Xim-xơn (Simpson) · Ác-si-mét · Hê-rông · "
          "Pi-ta-go · Vi-vi-a-ni · xi-clô-ít · an-pha · rô · chữ cái đơn trong công thức (a b sin C, B nhân h, O x).", ""]
    txt = []
    for s in pj["scenes"]:
        if s["id"] in starts:
            md += ["", f"## {starts[s['id']]}", ""]
            txt += ["", f"# {starts[s['id']]}"]
        md.append(f"- **{s['id']}** — {s['narration']}")
        txt.append(s["narration"])
    (ROOT / "VOICE-SCRIPT.md").write_text("\n".join(md).strip() + "\n", encoding="utf-8")
    (ROOT / "voice-script.txt").write_text("\n".join(txt).strip() + "\n", encoding="utf-8")
    print("VOICE-SCRIPT.md, voice-script.txt:", len(pj["scenes"]), "cảnh")


def cmd_variant(args) -> None:
    tag = re.sub(r"[^a-z0-9-]+", "-", args.tag.lower()).strip("-")
    provider, _, name = args.voice.partition(":")
    if not name:
        raise SystemExit("--voice phải có dạng provider:tên, ví dụ studio:empire-nam hoặc edge:vi-VN-NamMinhNeural")
    pj = load()
    voice = {"provider": provider, "name": name, "continuous": not args.per_scene, "pause": 0.35}
    if args.rate:
        voice["rate"] = args.rate
    if args.style:
        voice["style"] = args.style
    pj["voice"] = voice
    if args.lexicon:
        # The shared Studio server has its own dictionary. Expand project-only
        # terms here so other jobs keep their pronunciations unchanged.
        terms = json.loads((ROOT / args.lexicon).read_text(encoding="utf-8"))
        keys = sorted(terms, key=len, reverse=True)
        pattern = re.compile(r"(?<!\w)(?:" + "|".join(map(re.escape, keys)) + r")(?!\w)")
        for scene in pj["scenes"]:
            scene["narration"] = pattern.sub(lambda m: terms[m.group()], scene["narration"])
    suffix = f"giong-{tag}" + ("-mau" if args.sample else "")
    pj["slug"] = f"{pj['slug']}-{suffix}"
    if args.sample:
        pj["scenes"] = [s for s in pj["scenes"] if s["id"] in SAMPLE]
    # Use the reference build's local track for every voice. Auto-selection
    # otherwise changes the music simply because each variant has a new slug.
    if pj.get("music", {}).get("file") == "auto":
        reference = ROOT.parent.parent / "work" / ROOT.name / "build.json"
        if reference.is_file():
            track = Path(json.loads(reference.read_text(encoding="utf-8")).get("music") or "")
            if track.name and (ROOT.parent.parent / "assets" / "music" / track.name).is_file():
                pj["music"]["file"] = track.name
    out = ROOT / f"project.{suffix}.json"
    out.write_text(json.dumps(pj, ensure_ascii=False, indent=2), encoding="utf-8")
    rel = out.relative_to(ROOT.parent.parent).as_posix()
    print(f"{rel}: {len(pj['scenes'])} cảnh, giọng {provider}:{name}")
    print(f"dựng:  .venv\\Scripts\\python -m vidgen build {rel}")
    print(f"ra:    output/{pj['slug']}.mp4")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("script").set_defaults(fn=cmd_script)
    v = sub.add_parser("variant")
    v.add_argument("tag", help="nhãn ngắn của giọng, ví dụ 1, 2, 3 hoặc empire-nam")
    v.add_argument("--voice", required=True, help="provider:tên, ví dụ studio:empire-nam")
    v.add_argument("--rate", default="+15%", help="tốc độ (studio đổi thành tempo giữ cao độ); mặc định +15%%")
    v.add_argument("--style", default="tiktok-viral", help="preset studio: tiktok-viral | edu-clear | studio")
    v.add_argument("--sample", action="store_true", help="chỉ 7 cảnh mẫu (~45 s) để so giọng")
    v.add_argument("--lexicon", help="tệp JSON phát âm trong thư mục dự án, chỉ áp dụng cho lời đọc của bản này")
    v.add_argument("--per-scene", action="store_true", help="đọc từng cảnh thay vì liền mạch (dùng khi Edge hay lỗi)")
    v.set_defaults(fn=cmd_variant)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
