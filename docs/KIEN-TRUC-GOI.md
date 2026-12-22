# Kiến trúc gói Python

Mũi tên `A → B` nghĩa là A được phép import B. Sơ đồ chỉ liệt kê các gói trong repo.

```text
studio_hub   → mọi gói bên dưới
studio_app   → voice_studio, media_common, voicecard
edit_studio  → vidgen, media_common, voicecard
voice_studio → media_common, voicecard
vidgen       → media_common, voicecard
media_common → voicecard
voicecard    → chỉ thư viện chuẩn Python
```

- Quy tắc áp dụng cả trong hàm và thư mục test của từng gói. Các gói ngoài `voicecard` được dùng thư viện bên thứ ba.
- `voicecard` đọc thẻ, tra bí danh và chọn cấu hình. Mã giọng và bí danh dùng chung engine trên thẻ trừ khi người gọi chỉ định engine. `voice_studio` chuyển cấu hình này thành `SynthesisConfig`.
- `media_common` chứa các hàm dùng chung cho Whisper, bộ nhớ GPU, FFmpeg và tải video. `vidgen.catalog` quản lý tài nguyên dựng phim. Mã mới dùng trực tiếp các gói sở hữu chức năng này.
- `vidgen.preprod` quản lý tiền kỳ và `vidgen.animatic` dựng bản nháp. Mặc định các trường liên kết trả về đường dẫn tệp. Hub truyền `inventory.file_url` và `inventory.vtt_url` cho `PreprodManager`, cùng `inventory.file_url` cho `check_local_voice_readiness` để tạo URL cho trình duyệt.
- Khi cần patch hoặc reload hằng số và hàm, thao tác tại module sở hữu (`media_common.*`, `voicecard.*`), không qua module xuất lại.
- Chạy từ thư mục gốc để cả hai môi trường Python tìm thấy các gói. `python -m vidgen ui` (bí danh `hub`) và `python -m edit_studio hub` gọi `python -m studio_hub` bằng chính trình thông dịch đang chạy. `media_common.proc` dùng Job Object trên Windows và chuyển tiếp SIGINT/SIGTERM trên POSIX.

Chạy `python -m pytest -q tests/test_import_boundaries.py` để kiểm tra import tĩnh, `__import__`, `builtins.__import__`, `importlib.import_module` (kể cả tên tương đối với gói viết trực tiếp) và mã Python của tiến trình Whisper. Tên module truyền qua biến nằm ngoài phạm vi kiểm tra. Các thư mục gốc `tools/`, `projects/` và `tests/` nằm ngoài sơ đồ. Riêng `vidgen/tests/test_tts.py` phải dùng `voicecard` trực tiếp khi kiểm tra thẻ giọng.

## Từng gói

| Gói | Venv | Thư mục test | Nhóm trong `pyproject.toml` | Lệnh chạy |
|---|---|---|---|---|
| `voicecard` | Cả hai venv | `tests/` (tương thích) | Không có, chỉ dùng thư viện chuẩn | thư viện |
| `media_common` | Cả hai venv | `media_common/tests/` | `media` | thư viện |
| `vidgen` | `.venv` của repo | `vidgen/tests/` | `vidgen` | `python -m vidgen` |
| `edit_studio` | `.venv` của repo | `edit_studio/tests/` | `edit` | `python -m edit_studio` |
| `studio_hub` | `.venv` của repo | `studio_hub/tests/` | `hub` | `python -m studio_hub` |
| `voice_studio` | `D:\AI\VoiceStudio\.venv` | `voice_studio/tests/` | `vivoice` | `python -m voice_studio` |
| `studio_app` | `D:\AI\VoiceStudio\.venv` | `studio_app/tests/` | `vivoice` | `python -m studio_app` |
| `web/` | Node 24 | `web/src/test/` | `web/package.json` | `npm ci`, `npm run build` trong `web/` |

Tính năng giao diện mới chỉ vào `web/` và `studio_app`. `studio_hub` chỉ sửa lỗi. Máy chủ `studio_app` tạo một ứng dụng riêng từ `voice_studio.server.create_app`, gắn chat, video, MCP và phục vụ `web/dist` tại `http://127.0.0.1:8010/studio/`. Lệnh `python -m voice_studio serve` chỉ chạy API giọng. `python -m voice_studio studio` và `ui` ở chế độ `next` gọi `python -m studio_app` qua `media_common.proc`.

`studio_app` dùng Python của ViVoice. Khi cần chạy `vidgen` hoặc `edit_studio`, gọi tiến trình con bằng Python của repo với `-X utf8`. Không import hai gói này vào venv ViVoice.

Test riêng nằm trong `<gói>/tests/` và tuân theo ranh giới import của gói. Thư mục `tests/` ở gốc chỉ chứa test xuyên gói về ranh giới import, tương thích thẻ giọng, khai báo thư viện và công cụ chạy test. `tests/test_package_deps.py` đối chiếu import với các nhóm thư viện. Nhóm `dev` chứa pytest. Các nhóm có đuôi `-extra` chứa thư viện tùy chọn.

Chạy từ thư mục gốc. Nếu worktree thiếu `.venv`, dùng Python của repo để gọi công cụ.

- `python tools/run_tests.py` chạy lần lượt tất cả các bộ, mặc định bỏ test tích hợp.
- `python tools/run_tests.py --list` liệt kê các bộ. Dùng `--package <tên>` để chọn một bộ, ví dụ `--package contracts` cho `tests/` ở gốc. Có thể lặp lại `--package`.
- `--integration` chỉ chạy test tích hợp. Đặt tham số pytest sau `--`, ví dụ `python tools/run_tests.py --package vidgen -- -k tts`.
- Bộ `web` chạy TypeScript và Vitest, hoặc build vào thư mục tạm và chạy Playwright khi có `--integration`. Tham số sau `--` chỉ dành cho pytest.
- Đặt `VOICE_STUDIO_PYTHON` để chọn trực tiếp Python của ViVoice hoặc `VOICE_STUDIO_ROOT` để đổi thư mục gốc. Công cụ báo `SKIP` khi thiếu Python của ViVoice, thiếu thư mục test hoặc không có test nào được chọn.
