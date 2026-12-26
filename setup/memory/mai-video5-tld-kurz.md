---
name: mai-video5-tld-kurz
description: Mai Tiếng Anh Video 5 (thì tương lai đơn, slug mai-tld-kurz) — Kurzgesagt style; hook redone 12-20 per sheet; Claude ran ngoc-huyen final 12-20 (user allowed, one-off)
metadata:
  type: project
---

2026-12-18: user gave the YouTube channel UCsXVk37bltHxD1rDPwtNM8Q (Kurzgesagt – In a Nutshell) as the style to copy, for Video 5 (sheet rows 37–42), video only, no voice.

v1 (`test10.html`, WILL rocket around a planet) was rejected: "còn khá tệ", wanted the style imitated fully, Mai stickers for brand recognition, and a visual story that actually relates to the lesson ("chú máy bay không liên quan").

v2 (`projects/mai-tld-kurz/hook.html` → `output/mai-tld-kurz-hook.mp4`, 17.6 s): research in STYLE.md (6 shorts; hard cuts only every 4.5–14 s, camera push-through/pan transitions, sunburst/gradient bgs per scene, soft-gradient shading, blurred foreground, mixed-size titles with thick outline, yellow tilted tag boxes, Montserrat). Story: WILL = gate to the future, verbs lose -s/-ed/-ing → bare form; doors WILL (open) / WON'T (padlock); test paper with typical mistakes 0/3; title card; S + WILL + V. Stickers mai-kinh, mai-tui-xach, mai-thuoc. Rendered with render_test.py (vidgen Renderer directly; PAGE/OUTNAME/DUR env vars).

v2 approved ("ok hợp lí đẹp r đó, triển khai full video đi"). Full video built 2026-12-18: kit.js (shared builders, camera enter/exit mirroring, captions with phonetic MAP uiu→WILL, uôn→WON'T, nót, ét/e ét/e đê, vê) + scenes.js (14 scenes, anchors K.at('Vietnamese phrase')) + make_scenes.py (writes custom/*.html, project.json studio voice, nhap-giong-tam.json Edge draft) + subs_srt.py (srt from on-screen captions). Draft output/mai-tld-kurz-nhap-giong-tam.mp4 = 127.9 s, all 14 scenes inside the safe zone, all anchors found. CODEX-VOICE.md tells Codex to A/B test uiu/uyl/guyl with English Whisper first.

**Why:** next session continues from the user's verdict on the full draft or from Codex's VOICE-REPORT.md.
**How to apply:** keep narration from the sheet; full build needs voice timings ([[voice-handoff-to-codex]]) and [[mai-video-safezone-green]] bounds; remaining scene ideas are in STYLE.md §3. Gotchas: several inline SVGs in one page must share ONE global <defs> (duplicate filter/gradient ids resolve to a hidden shot → stickers vanish); measure SVG text (getExtentOfChar) at boot while every shot is displayed; pink/yellow blurred glows over the green turn grey.

2026-12-18 follow-up: user spotted text collisions (homework book "2+3=?" running into "HOMEWORK", the "!" badge on "LƯU Ý") and asked to QA everything for the same. `vidgen qa` is too noisy for kit.js scenes (flags glows/rays), so `projects/mai-tld-kurz/qa_text.py <json> [scene…]` checks text×text, badge×text, text overflowing its box, caption×text and safe zone every 0.2 s; remaining hits after the fix are intended motion (verbs entering from off-screen, suffixes dropping, signs flying past) plus rotated-paper bbox noise in recap. Run it after any visual change. Narration was switched to guyl/guôn (by Codex) — MAP already covers it.

2026-12-20: sheet row 37 (hook narration) changed to "Làm sao để ghi nhớ nhanh công thức và cách sử dụng…? Những dấu hiệu nào… trong bài tập? Cùng chị Mai dành 2 phút hệ thống lại…" (other rows unchanged; diff by re-downloading CSV export). Hook rebuilt as 3 shots (question card CÔNG THỨC/CÁCH DÙNG + tags → paper with magnifier, 0/3 → title card + 3 ✓ chips); doors shot dropped. Codex had already built a studio-voice final (output/mai-tld-kurz.mp4, 12-18) → it is stale; CODEX-VOICE.md top section asks Codex to redo the hook voice. "File order" = the user's Google Sheet.

2026-12-20 (later): the user said "giọng edge gì, video dùng ngọc huyền mà", then "ừ chạy ngọc huyền dựng bản cuối luôn đi". So Claude ran the studio voice itself this time; normally Codex does it.
- Build: `vidgen build project.json` → output/mai-tld-kurz.mp4.
- The previous hook version is in output/mai-tld-kurz.mo-dau-cu.mp4.
- Example lines were re-punctuated to get around the chunker gotcha (see [[voice-lone-english-words]]).
