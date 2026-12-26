# gen-video

Hệ thống tự đạo diễn, dựng và biên tập video TikTok/Shorts có giọng đọc tiếng Việt, chạy ngay trên máy (Chrome + FFmpeg). Dùng cho mọi chủ đề, không riêng kênh nào.

## Đọc gì trước khi làm

Claude Code không tự nạp `AGENTS.md` khi đã có file này, nên hãy mở đúng tài liệu theo việc:

| Việc | Đọc |
| --- | --- |
| Tạo video, `/gen-video`, `/dissect-video` | `skills/gen-video/SKILL.md`, `skills/gen-video/references/bespoke-director-guide.md` và `AGENTS.md` |
| Edit hoặc hậu kỳ video có sẵn hay URL, `/edit-video` | `skills/edit-video/SKILL.md` và `AGENTS.md` |
| Giọng đọc, clone giọng, lồng tiếng | mục Voice trong `AGENTS.md` và `docs/VOICE-STUDIO-HUONG-DAN.md` |
| Dùng Higgsfield AI | `skills/higgsfield/SKILL.md` |
| Video cho kênh Empire | mục Empire trong `AGENTS.md` và `docs/EMPIRE-STYLE-LOG.md` |
| Giao diện web: `web/`, `studio_hub/`, `edit_studio/studio_server.py`, trang HTML review/showcase | `skills/impeccable/SKILL.md`, `skills/ui-ux-pro-max/SKILL.md`, `skills/web-design-guidelines/SKILL.md` |
| Thêm hoặc đổi import Python | `docs/KIEN-TRUC-GOI.md`, rồi chạy `tests/test_import_boundaries.py` |
| Tra schema `project.json` | `skills/gen-video/references/project-schema.md` |
| Xu hướng video AI 2026 | `docs/NGHIEN-CUU-AI-VIDEO-2026.md` |
| Cài trên máy mới, thiếu `.venv`, giọng hoặc model | `setup/README.md` |

## Quy tắc khi làm video

- Mặc định dùng `template: "bespoke"` và tự thiết kế phong cách theo nội dung từng video. Chỉ dùng template dựng sẵn trong `templates/` khi người dùng yêu cầu rõ, vì họ không muốn các video giống nhau.
- Video Empire: thiết kế mới mỗi lần. Không dùng kit/template `empire/*`, không thanh header cố định (logo + pill + thanh tiến độ), không mặc định nền navy kẻ lưới + vàng. `scaffold --mode empire` tạo đúng khuôn này, nên hãy dùng `--mode bespoke`. Cập nhật style log khi giao.
- Video đã cố định mốc thời gian: lồng tiếng bằng `.\voice_studio\vs.ps1 dub <cues.json>`, chạy `--audit-only` trước khi dùng GPU. Đọc liền một file bằng `speak` rồi ghép vào sẽ trôi lệch hình. Bảng mốc mẫu: `projects/english9-motion/mai_motion_cues.json`.
- Kịch bản thường dùng `.\voice_studio\vs.ps1 speak|project`. Trước khi giao, kiểm quyền dùng giọng theo `AGENTS.md`.

## Lệnh

Python chạy bằng `.venv\Scripts\python` (Windows) hoặc `.venv/bin/python`.

```text
python -m vidgen scaffold <slug> --title "..."                              tạo project mới (bespoke)
python -m vidgen plan projects/<slug>/project.json                          xem cache và chi phí API, không gọi mạng
python -m vidgen build projects/<slug>/project.json                         dựng; có --preview, --scene <id>, --dry-run
python -m vidgen qa projects/<slug>/project.json --widths 320,360,736       kiểm đè chữ–hình và vùng an toàn
python -m vidgen hooks projects/<slug>/project.json                         dựng các biến thể mở đầu A/B
python -m vidgen dissect <video.mp4>                                        rút Beat Sheet từ video mẫu
python -m edit_studio --help                                                các lệnh hậu kỳ
python tools/run_tests.py [--package <tên>] [--integration]                 chạy test bằng đúng venv của từng gói
python tools/sync_skills.py                                                 đồng bộ skill và command
```

## Lưu ý về mã nguồn

- Tính năng giao diện Studio mới chỉ thêm vào `web/` và `studio_app/`. `studio_hub/` chỉ sửa lỗi.
- Mở Studio bằng `run_studio.bat` hoặc Python của ViVoice với `-m studio_app` (mặc định `http://127.0.0.1:8010/studio/`). Test giao diện: `python tools/run_tests.py --package web`, thêm `--integration` cho Playwright.
- `python -m pytest -q -m "not integration"` chỉ chạy các gói dùng `.venv` của repo; `voice_studio` và `studio_app` cần venv của ViVoice nên dùng `tools/run_tests.py`.
- Sửa skill trong `skills/` và command trong `commands/`, rồi chạy `python tools/sync_skills.py`. Bản sao trong `.claude/`, `.codex/` và `.agents/` sẽ bị ghi đè nếu sửa trực tiếp.
- `work/` và `output/` là file sinh ra: không sửa tay, không commit.
