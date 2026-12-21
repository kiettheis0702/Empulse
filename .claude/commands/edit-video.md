---
description: Đạo diễn hậu kỳ video tự động kiểu TikTok (tải URL trực tiếp, Whisper GPU auto-sub chống ảo giác + đọc soát từ mượn, đảo cấu trúc hook phi tuyến, tự bám mặt 16:9->9:16, chữ 3D sau lưng người nói, B-roll split_top giữ mặt, thẻ đồ hoạ callouts, LUT .cube, 73 SFX 48kHz, so sánh A/B hoặc đẩy thẳng vào CapCut v9.6)
argument-hint: <đường-dẫn-video-hoặc-URL> [yêu cầu tự nhiên bằng tiếng Việt, hoặc để trống cho AI tự đạo diễn từ A-Z]
---

Đọc kỹ `skills/edit-video/SKILL.md` và dùng bộ máy `.venv\Scripts\python -m edit_studio` để thực hiện.

- Nếu người dùng đưa đường dẫn video hoặc link URL mà không chỉ định chi tiết kỹ thuật: chạy **Mục 0 — Chế Độ Đạo Diễn Tự Động (Autopilot 6 bước)** trong `skills/edit-video/SKILL.md` (`fetch` nếu là URL, xem `mosaic`, bóc sub bằng Whisper GPU Offline 0đ rồi AI đọc soát từ mượn chạy lại `sub --script`, tái cấu trúc Hook phi tuyến nếu cần, bật `--hook-behind` + `auto_focus` + B-roll `split_top` + thẻ `callouts`, phối 73 SFX Stereo 48kHz, xuất MP4 kèm `--qa-sheet` + `.review.html`, tự mở `.safezone.jpg` kiểm tra mắt và xuất `compare` A/B nếu có bản gốc đối chiếu).
- Nếu người dùng yêu cầu mở bàn dựng trực quan hoặc đẩy sang phần mềm dựng: dùng `edit_studio studio` hoặc `edit_studio export --format capcut --install-capcut` (`fcpxml` / `xml`).

Yêu cầu của người dùng: $ARGUMENTS
