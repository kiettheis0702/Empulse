"""Sequential inspection of the actual generated HTML; no network services."""
from pathlib import Path
import hashlib
import json
import sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.render import launch_browser

SLUG = 'empire-thermal-touch'
OUT = ROOT / 'output' / (SLUG + '-review')
SCENES = ['hook', 'equal', 'metal', 'wood', 'ice', 'outro']

def fonts(page, selector):
    cdp = page.context.new_cdp_session(page)
    cdp.send('DOM.enable'); cdp.send('CSS.enable')
    root = cdp.send('DOM.getDocument')['root']['nodeId']
    node = cdp.send('DOM.querySelector', {'nodeId': root, 'selector': selector})['nodeId']
    result = cdp.send('CSS.getPlatformFontsForNode', {'nodeId': node})['fonts']
    cdp.detach()
    return result

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    records, screenshots, errors = [], [], []
    with sync_playwright() as p:
        browser = launch_browser(p)
        page = browser.new_page(viewport={'width': 1080, 'height': 1920})
        page.on('pageerror', lambda e: errors.append(str(e)))
        for sid in SCENES:
            path = ROOT / 'work' / SLUG / 'scenes' / (sid + '.html')
            page.goto(path.as_uri())
            page.wait_for_function('window.__vgReady === true')
            timing = page.evaluate('VG.timing')
            duration = timing['duration']
            times = [.6, duration*.5, duration-.5]
            font_result = {s: fonts(page, s) for s in ['h1 span', '[data-sample="metal"] text']}
            for result in font_result.values():
                assert any(f['isCustomFont'] and 'Be Vietnam Pro' in f['familyName'] for f in result), result
                assert all(f['isCustomFont'] for f in result), result
            snapshots = []
            for t in times:
                page.evaluate('t=>__seek(t)', t)
                boxes = page.evaluate('''()=>{
                  function rect(e){const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}}
                  return {heading:rect(document.querySelector('.heading')),sub:document.querySelector('.vg-cue.on')?rect(document.querySelector('.vg-cue.on')):null,
                    title:[...document.querySelectorAll('h1 span')].map(e=>{let r=document.createRange();r.selectNodeContents(e);let b=r.getBoundingClientRect();return {left:b.left,right:b.right}}),
                    state:window.__eduState||null}
                }''')
                assert boxes['heading']['bottom'] < 500, (sid, boxes)
                assert all(b['left'] >= 65 and b['right'] <= 1015 for b in boxes['title']), (sid, boxes)
                if boxes['sub']:
                    assert 1520 <= boxes['sub']['y'] < 1750 and boxes['sub']['bottom'] <= 1700, (sid,boxes)
                image = OUT / f'{sid}-{t:.2f}.png'
                page.screenshot(path=str(image))
                snapshots.append({'t':t,'file':str(image),'boxes':boxes})
                screenshots.append((sid,t,image))
            mid = duration*.5
            page.evaluate('t=>__seek(t)',mid)
            first = hashlib.sha256(page.screenshot()).hexdigest()
            page.evaluate('t=>__seek(t)',duration-.2)
            page.evaluate('t=>__seek(t)',mid)
            second = hashlib.sha256(page.screenshot()).hexdigest()
            assert first == second, f'Non-deterministic seeking: {sid}'
            records.append({'scene':sid,'duration':duration,'fonts':font_result,'seek_repeatable':True,'frames':snapshots})
            if sid in ('metal','wood'):
                points=page.evaluate('''()=>[...document.querySelectorAll('[data-motion="heat-flow"] path')].map(p=>({a:p.getPointAtLength(0).y,b:p.getPointAtLength(p.getTotalLength()).y}))''')
                assert all(v['a']<0 and v['b']>0 for v in points), points
            if sid=='wood':
                page.evaluate('t=>__seek(t)',duration-.5)
                state=page.evaluate('window.__eduState')
                assert state['metalSpread'] > state['woodSpread']*2, state
            if sid=='ice':
                page.evaluate('t=>__seek(t)',duration-.5)
                state=page.evaluate('window.__eduState')
                assert state['metalRemaining']<.05 and state['woodRemaining']>.6, state
                points=page.evaluate('''()=>[...document.querySelectorAll('[data-direction="object-to-ice"] path')].map(p=>({a:p.getPointAtLength(0).y,b:p.getPointAtLength(p.getTotalLength()).y}))''')
                assert all(v['a']>0 and v['b']<0 for v in points), points
        assert not errors, errors
        # A copied, deliberately broken font dependency must fail the actual-font check.
        raw=(ROOT/'work'/SLUG/'scenes/hook.html').read_text(encoding='utf-8')
        raw=raw.replace('/fonts/', '/missing-fonts-negative-probe/')
        negative=OUT/'missing-font-negative.html'
        negative.write_text(raw,encoding='utf-8')
        page.goto(negative.as_uri());page.wait_for_function('window.__vgReady === true')
        bad_fonts=fonts(page,'h1 span')
        assert not any(f['isCustomFont'] and 'Be Vietnam Pro' in f['familyName'] for f in bad_fonts), bad_fonts
        browser.close()
    for half in range(2):
        sheet=Image.new('RGB',(1080,1980),'#e1e4e6');d=ImageDraw.Draw(sheet)
        for j,(sid,t,file) in enumerate(screenshots[half*9:(half+1)*9]):
            x=(j%3)*360;y=(j//3)*660
            im=Image.open(file).convert('RGB');im.thumbnail((360,640));sheet.paste(im,(x,y+20));d.text((x+8,y+3),f'{sid}  {t:.2f}s',fill='#01193d')
        sheet.save(OUT/f'contact-{half+1}.jpg',quality=90)
    report={'status':'PASS','scene_checks':records,'javascript_errors':errors,'missing_font_negative':{'caught':True,'actual_fonts':bad_fonts}}
    (OUT/'visual-qa.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print('PASS: 6 scenes, 18 frames, actual fonts, subtitle bounds, heat direction, melt ordering, repeatable seeking; missing-font negative caught.')

if __name__=='__main__':
    main()
