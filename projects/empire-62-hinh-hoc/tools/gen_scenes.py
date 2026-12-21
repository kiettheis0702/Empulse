"""Sinh toàn bộ cảnh của video đầy đủ từ một chỗ: lời đọc + dữ liệu từng cảnh -> custom/<id>.html + project.json.

Chạy từ thư mục gốc repo:  python projects/empire-62-hinh-hoc/tools/gen_scenes.py
Cảnh hook/twist giữ file viết tay trong custom/ (không bị ghi đè).
"""
import json
from pathlib import Path

if __package__:
    from .selected_edits import refine_page
else:
    from selected_edits import refine_page

ROOT = Path(__file__).resolve().parents[1]
FORM = json.loads((ROOT / "data" / "formulas.json").read_text(encoding="utf-8"))

HEAD = """<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<!--VIDGEN_HEAD-->
<link rel="stylesheet" href="{{PROJECT}}/vendor/katex/katex.min.css">
<link rel="stylesheet" href="{{PROJECT}}/stage.css">
<script src="{{PROJECT}}/vendor/katex/katex.min.js"></script>
<script src="{{PROJECT}}/stage.js"></script>
<script src="{{PROJECT}}/media/figs.js"></script>
<script src="{{PROJECT}}/media/formulas.js"></script>
<script src="{{PROJECT}}/plate.js"></script>
</head>
<body>
<div id="root"></div>
<script>
  VG.subtitles = false;
  const R = document.getElementById('root'), PJ = '{{PROJECT}}';
  const D = %s;
  ST.%s(R, PJ, D);
  window.__setup = async () => { if (document.fonts) await document.fonts.ready; ST.%s(R); };
</script>
</body>
</html>
"""
FIT = {"plate": "fitPlate", "mom": "fitMom", "card": "fitCard", "grid4": "fitGrid", "sum": "fitCard", "cta": "fitCta"}

# --- 56 công thức con + 2 đặc biệt: (số trong video, số ô PDF, tên hiển thị|None, dòng "suy ra từ", tô vàng [nhóm, dòng], lời đọc)
P = []
def plate(no, pdf, name, frm, hl, nar):
    P.append(dict(no=no, pdf=f"{pdf:02d}", name=name, frm=frm, hl=hl, nar=nar))

# Mẹ 1 — S = ½ab·sinC
plate(1, 1, None, "★ Công thức mẹ số 1", [0, 1], "Tam giác bất kỳ: thêm nửa đáy nhân cao, công thức theo bán kính nội tiếp, ngoại tiếp, và Hê-rông.")
plate(2, 2, None, "Từ mẹ 1: $\\widehat{A}=90^\\circ \\Rightarrow \\sin A=1$", [0, 0], "Góc vuông thì sin bằng một: nửa tích hai cạnh góc vuông, kèm ba hệ thức lượng.")
plate(3, 3, None, "Từ mẹ 1: $a=b$, góc $60^\\circ$: $\\tfrac12 a^2\\sin 60^\\circ$", [1, 0], "Tam giác đều, góc sáu mươi độ: a bình căn ba trên bốn.")
plate(4, 6, None, "Từ mẹ 1: hai tam giác bằng nhau ghép lại", [0, 0], "Hình bình hành là hai tam giác ghép lại: đáy nhân chiều cao.")
plate(5, 5, None, "Từ 04: hình bình hành có góc $90^\\circ$", [0, 0], "Thêm góc vuông thành hình chữ nhật: dài nhân rộng, đường chéo theo Pi-ta-go.")
plate(6, 4, None, "Từ 05: hình chữ nhật có $a=b$", [0, 0], "Hai cạnh bằng nhau: a bình phương, đường chéo a căn hai.")
plate(7, 7, None, "Từ mẹ 1: hai tam giác cạnh $a$, góc $A$", [0, 0], "Hình thoi: nửa tích hai đường chéo, hoặc a bình nhân sin A.")
plate(8, 8, None, "Từ mẹ 1: hai tam giác chung chiều cao $h$", [0, 0], "Hình thang chia thành hai tam giác chung chiều cao: tổng hai đáy nhân cao chia hai.")
plate(9, 10, None, "Từ mẹ 1: bốn tam giác quanh giao điểm hai đường chéo", [0, 0], "Mọi tứ giác lồi: nửa tích hai đường chéo, nhân sin góc xen giữa.")
plate(10, 9, "Tứ giác chéo vuông góc", "Từ 09: $\\varphi=90^\\circ \\Rightarrow \\sin\\varphi=1$", [0, 0], "Hai đường chéo vuông góc thì sin bằng một: chỉ còn nửa tích hai đường chéo.")
# Mẹ 2 — S = ½αr²
plate(11, 14, None, "★ Công thức mẹ số 2", [0, 0], "Hình quạt: góc đo bằng độ thì nhân n trên ba trăm sáu mươi. Độ dài cung bằng an-pha nhân r.")
plate(12, 11, None, "Từ mẹ 2: $\\alpha=2\\pi \\Rightarrow S=\\tfrac12\\cdot 2\\pi\\cdot r^2$", [0, 0], "Cho góc bằng hai pi, quạt thành cả hình tròn: pi r bình, chu vi hai pi r.")
plate(13, 13, None, "Từ 12: tròn lớn trừ tròn nhỏ", [0, 0], "Vành khuyên là tròn lớn trừ tròn nhỏ. Mẹo: biết dây tiếp xúc A B thì bằng pi A B bình trên bốn.")
plate(14, 15, "Hình viên phân", "Từ mẹ 1 và 2: quạt trừ tam giác $OAB$", [1, 0], "Viên phân bằng hình quạt trừ tam giác: r bình trên hai, nhân an-pha trừ sin an-pha.")
plate(15, 16, "Cánh hoa cung tròn", "Từ 14: mỗi cánh là hai viên phân góc $90^\\circ$", [0, 0], "Mỗi cánh hoa là hai viên phân góc vuông ghép lại.")
plate(16, 20, "Tam giác đều bo góc cung tròn", "Từ mẹ 1 và 2: tứ giác trừ hình quạt", [0, 0], "Bo góc tam giác đều bằng cung tròn: phần cắt bằng tứ giác trừ một hình quạt.")
plate(17, 12, None, "Từ 12: hình tròn kéo giãn theo hai trục", [0, 0], "Kéo giãn hình tròn theo hai trục được elip: pi a b.")
# Mẹ 3 — S = ⅔Dh (Archimedes)
plate(18, 17, None, "★ Công thức mẹ số 3", [0, 0], "Hai phần ba nhân dây D, nhân chiều cao h.")
plate(19, 21, "Parabol có dây xiên", "Từ mẹ 3: dây xiên vẫn đúng hai phần ba", [0, 0], "Công thức hai phần ba vẫn đúng khi dây cung nằm nghiêng. Tính nhanh: trị tuyệt đối a trên sáu, nhân hiệu hai nghiệm mũ ba.")
plate(20, 22, None, "Từ 19: hiệu hai parabol vẫn là parabol", [0, 0], "Hiệu hai parabol vẫn là parabol: thay a bằng a một trừ a hai.")
plate(21, 18, "Cánh hoa parabol", "Từ mẹ 3: mảnh parabol trong hình vuông", [0, 0], "Cánh hoa parabol trong hình vuông cạnh a: a bình trên mười hai.")
plate(22, 19, "Tam giác đều bo góc parabol", "Từ mẹ 3: phần cắt $=\\tfrac13$ tam giác nhỏ ở góc", [0, 0], "Bo góc bằng parabol: phần cắt đúng bằng một phần ba tam giác nhỏ ở góc.")
# Mẹ 4 — Simpson
plate(23, 35, "Đa diện hai đáy song song", "★ Công thức mẹ số 4", [0, 0], "Công thức này đúng cho khối đa diện lồi có tất cả các đỉnh nằm trên hai mặt phẳng đáy song song.")
plate(24, 23, None, "Từ mẹ 4: $B_1=M=B_2=B$", [0, 0], "Ba mặt cắt bằng nhau thì ra B nhân h.")
plate(25, 24, None, "Từ 24: lăng trụ đáy chữ nhật", [0, 0], "Hộp chữ nhật: ba kích thước nhân nhau, đường chéo căn tổng ba bình phương.")
plate(26, 25, None, "Từ 25: $a=b=c$", [0, 0], "Lập phương: a mũ ba, đường chéo a căn ba, toàn phần sáu a bình.")
plate(27, 30, None, "Từ mẹ 4: $B_2=0,\\ M=\\tfrac B4 \\Rightarrow \\tfrac h6(B+B)$", [0, 0], "Khối chóp: đáy trên bằng không, mặt cắt giữa bằng một phần tư đáy, ra một phần ba B h.")
plate(28, 26, None, "Từ 27: chóp tam giác đều cạnh $a$", [0, 0], "Tứ diện đều là chóp đặc biệt: a mũ ba căn hai trên mười hai.")
plate(29, 27, None, "Từ 27: hai khối chóp tứ giác ghép đáy", [0, 0], "Bát diện đều là hai khối chóp ghép lại: a mũ ba căn hai trên ba.")
plate(30, 32, None, "Từ mẹ 4: thay mặt cắt giữa $M$", [0, 0], "Chóp cụt: thay mặt cắt giữa vào, ra h phần ba, nhân tổng hai đáy cộng căn tích hai đáy.")
plate(31, 36, None, "Từ mẹ 4: sống mái có diện tích $B_2=0$", [0, 0], "Khối mái nhà: b h trên sáu, nhân hai a cộng c.")
plate(32, 42, None, "Từ 24: lăng trụ có đáy tròn", [3, 0], "Khối trụ là lăng trụ đáy tròn: pi r bình h, kèm diện tích xung quanh và toàn phần.")
plate(33, 41, None, "Từ 27: khối chóp có đáy tròn", [3, 0], "Khối nón là chóp đáy tròn: một phần ba pi r bình h.")
plate(34, 44, None, "Từ 30: chóp cụt có đáy tròn", [2, 0], "Nón cụt là chóp cụt đáy tròn: pi h phần ba, nhân tổng ba số: R lớn bình phương, R lớn nhân r nhỏ, và r nhỏ bình phương.")
plate(35, 57, None, "Từ 27: khối chóp có đáy elip $\\pi ab$", [1, 0], "Đáy là elip thì thay pi r bình bằng pi a b.")
plate(36, 37, None, "Từ mẹ 4: $B_1=B_2=0,\\ M=\\pi R^2,\\ h=2R$", [1, 0], "Khối cầu: hai đáy bằng không, mặt cắt giữa pi R bình, h bằng hai R. Ra bốn phần ba pi R mũ ba.")
plate(37, 38, None, "Từ mẹ 4: một đáy co về một điểm", [1, 0], "Chỏm cầu: mặt cong hai pi R h, thể tích pi h bình nhân R trừ h phần ba.")
plate(38, 39, None, "Từ mẹ 4: hai đáy là hai hình tròn", [1, 0], "Đới cầu: pi h phần sáu, nhân ba r một bình cộng ba r hai bình cộng h bình.")
plate(39, 40, "Cầu khoan lỗ xuyên tâm", "Từ mẹ 4: mặt cắt là vành khuyên", [1, 0], "Cầu khoan lỗ xuyên tâm: bất ngờ, thể tích chỉ phụ thuộc chiều cao, pi h mũ ba trên sáu.")
plate(40, 55, None, "Từ 36: khối cầu kéo giãn theo ba trục", [0, 0], "Cầu kéo giãn theo ba trục được elipsoid: bốn phần ba pi a b c.")
plate(41, 52, None, "Từ mẹ 4: mặt cắt tăng đều theo chiều cao", [0, 0], "Paraboloid: đúng một nửa khối trụ bao quanh nó.")
plate(42, 58, "Hyperboloid một tầng", "Từ mẹ 4: mặt cắt tròn, bậc hai theo $y$", [1, 0], "Hyperboloid một tầng: mặt cắt vẫn là hình tròn, công thức mẹ vẫn đúng.")
plate(43, 47, None, "Từ mẹ 4: mặt cắt là tam giác", [1, 0], "Khối nêm trụ: hai phần ba r bình h.")
plate(44, 48, "Phần bù khối nêm trụ", "Từ 43: nửa khối trụ trừ khối nêm", [0, 1], "Phần bù: nửa khối trụ trừ đi khối nêm.")
plate(45, 49, None, "Từ mẹ 4: mặt cắt là hình vuông", [0, 0], "Giao hai khối trụ: mặt cắt là hình vuông, ra mười sáu phần ba r mũ ba.")
plate(46, 50, None, "Từ 45: cộng hai trụ, trừ phần giao", [0, 0], "Hợp hai khối trụ: cộng hai trụ rồi trừ phần giao.")
# Mẹ 5 — tích phân
plate(47, 56, "Thiết diện hình vuông", "★ Công thức mẹ số 5", [1, 0], "Thiết diện là hình vuông cạnh s: thể tích là tích phân s bình.")
plate(48, 43, None, "Từ mẹ 5: lấy chiều cao trung bình", [1, 0], "Trụ cắt xiên: lấy chiều cao trung bình, pi R bình nhân h một cộng h hai chia hai.")
plate(49, 51, "Quay parabol quanh Ox", "Từ mẹ 5: lát cắt là hình tròn bán kính $|y|$", [0, 0], "Quay mảnh parabol quanh O x: pi a bình trên ba mươi, nhân hiệu hai nghiệm mũ năm.")
plate(50, 45, None, "Từ mẹ 5: cộng các lát vành khuyên", [0, 0], "Khối xuyến: hai pi bình, nhân L, nhân rô bình.")
plate(51, 53, "Giao cầu và trụ (Viviani)", "Từ mẹ 5: tích phân trên miền tròn", [0, 0], "Giao cầu và trụ, bài toán Vi-vi-a-ni: hai phần ba R mũ ba, nhân pi trừ bốn phần ba.")
plate(52, 54, None, "Từ mẹ 5: mặt cắt là hình vuông bo tròn", [0, 0], "Giao ba khối trụ: tám nhân hai trừ căn hai, nhân r mũ ba.")
plate(53, 59, "Đường hình tim", "Từ mẹ 5: lát cắt hình tròn khi quay quanh $Ox$", [1, 0], "Đường hình tim quay quanh trục: tám phần ba pi a mũ ba.")
plate(54, 60, "Đường sao bốn cánh", "Từ mẹ 5: lát cắt hình tròn khi quay quanh $Ox$", [1, 0], "Đường sao bốn cánh: ba mươi hai phần một trăm lẻ năm, nhân pi a mũ ba.")
plate(55, 61, "Đường giọt nước", "Từ mẹ 5: lát cắt hình tròn khi quay quanh $Ox$", [1, 0], "Đường giọt nước: pi a bình h trên hai mươi.")
plate(56, 62, None, "Từ mẹ 5: lát cắt hình tròn khi quay quanh $Ox$", [1, 0], "Một vòm xi-clô-ít quay quanh O x: năm pi bình a mũ ba.")
# 6 đặc biệt (2 trang + khung 2×2)
plate(57, 31, None, "Thuộc riêng: tích ba tỉ số cạnh", [0, 0], "Tỉ số thể tích bằng tích ba tỉ số cạnh.")
plate(58, 46, None, "Thuộc riêng: $r = 3V : S_{tp}$", [0, 0], "Bán kính mặt cầu nội tiếp bằng ba V chia diện tích toàn phần.")
PL = {p["no"]: p for p in P}
FAM_OF = lambda no: 0 if no <= 10 else 1 if no <= 17 else 2 if no <= 22 else 3 if no <= 46 else 4 if no <= 56 else 5
MOM_NO = lambda no: [1, 2, 3, 4, 5, 0][FAM_OF(no)]

MOMS = [
    dict(mom=1, tex="S=\\dfrac12\\,ab\\sin C", label="Diện tích tam giác · mọi đa giác", fig="01", rng=(1, 10), count=0, kidsAt="Mười công thức",
         nar="Mẹ số một: diện tích tam giác bằng một phần hai a b sin C. Mười công thức sinh ra từ đây."),
    dict(mom=2, tex="S=\\dfrac12\\,\\alpha r^2", label="Hình quạt · hình tròn", fig="14", rng=(11, 17), count=10, kidsAt="Bảy công thức",
         nar="Mẹ số hai: hình quạt, diện tích bằng một phần hai an-pha nhân r bình. Bảy công thức."),
    dict(mom=3, tex="S=\\dfrac23\\,Dh", label="Mảnh parabol · Archimedes", fig="17", rng=(18, 22), count=17, kidsAt="Năm công thức",
         nar="Mẹ số ba, của Ác-si-mét: mảnh parabol luôn bằng hai phần ba hình chữ nhật bao quanh nó. Năm công thức."),
    dict(mom=4, tex="V=\\dfrac h6\\,(B_1+4M+B_2)", label="Simpson · khối có hai đáy song song", fig="35", rng=(23, 46), count=22, kidsAt="Hai mươi bốn",
         nar="Mẹ số bốn, công thức Xim-xơn: đáy dưới, cộng bốn lần mặt cắt giữa, cộng đáy trên, rồi nhân h phần sáu. Hai mươi bốn khối tính từ một công thức này."),
    dict(mom=5, tex="V=\\displaystyle\\int_a^b S(x)\\,dx", label="Cắt lát · tích phân diện tích mặt cắt", fig="56", rng=(47, 56), count=46, kidsAt="Mười khối",
         nar="Mẹ số năm: mặt cắt không đẹp thì cắt thành lát mỏng rồi cộng lại, thể tích bằng tích phân diện tích mặt cắt. Mười khối tiếp theo đều dùng cách này."),
]

def disp_name(p):
    return p["name"] or FORM[p["pdf"]]["name"]

def plate_min(pdf):
    f = FORM[pdf]
    n = sum(len(g["rows"]) for g in f["groups"])
    m = len(f.get("notes", [])) + len(f.get("pre", []))
    return round(min(8.0, max(4.4, 2.8 + 0.55 * n + 0.45 * m)), 2)

scenes = []
def add(sid, kind, fn, data, nar, sfx=None, min_dur=None, kind_name="formula"):
    sc = {"id": sid, "kind": kind_name, "narration": nar}
    if sfx:
        sc["sfx_cues"] = sfx
    if min_dur:
        sc["min_duration"] = min_dur
    scenes.append(sc)
    if fn:
        (ROOT / "custom" / f"{sid}.html").write_text(refine_page(sid, HEAD % (json.dumps(data, ensure_ascii=False), fn, FIT[fn])), encoding="utf-8")

# Mở đầu (hook, twist viết tay)
add("hook", "hook", None, None, "Sáu mươi hai công thức hình học cho vi ây xi ti và thi tốt nghiệp. Học thuộc lòng từng cái? Sai cách rồi!",
    [{"type": "impact", "at": "Sai cách", "volume": 0.42}], kind_name="hook")
add("twist", "points", None, None, "Thật ra gần hết chỉ là con của năm công thức mẹ. Nắm năm mẹ, các con tự suy ra.",
    [{"type": "riser", "t": 0.05, "volume": 0.35}, {"type": "ding", "at": "Nắm năm"}], kind_name="points")
add("luu", "card", "card", dict(icon="save", count=0, fam=-1, fillAt="lưu lại", phases=[
        dict(lines=["XEM HẾT VIDEO", "<em>KHÔNG MẤT ĐIỂM</em>", "PHẦN HÌNH"], small="Tương truyền là vậy"),
        dict(at="Xem một lần", lines=["XEM 1 LẦN", "KHÔNG NHỚ HẾT", "<em>LƯU LẠI NGAY</em>"], small="<b>62</b> công thức · <b>5</b> công thức mẹ · ôn trước ngày thi")]),
    "Tương truyền hai ca chín nào xem hết video này, phần hình học không mất điểm nào. Xem một lần không nhớ hết đâu, lưu lại để ôn trước ngày thi nhé.",
    [{"type": "pop", "t": 0.05, "volume": 0.4}, {"type": "ding", "at": "lưu lại", "volume": 0.5}], kind_name="points")

def mom_scene(M):
    a, b = M["rng"]
    kids = [dict(no=i, name=disp_name(PL[i])) for i in range(a, b + 1)]
    add(f"m{M['mom']}", "mom", "mom", dict(mom=M["mom"], tex=M["tex"], label=M["label"], fig=M["fig"], count=M["count"], kids=kids, kidsAt=M["kidsAt"]),
        M["nar"], [{"type": "riser", "t": 0.02, "volume": 0.3}, {"type": "ding", "at": M["kidsAt"], "volume": 0.45}], kind_name="formula")

def plate_scene(no):
    p = PL[no]
    add(f"p{no:02d}", "plate", "plate", dict(no=no, pdf=p["pdf"], name=disp_name(p), mom=MOM_NO(no), fam=FAM_OF(no), **{"from": p["frm"]}, hl=p["hl"]),
        p["nar"], [{"type": "whoosh", "t": 0.0, "volume": 0.22}], min_dur=plate_min(p["pdf"]))

for M in MOMS:
    mom_scene(M)
    a, b = M["rng"]
    for no in range(a, b + 1):
        plate_scene(no)
    if M["mom"] == 3:
        add("l1", "card", "card", dict(icon="save", count=22, fam=2, fillAt="Lưu lại", sub="XONG HÌNH PHẲNG", phases=[
                dict(lines=["XONG", "<em>HÌNH PHẲNG</em>", "22 / 62"], small=""),
                dict(at="Lưu lại", lines=["<em>LƯU LẠI</em> NGAY", "PHẦN KHỐI", "MỚI ĂN ĐIỂM"], small="Còn <b>40</b> công thức thể tích phía sau")]),
            "Xong hình phẳng, hai mươi hai trên sáu mươi hai. Lưu lại ngay, phần khối phía sau mới là phần ăn điểm.",
            [{"type": "ding", "t": 0.05, "volume": 0.45}, {"type": "pop", "at": "Lưu lại", "volume": 0.4}], kind_name="points")

add("dacbiet", "card", "card", dict(icon="star", count=56, fam=5, fillAt="Chụp", sub="6 CÔNG THỨC ĐẶC BIỆT", phases=[
        dict(lines=["<em>6</em> CÔNG THỨC", "ĐẶC BIỆT"], small="Không suy ra nhanh được — <b>chụp màn hình</b> để thuộc")]),
    "Cuối cùng là sáu công thức đặc biệt không suy ra nhanh được. Chụp màn hình lại để thuộc.",
    [{"type": "riser", "t": 0.02, "volume": 0.3}], kind_name="points")
plate_scene(57)
plate_scene(58)
add("p59", "grid4", "grid4", dict(count=62, kicker="59 – 62 · Chỉ cần tra khi gặp", step=0.55, items=[
        dict(no=59, pdf="28", name="Mười hai mặt đều"), dict(no=60, pdf="29", name="Hai mươi mặt đều"),
        dict(no=61, pdf="33", name="Bát diện cụt"), dict(no=62, pdf="34", name="Mười hai mặt thoi")]),
    "Bốn khối đặc biệt: mười hai mặt đều, hai mươi mặt đều, bát diện cụt, và mười hai mặt hình thoi. Chỉ cần tra khi gặp.",
    [{"type": "whoosh", "t": 0.0, "volume": 0.22}], min_dur=7.5)
add("tong", "sum", "sum", dict(title="<em>5</em> MẸ · <em>62</em> CÔNG THỨC", hotAt=0.6),
    "Năm công thức mẹ, năm mươi sáu công thức con, cộng sáu công thức đặc biệt. Hình học giờ gọn trong một video.",
    [{"type": "riser", "t": 0.02, "volume": 0.3}, {"type": "ding", "at": "gọn", "volume": 0.5}], kind_name="points")
add("cta", "cta", "cta", dict(name="Luyện thi ĐGNL - Empire Team", handle="dgnl.empireteam", followers="102.4K", likes="1.1M",
        bio=["Ôn thi Đánh Giá Năng Lực ĐHQG TP. HCM 900+", "Thi thử miễn phí ĐGNL + THPT tại web"], msgAt="Nhắn tin",
        lines=["Empire Team đang có khóa", "LUYỆN ĐỀ <em>V-ACT</em>", "dành cho 2K9 muốn bứt phá <b>1000+</b> V-ACT 2027.",
               "Nhắn tin về kênh để được tư vấn ngay hôm nay!!!"]),
    "Empire Team đang có khóa Luyện đề vi ây xi ti dành cho hai ca chín, muốn bứt phá một nghìn cộng vi ây xi ti hai không hai bảy. Nhắn tin về kênh để được tư vấn ngay hôm nay!",
    [{"type": "impact", "t": 0.02, "volume": 0.45}, {"type": "ding", "at": "Nhắn tin", "volume": 0.55}], min_dur=None, kind_name="outro")
scenes[-1]["min_duration"] = 0   # placeholder removed below
scenes[-1].pop("min_duration")

pj_path = ROOT / "project.json"
pj = json.loads(pj_path.read_text(encoding="utf-8"))
pj["scenes"] = scenes
pj["tail"] = 0.6
pj["lead_in"] = 0.25
pj["voice"]["continuous"] = False
pj_path.write_text(json.dumps(pj, ensure_ascii=False, indent=2), encoding="utf-8")
words = sum(len(s["narration"].split()) for s in scenes)
print(len(scenes), "cảnh;", words, "từ; tổng giữ tối thiểu", round(sum(s.get("min_duration", 0) for s in scenes), 1), "s")
