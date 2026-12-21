# Giao Codex: train LoRA cô Mai trên Colab (lượt C), kèm 2 lượt Adam

Ngày: 19/11/2026 · Dự án `gen-video` (`voice_studio`) · Tiếp nối [`CODEX-TASK-CLONE-CO-MAI-2026-11-19.md`](CODEX-TASK-CLONE-CO-MAI-2026-11-19.md)

> **Không dùng file này nữa (19/11 tối).** Làm theo [`CODEX-TASK-CO-MAI-LORA-C-D-2026-11-19.md`](CODEX-TASK-CO-MAI-LORA-C-D-2026-11-19.md): vẫn có lượt C, thêm lượt D (thêm nguồn) và bước chấm độ liền mạch trên máy.

## 0. Những gì đã xong, không làm lại

| Pha | Trạng thái |
|---|---|
| 1. Audio 7 buổi | Codex đã lấy xong (`D:\AI\VoiceStudio\sources\co-mai\`) |
| 2. Clone ngắn | Giọng `co-mai` đã được Claude tạo lại (bản 3): mẫu mồi đủ dải, lời tiếng Việt thuần. Không enroll lại |
| 3. Dữ liệu hướng dài | Claude đã chạy lại sau khi sửa bộ lọc. Gói mới đạt ngưỡng 20 phút |

Gói dùng cho lượt C: `D:\AI\VoiceStudio\loras\lora_dataset_co-mai-lora.zip` (236 MB).
- 23,14 phút giọng cô (180 câu, 6 buổi; bỏ buổi Chủ đề 19 vì file chỉ 32 kbps), cộng 32 câu tiếng Anh pha kèm.
- Train 194 / val 18.
- Lịch: 250 step = 10 epoch, lưu checkpoint mỗi 25 step, warmup 25.

Bản 11 phút cũ của Codex được cất ở `D:\AI\VoiceStudio\loras\co-mai-codex-11min\`. **Không dùng bản này.**

## 1. Điều kiện trước: đăng nhập Colab

Lần trước Colab CLI 0.8.0 trên WSL đòi xác thực OAuth nên chưa chạy được lượt nào. Chọn một trong hai cách:
- **Cách 1:** chạy lệnh xác thực của Colab CLI, đưa đường link cho người dùng tự đăng nhập và cấp quyền, rồi chờ. Codex không tự nhập mật khẩu hay mã.
- **Cách 2:** dùng giao diện web Colab trong phiên trình duyệt đã đăng nhập sẵn (phiên Codex đã dùng để đọc số dư 462,71 CU). Upload notebook và zip, chọn GPU, chạy từng ô.

Gặp màn đăng nhập Google, CAPTCHA hoặc xác minh 2 bước thì dừng và báo người dùng.

## 2. Thứ tự chạy

Chung một runtime: **Adam A → cô Mai C → Adam B**. Làm đúng mục 1–4 của [`CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md`](CODEX-TASK-LORA-ADAM-TEST-2026-11-18.md), gồm runtime L4/A100 (không T4), các ô cần chạy, cách cất kết quả và cách xử lý lỗi. Giữa các lượt phải cất kết quả theo mục 3.3 của file đó.

Riêng lượt C:
- Zip: `D:\AI\VoiceStudio\loras\lora_dataset_co-mai-lora.zip`. Nếu upload qua trình duyệt chậm, đặt lên Google Drive rồi dùng `MOUNT_GOOGLE_DRIVE = True`.
- Log ô 3 phải có `📅 Lịch train: 250 steps = 10 epoch, lưu checkpoint mỗi 25 steps` và `⚙️ lr=0.0001 dropout=0.0 r=32`. Sai thì dừng và báo.
- Thư mục cất trên Colab: `/content/results/C`.
- Mang về: `D:\AI\VoiceStudio\outputs\lora-co-mai\`, cùng danh sách file như lượt A.

Nếu thời gian chỉ đủ một lượt thì chạy **C trước**.

## 3. Không được làm

- Không sửa YAML, trừ cách xử lý OOM ở mục 3.4 của file Adam. Không sửa logic chấm.
- Không mở `answer_key.json`, không tự nghe để chấm.
- Không cài LoRA vào `D:\AI\VoiceStudio\loras\co-mai\`.
- Không commit, không chép audio vào repo.

## 4. Báo cáo

- Adam: `D:\AI\VoiceStudio\outputs\lora-adam-test\BAO-CAO-CODEX.md`, theo mẫu mục 5 của file Adam.
- Cô Mai: `D:\AI\VoiceStudio\outputs\lora-co-mai\BAO-CAO-CODEX.md`, cùng mẫu, đặt tiêu đề "Lượt C (cô Mai, 23 phút)".

Chép số nguyên văn từ log, không diễn giải chất lượng. Ghi rõ đã dùng cách đăng nhập nào ở mục 1.
