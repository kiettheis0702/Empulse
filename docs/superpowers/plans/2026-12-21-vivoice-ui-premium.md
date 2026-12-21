# ViVoice Studio premium UI — Implementation Plan

> **For agentic workers:** Implement the phase you are assigned, task by task. Steps use checkbox (`- [ ]`) syntax. Phases B and C start from Phase A's finished branch and must follow `voice_studio/web/DESIGN.md`, which Phase A writes.

**Goal:** Make the ViVoice Studio web UI (`voice_studio/web`, served at `/studio/`) feel as premium and crisp as Voicebox (https://voicebox.sh/#features). Keep every behaviour, route, label and test, and keep the ViVoice identity.

**Architecture:** This is a visual refinement, not a rewrite.
- Phase A replaces the design tokens in `src/index.css` and adds shared primitives (surfaces, buttons, chips, fields, list rows, hover-revealed actions, menu, scrollbars).
- Phase A rebuilds the main screen on them: nav rail, voice cards, composer, history, and the bottom player.
- Phases B and C restyle the other nine pages in parallel. They use only those primitives, and put page CSS in per-page CSS files.

**Tech Stack:** React 18, Vite 7, Tailwind 4, lucide-react, @radix-ui/react-popover, wavesurfer.js, Vitest, Playwright. No new npm packages.

**Spec:** The user's request (Vietnamese): "UI của nó https://voicebox.sh/#features tôi thấy khá sang đẹp nét, nhưng bạn làm lại nhìn chưa cho tôi cảm giác như thế lắm".

The user chose:
- direction "Gần Voicebox": warm black, bronze-gold, lean cards, waveform player docked at the bottom, keep ViVoice's logo and labels, use the system font approved in A7.
- scope "Tất cả 11 trang", dark and light mode.

Reference screenshots (1440 px, DPR 1.5) are in `C:\Users\ADMIN\Documents\ChatGPT\gen-video-vivoice\output\qa\ui-redesign\reference\`:
- `voicebox-app-mockup-1440.jpg` — the target feel;
- `voicebox-features-1440.jpg`;
- `vivoice-generate-1440-dark.jpg` and `vivoice-dub-1440-dark.jpg` — the current state.

## Diagnosis (why it feels less premium today)

1. Cool grey layers:
   - bg #111112, card #1a1a1c, border #303033;
   - muted text #b0afb3 is so bright it competes with names.
   - Voicebox uses warm near-black #0B0A0A, cards barely lifted (#0D0D0C), hairline borders #222120, warm grey muted #928C87.
2. Gold is overused:
   - lemon #efc562 fills the selected card and colours the voice name.
   - Voicebox keeps a deeper gold (#AC8C39) for one CTA, which has a glow `0 4px 20px rgba(204,161,51,.3)` plus an inset highlight. Selection is a gold border only.
3. Metadata noise:
   - every voice card shows a pastel initials avatar, "VieNeu · Bắc · Đã thử", "Chưa xác nhận" with a shield, a big play button and a heart;
   - every history row shows 5 always-visible icons, an excerpt in a nested filled box, 3–4 meta lines and orange "N câu cần nghe".
4. Everything is weight 600, so nothing leads.
5. No audio signature: Voicebox's history rows carry an equalizer glyph that turns gold while playing, and its player has a waveform.
6. Unfinished details:
   - Windows scrollbars with arrow buttons;
   - flat secondary pages: Lồng tiếng is a bare form plus an edge-to-edge list, with no section structure.

## Global Constraints

- Only files under `voice_studio/web/` change, plus this plan doc. No Python, no API changes, no new npm dependencies; offline `npm ci` must keep working.
- Keep every route, feature, Vietnamese label, `aria-label` and `title` string. Moving a control into a menu is allowed; deleting one is not. Ask (in your final report) before changing any factual copy.
- Keep the logo and the name "ViVoice Studio". On 2026-12-21 the user chose the system sans stack for task A7. Use `--font-sans` across all routes, including native controls.
- Dark is the primary theme. Light mode gets the same system with its own values.
- Contrast, both themes:
  - body and meta text ≥ 4.5:1 on the surface it sits on;
  - icons, large text and outlines that supply the only control cue (checkbox, radio, toggle) ≥ 3:1. Keep the empty A/B checkbox at `--faint`.
  - where an icon, placeholder or value plus chevron identifies a control, use `--border-strong` at rest, `--faint` on hover and the gold focus ring.
  - text on the gold CTA ≥ 4.5:1.
- Gold budget per view:
  - one filled gold control (the primary CTA);
  - selection uses a gold hairline;
  - the playing state uses a gold glyph;
  - focus rings are gold.
  - No gold text for names; no gold fills on cards.
- Hover-revealed actions must also show:
  - on `:focus-within`;
  - when the item is selected, playing, or favourited (heart only);
  - always under `@media (pointer: coarse)`.
- Respect `prefers-reduced-motion` (no animated equalizer, no transitions beyond opacity).
- Keep the mobile fixes already on this branch:
  - nav tooltips flip at the viewport edge;
  - tooltips have `pointer-events: none`;
  - no click stealing at 320–414 px.
- Keep the Vite LF normalisation and `.gitattributes`.
- `voice_studio/web/dist` is committed. Only Phase A and the integrator commit dist; Phase B and C workers build locally but never stage `dist/`.
- Tests:
  - `npm test` runs Vitest with `--maxWorkers=1 --no-file-parallelism`;
  - `npm run e2e` runs Playwright with `--workers=1` on port 41973 with `--strictPort`. If the port is busy, wait and retry; never kill its owner;
  - `PW_EXECUTABLE=C:\Users\ADMIN\AppData\Local\ms-playwright\chromium-1243\chrome-win64\chrome.exe`.
- Machine:
  - do not start a heavy job with less than 8 GB free RAM;
  - never kill processes you did not start;
  - your own servers use ports 7890–7899 only;
  - do not touch ports 7865, 7866, 7867, 8010 or 8765.
- Real-data screenshots:
  - Serve your build with `npm run preview -- --port 789x --strictPort`.
  - In Playwright, route `**/v1/**` and `**/bank/**` to `http://127.0.0.1:8010`, for GET only.
  - `route.abort()` every non-GET request, so nothing is ever generated, deleted or favourited on the user's live server.
  - Fixtures in `src/test/fixtures` are fine too.
- Design references to read before editing:
  - `C:\Users\ADMIN\.claude\skills\impeccable\reference\craft-floor.md` (quality floor and bans);
  - `...\impeccable\reference\operate.md`;
  - `...\impeccable\reference\polish.md`;
  - repo `skills/ui-ux-pro-max/SKILL.md` and `skills/web-design-guidelines/SKILL.md`.
- After UI edits, run the detector on changed files and fix real findings: `C:\Users\ADMIN\.claude\skills\impeccable\scripts\impeccable.cmd detect --json <files>`.

## Design direction (the contract)

### Tokens

Write all tokens as CSS custom properties in `src/index.css`, `:root` for light and `.dark` for dark. You may tune any value by ±4% lightness, but the contrast rules above win.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--background` | #0c0b0a | #f6f4f0 | app background, nav rail |
| `--surface` | #121110 | #fbfaf7 | cards, list rows |
| `--raised` | #181715 | #ffffff | composer, popovers, player dock |
| `--field` | #0f0e0d | #f1eee8 | inputs, selects, textareas |
| `--hover` | rgba(255,244,230,.05) | rgba(40,30,10,.05) | row/button hover wash |
| `--border` | #23211e | #e4dfd6 | hairline borders (1px) |
| `--border-strong` | #34312c | #cfc8bb | hover/focus borders, control outlines |
| `--foreground` | #f2f0ec | #1b1915 | primary text |
| `--muted` | #958e86 | #6a6359 | secondary text, meta |
| `--faint` | #746e66 | #887f73 | idle icons, essential outlines and field hover (≥3:1), never text |
| `--gold` | #c9a24a | #b8902f | CTA fill, focus ring, selected hairline, playing glyph |
| `--gold-hi` | #ddb963 | #c9a03c | CTA hover |
| `--accent` | #d8b35c | #7c5a0e | gold *text* (links, "So A/B" toggle text) |
| `--ink` | #1a1304 | #1a1304 | text on gold |
| `--warning` | #e08a6c | #a8401c | warning dots and short warning text |
| `--success` | #93b38c | #3f6b39 | done/verified glyphs |

- `--selected-wash`: `linear-gradient(180deg, color-mix(in srgb, var(--gold) 9%, transparent), transparent 70%)`.
- `--cta-glow`: `0 4px 20px color-mix(in srgb, var(--gold) 30%, transparent), inset 0 1px 0 rgba(255,255,255,.18)`. Light mode uses half the glow alpha.
- Radii:
  - 12px cards, rows and dock;
  - 10px fields;
  - 999px CTAs, chips and icon buttons;
  - 8px menu items.
- Shadows: none on cards (hairlines carry the structure). Popovers and the dock get `0 12px 32px rgba(0,0,0,.45)` in dark and `0 12px 32px rgba(40,30,10,.12)` in light.
- Spacing: 4px base. Card padding 16px, grid gap 12px, row padding 14px 16px, section gap 24px, page padding `--pad`.
- Motion: 160ms ease-out for colour, opacity and border; reveal-on-hover uses opacity plus a 2px translate.

### Typography

Use `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` via `--font-sans`. Keep 400 for body, 500 for labels, buttons and chips, 600 for titles, names, strong and primary actions. Follow the A7 glyph table in `voice_studio/web/DESIGN.md`.

| Role | Size / weight / tracking |
|---|---|
| Page title (h1/h2) | 1.375rem / 600 / -0.02em |
| Card / row title | 0.9375rem / 600 / -0.01em |
| History excerpt | 0.8125rem / 400, line-height 1.6, three-line clamp |
| Body | 0.875rem / 400, line-height 1.55 |
| Meta | 0.75rem / 400, `--muted`, tabular numbers |
| Chip | 0.75rem / 500 |

- Clamp lines with a line-height of at least 1.45, so stacked Vietnamese diacritics such as Ở, Ỗ and Ữ are never clipped.
- Keep the full text in `title`.
- No uppercase-tracked labels.

### Primitives (classes in `index.css`, documented in `DESIGN.md`)

- `.surface`: surface bg, hairline border, radius 12. Hover moves the border to `--border-strong`.
- `.btn` (hairline pill, foreground text) and `.btn-primary` (gold fill, `--ink` text, `--cta-glow`, `--gold-hi` on hover).
  - A disabled primary keeps its gold at 40% opacity, never grey.
- `.icon-btn`: a 32px circle with a `--faint` icon. On hover or focus the icon turns `--foreground` and the circle gets `--hover`. `aria-pressed=true` uses `--gold`.
- `.chip`: hairline pill, `--muted` text, padding 2px 8px.
- `.field`: inputs, selects and textareas. `--field` bg, hairline, radius 10, height 38px. Focus gives a `--gold` 55% border plus a 3px ring at `--gold` 15%.
- `.row`: a list row as a `.surface` grid. `.reveal` children are hidden until row hover, focus-within or the `data-active`/`data-selected` states, and always visible on coarse pointers.
- `.menu`: Radix popover content on `--raised`, 4px padding, 8px-radius items, hover wash, keyboard focus ring.
- Focus ring, global: `outline: 2px solid var(--gold); outline-offset: 2px` on `:focus-visible`.
- Scrollbars:
  - Use `::-webkit-scrollbar`, 10px wide, thumb `color-mix(in srgb, var(--foreground) 14%, transparent)`, radius 999, 3px transparent border with `background-clip: padding-box`, track transparent, and `::-webkit-scrollbar-button { display: none }`.
  - Apply the standard `scrollbar-width`/`scrollbar-color` only inside `@supports not selector(::-webkit-scrollbar)`. Chrome on Windows ignores the webkit pseudo-elements once `scrollbar-color` is set, and that is what draws arrows today.
  - Verify in Chromium on Windows that no arrow buttons render.

### Main screen (Phase A)

**Nav rail**
- Background `--background`, hairline right border, icons `--faint`.
- The active item gets a 40px `--raised` rounded square with a `--gold` icon. Hover changes the icon to `--foreground`.
- The brand logo keeps its gold.

**Voice card (`Profiles.tsx`)**
- `.surface`. Remove the pastel initials avatar and the `tint*` classes.
- Content:
  - name, 600, `--foreground`, max 2 lines;
  - one meta line of chips: engine (VieNeu/VoxCPM2), accent or "Chưa rõ vùng", and the status label from `statusLabels`;
  - rights: a single 13px shield glyph at the end of the chip row:
    - `ShieldCheck` in `--success` when confirmed;
    - `ShieldQuestion` in `--faint` when not;
    - in `--warning` when `license_warning` is set;
    - `aria-label`/`title` = `rightsLabel(v)` plus the warning. The words "Chưa xác nhận" no longer print on every card.
  - The play button (`Listen`) and the heart move to a `.reveal` row at the bottom right as `.icon-btn`. The heart stays visible when favourited.
- Selected: a 1px `--gold` border plus `--selected-wash`. The name stays `--foreground`. Keep the check icon in `--gold`.

**Composer**
- A floating `--raised` card at the bottom of the voice column: radius 16, hairline border, a 1px top highlight, and a faint top gradient.
- On focus-within: a gold 45% border plus the 3px ring.
- Selects are quiet `.field`s. "Tạo giọng" is the screen's single `.btn-primary`, a pill with its icon and label.
- Counter and "So A/B" stay in meta style; "So A/B" uses `--accent` when active.

**History row (`History.tsx`)**
- A `.row` grid: `[play] [title + meta] [excerpt] [actions]`.
- Play: `Listen` shows lucide `AudioLines` instead of a play triangle:
  - `--faint` when idle, `--gold` while this row is playing;
  - an equalizer animation on the bars while playing, disabled under reduced motion;
  - the accessible name stays as it is ("Phát …"/"Tạm dừng …").
- Meta:
  - one line: status (in `--warning` only when not `done`) · duration;
  - one line: time:
    - "x phút trước"/"x giờ trước" for today, using `Intl.RelativeTimeFormat('vi', {numeric:'auto'})`;
    - "Hôm qua HH:mm";
    - otherwise "dd/MM HH:mm", adding the year when it is not the current year;
    - the full timestamp goes in `title`.
  - `clipped_cue_count` / `needs_review_count`: a 6px `--warning` dot plus "N câu cần nghe" / "N câu bị cắt" at meta size, on the same line as the time.
- Excerpt: plain text, `--muted`, 2–3 lines. No nested filled box.
- Actions:
  - always visible: heart (an `.icon-btn`, gold when pressed) and a "…" `.icon-btn` labelled "Thêm thao tác".
  - The "…" menu holds "Lấy lại lời", "Mở bản kiểm tra" (when present) and the downloads ("Tải WAV/MP3/SRT/MP4"). Keep their existing `aria-label`/`title` texts on the menu items.
  - The A/B checkbox is `.reveal`. It stays visible on every row once one or more rows are chosen.
- Job rows (`JobRow`) use the same `.row` shell, with `.btn` for Tạm dừng/Tiếp tục/Chạy lại/Hủy.

**Player dock (`Player.tsx` footer)**
- Keep the current show-when-a-track-is-selected behaviour.
- Restyle it as a `--raised` dock with a hairline top border and the popover shadow, a 64px row:
  - a 40px gold round play/pause (`.btn-primary.round`);
  - title (600) with the source as a chip;
  - the waveform: wavesurfer `progressColor` = `--gold`, `waveColor` = `--border-strong`, bar width 2, gap 2, radius 2, height 36. Read the values from computed CSS variables so both themes work;
  - time in tabular meta, plus loop, volume and close as `.icon-btn`.
- Reveal: fade plus a 6px rise.

### Secondary pages (Phases B and C)

Every page uses the same skeleton:
- A page header: h2 title; an optional one-line `--muted` description; the page's single primary action at the right as `.btn-primary`; other actions as `.btn`.
- Content grouped in `.surface` sections, each with a 15px/600 section title and optional meta.
- Lists inside sections use `.row` or hairline-divided rows with hover wash. Long tables scroll inside their section, not the page edge.
- Forms: label (meta, 500) above the field, 12px between fields, aligned in a 2-column grid at ≥1024px and 1 column below. Help text is meta.
- Empty, loading and error states: an icon in `--faint`, one sentence, one action. Never a bare line of text.
- Destructive actions are `.btn` with `--warning` text and a confirmation that already exists.
- Max content width 1200px, left-aligned with `--pad`. Full width is kept for the main screen and for pages whose content is a wide table.

## Phases and tasks

### Phase A — foundation and main screen

Branch `feat/vivoice-ui-premium`, created from `65ae9e4` (which includes the tooltip/EOL fixes).

#### Task A1: tokens, typography, primitives, scrollbars, contrast test

**Files:** `src/index.css`, `src/test/tokens.test.ts` (new).

- [ ] Write `tokens.test.ts`. It parses the `:root` and `.dark` blocks of `src/index.css` and asserts WCAG contrast:
  - `foreground`/`muted` on `background`, `surface` and `raised` ≥ 4.5;
  - `accent` on `background` and `surface` ≥ 4.5;
  - `ink` on `gold` ≥ 4.5;
  - `faint` on `surface` ≥ 3.0;
  - `warning` on `surface` ≥ 4.5.
  Run it; it fails, because the tokens do not exist yet.
- [ ] Replace the tokens. Add the primitives, the focus ring, the scrollbars, weight 500 and the type scale. The test passes.
- [ ] Commit `feat(web): warm premium design tokens and shared primitives`.

#### Task A2: nav rail, voice cards, composer

**Files:** `src/index.css`, `src/Profiles.tsx`, `src/Composer.tsx`, `src/nav.tsx` (styles only), e2e in `src/test/studio.e2e.ts`.

- [ ] Add e2e tests:
  - `voice card actions reveal on hover and focus`: at 1440 a non-selected card's play button has `opacity` 0 until hover; Tab focus into the card shows it.
  - `voice card actions always visible on touch`: `hasTouch`/`isMobile` context at 390 shows play and heart without hover.
  - `favourited heart stays visible`.
  - `rights glyph keeps its label`: the shield has an accessible name equal to the old rights text.
  - Run them; they fail.
- [ ] Implement the cards, composer and nav styles. All studio e2e tests pass, old and new.
- [ ] Commit.

#### Task A3: history rows, job rows, actions menu

**Files:** `src/History.tsx`, `src/Player.tsx` (`Listen` glyph), `src/index.css`, e2e in `src/test/studio.e2e.ts` and `src/test/compare.e2e.ts`.

- [ ] Update e2e tests that click "Lấy lại lời", "Mở bản kiểm tra" or "Tải tệp" so they open "Thêm thao tác" first. Keep their assertions.
- [ ] Add e2e tests:
  - `history menu is keyboard reachable`: Tab to "Thêm thao tác", Enter, ArrowDown/Tab to "Lấy lại lời", Enter; the composer receives the text.
  - `A/B checkbox reveals and persists`: hidden until hover; after one is checked, every row's checkbox is visible.
  - `relative time`: a fixture `created_at` 5 minutes ago renders "5 phút trước", and `title` holds the full date.
  - `review warning`: `needs_review_count: 19` renders "19 câu cần nghe" with a dot, and the row has no element with the old orange block class.
- [ ] Implement them; all tests pass. Commit.

#### Task A4: player dock

**Files:** `src/Player.tsx`, `src/index.css`, e2e.

- [ ] Add the e2e test `player dock`: clicking a history play shows a dock that contains a gold play/pause with an accessible name, the title, and a waveform `div` of height ≥ 30px. Light mode has the same structure. Implement it, then commit.

#### Task A5: visual verification, DESIGN.md, dist

- [ ] Screenshot `#/tao-giong` at 1440×900 and 390×844 (dark and light) with real data, using GET-only routing to 8010.
  - Lay the 1440 dark shot next to `voicebox-app-mockup-1440.jpg`.
  - Fix whatever one look shows, then look again. Batch the fixes; do not screenshot after every tweak.
  - Also capture hover states (card, row), an open "…" menu, and the dock playing.
- [ ] Run `impeccable.cmd detect --json` on the changed files and fix the real findings.
- [ ] Write `voice_studio/web/DESIGN.md` (≤150 lines), derived from what shipped: tokens, type scale, primitives with class names, the gold budget, the reveal rules, and the page skeleton. Phases B and C build from it.
- [ ] `npm test`, `npm run e2e` and `npm run build` all pass. Commit the source, then commit the dist separately.

#### Task A7 — system type and slimmer strokes (user approval, 2026-12-21)

- [x] Use the system stack across the app and remove bundled font assets. Keep Vietnamese marks clear at 12px meta and 13px excerpt sizes.
- [x] Follow the icon sizes in `voice_studio/web/DESIGN.md` for Phases B and C. Default to 16px with stroke width 1.6. Keep 14px voice actions visible at rest and use outline play on cards. Preserve the 34px logo and 18px primary glyphs, including filled dock playback. Targets remain at least 32px.
- [x] Use quiet borders on search, icon tools and selects. Preserve the composer border and 3:1 A/B outline. The Playwright test `type and strokes follow A7` covers the shared rules.
- A7 supersedes earlier type, icon and outline instructions. Use the shipped voice grid and visibility rules in `DESIGN.md` as the reference for subsequent phases.

### Phase B — pages 1 (parallel with C)

Branch from Phase A's head. Pages: Kho giọng (`VoiceBank.tsx`), Lồng tiếng (`Dub.tsx`), Dự án (`Projects.tsx` + `Projects.css`), So A/B (`Compare.tsx`).

Phase C — pages 2. Pages: Phát âm (`Lexicon.tsx` + `Lexicon.css`), Hiệu ứng (`Effects.tsx`), Công cụ (`Tools.tsx`), Mô hình (`Models.tsx`), Cài đặt (`Settings.tsx`).

Each page is its own task. For each page:
- [ ] Take "before" screenshots at 1440 and 390, dark and light.
- [ ] Restyle the page to the skeleton, using DESIGN.md primitives.
  - Put page-specific CSS in `src/pages/<Page>.css`, imported by the page.
  - Do not edit `src/index.css`. If a primitive is missing, add it to your page CSS, and list it in your final report as a candidate for `index.css`.
- [ ] Add one e2e test per page that pins its new structure, e.g. `dub page groups form and list in sections`: the page has at least 2 `.surface` sections, the primary action is `.btn-primary`, and the empty state shows an action button.
  - Keep the existing page e2e passing. Update selectors only where markup moved, and keep the assertions.
- [ ] Take "after" screenshots and fix in batches.
- [ ] Commit per page. Do not stage `dist/`.

Finish with `npm test`, `npm run e2e` and `npm run build` (build locally only), plus `impeccable.cmd detect --json` on your changed files.

### Integration (Claude)

- Merge Phase B and C into `feat/vivoice-ui-premium` and promote the primitives they listed.
- Rebuild dist and commit it.
- Independent QA (Codex): real browser, all 10 routes, 320/390/1024/1440, dark and light, keyboard, reduced motion, detector, and the e2e/vitest/build suite.
- A fix loop for each bug QA finds, then a PR to `master`.

## Review Focus

1. **Touch and keyboard users lose actions hidden behind hover.** Every `.reveal` control must be reachable by Tab and visible on focus and on coarse pointers. Tests: A2 touch/focus tests, A3 menu keyboard test.
2. **Long Vietnamese names and excerpts with stacked diacritics get clipped or overflow at 320 px.** Examples: "Cô Mai (thử clone ngắn từ Unit 1)", "vieneu-rust-ab-20261220". Add to A2:
   - `long names clamp without clipping`: a fixture voice named "Ở Ỗ Ữ Cô Mai (thử clone ngắn từ Unit 1) dài dài" at 320 px gives no horizontal scroll on `document.documentElement`;
   - the name element's `scrollHeight - clientHeight` ≤ 2 when clamped to 2 lines with line-height ≥1.45;
   - `title` holds the full name.
3. **Light mode gold contrast.** Gold text on white fails easily. Covered by the A1 token test (`accent` and `ink` pairs, both themes).
4. **Empty, loading, error and server-down states look broken after the restyle.** Every page task adds or keeps an e2e test that loads the page with `/v1/**` returning 500 and checks for one sentence plus a retry or action button. Phase A covers this for the voice list and history.
5. **The player dock overlaps the composer or nav on small screens.** A4 adds `dock does not cover composer at 390`: after a track is selected at 390×844, the composer's "Tạo giọng" button's bounding box does not intersect the dock's, and `elementFromPoint` at its centre is the button.
