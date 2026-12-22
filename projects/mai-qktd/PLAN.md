# Video 3 – Tất tần tật về thì quá khứ tiếp diễn (Mai Tiếng Anh)

Nguồn: Google Sheet "MAI TIẾNG ANH", hàng 24–30 (Video 1 và 2 đã `done`). Cột F (lời đọc) là nội dung gốc.
Slug: `mai-qktd` · 9:16 · 1080x1920 · 30 fps · template `creative` (HTML riêng từng cảnh, không dùng template cũ).

## 1. Phân tích kịch bản

| Phần | Nội dung trong sheet | Dạng hình phù hợp |
|---|---|---|
| Mở đầu | Thì QKTD dễ nhầm: cách dùng, cấu trúc, dấu hiệu, lỗi sai | Tiêu đề lớn + 4 ô chủ đề |
| 1. Cách dùng | 4 trường hợp, mỗi trường hợp 1 ví dụ | Trục thời gian (timeline) |
| 2. Cấu trúc | (+) (−) (?) và câu trả lời ngắn | Khối công thức ghép/tách như toa tàu |
| 3. Dấu hiệu | at + giờ, at this time…, at that moment, while, when, all day yesterday, lưu ý ngữ cảnh | Thẻ dấu hiệu bám lên trục thời gian |
| 4. Lỗi sai | 5 lỗi, mỗi lỗi có câu sai và câu đúng | Thẻ Sai bị gạch, thẻ Đúng trượt vào |
| Kết | Tóm 4 nội dung + kêu gọi lưu/follow | 4 ô tick + CTA |

### Lỗi trong sheet đã sửa khi viết lời đọc
1. **Đoạn mở đầu (E25/F25) ghi "thì quá khứ hoàn thành"**, trong khi tiêu đề và toàn bộ nội dung là **quá khứ tiếp diễn**. Lời đọc đã đổi thành "quá khứ tiếp diễn".
2. Lỗi 3 "Makeing → Making": giọng đọc không phát âm được lỗi chính tả, nên lời đọc giải thích bằng tiếng Việt ("giữ nguyên chữ e rồi thêm inh… phải bỏ chữ e cuối"). Trên màn hình vẫn hiện `Makeing ✗ → Making ✓`.
3. Lỗi 2 "Nhầm lẫn giữa was và were": giọng `ngoc-huyen-2-0` đọc sai was/were khi đứng một mình (đã gặp ở Video 2), nên lời đọc dùng câu đầy đủ "They was playing… They were playing…". Trên màn hình vẫn ghi đúng "was ↔ were".
4. "THCS" đọc thành "trung học cơ sở".

## 2. Ý tưởng hình: style C "Vở ghi chú" (người dùng chọn 2026-12-07)
Đã so 4 kiểu mở đầu (`output/mai-qktd-styles.mp4`): A băng thời gian, B bảng phấn, C vở ghi chú, D thiệp Noel. Người dùng chọn **C**.
Mỗi cảnh là một trang vở ô li màu kem đặt trên bàn xanh, có gáy lò xo và lề đỏ. Chữ viết tay Pangolin dùng cho ghi chú, Be Vietnam Pro 900 cho quy tắc. Bút dạ quang vàng tô từ khoá. Công thức là giấy note dán. Thẻ ví dụ có nhãn "Ví dụ" / "✗ Sai" / "✓ Đúng" và dấu đóng "SAI". Sticker chị Mai dán bằng băng keo Noel.
- Trục thời gian vẽ bằng bút, thanh "đang diễn ra" là vệt dạ quang mint dài dần, hành động xen vào (QK đơn) là chiếc ghim đỏ.
- Toàn bộ cảnh sinh từ `make_scenes.py`: sửa ở đó rồi chạy lại, không sửa tay `custom/*.html`. Cảnh mở đầu lấy từ `styles/hook-note.src.html`.

### Bảng màu style C
- Bàn: `#23705C` → `#124036` → `#0C3730`. Trang vở `#FBF6E9`, mực `#124036` / `#2B7A62`.
- Dạ quang `#FFE45C`, mint `#BFF0D4`, xanh đúng `#2E9B67`, đỏ sai `#E2574A`.
- Khung phụ đề nền mực `#124036`, chữ kem `#F4F1E6`, chữ đang đọc vàng.

### Bảng màu gốc (bản phân tích đầu tiên)
- Nền: `#216151` (trên) → `#124036` → `#0C3730` (dưới), lưới kẻ ô mờ
- Chữ: kem `#F4F1E6`
- Mint `#8FE3B6`: "đang diễn ra", đúng
- Vàng `#FFD84D`: nhấn, was/were, hành động xen vào
- Cam đỏ `#FF7A5C`: sai, dấu hỏi
- Font: Be Vietnam Pro 800–900

### Vùng an toàn TikTok (khung 1080x1920)
Nội dung chỉ đặt trong x 120–960, y 160–1440. Từ y 840 trở xuống, cột phải (x > 780) bị nút like/comment che. Phụ đề nằm trong x 140–760 và kết thúc ở y 1440. Phụ đề ngắt theo câu, không tách từ ghép, không để một từ lẻ rơi xuống dòng.

### Phụ đề (sửa theo góp ý về video đã đăng)
Video 2 đã đăng (Thì quá khứ đơn) để phụ đề trôi giữa màn hình, căn giữa theo trục x 450 (khoảng x 140–760), trong khi tiêu đề và nhân vật căn theo trục giữa khung x 540. Phụ đề vì vậy trông lệch, không vào khung.
Video này dùng **một khung phụ đề cố định**: mép trái và mép phải trùng cột nội dung (x 120–780), đáy ở y 1440, cao đủ 2 dòng, nền xanh đậm viền mint, chữ 44 px căn giữa trong khung. Mọi cảnh giữ đúng vị trí này. Nội dung phía dưới của mỗi cảnh cũng nằm trong cột x 120–780, nên khung phụ đề luôn thẳng hàng với nội dung phía trên.

### Sticker chị Mai
`media/stickers/`: 8 PNG tách từ PSD "sticker noel mta" trên Drive, cùng 4 PNG người tuyết do người dùng gửi thêm ngày 2026-12-07 (đã thêm viền trắng): `mai-tuyet-tuan-loc` (sừng tuần lộc), `mai-tuyet-mu-nau`, `mai-tuyet-mu-noel`, `mai-tuyet-mu-hong`. Sticker luôn nằm trong cột trái (x 120–780).
| Cảnh | Sticker |
|---|---|
| hook | `tui-xach` |
| use-1 / use-2 / use-3 / use-4 | `thuoc` / `tuyet-tuan-loc` / `qua-noel` / `tuyet-mu-nau` |
| form-pos, form-neg, form-q | `ban-hoc` |
| signs-1 / signs-2 | `kinh` / `tuyet-mu-hong` |
| err-1…4 | `alien` bật ra ở câu sai, đổi sang `tuyet-mu-noel` ở câu đúng |
| err-5 | `kinh` |
| recap | `cong-chua` |
| cta | `yeu-tinh` + 3 người tuyết lần lượt bật lên |

## 3. Phân cảnh (17 cảnh, ước tính 3–3,5 phút với giọng tiktok-viral 1.15x)

| # | id | Lời đọc (tóm tắt) | Hình |
|---|---|---|---|
| 1 | hook | Mở đầu, 4 chỗ dễ nhầm | Tiêu đề + băng "-ING" dài dần + công thức + sticker chị Mai + 4 thanh ?→✓ (**đã dựng thử**) |
| 2 | use-1 | Mở phần 1, TH1 | Đồng hồ 8 p.m. cắm vào thanh "was watching TV" |
| 3 | use-2 | TH2 xen vào | Ghim vàng "called" cắt ngang thanh "was studying" |
| 4 | use-3 | TH3 song song | 2 thanh song song + ngoặc While |
| 5 | use-4 | TH4 cả khoảng thời gian | Thanh dài từ sáng đến tối |
| 6 | form-pos | Mở phần 2, khẳng định | Toa tàu S + was/were + V-ing |
| 7 | form-neg | Phủ định | Toa "not" chen vào |
| 8 | form-q | Nghi vấn + trả lời | Toa was/were chạy lên đầu; Yes/No |
| 9 | signs-1 | Mở phần 3, mốc giờ | Thẻ dấu hiệu cắm lên trục |
| 10 | signs-2 | while/when/all day + lưu ý | Thẻ + biển "tuỳ ngữ cảnh" |
| 11–15 | err-1…5 | Mở phần 4, 5 lỗi | Sai (gạch đỏ) → Đúng (xanh) |
| 16 | recap | Tóm 4 nội dung | 4 ô quay lại, tick lần lượt |
| 17 | cta | Lưu video, follow | Nút lưu/follow trong vùng an toàn |

## 4. Quy trình
1. ✅ Phân tích + kịch bản voice (`VOICE-SCRIPT.md`) + hướng dẫn cho Codex (`CODEX-VOICE.md`).
2. ✅ Dựng thử cảnh mở đầu (`output/mai-qktd-test10.mp4`) và 4 style (`output/mai-qktd-styles.mp4`); người dùng chọn style C.
3. ✅ Dựng đủ 17 cảnh style C (`make_scenes.py`), QA đạt. Bản nháp giọng Edge tạm: `draft.json` → `output/mai-qktd-draft.mp4`.
4. ⏳ Codex tạo giọng ngoc-huyen-2-0 theo `CODEX-VOICE.md` cho `project.json` (giọng được cache theo lời đọc; không đổi `narration`).
5. ⏳ Có giọng thật thì dựng bản cuối: `vidgen qa project.json --widths 320,360,736` → `vidgen build project.json` → kiểm khung MP4 kèm vùng an toàn → `subs_srt.py project.json`. Mốc hình tự canh theo từ (`VG.timeOf`), không cần sửa cảnh.
