"""Compose final product projects with saved scene timings; no audio/media APIs.

Reads the complete timing JSON embedded in the previous scene HTML. These are
the timings used by the old renders, including their real subtitle chunks, not
synthetic fixture timings. A fresh pipeline build may improve alignment again.
"""
from pathlib import Path
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.assets import MediaAsset
from vidgen.compose import compose_scene
from vidgen.render import Renderer
from vidgen.spec import load_project
from vidgen.timing import Cue, SceneTiming, Word
from PIL import Image, ImageDraw

PROJECTS = [
    ("max-khoa-hoc-tau-thep", "voice-moi.json", "max-khoa-hoc-tau-thep-voice-moi"),
    ("max-cinematic-song-cham", "project.json", "max-cinematic-song-cham"),
]


def saved_timing(slug, scene_id):
    source = ROOT / "work" / slug / "scenes" / f"{scene_id}.html"
    html = source.read_text(encoding="utf-8")
    match = re.search(r"window\.__TIMING=(.*?);window\.__MEDIA=", html)
    if not match:
        raise RuntimeError(f"Missing saved timing: {source}")
    data = json.loads(match.group(1))
    timing = SceneTiming(
        id=data["id"], start=data["start"], duration=data["duration"],
        voice_offset=data["voice_offset"], voice_duration=data["voice_duration"],
        words=[Word(**w) for w in data["words"]],
        cues=[Cue(c["t0"], c["t1"], [Word(**w) for w in c["words"]]) for c in data["cues"]],
        envelope=data.get("envelope", []),
    )
    return timing, data["total"], source


def run():
    dest = ROOT / "work" / "production-qa" / "products"
    dest.mkdir(parents=True, exist_ok=True)
    report = []
    contacts = {}
    with Renderer(1080, 1920, 30) as renderer:
        for folder, old_json, old_slug in PROJECTS:
            project = load_project(ROOT / "projects" / folder / "production-v2.json")
            old = json.loads((project.root / old_json).read_text(encoding="utf-8"))
            assert [(s.id, s.narration) for s in project.scenes] == [(s["id"], s["narration"]) for s in old["scenes"]]
            contact = []
            for scene in project.scenes:
                timing, total, timing_source = saved_timing(old_slug, scene.id)
                media = None
                if scene.image and scene.image.get("path"):
                    media_path = (project.root / scene.image["path"]).resolve()
                    assert media_path.exists(), media_path
                    media = MediaAsset(media_path, scene.image.get("credit"), "path")
                html = compose_scene(project, scene, timing, media, total, dest / project.slug / f"{scene.id}.html")
                ctx, page = renderer._page(html)
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                entry = {"project": project.slug, "scene": scene.id, "timing_source": str(timing_source),
                         "duration": timing.duration, "frames": [], "errors": errors}
                times = sorted(set([.6, 3., round(timing.duration * .6, 2), round(timing.duration - .25, 2)]))
                for t in times:
                    page.evaluate("t => window.__seek(t)", t)
                    metrics = page.evaluate("""() => {
                      const box = e => {const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom};};
                      const visible = e => {for(let n=e;n;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none'||s.visibility==='hidden'||Number(s.opacity)===0)return false;}return true;};
                      const c = document.querySelector('.content');
                      const leaves = Array.from((c||document.body).querySelectorAll('*')).filter(e => e.childElementCount===0 && e.textContent.trim() && visible(e));
                      const sub = document.querySelector('#vg-subs');
                      return {subtitle:sub?{...box(sub),text:sub.innerText}:null,
                        overflow:leaves.filter(e=>{const r=e.getBoundingClientRect();return r.width>0 && r.height>0 && (r.x<24 || r.right>1056 || r.bottom>1630);}).map(e=>({text:e.textContent,...box(e)})),
                        media:Array.from(document.images).map(e=>({src:e.src,complete:e.complete,naturalWidth:e.naturalWidth,...box(e)})),
                        visibleText:leaves.map(e=>e.textContent).join(' ')};
                    }""")
                    frame = html.with_name(f"{scene.id}-{t:g}.png")
                    page.screenshot(path=str(frame))
                    entry["frames"].append({"t": t, "path": str(frame), **metrics})
                    if t == round(timing.duration * .6, 2):
                        contact.append((f"{scene.id} / {t}s", frame))
                ctx.close()
                report.append(entry)
                print(project.slug, scene.id, timing.duration, flush=True)
            contacts[project.slug] = contact
    (dest / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    for slug, contact in contacts.items():
        sheet = Image.new("RGB", (1620, 510), "#ddd")
        draw = ImageDraw.Draw(sheet)
        for i, (label, frame) in enumerate(contact):
            x = i * 270
            with Image.open(frame) as im:
                sheet.paste(im.resize((270, 480)), (x, 30))
            draw.text((x+4, 8), label, fill="black")
        sheet.save(dest / f"{slug}-contact.jpg", quality=93)
    print(json.dumps({"scenes":len(report), "frames":sum(len(e['frames']) for e in report),
                      "js_errors":sum(bool(e['errors']) for e in report),
                      "overflow_scenes":sum(any(f['overflow'] for f in e['frames']) for e in report),
                      "broken_media":sum(any(not m['naturalWidth'] for m in f['media']) for e in report for f in e['frames']),
                      "report":str(dest/'report.json')}))


if __name__ == "__main__":
    run()
