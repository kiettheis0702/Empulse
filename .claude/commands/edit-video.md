---
description: Tự động edit video quay thô / talking-head / clip AI kiểu TikTok (cắt khoảng lặng, punch-in che jump-cut, đóng khung dọc 9:16, chèn B-roll, chuẩn hoá -16 LUFS và burn phụ đề động)
argument-hint: <đường-dẫn-video.mp4> [--caption-style tiktok-pop|karaoke|dan-koe|hormozi|box-pill] [--reframe cover|blur|keep] [--srt <file> | --script <file/text>] [--plan-only]
---

Đọc `skills/gen-video/references/auto-edit-and-dissect.md` và chạy `.venv\Scripts\python -m vidgen edit` trên video người dùng chỉ định.
- Nếu người dùng muốn kiểm tra vết cắt hoặc chèn B-roll trước: chạy với `--plan-only`, trình bày tóm tắt `edit-plan.json` (thời lượng gốc → sau cắt, số đoạn), chỉnh sửa nếu cần rồi xuất bằng `--from-plan`.
- Mặc định dùng font `Be Vietnam Pro` trong vùng an toàn TikTok và chuẩn hoá âm lượng `-16 LUFS`.

Yêu cầu của người dùng: $ARGUMENTS
