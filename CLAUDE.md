# gen-video

Dự án này là hệ thống AI tự đạo diễn & biên tập video TikTok/Shorts có giọng đọc tiếng Việt ngay trên máy: mặc định hoạt động ở chế độ **Bespoke AI Film Studio (`template: "bespoke"` — không gò bó template, tự do phối camera 3D, UI mockup, zine collage, kinetic typography, bản đồ, mô phỏng cho mọi chủ đề)**, đồng thời có kho 55+ template chuyên ngành, FFmpeg auto-editor, Beat-Sheet reverse-engineering và tích hợp tuỳ chọn AI Video Higgsfield / fal.ai.

Khi người dùng muốn tạo hoặc biên tập video (`/gen-video`, `/edit-video`, `/dissect-video`): đọc và làm theo `skills/gen-video/SKILL.md` (cùng `skills/gen-video/references/bespoke-director-guide.md` và `skills/higgsfield/SKILL.md` khi dùng Higgsfield AI), đồng thời tuân thủ đầy đủ `AGENTS.md`.

- Python chạy bằng `.venv\Scripts\python` (Windows) hoặc `.venv/bin/python`.
- Lệnh chính:
  - Khởi tạo project mới (mặc định `bespoke` tự do): `python -m vidgen scaffold <slug> [--mode bespoke|empire|simulation|kinetic|vox|cinema] --title "..."`
  - Kiểm tự động đè chữ–hình & vùng an toàn: `python -m vidgen qa projects/<slug>/project.json --widths 320,360,736`
  - Dựng từ kịch bản: `python -m vidgen build projects/<slug>/project.json` (`--preview`, `--scene <id>`, `--dry-run`)
  - Kiểm tra kế hoạch cache & chi phí API (không gọi mạng): `python -m vidgen plan projects/<slug>/project.json`
  - Dựng loạt biến thể mở đầu A/B: `python -m vidgen hooks projects/<slug>/project.json`
  - Tự động edit video quay thô (cắt khoảng lặng, punch-in, 9:16, phụ đề động): `python -m vidgen edit <video.mp4>`
  - Giải phẫu nhịp dựng video mẫu thành Beat Sheet: `python -m vidgen dissect <video.mp4>`
- Schema: `skills/gen-video/references/project-schema.md`. Nghiên cứu xu hướng 2026: `docs/NGHIEN-CUU-AI-VIDEO-2026.md`.
- Sửa skill trong `skills/` và command trong `commands/`, sau đó chạy `python tools/sync_skills.py` để đồng bộ sang `.claude/` và `.codex/`.
- Test nhanh: `python -m pytest -q -m "not integration"`.
- `work/` và `output/` là file sinh ra, không sửa tay. Không commit `work/`.
