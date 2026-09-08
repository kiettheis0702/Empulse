---
description: Tạo video MP4 có giọng đọc tiếng Việt, phụ đề và motion graphics từ ý tưởng, kịch bản hoặc link bài báo (kho template đa lĩnh vực, ảnh/video nền tự động)
argument-hint: [--template <nhóm/tên> | creative] [--aspect 9:16] [--voice hoaimy|namminh|gemini:Kore] [--music none] [--quality max] <ý tưởng | kịch bản | URL>
---

Dùng skill `gen-video` (đọc `skills/gen-video/SKILL.md` trong thư mục gốc project này và làm đúng quy trình 0→7).
Danh sách template: chạy `.venv\Scripts\python -m vidgen templates`. Mọi loại cảnh và media: `skills/gen-video/references/project-schema.md`.

Yêu cầu của người dùng: $ARGUMENTS

Nếu không có đối số: hỏi người dùng muốn làm video về gì (một câu), rồi tiếp tục. Kết thúc bằng đường dẫn file MP4 và SRT.
