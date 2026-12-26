---
name: vivoice-ui-premium
description: "2026-12-21 ViVoice web UI redesign toward Voicebox's premium feel — user's choices, design rules, history; DONE: PR #6 merged into master (5572fbd), live on 8010"
metadata:
  node_type: memory
  type: project
  originSessionId: c4ff1d08-0111-4a28-bf4d-411e88449376
  modified: 2026-12-21T16:18:47.053Z
---

The user said ViVoice Studio web (`voice_studio/web`, /studio/) does not feel "sang, đẹp, nét" like https://voicebox.sh/#features.

On 2026-12-21 the user chose:
- direction "Gần Voicebox": warm black and bronze-gold; gold only on the one CTA, selection hairlines, the playing glyph and focus; lean voice cards with no pastel avatars; history actions reduced to ♥ and "…"; a waveform player dock;
- keep the ViVoice logo and Vietnamese labels. Be Vietnam Pro was kept at first, then replaced by the system font in A7 (see Progress);
- scope "Tất cả 11 trang", dark and light.

**Status: done.** PR #6 (https://github.com/kiettheis0702/gen-video/pull/6) merged into master as 5572fbd on 2026-12-21; the main checkout was fast-forwarded and 8010 serves the new dist. The design rules live in `voice_studio/web/DESIGN.md`.

The plan is `docs/superpowers/plans/2026-12-21-vivoice-ui-premium.md` (shipped with the PR); the branch `feat/vivoice-ui-premium` started at 65ae9e4 (the UI fix branch). Phases:
- A (Codex): tokens, primitives, main screen and `voice_studio/web/DESIGN.md`.
- B and C (parallel Codex): the other pages. They use per-page CSS files and do not commit dist.
- Then Claude integrates, Codex QA runs a fix loop, and a PR goes to master.

Before/after reference screenshots are in `gen-video-vivoice/output/qa/ui-redesign/reference/`.

**Why:** the user wants the same craft level as Voicebox without cloning it. This builds on [[vivoice-v2-swarm]] and follows [[monorepo-restructure]].

**How to apply:** keep later UI work on this design system (`DESIGN.md`), and follow the gold budget and reveal rules. History rows show the lucide AudioLines glyph, not a fake waveform. Light mode must keep gold text contrast (the accent is dark gold).

Progress:
- Phase A done (HEAD 1c25a7c; vitest 12, e2e 48, detector 0). Screenshots are in `gen-video-vivoice/output/qa/ui-redesign/phase-a/`.
- Claude's review found these, and A6 polish was dispatched for them:
  - voice-card chip clutter → one meta text line, with faint always-visible play and heart;
  - orange shields on every card → faint;
  - muddy disabled CTA → full gold with `aria-disabled` and a hint;
  - fade under the composer;
  - custom select chevron and checkbox styling.
- A6 done (72672e5). Claude then fixed the checkbox border to 3:1 (`--faint`): branch head 67f8b21, vitest 12, e2e 51, build OK. Screenshots in `phase-a6/`.
- Phases B/C wait for the user's OK on the look.
- 2026-12-21, after A6, the user said the font and line strokes are not slim ("thon") like Voicebox. Measured:
  - Voicebox uses the system stack (`ui-sans-serif, system-ui, …, "Segoe UI"`, so Segoe UI on Windows), with lucide icons at 10–14 px and stroke 2, and field borders `#222120`.
  - ViVoice uses Be Vietnam Pro (a Claude choice for diacritics, now judged too wide and heavy), icons at 18–21 px and stroke 1.8, and fields with a bright `--faint` border.
  - Prototype 3: system font, icons 16 px (14 px on cards, 18 px nav) at stroke 1.6, meta 12 px, history excerpt 13 px, outline play, fields with `--border-strong`. Vietnamese diacritics render fine in Segoe UI.
  - Comparison: `gen-video-vivoice/output/qa/ui-redesign/typography/so-sanh-font-net.png`.
  - Proposed as A7 before B/C. The user said "ok" (2026-12-21), so Be Vietnam Pro is dropped for the system font stack.
  - A7 went to Codex (removing the fontsource dependency, updating DESIGN.md and the plan). Claude removed the A6 worktree to free the branch.
  - Phases B/C come after A7.
- A7 done: branch head 5b1dfde (9c397a5 source, then dist).
  - Checks: vitest 12, e2e 52, build OK, detector 0. Dist went from 757 KB to 508 KB with the font files removed.
  - Evidence in `phase-a7/`. Claude checked dark, light and diacritics: OK.
  - The A7 worktree `t3-3deca387…` holds `feat/vivoice-ui-premium`.
- Phases B and C went out in parallel 2026-12-21, both branched from 5b1dfde:
  - `feat/vivoice-ui-premium-b`: VoiceBank, Dub, Projects, Compare; evidence in Temp `vv-premium-b`; ports 7890–7894.
  - `feat/vivoice-ui-premium-c`: Lexicon, Effects, Tools, Models, Settings; evidence in Temp `vv-premium-c`; ports 7895–7899.
  - Page CSS is scoped under `.page-<name>`. Tests go in per-page e2e files. They share e2e port 41973 by waiting and retrying.
  - Next, integration: merge into `feat/vivoice-ui-premium`, promote the primitives, dist, Codex QA plus fix loop, then a PR to master.
- Results:
  - B done at 7d6e45e (e2e 60); C done at 0e22a07 (e2e 65). Evidence archived in `phase-b/` and `phase-c/`.
  - Claude merged both with `--no-ff` (no overlap): head d0e6b23. The B/C worktrees were removed; the local branches -b and -c are kept until the PR merges.
- Integration Codex dispatched:
  - promote the primitives into `index.css` and DESIGN.md;
  - fix the Dub trailing "·", hide `<en>` tags in previews (display only; "Lấy lại lời" keeps the raw text), and make number fields use the same outline;
  - rebuild dist; evidence in Temp `vv-premium-int`.
  - Then an independent QA Codex.
- Integration done:
  - head 8ded394 (f8afa10 refactor, 63e798f fixes, then dist);
  - vitest 14, e2e 76, detector 0; six routes were pixel-identical;
  - evidence in `integration/`; the branch is in worktree `t3-cab68182…`.
- Independent QA Codex dispatched on 8ded394: suites, plus 10 routes × 320/390/1024/1440 × dark/light; the report goes to Temp `vvqa-premium/report/BUGLOG.md` (IDs UP-0xx).
- QA1 verdict PASS (archived in `qa1/`): 0 S1/S2, 2 S3, 5 S4.
  - UP-001: disabled labels at opacity 0.55 are too faint.
  - UP-002: four "Thử lại" buttons when the server is down.
  - UP-003: native selects in the popovers.
  - UP-004: the Effects picker label starts with the job id.
  - UP-005: history filters truncated at 320 px with touch.
  - UP-006: the composer focus ring is 1 px.
  - UP-007: the Lexicon default voice has a numeric name.
- Fix round 1 for all 7 went to Codex on the branch; evidence in Temp `vv-premium-fix1`. Next: QA retest round 2, then the PR.
- Fix1 done: head 55661cf; vitest 14, e2e 84, detector 0; archived in `fix1/`. A server-down view now shows one banner with one "Thử lại".
- QA round 2 dispatched on 55661cf; report in Temp `vvqa-premium2/report/BUGLOG.md`.
- QA2 verdict FAIL (archived in `qa2/`): 6/7 FIXED. Remaining:
  - UP-004 still fails: the Effects title used the 180-character `text_preview`.
  - New UP-008 (S4): a disabled select looked the same as an enabled one.
- Claude fixed both in the branch worktree `t3-68815b50…`:
  - becc1f4 fix: the full-label title uses `item.text`; `.field:disabled` uses `--faint` text and chevron with a `--border` outline; the e2e fixture now sets `text`;
  - 66a8e22 dist;
  - e2e 87, vitest 14, detector 0.
- QA round 3 (retest only) dispatched on 66a8e22; report in Temp `vvqa-premium3`. If it passes: PR to master, merge, fast-forward the main checkout.
- QA3 verdict PASS on 66a8e22 (archived in `qa3/`): UP-004 and UP-008 FIXED. New UP-009 (S4): disabled file pickers still reacted to hover.
- Claude fixed UP-009 (8d67da1 fix, 9222efd dist): failing-first e2e tests in dub and voice-bank; e2e 89, vitest 14, detector 0. Not independently re-QA'd (said so in the PR).
- PR #6 merged 2026-12-21 (merge commit 5572fbd). Cleanup: branch worktrees removed, local branches `feat/vivoice-ui-premium{,-b,-c}` deleted, Temp `vv-premium-*`/`vvqa-premium*` deleted after copying everything (incl. QA scripts) to `gen-video-vivoice/output/qa/ui-redesign/`.
- Left open (not requested): Dub preview text truncation; narrow Settings column whitespace (QA1 judged acceptable); impeccable CONTEXT_STALE `design-sidecar-stale` for Studio Hub (offer `document`).

**2026-12-21 cleanup:** the worktrees `gen-video-vivoice` and `gen-video-kho-giong` were removed (both branches merged into master). All their QA evidence now lives in the main checkout at `gen-video/output/qa/` (the `gen-video-vivoice/output/qa/...` paths above moved there unchanged; the kho-giong SDD evidence is in `output/qa/kho-giong-2026-12-19/`).
