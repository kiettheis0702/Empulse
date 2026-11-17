# English 9 review video implementation plan

> Execute sequentially in this chat using gen-video and executing-plans. No implementer agents or parallel builds.

**Goal:** Create the approved green TikTok grammar review with supplied stickers, beginning with a reviewable visual preview and preparing the complete narration before any paid generation.

**Architecture:** Project-owned story data and deterministic HTML/SVG visual engine. Reuse local Be Vietnam Pro and original Empire crown from the kit. A thin gen-video template bridges the same visuals to the existing renderer. A standalone player permits free visual review without invoking compose/build TTS.

**Tech Stack:** JSON, HTML/CSS/SVG, JavaScript, existing Python vidgen/Pillow/FFmpeg.

**Spec:** research/english9-2026-11-03/ANALYSIS.txt and user approval 03/11/2026.

## Constraints

- Full source coverage: 5 grammar groups, all 8 phrasal verbs, all 6 modals and source examples; disclose minor accuracy refinements.
- Green 1080×1920, 30 fps. Important text x=96..900, y=200..1440. Fonts must be loaded before layout QA.
- No paid voice/alignment/image request before per-run approval. Preview must not invoke provider auto. No automatic paid retry/fallback.
- One heavy job/worker, at least 8 GB free physical RAM. Do not stop unrelated processes.
- Existing dirty repository is preserved. Add isolated project/template files only; no commit or shared pipeline edits in this artifact task.

## Review focus

- Long bilingual sentences wrapping into the sticker or caption area: measure rendered text and image bounds at 320/360/736 px throughout motion.
- Overshoot/crossfade overlaps: sample entry/exit motion and chapter cuts, not only scene endpoints.
- Seek backward/forward: same timestamp must give identical scene content and transforms.
- Missing local assets/fonts and offline operation: fail visibly during preparation, inspect browser requests and loaded fonts.
- False completeness: compare each example and list item with extracted Word; distinguish nominal timing from approved audio timing.

## Tasks

- [x] 1. Complete 28-scene story and project.json/SCRIPT.txt. Source QA: 19 distinct example sentences, 8 phrasal verbs, 6 modals, 5 chapters; DOCX untouched.
- [x] 2. Implement isolated HTML/SVG film, portable player and template bridge. 28-second opening mode and full 325-second nominal timeline available without any audio API.
- [x] 3. Geometry checks PASS across 3,042 samples at 320/360/736 px, 84 seek determinism probes, five font weights. Inspected rendered opening/grammar/modal/phrasal/recap screens. No browser JS errors. Audio timing remains untested.
- [ ] 4. MP4 export/decode deferred by workstation policy: 4.08 GiB physical RAM available, below required 8 GiB. Prepared a one-thread exporter but did not start it. Portable HTML package is the current review artifact.
- [x] 5. Prepared exact one-request Marin audition payload and offline schema validation. Price rates verified against official OpenAI model page; estimated token range is explicitly an assumption, not a hard cap. Paid requests sent: zero. Execution awaits per-run approval.

## Rulings

- User already approved the analysis and instructed execution; no additional planning approval is needed.
- This is content/visual authoring in new isolated folders, not a shared application behavior change. Keep the working directory, avoid worktree duplication of large media and unrelated dirty files; do not run broad tests or auto-commit.
- Silent preview is intentional, never presented as finished narrated video. Existing API settings are not permission to generate audio.
