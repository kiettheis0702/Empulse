"""Offline browser verification of the actual composed Empire video scenes."""
from pathlib import Path
import json
import sys
from PIL import Image, ImageOps, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.render import launch_browser

OUT = ROOT / "output" / "empire-suez-review"
OUT.mkdir(exist_ok=True)
SCENES = ["hook", "where", "route", "history", "network", "outro"]
GEOMETRY = r"""() => {
  const visible = el => {
    for (let p=el; p && p.nodeType===1; p=p.parentElement) {
      const s=getComputedStyle(p);
      if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.05) return false;
    }
    return true;
  };
  const outside=[], collisions=[];
  const subs=document.querySelector('.vg-cue.on')?.getBoundingClientRect();
  const source=document.querySelector('.source').getBoundingClientRect();
  for(const el of document.querySelectorAll('.page *, .masthead *, .source, .vg-cue.on')) {
    if(!visible(el)||!el.textContent.trim()||el.namespaceURI.includes('svg'))continue;
    const b=el.getBoundingClientRect();
    if(b.width===0||b.height===0)continue;
    if(b.left < -1 || b.right>innerWidth+1 || b.top < -1 || b.bottom>innerHeight+1)
      outside.push({text:el.textContent.slice(0,70),box:[b.x,b.y,b.width,b.height]});
    if(el.closest('.page') && !el.querySelector('*') && b.bottom>source.top-10)
      collisions.push({text:el.textContent.slice(0,70),zone:'source'});
    if(el.closest('.page') && !el.querySelector('*') && subs && b.bottom>subs.top-10)
      collisions.push({text:el.textContent.slice(0,70),zone:'subtitle'});
  }
  return {outside,collisions,brokenImages:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src),
    pageWidth:innerWidth,pageHeight:innerHeight,headline:document.querySelector('h1')?.textContent,
    subtitle:document.querySelector('.vg-cue.on')?.textContent||''};
}"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    report = {"scenes": [], "fonts": [], "errors": [], "remoteRequests": []}
    with sync_playwright() as p:
        browser = launch_browser(p)
        context = browser.new_context(viewport={"width":1080,"height":1920},locale="vi-VN")
        def deny(route):
            report["remoteRequests"].append(route.request.url)
            route.abort()
        context.route("http://**/*",deny)
        context.route("https://**/*",deny)
        page = context.new_page()
        page.on("pageerror",lambda e:report["errors"].append(str(e)))
        for sid in SCENES:
            page.goto((ROOT/"work"/"empire-suez"/"scenes"/f"{sid}.html").as_uri())
            page.wait_for_function("window.__vgReady === true")
            duration=page.evaluate("VG.timing.duration")
            states=[]
            for t in [.6,3.0,6.0,max(.1,duration-.4)]:
                page.evaluate("t=>window.__seek(t)",t)
                states.append({"time":t,**page.evaluate(GEOMETRY)})
            page.evaluate("t=>window.__seek(t)",max(.1,duration-.6))
            page.screenshot(path=str(OUT/f"{sid}.png"))
            cdp=context.new_cdp_session(page)
            cdp.send("DOM.enable")
            cdp.send("CSS.enable")
            dom=cdp.send("DOM.getDocument")
            ids=cdp.send("DOM.querySelectorAll",{"nodeId":dom["root"]["nodeId"],"selector":"h1 .line span,.eyebrow,.lede,.sea-value,.option h2,.stat-value,.knowledge-card h2,.vg-cue.on"})["nodeIds"]
            used=[]
            for node in ids:
                used.extend(cdp.send("CSS.getPlatformFontsForNode",{"nodeId":node})["fonts"])
            report["scenes"].append({"id":sid,"duration":duration,"states":states,"platformFonts":used})
            cdp.detach()
        alphabet = "Ă Â Đ Ê Ô Ơ Ư ă â đ ê ô ơ ư Á À Ả Ã Ạ Ắ Ằ Ẳ Ẵ Ặ Ấ Ầ Ẩ Ẫ Ậ É È Ẻ Ẽ Ẹ Ế Ề Ể Ễ Ệ Í Ì Ỉ Ĩ Ị Ó Ò Ỏ Õ Ọ Ố Ồ Ổ Ỗ Ộ Ớ Ờ Ở Ỡ Ợ Ú Ù Ủ Ũ Ụ Ứ Ừ Ử Ữ Ự Ý Ỳ Ỷ Ỹ Ỵ á à ả ã ạ ắ ằ ẳ ẵ ặ ấ ầ ẩ ẫ ậ é è ẻ ẽ ẹ ế ề ể ễ ệ í ì ỉ ĩ ị ó ò ỏ õ ọ ố ồ ổ ỗ ộ ớ ờ ở ỡ ợ ú ù ủ ũ ụ ứ ừ ử ữ ự ý ỳ ỷ ỹ ỵ"
        page.evaluate("""text=>{
          for(const weight of [400,500,600,700,800,900]) {
            const el=document.createElement('div');
            el.id='font-probe-'+weight;el.textContent=text;
            el.style.cssText=`position:absolute;top:0;left:0;width:1000px;font: ${weight} 20px 'Be Vietnam Pro';font-synthesis:none`;
            document.body.append(el);
          }
        }""", alphabet)
        page.evaluate("document.fonts.ready")
        page.screenshot()
        cdp=context.new_cdp_session(page)
        cdp.send("DOM.enable")
        cdp.send("CSS.enable")
        dom=cdp.send("DOM.getDocument")
        for weight in [400,500,600,700,800,900]:
            node=cdp.send("DOM.querySelector",{"nodeId":dom["root"]["nodeId"],"selector":f"#font-probe-{weight}"})["nodeId"]
            fonts=cdp.send("CSS.getPlatformFontsForNode",{"nodeId":node})["fonts"]
            report["fonts"].append({"weight":weight,"fonts":fonts})
        # Negative control: a nonexistent font must be observed as a system fallback.
        page.evaluate("document.getElementById('font-probe-400').style.fontFamily='MissingEmpireFont, monospace'")
        page.screenshot()
        node=cdp.send("DOM.querySelector",{"nodeId":dom["root"]["nodeId"],"selector":"#font-probe-400"})["nodeId"]
        report["negativeControl"]=cdp.send("CSS.getPlatformFontsForNode",{"nodeId":node})["fonts"]
        cdp.detach()
        browser.close()
    issues=[]
    for scene in report["scenes"]:
        for state in scene["states"]:
            if state["outside"] or state["collisions"] or state["brokenImages"]:
                issues.append({"scene":scene["id"],**state})
        for f in scene["platformFonts"]:
            if not f["isCustomFont"] or "Vietnam" not in f["familyName"]:
                issues.append({"scene":scene["id"],"fallbackFont":f})
    for probe in report["fonts"]:
        if not probe["fonts"] or any(not f["isCustomFont"] or "Vietnam" not in f["familyName"] for f in probe["fonts"]):
            issues.append({"fontProbe":probe})
    assert any(not f["isCustomFont"] for f in report["negativeControl"]), "Negative font control failed"
    issues.extend(report["errors"])
    issues.extend(report["remoteRequests"])
    report["issues"]=issues
    report["status"]="PASS" if not issues else "FAIL"
    (OUT/"layout-qa.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    sheet=Image.new("RGB",(1080,1320),"#e8e8e8")
    draw=ImageDraw.Draw(sheet)
    for i,sid in enumerate(SCENES):
        im=Image.open(OUT/f"{sid}.png").convert("RGB")
        im=ImageOps.contain(im,(348,620))
        x=(i%3)*360+6;y=(i//3)*660+30
        sheet.paste(im,(x,y))
        draw.text((x,y-21),sid,fill="#01193d")
    sheet.save(OUT/"contact-sheet.jpg",quality=93)
    print(json.dumps({"status":report["status"],"states":sum(len(s["states"]) for s in report["scenes"]),"fontWeights":len(report["fonts"]),"issues":issues},ensure_ascii=False))
    if issues:raise SystemExit(1)


if __name__ == "__main__":
    main()
