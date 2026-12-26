---
name: toan7-tam-giac-can
description: Empire sheet Video 4 (grade 7 isosceles triangle proof, Thầy Văn Allancia) — paper-triangle + chibi teacher sample delivered 2026-12-25, verdict pending; Video 5 is really 7 Casio tips
metadata:
  type: project
---
Slug `toan7-tam-giac-can`, 79 s sample delivered 2026-12-25, verdict pending. User asked: study how secondary teachers make AI videos, then make a sample; voice by Codex (delegated via T3, Hải Đăng, ~7 min, worked well).

- The sheet titles Video 5 the same as Video 4, but its content is "7 thao tác Casio cho 2K12".
- The sheet's MẪU cell links @dustin.dam (DustinMath) and says "Có hình Chipi thầy Văn" = a chibi of the teacher. No photo or chibi of thầy Văn was available, so `web/thay.js` is a placeholder drawn in code.
- Research with view counts: `projects/toan7-tam-giac-can/NGHIEN-CUU.md`.

**Why:** the user's verdict decides whether this look (ô ly page, paper triangle, code-drawn talking teacher) carries over to Video 5 and later lessons for this channel.
**How to apply:** new voice = drop `voice/<name>.wav` + timing, `bash build.sh <name>` (~35 s). See [[ky-hieu-toan-thcs]], [[tiktok-safe-zone]], [[voice-handoff-to-codex]].

2026-12-25 feedback on the light version: "đa phần có vẻ chuộng màu tối hơn là làm sáng kiểu này". Dark cut made: `output/toan7-tam-giac-can-toi.mp4` (`NEN=toi bash build.sh hai-dang-v2 5`), verdict pending.
**Why:** the reference channel's top geometry videos are all dark, and the team chose black for the 2K10 series too ([[video-2k10-nguoi-que]]).
**How to apply:** for this channel's lessons start from a dark charcoal background (not pure black, not navy + gold) with glowing edges; offer light only on request.

2026-12-25, pacing: user asked whether it felt slow, then approved cutting the opening to about 7 s and dropping a filler line (79 → 69.5 s, voice `hai-dang-v2`). Same turn asked for both videos; see [[casio-7-thao-tac]].
**How to apply:** for this channel reach the actual problem by about 7 s.

2026-12-25: user sent the real thầy Văn sticker (photo face, black suit) and asked for it in both videos, and for the letter M to be read "mờ", not "em". Replaces the placeholder chibi.
**How to apply:** for this channel use `projects/toan7-tam-giac-can/web/sticker.js` (cut-out + hearts + "Hi" bubble); move it whole, never edit the face. In geometry voice scripts write point M as "mờ".
