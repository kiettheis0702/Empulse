# gen-video

Dự án này là công cụ tạo video có giọng đọc tiếng Việt từ ý tưởng / kịch bản / link bài báo (motion graphics HTML render bằng Chrome, không cần API trả phí).

Khi người dùng muốn tạo video (gõ "tạo video ...", "làm video từ bài này", "/gen-video ...", hoặc nhắc skill gen-video): dùng skill `gen-video` tại `.codex/skills/gen-video/SKILL.md` và làm đúng quy trình 0→7 trong đó.

Tóm tắt kỹ thuật:
- Python chạy bằng `.venv\Scripts\python` (Windows) hoặc `.venv/bin/python`. Lệnh chính: `python -m vidgen build projects/<slug>/project.json`.
- Schema project.json: `.codex/skills/gen-video/references/project-schema.md`. Cách viết kịch bản: `references/writing-script.md`. Viết template mới: `references/template-authoring.md`.
- Danh sách template: `python -m vidgen templates`. Kiểm tra môi trường: `python -m vidgen doctor`.
- Khi cần đọc link bài báo, dùng công cụ web của bạn; chỉ dùng số liệu có trong bài.
- `work/` và `output/` là file sinh ra, không sửa tay, không commit.
- Test: `python -m pytest -q -m "not integration"`.
- Bản gốc của skill nằm ở `skills/gen-video/`; `.codex/skills/` và `.claude/skills/` là bản sao, sửa bản gốc rồi copy.
