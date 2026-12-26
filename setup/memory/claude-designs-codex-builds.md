---
name: claude-designs-codex-builds
description: For UI work the user wants Claude to design the mockup; Codex only implements it exactly and never decides the look
metadata:
  node_type: memory
  type: feedback
  originSessionId: e58b31db-9cd2-4170-8ab4-069c9b64dbc1
  modified: 2026-12-22T14:16:46.971Z
---

User 2026-12-22: "cái giao diện mới bạn là người phụ trách làm mockup, codex chỉ việc điều chỉnh theo đúng UI bạn làm sẵn chứ không để codex quyết định giao diện".

**Why:** the user trusts Claude's design judgement for UI, not Codex's.
**How to apply:** before delegating any UI task, build a high-fidelity mockup (every screen, state, width, theme) on the real CSS, show it to the user, then give Codex the mockup as the source of truth. Codex asks when the mockup is silent instead of inventing. Compare the result against the mockup screenshot by screenshot. Related: [[studio-one-ui]].

2026-12-23 the user added the loop: Claude mocks up → Codex builds → Claude does the QA → bugs go back to Codex to fix. No extra approval gate between mockup and Codex.
