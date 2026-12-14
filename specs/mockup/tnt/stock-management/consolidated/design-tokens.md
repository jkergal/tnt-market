# Design tokens extract — `stock-management`

Source: `specs/mockup/tnt/stock-management/consolidated/table.html` (consolidated on
`2026-12-10`, from `v1/`), cross-checked against the six other variants.
Screenshots: `table.png` (+ `table.mobile.png`).

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token/value below is new
relative to application code. `src/app/globals.css` only contains
`@import 'tailwindcss';`, there is no `tokens.css`, and `src/design-system/`
only holds the `utils/` folder.

This mockup copies the `:root` block of `tnt/stock-entry/consolidated`
("Garnet Refined") verbatim, through the identical copy in
`tnt/order-preparation/consolidated`. That folder's `design-tokens.md` is the
full table. Those values must be adopted once, not three times, so they are
marked **anchor** below and not re-specified. Only what this screen adds is
proposed as new. Names are the ones declared in the mockup's second `:root`
block unless marked *proposed*.

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| Garnet Refined primitives, semantics, type scale, spacing, radius, control heights, top bar, panel, buttons, badges, focus ring | `tnt/stock-entry/consolidated` `:root` | Reuse the anchor — do not add a second primitive |
| `--tnt-color-scrim` | also declared by `tnt/order-preparation/consolidated`, at **86%** | Same name, different mix (78% here) — pick one, see Section 6 |
| Table, history, palette and thumbnail sizes, selected row, drawer shadow | *(nothing in the anchors or in `src/`)* | New — proposed below |
| Application token files | *(none)* | New when the design system is implemented |

## 1. Color

Theme: dark (`color-scheme: dark`). The screen adds **no new hex value**. Every
new colour is a `color-mix()` of anchor semantics.

Anchor colours this screen actually uses (the hex is the anchor primitive; the
semantic is what the `sm-*` components reference):

| Value | Role observed in this mockup | Tier 1 primitive | Tier 2 semantic | Verdict |
|---|---|---|---|---|
| `#0e0c0c` | Page background, drawer shadow, history scrim | `--tnt-primitive-neutral-950` | `--tnt-color-bg-base` | anchor |
| `#161312` | Panels, table cells, filter panel, palette, toast, sheet footer | `--tnt-primitive-neutral-900` | `--tnt-color-bg-elevated` (`--tnt-panel-bg`) | anchor |
| `#1d1918` | Table header, row hover, active and editing rows, control hover | `--tnt-primitive-neutral-850` | `--tnt-color-bg-raised` | anchor |
| `#241f1e` | Selects, quick filters, chips, "Filtres" button, stepper, close and undo buttons | `--tnt-primitive-neutral-800` | `--tnt-color-bg-control` | anchor |
| `#0a0808` | Search box, check box well, edit input, palette footer, scrim base | `--tnt-primitive-neutral-1000` | `--tnt-color-bg-sunken` | anchor |
| `#2b2523` | Row and section dividers, thumbnail ring | `--tnt-primitive-neutral-750` | `--tnt-color-border-subtle` | anchor |
| `#3a3230` | "After" box in history entries, palette icon | `--tnt-primitive-neutral-700` | `--tnt-color-border-default` | anchor |
| `#7d706c` | Control borders, check box, dotted underline of editable values | `--tnt-primitive-neutral-500` | `--tnt-color-border-control` | anchor |
| `#a39591` | Muted meta, "(règle)", sort icons, placeholders | `--tnt-primitive-neutral-400` | `--tnt-color-text-muted` | anchor |
| `#cfc4be` | Secondary text, table header, select chevron (hardcoded in the SVG data URI) | `--tnt-primitive-neutral-300` | `--tnt-color-text-secondary` | anchor |
| `#f4eee7` | Primary text, active name underline | `--tnt-primitive-neutral-50` | `--tnt-color-text-primary` | anchor |
| `#a3182f` | Checked box, validate button, filter count, "Enregistrer", selected row mix | `--tnt-primitive-garnet-700` | `--tnt-color-accent` (`--tnt-button-primary-bg`) | anchor |
| `#b51f38` | Validate and primary hover | `--tnt-primitive-garnet-600` | `--tnt-color-accent-hover` | anchor |
| `#e0566a` | Checked box border, highlighted palette option ring | `--tnt-primitive-garnet-400` | `--tnt-color-accent-edge` | anchor |
| `#f27a8e` | Active filter outline, "(manuel)", sort arrow, selection marker, "Prix" journal type, "modifiée" | `--tnt-primitive-garnet-300` | `--tnt-color-accent-text` | anchor |
| `#2a0f14` | Selection bar, highlighted palette option | `--tnt-primitive-garnet-950` | `--tnt-color-accent-subtle` | anchor |
| `#6ccb8f` | Toast marker and icon, "Ajout" journal type | `--tnt-primitive-jade-300` | `--tnt-color-status-success` | anchor |
| `#e9b949` | Held-cards note icon, "Annulation" journal type | `--tnt-primitive-amber-300` | `--tnt-color-status-warning` | anchor |
| `#ff9a72` | "Retirer du stock" (button, sheet zone), "Retrait" journal type | `--tnt-primitive-coral-300` | `--tnt-color-status-danger` | anchor |
| `#9fdc5a` and the other condition steps | Condition badges (NM, EX…) | `--tnt-primitive-green-300` … | `--tnt-color-condition-*` | anchor |
| `#8ee7f5` `#c3b4ff` `#f1dc9a` / `#d9d3cc` | Foil / Etched finish badges | `--tnt-primitive-foil-*` / `-etched-silver` | `--tnt-color-foil-1/2/3`, `--tnt-color-etched` | anchor |

New colours (all derived, no new primitive):

| Value | Role observed in this mockup | Proposed Tier 1 primitive | Proposed Tier 2 semantic |
|---|---|---|---|
| `color-mix(in srgb, bg-sunken 78%, transparent)` | Veil behind the palette and the filter bottom sheet | — | `--tnt-color-scrim` |
| `color-mix(in srgb, accent 24%, bg-elevated)` | Selected table row | — | `--tnt-color-row-selected` |
| `color-mix(in srgb, bg-base 72%, transparent)` | Veil behind the history and stock sheet drawers | — | `--tnt-color-scrim-drawer` (*proposed*, or merge with `--tnt-color-scrim`) |
| `color-mix(in srgb, text-primary 7%, bg-elevated)` | Price edit popover surface | — | `--tnt-color-bg-popover` (*proposed*) |
| `color-mix(in srgb, text-primary 10% / 16%, transparent)` | Popover cancel button, rest / hover | — | `--tnt-color-bg-tint` / `-tint-hover` (*proposed*) |
| `color-mix(in srgb, status-danger 8%, bg-elevated)` | "Retirer du stock" zone in the stock sheet | — | `--tnt-color-danger-subtle` (*proposed*) |
| `status-danger` at 60% (border) / 12% (hover fill) | Danger outline button | — | component recipe on `sm-danger` |
| `accent-text` at 45% | Selection bar bottom border | — | component recipe on `sm-selbar` |
| `kind-color` at 55% (border) / 10% over bg-elevated (fill) | Journal type chip | — | component recipe on `sm-kind` |

State colours: success (toast, "Ajout"), warning (held-cards note,
"Annulation"), danger ("Retirer du stock", "Retrait"). Manual price and
journal "Prix" use `--tnt-color-accent-text` as a secondary signal, always
next to a word.

## 2. Typography

| Family | Used for (role) | Weight(s) seen |
|---|---|---|
| IBM Plex Sans | Body, table, filters, badges, buttons, palette, toast | 400, 500, 600, 700 |
| Bricolage Grotesque | Page title, card names, result and selection counts | 600 |

Both are loaded through Google Fonts `<link>` tags (anchor).

The anchor scale is `--tnt-type-2xs` 0.6875rem through `--tnt-type-2xl`
1.5rem. Roles specific to this screen:

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| Page title (`sm-title`) | 1.5rem (`--tnt-type-2xl`) | 1.1 | 600 | -0.01em | `--tnt-font-title-page-*` (same as order preparation) |
| Card name in table (`sm-name`) | 0.875rem (`--tnt-type-base`) | 1.25 | 600 | 0 | `--tnt-font-title-card-sm-*` |
| Result count figure | 1.125rem (`--tnt-type-lg`) | inherited | 600 | 0 | `--tnt-font-count-*` |
| Selection count figure | 1.375rem (`--tnt-type-xl`) | inherited | 600 | 0 | `--tnt-font-qty-*` (order preparation) |
| Table body | 0.8125rem (`--tnt-type-sm`) | inherited 1.45 | 400, values 600 | 0 | `--tnt-font-table-*` |
| Table header | 0.75rem (`--tnt-type-xs`) | inherited | 600 | 0.015em (`--tnt-tracking-label`) | `--tnt-font-table-head-*` |
| Header sub-line ("réservée / dispo.") | 0.6875rem (`--tnt-type-2xs`) | inherited | 400 | 0 | `--tnt-font-caption-*` |
| Field and quick-filter labels | 0.75rem | inherited | 500 | 0.015em | `--tnt-font-label-*` |
| Search, palette field | 1rem (`--tnt-type-md`) | inherited | 400 | 0 | `--tnt-font-input-lg-*` |
| Selects and inputs | 1rem below 768px, 0.8125rem from 768px | inherited | 400 | 0 | `--tnt-font-input-*` |
| Price and quantity in edit fields | 0.8125rem (1rem below 768px) | inherited | 600 | 0 | `--tnt-font-input-value-*` |
| Journal type chip | 0.6875rem | 1 | 600 | 0.015em | `--tnt-font-badge-*` (anchor) |
| Palette order code | 0.8125rem | inherited | 700 | 0.08em | `--tnt-font-order-number-*` (order preparation) |
| Day separators, panel section titles | 0.75rem | inherited | 600 | 0.015em | `--tnt-font-overline-*` |

## 3. Spacing

Anchor scale, used throughout: `--tnt-spacing-1` 0.25rem, `-2` 0.5rem, `-3`
0.75rem, `-4` 1rem, `-6` 1.5rem (`-5` and `-8` are declared, not used by
`sm-*`).

Ad hoc values on this screen:

| Value | Where observed | Proposed primitive |
|---|---|---|
| 1px | Hairline borders, sticky card-column edge, thumbnail ring | keep as a border, not a space token |
| 2px | Check box border, row selection marker | `--tnt-line-marker-width` already covers the marker |
| 0.125rem | Chip inner gap, edit hint row gap, before/after stack | `--tnt-primitive-space-0-5` |
| 0.1875rem | Card text stack gap | keep with `sm-card-text` |
| 0.3125rem | Filter count and journal chip side padding | keep with the component (equals `--tnt-radius-md`) |
| 0.375rem | Table cell padding, cell button padding, popover gap, name button gap | `--tnt-primitive-space-1-5` (also proposed by order preparation) |
| 2rem | Cell buttons, icon buttons, name button min height (desktop) | `--tnt-control-height-xs` (*proposed*) |
| 4.5rem | Stepper value column | keep with `sm-stepper` |
| 6.5rem / 8rem | Popover price input / quick select max and sheet price input | keep with the component |
| 12rem | Minimum card column width | keep with `sm-table` |
| 14rem / 18rem | Minimum listing height (app shell) / minimum table scroll height | keep with the layout |
| 9rem / 9.5rem / 11.5rem | `auto-fit` minimum column of sheet grid / filter grid / filter panel | keep with the component |
| 12dvh | Palette offset from the top from 768px | keep with `sm-palette` |

## 4. Radius, border, shadow

| Value | Property | Where observed | Proposed token |
|---|---|---|---|
| 0.1875rem / 0.3125rem / 0.5rem | radius | Check box, filter count, journal chip, palette icon / controls, chips, cell and icon buttons, edit input / filter panel, selection bar top, popover, palette, toast, danger zone | anchor `--tnt-radius-sm` / `-md` / `-lg` |
| 50% | radius | Journal type dot, avatar | `--tnt-radius-full` (*proposed*, also by other screens) |
| 4.75% / 3.4% | radius | Placeholder card thumbnail | `--tnt-radius-card-image` (*proposed*, anchor) |
| 1px subtle / default / control | border | Dividers, "after" box, controls | anchor |
| 1px dashed control | border | Placeholder thumbnail | same recipe as anchor placeholders |
| 1px accent-text + inset 1px accent-text | border + box-shadow | Active select, active quick filter, pressed type toggle | `--tnt-ring-active` (*proposed*: `inset 0 0 0 1px var(--tnt-color-accent-text)`) |
| 1px dotted control, offset 0.25em | text-decoration | Editable values in cells | component recipe on `sm-cellbtn` |
| inset 2px accent-text / text-primary | box-shadow | Selected / active row marker, selection bar marker | anchor `--tnt-line-marker-width` |
| `-1.25rem 0 2.5rem` bg-base 80% | box-shadow | History and stock sheet drawer | `--tnt-drawer-shadow` → `--tnt-shadow-drawer` |
| panel edge + `0 0.25rem 0.75rem` sunken 60% + `0 1.5rem 3rem -0.75rem` sunken | box-shadow | "Tous les filtres" panel | `--tnt-shadow-popover-lg` (*proposed*) |
| panel edge + `0 0.125rem 0.25rem` sunken 60% + `0 0.875rem 1.75rem -0.5rem` sunken 95% | box-shadow | Price edit popover | `--tnt-shadow-popover` (*proposed*) |
| `inset 0 1px 3px` sunken 90% | box-shadow | Price edit input | `--tnt-shadow-inset-field` (*proposed*) |
| `0 1px 2px` sunken 70% | box-shadow | Popover buttons | `--tnt-shadow-raise-xs` (*proposed*) |
| `0 -0.75rem 1rem -0.5rem` sunken 80% | box-shadow | Stock sheet sticky footer | `--tnt-shadow-bar` (order preparation proposes `--tnt-bar-shadow`; merge) |
| `0 0 0 100vmax` scrim | box-shadow | Filter bottom sheet veil below 768px | component recipe (no extra element) |
| inset 0 1px 0 5% text | box-shadow | Panels, popovers, palette, toast, danger zone | anchor `--tnt-panel-edge` |
| `0 1.25rem 2rem -1rem` sunken | box-shadow | Palette, toast | anchor `--tnt-card-hero-shadow` |
| focus double ring | box-shadow | Search, quick filters, check box, name button, edit input | anchor `--tnt-focus-ring` |

New screen tokens:

| Name | Value | Role | Proposed tier |
|---|---|---|---|
| `--tnt-size-history-col` | `23rem` | Side panel (history, stock sheet) column and drawer width | Tier 3 → `--tnt-size-side-panel` |
| `--tnt-size-stock-table` | `60rem` | Minimum width of the stock table | Tier 3 |
| `--tnt-size-journal-table` | `64rem` | Minimum width of the journal table | Tier 3 |
| `--tnt-size-stock-thumb` | `2rem` | Thumbnail in table rows (2.5rem in the side panel head) | Tier 3 |
| `--tnt-size-palette` | `38rem` | Command palette width | Tier 3 |
| `--tnt-size-check-hit` | `2.75rem` | Row check box hit area and sticky column width | Tier 3 (equals `--tnt-control-height-lg`) |
| `--tnt-color-scrim` | sunken at 78% | Palette and bottom sheet veil | Tier 2 |
| `--tnt-color-row-selected` | accent 24% over bg-elevated | Selected row | Tier 2 |
| `--tnt-drawer-shadow` | see above | Drawer | Tier 2, `--tnt-shadow-drawer` |

Other fixed sizes: page max-width `90rem` (as the anchors); filter panel
`min(42rem, 100%)` wide, `min(34rem, 100dvh - 12rem)` tall, bottom sheet
`88dvh` max; toast `min(40rem, 100vw - 1.5rem)`; palette input row 3.5rem;
top bar search `clamp(15rem, 18vw, 18.75rem)`, `clamp(11rem, 19vw, 15rem)`
below 1280px (deviation from the anchor, see README).

## 5. Breakpoints & responsive behavior

Responsive level: `desktop+mobile`. Breakpoints are the Tailwind defaults
written in rem, inherited from the anchor. The project defines no custom
breakpoint. The screen adds height conditions and container queries.

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| `(max-width: 89.99rem)` | anchor top bar | Role label hidden |
| `(max-width: 84.99rem)` | anchor top bar | Tool labels and user name hidden |
| `(max-width: 79.99rem)` (1280px) | `--tnt-breakpoint-xl` | Tighter top bar; search keeps its placeholder at `clamp(11rem, 19vw, 15rem)` (truncated) |
| `(min-width: 64rem)` (1024px) | `--tnt-breakpoint-lg` | Side panel (history, stock sheet) becomes a 23rem right column; keyboard hint shown in the listing head; toast docks bottom-left |
| `(max-width: 63.99rem)` | `--tnt-breakpoint-lg` | Side panel is a fixed right drawer with a scrim |
| `(min-width: 48rem)` (768px) | `--tnt-breakpoint-md` | Controls shrink to 36px, chips to 28px; selection bar sticky; key caps shown in the toast and palette; palette offset 12dvh |
| `(max-width: 47.99rem)` | `--tnt-breakpoint-md` | Mobile header; selection actions in a 3-column grid without icons; 44px cell, icon and edit buttons; 24px check box; filter panel becomes a bottom sheet; `Entrée` / `Échap` hints hidden |
| `(min-width: 48rem) and (min-height: 36rem)` | `--tnt-breakpoint-shell` (*proposed*: md + 36rem height) | App shell: the page never scrolls, only the table area (and the side panel) scrolls |
| `(min-width: 64rem) and (min-height: 36rem)` | — | Side panel stretches to the listing height, one scroll box |
| `(max-width: 47.99rem), (max-height: 35.99rem)` | — | Page scrolls; table keeps horizontal scroll only, grows to full height |
| `@container sm-filters (max-width: 72rem)` | container, not a token | "Finition" quick filter hidden |
| `@container sm-filters (max-width: 62rem)` | container | "Langue" quick filter hidden |
| `@container sm-filters (max-width: 52rem)` | container | "État" quick filter hidden |
| `@container sm-filters (max-width: 42rem)` | container | All quick filters hidden (search + "Filtres" only) |
| `(prefers-reduced-motion: reduce)` | — | Transitions, animations and smooth scroll removed |

## 6. Open questions / gaps

- `--tnt-color-scrim` is 78% here and 86% in `tnt/order-preparation/consolidated`, and the drawer scrim is a third recipe (bg-base 72%). Keep one or two named scrims when the token is adopted.
- `--tnt-size-history-col` now sizes both the history and the stock sheet. Rename it to a side-panel token when adopted.
- `journal.html` still uses the older filter grid (`sm-filter-grid`, labelled selects), not the one-row bar with the overlay. Decide whether the journal gets the bar too.
- Six variants still carry a stale `.sm-cell--editing { min-width: 12.5rem; }` rule; only `table.html` freezes an edit and has the floating-popover rule. Harmless (no editing cell there), drop it when porting.
- The select chevron stroke is hardcoded `#cfc4be` in a data URI. In the real component, draw it with an inline SVG or a mask using `currentColor`.
- The anchor copies glow, picker, session and entry-size tokens that this screen never uses. Their presence here is not a new requirement.
