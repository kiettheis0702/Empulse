---
name: mai-video4-kurz
description: "Video 4 (QKHT) Kurzgesagt style, slug mai-qkht-kurz; 15-scene Edge draft 2026-12-18; 2026-12-19 user said visuals unlike the reference → v2 \"object does the process\" test (HAD machine) awaiting verdict"
metadata:
  node_type: memory
  type: project
  originSessionId: 8e80679a-3f37-419f-875c-2da0a2399784
  modified: 2026-12-18T15:01:39.569Z
---

2026-12-18: the user asked to learn from YouTube Vypqe4PBUQY (a Founder Stack tutorial "How to make AI animated explainer videos (Kurzgesagt style)" with Claude Code + HyperFrames + ElevenLabs, not a Kurzgesagt video) and apply the Kurzgesagt channel style to Video 4 (sheet rows 31–36, quá khứ hoàn thành). They asked for thorough analysis, then a 15 s test.

Built `projects/mai-qkht-kurz/` (separate from the VHS `mai-qkht`): STYLE.md (method + measured visual grammar + full-video plan), kit.js (world camera, circular iris portal, dot+leader labels on spoken words, word-by-word two-tone headline, captions), scenes.js (hook), make_scenes.py → test15.json (Edge temp voice) → `output/mai-qkht-kurz-test15.mp4` (16.4 s).
Story world: Christmas party room; Mai (sticker mai-tuan-loc-hop-qua) arrives 8:00 (yellow = later), memory bubble shows friend left at 7:00 (mint on indigo = earlier); ends by pushing through the formula frame into the structure level.

Same day the user asked to make it TikTok-safe and to actually apply the repo's skills. Fixed and verified: `vidgen qa --widths 320,360,736` QA OK (it was 506 FAILs), new `zone_check.py` (every frame; ZONE OK), mp4_sheet + red UI overlay on real MP4 frames. Rules written to STYLE.md §4b (rem units, data-vg-bg, .cull fading, data-key, spring instead of pop, zoom target in upper half with room blurred).

Then the user said "làm full video cho tôi đi". Built all 15 scenes (scenes-form.js / scenes-use.js / scenes-signs.js; scene table in STYLE.md §4), QA OK with no WARN plus ZONE OK on every scene, draft `output/mai-qkht-kurz-nhap-giong-tam.mp4` (~2:16, Edge temp voice). Codex handoff written: CODEX-VOICE.md, VOICE-SCRIPT.md, subs_srt.py. kit.js `ALIAS` lets Codex switch hét→hẹt/hed/hát without breaking `at()` anchors.
Edge TTS gave NoAudioReceived for ~30 min that day; it came back by itself. Meanwhile a mock compose (estimated word times, scratchpad tool) was used to check visuals.

2026-12-19 the user said the graphics "chưa giống" the reference video. Re-analysis (STYLE.md §6): the background colour already matched (#181860/#180048 measured on both); the gap was that the reference fills the frame with ONE big illustrated object performing the process (cell wraps proteins, gauge drops), ≤3 text items, same-hue rims + gloss, cropped neighbour objects, blurred dark foreground; the draft was text buttons (S/HAD/V3 tiles, pills) on empty gradient, 8–10 text items per frame, 5 differently coloured worlds. Built a v2 test: `scenes-v2.js` scene `v2-form-1` (big alarm-clock "HAD machine": verb orb leave goes in, hands rewind, orb left/V3 comes out; work→worked/V-ed; Mai = "chủ ngữ" standing on the ground), `v2test.json` → `output/mai-qkht-kurz-v2test.mp4` + `-so-sanh.jpg` comparison. QA OK, ZONE OK. Awaiting the user's verdict before redoing the other 14 scenes.

**Why:** the next step is the user's verdict on the v2 direction (then redo all scenes in it), then Codex makes the studio voice.
**How to apply:** fix visuals only on the user's feedback; never splice the voice onto the draft. Keep [[mai-video-safezone-green]] and [[voice-handoff-to-codex]].
Gotchas:
- Night snow must be dark indigo, otherwise the white captions disappear.
- A data-key on a group with a glow or shadow inflates its bbox, so put the key on the main shape.
- A circle inside the same `<g>` as a text reads as its container in vidgen qa.
- `with` is a reserved word in strict mode.
- vidgen qa treats any rect/circle/ellipse in the SAME `<g>` as a text, centred near it, as its container: wrap gloss/rim shapes in a sub-`<g>`. `data-vg-bg` on a parent `<g>` does not cover its children; copy it down (`[data-vg-bg] *`).

See [[mai-video5-tld-kurz]], [[mai-video4-qkht]].

2026-12-20: re-voiced with English "had" (same method as [[mai-video4-qkht]]); deliverable output/mai-qkht-kurz-video4.mp4 (copy of vidgen output/mai-qkht-kurz.mp4). project.json was hand-edited by Codex: do NOT run make_scenes.py. Backup *.truoc-sua-had.*
