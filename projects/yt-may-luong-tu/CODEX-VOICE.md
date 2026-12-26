# Giọng đọc cho “Quantum Computers Don't Try Every Answer” (dành cho Codex)

Phim gốc **tiếng Anh**. Giọng tiếng Anh quyết định nhịp hình. Các tiếng khác lồng vào đúng bản hình đó, vì YouTube chỉ giữ một hình cho mọi tiếng.

## Bước 1. Giọng tiếng Anh (bản gốc)
- Lời: [voice/lines.json](voice/lines.json), 72 dòng. `say` để đọc, `show` là phụ đề, `mood` là không khí. Bản dễ đọc: [LOI-DOC.md](LOI-DOC.md).
- Video ngang YouTube, khoảng 9,4 phút. Dạng kể: hai người bạn cãi nhau ở quầy cà phê đêm, một giọng kể thuật lại.
- Giọng kể chuyện khoa học: ấm, rõ, tò mò, hơi hóm. Khoảng 150–160 từ mỗi phút. Nghỉ 0,4–0,5 giây giữa hai câu, dài hơn trước cú lật và câu kết. `funny` nhẹ và nhanh hơn, `tension` chậm và hạ giọng, `sad` chậm và mềm, `triumph` mở giọng. Đọc liền cả bài rồi mới tách dòng.
- Giao trong `projects/yt-may-luong-tu/voice/`: `final.wav` (48 kHz, mono, một tệp) và `final.timing.json`: `{"voice": "...", "duration": giây, "lines": [{"id": "...", "start": .., "end": .., "words": [{"w": "..", "start": .., "end": ..}]}]}`. Đủ 72 dòng, đúng thứ tự và `id`, từ lấy theo `say.split()`, đo trên chính `final.wav`.
```
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py qa yt-may-luong-tu --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py khung yt-may-luong-tu --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py render yt-may-luong-tu --voice
.venv/Scripts/python -X utf8 projects/_kenh-yt/kz.py loi yt-may-luong-tu --voice
```
`qa` và `khung` phải ĐẠT trước khi dựng. Lệnh cuối cập nhật mốc trong `lines.vi.json` theo giọng thật.

## Bước 2. Lồng tiếng Việt (sau khi có bản tiếng Anh)
- Lời: [voice/lines.vi.json](voice/lines.vi.json). Mỗi dòng có `start` và `end`: câu tiếng Việt phải nằm gọn trong khoảng đó, không được lấn sang cảnh sau. Dài quá thì rút lời, đừng ép tốc độ quá 1,15 lần.
- Giao `voice/dub.vi.wav`: 48 kHz, **dài đúng bằng video**. Tệp tải lên YouTube phải trộn sẵn nhạc và tiếng động của phim (lấy từ `output/kenh-yt/yt-may-luong-tu.chua-giong.mp4` nếu hai bản cùng độ dài, hoặc dựng lại), vì tiếng lồng thay toàn bộ âm thanh gốc.
- Các tiếng khác: YouTube tự lồng được từ tiếng Anh, hoặc dịch từ `lines.json` rồi làm y như bước 2.

## Lưu ý
- Quyền giọng: đăng kênh chỉ dùng giọng có `rights_confirmed: true` (xem mục Voice trong `AGENTS.md`). Giọng demo chỉ để nháp nội bộ.
- Dịch vụ giọng có phí phải được chủ kênh duyệt đúng lần chạy đó. Giao kèm `voice/BAO-CAO.md`: tên giọng, tốc độ, kết quả nghe lại, chỗ còn ngờ.
- `KICH-BAN.md` còn một chỗ trống dành cho câu của chủ kênh. Nếu chủ kênh điền, thêm cảnh trước khi thu giọng.
