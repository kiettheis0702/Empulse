---
name: kenh-yt-10-phim
description: 10 long YouTube explainers in Kurzgesagt-like format (2026-12-25), silent MP4s done, Codex does voice; kit in projects/_kenh-yt
metadata:
  type: project
---

User (2026-12-25) asked for a 10-subagent swarm: 10 landscape videos modelled on high-view Kurzgesagt topics, slightly changed script, same video type; visuals first, voice later (Codex is choosing the voice), script + md per video.

- Slugs: yt-mien-dich, yt-fermi, yt-thuc-khuan, yt-sao-lon, yt-ho-den, yt-kien, yt-ca-voi, yt-bien-sau, yt-khung-long, yt-tha-voi. Each 8.5–9.2 min, 1920×1080. Silent finals: `output/kenh-yt/<slug>.chua-giong.mp4`.
- Tool `projects/_kenh-yt/kz.py` (stats/shot/strip/qa/khung/render/loi). `khung` draws every frame; it exists because sampled QA missed a few-frame crash in yt-sao-lon.
- Voice: Codex follows each `CODEX-VOICE.md`, puts `voice/final.wav` + `final.timing.json`, then `render --voice` retimes the picture. Rerun `loi` after any script edit.
- Read `projects/_kenh-yt/so-video.md` before a new episode: openings, twists, endings already used.
- Open: firefly "Đom" is only a proposed host character; each KICH-BAN.md has one `[CHỦ KÊNH ĐIỀN: …]` slot; user verdict pending.

**Why:** the channel brief (bo-kenh-youtube.zip) forbids repeated templates and copied narration, so words are new and every number has a source in NGUON.md.
**How to apply:** new episodes reuse the kit but need a different storytelling form. Related: [[claude-designs-codex-builds]], [[voice-handoff-to-codex]], [[fresh-creative-no-anchoring]].

**Đợt 2 (bắt đầu 2026-12-25): thêm 30 phim, lời gốc + chữ trên hình tiếng Anh** (người dùng muốn view ngoại kiểu kênh TOI, lồng nhiều tiếng), kèm bản tiếng Việt từng cảnh. Đề và luật: `projects/_kenh-yt/DE-BAI-30.md`, `DOT-2.md`, `LUOT-1-EN.md`, `LUOT-2-EN.md`; nghiệm thu + render: `projects/_kenh-yt/nghiem.py <slug>`; kết quả từng phim: `work/<slug>/nghiem.txt`.
**How to apply:** không trùng đề với bảng trong `projects/_kenh-yt/so-video.md`; 10 phim đợt 1 vẫn là tiếng Việt, chưa hỏi người dùng có đổi sang tiếng Anh không.

**Trạng thái 2026-12-25:** 30 phim đợt 2 đã dựng MP4 không giọng (9:23–11:13), bảng giao + điểm khoa học cần kiểm: `projects/_kenh-yt/DOT-2-GIAO.md`. Chờ người dùng: xem duyệt, giọng Codex, có đổi 10 phim đợt 1 sang tiếng Anh không, có kéo dài 3 phim đợt 1 quá 10 phút không.
Bài học: QA mẫu + bảng khung không thấy chớp nhanh; 6 phim có chớp >3 lần/giây chỉ lộ khi chạy `projects/_kenh-yt/chop.py` trên MP4. Mỗi lượt render cần ~5 GB trống tạm trên ổ C, tối đa 2 lượt cùng lúc khi còn ~16 GB.
