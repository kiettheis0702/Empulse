# Giọng đọc · 3 video HSA 2027 (Codex)

Ba dự án, mỗi dự án một file lời `lines.json` (`say` = chữ để đọc). Hình chạy theo giọng: mốc từ là đồng hồ của video.
1. `projects/hsa-2027-de-an/`
2. `projects/hsa-2027-5-dot/`
3. `projects/hsa-2027-dang-ky/`

Dùng lại cách làm và script của các lần Hải Đăng gần nhất: `work/casio-7-thao-tac-voice/`, `work/ky-hieu-toan-thay-van-voice/`, `projects/casio-7-thao-tac/voice/BAO-CAO.md`.

## Giọng
Người dùng chọn **Hải Đăng**: hồ sơ `vieneu-hai-dang`, ViVoice Studio offline (miễn phí). Không gọi API trả phí.
Kiểu: anh khóa trên báo tin cho học sinh lớp 12. Sáng, nhanh gọn, chắc, thân thiện; không đọc bản tin, không kể chuyện trầm. Tempo 1,12× (cho phép 1,10–1,15×), giống nhau ở cả ba video.

## Cần giao cho mỗi dự án, trong `projects/<slug>/voice/`
- `hai-dang.wav`: 48 kHz mono PCM 24 bit, liền mạch. Lặng đầu file ≤ 0,08 s.
- `hai-dang.timing.json`: `{"voice":…,"duration":giây,"lines":[{"id":"L01","start":…,"end":…,"words":[{"w":…,"start":…,"end":…}]}]}`; từ đúng theo `say.split()`, đủ mọi dòng, đo trên chính WAV đó.
- `BAO-CAO.md`: ngắn; engine, tempo, ASR từng dòng, chỗ nghi ngờ, tình trạng quyền dùng giọng.
Xong dự án nào giao file dự án đó ngay, theo thứ tự 1, 2, 3; hình đang chờ.

## Nhịp nghỉ
- Giữa các dòng 0,25–0,32 s. Trước mỗi dòng mở bằng "Thứ …" và trước dòng cuối: 0,60 s (chuyển cảnh).
- `dang-ky` L07 sang L08 là một câu liền: nghỉ 0,15 s.
- `5-dot` L08, L09: nghỉ 0,3 s giữa hai đợt. L15: tên tỉnh tách rõ, nghỉ 0,15 s ở mỗi dấu phẩy.

## Phát âm phải kiểm
"hát ét a" = HSA, đọc liền ba chữ cái. "Hai ca chín" = 2K9. "Phô lâu" = Follow. "Em pai Tim" = Empire Team. "email" đọc "i meo".
Số và ngày phải đúng tuyệt đối vì là thông tin thi: "năm trăm hai mươi nghìn", "một trăm chín mươi lăm phút", "hai mươi tám ngày", mọi "ngày … tháng …". Mỗi dòng có số phải được ASR xác nhận đúng số; sai thì thu lại tới khi đúng hoặc hết 4 lượt, rồi ghi vào báo cáo.
Dễ sai: "lượt" với "lược", "lệ phí", "đề án", "căn cước", "Thanh Hóa".
Được đổi cách viết trong bản gửi engine nếu nghe hay hơn, nhưng `w` trong timing vẫn theo `say`.

## Không làm
- Không kéo giãn từng câu, không ghép vào MP4 nào. Không âm thầm quay về Edge; lỗi thì ghi rõ.
- Chỉ ghi vào `projects/hsa-2027-*/voice/` và `work/hsa-2027-*-voice/`. Không sửa `lines.json`. Không commit, không push.
- Không bắt đầu việc nặng khi RAM trống dưới 8 GB.
