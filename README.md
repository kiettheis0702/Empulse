# gen-video

**Dựng video có giọng đọc tiếng Việt, từ kịch bản đến MP4 và phụ đề.** Bạn có thể bắt đầu bằng một ý tưởng trong Studio Chat, viết từng cảnh trong `project.json` hoặc đưa video đã quay vào Edit Studio để cắt và lồng tiếng.

[Bắt đầu](#bắt-đầu) · [Studio Chat](#studio-chat) · [Dựng video](#dựng-video) · [Hậu kỳ](#hậu-kỳ) · [Kho video](#kho-video) · [Tài liệu](#tài-liệu)

## Chọn công cụ

| Bạn muốn làm gì? | Mở ở đâu trên Windows? | Môi trường |
| --- | --- | --- |
| Viết kịch bản, sửa cảnh qua trò chuyện và theo dõi lần dựng | [Studio Chat](#studio-chat) · `127.0.0.1:8010/studio/` | ViVoice và một CLI hỗ trợ chat |
| Xem dự án, tài nguyên và công cụ dựng | [run_studio_hub.bat](run_studio_hub.bat) · `127.0.0.1:8888` | Python của repo |
| Chọn giọng, kiểm lời đọc và lồng tiếng | [ViVoice Studio](run_studio.bat) · `127.0.0.1:8010/studio/` | Python riêng của ViVoice |
| Tìm video đã xuất và các phiên bản trước | [Kho video.cmd](Kho%20video.cmd) | Python của repo |

Các liên kết `.bat` và `.cmd` trên GitHub mở mã nguồn. Sau khi tải repo, nháy đúp tệp tương ứng trên máy.

## Bắt đầu

Cài **Python 3.10+**, **FFmpeg** kèm `ffprobe` trong `PATH` và **Chrome** hoặc **Edge**. Các lệnh dưới đây dùng PowerShell ở thư mục gốc. Trên macOS và Linux, thay `.\.venv\Scripts\python.exe` bằng `.venv/bin/python` khi chạy phần dựng video.

```powershell
git clone --depth 1 https://github.com/kiettheis0702/gen-video.git
cd gen-video
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m vidgen doctor
.\.venv\Scripts\python.exe -m vidgen plan projects/sample-tech-dark/project.json
```

Nếu đã có repo, bắt đầu ở bước tạo môi trường. Nếu `doctor` báo thiếu phông hoặc tài nguyên dùng chung, chạy `.\.venv\Scripts\python.exe -m vidgen setup`.

Lệnh `plan` đọc [dự án mẫu](projects/sample-tech-dark/project.json) và cho biết sáu cảnh sẽ dùng giọng nào, tài nguyên nào đã có và dịch vụ nào dự kiến được gọi. Lệnh này chạy ngoại tuyến. Bạn cũng có thể dùng `vidgen build … --dry-run` để xem cùng kế hoạch.

> **Chi phí và dữ liệu.** Bản xem trước có thể gọi dịch vụ tạo giọng, ảnh hoặc video. Xem kế hoạch và xác nhận chi phí trước khi dựng. Các dịch vụ trực tuyến có thể nhận nội dung kịch bản hoặc tệp đầu vào. Giữ khóa API trong cấu hình cục bộ và chỉ dùng giọng, hình ảnh, âm nhạc có quyền sử dụng phù hợp.

## Studio Chat

Studio Chat dùng [môi trường riêng của ViVoice](docs/VOICE-STUDIO-HUONG-DAN.md). Bộ thư viện trong `requirements.txt` ở gốc phục vụ phần dựng, hậu kỳ và Studio Hub. Giao diện web đã được đóng gói sẵn trong [web/dist](web/dist).

Nếu cài trên máy khác, xem [các nhóm thư viện](docs/KIEN-TRUC-GOI.md) trước. [Danh sách phiên bản ViVoice](voice_studio/requirements-lock.txt) có đường dẫn VoxCPM cục bộ và bản Torch dành cho cấu hình cụ thể. Hãy kiểm tra hai mục này trước khi cài trên máy mới.

Trên máy Windows dùng cấu hình mặc định của dự án, chạy từ thư mục gốc sau khi đã cài và đăng nhập ít nhất một trong các CLI Claude Code (`claude`), Codex (`codex`) hoặc Antigravity (`agy`).

```powershell
& "D:\AI\VoiceStudio\.venv\Scripts\python.exe" -m studio_app
```

Bạn cũng có thể nháy đúp [run_studio.bat](run_studio.bat). Nếu Studio đã chạy, lệnh mở lại trang của phiên hiện tại.

Mở [Studio Chat](http://127.0.0.1:8010/studio/), chọn **Trò chuyện** và chọn công cụ đã cài. Có thể bắt đầu bằng yêu cầu sau.

> Viết kịch bản video dọc 45 giây giải thích vì sao bầu trời màu xanh. Chia thành sáu cảnh, mô tả chuyển động và lời đọc từng cảnh. Cho tôi xem kế hoạch trước khi dựng.

Tài khoản của công cụ chat quyết định hạn mức sử dụng. Khi Studio hỏi quyền chạy lệnh hoặc sửa tệp, kiểm tra nội dung và đường dẫn trước khi duyệt.

## Dựng video

Dự án [sample-tech-dark](projects/sample-tech-dark) dùng giọng Edge và cần kết nối mạng khi chưa có âm thanh trong bộ nhớ đệm. Sau khi xem kế hoạch, thử dựng bản xem trước và kiểm bố cục ở ba độ rộng.

```powershell
.\.venv\Scripts\python.exe -m vidgen build projects/sample-tech-dark/project.json --preview
.\.venv\Scripts\python.exe -m vidgen qa projects/sample-tech-dark/project.json --widths 320,360,736
```

Mở `output/sample-tech-dark.preview.mp4` để xem chuyển cảnh và nghe giọng. Khi đã duyệt, chạy lại lệnh `build` bỏ `--preview` để xuất `output/sample-tech-dark.mp4` và `output/sample-tech-dark.srt`.

### Tạo dự án riêng

- Đặt lời đọc và danh sách cảnh trong `projects/<slug>/project.json` theo [cấu trúc dự án](skills/gen-video/references/project-schema.md). Dùng một mã `slug` riêng cho mỗi video.
- Với phong cách tự thiết kế, chọn `"template": "bespoke"` và viết `film.js`. Xem [ví dụ về bầu trời](projects/thu-bau-troi-xanh) và [hướng dẫn dựng từng cảnh](skills/gen-video/references/bespoke-director-guide.md).
- Khi muốn dùng mẫu có sẵn, xem [danh mục theo chủ đề](docs/TEMPLATES.md) hoặc chạy `.\.venv\Scripts\python.exe -m vidgen templates`.

### Kiểm lời đọc với ViVoice

Dùng `.\voice_studio\vs.ps1 voices` để lấy mã giọng đã cài. Ví dụ sau kiểm tra lời đọc trước khi tổng hợp trên máy đã có giọng `empire-nam`. Thay mã giọng cho phù hợp với kho trên máy.

```powershell
.\voice_studio\vs.ps1 lint-script empire-nam projects/thu-bau-troi-xanh/project.json
```

Khai báo cách đọc riêng bằng `voice.terms` hoặc chọn gói thuật ngữ qua `voice.packs`. Khi có lỗi, sửa câu được báo và kiểm tra lại. Nghe duyệt bản thu trước khi đăng, đặc biệt ở các đoạn chuyển giữa tiếng Việt và tiếng Anh.

## Hậu kỳ

Chép video nguồn vào `input/`, ví dụ `input/bai-giang.mp4`. Lưu phương án cắt để có thể xem lại và chỉnh trước khi xuất.

```powershell
.\.venv\Scripts\python.exe -m edit_studio plan input/bai-giang.mp4 --out work/bai-giang/edit-project.json
.\.venv\Scripts\python.exe -m edit_studio render work/bai-giang/edit-project.json --preview --qa-sheet --out output/bai-giang.preview.mp4
```

Với video cần giữ nguyên thời điểm xuất hiện chữ hoặc hiệu ứng, lập [bảng lời đọc theo mốc thời gian](projects/english9-motion/mai_motion_cues.json). Chạy `.\voice_studio\vs.ps1 dub cues.json --audit-only` để kiểm tra trước khi lồng tiếng. Xem [hướng dẫn ViVoice](docs/VOICE-STUDIO-HUONG-DAN.md) để chọn giọng và ghép âm thanh.

## Kho video

Nháy đúp **[Kho video.cmd](Kho%20video.cmd)** hoặc chạy `.\.venv\Scripts\python.exe -m media_common.video_library --open`. Kho quét `output/` và `exports/`, nhóm các phiên bản theo dự án và cho tìm theo tên video hoặc tên giọng.

- **Mới nhất** hiển thị một bản mỗi dự án theo thời gian sửa tệp. Trạng thái duyệt đăng cần được kiểm tra riêng.
- **Theo dự án** giữ các phiên bản có tên khác nhau. Dùng hậu tố `.v1`, `.v2`, `.preview` hoặc `.draft` để tránh ghi đè.
- Các tệp trong kho có thể là liên kết cứng đến bản gốc. Sao chép ra ngoài trước khi chỉnh sửa.

## Tài liệu

| Chủ đề | Tài liệu |
| --- | --- |
| Vận hành | [Cẩm nang sử dụng](HUONG-DAN-SU-DUNG.md) · [Hướng dẫn ViVoice](docs/VOICE-STUDIO-HUONG-DAN.md) · [Căn thời gian phụ đề](docs/VOICE-ALIGNMENT-AUDIT.md) |
| Làm video cùng trợ lý | [Dựng mới](skills/gen-video/SKILL.md) · [Hậu kỳ](skills/edit-video/SKILL.md) · [Mai Tiếng Anh](skills/mai-tieng-anh-video/SKILL.md) |
| Công cụ dựng | [Viết mẫu](skills/gen-video/references/template-authoring.md) · [Remotion](docs/REMOTION.md) · [Kiến trúc Edit Studio](docs/EDIT-VIDEO-ARCHITECTURE-2026.md) |
| Phát triển | [Kiến trúc Python](docs/KIEN-TRUC-GOI.md) · [Giao diện web](web/README.md) · [Quy ước dự án](AGENTS.md) |

## Phát triển và kiểm thử

Chạy các bộ kiểm thử từ gốc repo. Công cụ chọn môi trường Python tương ứng cho từng gói, bỏ qua kiểm thử tích hợp theo mặc định và báo `SKIP` nếu thiếu môi trường ViVoice.

```powershell
.\.venv\Scripts\python.exe tools/run_tests.py
.\.venv\Scripts\python.exe -m pytest -q tests/test_import_boundaries.py
```

Sửa skill gốc trong `skills/` và lệnh trong `commands/`, sau đó chạy `.\.venv\Scripts\python.exe tools/sync_skills.py` để cập nhật các bản dùng cho trợ lý.

Git lưu mã nguồn, dự án, tài nguyên dựng và bản web đóng gói. Tệp đầu vào riêng, bản thu giọng, dữ liệu tạm và video xuất nằm trên máy. Bản sao mới có thể cần bổ sung các tệp này trước khi dựng lại một dự án cụ thể. Xem [quy tắc loại trừ](.gitignore) và [bộ video mẫu đã lưu trong lịch sử](docs/PRODUCTION-STATUS.md).
