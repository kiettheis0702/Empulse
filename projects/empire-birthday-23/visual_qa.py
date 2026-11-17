"""Render contact sheets and inspect deterministic project animation and font use."""
import hashlib
import json
from pathlib import Path
import sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
import io
from PIL import Image, ImageDraw, ImageChops

repo = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(repo))
from vidgen.render import Renderer

out = repo / 'research' / 'birthday-23-review'
out.mkdir(parents=True, exist_ok=True)
scenes = ['hook','any-pair','pairs','different','multiply','answer','outro']
results = []
shots = []
with Renderer(1080,1920,30,preview=False) as renderer:
    for sid in scenes:
        path = repo / 'work' / 'empire-birthday-23' / 'scenes' / (sid+'.html')
        ctx, page = renderer._page(path)
        try:
            duration = page.evaluate('VG.duration')
            item = {'scene':sid,'duration':duration,'frames':[]}
            if sid in ('pairs','multiply'):
                checks=[('hai mươi hai','22'),('hai trăm năm mươi ba','253')] if sid=='pairs' else [('người thứ hai mươi ba','Người thứ 23 · còn 343 ngày để tránh')]
                item['number_on_spoken_cue']=[]
                for phrase,expected in checks:
                    t=page.evaluate('p=>VG.timeOf(p)',phrase)
                    assert t is not None, phrase
                    page.evaluate('t=>window.__seek(t)',t)
                    texts=page.locator('#stage text').all_text_contents()
                    assert expected in texts,(sid,phrase,t,expected,texts)
                    item['number_on_spoken_cue'].append({'phrase':phrase,'t':t,'expected':expected,'passed':True})
            for t in [1.4, duration*.52, duration-.6]:
                page.evaluate('t=>window.__seek(t)', t)
                shot=out/f'{sid}-{t:.2f}.png'
                page.screenshot(path=str(shot))
                shots.append((sid,t,shot))
                bounds=page.evaluate('''()=>[...document.querySelectorAll('h1, .model, #stage text, .vg-subtitles')].filter(e=>{
                  let p=e;while(p&&p instanceof Element){if(Number(getComputedStyle(p).opacity)<.1)return false;p=p.parentElement}return true
                }).map(e=>{let b=e.getBoundingClientRect();return {text:e.textContent,x:b.x,y:b.y,w:b.width,h:b.height}})''')
                bad=[b for b in bounds if b['x'] < 30 or b['x']+b['w']>1050 or b['y']<0 or b['y']+b['h']>1745]
                item['frames'].append({'t':t,'out_of_safe_bounds':bad})
            page.evaluate('window.__seek(5.2)')
            first_bytes=page.screenshot()
            first=hashlib.sha256(first_bytes).hexdigest()
            first_dom=page.evaluate('document.body.innerHTML')
            page.evaluate('window.__seek(1.4)')
            page.evaluate('window.__seek(5.2)')
            second_bytes=page.screenshot()
            second=hashlib.sha256(second_bytes).hexdigest()
            item['seek_deterministic']=first==second
            if first!=second:
                (out/f'{sid}-seek-a.png').write_bytes(first_bytes)
                (out/f'{sid}-seek-b.png').write_bytes(second_bytes)
                item['seek_diff_bbox']=ImageChops.difference(Image.open(io.BytesIO(first_bytes)).convert('RGB'),Image.open(io.BytesIO(second_bytes)).convert('RGB')).getbbox()
                item['seek_dom_equal']=first_dom==page.evaluate('document.body.innerHTML')
            cdp=ctx.new_cdp_session(page)
            cdp.send('DOM.enable');cdp.send('CSS.enable')
            doc=cdp.send('DOM.getDocument')
            node=cdp.send('DOM.querySelector',{'nodeId':doc['root']['nodeId'],'selector':'h1 span'})['nodeId']
            item['title_fonts']=cdp.send('CSS.getPlatformFontsForNode',{'nodeId':node})['fonts']
            node2=cdp.send('DOM.querySelector',{'nodeId':doc['root']['nodeId'],'selector':'#stage text'})['nodeId']
            item['svg_fonts']=cdp.send('CSS.getPlatformFontsForNode',{'nodeId':node2})['fonts']
            nodes=cdp.send('DOM.querySelectorAll',{'nodeId':doc['root']['nodeId'],'selector':'#stage text'})['nodeIds']
            item['all_svg_font_families']=sorted({f['familyName'] for node_id in nodes for f in cdp.send('CSS.getPlatformFontsForNode',{'nodeId':node_id})['fonts']})
            if sid=='hook':
                page.evaluate("document.querySelector('h1 span').style.fontFamily='DefinitelyMissingBirthdayFont, Arial'")
                item['negative_font_control']=cdp.send('CSS.getPlatformFontsForNode',{'nodeId':node})['fonts']
            results.append(item)
        finally:
            ctx.close()
for group in range(2):
    selection=shots[group*12:(group+1)*12]
    rows=(len(selection)+2)//3
    canvas=Image.new('RGB',(900,rows*558),'#e4e7e5')
    draw=ImageDraw.Draw(canvas)
    for k,(sid,t,path) in enumerate(selection):
        im=Image.open(path).convert('RGB');im.thumbnail((294,523))
        x=(k%3)*300+3;y=(k//3)*558
        draw.text((x+3,y+6),f'{sid} @ {t:.2f}s',fill='#102331')
        canvas.paste(im,(x,y+28))
    canvas.save(out/f'contact-{group+1}.jpg',quality=92)
(out/'visual-qa.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(results,ensure_ascii=False,indent=2))
