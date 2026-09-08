"""Offline visual audit: fixture word timings, local media only; no synthesis or API calls."""
from pathlib import Path
import argparse
import copy
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.spec import load_project
from vidgen.compose import compose_scene, load_meta
from vidgen.assets import MediaAsset
from vidgen.timing import fallback_words, scene_timeline
from vidgen.render import Renderer
from PIL import Image, ImageDraw

NAMES = ["travel/postcard", "travel/guide", "health/briefing-light", "health/alert",
         "education/briefing-light", "education/campus", "education/math-light",
         "education/math-dark", "whiteboard/hand", "whiteboard/sketch", "whiteboard/paper"]

def local_asset(project, block):
    if not block or not block.get("path"):
        return None
    path = (project.root / block["path"]).resolve()
    if not path.exists():
        return None
    return MediaAsset(path, block.get("credit"), "path", caption=block.get("caption"))

def run():
    ap = argparse.ArgumentParser()
    ap.add_argument("--phase", default="after")
    ap.add_argument("--names", default=",".join(NAMES))
    ap.add_argument("--full", action="store_true")
    args = ap.parse_args()
    dest = ROOT / "work" / "production-qa" / "lowgroups" / args.phase
    dest.mkdir(parents=True, exist_ok=True)
    base = load_project(ROOT / "projects" / "showcase-kinds" / "project.json")
    timeline = scene_timeline([(s.id, fallback_words(s.narration, 12), 12) for s in base.scenes], lead_in=.3, tail=.7)
    timings = {t.id: t for t in timeline}
    report = []
    contact = []
    with Renderer(1080, 1920, 30) as renderer:
        for name in args.names.split(","):
            project = copy.deepcopy(base)
            project.template = name
            project.slug = "qa-" + name.replace("/", "-")
            meta = load_meta(name)
            wanted = set(meta.get("kinds", [])) if args.full else {"hook", "points"}
            for scene in project.scenes:
                if scene.kind not in wanted or scene.id == "video":
                    continue
                html = compose_scene(project, scene, timings[scene.id], local_asset(project, scene.image), timeline[-1].end,
                                     dest / name.replace("/", "-") / f"{scene.id}.html",
                                     gallery=[local_asset(project, b) for b in scene.images if local_asset(project, b)])
                ctx, page = renderer._page(html)
                errors = []
                page.on("pageerror", lambda e: errors.append(str(e)))
                entry = {"template": name, "scene": scene.id, "frames": [], "errors": errors}
                for t in ([.6, 3, 8, 11.8] if scene.kind in {"hook", "points", "timeline"} else [3, 11.8]):
                    page.evaluate("t => window.__seek(t)", t)
                    metrics = page.evaluate("""() => {
                      const box = e => {const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,b:r.bottom};};
                      const c = document.querySelector('.content');
                      const sub = document.querySelector('#vg-subs');
                      const els = Array.from((c||document.body).querySelectorAll('*')).filter(e => e.childElementCount===0 && e.textContent.trim() && getComputedStyle(e).opacity!=='0');
                      return {content: c?box(c):null, subtitle:sub?box(sub):null,
                        overflow:els.filter(e=>{let r=e.getBoundingClientRect();return r.width>0 && r.height>0 && (r.x < 25 || r.right>1055 || r.bottom>1600);}).map(e=>({text:e.textContent.slice(0,100),...box(e)})),
                        delay:Array.from(document.querySelectorAll('.stop,.point,.ln,.fstep')).map(e=>({text:e.textContent.slice(0,80),delay:getComputedStyle(e).animationDelay, firstWord:e.querySelector('.w')?.style.animationDelay})),
                        sentenceTimes:VG.sentenceTimes()};
                    }""")
                    frame = dest / name.replace("/", "-") / f"{scene.id}-{t:g}.png"
                    page.screenshot(path=str(frame))
                    entry["frames"].append({"t": t, "path": str(frame), **metrics})
                    if t == 8 and scene.kind in {"hook", "points"}:
                        contact.append((name + " / " + scene.id, frame))
                ctx.close()
                report.append(entry)
            print(name, "done", flush=True)
    (dest / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    width, height, cols = 270, 510, 6
    sheet = Image.new("RGB", (cols*width, ((len(contact)+cols-1)//cols)*height), "#ddd")
    draw = ImageDraw.Draw(sheet)
    for i,(label,path) in enumerate(contact):
        x,y = (i%cols)*width, (i//cols)*height
        with Image.open(path) as im: sheet.paste(im.resize((270,480)), (x,y+30))
        draw.text((x+4,y+8), label, fill="black")
    sheet.save(dest/"contact.jpg", quality=92)
    print(json.dumps({"scenes":len(report), "errors":sum(bool(e['errors']) for e in report), "overflow_scenes":sum(any(f['overflow'] for f in e['frames']) for e in report),"contact":str(dest/'contact.jpg')}))

if __name__ == "__main__":
    run()
