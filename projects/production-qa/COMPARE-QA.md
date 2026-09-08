# Compare stage QA — 2026-09-08

Scope: `templates/compare/duo-light`, `templates/compare/duo-dark`, offline compose/render checks only.
The reference sheets `sheet-s-lb7yYL6_Y.jpg` and `sheet-xsHKtta0Sb8.jpg` were viewed before implementation.

## Completed

- Light and dark now share the stage implementation; only theme colors differ.
- Two persistent A/B cards, reference-sized VS badge, content revealed with narration, inactive side dimmed to 0.35.
- Verdict focus follows the actual verdict block. Hook/outro keep both sides visible. Borders do not fade again at each scene boundary.
- Restored declared `ranking` and `image` kinds. Single images appear once; a two-image gallery fills both sides; no-media scenes preserve their caption without an empty image box.
- All four `cards` entries render (default order left, right, left, right; explicit `side` supported).
- Shared points and two-column tables render once in a common panel. Three-column tables display paired values and support five rows. Ranking preserves four entries and their values/notes.
- `steps` is now declared and renders labels plus optional descriptive text. Numeric zero remains visible in stat cards.
- Removed the rough SVG character. Supplied pose images use the existing `VG.mascot` runtime with cross-fades and subtle 2% motion. The no-mascot fallback keeps the lower canvas empty.
- Portrait captions occupy a band above the mascot; square/landscape move the mascot beside the stage and keep quotes inside the card area.

## Evidence

`python -m pytest -q tests/test_compare_stage.py`: **10 passed** (10.16 seconds).

`python projects/production-qa/compare-audit.py --mascot projects/showcase-kinds/media/photo1.jpg`: **408 frames, zero failures**.
This covers two themes, stage/generic/mascot modes, 17 scene variants at 0.6, 3, 8, and 11.8 seconds.
Checks include browser errors, cropped content, subtitle overlap, off-canvas content, image loading, and mascot overlap.

Additional square and landscape audits each covered 96 frames (the initial 16 variants at 8 seconds), with zero failures after responsive fixes.
The integration tests also check mascot clearance at several times in all three aspect ratios.

Artifacts:

- `work/production-qa/compare/report.json`
- `work/production-qa/compare/light-stage/compare-8.png`
- `work/production-qa/compare/dark-stage/steps-detail-8.png`
- `work/production-qa/compare/light-stage/ranking-11.8.png`
- `work/production-qa/compare/light-stage/image-8.png`
- `work/production-qa/compare-1-1/report.json`
- `work/production-qa/compare-16-9/report.json`

## Limits

The mascot audit uses a clearly labeled local image fixture to verify geometry, loading and pose-layer behavior. It does **not** demonstrate illustrated mascot quality. Production PNG poses and an actual comparison script still need the end-to-end visual bench; no claim of a >=8/10 judge score is made here. Narration timings are synthetic and no TTS, image generation or other external API was called.

## Production follow-up with the supplied mascot

`projects/max-cong-nghe-ssd-hdd/production-v2.json` (slug `release-cong-nghe-ssd-hdd`) preserves the original narration and now requests **Gemini Charon**, continuous narration, pause 0.7 seconds, mastering and alignment enabled. The final build records **`gemini-2.5-flash-preview-tts`** as the actual model; it is no longer the original Edge voice. The legacy theme overrides were removed; stage names use the spoken Vietnamese names `Ổ cứng cơ` and `Ổ thể rắn`. The original hook media definition remains intact.

The supplied `assets/mascot/explainer/neutral.png` and `point.png` were composed against both cream and navy backgrounds. Visual review found clean alpha with no rectangular background/glow. The source point pose faces the viewer's left; focus left keeps it unmirrored and focus right uses `scaleX(-1)`.

`focus` arrays now accept `{phrase, side}` in addition to the existing `{t, side}` form. This release uses phrase cues for `Đĩa quay`, `Bản thân ổ thể rắn`, `tùy phần cứng`, and the two-priority conclusion, so focus follows the actual word timestamps when voice timing changes. Phrases absent from the narration are skipped. The regression test checks both phrase cues and the pointing orientation.

Offline production QA reused `__TIMING` from the existing Edge-rendered scene HTML and composed all six scenes on both themes at four timestamps: **48 frames, zero failures**. No synthesis or asset API was called.

- Contact sheet: `work/production-qa/compare-release/contact.jpg`
- Light production report: `work/production-qa/compare-release/report.json`
- Dark production report: `work/production-qa/compare-release-dark/report.json`
- Repeat visual QA without rewriting the source project: `python projects/production-qa/compare-release.py --qa-only`

## Final production voice verification

Checked `production-v2.json`, `work/release-cong-nghe-ssd-hdd/build.json`, and `work/production-qa/release/verification.json` against the exported MP4. The file SHA-256 matches the release report: `97d1d162979ba652884722979809f9d88f43fe04ebf92d275db6759bc739847e`.

- Final duration: **53.067 seconds**; audio **AAC, stereo, 48 kHz**; full decode passed.
- All six scenes record `provider=gemini`, `voice=Charon`, `model=gemini-2.5-flash-preview-tts`, `alignment=pause_estimate`, `cached=false` for this build.
- Subtitle text matches the source narration: **210 words, 29 cues**. This verifies transcript preservation, not exact audible word timing.
- The exported audio measures **−15.73 LUFS integrated**, **−3.71 dBTP** in the report's `input_i`/`input_tp` fields. These are file measurements, not confirmation that the user's playback device is audible.

The earlier 48-frame layout audit used Edge-derived timing; it should not be cited as validation of Charon word alignment. The final release report records 18 sampled scene states with no broken media. Charon timing remains a pause-based estimate and is not word-time ground truth. See `docs/VOICE-ALIGNMENT-AUDIT.md` for the four-video voice manifest and measurement limits; reference-video judge results are tracked by the root production report.
