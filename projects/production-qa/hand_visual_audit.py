"""Offline pen anchor QA on real cached product timings, before/after asset change."""
from pathlib import Path
import argparse
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from product_visual_audit import saved_timing
from vidgen.assets import MediaAsset
from vidgen.compose import compose_scene
from vidgen.render import Renderer
from vidgen.spec import load_project
from PIL import Image, ImageDraw


def run():
    ap = argparse.ArgumentParser()
    ap.add_argument("--phase", default="after")
    args = ap.parse_args()
    dest = ROOT / "work" / "production-qa" / "hand" / args.phase
    dest.mkdir(parents=True, exist_ok=True)
    project = load_project(ROOT / "projects/max-khoa-hoc-tau-thep/production-v2.json")
    report, contact = [], []
    with Renderer(1080, 1920, 30) as renderer:
        for scene in project.scenes:
            timing, total, source = saved_timing("max-khoa-hoc-tau-thep-voice-moi", scene.id)
            media = None
            if scene.image and scene.image.get("path"):
                media = MediaAsset((project.root / scene.image["path"]).resolve(), scene.image.get("credit"), "path")
            html = compose_scene(project, scene, timing, media, total, dest / f"{scene.id}.html")
            ctx, page = renderer._page(html)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            times = page.evaluate("""() => {
              const moves = window.__MOVES || [];
              const wanted = [];
              for (const kind of ['stroke','wipe','word']) {
                const m = moves.find(m => m.kind===kind && m.t1-m.t0>.015);
                if(m) wanted.push(Math.round((m.t0+(m.t1-m.t0)*.65)*10000)/10000);
              }
              const late=moves.filter(m=>m.t0>2 && m.kind==='word');
              if(late.length) {const m=late[Math.floor(late.length*.65)];wanted.push((m.t0+m.t1)/2);}
              return [...new Set(wanted)].sort((a,b)=>a-b);
            }""")
            for t in times:
                page.evaluate("t=>window.__seek(t)",t)
                metrics = page.evaluate("""t => {
                  const h=document.querySelector('#hand'), img=h.querySelector('img');
                  const b=h.getBoundingClientRect(), hb=(img||h).getBoundingClientRect();
                  const ss=getComputedStyle(h);
                  const tip=img?[hb.x+hb.width*parseFloat(ss.getPropertyValue('--tip-x'))/100,hb.y+hb.height*parseFloat(ss.getPropertyValue('--tip-y'))/100]:[b.x,b.y];
                  const m=(window.__MOVES||[]).find(m=>t>=m.t0&&t<m.t1);
                  let expect=null;
                  if(m){const p=(t-m.t0)/(m.t1-m.t0);if(m.kind==='stroke'){const pt=m.el.getPointAtLength(p*m.L), k=m.el.getScreenCTM();expect=[k.a*pt.x+k.c*pt.y+k.e,k.b*pt.x+k.d*pt.y+k.f];}else{const r=m.el.getBoundingClientRect();expect=m.kind==='wipe'?[r.x+r.width*p,r.y+r.height*(.5+.36*Math.sin(p*Math.PI*5))]:[r.x+r.width*p,r.y+r.height*.86];}}
                  const sub=document.querySelector('#vg-subs'), sb=sub.getBoundingClientRect();
                  return {kind:m?.kind,opacity:Number(ss.opacity),hand:hb.toJSON(),tip,expected:expect,
                    anchorError:expect?Math.hypot(tip[0]-expect[0],tip[1]-expect[1]):null,
                    loaded:!img||(img.complete&&img.naturalWidth>0),subtitleTop:sb.top,
                    handTouchesSubtitle:!!sub.innerText.trim()&&hb.bottom>sb.top&&hb.top<sb.bottom&&hb.right>sb.left&&hb.left<sb.right};
                }""",t)
                frame=dest/f"{scene.id}-{t:.4f}.png"
                page.screenshot(path=str(frame))
                report.append({"scene":scene.id,"t":t,"source":str(source),"frame":str(frame),"errors":errors,**metrics})
                if len([x for x in contact if x[0].startswith(scene.id+'/')])<2:
                    contact.append((f"{scene.id}/{metrics['kind']} {t:.2f}",frame))
            ctx.close()
    (dest/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    sheet=Image.new('RGB',(1620,510*((len(contact)+5)//6)),'#ddd')
    draw=ImageDraw.Draw(sheet)
    for i,(label,path) in enumerate(contact):
        x,y=(i%6)*270,(i//6)*510
        with Image.open(path) as im:sheet.paste(im.resize((270,480)),(x,y+30))
        draw.text((x+4,y+8),label,fill='black')
    sheet.save(dest/'contact.jpg',quality=93)
    print(json.dumps({"frames":len(report),"max_anchor_error":max((e['anchorError'] or 0) for e in report),
                      "js_errors":sum(bool(e['errors']) for e in report),"missing_asset":sum(not e['loaded'] for e in report),
                      "subtitle_overlap_frames":sum(e['handTouchesSubtitle'] for e in report),"contact":str(dest/'contact.jpg')}))


if __name__=='__main__':
    run()
