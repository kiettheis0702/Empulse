"""Assemble style-variant scene pages: styles/<name>.src.html -> custom/<name>.html, inlining shared JS.

Usage: python projects/mai-qktd/styles/assemble.py
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent
common = (HERE / "_common.js").read_text(encoding="utf-8")
subs = (HERE / "_subs.js").read_text(encoding="utf-8")
for src in sorted(HERE.glob("*.src.html")):
    out = HERE.parent / "custom" / src.name.replace(".src.html", ".html")
    html = src.read_text(encoding="utf-8").replace("/*__COMMON__*/", common).replace("/*__SUBS__*/", subs)
    out.write_text(html, encoding="utf-8")
    print(out.relative_to(HERE.parents[2]))
