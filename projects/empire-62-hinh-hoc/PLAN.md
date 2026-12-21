# 62 công thức hình học — v2 "62 công thức, chỉ cần nhớ 5" (2026-12-18)

v1 (mỗi hình một thẻ, nền đen thuần, nhiều màu) bị loại: nhìn khó chịu, không có câu chuyện.
Bản v1 lưu ở `_v1/` và `output/empire-62-hinh-hoc.v1.mp4`.

## Ý tưởng
62 công thức trong PDF của Kiệt gần như đều suy ra từ 5 "công thức mẹ". Video cho thấy phép suy ra
trực tiếp trên hình, bộ đếm chạy 01→62, nên vẫn chiếu đủ 62 hình nhưng có mạch và có kiến thức thật.

| Mẹ | Công thức | Số con (tính cả mẹ) |
|---|---|---|
| 1 | S = ½·ab·sinC (diện tích đa giác) | 10 — #1–10 |
| 2 | S = ½·αr² (hình tròn) | 7 — #11–16, 20 |
| 3 | S = ⅔·Dh (Archimedes, parabol) | 5 — #17–19, 21, 22 |
| 4 | V = h/6·(B₁+4M+B₂) (Simpson) | 24 — lăng trụ, chóp, chóp cụt, nón, trụ, cầu, chỏm, đới, nêm, giao 2 trụ… |
| 5 | V = ∫S(x)dx (tích phân) | 10 — trụ cắt xiên, xuyến, Viviani, giao 3 trụ, cardioid, astroid, giọt nước, cycloid… |
| — | Thuộc riêng | 6 — 12/20 mặt đều, bát diện cụt, 12 mặt thoi, tỉ số thể tích, r = 3V/Stp |

Phân loại đầy đủ nằm trong `stage.js` (`ST.F`, trường `f`). Trước khi dựng từng họ: thay số kiểm lại
từng công thức con (vd Simpson cho cầu: B₁=B₂=0, M=πR², h=2R → 4/3·πR³).

## Hình
Nền xanh đêm than chì (#1C2740 → #0A0E16) + lưới mờ + logo Empire vàng mờ 6%. Chữ trắng ngà,
MỘT màu nhấn vàng Empire chỉ tô phần vừa thay đổi. Nét hình xám xanh nhạt. Phudu / Montserrat / KaTeX.

## Kịch bản (khoảng 2 phút, lời đọc nháp)
1. **Hook (3 s)** — "Học thuộc lòng sáu mươi hai công thức hình học? Sai cách rồi!" · tường 62 công thức thật → con dấu SAI CÁCH.
2. **Bước ngoặt (4 s)** — "Thật ra gần hết chỉ là con của năm công thức mẹ. Nắm năm cái này là đủ." · 62 ô bay về 5 hàng, số đếm cộng dần.
3. **Mẹ 1 (≈22 s)** — ½ab·sinC: C = 90° → tam giác vuông; a = b, C = 60° → tam giác đều; ghép 2 tam giác → bình hành, thoi;
   hai đường chéo → tứ giác lồi ½d₁d₂sinφ; φ = 90° → chéo vuông góc; hình thang = 2 tam giác. Đếm 01→10.
4. **Mẹ 2 (≈15 s)** — quạt ½αr²: α = 2π → hình tròn; viên phân = quạt − tam giác; vành khuyên = tròn lớn − tròn nhỏ; elip = tròn kéo giãn.
5. **Mẹ 3 (≈12 s)** — "mảnh parabol luôn bằng ⅔ hình chữ nhật bao nó" → dây xiên |a|/6·Δx³, miền giữa hai parabol, cánh hoa.
6. **Nhắc lưu (3 s)** — "Xem tới đây nhớ lưu lại, ôn trước khi thi."
7. **Mẹ 4 (≈25 s)** — Simpson: "đáy dưới cộng bốn lần mặt cắt giữa cộng đáy trên, nhân h phần sáu" → thay số ra cầu, nón, chóp cụt…
   cả 25 khối lướt qua thành lưới.
8. **Mẹ 5 (≈12 s)** — "mặt cắt không đẹp thì cắt lát rồi cộng lại" → xuyến, cardioid, astroid, cycloid.
9. **Thuộc riêng (≈8 s)** — 6 công thức không suy ra được, "chụp màn hình lại".
10. **Tổng kết (4 s)** — cây 5 mẹ đủ 62/62.
11. **CTA (≈8 s)** — "Empire Team đang có khóa Luyện đề V-ACT dành cho 2K9 muốn bứt phá 1000+ V-ACT 2027.
    Nhắn tin về kênh để được tư vấn ngay hôm nay!" + ảnh chụp kênh TikTok @dgnl.empireteam.

## Bản thử ban đầu
`output/empire-62-hinh-hoc.mp4` (13,6 s): mục 1, 2 và đoạn đầu mục 3. Giọng Edge HoaiMy +18% là giọng TẠM.
QA: còn 2 báo lỗi giả ở hook (dấu căn KaTeX vẽ bằng SVG rất rộng, bị cắt trong ô; khung hình thật không đè).
Kịch bản đầy đủ: KICH-BAN.md

## Chuyển động cho 62 hình · 20/12/2026

Bản [05:13](../../output/empire-62-hinh-hoc-giong-1-nhanh.mp4) dùng [dự án nhịp nhanh](project.giong-1-nhanh.json). Các hoạt ảnh trong [motion](motion) chỉ chạy với mã dự án này. Giữ nguyên cấu trúc 71 cảnh và bảng màu theo yêu cầu. [Báo cáo và bản sao trước khi chỉnh](BAO-CAO-TIEN-DO-VOICE.md).

## Xuất bản dựng sau QA ngày 20/12/2026

[Video](../../output/empire-62-hinh-hoc-giong-1-nhanh.mp4) · [Bản trước](file:///D:/AI/VoiceStudio/outputs/empire-62-hinh-hoc-20261220/nhip-nhanh/chinh-qa/before/empire-62-hinh-hoc-giong-1-nhanh.mp4) · [Phụ đề](../../output/empire-62-hinh-hoc-giong-1-nhanh.srt) · [Báo cáo kiểm lại](BAO-CAO-TIEN-DO-VOICE.md)

Lớp đọc và bố cục dùng `motion/reading.js` cùng `motion/reading.css`. Dữ liệu lời thực tế nằm trong `project.giong-1-nhanh.json`. Bộ nhớ đệm giọng cục bộ dùng khóa `f56c123456a41927`. [Tệp nhập lại giọng đã lưu](file:///D:/AI/VoiceStudio/outputs/empire-62-hinh-hoc-20261220/nhip-nhanh/chinh-qa/import_voice.py) dùng bản thu đã chọn. [Kịch bản căn 11 cảnh](file:///D:/AI/VoiceStudio/outputs/empire-62-hinh-hoc-20261220/nhip-nhanh/chinh-qa/cues.json).

Từ thư mục gốc, xuất lại với bản phối hiện tại bằng các lệnh sau. Các lần xuất giữ giọng cũ trước đây dùng MP4 lưu trữ làm nguồn âm. Phiên bản này dùng bản phối đã sửa từ dự án.

```powershell
.\.venv\Scripts\python.exe -m vidgen compose projects/empire-62-hinh-hoc/project.giong-1-nhanh.json
.\.venv\Scripts\python.exe -m vidgen qa projects/empire-62-hinh-hoc/project.giong-1-nhanh.json --widths 320,360,736
.\.venv\Scripts\python.exe -m vidgen build projects/empire-62-hinh-hoc/project.giong-1-nhanh.json
.\.venv\Scripts\python.exe projects/empire-62-hinh-hoc/tools/lock_fast_mix.py --current-master
.\.venv\Scripts\python.exe projects/empire-62-hinh-hoc/tools/fast_captions.py "D:/AI/VoiceStudio/outputs/empire-62-hinh-hoc-20261220/nhip-nhanh/chinh-qa/before/62-cong-thuc-quoc-huy.srt" output/empire-62-hinh-hoc-giong-1-nhanh.srt
```
