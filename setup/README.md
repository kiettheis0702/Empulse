# Chuyển gen-video sang máy khác

Máy mới cần Windows 11, card NVIDIA để đọc giọng (máy cũ dùng RTX 5070 12 GB), RAM 32 GB nếu muốn dựng song song và khoảng 40 GB trống.

## Trên máy cũ

Git đã giữ mã nguồn, các project, skill, 23 giọng VieNeu được phép dùng, memory và quy tắc chung của Claude. Phần dưới đây không đưa lên git, nên hãy đóng gói rồi chép bằng USB hoặc ổ cứng:

```powershell
.\.venv\Scripts\python.exe setup\transfer.py pack
```

Lệnh tạo `output\chuyen-may\gen-video-goi-rieng.zip`, gồm giọng cô Mai, Vbee, `empire-nam`, các giọng chưa rõ quyền, file giọng của từng project và quy tắc chung của Codex.

## Trên máy mới

1. Cài Claude Code (và Codex nếu dùng), đăng nhập. Cài [Git](https://git-scm.com/download/win) và đăng nhập GitHub bằng tài khoản có quyền vào repo.
2. Mở PowerShell rồi chạy:

```powershell
git clone https://github.com/kiettheis0702/gen-video.git
cd gen-video
powershell -ExecutionPolicy Bypass -File setup\cai-may-moi.ps1 -Pack "E:\gen-video-goi-rieng.zip"
```

Bỏ `-Pack` nếu chưa có gói riêng. Có thể chạy lại lệnh này sau, các file đã có được giữ nguyên. Thêm `-VoiceRoot "E:\AI\VoiceStudio"` nếu muốn để model ở ổ khác.

3. Mở lại Claude Code trong thư mục `gen-video` và nhắn như trước, ví dụ: "làm video 45 giây về vì sao trời xanh, giọng Hải Đăng".

## Phải tự làm lại

- **Khóa API:** đặt lại `GEMINI_API_KEY`, `OPENAI_API_KEY` và khóa Higgsfield/fal.ai nếu dùng. Khóa không nằm trong git hay gói riêng.
- **Đăng nhập:** Claude, Codex, Colab, Google Drive `H:`.
- **Video đã xuất:** thư mục `output/` không nằm trong git. Chép tay nếu cần giữ.
- **Lịch sử chat:** không chuyển theo. Phần cần nhớ đã nằm trong memory.

## Cập nhật bản sao trong git

Khi thêm giọng được phép dùng hoặc memory mới trên máy cũ, chạy `.\.venv\Scripts\python.exe setup\transfer.py snapshot` rồi commit `setup/`.
