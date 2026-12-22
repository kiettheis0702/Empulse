"""Blind listening calibration. Use a new directory for each batch.

After checking GPU availability, run from the repo root with Studio Python:
    python -m voice_studio.tools.en_probe_calibrate DIR --generate
Open DIR/index.html, listen and download labels.json, then run without GPU:
    python -m voice_studio.tools.en_probe_calibrate DIR --labels PATH_TO_LABELS
Never changes the retry flag. Human listening remains authoritative.
"""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path
from uuid import uuid4

VOICES = ("ngoc-huyen-2-0", "vbee-quoc-huy-pro", "vieneu-hai-dang")
SCRIPTS = (
    "Công ty đó là <en>OpenAI</en>.",
    "Con tàu mang tên <en>Ever Given</en>.",
    "Bạn có xem <en>YouTube Shorts</en> không?",
    "Đó là hiệu ứng <en>Zeigarnik</en>.",
    "Hãy nghe câu sau <en>Look at the board.</en>",
    "Ví dụ thứ hai là <en>She should call him.</en>",
    "Mời bạn đọc câu <en>I had a dream.</en>",
    "Ở đây dùng <en>did</en>.",
    "Từ cần điền là <en>was</en>.",
    "Động từ cần tìm là <en>had</en>.",
)


def metrics(rows, labels):
    if set(labels) != {row["id"] for row in rows} or any(x not in ("ok", "wrong") for x in labels.values()):
        raise ValueError("Cần đánh giá đủ từng đoạn của đúng lần tạo mẫu.")
    wrong = [row for row in rows if labels[row["id"]] == "wrong"]
    good = [row for row in rows if labels[row["id"]] == "ok"]
    hits = sum(row["verdict"] == "suspect" for row in wrong)
    false = sum(row["verdict"] == "suspect" for row in good)
    recall = hits / len(wrong) if wrong else None
    fpr = false / len(good) if good else None
    return dict(wrong=len(wrong), correct=len(good), detected=hits, false_alarms=false,
                unmeasured=sum(row["verdict"] == "unmeasured" for row in rows),
                recall=recall, false_positive_rate=fpr,
                passes=recall is not None and fpr is not None and recall >= .80 and fpr <= .15)


def listening_page(rows):
    items = []
    for n, row in enumerate(rows, 1):
        key = html.escape(row["id"])
        text = html.escape(row["text"].replace("<en>", "").replace("</en>", ""))
        src = html.escape(row["audio"])
        items.append(f"""<fieldset><legend>{n}. {text}</legend>
<audio controls preload="none" aria-label="Đoạn {n}" src="{src}"></audio>
<label><input type="radio" name="{key}" value="ok" required> Đúng</label>
<label><input type="radio" name="{key}" value="wrong" required> Sai</label></fieldset>""")
    return """<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Nghe đối chiếu tiếng Anh · ViVoice</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;margin:auto;max-width:46rem;padding:1rem;background:#f3f5f8;color:#12161d}
fieldset{margin:1.5rem 0;min-width:0;border:0;border-bottom:1px solid #b2bdcc;padding:0 0 1rem}
legend{font-weight:600;padding:0 0 .5rem}audio{vertical-align:middle;width:min(100%,22rem)}
label,button{display:inline-block;padding:.75rem;cursor:pointer}
label:hover,label:has(:checked){background:#e9eefb;color:#2546a8}
input{accent-color:#2546a8}button{background:#2546a8;color:white;font:inherit;border:0;border-radius:.3rem}
button:hover{background:#183175}:focus-visible{outline:3px solid #b8331a;outline-offset:2px}
output{font-variant-numeric:tabular-nums;color:#3e4654;margin-right:1rem}
</style><main><h1>Nghe đối chiếu tiếng Anh</h1>
<p>Bản nháp chỉ dùng nội bộ. Nghe từng câu và đánh dấu phần tiếng Anh đúng hay sai so với kịch bản.
Sau khi đánh dấu đủ, tải tệp kết quả trước khi đóng trang.</p>
<form>""" + "".join(items) + f"""
<output>0 / {len(rows)}</output><button>Tải kết quả nghe</button></form></main>
<script>
const form=document.querySelector('form');
form.onchange=()=>form.querySelector('output').value=form.querySelectorAll(':checked').length+' / {len(rows)}';
document.addEventListener('play',e=>document.querySelectorAll('audio').forEach(a=>{{if(a!==e.target)a.pause()}}),true);
form.onsubmit=e=>{{
 e.preventDefault();
 const a=document.createElement('a');
 a.download='labels.json';
 a.href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(Object.fromEntries(new FormData(form))));
 a.click();
}};
</script></html>"""


def generate(folder):
    from voice_studio import pipeline
    from voice_studio.config import VOICES_DIR, check_hardware
    from voice_studio.runtime.gpu_lock import gpu_lock
    from voice_studio.voice_config import build_synthesis_config, resolve_voice

    folder.mkdir(parents=True, exist_ok=False)
    scenes = [(f"sample-{i}", text) for i, text in enumerate(SCRIPTS)]
    rows = []
    with gpu_lock("Hiệu chuẩn tiếng Anh", wait=False):
        for voice in VOICES:
            check_hardware(min_free_ram_gib=8)
            resolved = resolve_voice(voice, voices_dir=VOICES_DIR)
            cfg = build_synthesis_config(resolved, candidates_per_chunk=1, enable_asr_rerank=True)
            result = pipeline.VoiceStudioPipeline().synthesize(
                voice=voice, scenes=scenes, config=cfg, out_dir=folder / voice, progress_cb=print)
            for sid, text in scenes:
                spans = [s for cr in result.chunk_results if cr.scene_id == sid for s in cr.selected.english_spans]
                if len(spans) != 1:
                    raise ValueError(f"Cần đúng một cụm tiếng Anh trong {voice} / {sid}.")
                audio = Path(result.scene_outputs[sid]["audio"]).relative_to(folder).as_posix()
                rows.append(dict(id=uuid4().hex, voice=voice, text=text, audio=audio,
                                 verdict=spans[0].verdict, heard=spans[0].heard))
    (folder / "samples.json").write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf8")
    (folder / "index.html").write_text(listening_page(rows), encoding="utf8")


def main():
    parser = argparse.ArgumentParser(description="Hiệu chuẩn cảnh báo tiếng Anh bằng đánh giá của người nghe.")
    parser.add_argument("folder", type=Path)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--generate", action="store_true")
    mode.add_argument("--labels", type=Path)
    args = parser.parse_args()
    if args.generate:
        generate(args.folder.resolve())
        return
    rows = json.loads((args.folder / "samples.json").read_text(encoding="utf8"))
    labels = json.loads(args.labels.read_text(encoding="utf8"))
    report = metrics(rows, labels)
    report["by_voice"] = {}
    for voice in VOICES:
        group = [row for row in rows if row["voice"] == voice]
        if len(group) != len(SCRIPTS):
            raise ValueError("Bộ hiệu chuẩn phải có đủ mười đoạn cho mỗi giọng.")
        report["by_voice"][voice] = metrics(group, {row["id"]: labels[row["id"]] for row in group})
    output = json.dumps(report, indent=2)
    (args.folder / "calibration.json").write_text(output, encoding="utf8")
    print(output)


if __name__ == "__main__":
    main()
