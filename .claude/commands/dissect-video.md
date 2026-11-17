---
description: Giải phẫu nhịp dựng của một video TikTok/Shorts mẫu thành Beat Sheet (điểm cắt scdet, tốc độ cắt, bảng màu, contact sheet và khung project.json gợi ý)
argument-hint: <đường-dẫn-video-mẫu.mp4> [--threshold 12]
---

Đọc `skills/gen-video/references/auto-edit-and-dissect.md` và chạy `.venv\Scripts\python -m vidgen dissect` trên file video tham chiếu.
Mở file ảnh `beat-sheet.jpg` và đọc `EDIT-ANATOMY.md` trong `work/dissect-<slug>/` để tóm tắt 3–5 Signature Moves của video mẫu và đề xuất cách áp dụng ngữ pháp dựng đó cho chủ đề mới của người dùng (không sao chép nội dung gốc).

Yêu cầu của người dùng: $ARGUMENTS
