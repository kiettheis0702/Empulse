# Kiến trúc gói Python

Mũi tên `A → B` nghĩa là A được phép import B. Sơ đồ chỉ liệt kê các gói trong repo.

```text
studio_hub   → mọi gói bên dưới
edit_studio  → vidgen, media_common, voicecard
voice_studio → media_common, voicecard
vidgen       → media_common, voicecard
media_common → voicecard
voicecard    → chỉ thư viện chuẩn Python
```

- Quy tắc áp dụng cả trong hàm và thư mục test của từng gói. Các gói ngoài `voicecard` được dùng thư viện bên thứ ba.
- `voicecard` đọc thẻ, tra bí danh và chọn cấu hình. Mã giọng và bí danh dùng chung engine trên thẻ trừ khi người gọi chỉ định engine. `voice_studio` chuyển cấu hình này thành `SynthesisConfig`.
- `media_common` chứa các hàm dùng chung cho Whisper, bộ nhớ GPU, FFmpeg và tải video. `vidgen.catalog` quản lý tài nguyên dựng phim. Mã mới dùng trực tiếp các gói sở hữu chức năng này.
- Khi cần patch hoặc reload hằng số và hàm, thao tác tại module sở hữu (`media_common.*`, `voicecard.*`), không qua module xuất lại.
- Chạy từ thư mục gốc để cả hai môi trường Python tìm thấy các gói. `python -m vidgen ui` (bí danh `hub`) và `python -m edit_studio hub` gọi `python -m studio_hub` bằng chính trình thông dịch đang chạy. `media_common.proc` dùng Job Object trên Windows và chuyển tiếp SIGINT/SIGTERM trên POSIX.

Chạy `python -m pytest -q tests/test_import_boundaries.py` để kiểm tra import tĩnh, `__import__`, `builtins.__import__`, `importlib.import_module` (kể cả tên tương đối với gói viết trực tiếp) và mã Python của tiến trình Whisper. Tên module truyền qua biến nằm ngoài phạm vi kiểm tra. Các thư mục gốc `tools/`, `projects/` và `tests/` nằm ngoài sơ đồ. Riêng `tests/test_tts.py` phải dùng `voicecard` trực tiếp khi kiểm tra thẻ giọng.
