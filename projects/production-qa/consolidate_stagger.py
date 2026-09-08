"""One-time consolidation of remaining duplicated list timing helpers."""
import re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
pattern=re.compile(r'const stagger = \(n, floor\) => Array\.from\(\{ length: n \}, \(_, i\) => Math\.max\(\(floor == null \? (0?\.\d+) : floor\) \+ i \* (?:0?\.\d+), VG\.blockTime\(i \+ 1, n \+ 1\)\)\);')
for path in (ROOT/'templates').glob('*/*/template.html'):
    source=path.read_text(encoding='utf-8')
    updated,n=pattern.subn(lambda m:f'const stagger = (n, floor) => VG.stagger(n, floor == null ? {m[1]} : floor);',source)
    if n:
        path.write_text(updated,encoding='utf-8')
        print(path.relative_to(ROOT))
