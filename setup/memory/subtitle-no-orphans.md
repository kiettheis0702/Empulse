---
name: subtitle-no-orphans
description: User dislikes subtitles with a lone word on the second line or cues that split a compound/phrase; segment by sentence and balance lines
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4aab8ccf-fadd-4efc-b645-28e045a947a9
  modified: 2026-12-04T09:39:23.594Z
---

2026-12-04, Video 2 (Christmas version): "ở phần sub cứ bị 1 từ lọt xuống dưới nhìn hơi khó chịu". vidgen's default cues are cut by character count (~30), which leaves single-word second lines, 1–2 word cues, and splits inside compounds ("quá | khứ", "ví | dụ", "TV last | night.").

Fix used in `projects/mai-qkd-full/make_scenes.py`:
- `.vg-cue { text-wrap: balance; }` so a two-line cue splits evenly.
- In-page `resegment()`: one cue per sentence when it fits (≤44 chars); otherwise split by DP, preferring commas and never splitting a listed Vietnamese compound or an English run; then merge any 1–2 word cue into a neighbour.
- `make_scenes.py --srt <slug>` writes the sidecar .srt with the same rules.

**Why:** the user notices dangling words immediately; it looks unprofessional.
**How to apply:** for any new video, use sentence-aware subtitle segmentation with balanced wrapping from the start, and check subtitle crops from the real MP4 before delivering. See [[mai-video-safezone-green]].
