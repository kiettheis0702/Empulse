"""Check the drawn positions and force arrows, not just model labels."""
from pathlib import Path
import json
import re
import sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from vidgen.render import launch_browser
OUT=ROOT/'output/empire-science-buoyancy-review'

def main():
    records=[]
    with sync_playwright() as p:
        browser=launch_browser(p)
        page=browser.new_page(viewport={'width':1080,'height':1920})
        def scene(sid):
            page.goto((ROOT/'work/empire-science-buoyancy/scenes'/f'{sid}.html').as_uri())
            page.wait_for_function('window.__vgReady === true')
        def probe(t):
            page.evaluate('t=>__seek(t)',t)
            return page.evaluate('''()=>({
              ship:document.querySelector('[data-motion="ship"]').getAttribute('transform'),
              block:document.querySelector('[data-motion="block"]')?.getAttribute('transform'),
              arrows:[...document.querySelectorAll('[data-motion="force"]')].map(g=>({
                length:g.querySelector('path').getTotalLength(),path:g.querySelector('path').getAttribute('d')
              })), state:window.__eduState
            })''')
        def y(transform):return float(re.search(r'translate\([^ ,]+[ ,]+([^ )]+)',transform)[1])
        scene('hook');a=probe(.5);b=probe(5)
        assert y(b['block'])>y(a['block'])+300
        assert abs(y(a['ship'])-y(b['ship']))<7
        records.append({'probe':'block sinks while ship stays at surface','pass':True,'before':a,'after':b})
        scene('buoyancy');a=probe(7)
        assert abs(a['arrows'][0]['length']-a['arrows'][1]['length'])<.01
        assert 'V830' in a['arrows'][0]['path'] and 'V1130' in a['arrows'][1]['path']
        records.append({'probe':'opposite and equal force arrows at floating equilibrium','pass':True,'actual':a})
        scene('cargo');a=probe(.3);b=probe(7.5)
        assert y(b['ship'])>y(a['ship'])+60
        assert b['state']['draft']>a['state']['draft']
        assert abs(b['arrows'][0]['length']-b['arrows'][1]['length'])<.01
        assert y(b['ship'])<920, 'Gunwale submerged in ordinary cargo state'
        records.append({'probe':'cargo increases draft and returns to equilibrium','pass':True,'before':a,'after':b})
        scene('flood');a=probe(.3);b=probe(8.5)
        assert y(b['ship'])>y(a['ship'])+200
        assert b['arrows'][1]['length']>b['arrows'][0]['length']+40
        assert b['state']['waterInHold']>.95
        records.append({'probe':'flooded hold sinks with downward force larger','pass':True,'before':a,'after':b})
        browser.close()
    (OUT/'physics-qa.json').write_text(json.dumps({'status':'PASS','probes':records},indent=2),encoding='utf-8')
    print('PASS: 4 physics probes on rendered SVG positions and force arrows.')
if __name__=='__main__':main()
