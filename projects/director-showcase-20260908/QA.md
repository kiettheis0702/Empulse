# Director showcase — bàn giao 08/09/2026

Đã xuất bốn MP4 dọc 1080×1920, H.264 30 fps; âm thanh AAC stereo 48 kHz. Có phụ đề đốt vào video và SRT riêng. Kết quả đo chi tiết trong `verification.json`.

## Kiểm tra hình

- Đã dựng preview trước khi xuất đầy đủ.
- Chụp 24 cảnh ở giây 1, giây 3 và gần cuối cảnh để kiểm tra xuất hiện chữ, hình và phụ đề.
- Đã sửa nhãn bị xếp dọc trên bảng trắng, rút ngắn chữ ở cột so sánh để tránh chạm icon, chỉnh nhãn cinematic và thay icon không có trong bộ cài.
- Ảnh tải đầy đủ; không phát hiện chữ tràn khung ở các mốc kiểm tra. Ảnh review và kiểm tra trình duyệt nằm trong `review/`.

## Kiểm tra file và trang xem

- Cả bốn file giải mã toàn bộ bằng ffmpeg không có lỗi; báo cáo build không có cảnh báo.
- Phụ đề có thứ tự thời gian hợp lệ và kết thúc trong thời lượng video.
- Mức âm trung bình từ −18.6 đến −17.9 dB; đỉnh âm từ −4.7 đến −2.6 dB.
- Trình duyệt đọc được cả bốn video đúng kích thước và thời lượng. Đã thử phát và chuyển video: video cũ tự dừng để không chồng tiếng.
- Trang xem: `../../output/director-showcase.html`. Máy chủ xem hiện tại chạy tại `http://127.0.0.1:8635/output/director-showcase.html`.

## Ghi chú sản xuất

Giọng Edge đọc liền toàn bộ kịch bản trước khi cắt theo cảnh; ảnh được tạo bằng ImageGen tích hợp. Mẫu cinematic sử dụng chuyển động pan/zoom trên ảnh tĩnh AI. Nhân vật công nghệ là hoạt hình theo template. Nhạc là ba bản tổng hợp trong dự án; bộ mẫu này chưa dùng nhạc TikTok.

Mỗi dự án có `project.json`, thư mục `media/` và `DIRECTOR.md` chứa kịch bản, treatment, storyboard, nguồn nội dung. Prompt ảnh được lưu trong `IMAGE_PROMPTS.md`.
