# Design components extract — `card-page`

Source: `specs/mockup/tnt/card-page/consolidated/in-stock.html` (consolidated on
`2026-12-07`, from `v1/`), cross-checked against the three other variants. Screenshot: `in-stock.png`.
Companion tokens doc: `design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new.
`src/design-system/` only holds the `cn` utility.

Families already proposed by the anchors are marked **anchor** and are not described again:
`tnt/stock-entry/consolidated/design-components.md` (badges: set, condition, language, finish; count; key cap; card image; icons) and `tnt/search-results/consolidated/design-components.md` (storefront header, search field, `sf-btn`, `sf-link`, footer, `sf-tile`, `sf-stock`, card placeholder).

## 1. Component inventory

### `StockRow` (`cp-row`, in `cp-rows`)

- **Maps to family**: none — new family candidate (list row with commerce actions).
- **Variants observed**: in stock; low stock ("Plus que 1", stepper locked at 1). Normal and foil differ by the finish badge and the price only.
- **States observed**: default. Hover, disabled "Ajouter", loading and error are not represented.
- **Anatomy**: attributes (condition button, language badge, finish badge) → price → availability (`sf-stock`) → buy group (stepper, "Ajouter").
- **Tier 3 tokens implied**: `--tnt-stock-row-padding`, `--tnt-stock-row-divider` (= `--tnt-color-border-subtle`), `--tnt-stock-row-price-col` (6.5rem), `--tnt-stock-row-avail-col` (9rem).
- **Notes**: markup is a list at every width; only the grid areas change. No row selection.

### `QuantityStepper` (`cp-stepper`)

- **Maps to family**: the back-office stepper of `stock-entry`, in a 44px version, with a cap.
- **Variants observed**: value 1 with decrement disabled; capped at the available quantity (increment disabled).
- **States observed**: default, disabled (opacity 0.4). Hover on enabled buttons.
- **Anatomy**: decrement button → value → increment button; the cap hint (`cp-cap`) sits outside.
- **Tier 3 tokens implied**: `--tnt-stepper-height` (= `--tnt-control-height-lg`), `--tnt-stepper-bg` (sunken), `--tnt-stepper-border` (control).
- **Notes**: inline SVG icons with `currentColor`; value uses tabular numerals.

### `ConditionDisclosure` (`cp-cond-btn` + `cp-pop`)

- **Maps to family**: none — new (badge button opening a bottom sheet or popover). Closest: `Popover` / `Sheet`.
- **Variants observed**: bottom sheet below 1024px, anchored popover from 1024px.
- **States observed**: open (frozen on the first line of `in-stock`), closed on the other lines. `aria-expanded="true"` adds the accent border to the badge.
- **Anatomy**: condition badge inside a 44px button → description panel (title with badge, close button below desktop, text, link to the condition guide).
- **Tier 3 tokens implied**: `--tnt-condition-popover-width`, `--tnt-shadow-sheet`, `--tnt-condition-sheet-max-height` (70dvh).
- **Notes**: `aria-haspopup="dialog"`, `aria-modal="false"`, no scrim, no focus trap.

### `CardArt` (`cp-art`) and `FaceFlip` (`cp-flip`)

- **Maps to family**: card image atom (anchor) in a hero frame; the flip is a segmented control (new).
- **Variants observed**: single face; double face with Recto / Verso, back face as a labelled 63:88 placeholder.
- **States observed**: front selected (frozen); back selected works through `:has()` and native radios, no script. Selected option: raised background and accent border. Focus ring on the checked radio.
- **Anatomy**: frame with card image (and caption) → segmented control (icon + label per option).
- **Tier 3 tokens implied**: `--tnt-card-page-image-col`, `--tnt-card-page-image-max`, `--tnt-card-hero-shadow`, `--tnt-flip-option-height` (2.5rem).
- **Notes**: Verso icon is the Recto symbol mirrored with `scaleX(-1)`.

### `VersionRail` / `VersionCard` (`cp-version-rail`, `cp-version`)

- **Maps to family**: close to the anchor `sf-tile`, narrower; the rail is new.
- **Variants observed**: card with treatment line, "À partir de" price and stock line; rail with ten cards; empty sentence (`double-faced`); absent (`sold-out-everywhere`).
- **States observed**: default. Hover (border) and focus ring are declared, not frozen.
- **Anatomy**: card image → set code and collector number → treatment → price label and price → stock line. The whole card is the link.
- **Tier 3 tokens implied**: `--tnt-version-card-width` (10.5rem), `--tnt-version-card-padding`, `--tnt-version-card-bg` (= panel).
- **Notes**: `overflow-x: auto`, `scroll-snap-type: x proximity`, `overscroll-behavior-x: contain`, thin scrollbar. The finish is part of the price label (ux principle 2.3).

### `Panel` (`cp-panel`, `cp-panel-head`, `cp-panel-body`)

- **Maps to family**: `Card` / `Panel` (the anchors' `--tnt-panel-*` tokens).
- **Variants observed**: with head and body (stock table, details); body only.
- **States observed**: default.
- **Anatomy**: head (title left, optional note right) → body.
- **Tier 3 tokens implied**: `--tnt-panel-bg`, `--tnt-panel-border`, `--tnt-panel-edge` (anchor).

### `Notice` (`cp-notice`)

- **Maps to family**: none — new empty-state / notice block.
- **Variants observed**: "Aucun exemplaire de cette version en stock" (no stock for this version), "Épuisé dans toutes les versions" (sold out everywhere).
- **States observed**: default.
- **Anatomy**: round icon → title → text → actions (links to arrivals and search).
- **Tier 3 tokens implied**: `--tnt-notice-icon-bg` (accent subtle), `--tnt-notice-icon-fg` (accent text), `--tnt-notice-icon-size` (3rem).

### `DefinitionList` (`cp-dl`, `cp-face`, `cp-legal`)

- **Maps to family**: none — new key/value list; `cp-legal` is a chip list.
- **Variants observed**: one column, two columns (from 768px); per-face blocks on double-faced cards; legality chips (format name, bold status).
- **States observed**: default.
- **Anatomy**: label (muted, small) above value; face title and divider between faces; chips with border.
- **Tier 3 tokens implied**: `--tnt-dl-label-color` (muted), `--tnt-chip-border` (default border), `--tnt-chip-height` (1.75rem).

## 2. Responsive behavior

| Component family | Base (mobile) | At breakpoint(s) |
|---|---|---|
| StockRow | Three rows: badges + price; availability; stepper + full-width "Ajouter" (48px) | ≥ 1280px: one line, columns `1fr 6.5rem 9rem auto`, "Ajouter" min 7.5rem |
| QuantityStepper | 44px buttons | unchanged |
| ConditionDisclosure | Fixed bottom sheet, max 70dvh, safe-area padding, close button | ≥ 1024px: absolute popover under the badge, 19rem, close button hidden |
| CardArt / FaceFlip | Centered, capped at 15rem, flip control full width of the image | ≥ 768px: image column `clamp(12rem, 28vw, 20rem)`, sticky |
| VersionRail | Horizontal scroll, 10.5rem cards, next card peeks | ≥ 1024px: spans full width under the hero (rail still scrolls) |
| Panel | Full width | unchanged |
| Notice | Column, stacked full-width actions | ≥ 768px: more padding, actions in a row |
| DefinitionList | One column | ≥ 768px: two columns; ≥ 1024px: details beside the 1fr side column |

## 3. Class composition notes

Not applicable — the mockup uses plain CSS rules scoped by `cp-` (screen) and `sf-` (storefront frame) prefixes. When ported to utility classes, the grouping that matches the rules is: layout (`grid`, `grid-areas`), spacing, surface (`bg`, `border`, `rounded`, `shadow`), text, state (`hover`, `focus-visible`, `aria-*`), breakpoint (`md`, `lg`, `xl`).

## 4. Open questions / gaps

- Loading skeleton of the stock table, stock error with "Réessayer", add-to-cart confirmation with "Voir le panier": not frozen, to be designed from the `search-results` skeleton and toast patterns.
- Hover, disabled and focus states of "Ajouter", the stepper and the version cards are declared in CSS but not represented in any frozen state.
- Condition description: real bottom sheet may need a scrim and a focus trap.
- A "back face" image is a placeholder; the real flip needs both images and a loading state.
- Header DOM order differs from the visual order on desktop (see README); to settle in the real header component.
