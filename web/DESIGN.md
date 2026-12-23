# ViVoice Studio web

Use this guide for the React app mounted at `/studio/`. Its palette and controls live in
`src/index.css`. Put page-specific layout in `src/features/<group>/<Page>.css` and import it from the page.
Preserve Vietnamese copy, control names, titles, keyboard paths and route hashes.

## Palette

The root uses light values. The `dark` class on `html` switches to the default dark theme.
Read colors through CSS variables, including in waveform code.

| Token | Dark | Light | Role |
| --- | --- | --- | --- |
| `--background` | #0c0b0a | #f6f4f0 | Workspace and rail |
| `--surface` | #121110 | #fbfaf7 | Cards and rows |
| `--raised` | #181715 | #ffffff | Composer, player and popovers |
| `--field` | #0f0e0d | #f1eee8 | Inputs |
| `--border` | #23211e | #e4dfd6 | Structural hairline |
| `--border-strong` | #34312c | #cfc8bb | Hover, chips, quiet outlines and waveform |
| `--foreground` | #f2f0ec | #1b1915 | Names and body |
| `--muted` | #958e86 | #6a6359 | Secondary text, excerpts and placeholders |
| `--faint` | #746e66 | #887f73 | Idle icons, disabled labels and interactive outlines |
| `--gold` | #c9a24a | #ac8226 | Primary fill, focus, selection, playing and pressed icons |
| `--gold-hi` | #ddb963 | #c9a03c | Primary hover |
| `--ink` | #1a1304 | #1a1304 | Text on gold |
| `--accent` | #d8b35c | #7c5a0e | Text links and active toggles |
| `--warning` | #e08a6c | #a8401c | Issues and destructive actions |
| `--success` | #93b38c | #3f6b39 | Verified state |

Use `--hover` for a neutral 5% wash and `--shadow` for popovers and the dock.
`--card` and `--selected` support older pages. Keep cards flat. Body and meta text need
4.5:1 contrast. Icons, large text and essential control outlines need 3:1. Keep `src/test/tokens.test.ts` passing.

## Type and rhythm

Use the system stack (`--font-sans`) on html and inherit it on all form controls.
`ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
gives the slim letterforms approved for A7 on 2026-12-21, close to Voicebox.
Segoe UI on Windows and SF on macOS both cover Vietnamese. Use sentence case and
at least 1.45 leading on clamped text to protect stacked marks. Give truncated content a full `title`.

| Role | Size | Weight | Detail |
| --- | --- | --- | --- |
| h1 or h2 | 1.375rem | 600 | −0.02em tracking |
| `.item-title` | 0.9375rem | 600 | −0.01em tracking, 1.5 leading |
| History `.excerpt` | 0.8125rem | 400 | 1.6 leading, three-line clamp |
| Body | 0.875rem | 400 | 1.55 leading |
| Names and strong | inherited | 600 | Keep existing tracking |
| Labels and buttons | inherited | 500 | 600 for primary |
| `.meta`, small, `.clock`, `.notice` | 0.75rem | 400 | Muted, tabular numbers |
| `.chip` | 0.75rem | 500 | 1.4 leading, 2px by 8px padding |

Use Lucide at stroke width 1.6, except the logo. Size the glyph separately from its
target. Keep targets at least 32px and use 44px on touch.

| Glyph | Size | Treatment |
| --- | --- | --- |
| Default | 16px | Shared SVG rule |
| Rail item | 20px | Above its label |
| h2 and theme switch | 18px | Keep the switch at the end of the rail |
| Small text, rights shield and ordinary Listen | 13px | Minimum glyph size |
| Voice actions, selection check and select chevron | 14px | Card play and pause are outline-only |
| History equalizer | 20px | Retain playback motion |
| Gold CTA and dock play/pause | 18px pinned | Dock glyph stays filled in its 40px button |
| Brand mark | 30px pinned | Keep stroke width 2.5 |

Use `--border-strong` at rest when an icon, placeholder or value with a chevron identifies the
control. This applies to search, icon tools and all `.field` inputs, textareas and selects.
Use `--faint` on hover and keep the gold focus ring. When the outline is the only cue
(checkbox, radio or toggle), keep at least 3:1 contrast. The A/B checkbox uses `--faint`.
The composer retains its own border. Its textarea uses the global focus outline.

Use a 4px base, 12px grids, 16px card padding and 24px between sections.
Keep one filled primary action per page. The separate player has its own play control.
Reserve gold for the brand, primary action and meaningful state. Names stay foreground.

## Shared classes

- `.surface` gives a 12px radius and 1px hairline. Use `.surface.padded` for 16px padding.
  Set `data-selected="true"` for a gold edge with `--selected-wash`.
- `.surface.row` gives a grid with centered items, 12px gap and 14px by 16px padding.
  Use `.row.divided` inside a panel for a top hairline and no side padding. Supply columns locally.
- `.btn` is a secondary pill. Pressed buttons have a gold edge.
  Use `.btn.warn` or `.icon-btn.warn` for destructive actions and keep existing confirmation.
- `.btn-primary` is a gold pill with `--cta-glow`. Add `.round` for the 40px player control.
  When required input alone is missing, set `aria-disabled="true"` and keep full gold without glow.
  Leave the button focusable. Guard submission on click and keyboard activation, focus the missing
  field and show one line of `.meta` with `role="status"` below the controls. Clear it on input.
  Use native `disabled` while busy or blocked by service or configuration errors.
- Native disabled buttons keep full opacity. Use `--faint` for labels and icons (at least 3:1),
  `--border` for borders and a not-allowed cursor. Keep hover unchanged. Disabled primary
  buttons use the field background without glow. The focusable gold CTA keeps its aria-disabled style.
- Disabled fields, selects and file pickers follow the same rule: `--faint` value and chevron, `--border` outline,
  not-allowed cursor, no hover change.
- `.icon-btn` is 32px, expanding to 44px on coarse pointers. Use Lucide, `aria-label` and
  `title`. Set `aria-pressed` on toggles and `data-active` for playback.
- `.chip` is a metadata pill. Use `.chip-group` for wrapping groups with a 6px gap.
  Keep full padding on the dock. Use `.chip.success` or `.chip.warn` with a status label.
- `.field` adds a 10px radius, 38px minimum height and a soft focus ring to native controls.
  Use `FieldSelect` for selects. It keeps the native option list and replaces the system arrow
  with a 14px `--muted` Lucide chevron that ignores clicks. Layout classes apply to its wrapper.
  Match search height (44px on touch) and 10px leading padding, except in tight mobile controls.
- `.form-grid` places labels above controls in two columns from 1024px. Use `.single` to keep one
  column, `.compact` to keep the default 13px select text or `.select-field.large` for 14px outside forms.
- Use `.file-picker` with a nested `.btn` or `.field.file-picker` for a full-width field.
  Keep the native input inside so the entire picker accepts clicks and shows focus.
- Use `.radio` and `.form-check` on native inputs. Use `.segments` around route links with
  `aria-current` on the active link.
- Use `PageState` for centered loading, empty and error messages. Supply an icon, optional action
  or retry callback. Use `compact` for a narrow results panel (`.page-state.compact`).
- For history A/B selection use a native checkbox in `label.compare-check.reveal`. Keep its name,
  title and global gold focus ring. Style the 16px square with a 4px radius, 1px `--faint`
  border (3:1, so the empty box stays visible) and transparent fill. Checked uses `--gold` with an `--ink` tick. Disabled uses 40% opacity.
- `.reveal` belongs on each secondary action inside a surface. Hover, focus within, playback,
  `data-active="true"` or selection reveal the group. An individual pressed or active action
  stays visible. Keep favourites visible and reveal all comparison boxes once selection begins.
  Coarse pointers always show actions. Preserve Tab order and never remove hidden actions from the DOM.
- Keep an item's primary actions visible at rest. On voice cards, play and favourite sit at bottom
  right without `.reveal` or a circle fill. Use 14px glyphs in 32px targets (44px on touch),
  `--faint` at rest, `--foreground` on hover or focus and `--gold` while playing or favourited.
- `.menu` goes on Radix Popover.Content inside a Portal. Use 12px collision padding.
  Put buttons and links inside. The 4px inset and 8px item corners leave room for keyboard focus.
  Use `.panel` for larger settings popovers.
- Keep the chat controls on one row. Truncate the assistant or model label and keep its full
  text in `title`. Show the thinking level between assistant and permissions only for models
  that support it. At 480px and below, hide the chevrons and use the brain icon alone for the
  level. On touch screens up to 360px, hide that disabled picker while both stop and queue
  are shown. Open the `.chat-pick` menus above the row in a Portal so the scrolling
  composer cannot clip them. Arrow keys move between choices and columns. Escape restores focus.
- `.warn` and `.accent` supply warning and link colors. Keep visible text for important warnings.

Use the global 2px focus outline and 2px offset. Tooltips ignore pointer events.
Use `--ease` for 160ms ease-out changes. Respect reduced motion. Keep WebKit scrollbar
pseudo-elements separate from the standards fallback so Windows Chromium hides the arrows.

## Voice grid

Stretch cards to equal height within each row. Use 14px by 16px padding, a two-line name limit
and a single plain `.voice-meta.meta` line such as “VieNeu · Bắc · Đã thử”. Truncate the text
with an ellipsis and keep its full value in `title`. Immediately follow it with a 13px shield
in `--faint`, or `--success` for confirmed rights. Preserve the rights label and warning in
`aria-label` and `title`. Never tint the shield orange on this grid.
Fade the last 40px of the scroller and reserve 48px of bottom padding for the final row.

## Navigation and tabs

Use the [approved mockup](../docs/mockups/studio/index.html) and its
[CSS](../docs/mockups/studio/studio.css) for the shell and Video. The five labelled groups,
in order, are Trò chuyện, Video, Giọng đọc, Công cụ and Cài đặt. Open Trò chuyện by default.
The rail remembers each group's last visible page. So A/B belongs to Giọng đọc but has no tab.
Keep old hash routes and parameters.

From 1024px the rail is 88px wide with a logo, five 76px buttons and the theme switch.
Below 1024px place the five labels on one bottom row under the audio dock. Keep the
theme control in Cài đặt at every size. Use the gold dot and an accessible count on Video
while renders are active.

Render page links in a horizontally scrollable tab bar for Giọng đọc and Công cụ.
Tabs are 52px high on desktop and 48px below 1024px. Center the active tab in view.
Keep the repeated page name in a screen-reader-only h2 and align header actions right.
Below 1024px switch between Giọng đọc and Lịch sử inside Tạo giọng with a segmented control,
never a second underlined tab row.

## Video library and viewer

Place search and Video mới above the status filters, channel and sort. Keep counts for the
whole library and store filters in the hash. Each card is one button with a 9:16 thumbnail,
a two-line title and a metadata line. Fit posters without cropping. Use a 152px minimum
grid track and 24px by 16px gaps, switching to two columns and 20px by 12px gaps at
640px and below. Use an indeterminate stripe while building and stop it for reduced motion.

At 1100px and above keep the grid usable beside a 416px viewer. Below that breakpoint
use a full-screen modal dialog. Return focus to the card on close. Landscape video places
the facts below the screen. Portrait video places them beside it. Keep playback, captions,
downloads and folder actions tied to the selected version. Show main versions first,
followed by expandable trials when both exist. A missing file leaves other versions available.
Keep an unplayable file downloadable and say so on the screen. Report a failed action in place
with `role="alert"`, under the viewer actions or in `.library-note`. Never use `window.alert`.

## Page skeleton

1. Start with `main.page`. Inside it, left-align a wrapper up to 1200px wide, with full width for
   wide tables and the generator. Use the existing `--pad` from the page shell.
2. Use the heading rules above for tabbed pages. Keep optional descriptions and right-aligned actions.
3. Group related controls in padded surfaces with an item title and optional meta.
   Use surface rows or hairline-divided lists. Put overflow on the table container.
4. Use two form columns at 1024px and above, one below. Place 500-weight meta labels above
   fields, help text below, and leave 12px between fields.
5. For empty, loading and error states use a faint icon, one sentence and a relevant action.
   Keep live status and alert semantics. Let the player take its own space below the workspace.
6. Verify 320px long names, 390px touch, 1440px keyboard and mouse, both themes and reduced motion.

## Video work pages

Keep Kho video, Dựng mới, Biên tập and Kho mẫu in that order. Video mới opens Dựng mới.
The four focused views replace the tabs with WorkBar and leave Video active on the rail.
Use go() to enter a focused view so Back can restore the previous filters. Provide a fallback
for direct links. Keep the opener accessible by keyboard.

Use the approved [work layout](../docs/mockups/studio/work.css) and
[markup](../docs/mockups/studio/work.js). The source area shows a drop zone and a paste field
until a file is selected. Then it shows a still, filename, measured facts and Đổi. Open Chooser
with showModal(). It has two source tabs, search, local file selection, a scrolling video grid
and the Hủy and Dùng tệp này actions. At 640px and below the dialog fills the viewport.
Use a native progress element and Dừng while working. Leave progress indeterminate without
a measured percentage. On failure keep the reason visible and the log under Chi tiết lỗi.

Import the following from `src/shared/work`. The names in braces are React props.

- `WorkBar({back, onBack, title, children?})`, `Segments({items, value, onChange, label, className?})`.
  Items are pairs of string id and React label. Use inline or fill as in the mockup.
- `Tick({title, note?, checked, onChange})`, `Dial({name, value, display?, min?, max?, step?, onChange})`,
  `Still({src?, position?})`, `Wave({peaks})` with normalized amplitudes.
- `Transport({now, duration, playing, muted, onPlay, onSeek, onMute, onFullscreen})` uses seconds.
  `clock(seconds)` and `secs(seconds)` round to tenths and use a decimal comma.
- `Recent({title, rows, empty, loading?, retry?})` accepts rows of `{src?, name, note, to}`,
  where to is the hash path without the leading #/.
- `SourcePicker({value, onChange, many?, accept?, storageKey?})` takes Source or null and calls
  onChange for each upload or null on Đổi. Use a distinct storageKey per picker to recover a
  download after reload. `Chooser({onClose, onPick, onFile})` passes a ref to onPick.
  `getSource(ref)` resolves it to public metadata. The clips endpoint returns Source[].
- `useJobs(owner)` returns a React Query result with Job[] data. Invalidate the query key
  `['work', 'jobs', owner]` after submitting. `TaskCard({job, onChange?})` handles stop and retry.
- `useAutosave(base, save)` takes `save(value, base, {keepalive}) => Promise<{base: string}>`.
  Mount by session key. Keep the local input controlled, call change(value) on edits and attach
  onBlur. The hook serializes writes after 600 ms, on blur, pagehide and unmount. Forward
  keepalive to fetch. Throw ApiError with status 409 for a conflict. Keep local text and show
  the AI change notice in .work-note. For error show Chưa lưu được and call retry() on request.
  Use reset(newBase) only after accepting the replacement. flush() waits for pending edits.
- Get `startChat({title?, slug?, text})` from `useApp()` in shell/app. It opens a fresh conversation,
  keeps the original draft and waits for the user to send.
