# Giọng thật cho video "ULAW 2027" — hướng dẫn cho Codex

Bản dựng hiện tại dùng **giọng Edge tạm** (vi-VN-HoaiMyNeural, +15%). Việc của Codex: đổi sang giọng ViVoice Studio rồi **dựng lại từ đầu** bằng `vidgen build`.

## Nguồn sự thật
- Lời đọc nằm trong `projects/ulaw-2027-dgnl/project.json` (`scenes[].narration`), bản đọc dễ ở `VOICE-SCRIPT.md`.
- Hình chạy theo mốc từ của giọng (`VG.timeOf("cụm từ")` trong `scenes.js`), nên đổi giọng thì hình tự khớp lại.
  Nếu sửa lời, giữ nguyên các cụm mốc: "vừa chốt", "Vi-ác", "hát ét a", "Vi-sát", "phương thức số bốn", "chung một cửa",
  "chưa có đâu", "số liệu các kỳ thi", "kết quả thi tốt nghiệp", "cái bẫy", "từ giỏi trở lên", "Điểm thi cao",
  "lớp 12 chưa giỏi", "không đủ điều kiện", "ngưỡng của Bộ", "và ngưỡng", "Ngành khác", "ngành mới", "tất cả các ngành",
  "Lưu video", "gửi cho bạn", "theo dõi Empire" (thiếu cụm nào thì hình dùng mốc dự phòng, lệch nhịp).
- Phụ đề đổi "Vi-ác / hát ét a / Vi-sát / hai không hai bảy" thành "V-ACT / HSA / V-SAT / 2027", và "Đại học Quốc gia" → "ĐHQG", "Thành phố Hồ Chí Minh" → "TP.HCM" (bảng `DISPLAY` trong `stage.js`).
  Đổi cách viết phiên âm thì sửa cả bảng này và `make_srt.py`.

## Các bước
1. Trong `project.json`, đổi khối `voice`, ví dụ:
   `{"provider": "studio", "name": "<giọng>", "style": "tiktok-viral", "rate": "+15%", "continuous": true, "pause": 0.35}`.
   Giọng phát hành phải có `rights_confirmed` (AGENTS.md mục Voice); giọng chỉ để thử thì gắn nhãn bản nháp.
2. `.venv\Scripts\python -m vidgen build projects/ulaw-2027-dgnl/project.json`
3. Mở `work/ulaw-2027-dgnl/build.json`, kiểm `scenes[].tts.provider` = `studio` ở **cả 8 cảnh** (vidgen âm thầm quay về Edge nếu studio lỗi).
4. `.venv\Scripts\python projects/ulaw-2027-dgnl/make_srt.py` (ghi `output/ulaw-2027-dgnl.srt` đúng chữ hiển thị).
5. `.venv\Scripts\python tools/mp4_sheet.py output/ulaw-2027-dgnl.mp4`, nghe lại: V-ACT, HSA, V-SAT, "2027", "lớp 12", "ngày 9 tháng 7", "ngày 10 tháng 7", "11 ngành".

## Cấm
- Không cắt, kéo giãn, ghép giọng mới lên file MP4 bản Edge. `output/ulaw-2027-dgnl.edge-tam.mp4` chỉ để duyệt hình, **không phải** khung thời gian.
  MP4 cuối chỉ tạo bằng `vidgen build`.
- Không dùng `scenes[].target_duration`.
- Không thêm số liệu ngoài Thông báo 1928/TB-ĐHL (không có chỉ tiêu, không có ngưỡng điểm V-ACT/HSA của ULAW).
