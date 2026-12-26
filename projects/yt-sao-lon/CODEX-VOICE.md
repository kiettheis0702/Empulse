# Giọng đọc cho “Ngôi sao lớn nhất vũ trụ gần như chẳng có gì bên trong” (dành cho Codex)

Hình đã dựng xong và tự co giãn theo giọng thật, nên cứ đọc tự nhiên. **Không** kéo giãn hay cắt giọng cho khớp MP4 cũ.

## Đầu vào
- [voice/lines.json](voice/lines.json): 61 dòng, `say` là chữ để đọc (không có chữ số), `show` là phụ đề, `mood` là không khí của cảnh.
- [LOI-DOC.md](LOI-DOC.md): cùng nội dung, bản dễ đọc cho người.

## Cách đọc
- Video ngang YouTube, khoảng 8,5 phút. Dạng kể: thang tăng dần.
- Giọng kể chuyện khoa học: ấm, rõ, tò mò, có chút hóm hỉnh. Không đọc như bản tin, không hô hào.
- Tốc độ khoảng 4,2–4,6 tiếng mỗi giây. Nghỉ 0,4–0,5 giây giữa hai câu, 0,2 giây ở dấu phẩy. Trước cú lật và trước câu kết nghỉ dài hơn một chút.
- `funny` đọc nhẹ và nhanh hơn, `tension` chậm và hạ giọng, `sad` chậm và mềm, `triumph` mở giọng.
- Đọc liền mạch cả bài rồi mới tách dòng, để ngữ điệu nối nhau.

## Phát âm phải nghe lại
- hiđrô (cảnh `noi-che`)
- R (cảnh `trum`)
- yoga (cảnh `trum`)
- Xcu (cảnh `uy-scuti`)
- Xti (cảnh `chin-tang`)
- V (cảnh `bay-tang-that`)
Được đổi cách viết phiên âm trong bản gửi cho máy đọc, nhưng `w` trong tệp mốc từ vẫn phải theo `say`.

## Cần giao, đặt trong `projects/yt-sao-lon/voice/`
- `final.wav`: 48 kHz, mono, liền một tệp.
- `final.timing.json`: `{"voice": "...", "duration": giây, "lines": [{"id": "...", "start": .., "end": .., "words": [{"w": "..", "start": .., "end": ..}]}]}`. Đủ 61 dòng, đúng thứ tự, đúng `id`, từ lấy theo `say.split()`, đo trên chính `final.wav`.
- `BAO-CAO.md`: tên giọng, tốc độ, kết quả nghe máy từng dòng, chỗ còn ngờ, quyền dùng giọng.

## Ghép và dựng lại
```
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py qa yt-sao-lon --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py khung yt-sao-lon --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py render yt-sao-lon --voice
```
Lệnh tự kiểm số dòng và số từ, sai thì dừng. Kết quả: `output/kenh-yt/yt-sao-lon.mp4` kèm `.srt`. `qa` và `khung` phải ĐẠT trước khi dựng.

## Lưu ý
- Quyền giọng: đăng kênh chỉ dùng giọng có `rights_confirmed: true` (xem mục Voice trong `AGENTS.md`). Giọng demo chỉ để nháp nội bộ.
- Không tự quay về giọng Edge khi studio lỗi. Lỗi thì ghi rõ.
- `KICH-BAN.md` còn một chỗ trống dành cho câu của chủ kênh. Nếu chủ kênh điền, phải thêm cảnh trước khi thu giọng; chưa điền thì bỏ qua.
