# Video 5 — Thì Tương lai đơn · style Kurzgesagt (bản 2)

Nội dung: Google Sheet "MAI TIẾNG ANH", hàng 37–42. Lời đọc giữ nguyên theo sheet; bản này thay **kịch bản hình**.
Bản dựng thử: `hook.html` → `output/mai-tld-kurz-hook.mp4` (17,6 s, chưa có giọng, phụ đề theo mốc dự kiến).
Bản 1 (`test10.html`, tên lửa) bị loại: hình đẹp nhưng không liên quan tới bài, chưa đúng style.

## 1. Nghiên cứu kênh Kurzgesagt – In a Nutshell
Nguồn: 6 Shorts (`hCkyIuXEGGk`, `hiIIGMeMEuE`, `FZbMPtLRr00`, `XUStGNx45wQ`, `lRvN5SJR2LQ`, `xfyKqOmr7Wk`),
xem 24 khung/video, soi 10 khung/giây ở đoạn mở, đo điểm cắt bằng ffmpeg scene detect.

| Yếu tố | Đo / quan sát | Bản 1 sai ở đâu |
|---|---|---|
| Nhịp cắt | **Rất ít cắt cứng**: trung bình 1 cú cắt mỗi 4,5–14 s. Hình vẫn đổi mỗi ~2 s nhờ camera đẩy/lia, vật thể mới bay vào, đổi trạng thái | Bản 1 dùng chớp trắng + zoom mỗi 2,5 s |
| Chuyển cảnh | Camera đẩy xuyên qua tiêu đề (chữ phóng to + nhoè), lia dọc/ngang có nhoè chuyển động, zoom vào chi tiết rồi mở cảnh mới | — |
| Nền | Gradient dọc hoặc **tia nắng toả tròn** quanh nhân vật chính; mỗi cảnh một bảng màu riêng (tím–hồng, cyan, cam gỗ, xanh đêm) | Bản 1 cả video một nền sao |
| Đồ hoạ | Không viền; khối tô **gradient mềm**; bóng đổ mờ cùng tông nền; quầng sáng; **tiền cảnh làm nhoè** (bụi cây, chai lọ) | Bản 1 chỉ 2 tông phẳng |
| Bối cảnh | Kể bằng **tình huống cụ thể**: phòng, bàn học, cánh cửa, đồ vật cầm tay; cận cảnh tay cầm đồ vật | Bản 1 là ẩn dụ trừu tượng (tên lửa) |
| Tiêu đề hook | Chữ hình học đậm, **trộn cỡ chữ** (từ khoá rất to, từ nối nhỏ), viền dày màu đậm cùng tông nền, các dòng chồng sát; hoặc hộp vàng xếp nghiêng (−7°) | Bản 1 dùng chữ tròn Nunito |
| Nhãn | Hộp chữ nhật bo 6–12 px, nền đặc, chữ trắng/đậm; bóng thoại trắng chữ đen đậm | — |
| Phụ đề | Trắng, không khung, 2–4 từ, chữ hình học vừa | — |
| Font | Kiểu Gilroy/Nexa → dùng **Montserrat** (có tiếng Việt) cho tiêu đề, nhãn, phụ đề; Patrick Hand cho chữ viết tay | |

Chỉ mượn ngữ pháp hình. Không dùng nhân vật chim, logo, nhạc hay hình vẽ của kênh.

## 2. Nhận diện Mai Tiếng Anh trong style này
- **Chị Mai là nhân vật chính** bằng sticker có sẵn (`assets/stickers/mai-noel/`, chép vào `media/stickers/`):
  `mai-kinh` (thám tử hỏi "WILL đi với động từ nào?"), `mai-tui-xach` (đi tới cửa tương lai),
  `mai-thuoc` (cô giáo cầm thước ở thẻ tiêu đề). Sticker giữ viền trắng, thêm bóng đổ + bóng đất kiểu Kurzgesagt, nhún nhẹ.
- Tông chủ đạo vẫn là xanh Mai (`#216151 → #0C3730`), chỉ cảnh bàn học dùng nền gỗ cam để đổi nhịp.
- Màu ngữ pháp cố định: WILL = cyan `#2EE6D6`, WON'T = hồng `#FF4F8B`, V nguyên mẫu = vàng `#FFE53B`, chủ ngữ = tím `#8A6CFF`.
- Vùng an toàn TikTok: x 120–960, y 160–1440, dưới y 840 không vượt x 780. Trục bố cục x = 450. Phụ đề x 130–770, đáy y 1432.

## 3. Kịch bản hình (ẩn dụ xuyên suốt: **WILL là cổng tương lai**)
Động từ đi qua cổng WILL thì rơi mất đuôi -s/-ed/-ing → ra **nguyên mẫu**. Ẩn dụ này chính là luật của bài
("động từ phía sau luôn ở dạng nguyên mẫu, không thêm S, ES hay ED").

### Đã dựng (hook + mở cấu trúc, 17,6 s)
| Giây | Lời | Hình |
|---|---|---|
| 0–2,4 | WILL đi với động từ nào? | Thẻ tiêu đề tia nắng: "WILL / đi với / động từ nào?"; chị Mai (kính) giữa, 4 thẻ `visits / visit / visited / visiting` có dấu "?" lơ lửng |
| 2,4–5,2 | Khi nào dùng WILL / và khi nào dùng WON'T? | Camera đẩy xuyên tiêu đề → buổi tối, 2 cánh cửa trên đồi: cửa **WILL (sẽ)** mở, ánh vàng tràn ra; chị Mai đeo túi đi về phía đó. Cửa **WON'T (sẽ không)**: ổ khoá rơi xuống, xích bắt chéo, cửa rung |
| 5,2–7,6 | Nếu vẫn còn nhầm lẫn những kiến thức này, | Lia xuống bàn học: bài kiểm tra có 3 câu sai điển hình (*will visits / will answered / will helping*), bút đỏ khoanh, gạch chéo, điểm **0/3**, bóng thoại "Ủa? Sai chỗ nào?" |
| 7,6–10,5 | hãy dành 2 phút cùng chị Mai ôn lại toàn bộ thì Tương lai đơn nhé! | Thẻ tiêu đề hộp vàng nghiêng: BÍ KÍP GHI NHỚ THÌ / TƯƠNG LAI / ĐƠN / 2 PHÚT; đồng hồ bấm giờ chạy; chị Mai cô giáo trượt vào |
| 10,5–17,6 | Đầu tiên là cấu trúc… chủ ngữ cộng WILL cộng động từ nguyên mẫu. | Lia ngang sang cổng WILL: visits/visited/visiting đi qua → rơi -s/-ed/-ing → ra "visit ✓". Công thức S + WILL + V ghép theo lời, ví dụ dưới: **She · will · visit** (chữ "visit" bay từ cổng lên) |

### Bản đầy đủ (14 cảnh, dựng 2026-12-18)
Nguồn: `kit.js` (bộ dựng chung: tiêu đề viền dày, thẻ, bóng thoại, thẻ câu ví dụ, sticker, nền tia nắng, camera vào/ra,
phụ đề tự cắt câu + đổi phiên âm `uiu`→WILL…), `scenes.js` (14 cảnh, mọi chuyển động neo vào chữ của giọng qua `K.at('cụm từ')`),
`make_scenes.py` (sinh `custom/<id>.html`, `project.json` giọng studio, `nhap-giong-tam.json` giọng Edge tạm).
Mỗi cảnh vào bằng đúng kiểu camera mà cảnh trước dùng để ra (đẩy xuyên / lia ngang / lia dọc), nên cắt cảnh đọc như một cú máy liền.

| Cảnh | Hình |
|---|---|
| hook | (đổi 2026-12-20 theo câu mở đầu mới trong sheet) Tiêu đề hỏi "Ghi nhớ nhanh CÔNG THỨC và CÁCH DÙNG?", chị Mai kính + 4 thẻ công thức có "?" → bài kiểm tra: kính lúp soi tìm dấu hiệu, "Dấu hiệu ở đâu ta?", chấm 3 lỗi 0/3 đúng lúc "trong bài tập" → thẻ tiêu đề BÍ KÍP… 2 PHÚT, đồng hồ, 3 thẻ ✓ Công thức · Cách dùng · Dấu hiệu theo "hệ thống lại toàn bộ kiến thức trọng tâm". Bỏ shot hai cánh cửa WILL/WON'T vì câu hỏi đó không còn |
| form-1 | Cổng WILL: visits/visited/visiting đi qua, rơi đuôi → visit ✓; công thức S + WILL + V; ví dụ She · will · visit |
| form-2 | KHẲNG ĐỊNH She will visit → PHỦ ĐỊNH: thẻ NOT rơi vào, WILL + NOT nén thành WON'T, ổ khoá nhỏ; "will not = won't" |
| form-3 | NGHI VẤN: thẻ will nhảy vòng lên đầu câu → Will she visit?; công thức Will + S + V ?; bóng thoại "Yes, she will!" |
| note | LƯU Ý: 7 chủ ngữ xoay quanh quả cầu will; "wills" gạch đỏ; -s/-es/-ed bật ra khỏi visit |
| use-1 | 2. CÁCH DÙNG: con đường tới mặt trời mọc, 3 biển số, biển 1 sáng; mũi tên BÂY GIỜ → TƯƠNG LAI |
| use-1b | Thẻ câu "I will visit my grandmother tomorrow."; lịch lật 18 → 19 (HÔM NAY → NGÀY MAI); Mai đi tới nhà bà |
| use-2 | Điện thoại "Bà gọi…" reo rung; tia chớp "ngay lúc nói"; máy chuyển xanh đang nghe; "I will answer it!" |
| use-3 | 3 thẻ biểu tượng lời hứa / đề nghị / dự đoán sáng theo lời; Mai bàn học + vở HOMEWORK; "Để chị giúp em!" |
| signs-1 | 3. DẤU HIỆU NHẬN BIẾT: con đường, Mai cầm kính lúp, biển xanh "tomorrow · ngày mai"; danh sách thu thập ở trên |
| signs-2 | Biển next week / next month / next year / soon / in the future / someday lao qua camera đúng lúc đọc; Mai đi bộ |
| signs-3 | Quả cầu tiên tri, bóng thoại I think / I hope / I believe / probably / perhaps hiện quanh; "I think it will rain tomorrow." |
| recap | Quay lại bài kiểm tra: gạch xanh sửa visit / answer / help theo từng chữ cấu trúc · 3 cách dùng · dấu hiệu; 0/3 → 3/3; ĐÃ NẮM CHẮC! |
| cta | Nền tia nắng, Mai công chúa, đánh dấu LƯU VIDEO, nút "+ Theo dõi chị Mai", "Chinh phục kỳ thi!" |

## 4. Lệnh
```
.venv\Scripts\python projects/mai-tld-kurz/make_scenes.py                              # sinh custom/*.html + 2 file json
.venv\Scripts\python -m vidgen build projects/mai-tld-kurz/nhap-giong-tam.json          # bản nháp giọng Edge tạm
.venv\Scripts\python projects/mai-tld-kurz/subs_srt.py projects/mai-tld-kurz/nhap-giong-tam.json   # .srt theo phụ đề trên hình
# bản cuối (giọng studio): Codex làm theo CODEX-VOICE.md
$env:PAGE="hook.html"; .venv\Scripts\python projects/mai-tld-kurz/render_test.py video          # output/mai-tld-kurz-hook.mp4
.venv\Scripts\python projects/mai-tld-kurz/render_test.py snap --zone 0.5 3.4 6.9 9.2 16.9       # work/mai-tld-kurz/snaps2
```
Mở `hook.html?play` trong Chrome để xem chạy trực tiếp. Bản đầy đủ phải căn hình và phụ đề theo mốc từ của giọng thật
(ngoc-huyen-2-0 do Codex chạy), không theo mốc dự kiến ở trên.
