# Giọng đọc · Bài hình kinh điển lớp 7: tam giác cân (Codex)

Nguồn lời: `lines.json` (`say` = chữ để đọc). Hình chạy theo giọng: file mốc từ là đồng hồ của cả video.
Tham khảo cách làm và script của lần trước: `work/ky-hieu-toan-thcs-voice/`, `projects/ky-hieu-toan-thcs/voice/BAO-CAO-hai-dang.md`.

## Giọng
Thầy giáo toán nam, trẻ, **sáng, thân thiện, tươi, đang giảng cho học sinh lớp 7**. Không trầm kể chuyện, không bản tin.
Dùng ViVoice Studio offline (miễn phí), hồ sơ `vieneu-hai-dang`, tempo khoảng 1,08–1,12×. Không gọi API trả phí.

## Cần giao, trong `projects/toan7-tam-giac-can/voice/`
- `hai-dang.wav`: 48 kHz mono PCM 24 bit, liền mạch. Lặng đầu file ≤ 0,08 s.
- `hai-dang.timing.json`: `{"voice":…,"duration":giây,"lines":[{"id":"L01","start":…,"end":…,"words":[{"w":…,"start":…,"end":…}]}]}`; từ đúng theo `say.split()`, đủ 18 dòng, đo trên chính WAV đó.
- `BAO-CAO.md`: ngắn; engine, tempo, ASR từng dòng, chỗ nghi ngờ, tình trạng quyền dùng giọng.

## Nhịp nghỉ
- Giữa các dòng: 0,30–0,38 s. Trước L03, L05, L10, L13, L15: 0,6 s (chuyển phần). Sau L09, L12, L14: 0,5 s (hình diễn kết quả).
- L04: nghỉ 0,3 s ở mỗi dấu phẩy và sau "Yêu cầu:". L09: ba chữ "cạnh, cạnh, cạnh" tách rõ, nghỉ 0,15 s.

## Phát âm phải kiểm
Tên đỉnh đọc như thầy giáo Việt đọc: A = "a", B = "bê", C = "xê", M = "mờ" (người dùng yêu cầu 25/12). "a bê mờ" = ABM, "a xê mờ" = ACM, "a mờ" = AM, "mờ bê" = MB, "mờ xê" = MC, "góc bê a mờ" = góc BAM.
"mờ" là tên điểm M, thanh huyền, đọc rõ và ngắn; "các em" giữ nguyên. "A lan xi a" = tên kênh Allancia.
Dễ sai: "tam giác", "kề bù", "phân giác", "trung tuyến", "vuông góc". Thu lại đoạn sai tới khi nhận dạng đúng hoặc hết 4 lượt.
Được đổi cách viết phiên âm trong bản gửi engine nếu nghe hay hơn, nhưng `w` trong timing vẫn theo `say`.

## Không làm
- Không kéo giãn từng câu, không ghép vào MP4 nào. Không âm thầm quay về Edge; lỗi thì ghi rõ.
- Không sửa file ngoài `projects/toan7-tam-giac-can/voice/` và `work/toan7-tam-giac-can-voice/`. Không commit, không push.
