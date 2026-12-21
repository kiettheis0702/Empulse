"""Prepare public/ assets for the English 9 motion video (stickers, logo, fonts).

Usage: .venv/Scripts/python -I projects/english9-motion/prepare_assets.py "<sticker folder>"
Stickers: crop transparent padding, remove white background of the two JPGs
(flood fill from the border only), add a white sticker outline, cap size.
"""
import shutil
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PUB = HERE / "public"

NAMES = {
    "2K12 đừng bỏ lỡ-03.png": "books",
    "2K12 đừng bỏ lỡ-04.png": "desk",
    "Bản sao của IMG_9002.JPG": "fairy",
    "Bản sao của IMG_9008.JPG": "apple",
    "Cô phù thủy chibi bên bí ngô.png": "witch",
    "Mai TN.png": "grad",
    "Mai chibi.png": "chibi",
    "f6692b24-a27a-434d-a1eb-246512aa6935.png": "score",
}


def remove_white(im: Image.Image, thresh: int = 236) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        r, g, b, _ = px[x, y]
        if min(r, g, b) < thresh:
            continue
        px[x, y] = (255, 255, 255, 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    return im


def outline(im: Image.Image, width: int) -> Image.Image:
    pad = width * 2
    base = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    base.paste(im, (pad, pad), im)
    alpha = base.getchannel("A").point(lambda a: 255 if a > 40 else 0)
    grown = alpha.filter(ImageFilter.MaxFilter(width * 2 + 1)).filter(ImageFilter.GaussianBlur(1.2))
    white = Image.new("RGBA", base.size, (255, 255, 255, 0))
    white.putalpha(grown)
    white.alpha_composite(base)
    return white.crop(white.getbbox())


def main(src: Path) -> None:
    (PUB / "stickers").mkdir(parents=True, exist_ok=True)
    (PUB / "fonts").mkdir(exist_ok=True)
    for name, slug in NAMES.items():
        im = Image.open(src / name)
        im = remove_white(im) if name.lower().endswith(".jpg") else im.convert("RGBA")
        im = im.crop(im.getbbox())
        im.thumbnail((900, 1000), Image.LANCZOS)
        im = outline(im, 9)
        im.save(PUB / "stickers" / f"{slug}.png", optimize=True)
        print(slug, im.size)
    logo = Image.open(ROOT / "assets/brand/empire/logo-original.png").convert("RGBA")
    logo = logo.crop((102, 765, 102 + 1653, 765 + 246))
    crown = logo.crop((0, 0, 294, logo.height))  # crown only, left of the wordmark
    crown.crop(crown.getbbox()).save(PUB / "crown.png")
    for f in ["Medium", "Bold", "ExtraBold", "Black"]:
        shutil.copy(ROOT / f"templates/_shared/fonts/BeVietnamPro-{f}.ttf", PUB / "fonts")
    print("ok")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
