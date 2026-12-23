# gen-video

Tính năng giao diện Studio mới chỉ thêm vào `web/` và `studio_app/`. `studio_hub/` chỉ sửa lỗi. Mở Studio bằng `run_studio.bat` hoặc Python của ViVoice với `-m studio_app` (mặc định `http://127.0.0.1:8010/studio/`). Chạy `python tools/run_tests.py --package web`, thêm `--integration` cho Playwright.

Dự án này là hệ thống AI tự đạo diễn & biên tập video TikTok/Shorts có giọng đọc tiếng Việt ngay trên máy: mặc định hoạt động ở chế độ **Bespoke AI Film Studio (`template: "bespoke"` — không gò bó template, tự do phối camera 3D, UI mockup, zine collage, kinetic typography, bản đồ, mô phỏng cho mọi chủ đề)**, đồng thời có kho 55+ template chuyên ngành, FFmpeg auto-editor, Beat-Sheet reverse-engineering và tích hợp tuỳ chọn AI Video Higgsfield / fal.ai.

Khi người dùng muốn tạo hoặc biên tập video (`/gen-video`, `/edit-video`, `/dissect-video`): đọc và làm theo `skills/gen-video/SKILL.md` (cùng `skills/gen-video/references/bespoke-director-guide.md` và `skills/higgsfield/SKILL.md` khi dùng Higgsfield AI), đồng thời tuân thủ đầy đủ `AGENTS.md`.

- Python chạy bằng `.venv\Scripts\python` (Windows) hoặc `.venv/bin/python`.
- Lệnh chính:
  - Khởi tạo project mới (mặc định `bespoke` tự do): `python -m vidgen scaffold <slug> [--mode bespoke|empire|simulation|kinetic|vox|cinema] --title "..."`
  - Kiểm tự động đè chữ–hình & vùng an toàn: `python -m vidgen qa projects/<slug>/project.json --widths 320,360,736`
  - Dựng từ kịch bản: `python -m vidgen build projects/<slug>/project.json` (`--preview`, `--scene <id>`, `--dry-run`)
  - Kiểm tra kế hoạch cache & chi phí API (không gọi mạng): `python -m vidgen plan projects/<slug>/project.json`
  - Dựng loạt biến thể mở đầu A/B: `python -m vidgen hooks projects/<slug>/project.json`
  - Tự động edit & đạo diễn hậu kỳ video quay thô hoặc URL (`fetch` TikTok/Shorts/YouTube, auto-sub Whisper GPU chống ảo giác + đọc soát `sub --script`, đảo Hook phi tuyến, `auto_focus` bám mặt `16:9->9:16`, `--hook-behind`, B-roll `split_top` giữ mặt, thẻ `callouts`, bộ Heavy-VFX `vfx_cues` [`freeze_cutout`, `hud_track`, `counter_card`, `impact_shake`, `rgb_glitch`], biến tốc `speed_ramp`, `reframe: "scrapbook"`, `katana` clone nhịp video mẫu, LUT `.cube`, 73 SFX 48kHz, đối chiếu `compare` A/B, Live Web Studio & xuất nháp CapCut v9.6): đọc `skills/edit-video/SKILL.md` và chạy `python -m edit_studio`
  - Giải phẫu nhịp dựng video mẫu thành Beat Sheet: `python -m vidgen dissect <video.mp4>`
  - Tạo giọng đọc & Clone giọng 48 kHz Offline (`ViVoice Studio` trên `D:\AI\VoiceStudio` — `ngoc-huyen-2-0`, `empire-nam`, `hf-*`, `vbee-*`, `vieneu-*`): đọc `docs/VOICE-STUDIO-HUONG-DAN.md` và mục Voice trong `AGENTS.md`. Dùng `.\voice_studio\vs.ps1 speak|project` cho kịch bản thường, và **bắt buộc dùng `.\voice_studio\vs.ps1 dub <cues.json>`** (`--audit-only` trước khi chạy GPU; mẫu tại `projects/english9-motion/mai_motion_cues.json`) khi lồng tiếng cho video đã cố định mốc thời gian để khóa khớp từng khung hình, tăng tốc TikTok `1.15x` WSOLA và tự động ducking SFX chuẩn `-14 LUFS` Stereo.
- Video cho **Empire**: tự thiết kế mới mỗi lần; không dùng kit/template `empire/*`, không thanh header cố định (logo + pill + thanh tiến độ), không mặc định nền navy kẻ lưới + vàng. Đọc và cập nhật `docs/EMPIRE-STYLE-LOG.md` (mục Empire trong `AGENTS.md`).
- Schema: `skills/gen-video/references/project-schema.md`. Nghiên cứu xu hướng 2026: `docs/NGHIEN-CUU-AI-VIDEO-2026.md`.
- Khi thiết kế, nâng cấp hoặc kiểm duyệt giao diện Web / Frontend (`web/`, `studio_hub/`, `edit_studio/studio_server.py`, các trang HTML showcase/review): đọc và làm theo `skills/impeccable/SKILL.md`, `skills/ui-ux-pro-max/SKILL.md` và `skills/web-design-guidelines/SKILL.md`.
- Sửa skill trong `skills/` và command trong `commands/`, sau đó chạy `python tools/sync_skills.py` để đồng bộ sang `.claude/`, `.codex/` và `.agents/`.
- `python tools/run_tests.py` chạy lần lượt từng bộ test bằng đúng venv. Thêm `--package <tên>` để chạy một gói. `python -m pytest -q -m "not integration"` vẫn chạy các gói dùng `.venv` của repo.
- `work/` và `output/` là file sinh ra, không sửa tay. Không commit `work/`.
