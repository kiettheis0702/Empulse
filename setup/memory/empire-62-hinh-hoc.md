---
name: empire-62-hinh-hoc
description: Empire video "62 công thức hình học" (slug empire-62-hinh-hoc) — full 71-scene build delivered with temp Edge voice; source of truth tools/gen_scenes.py
metadata:
  type: project
---

Brief (2026-12-18): "62 CÔNG THỨC HÌNH HỌC QUÉT SẠCH KIẾN THỨC - BỨT PHÁ ĐIỂM TOÁN", from Kiệt's 6-page PDF (Drive 1DhSlp20…, 62 shapes);
gold Empire logo faint in the background; Phudu/Helvetica/Montserrat; CTA about the V-ACT 2K9 course + screenshot of TikTok @dgnl.empireteam.

v1 (one card per shape, pure black, many formula colours) was rejected by the user: the many colours were unpleasant to look at,
the pure black background was hard to watch, and "showing each shape and formula one by one is not the idea".
They asked for a deeper analysis and a better script, then said "làm coi thử" to my recommended direction.

v2 = "62 công thức, chỉ cần nhớ 5": nearly all 62 derive from 5 mother formulas (½ab·sinC, ½αr², Archimedes ⅔Dh,
Simpson h/6(B₁+4M+B₂), ∫S(x)dx) + 6 to memorise separately. Live derivations on the figure, counter 01→62.
Look: navy-charcoal gradient, ivory text, ONE accent (Empire gold) only on the term that changes.
Script and family table: projects/empire-62-hinh-hoc/PLAN.md; data ST.F in stage.js; v1 kept in _v1/.

**Why:** the user wants a narrative with real insight, not a recitation; a calm palette.
**How to apply:** continue v2 if approved; check each derived formula by substitution before showing it. QA lessons: KaTeX output:'html' + wrap each formula in a <p>;
measure inline KaTeX with getBoundingClientRect (not scrollWidth); KaTeX √ SVG gives false text_hits_stroke reports. See [[empire-logo-crown-flexible]], [[fresh-creative-no-anchoring]], [[voice-handoff-to-codex]].

Update 2026-12-18 (later): the user APPROVED the v2 look ("mẫu trước tôi duyệt là được"). The script is what matters to them. They want ALL the geometry
shown (every shape + all its PDF formulas); length is up to me. Full script for approval: projects/empire-62-hinh-hoc/KICH-BAN.md (~5.5 min).
Figures: extract Kiệt's PDF vectors with PyMuPDF get_svg_image (run `python -P`, the user site has pymupdf) and recolor (dark→ivory, light fill→slate, orange→gold); tested OK.
Correction: trụ cắt xiên is not exact under Simpson → family tp (mother 4 = 24, mother 5 = 10). Safe-zone check found the SAI CÁCH stamp and triangle vertex B inside the button column (x>780, y>840); fix when building.

Update 2026-12-18 (plate test): 11.1 s test of the standard plate format (01 tam giác bất kỳ, 02 tam giác vuông) built, awaiting verdict;
v2 video kept as output/empire-62-hinh-hoc.v2.mp4, v2 project.json in _v2/. Plate = plate.js ST.plate(...) + custom/sNN.html with data;
figures from tools/extract_figs.py (own SVG from get_drawings + labels, CELLS table must be filled for all 62) → media/figs.js.
Gotchas: VG.timeOf strips punctuation, so "Hê-rông" must be matched as 'Hê-rông' not 'rông'; \hat A trips QA text_overlap → use \angle A;
scenes[].target_duration switches the build to ViVoice per-scene mode, so don't use it to hold a scene.

Update 2026-12-18 (full build): user approved the plate format, asked for \widehat angles, study viral channels "như mita đồ"
(= MITA Education @mita.education.official, a direct V-ACT 2K9 competitor; their 10-min "siêu tổng hợp" got 183K views / 15.3K saves),
review the "công thức mẹ" wording, then make the full video. Source of truth now: tools/gen_scenes.py (71 scenes, narration + data) →
custom/*.html + project.json; formulas in data/formulas.json (transcribed from PDF crops, 244 KaTeX strings checked); all 62 figures via
tools/extract_figs.py (auto grid). vidgen build gained scenes[].min_duration (holds a plate after the voice). Edge TTS was flaky
(NoAudioReceived ~50%): voice.continuous=false + a cache warm-up script. TikTok profiles hit a captcha logged out — don't try to bypass.
CODEX-VOICE.md written for the real voice.

Update 2026-12-18 (FULL DELIVERED): output/empire-62-hinh-hoc.mp4 (+ copy .edge-tam.mp4/.srt) 428.9 s, 71 scenes, 1080x1920, voice =
temporary Edge HoaiMy (Codex does the real voice per CODEX-VOICE.md). Awaiting the user's review.
QA gotcha: vidgen qa loads at 1080 then resizes the viewport WITHOUT re-running __setup, so px sizes set by fit functions give false
text_overlap/out_of_frame at 320/360/736; judge by 1080 snaps. `vidgen snap` must run from the repo root (silent failure elsewhere leaves old PNGs).

Update 2026-12-19: user said figures "chưa bắt mắt"; I showed 3 figure colour styles (A gold glass, B neon cyan, C colour per mother
family) and the user CHOSE C. Implemented as CSS .fx-C.fam-N in stage.css + gradient fill defs in ST.figure (plate.js; ST.top adds fx-C);
figures without a PDF fill (37, 52, 55) get their largest shape filled. Only figure colours changed; text/formulas keep the approved
navy + ivory + gold. Backups before the change: _v2/plate-before-color.js, _v2/stage-before-color.css. Comparison strips:
output/empire-62-hinh-hoc-review/mau-hinh-{O,A,B,C}.png.
**Why:** the user is fine with colour on figures (one hue per stage); the earlier "too many colours" complaint was about the formulas.
Style C full rebuild done 2026-12-19 (output/empire-62-hinh-hoc.mp4 + .edge-tam copy). Dense mesh figures (PDF 49, 54 = p45, p52) get .dense: thin strokes, no glow, else they blob.

Update 2026-12-19 (voice): the user wants to try 3 voices with a generic runbook. Added tools/voice_kit.py (`script` → VOICE-SCRIPT.md +
voice-script.txt from project.json; `variant N --voice provider:name [--sample]` → project.giong-N[-mau].json with its own slug, so each
voice gets output/empire-62-hinh-hoc-giong-N[-mau].mp4; the sample is 7 scenes, ~45 s). CODEX-VOICE.md was rewritten around it, with placeholder voices.
