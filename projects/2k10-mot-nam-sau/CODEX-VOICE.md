# Giọng đọc — 2K10 một năm sau (Codex)

Nguồn lời: `lines.json` (`say` = chữ để đọc, `show` = chữ trên màn hình). Hình chạy theo giọng: `timing.json` là đồng hồ của cả video.

## Cần giao, trong `projects/2k10-mot-nam-sau/voice/`
Cho mỗi giọng `<v>` trong `quoc-huy-pro` (chính, người dùng đã chọn 20/12) và `ngoc-huyen-2-0` (phương án 2):
- `<v>.wav` — 48 kHz, cả bài liền mạch, tempo khoảng +8–15 %, nghỉ giữa câu 0,25–0,5 s, đầu file ≤ 0,15 s lặng. Dài khoảng 50–65 s.
- `<v>.timing.json` — `{"voice":..., "duration":giây, "lines":[{"id":"L01","start":..,"end":..,"words":[{"w":"Nhìn","start":..,"end":..}]}]}`.
  Từ lấy theo `say`, đủ 14 dòng, thời gian tính trên chính file wav cuối (sau tempo).
- `BAO-CAO.md` — engine, tempo, kết quả ASR từng dòng, chỗ nghi ngờ, tình trạng quyền dùng giọng.

## Phát âm phải kiểm
hai ca chín · hai ca mười (không thành "hai cá") · vi ây xi ti (4 chữ cái rời) · hai không hai tám · phô lâu · chiu · đánh giá năng lực.

## Không làm
- Không kéo giãn từng câu cho vừa một khung có sẵn, không ghép vào MP4 nào.
- Không âm thầm quay về Edge khi studio lỗi; lỗi thì ghi rõ.
- Không sửa file ngoài thư mục `voice/`. Không commit, không push.
