---
name: mai-video4-qkht
description: Mai Tiếng Anh Video 4 (thì quá khứ hoàn thành, slug mai-qkht) — user picked style D "Tua băng VHS" 2026-12-17; all 12 scenes built by make_vhs.py, Codex does voice + final build
metadata:
  type: project
---

2026-12-17: script from Google Sheet "MAI TIẾNG ANH" rows 31–36 (CSV export of sheet 14fSvs5wczYHcGiPxo9ZthX9FYz6RNJQz5rkoE7Mh8m0 works without login). Video 5 (tương lai đơn) is rows 37+.

Built `projects/mai-qkht/`: PLAN.md (analysis + style), project.json (12 scenes, studio voice ngoc-huyen-2-0, narration = source of truth), VOICE-SCRIPT.md, CODEX-VOICE.md (Codex runs voice, preview only), make_scenes.py (generates custom/*.html; only hook + use-1 designed, the other 10 are labelled placeholders), preview10.json → `output/mai-qkht-test10.mp4` (12 s, temporary Edge voice).

Proposed style "Ga Quá Khứ": split-flap station board, train/rails timeline, example sentences on train tickets; mint = had+V3 (earlier), yellow = past simple (later). Alternatives offered: B rewind/VHS, C Polaroid album. Phonetic voice spellings chosen: hét=had, nót=not, vê ba=V3, vê e đê=V-ed (subtitle MAP in styles/_subs.js).

**Why:** next session must continue from the user's verdict on the 10 s test, not restart.
**How to apply:** if approved, design the remaining 10 scenes in make_scenes.py (same kit), then final `vidgen build` after Codex's VOICE-REPORT.md. Edge TTS was flaky that day (NoAudioReceived, rate +12% failed; +10% worked on retry). See [[mai-video-safezone-green]], [[voice-handoff-to-codex]], [[fresh-creative-no-anchoring]], [[subtitle-no-orphans]].

Later 2026-12-17: the user said "thôi đổi style này đi" and asked for fresh, currently viral styles. Built `make_styles.py` → `styles.json` → `output/mai-qkht-styles.mp4`: A Tin nhắn 2016 (chat bubbles, earlier message inserted above), B Chữ phồng 3D (puffy kinetic type), C Đố nhanh 3 giây (quiz-first), D Tua băng VHS (rewind 19:30→19:00). Web trend sources for Dec 2026 were vendor blogs without audience data; say so. Next: build the full video in the style the user picks (make_scenes.py still holds the rejected split-flap scenes).
Gotcha: make_styles.py reuses make_scenes.CSS, so class names collide (`.puff` = train smoke with an infinite animation broke the puffy title); Chrome ignores `paint-order` on HTML text, so `-webkit-text-stroke` covers the fill: build outlines from text-shadow rings.

Later 2026-12-17: the user picked **D (Tua băng VHS)** ("triển khai làm cái D đi full video"). Built `projects/mai-qkht/make_vhs.py` (all 12 scenes, sfx_cues; `make_scenes.py` now raises SystemExit). Device: when the narration reaches the earlier action (had + V3) the tape rewinds and clip ① (mint, left/above) appears beside ② (yellow). Full draft with TEMPORARY Edge voice: `nhap-giong-tam.json` → `output/mai-qkht-nhap-giong-tam.mp4` (134 s, QA OK). CODEX-VOICE.md now lets Codex do the final `vidgen build project.json` + `subs_srt.py` after the voice checks.
Subtitle fix kept in `styles/_subs.js`: glued compounds use a no-break space (line wrap can't split them) and re-check the previous pair; don't add 4-word glue units (made a 3-line cue that overflowed the dock).

2026-12-17: user asked how Christmas effects would look. `make_vhs.py --xmas-preview` builds 4 scenes (hook, use-3, recap, cta) at 3 levels (gốc / nhẹ = snow + fairy lights / đậm = + snow caps, bokeh, twinkles, hanging star + candy cane); snow and the light chase run backwards during REWIND. Compare page: output/mai-qkht-xmas/index.html. The layer is only injected via `page(sid, xmas=1|2)`; the approved scenes use 0. Awaiting the user's pick. If chosen, main() must pass the level and add the deco-* images to every scene.

2026-12-20: Claude re-voiced (ngoc-huyen-2-0, one-off) with "had" in English via sentence-final <en> phrases ("subject, plus had." etc.); old hét/hát spellings retired. Backups output/mai-qkht.truoc-sua-had.*. All 8 had-chunks verified by server ASR + Whisper-en. See [[voice-lone-english-words]].
