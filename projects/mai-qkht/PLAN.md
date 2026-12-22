# Video 4 – 2 phút chinh phục thì quá khứ hoàn thành (Mai Tiếng Anh)

Nguồn: Google Sheet "MAI TIẾNG ANH", hàng 31–36 (Video 1–3 đã `done`). Cột F (lời đọc) là nội dung gốc.
Slug: `mai-qkht` · 9:16 · 1080x1920 · 30 fps · template `creative` (HTML riêng từng cảnh, không dùng lại style vở ghi chú của Video 3).
Lời đọc khoảng 2.270 ký tự. Với giọng `ngoc-huyen-2-0` ở tempo 1.15, ước tính 1 phút 50 giây, vừa với tiêu đề "2 phút".

## 1. Phân tích kịch bản

| Phần | Nội dung trong sheet | Ý cần người xem nhớ | Hình |
|---|---|---|---|
| Mở đầu | 2 phút, 3 phần: cấu trúc, cách dùng, dấu hiệu. Thì quan trọng, hay gặp trong bài kiểm tra | Video ngắn, có lộ trình 3 chặng | Bảng giờ tàu lật chữ "QUÁ KHỨ HOÀN THÀNH", 3 điểm dừng, con dấu "hay gặp trong đề", tàu chạy |
| 1. Cấu trúc | S + had + V3/ed; phủ định had not; nghi vấn Had + S + V3? ; had dùng cho mọi chủ ngữ | Một công thức, ba dạng câu, had không đổi | Vé tàu ghép toa: S · HAD · V3/ed. Toa NOT móc vào sau HAD. Toa HAD chuyển lên đầu tàu khi hỏi. Các chủ ngữ I/You/He/She/They cùng lên một toa HAD |
| 2. Cách dùng 1 | Hành động xảy ra trước một hành động khác trong QK. *When I arrived, she had left.* | Hành động nói sau trong câu lại xảy ra trước | Sân ga: tàu (cô ấy) vừa rời đi, chị Mai chạy tới thì sân trống. Trục thời gian ① had left → ② arrived |
| 2. Cách dùng 2 | Trước một thời điểm trong QK. *By 2020, he had graduated…* | "By + mốc" là vạch hạn chót | Đồng hồ lật số năm 2017 → 2020, vé "tốt nghiệp" đóng dấu trước vạch 2020 |
| 2. Cách dùng 3 | Nguyên nhân dẫn đến kết quả trong QK. *She was tired because she had worked all day.* | Nguyên nhân (QKHT) kéo theo kết quả (QKĐ) | Đầu máy "had worked all day" kéo toa "was tired" |
| 3. Dấu hiệu | before, after, by the time, until then, already, just, never. By the time + QKĐ. Đừng chỉ nhìn từ khoá | Từ khoá giúp đoán, nhưng thứ tự hành động mới quyết định | Bảng giờ lật ra 7 "ga" từ khoá. By the time được tô sáng kèm câu ví dụ. Đèn tín hiệu: từ khoá (vàng) → ngữ cảnh + thứ tự (xanh) |
| Kết | 3 nội dung đã chinh phục, lưu video, theo dõi chị Mai | Tóm tắt + CTA | 3 điểm dừng đều tick "đã đến", sticker chị Mai Noel bật lên |

### Chia cảnh (12 cảnh, lời đọc trong `project.json`)
`hook` · `form-1` (công thức chung) · `form-2` (khẳng định, phủ định) · `form-3` (nghi vấn + lưu ý had) · `use-1` · `use-1b` (giải nghĩa thứ tự) · `use-2` · `use-3` · `signs-1` (7 từ khoá) · `signs-2` (by the time + lưu ý ngữ cảnh) · `recap` · `cta`.

### Chỗ trong sheet đã chỉnh khi viết lời đọc
1. **HAD, NOT, V3, V-ed đứng một mình**: giọng `ngoc-huyen-2-0` đọc sai từ tiếng Anh lẻ (đã gặp ở Video 2: did, was, were). Lời đọc dùng phiên âm Việt: **hét** (had), **hét nót** (had not), **nót** (not), **vê ba** (V3), **vê e đê** (V-ed). Phụ đề tự đổi lại thành chữ viết. Nếu bạn muốn đọc khác (ví dụ "hát" thay "hét"), báo để sửa cả lời đọc lẫn phụ đề.
2. **Danh sách 7 từ khoá** viết thành một cụm tiếng Anh liền (`<en>before, after, by the time, until then, already, just, and never.</en>`) thay vì từng từ lẻ chen giữa câu tiếng Việt.
3. **Năm 2020**: câu ví dụ đọc *By twenty twenty*, câu tiếng Việt đọc "năm hai nghìn không trăm hai mươi". Phụ đề hiện "2020".
4. **"2 phút" → "hai phút"**, **"THCS" → "trung học cơ sở"** cho giọng đọc. Phụ đề hiện lại "2 phút", "THCS".
5. Nội dung kiến thức đúng, không phải sửa. Một điểm nên biết: *already, just, never* cũng là dấu hiệu của hiện tại hoàn thành. Câu cuối phần 3 ("đừng chỉ nhìn vào từ khoá…") nói đúng ý này, nên hình sẽ nhấn câu đó.

## 2c. CHỐT style D "Tua băng VHS" (2026-12-17) — đã dựng đủ 12 cảnh
- Code: `make_vhs.py` (ghi `custom/*.html`, `sfx_cues` trong `project.json`, và `nhap-giong-tam.json`). `make_scenes.py` (Ga Quá Khứ) bị khoá, không chạy.
- Cả video là một cuộn băng: OSD `▶ PLAY` / `◀◀ REWIND`, sọc quét, vệt nhiễu, chữ tách màu RGB, 3 chương CH.1 cấu trúc / CH.2 cách dùng / CH.3 dấu hiệu.
- Cách dạy: mỗi khi lời đọc nói tới việc xảy ra trước (had + V3), băng **tua ngược** và khung ① TRƯỚC (bạc hà) hiện bên trái/bên trên khung ② SAU (vàng). Dùng ở use-1 (19:30 → 19:00), use-1b (đầu đọc trên dải băng), use-2 (mốc 2020, tốt nghiệp nằm trước), use-3 (pin cạn: làm cả ngày → mệt), signs-2 (by the time).
- Cảnh: hook (tiêu đề gõ chữ, cassette, menu 3 chương) · form-1 (3 khối S + had + V3/V-ed, bảng V3/V-ed) · form-2 (+/−, chữ not chèn vào) · form-3 (had nhảy lên đầu câu, 7 chủ ngữ → had) · use-1/1b/2/3 · signs-1 (7 gáy băng từ khoá) · signs-2 (công thức by the time, ví dụ, cảnh báo ngữ cảnh) · recap (tua lại, 3 chương ✓) · cta (lưu video, theo dõi, 3 sticker, ⏏ EJECT).
- Bản nháp giọng Edge tạm: `output/mai-qkht-nhap-giong-tam.mp4` (134 s). Bản cuối do Codex dựng sau khi làm giọng (CODEX-VOICE.md bước 7).

## 2b. Đổi style (2026-12-17): người dùng bỏ "Ga Quá Khứ", so 4 style theo xu hướng
File so sánh: `output/mai-qkht-styles.mp4` (31 giây, mỗi style khoảng 7 giây, giọng Edge tạm), sinh từ `make_styles.py` → `styles.json`.
| Style | Gốc xu hướng | Cách dạy quá khứ hoàn thành |
|---|---|---|
| A · Tin nhắn 2016 | trào lưu hoài niệm "2026 is the new 2016", giao diện app | tin nhắn 19:00 "she had left" chen lên TRÊN tin 19:30 "I arrived": tin cũ hơn = việc xảy ra trước |
| B · Chữ phồng 3D | chữ chuyển động (kinetic type), chất liệu phồng/xúc giác | công thức là các viên kẹo dẻo bật nảy, "had left" phồng lên |
| C · Đố nhanh 3 giây | quiz tương tác, đếm ngược rồi lộ đáp án | mở bằng câu hỏi điền từ, đếm 3 giây, đáp án C sáng lên + giải thích |
| D · Tua băng VHS | retro / hoài niệm, glitch | ví dụ "tua băng" từ 19:30 về 19:00 = quay lại quá khứ của quá khứ |
Chờ người dùng chọn (có thể ghép, ví dụ C mở đầu + A cho phần cách dùng).

## 2. Style cũ (đã bỏ): "Ga Quá Khứ" (bảng giờ tàu lật chữ)

Ý tưởng: quá khứ hoàn thành là "quá khứ của quá khứ", giống **chuyến tàu đã rời ga trước khi mình tới**. Ví dụ trong sheet (*When I arrived, she had left*) chính là cảnh lỡ tàu. Cả video là một nhà ga Noel:
- **Bảng giờ lật chữ (split-flap)**: tiêu đề, tên phần, từ khoá đều hiện bằng các ô chữ lật lách cách như bảng giờ sân bay/nhà ga. Đây là chuyển động chữ mới, chưa dùng ở Video 1–3.
- **Tàu và đường ray**: tàu chạy qua khi chuyển phần; trục thời gian vẽ thành đường ray có các ga ① ②.
- **Vé tàu**: câu ví dụ in trên vé có cuống "VÍ DỤ", tô màu theo thì.
- **Noel**: dây đèn nhấp nháy trên đầu khung, sticker chị Mai Noel (bộ ver 2: cây thông, tuần lộc ôm quà, bánh gừng, người tuyết).
- **Âm thanh**: tiếng lật bảng `click-mechanical`, chuông nhà ga `ding-airplane`, tàu `whoosh-fast`.

### Bảng màu (giữ xanh lá của series)
- Nền: `#216151` → `#124036` → `#0C3730`, lưới ô mờ. Bảng giờ `#08241F`, ô lật `#164a3f`/`#0a2c25`.
- Chữ kem `#F4F1E6`. Vàng `#FFD84D`: quá khứ đơn, mốc "sau", nhấn. Mint `#8FE3B6`: **quá khứ hoàn thành, mốc "trước"**. Đỏ `#E2574A`: đầu máy, câu sai.
- Quy ước màu cố định cả video: **mint = had + V3 (xảy ra trước), vàng = quá khứ đơn (xảy ra sau)**.
- Font: Be Vietnam Pro 800–900 cho ô lật và quy tắc, Pangolin cho chữ phụ.

### Vùng an toàn TikTok (khung 1080x1920)
Nội dung chỉ trong x 120–960, y 160–1440. Từ y 840 trở xuống, cột phải (x > 780) để trống (nút like/comment). Khung phụ đề cố định như Video 3: x 120–780, đáy y 1440, nền bảng giờ, viền mint. Phụ đề ngắt theo câu, không tách từ ghép, không để một từ rơi xuống dòng.

### Sticker (kho `assets/stickers/mai-noel/`, chép vào `media/stickers/`)
| Cảnh | Sticker |
|---|---|
| hook | `mai-cay-thong` ló đầu sau bảng giờ |
| form-1 / form-2 / form-3 | `mai-thuoc` / `mai-kinh` / `mai-tuyet-tuan-loc-v2` |
| use-1, use-1b | `mai-tuan-loc-hop-qua` chạy tới sân ga |
| use-2 / use-3 | `mai-banh-gung` / `mai-tuyet-mu-hong-v2` |
| signs-1 / signs-2 | `mai-kinh` / `mai-yeu-tinh` |
| recap / cta | `mai-qua-noel` / cây thông + bánh gừng + người tuyết lần lượt bật lên |

### Hướng khác nếu không thích bảng giờ tàu
- **B. "Tua lại" (rewind)**: băng cassette/đầu VHS, mỗi ví dụ tua ngược ⏪ để thấy việc xảy ra trước. Hợp ý "quá khứ của quá khứ", nhưng tông retro tối hơn.
- **C. "Album ảnh Polaroid"**: hai tấm ảnh đánh số ①② kẹp trên dây đèn Noel, tấm cũ hơn bạc màu. Nhẹ nhàng, ấm, gần Video 3 hơn.

## 3. Trạng thái
- [x] Kho sticker: thêm 9 sticker từ PDF ver 2 vào `assets/stickers/mai-noel/` (xem `README.md`, `_index.jpg`).
- [x] `project.json`: lời đọc đủ 12 cảnh (nguồn chuẩn cho giọng).
- [x] `VOICE-SCRIPT.md` + `CODEX-VOICE.md` cho Codex chạy giọng.
- [x] Bản thử 10 giây: `output/mai-qkht-test10.mp4` (cảnh hook + ví dụ cách dùng 1, giọng Edge tạm, lời đọc rút gọn).
- [ ] Người dùng duyệt style → dựng 10 cảnh còn lại trong `make_scenes.py` (hiện là khung tạm có ghi chú).
- [ ] Codex giao giọng → dựng bản cuối bằng `vidgen build projects/mai-qkht/project.json`.

Toàn bộ cảnh sinh từ `make_scenes.py`: sửa ở đó rồi chạy lại, không sửa tay `custom/*.html`.
