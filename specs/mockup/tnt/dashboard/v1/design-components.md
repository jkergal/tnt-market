# Design components extract — `dashboard`

Source: `specs/mockup/tnt/dashboard/v1/default.html` (not consolidated yet), cross-checked against the seven other variants. Companion tokens doc: `design-tokens.md` (+ `design-tokens.json`).

**Status: proposal, not applied.** Every component below is a candidate for the project component library or a Tier 3 component token. A human decides what actually lands.

## 0. Existing component library coverage

No component library implemented in this repo yet — every component below is new relative to application code. `src/design-system/` only holds the `cn` utility.

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| Buttons (`se-btn-secondary`, `se-ghost-btn`), badges (set, language, finish, count), key cap, panel, card image, back-office top bar | anchor `tnt/stock-entry/consolidated` | Reuse — "Accueil" added as first section |
| Segmented control `se-segmented` | anchor `SegmentedControl` | Reuse — as links with `aria-current` (`db-seg`) |
| Price trend `op-trend`, legend `op-legend`, card zoom `op-zoom`, `op-unverified`, `op-cancel`, toast `op-toast` | `tnt/order-preparation/consolidated` | Reuse unchanged |
| Action strip, ranking line, sparkline, smooth cumulative chart, KPI box, order to follow up, shortcut card, skeleton | *(no equivalent)* | New — below |

## 1. Component inventory

### `TodoItem` (`db-todo-item`, `db-todo-link`)
- **Maps to family**: link card with counter (feature `dashboard`).
- **Variants**: `--orders` (accent), `--overdue` (warning), `--trend` (strong-up), `--session` (secondary), `--none` (muted, zero count).
- **Anatomy**: icon (colour of the variant) → counter (display font) + label + meta → action text with arrow. Left marker: `inset --tnt-line-marker-width` shadow in the variant colour. The whole card is one link.
- **States**: default, hover (raised fill), focus (ring added to the marker).
- **Tokens**: `--tnt-panel-*`, `--tnt-line-marker-width`; candidate `--tnt-todo-marker`.

### `TrendMover` (`db-mover`, list `db-movers-list` in an `<ol>`)
- **Anatomy**: rank → thumbnail (`db-thumb`, link to the zoom, magnifier badge; `db-thumb--ph` labelled 63:88 placeholder) → identity (name, set code, number, language, finish) → `op-trend` chip + Δ € · % → sparkline + "P7 → P0" → stock ("N en stock", `db-reserved` "1 réservé · 4F7K") → actions (`db-act`: Commande when reserved, Lignes, Cardmarket).
- **Variants**: `data-trend` = `strong-up`, `up`, `down`, `strong-down` (sets `--db-trend` for the sparkline). "Stable" never appears in the ranking.
- **Header**: `db-mover-cols` (aria-hidden) shares the `--db-cols` template from 64rem.
- **Container**: `db-movers` panel, head with tabs (`db-seg`) and the `op-legend` toggle, foot with "Voir le top 20" (`trend-movers-more`, opens the modal), empty state `db-empty` + `db-meter` when fewer than 8 snapshots. Top 5 on the page.

### `TrendMoversModal` (`db-modal`)
- **Anatomy**: fixed overlay (`db-modal`, z-index 50, under the card zoom at 60) → backdrop link (`db-modal-backdrop`, scrim) → dialog (`db-modal-dialog`, also `db-movers` so it shares the `--db-cols` grid; max 80rem, panel background, `--tnt-card-hero-shadow`) → head (`db-modal-head`: title + subtitle, close button `db-modal-close` 44px) → scrolling body (`db-modal-body`: `db-mover-cols` + `db-movers-list` with 20 lines) → fixed foot (`db-movers-foot`: note + "Fermer").
- **States**: open only (frozen in `trends-top20.html`); page scroll locked with `body:has(.db-modal)`, page behind `inert`.
- **Responsive**: below 48rem a full-screen sheet (`100dvh`, no radius), full-width "Fermer" with the bottom safe area; from 48rem a centred dialog with a 1.5rem margin.
- **Testids**: `trend-movers-modal`, `trend-movers-modal-close`.
- **Implementation note**: becomes the design-system Dialog (focus trap, focus back to "Voir le top 20" on close).

### `Sparkline` (`db-sparkline`)
- 104×32 SVG, 8 daily points J−7 → J0, smooth monotone cubic path through the points (no overshoot), last point larger with a background ring. `role="img"` with range, min and max in its name. Colour = level colour.

### `CumulativeChart` (`db-chart`)
- **Anatomy**: y labels column → plot area (SVG `preserveAspectRatio="none"`, `vector-effect: non-scaling-stroke`): grid lines, previous period dashed (`db-line-prev`), current period solid (`db-line-cur`) stopped at now, "now" dashed line + label (`db-now-label`); one hover column per period (`db-col`) with a dot (`db-dot`, placed along the column by `--dx`: centre for days, right edge for hours; on dense axes `db-chart--dense` only `db-dot--now` stays visible) and a tooltip (`db-tip`, edge-aligned in the first and last thirds) → x labels (centred for days, on boundaries for hours, `db-x-minor` hidden below 48rem) → legend (`db-swatch`, `--prev`) → visually hidden data table.
- **States**: hover / `is-open` (tooltip shown, column tinted), empty (`db-chart-empty` message over the empty axes).
- **Tokens**: `--tnt-color-chart-current`, `--tnt-color-chart-previous`, `--tnt-color-chart-grid`, `--tnt-size-chart`, `--tnt-tooltip-shadow`.
- **Implementation note**: tooltip should become a design-system Tooltip/HoverCard, and points should be keyboard reachable.

### `RevenueCard`
- Card head (title + `db-seg` Jour / Semaine / Mois) → collected label, amount (`db-rev-amount`), comparison (`db-compare` with `db-compare-chip`, `--flat` when there is no comparison) → chart → `db-kpis` (3 `db-kpi` boxes: label, value, meta, optional link).

### `OverdueOrder` (`db-od`)
- **Anatomy**: number + status (`db-od-status`: clock + "À relancer", or alert + "À annuler") → client (+ `op-unverified`) → "Prête depuis N j · N cartes" → total → actions (Copier l'email, Ouvrir la commande, `op-cancel` Annuler la commande).
- **Variants**: default (warning marker), `--cancel` (danger marker, tinted background, ≥ 14 days), `--skel`.
- Footer note `db-od-note`; empty state `db-empty`.

### `SectionShortcut` (`db-sc-*`)
- Panel with head (icon + `h3` + link) and body. Body parts: `db-sc-text`, `db-sc-actions` (secondary buttons, key cap), `db-chips` (`db-chip` filter links with `se-count`), `db-stats` (`db-stat` link rows label/value), `db-log` (time, who, what).

### `Skeleton` (`db-skel`)
- Block with `--w` / `--h` custom properties, `--img` (63:88) and `--block` modifiers, opacity pulse (off under reduced motion). Used at the final footprint of each block; parents carry `aria-busy="true"`.

## 2. Responsive behavior

| Component | < 48rem | 48–63.99rem | ≥ 64rem | ≥ 80rem |
|---|---|---|---|---|
| TodoItem | row ≥ 44px, action text hidden | card, 2×2 | card, 4 in a row | same |
| TrendMover | stacked block, 44px icon actions | two zones (identity / trend+spark, stock+actions) | one table row with header | action labels shown |
| Tabs (`db-seg`) | full width, 44px segments | inline | inline | inline |
| Legend | spans the panel under the toggle | hangs from the panel's right edge | same | same |
| Chart | 12rem, half the hour labels | 14rem | 14rem, in the 2fr column | same |
| OverdueOrder | stacked, 44px buttons | one row (details, total, actions) | stacked in the 1fr column | same |
| Shortcuts | 1 column | 2 columns | 3 columns | same |
| Top bar | anchor mobile header | no TNT word, palette icon | anchor (tag hidden < 80rem) | anchor labels |

## 3. Class composition notes

- Grid areas only name cells; DOM order is the reading order at every width (no `order`).
- Segment state uses `aria-current="true"` because the tabs are links between variants; in the app they would be Radix Tabs or URL-driven links.
- Level, status and comparison chips always combine colour, icon and word.

## 4. Open questions / gaps

- Chart keyboard access and Tooltip component choice.
- Toast for "Annuler la commande" (`undo-toast`, `toast-undo`) not frozen.
- "Mois" tab not frozen.
