# Cài Studio trên Windows

[Chạy một phim mẫu](../README.md#dựng-thử-tia-nắng-cuối-cùng) · [Chuyển từ máy cũ](#chuyển-từ-máy-cũ) · [Hướng dẫn giọng](../docs/VOICE-STUDIO-HUONG-DAN.md)

Dùng bộ cài đầy đủ khi bạn cần Studio và ViVoice. Để thử dựng một phim có nhạc trên máy hoặc thêm giọng Edge, làm theo [README](../README.md).

## Cài trên máy mới

Chuẩn bị Windows 11, Git, `winget` và khoảng 40 GB trống. Nên có GPU NVIDIA cho phần giọng. Chừa ít nhất 8 GiB RAM trống khi tạo hồ sơ VieNeu. Model được tải qua mạng. Cấu hình và thời gian tải phụ thuộc máy.

Nếu đã tải bản gọn, chạy `git sparse-checkout disable` ở thư mục gốc. Nếu chưa có repo, mở PowerShell và chạy hai lệnh sau.

```powershell
git clone --depth 1 https://github.com/kiettheis0702/gen-video.git
cd gen-video
```

Từ thư mục gốc, chạy bộ cài. Nếu chuyển từ máy cũ, đọc [cách dùng gói riêng](#chuyển-từ-máy-cũ) trước khi chạy.

```powershell
powershell -ExecutionPolicy Bypass -File setup\cai-may-moi.ps1
```

[Bộ cài](cai-may-moi.ps1) cài công cụ còn thiếu, tạo các môi trường Python và đặt biến môi trường người dùng. Nếu chưa có `VOICE_STUDIO_ROOT`, mặc định là `D:\AI\VoiceStudio` hoặc `C:\AI\VoiceStudio` khi không có ổ D. Dùng `-VoiceRoot "E:\AI\VoiceStudio"` để chọn ổ khác.

- **Cài đầy đủ** sẽ tạo các hồ sơ còn thiếu trong bộ 23 giọng từ model VieNeu trên máy. Giọng mới ở trạng thái nháp. Bản tạo lại có thể khác bản thu trước đó. Kiểm tra phát âm và quyền sử dụng trước khi đăng.
- **`-SkipVoice`** bỏ bước cài môi trường ViVoice, tải model, tạo hồ sơ và thử giọng. Nếu truyền `-Pack`, dữ liệu trong gói vẫn được khôi phục.
- **Cài mới** không chép ghi nhớ dự án hay quy tắc Claude/Codex vào tài khoản người dùng.

Mở lại PowerShell để nhận biến môi trường mới, nháy đúp [run_studio.bat](../run_studio.bat) rồi mở [Studio](http://127.0.0.1:8010/studio/). Tính năng trò chuyện cần một CLI như Claude Code, Codex hoặc Antigravity đã đăng nhập.

## Chuyển từ máy cũ

**Trên máy cũ**, chạy từ thư mục gốc. Dùng `--out` để giữ nhiều bản sao.

```powershell
.\.venv\Scripts\python.exe -X utf8 setup\transfer.py pack
```

Chép `output\chuyen-may\gen-video-goi-rieng.zip` bằng thiết bị lưu trữ riêng. Gói chứa hồ sơ giọng, tệp LoRA được tham chiếu, bản thu theo dự án, một số tư liệu hậu kỳ, ghi nhớ dự án và quy tắc Claude/Codex. Gói ZIP không mã hóa. Giữ ngoài Git và không đính kèm vào báo lỗi công khai.

Nếu chỉ cần hồ sơ giọng và cấu hình trợ lý, dùng `snapshot` thay cho `pack`. Đầu ra là `output\chuyen-may\gen-video-ho-so-rieng.zip`. Lệnh này không còn ghi dữ liệu vào `setup/`.

**Trên máy mới**, chỉ dùng gói từ nguồn tin cậy. Bộ cài khôi phục các tệp còn thiếu trước khi tạo giọng, giữ nguyên tệp đã có.

```powershell
powershell -ExecutionPolicy Bypass -File setup\cai-may-moi.ps1 -Pack "E:\gen-video-goi-rieng.zip"
```

Mặc định bộ cài bỏ qua ghi nhớ và quy tắc cá nhân trong gói. Để lấy cả phần đó, thêm `-RestoreAssistantSettings` vào lệnh cài. Nếu đã cài xong và chỉ muốn nhập thêm dữ liệu từ gói, chạy riêng [công cụ chuyển máy](transfer.py).

```powershell
.\.venv\Scripts\python.exe -X utf8 setup\transfer.py restore --pack "E:\gen-video-goi-rieng.zip" --assistant-settings
```

Gói cũ vẫn đọc được nhưng có thể thiếu các giọng từng lưu trong Git. Nếu cần đúng bản thu, tạo lại gói trên máy cũ từ kho giọng đang dùng. Khi chỉ thiếu bộ giọng mặc định, chạy `.\voice_studio\vs.ps1 bank import-presets --starter` sau khi cài ViVoice.

Chép riêng các video muốn giữ trong `output/` và `exports/`. Đăng nhập lại dịch vụ và đặt khóa API trên máy mới. Lịch sử trò chuyện không đi theo gói.
