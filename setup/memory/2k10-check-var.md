---
name: 2k10-check-var
description: Videos 11 (Văn) + 12 (Toán), quiz "Check var kiến thức 2K10", hand-with-marker worksheet format; test clips made 2026-12-24, verdict pending
metadata:
  type: project
---
Slug `2k10-check-var` (one engine, `?de=van|toan`). Test clips 14–16 s delivered 2026-12-24 in `output/2k10-check-var/`, verdict pending. Brief: white background, yellow text, copies the sample @truequiz9 (hand underlines the question, 3 s countdown, tick, scroll), thumb + CTA showing @2k10.vuahocvuachill, fonts Toony Sans Bold + Bahnschrift. Unlike [[fresh-creative-no-anchoring]], here the sample IS the format.

**Why:** the test has only question 1; full build needs questions 2–5 timing, CTA animated with the full script sentence, final voice.
**How to apply:** `bash projects/2k10-check-var/build.sh van`. Toony Sans file still missing (Lalezar stands in; drop `ToonySans-Bold.ttf` into `web/fonts/`). Draft voice = vieneu-adam-bua. When another session fills the GPU, VoxCPM2 stalls; `--engine vieneu` took 90 s. Edge Vietnamese voices returned NoAudioReceived that day. See [[video-2k10-nguoi-que]], [[tiktok-safe-zone]].
