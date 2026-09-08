"""Materialize each creative scene from the shared, project-local layout."""
import json
from pathlib import Path

root = Path(__file__).resolve().parent
project = json.loads((root / "project.json").read_text(encoding="utf-8"))
layout = (root / "custom" / "_layout.html").read_text(encoding="utf-8")
for scene in project["scenes"]:
    (root / "custom" / f"{scene['id']}.html").write_text(layout, encoding="utf-8")
print(f"Generated {len(project['scenes'])} creative scenes")
