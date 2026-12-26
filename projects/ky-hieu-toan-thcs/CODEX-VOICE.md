# Giọng đọc · 40+ ký hiệu toán học lớp 6–9 (Codex)

Nguồn lời: `lines.json` (`say` = chữ để đọc, `show` = chữ kịch bản). Hình chạy theo giọng nên file mốc từ là đồng hồ của cả video.

## Giọng (đợt 2, 24/12: người dùng bỏ Thiện Minh, "nghe không hợp")
Thiện Minh trầm ấm kiểu kể chuyện; video này là bài Toán vui, sáng màu cho học sinh lớp 6–9. Cần giọng **sáng, trẻ, thân thiện, nhanh gọn, như thầy cô đang giảng**, không trầm, không kể chuyện, không bản tin, không trêu đùa.

1. **Mẫu nghe thử, cùng một đoạn lời (L04, L05, L18, L22, L31)**, mỗi giọng một file `voice/mau/<tên>.wav` (48 kHz, cùng độ to −16 LUFS, tempo như bản thật): `vieneu-hai-dang`, `ngoc-huyen-2-0`, `vieneu-truc-ly`, `vbee-thanh-long-beta`, `hf-nam-than-thien`.
2. **Bản đầy đủ 35 dòng, hai giọng**: `vieneu-hai-dang` → tên file `hai-dang`; `ngoc-huyen-2-0` → tên file `ngoc-huyen`. Nếu mẫu cho thấy một trong hai đọc sai nhiều hoặc đều đều, thay bằng mẫu tốt hơn cùng giới và ghi lý do.

## Cần giao, trong `projects/ky-hieu-toan-thcs/voice/`
- `<tên>.wav`: 48 kHz mono PCM 24 bit, liền mạch, tempo khoảng 1,08–1,16× (chọn theo giọng, đừng để gấp gáp). Lặng đầu file ≤ 0,08 s.
- `<tên>.timing.json`: `{"voice":…,"duration":giây,"lines":[{"id":"L01","start":…,"end":…,"words":[{"w":…,"start":…,"end":…}]}]}`. Từ lấy đúng theo `say.split()`, đủ 35 dòng, đo trên chính file WAV đó.
- `BAO-CAO-<tên>.md`: ngắn; engine, tempo, ASR từng dòng, chỗ nghi ngờ, tình trạng quyền dùng giọng.
- Giữ nguyên `final.wav`, `final.timing.json`, `BAO-CAO.md` (bản Thiện Minh).

## Nhịp nghỉ
- Giữa các dòng: 0,28–0,35 s. Trước các dòng mở nhóm L03, L08, L12, L17, L24, L30: 0,55 s. Sau các dòng mở nhóm đó: 0,4 s.
- Trong các dòng liệt kê (L04, L09, L13, L16, L25, L28, L29, L31), giữ nghỉ 0,2–0,28 s ở mỗi dấu phẩy: mỗi vế có một hình biến đổi riêng, đọc dính thì hình không kịp.
- Trong L05, L06, L14, L18, L19, L26: nghỉ 0,3 s sau dấu chấm giữa dòng.

## Phát âm phải kiểm
Tên chữ cái: en nờ · dét · quy · e rờ · ích · y · a, bê, xê · dê · ét sờ · vê · em mờ không · em mờ e · pê của a · đen ta · pi. Tên riêng: em pai ơ (Empire) · A lan xi a (Allancia, tên kênh) · phô lâu.
Đợt 1 nghi đọc sai, đợt này phải thu lại tới khi nhận dạng đúng hoặc hết 4 lượt: "hằng số" (ra "hàng số"), "xác suất" (ra "sát xuất"), "tam giác", "tập con", "đen ta".
Từ dễ lẫn: "hợp"/"họp", "tỉ lệ"/"tỷ lệ", "mốt"/"một", "căn bậc", "biệt thức", "xấp xỉ". Được đổi cách viết phiên âm trong bản gửi engine nếu đọc hay hơn, nhưng `w` trong timing vẫn theo `say`.

## Không làm
- Không kéo giãn từng câu cho vừa khung có sẵn, không ghép vào MP4 nào.
- Không âm thầm quay về Edge khi studio lỗi; lỗi thì ghi rõ.
- Không sửa file ngoài `projects/ky-hieu-toan-thcs/voice/` và `work/ky-hieu-toan-thcs-voice/`. Không commit, không push.
