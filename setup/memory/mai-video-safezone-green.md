---
name: mai-video-safezone-green
description: Mai Tiếng Anh videos must sit inside the TikTok safe zone the user supplied and use the Video 1 green; exact numbers
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4aab8ccf-fadd-4efc-b645-28e045a947a9
  modified: 2026-12-07T12:15:54.172Z
---

2026-12-04 (Video 2, Thì quá khứ đơn): the user sent a screenshot of the posted Video 1 and a TikTok safe-zone diagram and said to match that green and keep the video inside the safe zone.

- Safe zone on 1080x1920: content only in x 120–960, y 160–1440; the right column x > 780 is blocked from y 840 down (like/comment buttons). The bottom 480 px is off-limits, so subtitles also go inside, ending by y 1440 and no wider than x 140–760.
- Green sampled from Video 1: #216151 at the top → #124036 → #0C3730 at the bottom. A lighter #23745A version was rejected in favour of this one.

- 2026-12-07: the user said the posted Video 2's subtitles were "không đúng khung". The plain, unboxed text was centred on the x 140–760 axis (centre 450), while the title and mascot were centred at 540, so the subtitles floated off-axis mid-screen. Fix used in `projects/mai-qktd`: one fixed subtitle dock (`#vg-subs` left 12rem, right 30rem, bottom 48rem, 12.6rem tall, dark-green panel, mint border). Its edges match the content column x 120–780, and the lower content keeps to that same column.
- The user's Noel character stickers of chị Mai: the shared library ("kho") is `assets/stickers/mai-noel/` (README + `_index.jpg`): 12 from the Drive PSD (Video 3) + 9 cut 2026-12-17 from `sticker noel mta copy ver 2.pdf` (cây thông, tuần lộc ôm quà, bánh gừng, 2 người tuyết v2, 4 deco). Copy into `projects/<slug>/media/stickers/`. They must stay in the left column, never x > 780 below y 840.

**Why:** the series has to look the same from one video to the next, and TikTok's UI covers anything outside the zone.
**How to apply:** for every Mai Tiếng Anh / Empire TikTok video, lay out in rem against these bounds. Check frames cut from the real MP4 with the zone drawn over them, not only `vidgen qa`, which does not know this zone. Video 2's build was `projects/mai-qkd-full/make_scenes.py`. These zone and colour numbers still apply to new Mai videos, but the skill `skills/mai-tieng-anh-video/` is a package for other people, not the template for the user's own videos (see [[fresh-creative-no-anchoring]]). See [[fresh-creative-no-anchoring]], [[voice-phonetic-spellings]].
