"""Rút hình minh họa vector từ Empire.pdf (file của Kiệt) thành dữ liệu SVG đã đổi màu.

Chạy:  python -P tools/extract_figs.py <Empire.pdf> media/figs.js
(PyMuPDF chỉ có ở Python hệ thống; -P để không nạp module từ thư mục hiện tại.)

Mỗi ô của PDF: cột trái x 23–630, cột phải x 630–1237; vùng hình = từ mép cột tới vạch chia
(x≈283 / x≈890), từ dưới tiêu đề ô tới vạch ngang của hàng. Ở đây khai báo tay từng ô (CELLS).
Đầu ra: window.FIGS = { "01": { vb:[x,y,w,h], items:[{d,k,dash}], labels:[{t,sub,x,y,s,hl}] } }
  k: "shape" (nét chính, có thể có nền), "mark" (ký hiệu góc/độ dài màu cam → vàng), "dot", "aux" (nét đứt/phụ)
"""
import json
import sys

import pymupdf

COLS = [(23, 283, 630), (630, 890, 1237)]   # (mép trái cột, vạch chia hình|công thức, mép phải)


def detect_cells(doc):
    """Dò lưới cả 6 trang -> danh sách ô theo thứ tự PDF (trang, hàng, trái→phải) = số thứ tự 1..62."""
    cells = []
    for pi, page in enumerate(doc):
        spans = [s for b in page.get_text("dict")["blocks"] for l in b.get("lines", []) for s in l["spans"]]
        titles = [s for s in spans if 21.5 < s["size"] < 23 and s["flags"] & 16]
        heads = [s for s in spans if 18 < s["size"] < 19.5 and s["flags"] & 16 and s["text"].strip() in ("HÌNH MINH HỌA", "CÔNG THỨC")]
        y_top = max((s["bbox"][3] for s in heads), default=135) + 6
        rows = []
        for ci, (cx0, cdiv, cx1) in enumerate(COLS):
            seps = sorted({round(d["rect"].y0) for d in page.get_drawings()
                           if d["rect"].width > 300 and d["rect"].height < 4 and abs(d["rect"].x0 - cx0) < 8 and d["rect"].y0 > y_top})
            ts = sorted([t for t in titles if cx0 <= t["bbox"][0] < cdiv], key=lambda t: t["bbox"][1])
            # gộp tiêu đề hai dòng
            groups = []
            for t in ts:
                if groups and t["bbox"][1] - groups[-1][-1]["bbox"][3] < 6:
                    groups[-1].append(t)
                else:
                    groups.append([t])
            for g in groups:
                ty0, ty1 = g[0]["bbox"][1], g[-1]["bbox"][3]
                bottom = next((y for y in seps if y > ty1 + 20), 1478)
                top = max([y for y in seps if y < ty0] + [y_top])
                name = " ".join(t["text"].strip() for t in g)
                rows.append((top, ci, {"page": pi, "name": name, "fig": (cx0, ty1 + 2, cdiv, bottom),
                                       "formula": (cdiv, top, cx1, bottom), "cell": (cx0, top, cx1, bottom)}))
        rows.sort(key=lambda r: (round(r[0] / 25), r[1]))
        cells += [r[2] for r in rows]
    return cells

SUBS = str.maketrans("ₐₑₒₓₕₖₗₘₙₚₛₜ₀₁₂₃₄₅₆₇₈₉", "aeoxhklmnpst0123456789")


def lum(c):
    return 0.0 if not c else 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def is_orange(c):
    return bool(c) and c[0] > 0.6 and c[2] < 0.35 and c[0] - c[2] > 0.4


def path_d(items, close):
    out, cur = [], None
    f = lambda p: f"{p.x:.1f} {p.y:.1f}"
    for it in items:
        op = it[0]
        if op == "l":
            a, b = it[1], it[2]
            if cur is None or abs(cur.x - a.x) > .05 or abs(cur.y - a.y) > .05:
                out.append("M" + f(a))
            out.append("L" + f(b)); cur = b
        elif op == "c":
            a, c1, c2, b = it[1:5]
            if cur is None or abs(cur.x - a.x) > .05 or abs(cur.y - a.y) > .05:
                out.append("M" + f(a))
            out.append(f"C{f(c1)} {f(c2)} {f(b)}"); cur = b
        elif op == "re":
            r = it[1]
            out.append(f"M{r.x0:.1f} {r.y0:.1f}H{r.x1:.1f}V{r.y1:.1f}H{r.x0:.1f}Z"); cur = None
        elif op == "qu":
            q = it[1]
            out.append(f"M{f(q.ul)}L{f(q.ur)}L{f(q.lr)}L{f(q.ll)}Z"); cur = None
    if close:
        out.append("Z")
    return "".join(out)


def extract(page, rect):
    R = pymupdf.Rect(rect)
    items, box = [], pymupdf.Rect()
    for d in page.get_drawings():
        r = d["rect"]
        if not (r + (-1, -1, 1, 1)).intersects(R) or r.width > R.width - 4 or (r.width < 2 and r.height > 200):
            continue  # bỏ vạch chia ô
        if d["type"] == "f" and all(i[0] == "re" for i in d["items"]) and (r.width < 3 or r.height < 3):
            continue  # vạch chia cột/hàng (hình chữ nhật tô mảnh)
        if r.width < 3 and r.height > 60 and any(abs(r.x0 - x) < 5 for x in (23, 283, 628, 630, 890, 1237)):
            continue  # vạch dọc trùng đường chia cột
        stroke, fill = d.get("color"), d.get("fill")
        dash = d.get("dashes") or ""
        dashed = bool(dash) and dash.strip() not in ("[] 0", "[]0")
        if d["type"] == "f" and fill and lum(fill) < 0.35 and r.width < 9 and r.height < 9:
            k = "dot"
        elif is_orange(stroke) or (d["type"] == "f" and is_orange(fill)):
            k = "mark"
        elif dashed or (d.get("width") or 1) < 1.0:
            k = "aux"
        else:
            k = "shape"
        it = {"d": path_d(d["items"], d.get("closePath")), "k": k}
        if d["type"] in ("f", "fs") and fill and lum(fill) > 0.6 and k == "shape":
            it["fill"] = 1  # nền nhạt của hình → nền slate mờ
        if dashed:
            it["dash"] = 1
        items.append(it)
        box |= (r + (-1, -1, 1, 1))
    # nhãn: bỏ bản Type3 trùng với bản font thường (PDF có hai lớp chữ)
    spans = []
    for b in page.get_text("dict", clip=R)["blocks"]:
        for l in b.get("lines", []):
            for s in l["spans"]:
                if s["text"].strip():
                    spans.append(s)
    real = [s for s in spans if not s["font"].startswith("Type3")]
    labels = []
    for s in spans:
        sb = pymupdf.Rect(s["bbox"])
        if s["font"].startswith("Type3") and any(sb.intersects(pymupdf.Rect(r["bbox"])) for r in real):
            continue
        t = s["text"].strip()
        base = "".join(ch for ch in t if ch.translate(SUBS) == ch)
        sub = "".join(ch.translate(SUBS) for ch in t if ch.translate(SUBS) != ch)
        x0, y0, x1, y1 = s["bbox"]
        labels.append({"t": base, "sub": sub, "x": round(x0, 1), "y": round(s["origin"][1], 1),
                       "s": round(s["size"], 1), "hl": 1 if s["color"] not in (0xFFFFFF, 0) and is_orange(
                           [((s["color"] >> 16) & 255) / 255, ((s["color"] >> 8) & 255) / 255, (s["color"] & 255) / 255]) else 0})
        box |= sb
    pad = 10
    vb = [round(box.x0 - pad, 1), round(box.y0 - pad, 1), round(box.width + 2 * pad, 1), round(box.height + 2 * pad, 1)]
    return {"vb": vb, "items": items, "labels": labels}


def main():
    pdf, out = sys.argv[1], sys.argv[2]
    crops = sys.argv[3] if len(sys.argv) > 3 else None   # thư mục xuất ảnh ô (để chép công thức)
    doc = pymupdf.open(pdf)
    cells = detect_cells(doc)
    assert len(cells) == 62, len(cells)
    figs = {}
    for i, c in enumerate(cells, 1):
        k = f"{i:02d}"
        figs[k] = extract(doc[c["page"]], c["fig"])
        figs[k]["name"] = c["name"]
        if crops:
            import os
            os.makedirs(crops, exist_ok=True)
            doc[c["page"]].get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=pymupdf.Rect(c["cell"])).save(f"{crops}/{k}.png")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("/* Sinh tự động bởi tools/extract_figs.py từ Empire.pdf — không sửa tay. */\n")
        fh.write("window.FIGS = " + json.dumps(figs, ensure_ascii=False, separators=(",", ":")) + ";\n")
    for k, v in figs.items():
        print(k, v["name"], "vb", v["vb"], "items", [i["k"] for i in v["items"]], "labels", [(l["t"], l["sub"], l["hl"]) for l in v["labels"]])


if __name__ == "__main__":
    main()
