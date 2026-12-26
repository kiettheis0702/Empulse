---
name: colab-cu-policy
description: Colab runs need no per-run CU approval, but pick the smallest GPU that fits the model
metadata:
  type: feedback
---

User 2026-12-22 (anime H3 plan): on Colab, do not ask or fuss about how many CU each run costs, but do optimize, e.g. do not take the 80 GB A100 when the job needs 40 GB.

**Why:** the per-run approval gates in earlier notebooks slowed things down; the waste they care about is oversized hardware.

**How to apply:** no approval flags or CU questions per run. Size the GPU from the model's memory need, prefer quantized weights that fit the smaller card, batch many clips per session, auto-disconnect when done. The gen plan is `research/anime-fight-2026-12-22/KE-HOACH-GEN.md`. Related: [[viral-means-general]].
