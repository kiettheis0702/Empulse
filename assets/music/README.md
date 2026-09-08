# Nhạc nền

Bỏ file .mp3 / .wav / .m4a vào đây. Pipeline chọn nhạc theo `music.file` trong project.json:

- `"auto"` (mặc định): ưu tiên file có tên chứa mood của template (`calm`, `news`, `tech`), nếu không có thì chọn theo slug.
- `"ten-file.mp3"`: dùng đúng file này.
- `"none"`: không nhạc.

Nhạc được lặp cho đủ thời lượng, hạ nhỏ tự động khi có giọng đọc (sidechain ducking) và fade cuối video.

`python -m vidgen music` tạo 3 file tổng hợp đơn giản (`calm-synth`, `news-synth`, `tech-synth`) để có nhạc ngay.
Nên thay bằng nhạc CC0 chất lượng cao, ví dụ từ Pixabay Music, Free Music Archive (CC0) hoặc YouTube Audio Library,
đặt tên theo mood: `calm-piano.mp3`, `news-pulse.mp3`, `tech-upbeat.mp3`.
