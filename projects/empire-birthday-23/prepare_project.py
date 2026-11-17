"""Materialize project-owned creative scenes and numerical evidence."""
import json
import math
from pathlib import Path

root = Path(__file__).resolve().parent
project = json.loads((root / 'project.json').read_text(encoding='utf-8'))
source = (root / 'scene-master.html').read_text(encoding='utf-8')
(root / 'custom').mkdir(exist_ok=True)
for scene in project['scenes']:
    (root / 'custom' / (scene['id'] + '.html')).write_text(source, encoding='utf-8')
probability = lambda n: 1 - math.prod((365-k)/365 for k in range(n))
assert math.comb(23, 2) == 253
assert probability(22) < .5 < probability(23)
assert round(probability(23)*100, 2) == 50.73
evidence = {
    'source': 'https://www.physics.harvard.edu/resource/sol46pdf',
    'source_read': '2026-10-21',
    'model': 'Independent birthdays, uniformly distributed over 365 dates, leap day omitted. Match means day and month, any years.',
    'pairs': math.comb(23, 2),
    'p_distinct_23': 1 - probability(23),
    'p_match_22': probability(22),
    'p_match_23': probability(23),
    'p_match_30': probability(30),
    'note': '253 pairs is intuition only; exact calculation uses the conditional product for all birthdays distinct, not independent pair events.',
    'narration_space_units': {s['id']: len(s['narration'].split()) for s in project['scenes']}
}
(root / 'math-evidence.json').write_text(json.dumps(evidence, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(evidence, ensure_ascii=False, indent=2))
