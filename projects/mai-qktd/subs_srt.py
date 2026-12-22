"""Rewrite output/<slug>.srt from the cues the scene pages actually show.

The burnt-in subtitles are re-cut inside each scene page (sentence-aware, compounds kept together,
phonetic voice spellings shown in written form). vidgen's sidecar .srt does not know about that,
so this script loads every composed scene in Chrome, reads `VG.cues` after the page script ran,
offsets them by the scene start and writes the .srt.

Usage (after `vidgen build`):  .venv\\Scripts\\python projects/mai-qktd/subs_srt.py projects/mai-qktd/project.json
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from vidgen.render import Renderer  # noqa: E402


def stamp(t: float) -> str:
    ms = int(round(max(0.0, t) * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main(project_json: str) -> int:
    slug = json.loads(Path(project_json).read_text(encoding="utf-8"))["slug"]
    work = ROOT / "work" / slug
    build = json.loads((work / "build.json").read_text(encoding="utf-8"))
    lines: list[str] = []
    n = 0
    with Renderer(1080, 1920, 30) as r:
        for sc in build["scenes"]:
            scope, page = r._page(work / "scenes" / f"{sc['id']}.html")
            try:
                cues = page.evaluate("(VG.cues || []).map(c => ({t0: c.t0, t1: c.t1, text: c.words.map(w => w.text).join(' ')}))")
            finally:
                scope.close()
            for c in cues:
                n += 1
                text = c["text"].replace(" ", " ")
                lines += [str(n), f"{stamp(sc['start'] + c['t0'])} --> {stamp(sc['start'] + c['t1'])}", text, ""]
    out = ROOT / "output" / f"{slug}.srt"
    out.write_text("\n".join(lines), encoding="utf-8")
    print(f"{out}  ({n} cues)")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
