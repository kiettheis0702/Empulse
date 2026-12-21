"""Offline comparison against every English example sentence in the source DOCX."""
import hashlib
import json
import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

P = Path(__file__).resolve().parent
source = Path('C:/Users/ADMIN/Downloads/Noi_dung_Tong_on_Tieng_Anh_9_Unit_1-3.docx')
with zipfile.ZipFile(source) as doc:
    xml = ET.fromstring(doc.read('word/document.xml'))
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
paragraphs = [''.join(t.text or '' for t in p.findall('.//w:t', ns)).strip() for p in xml.findall('.//w:p', ns)]
examples = sorted(set(p for p in paragraphs if p.isascii() and re.match(r'^[A-Z].*[.?]$', p) and len(p.split()) >= 4))
unless_example = 'Unless you hurry, you will be late.'
assert any(unless_example in p for p in paragraphs)
examples.append(unless_example)
story = json.loads((P / 'story.json').read_text(encoding='utf-8'))
screen = []
for s in story['scenes']:
    if s['type'] == 'wh':
        screen.append(' '.join([s['prefix'], *s['tokens'], s['suffix']]))
    if s.get('lines'): screen.append(' '.join(s['lines']))
    if s.get('clauses'): screen.append(' '.join(s['clauses']))
    if s.get('example'): screen.append(s['example'])
missing = [text for text in examples if text not in screen]
assert len(examples) >= 18, f'Unexpected source extraction: {len(examples)} examples'
assert not missing, missing
assert sum(s['type'] == 'phrasal' for s in story['scenes']) == 8
assert sum(s['type'] == 'modal' for s in story['scenes']) == 6
result = {'status': 'PASS', 'source_sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
          'english_examples_checked': len(examples), 'missing': missing, 'phrasal_verbs': 8,
          'modal_verbs': 6, 'chapters': len(story['chapters']), 'examples': examples,
          'source_modified': False, 'paid_api_requests': 0}
(P / 'content-qa.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({k: v for k, v in result.items() if k != 'examples'}, ensure_ascii=False))
