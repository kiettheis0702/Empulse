# Kiến trúc gói Python

Mũi tên `A → B` nghĩa là A được phép import B. Sơ đồ chỉ liệt kê các gói trong repo.

```text
studio_worker → vidgen, edit_studio, media_common (chỉ gọi bằng tiến trình con)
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
| `studio_worker` | `.venv` của repo | `studio_worker/tests/` | `edit` | `python -m studio_worker` |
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

## Studio và tiến trình video

Không gói nào import `studio_worker`. Chạy từ thư mục chứa mã và lấy `assets/` ở đó. Tham số `--repo` trỏ tới gốc dữ liệu. Máy chủ tìm Python trong `.venv` cạnh mã, rồi trong checkout chính của Git worktree. Đặt `STUDIO_WORKER_PYTHON` thành đường dẫn tuyệt đối tới Python của repo để chỉ định trực tiếp. Python ViVoice vẫn chạy máy chủ.

Các router dùng `request.app.state.worker`, `request.app.state.work_lane` và `request.app.state.sources` sau khi Studio khởi động. Các lệnh này đồng bộ, gọi trong route `def` hoặc qua `asyncio.to_thread`. Các router `create`, `edit`, `shorts`, `shelf` đã có tiền tố tương ứng `/v1/create`, `/v1/edit`, `/v1/edit/shorts`, `/v1/shelf`. Bốn module cùng tên bên worker đăng ký theo khóa duy nhất trong hai bảng.

- `Worker.call(method, **params)` gọi `METHODS[method](repo: Path, **params)` qua `python -m studio_worker serve --repo <gốc>`. Truyền cùng một mã phiên qua `session`, `session_id`, `slug`, `id` hoặc `owner` để tuần tự hóa. Các phiên khác nhau dùng chung bốn luồng. Kết quả tuần tự hóa được bằng JSON. `FileNotFoundError` hoặc `KeyError` trả 404, `from . import Conflict` cho 409, `ValueError` cho 422, lỗi còn lại 500. Thời gian chờ 60 giây. Không tự gửi lại lệnh bị mất phản hồi.
- `WorkLane.submit(kind, params, *, owner, title, cost="light", key=None) -> Job` gọi `JOBS[kind](repo: Path, report, **params) -> dict` qua `python -m studio_worker job <kind> <params.json> --repo <gốc>`. Gọi `report(stage, step=0, total=0, progress=None)` theo tiến độ thực, phần trăm từ 0 đến 100 hoặc null. Dùng `key` có tiền tố loại việc và phiên. Chỉ trả dữ liệu công khai trong kết quả, không trả đường dẫn, khóa hay tham số riêng.
- `GET /v1/work/jobs?owner=…&active=1` gọi `list(owner=None, active=False)`, trả mảng việc mới nhất trước. `GET /v1/work/jobs/{id}` gọi `get(jid)`. Hai lệnh POST với hậu tố `/cancel` và `/retry` gọi `cancel(jid)`, `retry(jid)`. Cả ba trả một Job. Thử lại tạo mã mới, giữ owner. Việc bị ngắt không tự chạy lại.
- `POST /v1/work/sources?name=<tên đã mã hóa>` nhận thân tệp nhị phân có Content-Length. `POST /v1/work/sources/link` nhận JSON `{"url":"…"}`. Tệp trên máy trả Source ngay, link HTTP(S) trả Job với `kind="fetch"` và khi xong `result.ref`. Tra `GET /v1/work/sources/{ref}` và hai đuôi `/media`, `/poster`. `Sources.resolve(ref) -> Path` chỉ dùng bên máy chủ. `Sources.register(path: Path, *, ref=None)` trả Source, truyền `ref="clip:<id>"` khi lập kho clip. `Sources.get(ref)` trả thông tin nguồn. Dùng mã ổn định riêng cho từng tệp. Kích thước nguồn tính bằng byte, thời lượng bằng giây.
