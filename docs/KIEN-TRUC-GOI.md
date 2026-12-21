# Kiến trúc gói Python

Mũi tên `A → B` nghĩa là A được phép import B. Sơ đồ chỉ liệt kê các gói trong repo.

```text
studio_hub   → mọi gói bên dưới
edit_studio  → vidgen, media_common, voicecard
voice_studio → media_common, voicecard
vidgen       → voicecard
media_common → voicecard
voicecard    → chỉ thư viện chuẩn Python
```

- Quy tắc áp dụng cả trong hàm và thư mục test của từng gói. Các gói ngoài `voicecard` được dùng thư viện bên thứ ba.
- `voicecard` đọc thẻ, tra bí danh và chọn cấu hình. Mã giọng và bí danh dùng chung engine trên thẻ trừ khi người gọi chỉ định engine. `voice_studio` chuyển cấu hình này thành `SynthesisConfig`.
- `media_common` chứa các hàm dùng chung cho Whisper, bộ nhớ GPU, FFmpeg và tải video. `vidgen.catalog` quản lý tài nguyên dựng phim. Mã mới dùng trực tiếp các gói sở hữu chức năng này.
- Chạy từ thư mục gốc để cả hai môi trường Python tìm thấy các gói. `python -m vidgen ui` (bí danh `hub`) gọi `python -m studio_hub` bằng chính trình thông dịch đang chạy.

Chạy `python -m pytest -q tests/test_import_boundaries.py` để kiểm tra import tĩnh, lời gọi `importlib.import_module` có tên gói viết trực tiếp và mã Python của tiến trình Whisper. Các thư mục gốc `tools/`, `projects/` và `tests/` nằm ngoài sơ đồ. Riêng `tests/test_tts.py` phải dùng `voicecard` trực tiếp khi kiểm tra thẻ giọng.
