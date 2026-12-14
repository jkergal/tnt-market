# Design components extract — `stock-entry`

Source: `specs/mockup/tnt/stock-entry/consolidated/mixed-batch.html` (consolidated on
`2026-12-07`, "Garnet Refined"), plus `set-lock`, `not-found`, `unlocked`, `unlocked-center` and
`resume-session` for the states they alone show. Screenshot: `mixed-batch.png`
(+ `mixed-batch.mobile.png`). Companion tokens doc: `design-tokens.md`
(+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new.
`src/design-system/` only exports the `cn` class-merging utility, which the
ported components would use.

Components split in two groups: generic design-system candidates (button,
badge, key cap, select, panel, popover, chip group, segmented control,
stepper, top bar) and stock-entry feature candidates that know the domain
(card image, printing tile, add target, session line, last-added banner,
resume card). Badges for set code, condition, language and finish are shared
with the storefront and belong in `src/features/shared` once a second feature
uses them.

## 1. Component inventory

### `Button`

- **Maps to family**: `Button`.
- **Variants observed**: `primary` (garnet fill + inner edge: `.se-btn-primary`, `.se-add-mini--primary`, `.se-skip`); `secondary` (control fill + control border: `.se-btn-secondary`, `.se-banner-undo`, `.se-qty-add`, `.se-add-mini`); `ghost` (border, no fill: `.se-ghost-btn`); `tool` (no border, hover fill: `.se-tool-btn`); `warning` (`.se-resolve`, amber 60% border + 8% tint); `danger-outline` (`.se-retry`, coral border); `icon` (`.se-undo`, `.se-menu-btn`, `.se-lock-remove`, `.se-badge-x`, `.se-select-open`); `foil` (`.se-add-mini--foil`, foil surface + foil border). Sizes: `sm` 1.75rem, `md` 2.25rem, `lg` 2.75rem, `xl` 3.5rem (resume primary).
- **States observed**: default, disabled (`.se-add-mini:disabled`: opacity 0.45 + line-through, used for "no normal printing"), `aria-expanded="true"` (garnet text border + subtle fill). Hover, active (scale) and focus exist in CSS but are not frozen.
- **Anatomy**: optional leading icon → label (one line, or two lines main + summary for `.se-qty-add`) → optional trailing key cap or chevron.
- **Tier 3 component tokens implied**: `--tnt-button-primary-{bg,bg-hover,fg,edge}` (exist), `--tnt-button-secondary-{bg,bg-hover,border}` → `--tnt-color-bg-control` / `--tnt-color-bg-raised` / `--tnt-color-border-control`, `--tnt-button-warning-{border,bg}`, `--tnt-button-danger-{border,bg-hover}`, `--tnt-control-height-{sm,md,lg}` (exist).
- **Notes**: labels centred with `inline-flex` + `line-height: 1`. On garnet, focus is `--tnt-button-primary-edge, --tnt-focus-ring` so the ring stacks on the inner edge. Only one primary per group.

### `AddTarget` (feature: stock-entry)

- **Maps to family**: none — new family candidate (large two-line `Button`).
- **Variants observed**: `normal` (`.se-add-primary`, garnet) and `foil` (`.se-add-secondary`, foil surface + 1px foil border); with or without trailing chevron (`.se-add-aside`) when État / Langue are not locked.
- **States observed**: default; popover open (`unlocked-center`). Hover / active (`scale(0.985)`) not frozen.
- **Anatomy**: figure (`+1` / `Foil +1`, display font `xl`) → summary line (`Normal · NM · FR` or `Normal · à préciser`) → right column: key cap (`Entrée` / `Maj+Entrée`) and optional chevron, spanning both rows.
- **Tier 3 component tokens implied**: `--tnt-add-target-primary-height`, `--tnt-add-target-secondary-height` (exist, 5.25rem), `--tnt-foil-surface`, `--tnt-foil-surface-hover`, `--tnt-foil-border` (exist).
- **Notes**: both variants share a 1px transparent border so their padding and alignment are identical; `flex: none` so they never shrink. The accessible name includes the locked values.

### `Badge` (set code, condition, language, finish, count, pending)

- **Maps to family**: `Badge`.
- **Variants observed**: `setcode` (outline, min 2.25rem); `condition` (MT / NM / EX / GD / LP / PL / PO: dot + code, condition colour at 45% border / 10% fill); `language` (control fill, subtle border); `finish` (outline; `foil` gradient border; `etched` dashed silver); `count` (nav counter); `pending` (dashed warning, `état ?` / `langue ?`); `value` (locked value inside a select, 1.75rem with a remove cross). Density: default 1.25rem, `dense` 1.125rem in session lines (secondary text colour).
- **States observed**: static only.
- **Anatomy**: optional dot (`::before`, 0.375rem) → code text → optional long name (`· Near Mint`, hidden on mobile) → optional remove button.
- **Tier 3 component tokens implied**: `--tnt-badge-height` (1.25rem), `--tnt-badge-height-dense` (1.125rem), `--tnt-badge-padding-inline` (0.25rem), `--tnt-badge-condition-{border,bg}-mix`, `--tnt-badge-radius` → `--tnt-radius-sm`.
- **Notes**: one shared box model with key caps (2xs, weight 400, `line-height: 1`, no letter-spacing). Status is never colour-only: the code is always printed.

### `Kbd` (key cap)

- **Maps to family**: none — new family candidate.
- **Variants observed**: default (1.25rem), `mini` (1rem, in the hint row), `on-accent` (transparent, 50% foreground border, inside garnet targets), `on-foil` (control fill and control border).
- **States observed**: static only.
- **Anatomy**: label (single key or chord such as `Ctrl K`), optional arrow icons.
- **Tier 3 component tokens implied**: `--tnt-kbd-edge` (inset bottom line), `--tnt-kbd-on-accent-border`.
- **Notes**: hidden below 768px everywhere (no physical keyboard assumed).

### `Select` / locked-value field

- **Maps to family**: `Select`.
- **Variants observed**: `empty` (`À chaque ajout`, muted, open lock icon in label); `locked` (value badge + cross + chevron opener); `disabled` (opacity 0.55).
- **States observed**: empty, locked, disabled. Open list not represented.
- **Anatomy**: label row (lock icon → label → optional key cap) → field (value or badge → remove cross → chevron).
- **Tier 3 component tokens implied**: `--tnt-entry-field-height` (exist, 3rem), `--tnt-select-min-width` (6.5rem).

### `EntryField` (search input)

- **Maps to family**: `Input`.
- **Variants observed**: active (garnet-text 1px border + 1px inset = 2px visual, sunken fill); `note` input (`.se-note-input`, control-border, 2.75rem).
- **States observed**: focused-looking active field, inert (`resume-session`, opacity 0.4). Placeholder only on the note.
- **Anatomy**: label row with hint (mini key caps + words) → box (search icon 1.25rem → input `lg` → nothing trailing).
- **Tier 3 component tokens implied**: `--tnt-entry-field-height`, `--tnt-input-active-border` → `--tnt-color-accent-text`.
- **Notes**: input is 16px on mobile to avoid iOS zoom-on-focus.

### `SetLock` (button / chip)

- **Maps to family**: none — new family candidate (toggle chip).
- **Variants observed**: `off` (`.se-lock-btn`, dashed control border); `on` (`.se-lock-chip`, accent-subtle fill, accent-edge border, lock icon in accent-text, remove button).
- **States observed**: off (`mixed-batch`), on (`set-lock`).
- **Anatomy**: lock icon → label (`MH2 + H2R`) → remove button (2.25rem).
- **Tier 3 component tokens implied**: `--tnt-lock-chip-{bg,border,icon}` → `--tnt-color-accent-subtle` / `-edge` / `-text`.

### `Panel`

- **Maps to family**: `Card` (surface container).
- **Variants observed**: picker, preview (`--large` in set-lock), session, forms (not-found), resume card (2px garnet top rule).
- **States observed**: default, inert (opacity 0.4).
- **Anatomy**: head (title `xs` 600 → hint or actions) → body (scrolls inside on desktop).
- **Tier 3 component tokens implied**: `--tnt-panel-bg`, `--tnt-panel-border`, `--tnt-panel-edge` (exist).

### `CardImage` (feature: shared catalogue)

- **Maps to family**: none — new family candidate.
- **Variants observed**: `hero` (preview, height clamped to viewport, hero shadow); `tile` (printing); `thumb` (3rem session line); `empty` (dashed placeholder with icon and label, not-found); `thumb-empty` (session placeholder).
- **States observed**: loaded, empty.
- **Anatomy**: `img` with 63:88 ratio and card-shaped radius `4.75% / 3.4%`.
- **Tier 3 component tokens implied**: `--tnt-card-ratio` (exist), `--tnt-radius-card`, `--tnt-card-hero-shadow` (exist), `--tnt-line-thumb-width` (exist).

### `PrintingTile` (feature: stock-entry, "Versions" grid)

- **Maps to family**: none — new family candidate.
- **Variants observed**: selected (2px accent-text outline + garnet check tag), unselected, unavailable normal (disabled `+1` + warning reason), locked mode (`+1` / `Foil +1` pair, 2fr / 3fr) and unlocked mode (single `+ Ajouter ⌄` trigger).
- **States observed**: selected, default, disabled action, trigger expanded with popover (`unlocked`).
- **Anatomy**: select button (card image + selected tag) → caption (set code + number, then treatment, always two rows) → actions row → optional reason.
- **Tier 3 component tokens implied**: `--tnt-picker-tile-min` (exist, 5.25rem), `--tnt-print-selected-border` → `--tnt-color-accent-text`.

### `Popover` (État / Langue quick pick)

- **Maps to family**: `Popover`.
- **Variants observed**: anchored left under a version trigger (18rem); anchored right under a centre target (`.se-add-anchor`); single confirm button or `+1` / `Foil +1` pair.
- **States observed**: open (`unlocked`, `unlocked-center`).
- **Anatomy**: État row (label 3.25rem → chips) → Langue row → actions.
- **Tier 3 component tokens implied**: `--tnt-popover-width` (18rem), `--tnt-popover-bg` → `--tnt-color-bg-elevated`, `--tnt-popover-shadow` → `--tnt-card-hero-shadow, --tnt-panel-edge`.
- **Notes**: real implementation must clamp to the panel edge; the frozen state does not.

### `ChipGroup` (radio chips)

- **Maps to family**: none — `ToggleGroup` candidate.
- **Variants observed**: condition codes, language codes.
- **States observed**: `aria-checked="true"` (accent-text border, raised fill, 600), default.
- **Anatomy**: chips 1.75rem, min width 1.75rem, 2px gap.

### `SegmentedControl` (Normal / Foil)

- **Maps to family**: `ToggleGroup` / `Tabs` candidate.
- **Variants observed**: 2 options; `foil` option takes the foil border when checked.
- **States observed**: Normal checked.
- **Anatomy**: frame (2px padding, sunken) → segments (`md` height, radius `md - 2px`).

### `Stepper`

- **Maps to family**: none — `NumberInput` candidate.
- **Variants observed**: full width in the multi-add block.
- **Anatomy**: minus button → tabular value → plus button, inside a sunken bordered frame (2.75rem tall).

### `SessionLine` (feature: stock-entry)

- **Maps to family**: none — list item candidate.
- **Variants observed**: default, `new` (success marker + 6% tint), `failed` (danger marker + 8% tint, `Échec` status, `Réessayer`), `resolve` (warning marker + 8% tint, italic name, set aside).
- **States observed**: all four (`mixed-batch`). Hover not frozen.
- **Anatomy**: thumbnail (spans rows) → row 1: name (600, ellipsis) → price or status → row 2: set code · number → condition, language, finish badges (dense) → `×N` right → side column: undo or retry, vertically centred.
- **Tier 3 component tokens implied**: `--tnt-line-marker-width` (exist), `--tnt-line-thumb-width` (exist), `--tnt-line-tint-{success,danger,warning}`, `--tnt-session-width` (exist, 24rem).

### `LastAddedBanner` (feature: stock-entry)

- **Maps to family**: none — `Toast` / inline notice candidate.
- **Variants observed**: success only.
- **Anatomy**: label (`Dernier ajout`, success colour, icon) → body (card name display `md`, badges, separators) → undo button with key cap.
- **Tier 3 component tokens implied**: `--tnt-line-marker-width` (2px success inset, shared with session lines), `--tnt-shadow-sticky` (mobile).

### `ResumeCard` (feature: stock-entry)

- **Maps to family**: `Card` + `DescriptionList`.
- **Variants observed**: single.
- **Anatomy**: title (display `xl`) → text → facts (`dl`, 4 columns, label muted 400 / value 600, between hairlines) → actions (primary 3.5rem, secondary) → note.
- **Tier 3 component tokens implied**: `--tnt-resume-width` (40rem), `--tnt-resume-rule` → `--tnt-color-accent`.

### `TopBar`

- **Maps to family**: none — app shell candidate.
- **Variants observed**: desktop (brand + tag, nav with counter, palette button, tools, user); compact (< 1024px, labels hidden); mobile (< 768px, menu button, current page label).
- **Anatomy**: 2px garnet top rule → brand (logo + "Troc'n'Troll" wordmark, both 2.25rem, + tag) → nav links (current: 600 + 2px accent-text underline) → actions (palette button 15rem with key cap, tool buttons, avatar + role).
- **Tier 3 component tokens implied**: `--tnt-topbar-height` (exist, 3rem; 3.5rem on mobile), `--tnt-topbar-rule` (exist).

### Components added or reworked in the 2026-12-07 consolidation

- **`LockBar`** (feature: stock-entry) — one bar (État | Langue) above the Versions panel, same border, radius and top highlight as `Panel`. Removable value badges, bare chevrons, empty state "À chaque ajout". Replaces the two labelled `Select` fields of the entry bar. Below 768px: halves side by side, key caps and value names hidden.
- **`SearchBar` with set lock** — no label and no hint line above (the input keeps `aria-label="Carte"`); the set lock lives inside its left (`--tnt-size-lock-set`, panel background, 1px divider, `Alt+S` key cap). With a lock: garnet-tint chip with cross. Height `--tnt-size-search`, typed text `--tnt-type-entry`.
- **`AddTarget`** — now `+1` (garnet) and `Foil +1` (`--tnt-foil-fill`, black text) side by side in the stage's right column. Figure, caption, key cap underneath; key cap goes right when the stage container is wider than 44rem. Height `--tnt-size-cta`. A multi-add row sits directly under them: "Plusieurs exemplaires", Normal/Foil segmented control, stepper, "Ajouter ×N" button (`--tnt-size-multi`).
- **`ForThisAddCard`** ("Pour cet ajout", feature: stock-entry) — borderless card (`--tnt-surface-inset-card`) holding État chips (4 columns × 2 rows) and Langue chips (12 languages, 6 columns × 2 rows, `title` with the French name). States: preselected from the last add (`unlocked`); empty with "à préciser" captions, amber prompt and accent ring (`unlocked-center`). The central `+1` / `Foil +1` use these chips instead of opening a popover; the tile `+ Ajouter ⌄` popover stays and now offers the 12 languages.
- **`PriceEvolutionCard`** — borderless card, 7-point line chart (accent-text stroke) and a 3-state trend sentence coloured with `--tnt-color-trend-{up,down,flat}`.
- **`StatCard`** — three cards at the top of the session column (cards, lines OK, total value: 412 / 318 / 2 140 €). The latest session line carries `--tnt-line-success-tint` and a 2px success marker.
- **`PrintingTile`** — 3 columns, reserved subtitle line, `+1` / `Foil +1` row (2fr 3fr, `--tnt-size-tile-action`). A missing finish renders only the existing button at full width (no disabled button). Eye button (`.se-peek`, 44px) below 1024px.
- **`Footer` ("Dernier ajout")** — full-width footer replacing the banner; holds the "Session" button below 1024px.
- **`Modal` / `Drawer`** (below 1024px) — the stage opens as a centred modal (tablet) or full screen (mobile) with sticky header and close button; the session opens as a right drawer (`min(22.5rem, 100vw - 2.75rem)`) with scrim and `Esc`. Closed state is the frozen state; the small open/close script is cosmetic.
- **`Glow`** — `--tnt-glow-stage` behind the card and `--tnt-glow-card-selected` on the card.
### `StatusLabel`

- **Maps to family**: none — inline status text.
- **Variants observed**: `danger` (`Échec`), `warning` (`À résoudre`), success label in the banner.
- **Anatomy**: icon → text, `xs` 600, label tracking. Never filled.

## 2. Responsive behavior

| Component family | Base (desktop) | At breakpoint(s) |
|---|---|---|
| TopBar | Full nav, labels, tag, role, key caps | < 1024px: labels, tag, role and tool key caps hidden; < 768px: menu button replaces nav, current page label shown, 3.5rem tall, 44px buttons |
| EntryField / Select / SetLock | One row: lock, field, locked values | < 1024px: locked values on their own full-width row; < 768px: single column, lock 2.75rem full width, two selects share a row, long value names hidden, input 16px, hints and key caps hidden |
| Panel (workspace) | 3 columns: versions / preview / session; app fills `100dvh`, panels scroll inside | < 1024px: 2 columns, versions full width on top, session `min-height 20rem`; < 768px: single column, page scrolls, session list not scrolled |
| PrintingTile grid | Auto-fill, min 5.25rem, vertical scroll | < 1024px: min 6rem; < 768px: one horizontal scrolling row, 6.5rem tiles, scroll snap, 44px buttons |
| Popover | Absolute under its trigger, list stops scrolling while open | < 1024px: fixed to the bottom of the screen with safe-area inset |
| CardImage (hero) | Height clamped to the viewport | < 1024px: 17rem; < 768px: 38% width, max 9.5rem |
| AddTarget | ≥ 5.25rem, key caps visible | < 768px: 4.5rem, key caps hidden |
| LastAddedBanner | Inline above the workspace | < 768px: sticky at the bottom, wraps, undo 2.75rem, key cap hidden |
| ResumeCard | 4-column facts, 1.5rem padding | < 768px: 2-column facts, 1rem padding, key cap hidden |
| LockBar / SearchBar | Search bar, then lock bar above Versions (picker column) | < 1024px: stacked on top of the page, Versions fill the rest; < 768px: set lock is an icon button, halves side by side |
| Stage (card, ForThisAddCard, AddTarget, PriceEvolutionCard) | Panel between picker and session; `+1` / `Foil +1` side by side in the right column | 1024-1279px: stacked above Versions; < 1024px: modal (tablet) or full screen (mobile), order card → "Pour cet ajout" → CTAs → multi-add → price evolution on mobile. This is also the DOM order (the price card is the last grid child, placed under the card from 768px up), so no CSS `order` is needed |
| Session column | 22.5rem, full height to the footer | 1024-1279px: sticky right column; < 1024px: right drawer opened from the footer |
| Badge / Kbd / SessionLine | Same at all sizes | Kbd hidden < 768px; session line keeps its thumbnail |

## 3. Class composition notes

The project uses Tailwind v4 and `cn()`. The mockup is plain BEM-like rules
(`se-*`), so the grouping below is guidance for the port:

- Layout / spacing go to utilities (`grid`, `gap-*`, `p-*`) bound to the `--tnt-spacing-*` scale through `@theme`.
- Colour / surface / shape go through semantic tokens only (`bg-[--tnt-color-bg-control]` or a theme alias), never primitives.
- Variants (`primary` / `secondary` / `ghost`, badge kinds, line states) map naturally to a variant helper (for example `cva`) composed with `cn()`.
- Foil surfaces use a double background (`padding-box` + `border-box`) that utilities cannot express well: keep a small component class or a Tier 3 token.
- `:has(.se-popover)` and `color-mix()` tints need arbitrary values or component CSS.

## 4. Open questions / gaps

- Open states not represented: select lists, user menu, shortcuts panel, command palette, mobile menu.
- Hover, active and focus states exist in CSS but no variant freezes them.
- No loading state (search in progress, add pending), no empty session, no offline / retry-all state.
- Popover clamping to the panel edge and keyboard handling (roving focus in chip groups) are not designed.
- `resume-session.html` has no session line in its markup; its CSS matches the other variants, so a future line there gets the thumbnail column.
- Disabled styling relies on opacity; a dedicated disabled token may be needed for contrast checks.
