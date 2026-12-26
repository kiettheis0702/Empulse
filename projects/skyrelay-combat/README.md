# Skyrelay Combat · H3 Ref2VA INT8

1. Tải **combat-input.zip** nguyên gói lên **MyDrive/skyrelay-combat/**. Chỉ dùng gói tin cậy vì notebook chạy mã Python bên trong.
2. Mở **combat-h3.ipynb** bằng Google Colab. Chọn A100, tắt High-RAM và kiểm tra giá CU trước khi bấm chạy ô duy nhất. Cho phép gắn Drive.
3. Mở **MyDrive/skyrelay-combat/out/** để xem MP4, bảng 32 khung, dải khung 100–130 và **run-log.json**. Mỗi clip dài 8 giây ở 24 fps, 864×480. Kiểm tra mục Manage sessions sau khi chạy.

Phiên cần CUDA của PyTorch từ 13.0, 60 GB trống trên máy và 1 GB trên Drive. Khi chuẩn bị lỗi, máy chờ tối đa 10 phút và vẫn có thể tính CU. Phiên dừng khi hết việc, treo 15 phút hoặc gần mốc 120 phút để đồng bộ Drive. Tiến trình dự phòng yêu cầu ngắt ở phút 120.

Chạy lại cùng gói sẽ bỏ qua MP4 hợp lệ theo tên job. Khi đổi ảnh, prompt hoặc bộ LoRA, đổi tên thư mục **out** cũ trước để tránh dùng lẫn kết quả.

## Đóng gói lại từ thư mục gốc dự án

Chạy `.venv\Scripts\python projects/skyrelay-combat/pack.py`. Cần đủ ba PNG ngang, prompt và Sakuga trong `research/anime-fight-2026-12-22/combat/`. Công cụ chỉ đọc phần đầu checkpoint INT8 qua mạng. Tùy chọn `--without-sakuga` đổi job 2, 4, 6 sang H3 Anime 0,65 với ba seed 12221244–12221246. Phiên 1 không tải ControlNet.
