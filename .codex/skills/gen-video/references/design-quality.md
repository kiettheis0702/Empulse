# Chuẩn chất lượng hình ảnh (rút từ 17 video sản phẩm của tramai.net, cập nhật 2026-09-08)

Khung hình tham chiếu: `output/reference/sheet-*.jpg` (mỗi 2,5 giây) và `output/reference/frames/*.jpg` (full-res).
Video: `output/reference/*.mp4`. Xem chúng trước khi sửa template. Chấm điểm tự động: `vidgen bench --templates a/b,c/d`
(Gemini so hình với video chuẩn cùng nhóm, ghi `output/bench/<template>.md`, mục tiêu ≥ 8/10).

| Video chuẩn | Nhóm | Kiểu |
|---|---|---|
| jmtRTzCkomQ | news, realestate, auto, beauty | tạp chí sáng, ảnh 4:3, serif nghiêng |
| XSErAHIO3dU, 7l0iC7BApXk | tech, sports, geo | tool/AI tối, thẻ 1px, sơ đồ luồng |
| kQtG7dhvjRQ, -TA4z0LyNsw | finance, compare | dữ liệu tối, thẻ so sánh, biểu đồ |
| WCyljiQUKgs | tech (dữ liệu) | tag chip, số liệu lớn, ảnh biểu đồ, nút CTA |
| AHHqgsILDio | entertainment, cinematic, podcast, mindful | mận tối, vàng |
| yfTvxZbuzHg | travel, health, education | mint sáng |
| CptuxfOQE78 | whiteboard | phác chì, chữ viết tay |
| jrm2kktPfdk, _IMMFub8pmQ | story | trình bày ý tưởng, đổi tông nền theo chương |
| s-lb7yYL6_Y, xsHKtta0Sb8, UsRwUnFxbW0 | compare (sân khấu VS) | hai thẻ + nhân vật mascot |
| 2SkqffvKqdw | education (bài học) | số bài lớn, keycap, thẻ terminal |
| jCVp5dgYfwA, fkM_XrIOojA | story/pixel | lưới pixel, hộp neon viền mảnh, đồng hồ đo |

## 1. Giải phẫu một khung 9:16 (1080×1920)

| Vùng | Chiều cao | Nội dung |
|---|---|---|
| 0–5% | | trống, hoặc logo/brand rất nhỏ (2rem) ở giữa hoặc kicker trái |
| 6–9% | | **kicker**: 1.7–2rem, in hoa, tracking .22em, màu nhạt/accent, có thể kèm tag nhỏ bên phải (ví dụ "01/04", "SA PA · 1992") |
| 9–58% | | **cột nội dung neo trên**: tiêu đề → lede → ảnh/thẻ. Lề trái/phải 6.5% (7rem). Không căn giữa theo chiều dọc |
| 58–78% | | **trống có chủ ý** (thở). Không đặt gì trừ khi cảnh là ảnh/biểu đồ lớn |
| 80–88% | | **phụ đề** 1–2 dòng, tâm ở ~84% (`--vg-sub-bottom: 12%`, vùng an toàn của TikTok/Reels) |
| 88–100% | | trống. Không footer, không ngày tháng, không handle. Tối đa 1 hairline tiến trình 3px, opacity .35 |

Tech tối (kiểu tool/AI): căn giữa toàn bộ, logo tròn nhỏ ở đỉnh, các thẻ viền 1px bo 12px, nền xanh đen, padding biên ≥ 8rem.

## 2. Chữ

- Tiêu đề 6.5–8.5rem, 2–3 dòng, **hai màu**: dòng đầu màu chữ chính, dòng/cụm nhấn màu accent (serif nghiêng cho editorial, sans đậm/gradient cho tech). Một kiểu chữ tiêu đề + một sans cho phần còn lại.
- Lede (câu dẫn) 2.9–3.3rem, màu nhạt (muted), tối đa 2 dòng, cách tiêu đề 2.4rem.
- Chữ trong thẻ 2.6–3.2rem; số liệu lớn 12–18rem. Tracking tiêu đề âm nhẹ (−.01em). Không viết hoa cả tiêu đề (trừ template tạp chí/thể thao).
- Tối đa 3 cỡ chữ trên một khung. Nhiều khoảng trắng hơn bạn nghĩ. Rút 20–30 % lượng chữ so với bản nháp đầu.

## 3. Phụ đề (runtime lo, template chỉ set biến)

Mặc định của `base.css`: chữ trần **không hộp**, trắng, 4rem, đậm, bóng đổ mềm, từ đang đọc tô accent (karaoke, đúng kiểu Trạm AI),
từ khoá `emphasis` giữ accent + đậm sau khi đọc, từ chưa đọc mờ .55, đáy 12 %. Template sáng: `--vg-sub-color: #111` + `--vg-sub-shadow: none` + accent đậm (đỏ/coral/teal).
Muốn hộp (chỉ khi nền quá rối): `--vg-sub-bg`. Nền video: `--vg-sub-stroke: 3px`.
Whiteboard: phụ đề ở ~50 % khung (`--vg-sub-bottom: 46%`), màu mực, font viết tay. Sân khấu so sánh (có mascot): `--vg-sub-bottom: 27%`.
`emphasis` chỉ 1–2 cụm đắt nhất mỗi câu ("24 ha", "25 tầng"); tô quá nhiều từ nối là lỗi giám khảo bắt ngay.

## 4. Một cảnh = một "trang" hiện dần theo câu

Lời đọc mỗi cảnh 2–3 câu (20–45 từ, 8–18 giây). Trang giữ nguyên, các khối xuất hiện đúng lúc câu tương ứng bắt đầu:
`VG.blockTime(i, n)` trả về thời điểm của câu thứ i (trừ 0,15 s), fallback trải đều. Thứ tự chuẩn:
1. kicker + tiêu đề (0,15 s)
2. lede (câu 2) hoặc ngay sau tiêu đề nếu chỉ có 1 câu
3. ảnh / thẻ / danh sách (câu 2–3), các mục cách nhau .12–.18 s
4. chip/tag/ghi chú nhỏ cuối cùng
Không đổi bố cục giữa chừng; không chữ bay lung tung; không đếm số quá 1,4 s.

## 5. Chuyển động

- Vào: dịch lên 2.4rem + mờ→rõ, **.6 s, `cubic-bezier(.22,1,.36,1)`** (ra chậm, không giật). Tiêu đề: từng dòng (không từng chữ) lệch .12 s. Danh sách: từng mục .12–.18 s.
- Ảnh: Ken Burns rất chậm (scale 1→1.08 trong 12–16 s). Nền: tĩnh hoặc gradient trôi rất chậm; lưới ≤ 3% opacity; hạt/sao ≤ 30 điểm, mờ.
- Đổi tông nền theo chương: video dài của Trạm AI đổi màu nền mỗi 2–3 cảnh (đen → xanh rêu → tím, hoặc xoay hue accent). Template nên đọc `scene_index` hoặc `data.tone` để xoay accent/nền, chuyển bằng gradient tĩnh (không animation nền).
- Không dùng: pop-in (scale 0→1 bật), chữ rung, nhấp nháy liên tục, xoay, sweep sáng lặp nhanh, bóng đổ màu neon dày.

## 6. Ảnh và media

- Khung ảnh bo 1.6–2rem, bóng mềm (0 2rem 5rem rgba(0,0,0,.18)), credit 1.8rem mờ ngay dưới hoặc trong góc.
- Tỉ lệ 4:3 hoặc 16:10, rộng 100 % cột (86 % khung), cao 22–30 % khung. Hai ảnh cạnh nhau: mỗi ảnh ≥ 42 % bề rộng khung, khe 1.2rem. Gallery: 2 ảnh xếp chồng lệch 3–4°, hoặc 1 lớn + 2 nhỏ.
- Whiteboard/kể chuyện: ảnh minh hoạ phác chì (prompt "pencil sketch line art, cream paper, no text"), rộng 90%, hiện dần bằng wipe trái→phải hoặc mờ→rõ trong 1,2 s; tiêu đề cố định trên đầu.
- Không có media: nền gradient thanh, không hộp trống. Cinematic: media toàn khung + lớp phủ tối 45–60%.
- Ảnh biểu đồ/website chụp (kiểu WCyljiQUKgs): đặt trong thẻ trắng bo 1.2rem, nguồn nhỏ dưới thẻ.

## 7. Màu theo nhóm (tham chiếu Trạm AI)

| Nhóm | Nền | Chữ | Accent |
|---|---|---|---|
| Thời sự sáng / giáo dục / sức khoẻ | giấy #f5f1e8 hoặc mint→trắng | #101827 | đỏ son #c8102e / coral #e5533d / teal |
| Kiến trúc, nhà đất, xe sang | kem #f4efe6 | than #1c1917 | đồng #b08a4a, serif nghiêng |
| Giải trí | mận tối #2a1620→#120a0e | #f5ecdc | vàng #e9c46a, hồng |
| Công nghệ / AI | #060d13→#0a1622 | #fff | cyan #22d3ee, magenta #e879f9, đổi hue theo chương |
| Dữ liệu (tech) | #0b1220 + bokeh xanh mờ | #fff | xanh dương #3b82f6, tag chip viền |
| Du lịch | mint #eef6f2→trắng | #17324a | coral #e5533d, teal #0f766e |
| Cinematic / thiền | tối ấm / xanh rêu | ngà | vàng đồng |
| Whiteboard | kem #f8f2e2 | mực #1e2a4a | đỏ mực #b91c1c, highlighter vàng |
| So sánh sáng | kem #f7f5f0 | navy #0f172a | xanh #2563eb / đỏ #e11d48, keyword vàng cam |
| So sánh tối | #0d1117 | #fff | xanh #38bdf8 / cam #f97316 |
| Bài học (education tối) | xanh đen ấm #0b1613 + glow cam mờ | #fff | cam #f59e0b, đỏ hồng cho cảnh báo |
| Pixel | navy #0f172a lưới 4 % | #fff | vàng #fde047, cyan, hồng, xanh lá (mỗi khối 1 màu) |

Một accent chính, một phụ. Không dùng 4 màu neon cùng lúc trong một khối.

## 8. Sân khấu so sánh (VS + mascot)

Xem `sheet-s-lb7yYL6_Y.jpg` (iPhone vs Android), `sheet-xsHKtta0Sb8.jpg` (ChatGPT vs Gemini), `sheet-UsRwUnFxbW0.jpg` (AI Mỹ vs Trung Quốc).

- **Hai thẻ cố định suốt video** (5–35 % khung), mỗi thẻ viền 3px màu của bên đó, bo 1.6rem, nền trong mờ; huy hiệu tròn **VS** nhỏ (5rem) đè giữa hai thẻ.
- Trong thẻ: eyebrow nhỏ in hoa (tên hạng mục: "TRẢI NGHIỆM", "HỆ SINH THÁI"), tên bên (3.2rem đậm, màu bên), rồi **một khối minh hoạ đổi theo cảnh**: lưới icon, checklist có tick, sơ đồ luồng (ô → mũi tên → ô), khối code tối, vòng tiến trình, nút bấm lớn "Một lựa chọn". Không có tiêu đề to ngoài thẻ: **phụ đề chính là chữ lớn nhất trên khung**.
- **Làm mờ bên không được nhắc**: khi lời đọc nói về bên trái, thẻ phải giảm opacity còn .35 (chuyển .4 s) và ngược lại; câu kết luận sáng cả hai.
- Phụ đề ở dải giữa (~48–52 % khung dọc, `--vg-sub-bottom: 48%`), 4rem, 1–2 dòng, từ đang đọc màu vàng cam. Khung vuông/ngang dùng dải đáy và đặt mascot cạnh sân khấu.
- **Mascot** (55–98 % khung): một nhân vật xuyên suốt, kiểu chibi hoặc minh họa biên tập, đổi **tư thế theo ý câu**: nghi vấn, chỉ tay sang thẻ đang nói, ý tưởng, vui. Đổi tư thế bằng cross-fade .25 s + nhún nhẹ 2 %, không trượt. Runtime: `VG.project.mascot`; bộ original `assets/mascot/explainer/` có hai PNG neutral/point, cần khai báo trong project. Ảnh point của bộ này chỉ sang trái người xem; runtime lật ngang khi nói bên phải.
- Không nhân vật vẽ SVG thô; nếu không có mascot chất lượng thì để trống vùng dưới (vẫn đẹp hơn nhân vật xấu).

## 9. Kiểu dữ liệu / tech (WCyljiQUKgs, -TA4z0LyNsw, 7l0iC7BApXk)

- Đỉnh: logo tròn 3.4rem + tên kênh 2rem, mờ .6. Dưới đó hàng **tag chip** (viền 1px, 1.7rem, in hoa, 2–3 chip: "#AI", "#ASEAN", "#Việt Nam").
- Tiêu đề hai màu (trắng + xanh) 6–6.6rem, câu dẫn 2.8rem muted, gạch ngắn accent 6rem×.4rem dưới tiêu đề.
- **Thẻ số liệu**: nền #ffffff08 viền 1px, nhãn nhỏ in hoa, số 9–12rem đậm màu accent, đơn vị 3rem, dòng phụ "+3 điểm so với 2025" 2.4rem muted. Một thẻ mỗi cảnh, không lưới 4 thẻ.
- Sơ đồ luồng: ô viền 1px bo 1rem nối bằng đường 2px accent, mũi tên nhỏ; hiện từng ô theo câu.
- Danh sách đánh số: số tròn viền 1px (3.6rem), thanh tiến trình mảnh bên phải mỗi dòng.
- Khối code: nền #0b0f19, viền 1px, font mono 2.4rem, chỉ 3–5 dòng, tô 1 dòng accent.
- Outro: tiêu đề hai màu + 1 câu + **nút CTA** (pill 100rem, nền xanh, icon + "Bấm theo dõi") — chỉ ở cảnh cuối.
- Nền: xanh đen + bokeh mờ (≤ 8 đốm, blur 6rem, opacity .12) hoặc lưới 3 %.

## 10. Bài học / hướng dẫn (2SkqffvKqdw, _IMMFub8pmQ)

- Hook: eyebrow series ("SERIES LÀM CHỦ CLAUDE CODE"), **số bài 12rem cam**, thẻ tên bài in hoa hai màu, câu dẫn nhỏ.
- Cảnh nội dung: eyebrow "01 · CHECKPOINT LÀ GÌ?", tiêu đề hai màu, câu dẫn; khối minh hoạ một trong: **keycap** (ô trắng bo .8rem bóng dưới, chữ "Esc" 3rem, nhấn 2 lần = 2 keycap), **thẻ terminal** (nền tối, prompt mono `/checkpoint_` với con trỏ nhấp nháy 1 s), **thẻ lựa chọn** (2 thẻ dọc, mỗi thẻ tiêu đề + 2 chip), **timeline dọc** chấm tròn viền mảnh nối bằng đường 2px, **A ≠ B** (chữ 6rem giữa, hai thẻ dưới), danh sách tổng kết icon + tiêu đề + mô tả.
- Kết: "BÀI 05 HOÀN THÀNH" hairline nhỏ. Nền đổi ấm/lạnh theo chương (glow cam ở góc).

## 11. Pixel / retro (jCVp5dgYfwA, fkM_XrIOojA)

Lưới pixel 4 %, hộp viền 2px mảnh màu neon (mỗi hộp một màu), nhãn hộp mono in hoa 2rem, **đồng hồ đo** (thanh ngang chia ô), lưới ô vuông đại diện số lượng (GPU ×18), sơ đồ cây/đường ống nối bằng đường 3px, con dấu nghiêng "CÁI GIÁ RẤT THẬT" viền hồng. Chữ tiêu đề pixel/đậm đổ bóng cứng 2px. Phụ đề trần nhỏ hơn (3.6rem) màu trắng, từ khoá vàng.

## 12. Kiểm tra trước khi giao

1. Snap `hook`, `points`, một kind đặc thù ở t≈0.6, t≈3, t≈8 của `projects/showcase-story` (cảnh dài): các khối có hiện dần theo câu không?
2. Vùng 58–78% phần lớn thời gian trống? Phụ đề không đè nội dung? Phụ đề cách đáy ≥ 12 %?
3. Không còn footer/ngày/handle; hairline tiến trình mờ. Không pop-in, không mục nào vào nhanh hơn .5 s.
4. Cỡ chữ đọc được ở điện thoại: không chữ nào < 2.2rem trừ credit. Ảnh chiếm ≥ 86 % bề rộng cột, bo ≥ 1.6rem, có bóng.
5. Chấm tròn/marker: viền mảnh 1.5px thay vì chấm đặc; icon Lucide stroke 2, không emoji.
6. `PY -m vidgen bench --templates <nhóm>/<tên>` (hoặc `build --preview` rồi `judge --ref`) — mục tiêu ≥ 8/10; đọc 5 khác biệt trong `output/bench/<template>.md` và sửa đúng số đo giám khảo đưa.
