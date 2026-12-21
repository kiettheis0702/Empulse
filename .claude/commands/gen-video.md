---
description: Tạo video MP4 có giọng đọc tiếng Việt, phụ đề động, Bespoke AI Film Studio không gò bó template (camera 3D, UI mockup, collage, kinetic type, mô phỏng) và tích hợp video AI (Higgsfield/fal.ai) cho bất kỳ chủ đề nào
argument-hint: [--template <nhóm/tên> | bespoke | creative] [--aspect 9:16] [--voice hoaimy|namminh|gemini:Aoede] [--music none] [--quality max] <ý tưởng | kịch bản | URL>
---

Dùng skill `gen-video` (đọc `skills/gen-video/SKILL.md` và `skills/gen-video/references/bespoke-director-guide.md` trong thư mục gốc project này).
- **Mặc định khi người dùng không chỉ định `--template`**: dùng **`template: "bespoke"`** (`projects/<slug>/film.js`) để tự do thiết kế ngôn ngữ hình ảnh, camera 3D, giao diện UI, collage đa chất liệu và chuyển cảnh tối ưu nhất cho nội dung — không bị gò bó vào khuôn template cố định.
- Khi người dùng yêu cầu template cụ thể: xem `.venv\Scripts\python -m vidgen templates` (`bespoke`, `empire/vi-sao`, `kinetic/dan-koe`, `explainer/vox-grid`, `cinema/higgsfield-reel`, ...).
- Bắt buộc chạy `.venv\Scripts\python -m vidgen qa projects/<slug>/project.json --widths 320,360,736` đạt `QA OK` trước khi xuất bản; nếu dùng dịch vụ trả phí (Higgsfield/fal.ai/OpenAI/Gemini), chạy `vidgen plan` và xin phép trước.

Yêu cầu của người dùng: $ARGUMENTS

Nếu không có đối số: hỏi người dùng muốn làm video về gì (một câu), rồi tiếp tục. Kết thúc bằng đường dẫn file MP4 và SRT.
