---
name: design-standard
description: "Visual standard for gen-video templates derived from tramai.net product videos (frame anatomy, progressive reveal per sentence, plain subtitles, minimal chrome, VS-stage compare with mascot), where the reference material lives, and how quality is measured (vidgen bench)"
metadata: 
  node_type: memory
  type: project
  originSessionId: eca2f237-3e2a-4d22-9a68-ecc7cd05a707
  modified: 2026-09-08T05:13:08.442Z
---

2026-09-08: user said many templates "chưa ổn"; downloaded 17 tramai.net shorts (output/reference/*.mp4, sheet-*.jpg, frames/, git-ignored) and distilled `skills/gen-video/references/design-quality.md` (12 sections; table of reference ids per group at the top).
Key rules: content column anchored to the top 9-58% with 7rem margins; zone 58-78% empty; subtitles plain (no box) ~4rem, karaoke word accent, bottom 12% (safe zone; tramai centres them at ~84% height); no footer/date/handle, hairline progress only; one "page" per scene with 2-3 sentence narration, blocks appear at sentence starts (VG.blockTime); motion = translateY(2.4rem)+fade .6s cubic-bezier(.22,1,.36,1) (judge said .45s felt abrupt); two-tone titles; photos 4:3 full column width; palettes per category; chapter background tone shift for long videos.
Compare videos (their most-watched): two fixed cards with side colours + VS badge, in-card block changes per scene, inactive side dims to .35, subtitle mid-frame, chibi sticker mascot changing pose (think/point/idea/happy). Pipeline support added: project `stage` (passthrough to VG.stage) and `mascot` (PNG poses with alpha, or OpenAI gpt-image-1 transparent; Pollinations output was grey-background/blurry and unusable, so no free mascot generation). Runtime `VG.mascot()` cross-fades poses deterministically.
Quality loop: `vidgen bench --templates a/b,c/d` builds showcase-story with each template and has Gemini score VISUALS vs the group's reference (`output/bench/<template>.md`, SCORE x/10 + 5 measured fixes); judge auto-shrinks videos > 19 MB. First bench (before fixes): news/light 8.5, tech/dark 7.5, realestate/architecture 7.0, whiteboard/hand 6.5, cinematic/quote 6.5, travel/postcard 6.0. Target ≥ 8.

**Why:** Keeps future template work aligned with the proven look instead of re-deriving it, and makes "beautiful" measurable.
**How to apply:** Any new/changed template must pass design-quality.md §12 checks with showcase-story snaps, then `vidgen bench` ≥ 8/10. See [[gen-video-plugin-design]], [[tramai-clone-goal]].
