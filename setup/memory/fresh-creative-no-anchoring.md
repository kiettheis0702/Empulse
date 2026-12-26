---
name: fresh-creative-no-anchoring
description: "When the user asks for a new video/creative from scratch, do not open or borrow from earlier project attempts on the same topic"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 85383574-9470-4236-bb9f-3545f30f8634
  modified: 2026-12-06T07:38:49.033Z
---

When the user says to make a video "freely" / "sáng tạo cái mới", do not look at or reuse earlier attempts in `projects/` on the same topic (layouts, tile styles, header bars, script beats). Treat the user's script as content only, not as a slide order.

**Why:** 2026-11-18, English 9 Unit 1–3 video: I had glanced at the abandoned `projects/english9-unit1-3` preview before the user said to drop it; the new video still inherited its word tiles, logo+progress header and "trap" beats. User noticed and said "bạn cứ tự do làm"; earlier they also rejected a fixed "EMPIRE TEAM" header as template-like.

2026-11-26, Vật lý 11 ôn thi video: I built the 10s test on `templates/empire/_kit` with a thin `empire/on-thi` template. The user said it looked "hơi xấu" (a bit ugly) and like the old template. They want a new video that uses no existing template at all.

2026-12-01, Google Sheet script (HTHT, Mai Tiếng Anh): the sheet's "MẪU" cell linked a TikTok (@mai.ting.anh) that the user made earlier. When I started dissecting it, the user said: "đừng stick vào video bạn đang bật do video đó là tôi làm... tôi muốn bạn tự do gen video". A sample link in a script sheet is not a style brief.

2026-12-06: I packaged the Mai Tiếng Anh method as the skill `skills/mai-tieng-anh-video/` (zip in `dist/`) for the user to send to other people. The user said: "skill này tôi gửi cho người khác nên sau không cần stick vô skill này mà làm". Do not load or follow that skill, or its `mai_kit.py`, for the user's own videos, even when the request mentions Mai Tiếng Anh.

2026-12-19, ULAW 2027 video: I again made navy #0f2236 + Empire gold, a grid desk background, a top strip (logo + "TUYỂN SINH 2027" pill + segmented progress bar) and one-slide-per-scene titles. The user asked "bạn đang bị stick vào cái template empire... mở chat nào cũng có 1 kiểu video này, đặc biệt là thanh nửa phần trên kèm màu". "Có logo Empire" does NOT mean a persistent header strip, and "Empire" does NOT mean navy + gold.

**How to apply:** For a new Empire video, don't build on `templates/empire/*`, `bespoke` styles or other existing templates unless the user names one. Use `template: "creative"`, which means our own per-scene HTML on the bare VG runtime, and design the look from scratch. The pipeline (voice, render, QA) is fine to reuse. Before starting, don't read old same-topic project files. Pick an original format (e.g. continuous camera, quiz-first) rather than one-scene-per-slide. Brand lightly (crown only where it fits), no fixed template chrome: no top logo/pill/progress strip, and pick a palette other than navy + gold unless the user asks for it. See [[empire-tiktok-direction]].
