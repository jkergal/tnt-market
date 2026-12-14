# Design components extract — `stock-management`

Source: `specs/mockup/tnt/stock-management/consolidated/table.html` (consolidated on
`2026-12-10`, from `v1/`), cross-checked against the six other variants. Screenshot: `table.png`.
Companion tokens doc: `design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new
relative to application code. `src/design-system/` only holds the `utils/` folder.

Families already proposed by the anchors are marked **anchor** and are not described again:
`tnt/stock-entry/consolidated/design-components.md` (`Button`, `Badge`, `Kbd`, `Panel`, `CardImage`, `TopBar`)
and `tnt/order-preparation/consolidated/design-components.md` (`Toast` with undo).

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| Primary and ghost buttons | anchor `Button` (`se-btn-primary`, `se-ghost-btn`) | Reuse — `se-ghost-btn:disabled` added (muted text, no fill) |
| Set, condition, language, finish badges, key cap, count, avatar | anchor `Badge`, `Kbd`, `Avatar` | Reuse |
| Panel, card image, back-office top bar | anchor `Panel`, `CardImage`, `TopBar` | Reuse — current section "Stock" (or "Journal"); search field widened (see README) |
| Toast with undo | order preparation `op-toast` | Reuse — `sm-toast` is the same recipe with a success marker |
| Filter bar, filter panel, chips, data table, check box, editable cell, price popover, selection bar, danger button, side panel (history, stock sheet), stepper, journal type, command palette, pager | *(no equivalent)* | New — propose below |

## 1. Component inventory

### `FilterBar` (`sm-filters--bar`, `sm-bar`, `sm-qf`, `sm-more-btn`)

- **Maps to family**: none — new. Composes `SearchField` + `QuickFilter` × 4 + `FilterButton`.
- **Variants observed**: inline (four quick filters visible at 1440px); reduced (quick filters drop out one by one through container queries); search + button only.
- **States observed**: quick filter default and active (`sm-qf--active`: accent-text 1px outline doubled by an inset ring); "Filtres" button closed and expanded (`aria-expanded="true"`, raised fill, secondary border); search focus ring (`:focus-within`). Hover declared, not frozen.
- **Anatomy**: search box (icon → input) → quick filters (inline label → select with drawn chevron) → "Filtres" button (funnel icon → label → active count badge).
- **Tier 3 component tokens implied**: `--tnt-filter-control-height` (`--tnt-control-height-lg`), `--tnt-filter-bg` (`--tnt-color-bg-control`), `--tnt-filter-border` (`--tnt-color-border-control`), `--tnt-ring-active`, `--tnt-filter-count-bg` (`--tnt-button-primary-bg`).
- **Notes**: the bar is a size container (`container: sm-filters / inline-size`), so opening the side panel narrows it like a smaller window. Quick selects use short option text (set codes); the panel uses full names. The chevron is an SVG background inset by the control's own left padding.

### `FilterPanel` (`sm-fpanel`)

- **Maps to family**: none — new. A `Popover` on desktop, a `BottomSheet` below 768px.
- **Variants observed**: anchored overlay under the "Filtres" button (right-aligned, `min(42rem, 100%)`, own scroll); bottom sheet over a scrim (`88dvh` max, safe-area padding).
- **States observed**: open (`filters-panel.html`), closed elsewhere. Active fields (`sm-select--active`, `sm-input--active`).
- **Anatomy**: head (title + active count → close button) → body (auto-fill grid of eight fields: set, état, langue, finition, prix range, quantité, date d'ajout, prix manuel toggles) → footer ("Tout effacer" link button → primary "Afficher les 184 résultats").
- **Tier 3 component tokens implied**: `--tnt-popover-bg` (`--tnt-color-bg-elevated`), `--tnt-popover-radius` (`--tnt-radius-lg`), `--tnt-shadow-popover-lg`, `--tnt-color-scrim`.
- **Notes**: closes with ×, Échap or a click outside (cosmetic JS only). The bottom-sheet veil is a `0 0 0 100vmax` shadow, not an extra element; the real component should use a proper backdrop for click-outside.

### `FilterChip` (`sm-chip`, `sm-linkbtn`)

- **Maps to family**: none — new (`Chip` with remove).
- **Variants observed**: active filter chip with a remove button; "Tout effacer" link button.
- **States observed**: default; remove button hover declared.
- **Anatomy**: label ("État : NM, EX") → remove button (× icon, square hit area).
- **Tier 3 component tokens implied**: `--tnt-chip-height` (lg below 768px, sm from 768px), `--tnt-chip-bg` (`--tnt-color-bg-control`).
- **Notes**: the remove button is a square of the chip height, with the chip's right radius.

### `DataTable` (`sm-scroll`, `sm-table`, `sm-row`, `sm-sort`)

- **Maps to family**: none — new.
- **Variants observed**: stock table (min 60rem), journal table (`sm-table--journal`, min 64rem, day separator rows `sm-day`).
- **States observed**: row default, hover (raised), selected (`--tnt-color-row-selected` + accent-text marker on the check column), active / sheet open (raised + text-primary marker, name underlined), editing (raised). Sorted column (`aria-sort`, accent-text arrow).
- **Anatomy**: sticky header → rows: check column (sticky left) → card column (sticky left, thumbnail → name button with pencil) → set and number → état → langue → finition → quantité (`réservée / disponible`) → prix (value + "(règle)" / "(manuel)") → added date → history icon button.
- **Tier 3 component tokens implied**: `--tnt-table-row-bg` (via the `--sm-row-bg` custom property), `--tnt-table-head-bg` (`--tnt-color-bg-raised`), `--tnt-table-cell-padding` (0.375rem), `--tnt-color-row-selected`, `--tnt-size-check-hit`, `--tnt-size-stock-thumb`, `--tnt-size-stock-table`.
- **Notes**: cells read their background from `--sm-row-bg` so sticky cells stay opaque in every row state. The whole row opens the stock sheet, except the cell buttons, check box and history button. Numbers are right-aligned, the bold available quantity always last.

### `RowCheckbox` (`sm-check`, `sm-box`)

- **Maps to family**: `Checkbox` — new.
- **Variants observed**: unchecked, checked, indeterminate (select-all in `bulk-selection.html`).
- **States observed**: all three frozen; focus ring on `:focus-visible`; hover border declared.
- **Anatomy**: 2.75rem hit area label → visually hidden input → 1.25rem box (1.5rem below 768px) with tick or dash.
- **Tier 3 component tokens implied**: `--tnt-checkbox-size`, `--tnt-checkbox-border` (`--tnt-color-border-control`), `--tnt-checkbox-checked-bg` (`--tnt-button-primary-bg`), `--tnt-checkbox-checked-border` (`--tnt-color-accent-edge`).

### `EditableCell` (`sm-cellbtn`, `sm-namebtn`)

- **Maps to family**: none — new.
- **Variants observed**: price cell, quantity cell, card name button.
- **States observed**: default (dotted underline on the value); hover (control border and fill, pencil icon visible); focus-visible (pencil visible, focus ring on the name button).
- **Anatomy**: value (bold, dotted underline) → source ("(règle)" / "(manuel)") → pencil icon (hidden until hover or focus).
- **Tier 3 component tokens implied**: `--tnt-cellbtn-height` (2rem, 2.75rem below 768px), `--tnt-cellbtn-hover-bg` (`--tnt-color-bg-control`).
- **Notes**: the pencil is the only hover-only affordance, and the dotted underline gives the same signal without hover.

### `InlineEditPopover` (`sm-edit`, `sm-cell--editing`)

- **Maps to family**: none — new.
- **Variants observed**: price edit (`table.html`).
- **States observed**: open with a value; validate and cancel hover declared.
- **Anatomy**: row (input → € → validate button → cancel button) → hint ("Règle : 14,90 €" → `Entrée` valider → `Échap` annuler).
- **Tier 3 component tokens implied**: `--tnt-color-bg-popover`, `--tnt-shadow-popover`, `--tnt-shadow-inset-field`, `--tnt-color-bg-tint` / `-hover`, `--tnt-button-primary-bg`.
- **Notes**: absolutely positioned in its cell (vertically centred, right-aligned), so row height and column widths never change. Tints and shadows only, no coloured borders. Key hints hidden below 768px.

### `SelectionBar` (`sm-selbar`, `sm-danger`)

- **Maps to family**: none — new (bulk action bar).
- **Variants observed**: page selection with "Tout sélectionner (184 résultats)".
- **States observed**: frozen with 24 lines selected.
- **Anatomy**: info (count → select all results → clear) → actions ("Modifier le prix", "Modifier la quantité" ghost buttons → "Retirer du stock" danger outline) → note (warning icon → held-cards explanation).
- **Tier 3 component tokens implied**: `--tnt-selbar-bg` (`--tnt-color-accent-subtle`), `--tnt-selbar-marker` (`--tnt-color-accent-text`, `--tnt-line-marker-width`), `--tnt-button-danger-fg` / `-border` / `-hover-bg` (from `--tnt-color-status-danger`).
- **Notes**: the danger button is a new `Button` variant (outline, status-danger), worth adding to the anchor `Button` family.

### `SidePanel` (`sm-history`, `sm-scrim`) — `LineHistory` and `StockSheet`

- **Maps to family**: none — new (`Drawer` / side column).
- **Variants observed**: line history (`line-history.html`: head → line summary → note → day groups → entries with before / after boxes → footer link); stock sheet (`stock-sheet.html`: head → line summary → editable fields → danger zone → sticky footer).
- **States observed**: open; stock sheet with one unsaved change ("modifiée · avant : 3" in accent-text, status line in the footer).
- **Anatomy (stock sheet)**: head (title → close) → summary (thumbnail → name, badges, quantities) → version ("Changer de version") → état, langue selects → finition toggles → quantity stepper + hint → price input + rule price + "Revenir au prix de la règle" → "Retirer du stock" zone → footer (status → Annuler → Enregistrer).
- **Tier 3 component tokens implied**: `--tnt-size-side-panel` (from `--tnt-size-history-col`), `--tnt-shadow-drawer`, `--tnt-color-scrim-drawer`, `--tnt-color-danger-subtle`, `--tnt-shadow-bar`.
- **Notes**: both panels share one slot (opening one closes the other). Head and footer are sticky inside one scroll box. Footer buttons share one height (2.75rem) at every width.

### `Stepper` (`sm-stepper`)

- **Maps to family**: none — new (`NumberInput` with buttons).
- **Variants observed**: available quantity.
- **States observed**: default; button hover declared.
- **Anatomy**: − button → centred bold input (4.5rem) → + button, joined borders.
- **Tier 3 component tokens implied**: `--tnt-stepper-button-size` (lg below 768px, md from 768px).

### `TypeToggleGroup` (`sm-types`, `sm-type-btn`)

- **Maps to family**: `ToggleGroup` — new.
- **Variants observed**: finish (Normal / Foil / Etched) in the stock sheet; journal type filter; "prix manuel" in the filter panel.
- **States observed**: pressed (`aria-pressed="true"`: raised fill, accent-text ring, bold) and not pressed.
- **Tier 3 component tokens implied**: `--tnt-ring-active`, `--tnt-toggle-pressed-bg` (`--tnt-color-bg-raised`).

### `JournalKind` (`sm-kind`)

- **Maps to family**: anchor `Badge` — new variant.
- **Variants observed**: Ajout (success), Retrait (danger), Quantité and Attributs (secondary), Prix (accent-text), Annulation (warning).
- **Anatomy**: coloured dot → word.
- **Tier 3 component tokens implied**: `--tnt-badge-kind-color` per variant, border at 55% and fill at 10% of that colour.
- **Notes**: the word is always present, the colour is a secondary signal.

### `CommandPalette` (`sm-palette`)

- **Maps to family**: none — new (`Dialog` + `Combobox`).
- **Variants observed**: empty query (`command-palette.html`).
- **States observed**: highlighted option (`aria-selected="true"`: accent-subtle fill, accent-edge ring); option hover declared.
- **Anatomy**: input row (search icon → field → `Échap`) → grouped list (title → options: icon or thumbnail → label + meta → shortcut) → footer (key hints → tip).
- **Tier 3 component tokens implied**: `--tnt-size-palette`, `--tnt-color-scrim`, `--tnt-palette-option-selected-bg` (`--tnt-color-accent-subtle`).
- **Notes**: the page behind is `inert`. Shortcuts are hidden below 768px.

### `Pager` (`sm-pager`)

- **Maps to family**: none — new.
- **Anatomy**: range text ("Lignes 1 à 25 sur 184") → "Précédent" (disabled ghost) → "Page 1 sur 8" → "Suivant".
- **Tier 3 component tokens implied**: reuses ghost button tokens.

## 2. Responsive behavior

| Component family | Base (desktop) | At breakpoint(s) |
|---|---|---|
| `TopBar` | Full nav, search `clamp(15rem, 18vw, 18.75rem)` | < 1280px: tighter, search `clamp(11rem, 19vw, 15rem)`; < 768px: mobile header `[menu] [logo] [search] [avatar]` |
| `FilterBar` | Search + four quick filters + "Filtres" | Container < 72 / 62 / 52 / 42rem: finition, langue, état, then all quick filters drop out |
| `FilterPanel` | Anchored overlay, own scroll | < 768px: bottom sheet over a scrim, 44px targets, full-width primary |
| `FilterChip` | 28px from 768px, xs text | < 768px: 44px, sm text |
| `DataTable` | App shell (≥ 768px wide and ≥ 576px tall): only the table area scrolls, header sticky | < 768px or < 576px tall: page scrolls, table grows to full height, horizontal scroll only with sticky check and card columns |
| `RowCheckbox` | 1.25rem box in a 2.75rem hit area | < 768px: 1.5rem box |
| `EditableCell` | 2rem high | < 768px: 2.75rem |
| `InlineEditPopover` | 36px controls, key hints | < 768px: 44px controls, 16px input text, key hints hidden |
| `SelectionBar` | Sticky from 768px (static inside the app shell), 36px buttons | < 768px: actions in a 3-column grid, icons hidden, wrapped labels, 44px |
| `SidePanel` | ≥ 1024px: 23rem right column, same height as the listing | < 1024px: fixed right drawer with a scrim, `min(23rem, 100vw - 2.75rem)` |
| `Stepper`, sheet footer | 36px from 768px (footer buttons always 44px) | < 768px: 44px |
| `CommandPalette` | Offset 12dvh, shortcuts shown | < 768px: 0.5rem from the top, shortcuts and footer keys hidden |
| `Toast` | ≥ 1024px: docked bottom-left | < 1024px: centred at the bottom; key cap hidden below 768px |
| `Pager` | Space-between | < 768px: centred |

## 3. Class composition notes

Plain CSS rules in the mockup, prefixed `sm-` for this screen and `se-` for
the anchor. When ported to Tailwind with `cva()` / `cn()`:

- Row state is carried by one custom property (`--sm-row-bg`) read by every cell. Keep this pattern (a CSS variable set by a row variant) rather than repeating background utilities per cell, otherwise sticky cells drift.
- Active filter controls, pressed toggles and the highlighted palette option share one "active ring" recipe: a good shared variant (`active: true`).
- Mobile size bumps (36px → 44px) are repeated per component; a size variant driven by the `md` breakpoint (`h-11 md:h-9`) covers them.
- Container queries on the filter bar map to Tailwind's `@container` / `@max-[72rem]:hidden` utilities.

## 4. Open questions / gaps

- Not frozen: loading skeleton for the table, empty results ("Aucune ligne ne correspond"), error state, the bulk "Modifier le prix" modes (fixed value, percentage, back to the rule) and the bulk quantity editor, "Changer de version" flow, quantity edit popover in the cell, journal pagination.
- The journal still uses the older filter grid; align it with the filter bar or confirm the difference.
- Hover card-image preview in the table is left to the implementation (a 2rem thumbnail is always visible).
- Keyboard navigation in the table (↑ ↓, Entrée, Espace) is shown as a hint only; focus styling of the active row needs a real design.
