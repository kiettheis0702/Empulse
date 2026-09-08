# Chuẩn chất lượng hình ảnh (rút từ 7 video sản phẩm của tramai.net, 2026-09-08)

Khung hình tham chiếu: `output/reference/sheet-*.jpg` (mỗi 2,5 giây) và `output/reference/frames/*.jpg` (full-res).
Video: `output/reference/*.mp4`. Xem chúng trước khi sửa template.

## 1. Giải phẫu một khung 9:16 (1080×1920)

| Vùng | Chiều cao | Nội dung |
|---|---|---|
| 0–5% | | trống, hoặc logo/brand rất nhỏ (2rem) ở giữa hoặc kicker trái |
| 6–9% | | **kicker**: 1.7–2rem, in hoa, tracking .22em, màu nhạt/accent, có thể kèm tag nhỏ bên phải (ví dụ "01/04", "SA PA · 1992") |
| 9–58% | | **cột nội dung neo trên**: tiêu đề → lede → ảnh/thẻ. Lề trái/phải 6.5% (7rem). Không căn giữa theo chiều dọc |
| 58–80% | | **trống có chủ ý** (thở). Không đặt gì trừ khi cảnh là ảnh/biểu đồ lớn |
| 82–92% | | **phụ đề** 1–2 dòng |
| 92–100% | | trống. Không footer, không ngày tháng, không handle. Tối đa 1 hairline tiến trình 3px, opacity .35 |

Tech tối (kiểu tool/AI): căn giữa toàn bộ, logo tròn nhỏ ở đỉnh, các thẻ viền 1px bo 12px, nền xanh đen, padding biên ≥ 8rem.

## 2. Chữ

- Tiêu đề 6.5–8.5rem, 2–3 dòng, **hai màu**: dòng đầu màu chữ chính, dòng/cụm nhấn màu accent (serif nghiêng cho editorial, sans đậm/gradient cho tech). Một kiểu chữ tiêu đề + một sans cho phần còn lại.
- Lede (câu dẫn) 2.9–3.3rem, màu nhạt (muted), tối đa 2 dòng, cách tiêu đề 2.4rem.
- Chữ trong thẻ 2.6–3.2rem; số liệu lớn 12–18rem. Tracking tiêu đề âm nhẹ (−.01em). Không viết hoa cả tiêu đề (trừ template tạp chí/thể thao).
- Tối đa 3 cỡ chữ trên một khung. Nhiều khoảng trắng hơn bạn nghĩ.

## 3. Phụ đề (runtime lo, template chỉ set biến)

Mặc định mới của `base.css`: chữ trần **không hộp**, trắng, 4rem, đậm, bóng đổ mềm, từ khoá tô accent (`--vg-sub-accent`), từ đang đọc tô accent, từ chưa đọc mờ .55, ở 7% đáy. Template sáng: `--vg-sub-color: #111` + `--vg-sub-shadow: none` + accent đậm (đỏ/coral/teal). Muốn hộp (chỉ khi nền quá rối): `--vg-sub-bg`.
Whiteboard: phụ đề ở ~50% khung (`--vg-sub-bottom: 46%`), màu mực, font viết tay.

## 4. Một cảnh = một "trang" hiện dần theo câu

Lời đọc mỗi cảnh 2–3 câu (20–45 từ, 8–18 giây). Trang giữ nguyên, các khối xuất hiện đúng lúc câu tương ứng bắt đầu:
`VG.blockTime(i, n)` trả về thời điểm của câu thứ i (trừ 0,15 s), fallback trải đều. Thứ tự chuẩn:
1. kicker + tiêu đề (0,15 s)
2. lede (câu 2) hoặc ngay sau tiêu đề nếu chỉ có 1 câu
3. ảnh / thẻ / danh sách (câu 2–3), các mục cách nhau .12–.18 s
4. chip/tag/ghi chú nhỏ cuối cùng
Không đổi bố cục giữa chừng; không chữ bay lung tung; không đếm số quá 1,4 s.

## 5. Chuyển động

- Vào: dịch lên 30px + mờ→rõ, .45 s, `cubic-bezier(.2,.7,.2,1)`. Tiêu đề: từng dòng (không từng chữ) lệch .12 s. Danh sách: từng mục .12–.18 s.
- Ảnh: Ken Burns rất chậm (scale 1→1.08 trong 12–16 s). Nền: tĩnh hoặc gradient trôi rất chậm; lưới ≤ 3% opacity; hạt/sao ≤ 30 điểm, mờ.
- Không dùng: chữ rung, nhấp nháy liên tục, xoay, sweep sáng lặp nhanh, bóng đổ màu neon dày.

## 6. Ảnh và media

- Khung ảnh bo 1.6–2rem, bóng mềm (0 2rem 5rem rgba(0,0,0,.18)), credit 1.8rem mờ ngay dưới hoặc trong góc.
- Tỉ lệ 4:3 hoặc 16:10, cao 22–30% khung (không 4:5 cao đẩy chữ). Gallery: 2 ảnh xếp chồng lệch 3–4°, hoặc 1 lớn + 2 nhỏ.
- Whiteboard/kể chuyện: ảnh minh hoạ phác chì (prompt "pencil sketch line art, cream paper, no text"), rộng 90%, hiện dần bằng wipe trái→phải hoặc mờ→rõ trong 1,2 s; tiêu đề cố định trên đầu.
- Không có media: nền gradient thanh, không hộp trống. Cinematic: media toàn khung + lớp phủ tối 45–60%.

## 7. Màu theo nhóm (tham chiếu Trạm AI)

| Nhóm | Nền | Chữ | Accent |
|---|---|---|---|
| Thời sự sáng / giáo dục / sức khoẻ | giấy #f5f1e8 hoặc mint→trắng | #101827 | đỏ son #c8102e / coral #e5533d / teal |
| Kiến trúc, nhà đất, xe sang | kem #f4efe6 | than #1c1917 | đồng #b08a4a, serif nghiêng |
| Giải trí | mận tối #2a1620→#120a0e | #f5ecdc | vàng #e9c46a, hồng |
| Công nghệ / AI | #060d13→#0a1622 | #fff | cyan #22d3ee, magenta #e879f9, đổi hue theo chương |
| Du lịch | mint #eef6f2→trắng | #17324a | coral #e5533d, teal #0f766e |
| Cinematic / thiền | tối ấm / xanh rêu | ngà | vàng đồng |
| Whiteboard | kem #f8f2e2 | mực #1e2a4a | đỏ mực #b91c1c, highlighter vàng |

Một accent chính, một phụ. Không dùng 4 màu neon cùng lúc.

## 8. Kiểm tra trước khi giao

1. Snap `hook`, `points`, một kind đặc thù ở t≈0.6, t≈3, t≈8 của `projects/showcase-story` (cảnh dài): các khối có hiện dần theo câu không?
2. Vùng 58–80% phần lớn thời gian trống? Phụ đề không đè nội dung?
3. Không còn footer/ngày/handle; hairline tiến trình mờ.
4. Cỡ chữ đọc được ở điện thoại: không chữ nào < 2.2rem trừ credit.
5. `PY -m vidgen build projects/showcase-story/... --preview` rồi `PY -m vidgen judge <preview.mp4> --ref output/reference/<video cùng nhóm>.mp4` (tối đa 1 lần/template vì hạn mức).
