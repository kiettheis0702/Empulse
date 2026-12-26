---
name: voice-bank-vietnamese-first
description: "Voice bank work (2026-12-19) — optimise Vietnamese first, bilingual is secondary; user allowed doing whatever is needed to improve voices"
metadata:
  node_type: memory
  type: project
  originSessionId: 0e56f387-7f14-4049-af38-df9e7cba75f3
  modified: 2026-12-19T15:40:36.185Z
---

2026-12-19 the user wants a batch-optimised voice bank in ViVoice Studio: "dùng giọng X cho video Y" should give a voice as good as paid TTS. Their words: "những cái nào cần thiết mà làm giọng tốt hơn thì cứ làm nhưng nhớ phải tối ưu tốt nhất là cho tiếng việt, song ngữ là phụ".

**Why:** the channels are Vietnamese narration; English spans matter less.
**How to apply:** score and pick configs on Vietnamese sentences only; English only as a tie-breaker; never loosen Vietnamese checks for English. Installing packages needed for voice quality is allowed, but use a separate venv if it would change torch/transformers/numpy/vieneu in D:\AI\VoiceStudio\.venv (see [[voice-studio-env]]). Audit: docs/KE-HOACH-KHO-GIONG-2027.md; plan: docs/superpowers/plans/2026-12-19-kho-giong-tieng-viet.md (19 tasks, card.json per voice, bench-vi-v1, certify queue).
