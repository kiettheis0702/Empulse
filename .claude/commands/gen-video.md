---
description: Tạo video MP4 có giọng đọc tiếng Việt, phụ đề động, motion graphics HTML tốc độ cao và tích hợp video AI (Higgsfield/fal.ai) từ ý tưởng, kịch bản hoặc link bài báo
argument-hint: [--template <nhóm/tên> | creative] [--aspect 9:16] [--voice hoaimy|namminh|gemini:Aoede] [--music none] [--quality max] <ý tưởng | kịch bản | URL>
---

Dùng skill `gen-video` (đọc `skills/gen-video/SKILL.md` trong thư mục gốc project này và làm đúng quy trình 0→7).
- Danh sách template: chạy `.venv\Scripts\python -m vidgen templates` (bao gồm `empire/vi-sao`, `kinetic/dan-koe`, `explainer/vox-grid`, `cinema/higgsfield-reel`).
- Nếu dùng dịch vụ trả phí (ảnh/video AI Higgsfield/fal.ai/OpenAI/Gemini): bắt buộc chạy `.venv\Scripts\python -m vidgen plan projects/<slug>/project.json` và xin phép người dùng trước khi build.
- Mọi loại cảnh và media: `skills/gen-video/references/project-schema.md`.

Yêu cầu của người dùng: $ARGUMENTS

Nếu không có đối số: hỏi người dùng muốn làm video về gì (một câu), rồi tiếp tục. Kết thúc bằng đường dẫn file MP4 và SRT.
