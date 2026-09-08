"""Check rendered financial bars against supplied data, entirely offline."""
import json
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
from vidgen.spec import load_project, Scene
from vidgen.compose import compose_scene
from vidgen.timing import fallback_words, scene_timeline
from vidgen.render import Renderer

dest = ROOT / 'work/production-qa/finance-values'
dest.mkdir(parents=True, exist_ok=True)
results = []
with Renderer(1080, 1920, 30) as renderer:
    for template in ('finance/stock-dark', 'finance/crypto-lab'):
        for label, values, expected in [('no-values', [None, None], []), ('zero', ['0%', '100%'], ['0%', '100%']), ('ratio', ['3,5%', '5%'], ['70%', '100%'])]:
            project = load_project(ROOT / 'projects/showcase-kinds/project.json')
            project.template = template
            scene = Scene('ranking', 'ranking', 'Hai nhóm được so sánh theo dữ liệu.', {'title': 'So sánh hai nhóm', 'items': [{'name': f'Nhóm {i+1}', 'value': v} for i,v in enumerate(values)]})
            project.scenes = [scene]
            timing = scene_timeline([(scene.id, fallback_words(scene.narration, 8), 8)])[0]
            html = compose_scene(project, scene, timing, None, timing.duration, dest / template.replace('/', '-') / (label + '.html'))
            ctx, page = renderer._page(html)
            page.evaluate('window.__seek(8)')
            widths = page.evaluate("Array.from(document.querySelectorAll('.rank .bar i,.rank .meter')).map(e=>e.style.width)")
            assert widths == expected, (template, label, widths, expected)
            results.append({'template': template, 'case': label, 'widths': widths, 'passed': True})
            ctx.close()
(dest / 'report.json').write_text(json.dumps(results, indent=2), encoding='utf-8')
print(f'{len(results)} financial data checks passed')
