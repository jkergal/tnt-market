# Design components extract — `search-results`

Source: `specs/mockup/tnt/search-results/consolidated/results.html` (consolidated on
`2026-12-07`), plus `empty.html`, `refining.html` and `filters-drawer-mobile.html`. Screenshots:
`results.png` (+ `.mobile.png`). Companion tokens doc: `design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new.
`src/design-system/` only holds the `cn` utility (`utils/cn.ts`).

The atoms (`se-*`: badges, key cap, count, card image, skip link, icon) are copied verbatim from the
anchor `tnt/stock-entry/consolidated` and are already described in
`specs/mockup/tnt/stock-entry/consolidated/design-components.md` (`Badge`, `Kbd`, `CardImage`,
`Button`). They are marked **anchor**: adopt them once. The storefront families (`sf-*`) are
**new**. This screen also defines the storefront frame (header, footer, page container) reused by
`tnt/card-page`, `tnt/home` and `tnt/cart`.

Suggested placement per `.cursor/rules/architecture.mdc`: generic families (`Button`, `IconButton`,
`Toggle`, `Chip`, `Checkbox`, `Select`, `Field`, `Pagination`, `Disclosure`, `Drawer`, `Skeleton`,
`EmptyState`) go to `src/design-system`; domain-aware ones (`ResultTile`, `ManaToggle`,
`StockStatus`, `StorefrontHeader`, `StorefrontFooter`, `SearchBar`, `FiltersPanel`) go to
`src/features/shared` (used by at least 2 storefront features) or to the feature that owns them.

## 1. Component inventory

### `Button` / `IconButton` (`sf-btn`, `sf-iconbtn`)

- **Maps to family**: `Button` (anchor), storefront density.
- **Variants observed**: default (control fill), primary (garnet fill + 1px inner edge), text-link
  (`sf-clear`: underlined garnet text, "Tout effacer"), icon-only square (`sf-iconbtn`, menu).
- **States observed**: default; hover (fill `bg-raised`, border `text-secondary`; primary: hover fill);
  focus-visible (focus ring, primary keeps its edge plus ring); disabled not represented.
- **Anatomy**: optional icon (1rem) → label → optional count badge ("Filtres (3)").
- **Tier 3 tokens implied**: `--tnt-button-primary-bg|-hover|-fg|-edge` (anchor), `--tnt-button-height`
  (`--tnt-control-height-lg`, 44px), `--tnt-button-radius` (`--tnt-radius-md`).
- **Notes**: 44px height by default (touch), no drop to 36px for buttons at 1024px.

### `SearchBar` (`sf-search`)

- **Maps to family**: none — new family candidate (domain-aware, storefront header).
- **Variants observed**: one. Full-width row below 768px, centred max 40rem from 768px.
- **States observed**: default; focus-within (border `accent-text` + 4px halo of accent at 18%);
  filled (clear button visible, `refining` and `results`); empty not represented as a separate state.
- **Anatomy**: search icon → `<input type="search">` (16px, `role="search"` on the form) → clear
  button (44px) → `/` key cap (from 1024px) → submit button (garnet, icon only below 1024px, icon +
  "Rechercher" from 1024px).
- **Tier 3 tokens implied**: `--tnt-sf-search-height` (3rem), `--tnt-search-focus-halo`,
  `--tnt-search-bg` (`bg-sunken`), `--tnt-search-radius` (`--tnt-radius-lg`).
- **Notes**: input inherits 16px to avoid iOS zoom on focus. The key cap and the shortcut are shown
  only; they are not wired.

### `StorefrontHeader` (`sf-header`, `sf-brand`, `sf-nav`, `sf-actions`, `sf-link`)

- **Maps to family**: none — new (storefront frame). Back-office `TopBar` (anchor) is a different
  component.
- **Variants observed**: one, two responsive layouts (see Section 2).
- **States observed**: default; menu closed (open menu not represented); link hover (`bg-raised`);
  cart with a count badge. Current-page indicator not represented.
- **Anatomy**: skip link (outside) → 2px garnet top rule → menu button (below 768px) → brand (logo +
  "Troc'n'Troll" wordmark) → search → nav ("Arrivages") → actions (Compte, Panier + count).
- **Tier 3 tokens implied**: `--tnt-topbar-rule`, `--tnt-sf-gutter`, `--tnt-sf-container`,
  `--tnt-header-link-height` (44px).
- **Notes**: DOM order is menu, brand, search, nav, actions. Below 768px the search drops to row 2
  through grid areas, so the keyboard order differs slightly from the visual order (accepted, see
  README). Link labels are visually hidden (kept for screen readers) until 1024px.

### `ResultTile` (`sf-tile`, feature: storefront catalogue)

- **Maps to family**: `Card` (panel surface) specialised; none in the anchor — new family candidate.
- **Variants observed**: in stock; low stock ("Plus que 1"); sold out ("Épuisé": image at 50% and
  desaturated, reference price in muted text, or a hidden price placeholder); with or without
  "+ N autres versions"; with a real card image or a labelled 63:88 placeholder; skeleton.
- **States observed**: default; hover (border `border-default`, name underlined); focus-visible (ring
  drawn on the stretched `::after`); skeleton (`refining`). Pressed not represented.
- **Anatomy** (DOM order): image link (`aria-hidden`, not focusable) → body: name (stretched link,
  2 lines reserved, clamped) → type line (1 line, ellipsis) → set name (1 line, ellipsis, `title`
  carries the full text) → price block ("À partir de" + price, or Cardmarket reference) → stock line
  → "+ N autres versions" (underlined text, not a control).
- **Tier 3 tokens implied**: `--tnt-tile-bg` (`--tnt-panel-bg`), `--tnt-tile-border`
  (`--tnt-panel-border`), `--tnt-tile-radius` (`--tnt-radius-lg`), `--tnt-tile-padding`
  (`--tnt-spacing-2` mobile, `--tnt-spacing-3` from 768px), `--tnt-sf-tile-min` (10.25rem),
  `--tnt-tile-dim-opacity` (0.5).
- **Notes**: rows are aligned across tiles (name always two lines, price slot always reserved). No
  quick-add, no printing picker, no finish badge on tiles. The whole tile opens the card page.
  Colour is never the only signal for stock: dot (filled or hollow) plus text.

### `StockStatus` (`sf-stock--in|low|out`)

- **Maps to family**: `Badge`-like status label; anchor has `StatusLabel`. Reuse if it matches.
- **Variants observed**: in stock (success, filled dot), low (warning, filled dot), out (secondary,
  hollow dot).
- **States observed**: static only. Skeleton variant (`sf-stock--sk`) uses the skeleton base colour.
- **Anatomy**: 8px dot → text (13px, weight 600).
- **Tier 3 tokens implied**: `--tnt-stock-in-fg`, `--tnt-stock-low-fg`, `--tnt-stock-out-fg`
  (from `status-success`, `status-warning`, `text-secondary`).

### `Toggle` / `ManaToggle` (`sf-toggle`, `sf-mana`)

- **Maps to family**: none — new (`ToggleButton` with `aria-pressed`).
- **Variants observed**: text toggle (Type, Finition, Langue, État values, 44px min); mana toggle
  (square, symbol only): White, Blue, Black, Red, Green, Colourless.
- **States observed**: default; hover (fill `bg-raised`, border `text-secondary`); pressed
  (`aria-pressed="true"`: `accent-text` border + 1px inset ring, primary text, weight 600);
  focus-visible. Disabled not represented.
- **Anatomy**: text label, or inline SVG symbol (1.75rem, 1.5rem from 1024px) on a colour disc
  (`--sf-mana-bg`).
- **Tier 3 tokens implied**: `--tnt-toggle-height` (44px, 36px from 1024px), `--tnt-sf-mana-*`,
  `--tnt-sf-mana-ink`.
- **Notes**: mana symbols are simplified inline SVG (sun, drop, skull, flame, tree, diamond), each
  with its own shape, `aria-label` and `title`. Cosmetic script flips `aria-pressed`, rebuilds chips
  and sets `data-mana-glow` on `<body>`; the markup alone is the frozen state.

### `FilterChip` (`sf-chip`, `sf-chips`)

- **Maps to family**: `Chip` (anchor `ChipGroup` is a radio chip; this one is removable).
- **Variants observed**: default; "new" (`sf-chip--new`, `accent-text` border) for a just-added
  filter; with a small mana symbol (Rouge).
- **States observed**: default; hover (fill + border); focus-visible. Removing is a click on the
  chip (trailing "x" icon).
- **Anatomy**: optional symbol → label → close icon (0.875rem).
- **Tier 3 tokens implied**: `--tnt-chip-height` (44px, 36px from 1024px), `--tnt-chip-radius`
  (`--tnt-radius-md`).
- **Notes**: the chip row scrolls inside itself below 768px (`overscroll-behavior-x: contain`,
  scroll snap) and wraps from 768px.

### `Checkbox` (`sf-check`)

- **Maps to family**: none — new.
- **Variants observed**: one (used for "En stock seulement", Type and Finition facets).
- **States observed**: unchecked, checked (garnet fill, white tick), focus-visible. Disabled and
  indeterminate not represented.
- **Anatomy**: native `<input type="checkbox">` stretched over the label (opacity 0) → box (1.375rem)
  → label.
- **Tier 3 tokens implied**: `--tnt-checkbox-size` (1.375rem), `--tnt-checkbox-bg`
  (`bg-sunken`), `--tnt-checkbox-checked-bg` (`--tnt-color-accent`).

### `Select` and `SortSelect` (`sf-selectbox`, `sf-sort`, `sf-field`)

- **Maps to family**: `Select` (anchor, locked-value field is a different thing).
- **Variants observed**: boxed field with a visually hidden label (Set, Format, Texte de la carte);
  inline sort control with a muted prefix ("Tri", two dropdowns: sort and order).
- **States observed**: default; focus-within (focus ring); disabled (`is-disabled`, 50% opacity, the
  order dropdown when the sort is Pertinence).
- **Anatomy**: native `<select>` (appearance none, 16px, regular weight) → chevron icon.
- **Tier 3 tokens implied**: `--tnt-select-height` (44px), `--tnt-select-radius`, `--tnt-select-bg`
  (`bg-control` for sort, `bg-sunken` for facets).
- **Notes**: one style everywhere (16px, regular). Open `<select>` lists are not frozen.

### `Field` (`sf-field`)

- **Maps to family**: `Input` + `Label`.
- **Variants observed**: text input (Prix min. / Prix max. in a 2-column row, `inputmode="decimal"`).
- **States observed**: default, placeholder; focus uses the global focus ring. Error not represented.
- **Anatomy**: label (13px, muted) → input (44px, `bg-sunken`, 16px).

### `FiltersPanel` (`sf-filters`, `sf-facet`, `sf-scrim`)

- **Maps to family**: `Dialog` (drawer) below 1024px, plain sidebar from 1024px — one markup, two
  presentations.
- **Variants observed**: drawer open (`is-open`, `role="dialog"`, right-hand, scrim behind); sidebar.
- **States observed**: drawer open (frozen in `filters-drawer-mobile`), drawer closed (hidden),
  facet open/closed (`<details>`). Focus trap and scroll lock not represented (the page gets
  `sf-has-drawer` only).
- **Anatomy**: head (title + close icon button) → body (facets) → foot ("Tout effacer", primary "Voir N
  résultats", safe-area padding). Facet: summary (title + chevron) → body (toggles, checkboxes,
  fields). From 1024px the head, foot and scrim are hidden and a "Filtres" title is drawn with
  `::before`.
- **Tier 3 tokens implied**: `--tnt-sf-filters-width` (16rem), `--tnt-sf-drawer-width`,
  `--tnt-sf-scrim`, `--tnt-sf-shadow-drawer`.
- **Notes**: the sidebar comes first in the DOM (it is on the left on desktop and out of flow
  below 1024px).

### `Toolbar` (`sf-toolbar`)

- **Maps to family**: none — layout pattern (count, filters button, sorts, sort note).
- **States observed**: default; refreshing (`sf-refreshing`: "Mise à jour…" next to the count).
- **Anatomy**: count (bold number) → [Filtres (n) button, below 1024px] → two sort selects → sort
  note.

### `Pagination` (`sf-pagination`, `sf-page`)

- **Maps to family**: none — new.
- **Variants observed**: page link, current (`aria-current="page"`), disabled (previous on page 1),
  gap ("…"), extra pages (`sf-page--extra`, hidden below 768px), status line.
- **States observed**: default, hover, current, disabled, focus-visible.
- **Anatomy**: previous → pages → next, then "Page 1 sur 11".
- **Tier 3 tokens implied**: `--tnt-page-size` (44px), `--tnt-page-current-ring` (`accent-text`).

### `EmptyState` (`sf-empty`, `sf-forms`, `sf-code`)

- **Maps to family**: none — new (`empty.html`).
- **Variants observed**: no results with active filters (one-click removal buttons, primary
  "Tout effacer", list of supported query forms with code samples).
- **States observed**: static.
- **Anatomy**: icon disc (3rem, `accent-subtle`) → title (22px display) → text → actions (stacked
  below 768px, a row from 768px) → "forms" list.

### `Skeleton` (`sk`, `sk-shine`, `sk-card`, `sk-btn`)

- **Maps to family**: none — new (`Skeleton`).
- **Variants observed**: text bar (`sk`, width via `--w`), button block (`sk-btn`), card silhouette
  (`sk-card`: title bar, art window, text box), badge block.
- **States observed**: animated shimmer (1.6s, staggered by `--sk-delay`); static under
  `prefers-reduced-motion`.
- **Anatomy**: reuses the real tile markup (`sf-tile`, `sf-tile-body`…) with content swapped for
  blocks, so sizes match the real tile.
- **Tier 3 tokens implied**: `--tnt-sf-skeleton-base|-shine|-duration`.
- **Notes**: container is `aria-busy="true"`; skeleton list and pagination are `aria-hidden`.

### `StorefrontFooter` (`sf-footer`, `sf-lang`, `sf-conds`)

- **Maps to family**: none — new (storefront frame).
- **Variants observed**: one.
- **States observed**: default; language switch FR selected (`aria-checked`).
- **Anatomy**: address → opening hours (definition list) → contact (link with icon) → condition guide
  (7 anchor condition badges + link) → language switch (`radiogroup`, FR / EN) → footer note.

### Atoms from the anchor (`se-*`)

`Badge` (set code, condition, language, finish, count), `Kbd`, `CardImage` (63:88), skip link, icon.
Used here for the footer condition guide, the cart and filter counts, the `/` key cap and tile
images. See the anchor extraction; not repeated.

## 2. Responsive behavior

| Component family | Base (mobile, < 768px) | At breakpoint(s) |
|---|---|---|
| `StorefrontHeader` | Two rows: menu · brand · Compte/Panier (icons), then search full width | 768px: one row (brand · search max 40rem · Arrivages · actions), menu hidden. 1024px: labels of Compte and Panier shown |
| `SearchBar` | Full width, icon-only submit | 1024px: "Rechercher" label and `/` key cap appear |
| `ResultTile` / grid | 2 columns, padding 0.5rem, gap 0.75rem | 768px: auto-fill (`minmax(10.25rem, 1fr)`, 3 columns at 768px), padding 0.75rem, gap 1rem, bigger name and price. 1280px: name 1rem. < 23rem: name 0.875rem |
| `FiltersPanel` | Right drawer with scrim, sticky head and foot | 1024px: inline 16rem sidebar, drawer chrome hidden, facets as `<details>` |
| `Toolbar` | Count + "Filtres (n)", then the two sorts side by side, then the note | 768px: count and sorts on one row. 1024px: "Filtres" button hidden, sorts in a 25rem column on the right |
| `FilterChip` row | One row that scrolls inside itself | 768px: wraps |
| `Toggle`, `Chip`, `Checkbox` | 44px | 1024px: 36px (`--tnt-control-height-md`) |
| `Pagination` | 1, 2, …, 11 | 768px: page 3 appears |
| `EmptyState` | Padding 1.25rem, stacked actions | 768px: padding 2rem, actions in a row |
| `StorefrontFooter` | 1 column | 768px: 2 columns. 1024px: 4 columns |

Reading order equals visual order at every width (no `order`; the one accepted exception is the
header search row below 768px, see `StorefrontHeader`).

## 3. Class composition notes

Not applicable — the mockup's CSS is plain rules. Candidate groupings once ported (Tailwind +
`cn()`/`cva()`): `ResultTile` and `Toggle` have clear variant axes (`stock: in | low | out`,
`pressed`, `size: touch | compact`), good fits for `cva()`. The responsive density switch (44px to
36px at `lg`) is a `size` axis driven by a breakpoint class (`h-11 lg:h-9`).

## 4. Open questions / gaps

- Not represented: open mobile menu, hover preview of a printing, open `<select>` lists, drawer focus
  trap and scroll lock, disabled and error states of fields, current-page indicator in the header,
  first-load skeleton, hand-off from skeleton to real tiles.
- Missing states the real components need: no-image fallback beyond the labelled placeholder, price
  unavailable, very long set and card names (only the truncation is shown), 0 and 1000+ results in
  the count, error state (search failed), pagination beyond 11 pages.
- Mana symbols are approximate SVG, to be replaced by the official mana font or assets.
- Decide whether `FiltersPanel` is one component with two presentations (as in the mockup) or a
  `Drawer` plus a `Sidebar` composed by the feature.
- `Toggle` and `Chip` could merge into one family (`aria-pressed` vs removable); the mockup keeps
  them apart because of the trailing close icon and the different roles.
- The skeleton re-uses the real tile markup; decide whether the real implementation does the same or
  has a dedicated `ResultTileSkeleton`.
