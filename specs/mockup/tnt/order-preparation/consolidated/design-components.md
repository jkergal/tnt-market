# Design components extract — `order-preparation`

Source: `specs/mockup/tnt/order-preparation/consolidated/partially-picked.html` (consolidated on
`2026-12-09`, from `v1/`), cross-checked against the five other variants. Screenshot: `partially-picked.png`.
Companion tokens doc: `design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate
for the project component library or a Tier 3 component token. A human decides
what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new
relative to application code. `src/design-system/` only holds the `cn` utility.

Families already proposed by the anchor are marked **anchor** and are not described again:
`tnt/stock-entry/consolidated/design-components.md` (`Button`, `Badge`, `Kbd`, `Panel`, `CardImage`, `TopBar`).

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| Primary, secondary and ghost buttons | anchor `Button` (`se-btn-primary`, `se-btn-secondary`, `se-ghost-btn`) | Reuse |
| Set, condition, language, finish badges, count, key cap | anchor `Badge`, `Kbd` | Reuse |
| Panel, card image, back-office top bar | anchor `Panel`, `CardImage`, `TopBar` | Reuse — current section is "Commandes" |
| Pick line, trend, legend, zoom, sticky actions, details, toast, print sheet | *(no equivalent)* | New — propose below |

The top bar is 3.5rem at every width. Below 768px it is `[menu] [logo] [Rechercher ou agir…] [avatar]`. The menu stays closed.

## 1. Component inventory

### `PickLine` (`op-line`)

- **Maps to family**: none — new. Closest: a list row with a checkbox, not the stock-entry session line.
- **Variants observed**: to prepare (`partially-picked.html`); picked (`op-line--done`, thumbnail at 55% opacity, name and quantity muted, no missing button); absent after "Manquante" (the line leaves the list).
- **States observed**: unchecked and checked (the box fills garnet and shows a check). Hover on the row and on the box border is declared, not frozen. Focus of the checkbox draws `--tnt-focus-ring-inset` on the row.
- **Anatomy**: checkbox (hit area stretched over the row) → thumbnail → set code and collector number → name and zoom button → badges → price trend → quantity. The missing button is a second row below 768px and the last cell from 768px.
- **Tier 3 component tokens implied**: `--tnt-size-pick-box`, `--tnt-size-pick-thumb`, `--tnt-font-title-card-*`, `--tnt-font-qty-*`, `--tnt-button-primary-bg`, `--tnt-color-border-control`, `--tnt-radius-card-image`.
- **Notes**: checking is the whole row except the missing button, the trend link and the zoom button, which sit above the stretched label. A checked line moves to the "Préparées" group. State is the check and the group title, not colour alone. Quantity above 1 uses the same type as ×1.

### `PriceTrend` (`op-trend`)

- **Maps to family**: none — new. Closest: a status chip plus a meta line.
- **Variants observed**: `--strong-up` (Ragavan), `--down` (Fable), `--flat` (Sheoldred). `--up` and `--strong-down` are styled and shown only in the legend.
- **States observed**: static. The link hover is declared.
- **Anatomy**: level chip (icon, word) → delta in euros and percent → "Cardmarket" link that opens a new tab.
- **Tier 3 component tokens implied**: `--tnt-color-trend-strong-up`, `--tnt-color-trend-up`, `--tnt-color-trend-flat`, `--tnt-color-trend-down`, `--tnt-color-trend-strong-down`, `--tnt-font-badge-*`. Tint 10% and edge 45%, raised to 20% and 75% for the two strong levels.
- **Notes**: icon and word travel with the colour. Flat deltas use primary text, not the flat colour, so a small move does not look like a spike. Absent from `print.html`. "Tendance indisponible" is not frozen.

### `TrendLegend` (`op-legend`)

- **Maps to family**: `Disclosure` (native `<details>`). New panel content.
- **Variants observed**: closed on the pick screens; open in `trend-legend.html`.
- **States observed**: `open` on the details element. No script.
- **Anatomy**: ghost summary "Tendances" → floating panel (title, intro, five level rows with their rule, unavailable case).
- **Tier 3 component tokens implied**: `--tnt-size-trend-legend`, `--tnt-color-bg-raised`, `--tnt-color-border-default`, `--tnt-card-hero-shadow`, `--tnt-radius-lg`.
- **Notes**: the panel floats over the list from 768px (`width: min(26rem, 100vw - 2rem)`). Below 768px it spans the pick list under the toggle. The pick panel does not clip overflow, so the panel can leave the panel box.

### `CardZoom` (`op-zoom`, `op-zoom-btn`)

- **Maps to family**: `Dialog`, CSS-only (`:target`).
- **Variants observed**: closed on every screen except `card-zoom.html`, which freezes it open on Ragavan (`op-zoom--open`, and the cross and backdrop point at `partially-picked.html`).
- **States observed**: open. Closing is the cross, the backdrop, or Escape (a few lines of script). Scroll locks while `:target` matches.
- **Anatomy**: icon button after the name → overlay (scrim, centred card, caption, close button).
- **Tier 3 component tokens implied**: `--tnt-color-scrim`, `--tnt-size-zoom-card`, `--tnt-card-hero-shadow`, `--tnt-control-height-md` (44px below 768px via `--tnt-control-height-lg`).
- **Notes**: the button overlaps the row padding with a negative margin, so the row height does not grow. Hit area 36px, 44px below 768px.

### `OrderActions` (`op-actions`)

- **Maps to family**: none — new. A sticky bar that becomes a panel.
- **Variants observed**: progress 1/3 with a hint (`partially-picked.html`); progress 3/3 (`all-picked.html`). The button stays primary in both.
- **States observed**: default. Primary hover is declared.
- **Anatomy**: visually hidden title (visible from 1024px) → count → meter → hint (desktop only) → "Marquer prête à retirer".
- **Tier 3 component tokens implied**: `--tnt-size-order-aside`, `--tnt-bar-shadow`, `--tnt-panel-bg`, `--tnt-panel-edge`, `--tnt-color-status-success`, `--tnt-button-primary-*`, `--tnt-font-qty-*`.
- **Notes**: below 1024px the bar sticks to the bottom and honours `env(safe-area-inset-bottom)`. From 1024px the grid places the aside in column 2 while the block stays after the list in the DOM. The action never disables itself when lines remain.

### `OrderDetails` (`op-dl`, `op-status`, `op-unverified`, `op-cancel`)

- **Maps to family**: description list, plus `Badge` and a danger `Button`.
- **Variants observed**: full order (`partially-picked.html`); after a missing line, total and count updated and a "Lignes manquantes" row (`missing-line.html`). Status frozen: "Reçue" only.
- **States observed**: static. Cancel hover is declared.
- **Anatomy**: status chip on the page title. Then customer, e-mail, unverified badge, date, content, total, payment. A danger zone holds "Annuler la commande" and a note about the 10 s undo.
- **Tier 3 component tokens implied**: `--tnt-color-accent-subtle`, `--tnt-color-accent-text`, `--tnt-color-status-warning`, `--tnt-color-status-danger`, `--tnt-font-price-total-*`.
- **Notes**: the unverified badge reuses the dashed warning recipe of the anchor pending chip. The label column is 5.5rem, 4.5rem below 768px.

### `UndoToast` (`op-toast`)

- **Maps to family**: none — new. Closest: a snackbar.
- **Variants observed**: only `missing-line.html`.
- **States observed**: static, `role="status"`. Undo hover is declared. The key cap is hidden below 768px.
- **Anatomy**: warning icon → sentence → "Annuler" button (`Ctrl Z` from 768px).
- **Tier 3 component tokens implied**: `--tnt-card-hero-shadow`, `--tnt-color-status-warning`, `--tnt-line-marker-width`, `--tnt-radius-lg`, `--tnt-control-height-lg`.
- **Notes**: fixed, centred above the sticky bar below 1024px, bottom-left on desktop. A full-page screenshot therefore shows it over the page.

### `GroupBanner` (`op-group-head`, `op-banner`)

- **Maps to family**: none — new. Closest: a list section header and an inline alert.
- **Variants observed**: "À préparer (n)" and "Préparées (n)". Success banner only on `all-picked.html` (`op-banner--ok`).
- **States observed**: static.
- **Anatomy**: group header is a label and a count on an inset surface. The banner is an icon and one sentence, with a 2px success marker.
- **Tier 3 component tokens implied**: `--tnt-surface-inset-card`, `--tnt-line-success-tint`, `--tnt-line-marker-width`, `--tnt-color-status-success`, `--tnt-font-caption-*`.

### `PrintSheet` (`op-sheet`)

- **Maps to family**: none — new. A document, not a screen panel.
- **Variants observed**: `print.html` only. Three sample lines, "Pris" and "Manq." boxes empty.
- **States observed**: on-screen preview, and `@media print` (toolbar hidden). Not a second HTML file.
- **Anatomy**: toolbar ("Retour à la commande", "Imprimer") → sheet (shop line, "Commande" and the order number, meta row, column header, one row per card, footnote). A row is two boxes, set and number, name, badges, quantity.
- **Tier 3 component tokens implied**: `--tnt-color-print-paper`, `--tnt-color-print-ink`, `--tnt-color-print-muted`, `--tnt-color-print-rule`, `--tnt-size-print-number`, `--tnt-font-print-*`, `--tnt-radius-sm`.
- **Notes**: on screen the sheet is 210mm wide on the dark page and at least 297mm tall from 768px. Below 640px badges wrap under the name. Print drops the frame, uses A4 with a 10mm margin, and does not split a line across pages. Foil is a 2px solid ink border, not the screen gradient. No price trend and no storage location.

### `SortSelect` (`op-select`)

- **Maps to family**: `Select`.
- **Variants observed**: "Set puis numéro" selected. "Nom" and "État" are options and not frozen as their own screens.
- **States observed**: default. Height 44px below 768px, 36px from 768px.
- **Anatomy**: label "Tri" → native select.
- **Tier 3 component tokens implied**: `--tnt-control-height-lg`, `--tnt-control-height-md`, `--tnt-color-bg-control`, `--tnt-color-border-control`, `--tnt-font-caption-*`.

## 2. Responsive behavior

| Component family | Base (desktop styles, adapted down) | At breakpoint(s) |
|---|---|---|
| TopBar | Full nav, labels, tag, role, key caps | ≤ 1280px: labels drop in steps; < 1024px: tag hidden, tighter nav; < 768px: menu button, search field, avatar, nav hidden |
| PickLine | One row: check, thumb, info, quantity, missing | < 768px: missing button on a second row, 44px; zoom button 44px; trend link hit area grows |
| TrendLegend | Floating panel, right-aligned, max 26rem | < 768px: spans the pick list under the toggle |
| CardZoom | Card sized to the viewport, close at the corner | < 768px: close inset shrinks to 0.5rem; button grows to 44px |
| OrderActions | Right column, panel, hint visible, button full width | < 1024px: sticky bottom bar, hint hidden, button shares the row with the count |
| OrderDetails | Label column 5.5rem | < 768px: label column 4.5rem |
| UndoToast | Bottom-left | < 1024px: centred above the sticky bar; < 768px: undo key cap hidden |
| PrintSheet | Badges on the name row, sheet at least one A4 tall from 768px | < 640px: badges under the name, column header hidden; `print`: frame and toolbar hidden |
| SortSelect | 36px | < 768px: 44px, grows with the toolbar |

## 3. Class composition notes

Not applicable. The mockup's CSS is plain rules under `.se-root` and `.op-*`, not utility classes. When ported, the anchor atoms (`se-btn-*`, `se-setcode`, `se-cond`, `se-lang`, `se-finish`, `se-panel`, `se-topbar`) stay shared, and the `op-*` classes stay local to this screen.

## 4. Open questions / gaps

- Loading skeleton, error with "Réessayer", statuses other than "Reçue", "Marquer retirée", and the read-only completed or cancelled order are not frozen.
- Customer notification when a line is missing or the order is ready is not frozen.
- The keyboard-shortcut panel and the open navigation menu are not frozen. Hover and focus are declared in CSS only.
- "Tendance indisponible" and the "Hausse" / "Forte baisse" levels are not frozen on a line (the legend shows all five).
- The sort options other than "Set puis numéro" are not frozen.
- At 320px the missing button overflows the row.
- `--tnt-size-print-number` should be a single value before it becomes a real token.
