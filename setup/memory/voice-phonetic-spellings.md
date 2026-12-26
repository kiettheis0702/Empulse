---
name: voice-phonetic-spellings
description: "In Vietnamese voice scripts the user wants some English terms spelled phonetically in Vietnamese (\"tu vớp\", \"U nít một đến ba\") instead of <en> tags"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 85383574-9470-4236-bb9f-3545f30f8634
  modified: 2026-11-18T11:52:21.090Z
---

For ViVoice/VoxCPM voice scripts the user corrected English terms to Vietnamese phonetic spellings:
- `<en>to verb</en>` → write **"tu vớp"** (plain Vietnamese, no `<en>` tag)
- `<en>Unit one</en> đến <en>three</en>` → **"U nít một đến ba"**

**Why:** 2026-11-18 review of `output/mai-motion.mp4` (English 9 video): the `<en>`-tagged versions did not sound the way the user wanted. AGENTS.md / skills/gen-video/SKILL.md now list this phonetic option next to `<en>` (added 2026-11-18 by another session); for this user's English 9 videos prefer the phonetic form.

**How to apply:** In new cue/script files for English-teaching videos, use these spellings from the start; for other recurring English grammar labels, ask or follow the same pattern (Vietnamese reading of the term) when the user has asked for it. Related: [[voice-studio-env]].
