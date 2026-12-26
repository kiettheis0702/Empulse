# Đóng góp cho Vidempire

Bắt đầu từ [một phim mẫu](README.md) hoặc [bản đồ tài liệu](docs/README.md). Khi làm việc trên nhiều gói, dùng bản đầy đủ của repo. Nếu đã tải bản gọn, chạy `git sparse-checkout disable`.

## Chọn nơi sửa

| Phần việc | Mã và hướng dẫn |
| --- | --- |
| Lập kế hoạch, dựng hình, căn lời | [vidgen](vidgen/) và [cấu trúc dự án](skills/gen-video/references/project-schema.md) |
| Giọng, thẻ giọng và lồng tiếng | [voice_studio](voice_studio/) và [voicecard](voicecard/) |
| Cắt clip và xuất sang phần mềm dựng | [edit_studio](edit_studio/) |
| Giao diện và API Studio | [web](web/README.md) và [studio_app](studio_app/). Giữ `studio_hub/` cho sửa lỗi. |
| Hướng dẫn trợ lý | Sửa `skills/` và `commands/` rồi chạy `python tools/sync_skills.py`. |

## Kiểm tra trước khi gửi

Chạy từ gốc repo bằng Python của dự án. Ví dụ dưới đây dùng PowerShell.

```powershell
$py = ".\.venv\Scripts\python.exe"
& $py -X utf8 -m pytest -q tests
& $py -X utf8 tools/run_tests.py --package vidgen
& $py -X utf8 -m vidgen plan projects/tia-nang-cuoi-v2/project.json
```

Thay `vidgen` bằng gói vừa sửa. Bộ chạy chọn môi trường theo [kiến trúc gói](docs/KIEN-TRUC-GOI.md). Kiểm tra dòng `SKIP` nếu thiếu môi trường. Khi thay đổi import, chạy cả `tests/test_import_boundaries.py` trong bộ `tests`.

Với Studio, dùng Node 24. Chạy `npm ci` trong `web/`, sau đó chạy từ gốc repo.

```powershell
& $py -X utf8 tools/run_tests.py --package web
& $py -X utf8 tools/run_tests.py --package web --integration
```

Hai bộ kiểm thử web dùng một worker. Khi thay đổi giao diện, chạy `npm run build` trong `web/` và gửi kèm `web/dist/` để người dùng có thể mở Studio mà không cài Node.

[CI](.github/workflows/ci.yml) kiểm tra các gói Python và tệp theo dõi, dựng rồi giải mã phim mẫu có nhạc, biên dịch và kiểm thử đơn vị web. Giữ các khối lệnh trong [README tiếng Việt](README.md) và [tiếng Anh](README.en.md) giống nhau. Khi thay đổi tính năng có sử dụng GPU, dịch vụ ngoài hoặc giao diện, kiểm tra riêng những phần bị ảnh hưởng.

## Dữ liệu đưa lên Git

- Dùng ví dụ nhỏ có nguồn rõ ràng. Với tài nguyên tự tạo lại được, ghi lệnh tạo và giữ đầu vào cần thiết.
- Giữ khóa, bản thu riêng, ghi nhớ trợ lý, gói chuyển máy và video xuất ở ngoài Git. Đọc [hướng dẫn chuyển máy](setup/README.md) nếu cần sao lưu.
- Trước khi gửi, kiểm tra `git status --short`, `git diff --cached --stat` và `git diff --cached --check`. Chỉ chọn tệp liên quan tới thay đổi.
- Báo lỗi bằng các bước tái hiện, kết quả mong đợi, kết quả thực tế và phiên bản môi trường. Loại thông tin tài khoản, đường dẫn riêng và nội dung chưa công bố khỏi log hoặc hình chụp.
