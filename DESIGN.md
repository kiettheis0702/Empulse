---
name: Gen-Video Studio Hub
description: D65-neutral studio screening desk, 9:16 contact-reel stage, and tabular audio/video workbench
colors:
  rubric-vermilion: "#B8331A"
  rubric-vermilion-deep: "#992813"
  rubric-vermilion-rail: "#FF6B52"
  rubric-tint: "#FBECE8"
  vidgen-teal: "#0B6B5B"
  vidgen-tint: "#E5F3F0"
  voice-cobalt: "#2546A8"
  voice-tint: "#E9EEFB"
  edit-amber: "#9E470C"
  edit-tint: "#FBF0E6"
  status-ok: "#166534"
  status-ok-tint: "#E6F4EA"
  status-danger: "#B91C1C"
  studio-daylight: "#F3F5F8"
  pure-sheet: "#FFFFFF"
  stepped-zone: "#E8ECF2"
  slate-ink: "#12161D"
  slate-secondary: "#3E4654"
  slate-muted: "#556070"
  hairline-rule: "#D4DBE5"
  hairline-strong: "#B2BDCC"
  carbon-rail: "#12161D"
  carbon-elevated: "#1C222C"
  carbon-border: "#2A3240"
  rail-ink: "#F3F5F8"
  rail-muted: "#AFB8C6"
  screening-well: "#0D1015"
typography:
  display:
    fontFamily: "BeVietnamPro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "BeVietnamPro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "BeVietnamPro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.02em"
  body:
    fontFamily: "BeVietnamPro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "BeVietnamPro, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.84375rem"
    fontWeight: 600
    lineHeight: 1.35
  mono:
    fontFamily: "Cascadia Code, Consolas, ui-monospace, monospace"
    fontSize: "0.78125rem"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  sm: "4px"
  md: "6px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
  "8": "32px"
components:
  button-default:
    backgroundColor: "{colors.pure-sheet}"
    textColor: "{colors.slate-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "38px"
  button-primary:
    backgroundColor: "{colors.slate-ink}"
    textColor: "{colors.pure-sheet}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "38px"
  button-signal:
    backgroundColor: "{colors.rubric-vermilion}"
    textColor: "{colors.pure-sheet}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "7px 14px"
    height: "38px"
  button-signal-hover:
    backgroundColor: "{colors.rubric-vermilion-deep}"
  chip-default:
    backgroundColor: "{colors.pure-sheet}"
    textColor: "{colors.slate-secondary}"
    rounded: "{rounded.sm}"
    padding: "5px 11px"
    height: "32px"
  chip-active:
    backgroundColor: "{colors.slate-ink}"
    textColor: "{colors.pure-sheet}"
    rounded: "{rounded.sm}"
    padding: "5px 11px"
    height: "32px"
  nav-tab:
    backgroundColor: "{colors.carbon-rail}"
    textColor: "{colors.rail-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "9px 11px"
    height: "42px"
  nav-tab-active:
    backgroundColor: "{colors.carbon-elevated}"
    textColor: "{colors.pure-sheet}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "9px 11px"
    height: "42px"
  input-field:
    backgroundColor: "{colors.pure-sheet}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.sm}"
    padding: "8px 11px"
    height: "40px"
  sheet-box:
    backgroundColor: "{colors.pure-sheet}"
    textColor: "{colors.slate-ink}"
    rounded: "{rounded.md}"
    padding: "16px"
---

# Design System: Gen-Video Studio Hub

## Overview

**Creative North Star: "The D65 Screening Desk & Exposure Record"**

Gen-Video Studio Hub is designed like a calibrated D65 studio screening desk paired with an archival contact-reel sheet and cassette J-card specification ledger. Because creators operate three technical media engines at once—vertical 9:16 film synthesis, 48 kHz voice cloning, and offline foley/grading post-production—the chrome stays colorimetrically neutral so rendered video frames and LUT previews are judged without warm-cream or neon-indigo color cast.

Rather than burying capabilities behind marketing hero cards or modal dialogs, the interface leads with playable evidence: a single-row 9:16 contact-reel filmstrip, an inline tabular J-card specification strip, version-labeled 48 kHz voice takes, and instant-play foley cues, flanked by a matte carbon navigation rail and a persistent untinted dark screening well. It explicitly rejects dark neon SaaS dashboards, stacked big-number hero-metric grids, eyebrow kickers above headings, decorative glass blur, and nested card containers.

**Key Characteristics:**
- **Calibrated Surface Triad:** Cool-neutral D65 daylight workspace sheets framed by a matte carbon navigation rail and an untinted dark 9:16 screening well with a 5-step neutral zone wedge (`Z·I–IX`).
- **Rubric Reference Discipline:** Crisp `1px` structural hairlines punctuated sparingly by rubric-vermilion active index rules and `24px × 2px` section reference ticks.
- **J-Card Tabular Precision:** Left-aligned Vietnamese labels linked via dotted leaders to flush-right `tabular-nums` measurements (`kHz`, `dB`, `LUFS`, `MB`, timecodes).
- **Artifact-First Proof:** Real rendered 9:16 MP4 plates, version-verified 48 kHz WAV players, and 1-click foley rows occupy center stage without modal interruption.

## Colors

The palette pairs a colorimetrically neutral D65 studio paper ground and carbon screening enclosures with a single rubric-vermilion operational signal and three restrained semantic pillar inks, every text pair clearing WCAG AA (`>= 5.38:1`).

### Primary
- **Rubric Vermilion** (`#B8331A`): Reserved for primary render/screening triggers, selected contact-reel plates, focus outlines, text carets, and `24px × 2px` section rubric reference ticks.
- **Rubric Vermilion Deep** (`#992813`): Hover state for primary vermilion action triggers.
- **Rubric Vermilion Rail** (`#FF6B52`): Lightness-adjusted vermilion used strictly on dark carbon rail surfaces (`#1C222C`) for active route borders and `1.75px` vector icons (`5.69:1` contrast).
- **Rubric Tint** (`#FBECE8`): Subtle active row and drag-target highlight wash on daylight surfaces.

### Secondary
- **Vidgen Studio Teal** (`#0B6B5B`) & **Vidgen Tint** (`#E5F3F0`): Semantic pillar badge and emphasis ink for video generation (`vidgen`) and `bespoke` mode indicators.
- **Voice Studio Cobalt** (`#2546A8`) & **Voice Tint** (`#E9EEFB`): Semantic pillar ink for `voice_studio` version badges (`1.0` / `2.0` / `Beta`) and inline text links.

### Tertiary
- **Edit Studio Amber** (`#9E470C`) & **Edit Tint** (`#FBF0E6`): Semantic pillar ink for `edit_studio`, offline GPU post-processing badges, and reorder/revision notices.
- **Status Forest** (`#166534`) & **Status Forest Tint** (`#E6F4EA`): Verified `0đ` preflight, ready hardware checks, and locked revision approval actions.
- **Status Crimson** (`#B91C1C`): Destructive row actions and corrupted-media alerts.

### Neutral
- **Studio Daylight** (`#F3F5F8`): Root workspace ground calibrated to cool-neutral daylight so white sheets separate cleanly without drop shadows.
- **Pure Sheet** (`#FFFFFF`): Primary work surface for tables, specification strips, contact-reel shells, and form sheets.
- **Stepped Zone** (`#E8ECF2`): Recessed neutral fill for table headers, segmented sub-tab tracks, and sub-zones inside scene editors.
- **Slate Ink** (`#12161D`), **Slate Secondary** (`#3E4654`), & **Slate Muted** (`#556070`): Three-step typographic hierarchy on daylight and white surfaces (`18.1:1`, `9.5:1`, and `6.4:1` on white).
- **Hairline Rule** (`#D4DBE5`) & **Hairline Strong** (`#B2BDCC`): `1px` structural rules, table dividers, dotted J-card leaders, and input strokes.
- **Carbon Rail** (`#12161D`), **Carbon Elevated** (`#1C222C`), **Carbon Border** (`#2A3240`), **Rail Ink** (`#F3F5F8`), & **Rail Muted** (`#AFB8C6`): Dedicated dark chrome family for the left navigation rail and docked bottom task console.
- **Screening Well** (`#0D1015`): Untinted dark cinema surround for 9:16 video playback, TikTok safe-zone inspection, and caption specimens.

### Named Rules
**The Untinted Well Rule.** Every surface surrounding video playback or LUT inspection (`#0D1015` and `#050608`) stays strictly neutral so human eyes judge skin tones, exposure, and `.cube` color grades without Simultaneous Contrast bias.

**The Rubric Scarcity Rule.** Rubric Vermilion (`#B8331A` / `#FF6B52`) marks only the active route, the selected reel plate, section reference ticks, and commit/render actions—never decorative backgrounds or multi-pixel side stripes.

## Typography

**Display Font:** `BeVietnamPro` (self-hosted TrueType 400, 500, 600, 700 with `-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif` fallback)
**Body Font:** `BeVietnamPro` (self-hosted TrueType)
**Label/Mono Font:** `Cascadia Code, Consolas, ui-monospace, monospace`

**Character:** Self-hosted `BeVietnamPro` provides generous Vietnamese diacritic clearance (`ấ`, `ậ`, `ử`, `ữ`) at compact workbench sizes without line-box collisions, paired with tabular monospace numerals for studio engineering readouts.

### Hierarchy
- **Display** (`700`, `1.625rem` / `26px`, line-height `1.22`, tracking `-0.02em`): Top-level workspace view titles (`h1`), scaling to `1.375rem` (`22px`) below `640px`.
- **Headline** (`700`, `1.375rem` / `22px`, line-height `1.25`, tracking `-0.02em`): Inspector project titles and telemetry figures.
- **Title** (`700`, `1.125rem` / `18px`, line-height `1.3`, tracking `-0.02em`): Ruled section headers (`h2`) beneath `24px × 2px` rubric ticks.
- **Body** (`400`, `0.9375rem` / `15px`, line-height `1.55`): Workspace descriptions, narration scripts, and capability prose constrained to `65–72ch`.
- **Label** (`600`, `0.84375rem` / `13.5px`, line-height `1.35`): Navigation tabs, buttons, table cells, and form controls.
- **Mono** (`600`, `0.78125rem` / `12.5px`, line-height `1.4`, `tabular-nums`): CLI commands, file paths, frame numbers, and flush-right J-card measurements (`kHz`, `dB`, `LUFS`, `MB`, `00:00.0`).

### Named Rules
**The 12.5px Legibility Floor Rule.** No text element anywhere in the product drops below `0.78125rem` (`12.5px`), preserving crisp Vietnamese tone marks on standard `1x` desktop monitors.

**The Flush-Right Tabular Rule.** Every unit-bearing measurement (`MB`, `kHz`, `dB`, `LUFS`, seconds, counts) sets `font-variant-numeric: tabular-nums`, `white-space: nowrap`, and `text-align: right` so figures align vertically and never wrap mid-unit onto two flush-left lines.

## Layout

The desktop shell (`> 1200px`) uses a 3-column CSS Grid (`228px minmax(0, 1fr) 336px`) with zero horizontal page overflow (`max-width: 100vw`). Column 1 is a `100vh` sticky carbon navigation rail (`228px`) holding the brand mark, 6 route tabs with tabular counts, and live port switches (`:7865`, `:8765`). Column 2 is the fluid daylight workspace (`padding: 20px 24px 116px`) clearing the fixed `40px` bottom task console (`left: 228px; right: 336px`). Column 3 is a `100vh` sticky `336px` 9:16 Screening & Safe-Zone Stage so selecting any reel, project, or edit clip plays immediately alongside the active table or form.

Spacing follows a strict `4px / 8px` rhythm (`4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`). Section headers (`.sec-bar`) maintain `24px` top margin against `12px` bottom margin (`2:1` ratio) so headings bind visually to the content they govern.

Responsive breakpoints step cleanly down to `320px`:
- **`<= 1360px`:** Split project directory and multi-column brief grids collapse cleanly to `1` or `2` columns.
- **`<= 1200px`:** Grid shifts to `212px minmax(0, 1fr)`; `.screening-aside` docks beneath the main workspace (`grid-column: 2`) and smoothly scrolls into view when a user plays a reel.
- **`<= 920px`:** Single-column layout (`minmax(0, 1fr)`); the carbon rail becomes a compact top header with a `2`-column tab grid, and `.spec-strip` plus `.audition-proof-sheet` stack into full-width single columns.
- **`<= 640px`:** Multi-column overview tables (`.ruled-table.stack-mobile`) linearize into full-width stacked blocks so badges and buttons never clip.

## Elevation & Depth

Surfaces are flat by default, relying on calibrated luminance steps (`#F3F5F8` ground -> `#FFFFFF` sheet -> `#E8ECF2` recessed zone) and crisp `1px` `#D4DBE5` hairlines rather than drop shadows. Shadows appear only on interactive hover lift (`reel-plate:hover`) or transient floating feedback (`toast-pop`), always using a soft vertical offset and neutral slate alpha—never a zero-offset colored neon halo.

### Shadow Vocabulary
- **Interactive Plate Lift** (`box-shadow: 0 8px 24px rgba(18, 22, 29, 0.08)`): Applied on hover over 9:16 contact-reel plates (`transform: translateY(-1px)`) and on transient status toasts.

### Named Rules
**The Flat-By-Default Sheet Rule.** Containers never nest bordered cards inside bordered cards; interior sub-groups separate via `1px` hairlines or stepped `#E8ECF2` background zones without borders.

## Shapes

Corners follow tight architectural radii: `4px` (`--radius-sm`) on buttons, inputs, chips, badges, navigation items, and 9:16 video frames; `6px` (`--radius-md`) on outer sheet containers and segmented tab tracks. Borders are `1px solid` everywhere (`1px dashed` on file dropzones). Recurring domain silhouettes anchor the visual world: vertical `9:16` (`aspect-ratio: 9 / 16`) screening plates, `24px × 2px` horizontal rubric reference rules atop `.sec-bar` dividers, dotted horizontal J-card leaders (`1px dotted #B2BDCC`), and a 5-step neutral density calibration wedge (`#050608` to `#FFFFFF`) in the screening well header.

## Components

### Buttons
Tactile, compact workbench triggers with `1.75px`-stroke inline SVG icons and explicit action verbs.
- **Shape:** Architectural `4px` radius (`min-height: 38px`, `padding: 7px 14px`; compact `.btn-sm` at `min-height: 32px`, `padding: 5px 10px`).
- **Primary & Signal:** `.btn-primary` uses Slate Ink (`#12161D`) with white text (`#27303F` on hover); `.btn-signal` uses Rubric Vermilion (`#B8331A`, `#992813` on hover) for render and live-screening actions.
- **Default:** Pure Sheet (`#FFFFFF`) with `1px solid #B2BDCC` border, shifting to `#E8ECF2` fill and `#12161D` border on hover.
- **Hover / Focus:** `120ms ease` color/border transition; `:focus-visible` renders a `2px solid #B8331A` outline at `2px` offset.

### Chips
Compact filter selectors for template groups, project modes, revision strips, and SFX categories.
- **Style:** `4px` radius (`min-height: 32px`, `padding: 5px 11px`), `#FFFFFF` background, `#3E4654` text, `1px solid #D4DBE5` border.
- **State:** Hover sharpens border and ink to `#12161D`; `.chip.active` inverts to `#12161D` background with `#FFFFFF` `600`-weight text.

### Cards / Containers
Flat studio record sheets (`.sheet-box`) that hold tables, forms, and audition rows without inner card nesting.
- **Corner Style:** `6px` radius (`--radius-md`).
- **Background:** Pure Sheet (`#FFFFFF`), with recessed `#E8ECF2` sub-zones (`.pp-subbox`) where form groups need tonal separation.
- **Shadow Strategy:** None at rest (see Elevation & Depth).
- **Border:** `1px solid #D4DBE5`.
- **Internal Padding:** `16px` standard (`20px` on `.sheet-pad`), always keeping table and text content inset `>= 12px` from borders.

### Inputs / Fields
Clean, full-width workbench controls paired with explicit `<label class="field-label">` captions (`12.5px`, weight `600`).
- **Style:** `1px solid #B2BDCC` border on `#FFFFFF` background, `4px` radius, `min-height: 40px`, `padding: 8px 11px` (`#171C24` fill with `#2A3240` border inside the dark screening well).
- **Focus:** `2px solid #B8331A` `:focus-visible` ring with `2px` offset and `#B8331A` text caret.
- **Disabled:** `opacity: 0.48` with `cursor: not-allowed`.

### Navigation
Sticky `228px` matte carbon left rail (`#12161D`) housing 6 route tabs with inline `1.75px`-stroke vector pictograms and tabular item counters.
- **States:** Default `#AFB8C6` text on transparent ground; hover lifts to `#1C222C` with `#F3F5F8` text; `.nav-tab.active` sets `#1C222C` fill, `#FFFFFF` `600`-weight label, `1px solid #FF6B52` rubric-vermilion border, `#FF6B52` icon stroke, and tinted count pill (`rgba(255, 107, 82, 0.22)`).
- **Mobile Treatment:** Below `920px`, converts into a static top bar with a 2-column route grid and collapsible port controls.

### 9:16 Contact-Reel Filmstrip & Screening Well
Signature two-part media proof system pairing `.reel-strip-shell` in the workspace with `.screening-aside`.
- **Contact-Reel Filmstrip:** Top `9:16 MASTER REEL` monospace registration ruler over a single-row horizontal grid (`grid-auto-flow: column; grid-auto-columns: 124px; gap: 8px; overflow-x: auto`). Each `.reel-plate` pairs an untinted `#0D1015` `9:16` poster/frame, top-left monospace frame index (`01`–`08`), bottom-right play badge, 2-line clamped title, and single-line flush-right MB readout. Selected plate carries a `1px` `#B8331A` ring.
- **Screening Well:** Sticky `#0D1015` column topped by a `D65 WELL · 9:16` header with a 5-step neutral zone calibration wedge (`Z·I–IX`), `9:16` `<video>` stage (`#050608`) with `280ms cubic-bezier(0.16, 1, 0.3, 1)` blur/scale transition on reel switch, toggleable `1080×1920` TikTok safe-zone overlay, LUT CSS preview selector, and symmetrical `2×2` stage actions.

### J-Card Specification & Foley Ledger
Compact horizontal specification rows (`.spec-row`, `.proof-voice-row`, `.proof-sfx-row`) inspired by studio tape J-cards.
- **Behavior:** Left label truncates cleanly with ellipsis, a `1px dotted #B2BDCC` `.spec-leader` spans the flexible middle gap, and `.spec-val` pins flush-right in bold `12.5px` tabular monospace (`56 mẫu · 6 hệ`, `48 kHz · 42.3 dB · 12.76s`, `0.60s · 0.32`).

## Do's and Don'ts

### Do:
- **Do** keep workspace grounds on Studio Daylight (`#F3F5F8`) and video surrounds on untinted Screening Well (`#0D1015`) so colors and LUT previews read accurately.
- **Do** pair left-aligned labels with dotted `.spec-leader` rules and flush-right `tabular-nums` values (`.spec-val`, `.num-col`, `.reel-spec-num`) for all technical counts, sizes, durations, and audio metrics.
- **Do** use authored `1.75px`-stroke inline SVGs (`stroke-linecap="round"`, `stroke-linejoin="round"`) for all navigation, refresh, external-link, and directional controls.
- **Do** expose playable media proof directly on surface views—9:16 video plates, version-labeled 48 kHz `<audio>` previews, and 1-click SFX triggers—while keeping `0đ` preflight (`plan`) visible before any paid build action.
- **Do** theme browser-native surfaces (`::selection`, `caret-color`, `:focus-visible`, `scrollbar-color`, `text-underline-offset: 3px`) from the system tokens.

### Don't:
- **Don't** place eyebrow or kicker labels above `h1`, `h2`, or `h3` headings; let the heading and the `24px × 2px` rubric rule carry hierarchy directly.
- **Don't** render top-of-page stacked big-number hero-metric box grids; use compact J-card specification rows instead.
- **Don't** nest bordered cards inside bordered cards; separate interior groups with `1px` `#D4DBE5` hairlines or borderless `#E8ECF2` stepped zones.
- **Don't** use emojis or Unicode arrow/symbol glyphs (`⚡`, `↻`, `↗`, `▲`) as UI chrome or status icons.
- **Don't** apply colored `border-left` stripes wider than `1px`, zero-offset neon glow shadows, gradient text, or spatial copy (`"bên phải"`) that breaks when columns stack below `1200px`.
