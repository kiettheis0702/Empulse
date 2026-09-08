# gen-video

Dự án này là công cụ tạo video có giọng đọc từ ý tưởng/kịch bản/link bài báo. Khi người dùng muốn tạo video
(hoặc gõ `/gen-video`), đọc và làm theo `skills/gen-video/SKILL.md`.

- Python chạy bằng `.venv\Scripts\python` (Windows) hoặc `.venv/bin/python`. Lệnh chính: `python -m vidgen build projects/<slug>/project.json`.
- Schema project.json: `skills/gen-video/references/project-schema.md`. Cách viết kịch bản: `references/writing-script.md`.
- Template mới đặt trong `templates/<nhóm>/<tên>/template.html` + `template.json`; hợp đồng runtime trong `references/creative-contract.md`.
- Test: `python -m pytest -q -m "not integration"` (nhanh) hoặc `-q` đầy đủ (gọi edge-tts thật).
- `work/` và `output/` là file sinh ra, không sửa tay. Không commit `work/`.
