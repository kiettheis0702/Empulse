"""Apply the selected visual corrections without regenerating other pages."""
from pathlib import Path

SCENES = "hook twist m1 p01 p04 luu10 p12 m3 p18 l1 m4 p27 p36 p39 m5 dacbiet p59".split()
ROOT = Path(__file__).resolve().parents[1]
CSS = '<link rel="stylesheet" href="{{PROJECT}}/refine.css">'
JS = '<script src="{{PROJECT}}/refine.js"></script>'


READ = '<script src="{{PROJECT}}/reading-cues.js"></script>'

# Tall display fractions followed by another line need a deeper baseline gap.
TALL_ROWS = {7, 8, 9, 10, 11, 14, 15, 16, 20, 21, 22, 23, 28, 29, 30,
             33, 35, 38, 41, 43, 46, 48, 49, 53, 55}
BASELINES = '<link rel="stylesheet" href="{{PROJECT}}/motion/fractions.css">'
POSTER = ('<img hidden id="vact-poster" src="{{PROJECT}}/media/luyen-de-vact-2027.png" '
          'alt="Tuyển sinh khóa luyện đề ĐGNL V-ACT">\n'
          '<script src="{{PROJECT}}/motion/cta-poster.js"></script>')


def _initial_edits(scene_id, html):
    if scene_id not in SCENES:
        return html
    assert "</head>" in html and "</body>" in html
    if CSS not in html:
        html = html.replace("</head>", CSS + "\n</head>")
    if JS not in html:
        html = html.replace("</body>", JS + "\n</body>")
    if scene_id in {"hook", "p04", "p18", "l1", "p27", "p39"} and READ not in html:
        html = html.replace("</body>", READ + "\n</body>")
    return html


def refine_page(scene_id, html):
    html = _initial_edits(scene_id, html)
    if scene_id.startswith("p") and scene_id[1:].isdigit():
        no = int(scene_id[1:])
        if no in TALL_ROWS and BASELINES not in html:
            html = html.replace("</head>", BASELINES + "\n</head>")
        family = ("plane" if no <= 22 else "solids" if no <= 40 else
                  "sections" if no <= 48 else "revolution" if no <= 56 else "special")
    elif scene_id in ("hook", "twist", "luu10", "l1", "dacbiet", "tong", "cta", "m1", "m2", "m3", "m4", "m5"):
        family = "accents"
    else:
        return html
    read_css = '<link rel="stylesheet" href="{{PROJECT}}/motion/reading.css">'
    if read_css not in html:
        html = html.replace("</head>", read_css + "\n</head>")
    for name in ("core", family, "reading"):
        src = '<script src="{{PROJECT}}/motion/' + name + '.js"></script>'
        if src not in html:
            html = html.replace("</body>", src + "\n</body>")
    if scene_id == "cta" and POSTER not in html:
        html = html.replace("</body>", POSTER + "\n</body>")
    return html


if __name__ == "__main__":
    for f in (ROOT / "custom").glob("*.html"):
        name = f.stem
        old = f.read_text(encoding="utf-8")
        changed = refine_page(name, old)
        if changed != old:
            f.write_text(changed, encoding="utf-8")

