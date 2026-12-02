"""Inline the shared pen kit / page / CSS from src/ into custom/<id>.html (run after editing src/)."""
import re
from pathlib import Path

HERE = Path(__file__).parent
SRC, OUT = HERE / "src", HERE / "custom"


def expand(text: str) -> str:
    return re.sub(r"/\*@(?:JS|CSS) ([\w.-]+)\*/", lambda m: (SRC / m.group(1)).read_text(encoding="utf-8"), text)


for page in ("trang", "vecto", "baimau"):
    html = expand((SRC / f"{page}.html").read_text(encoding="utf-8"))
    (OUT / f"{page}.html").write_text(html, encoding="utf-8")
    print("wrote", OUT / f"{page}.html")
