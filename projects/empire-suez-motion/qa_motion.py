"""Temporal, font and geometry review in a single local Chrome process."""
from pathlib import Path
import io
import json
import sys
from PIL import Image, ImageDraw, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.render import launch_browser

OUT = ROOT/"output/empire-suez-motion-review"
OUT.mkdir(parents=True, exist_ok=True)
SCENES = ["hook","where","route","history","network","outro"]
GEOMETRY = """() => {
 const visible=e=>{
   for(let p=e;p&&p.nodeType===1;p=p.parentElement){
     const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'||+s.opacity<.15)return false;
   }return true;
 };
 const selector='h1 .line span,.hero-word span,.hero-sub,.floating-label,.source,.date-label,.date-caption,.year span,.closing,svg text,.vg-cue.on';
 const nodes=[...document.querySelectorAll(selector)].filter(visible);
 const outside=[],overlap=[];
 const sub=document.querySelector('.vg-cue.on')?.getBoundingClientRect();
 for(const e of nodes){
   const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;
   if(b.left < -1 || b.right>innerWidth+1 || b.top < -1 || b.bottom>innerHeight+1)
     outside.push({text:e.textContent,box:[b.x,b.y,b.width,b.height]});
   if(!e.matches('.vg-cue.on,.source')&&sub&&b.bottom>sub.top-8&&b.top<sub.bottom&&b.left<sub.right&&b.right>sub.left)
     overlap.push({text:e.textContent,zone:'subtitles'});
 }
 return {outside,overlap,brokenImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)};
}"""


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    report={"scenes":[],"errors":[],"remoteRequests":[],"fonts":[]}
    issues=[]
    with sync_playwright() as p:
        browser=launch_browser(p)
        context=browser.new_context(viewport={"width":1080,"height":1920},locale="vi-VN")
        def deny(route):
            report["remoteRequests"].append(route.request.url)
            route.abort()
        context.route("http://**/*",deny)
        context.route("https://**/*",deny)
        page=context.new_page()
        page.on("pageerror",lambda e:report["errors"].append(str(e)))
        for sid in SCENES:
            page.goto((ROOT/"work/empire-suez-motion/scenes"/f"{sid}.html").as_uri())
            page.wait_for_function("window.__vgReady === true")
            duration=page.evaluate("VG.timing.duration")
            states=[]
            for step in range(1,int(duration*2)):
                t=step/2
                page.evaluate("t=>__seek(t)",t)
                state={"time":t,**page.evaluate(GEOMETRY)}
                states.append(state)
                if state["outside"] or state["overlap"] or state["brokenImages"]:
                    issues.append({"scene":sid,**state})
            samples=[.5,2.0,4.0,6.0,duration-.25]
            sheet=Image.new("RGB",(1500,568),"#eeeeee")
            label=ImageDraw.Draw(sheet)
            for i,t in enumerate(samples):
                page.evaluate("t=>__seek(t)",t)
                png=page.screenshot()
                im=Image.open(io.BytesIO(png)).convert("RGB")
                im.save(OUT/f"{sid}-{i}.png")
                sheet.paste(im.resize((294,522)),(i*300+3,32))
                label.text((i*300+5,10),f"{sid} @ {t:.2f}s",fill="#01193d")
            sheet.save(OUT/f"motion-{sid}.jpg",quality=94)
            # Mid-scene movement in the graphic area; subtitles/brand/progress are excluded.
            frames=[]
            for t in [3.2,3.7,4.2,4.7,5.2,5.7,6.2,6.7]:
                page.evaluate("t=>__seek(t)",t)
                frames.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB").crop((40,430,1040,1400)).resize((250,242)))
            differences=[sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3 for a,b in zip(frames,frames[1:])]
            if sum(differences)/len(differences)<.15:
                issues.append({"scene":sid,"staticGraphic":differences})
            # Seeking backwards then forward must recreate exactly the same frame.
            page.evaluate("__seek(3.7)");first=page.screenshot()
            page.evaluate("__seek(.2)");page.evaluate("__seek(3.7)");second=page.screenshot()
            deterministic=first==second
            if not deterministic:issues.append({"scene":sid,"nondeterministic":True})
            page.evaluate("t=>__seek(t)",duration-.25);page.screenshot()
            cdp=context.new_cdp_session(page)
            cdp.send("DOM.enable");cdp.send("CSS.enable")
            root=cdp.send("DOM.getDocument")["root"]["nodeId"]
            ids=cdp.send("DOM.querySelectorAll",{"nodeId":root,"selector":"h1 .line span,.hero-word span,.hero-sub,.floating-label,.source,.date-label,.date-caption,.year span,.closing,svg text,.vg-cue.on"})["nodeIds"]
            fonts=[]
            for node in ids:
                fonts.extend(cdp.send("CSS.getPlatformFontsForNode",{"nodeId":node})["fonts"])
            if any(not f["isCustomFont"] or "Vietnam" not in f["familyName"] for f in fonts):
                issues.append({"scene":sid,"fallback":fonts})
            cdp.detach()
            report["scenes"].append({"id":sid,"duration":duration,"states":states,"fonts":fonts,
                                    "midSceneMeanPixelChange":differences,"deterministicSeek":deterministic})
        alphabet="Ă Â Đ Ê Ô Ơ Ư ă â đ ê ô ơ ư Á À Ả Ã Ạ Ắ Ằ Ẳ Ẵ Ặ Ấ Ầ Ẩ Ẫ Ậ É È Ẻ Ẽ Ẹ Ế Ề Ể Ễ Ệ Í Ì Ỉ Ĩ Ị Ó Ò Ỏ Õ Ọ Ố Ồ Ổ Ỗ Ộ Ớ Ờ Ở Ỡ Ợ Ú Ù Ủ Ũ Ụ Ứ Ừ Ử Ữ Ự Ý Ỳ Ỷ Ỹ Ỵ á à ả ã ạ ắ ằ ẳ ẵ ặ ấ ầ ẩ ẫ ậ é è ẻ ẽ ẹ ế ề ể ễ ệ í ì ỉ ĩ ị ó ò ỏ õ ọ ố ồ ổ ỗ ộ ớ ờ ở ỡ ợ ú ù ủ ũ ụ ứ ừ ử ữ ự ý ỳ ỷ ỹ ỵ"
        page.evaluate("""text=>{
          for(const weight of [400,500,600,700,800,900]){
            const n=document.createElement('div');n.id='font-'+weight;n.textContent=text;
            n.style.cssText=`position:absolute;top:0;left:0;width:1000px;font:${weight} 20px 'Be Vietnam Pro';font-synthesis:none`;
            document.body.append(n);
          }
        }""",alphabet)
        page.evaluate("document.fonts.ready");page.screenshot()
        cdp=context.new_cdp_session(page);cdp.send("DOM.enable");cdp.send("CSS.enable")
        root=cdp.send("DOM.getDocument")["root"]["nodeId"]
        for weight in [400,500,600,700,800,900]:
            node=cdp.send("DOM.querySelector",{"nodeId":root,"selector":f"#font-{weight}"})["nodeId"]
            fonts=cdp.send("CSS.getPlatformFontsForNode",{"nodeId":node})["fonts"]
            report["fonts"].append({"weight":weight,"fonts":fonts})
            if not fonts or any(not f["isCustomFont"] or "Vietnam" not in f["familyName"] for f in fonts):
                issues.append({"weight":weight,"fallback":fonts})
        page.evaluate("document.querySelector('#font-400').style.fontFamily='MissingEmpireFont, monospace'")
        page.screenshot()
        node=cdp.send("DOM.querySelector",{"nodeId":root,"selector":"#font-400"})["nodeId"]
        report["negativeFontControl"]=cdp.send("CSS.getPlatformFontsForNode",{"nodeId":node})["fonts"]
        if not any(not f["isCustomFont"] for f in report["negativeFontControl"]):
            issues.append("Missing-font negative control did not detect fallback")
        cdp.detach();browser.close()
    issues.extend(report["errors"]);issues.extend(report["remoteRequests"])
    report["issues"]=issues;report["status"]="PASS" if not issues else "FAIL"
    (OUT/"motion-qa.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
    print(json.dumps({"status":report["status"],"states":sum(len(s["states"]) for s in report["scenes"]),"issues":issues},ensure_ascii=False))
    if issues:raise SystemExit(1)


if __name__=="__main__":
    main()
