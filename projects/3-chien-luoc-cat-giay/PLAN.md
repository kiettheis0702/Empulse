# 3 chiến lược chiến tranh, bản cắt dán giấy 3D (Video 9, @dgnlqda.empireteam)

- **Yêu cầu (24/12/2026)**: làm nội dung Video 9 theo kiểu [skill cắt dán giấy](https://goldenseastudios.com/blog/skill-claude-lam-video-cat-dan-giay) để xem thử; giọng do Codex làm. Bản xanh quân đội cùng nội dung nằm ở `projects/3-chien-luoc`, hai bản dùng chung giọng.
- **Ý hình**: mỗi chiến lược là một tấm áp phích dán tường. Thất bại thì bị bàn tay xé, lộ lỗ thủng đỏ hình Việt Nam (có Hoàng Sa, Trường Sa), máy quay lao qua lỗ sang chiến lược sau. Khung đầu là lỗ thủng, khung cuối mảnh bản đồ cờ đỏ sao vàng rơi khớp vào lỗ.
- **Màu**: giấy báo đen trắng + một màu đỏ. Chỉ bản đồ và vương miện có màu. **Chữ**: cắt rời từng con (Palatino, Times, Be Vietnam Pro, Bahnschrift, Segoe UI Black, Lalezar), phụ đề là dải giấy cắt.
- **Chuyển động**: giấy nhảy 15 hình/giây, máy quay mượt 30 hình/giây, không cắt cảnh.
- **Mỗi chiến lược 6 trạm**: áp phích → tổng thống → bản chất → lực lượng chủ yếu → âm mưu → thủ đoạn → về áp phích dán thắng lợi → xé.
- **Trang giấy báo ở nền** in đúng lời của tài liệu, không giả báo thật. Ảnh: `nguon-anh.json`, phạm vi công cộng. Không xé hay làm biến dạng ảnh chân dung.
- **Engine**: `web/engine.js`, `scripts/{collage,commons}.py`, `hand.png` từ skill `paper-collage-film` của @Aygramm_ (dùng cho phim của mình được, không bán lại skill); three.js giấy phép MIT.
- **Vùng an toàn**: x 72–890, y 306–1400, phụ đề hết ở y 1380.
- **Dựng**: `python scripts/prep.py` (giấy) → `bash build.sh final`. Soi: `VOICE=final python scripts/render.py stills ra.jpg "0,12.5"`. Python: `work/3-chien-luoc-cat-giay/venv` (rembg, opencv, playwright).
