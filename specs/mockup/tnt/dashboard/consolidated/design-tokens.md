# Design tokens extract — `dashboard`

Source: `specs/mockup/tnt/dashboard/consolidated/default.html` (consolidated 2026-12-10), cross-checked against the eight other variants.

**Status: proposal, not applied.** Every value below is a candidate token name/value for the project token files. A human decides what actually lands — this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token below is new relative to application code. `src/app/globals.css` only contains `@import 'tailwindcss';`, there is no `tokens.css`, and `src/design-system/` only holds the `cn` utility.

This mockup copies the `:root` block of `tnt/stock-entry/consolidated` ("Garnet Refined") verbatim. That folder's `design-tokens.md` is the full table: those values are marked **anchor** and not re-specified. The price trend and card zoom tokens come from `tnt/order-preparation/consolidated` and are marked **order-preparation**. Only what the dashboard adds is proposed as new.

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| Garnet Refined primitives, semantics, type, spacing, radius, top bar, panel, buttons, badges, focus | `tnt/stock-entry/consolidated` `:root` | Reuse the anchor |
| `--tnt-color-trend-up` / `-down` / `-flat` | anchor | Reuse |
| `--tnt-primitive-emerald-300`, `--tnt-color-trend-strong-up`, `--tnt-color-trend-strong-down`, `--tnt-size-trend-legend`, `--tnt-color-scrim`, `--tnt-size-zoom-card` | `tnt/order-preparation/consolidated` | Reuse (same values) |
| Chart colours, sparkline, chart height, ranking thumbnail, skeleton, tooltip shadow | *(nothing)* | New — below |

## 1. Color

| Value | Role observed | Proposed primitive | Proposed semantic | Status |
|---|---|---|---|---|
| `#f27a8e` (garnet-300) | Current-period revenue curve, dots | anchor `--tnt-primitive-garnet-300` | `--tnt-color-chart-current` → `--tnt-color-accent-text` | **new** semantic |
| `#a39591` (neutral-400) | Previous-period dashed curve | anchor `--tnt-primitive-neutral-400` | `--tnt-color-chart-previous` → `--tnt-color-text-muted` | **new** semantic |
| `#2b2523` (neutral-750) | Chart grid lines | anchor `--tnt-primitive-neutral-750` | `--tnt-color-chart-grid` → `--tnt-color-border-subtle` | **new** semantic |
| `#3ee08f` | Strong rise (chip, sparkline, "À faire" marker) | `--tnt-primitive-emerald-300` | `--tnt-color-trend-strong-up` | order-preparation |
| `#ff9a72` (coral-300) | Strong fall, "À annuler", cancel button | anchor | `--tnt-color-trend-strong-down` → `--tnt-color-status-danger` | order-preparation |
| `#e9b949` (amber-300) | "À relancer", "Email non vérifié", fall | anchor | `--tnt-color-status-warning` | anchor |
| `#1d1918` (neutral-850) | Skeleton fill | anchor | `--tnt-skeleton-bg` (component) → `--tnt-color-bg-raised` | **new** component |

Derived tints (always `color-mix` on semantics, never new hex): line marker of "À faire" items and orders (`--tnt-line-marker-width` inset shadow), "À annuler" row background (danger 6 %), comparison chip (trend-up 10 %), chart column hover (text-primary 5 %).

## 2. Typography

No new size. Section titles use `--tnt-font-display` at `--tnt-type-lg`; the collected amount uses `clamp(1.75rem, 1.4rem + 1.2vw, 2.25rem)` (candidate `--tnt-type-figure` if reused); KPI values `--tnt-type-xl`; ranking header row `--tnt-type-2xs` uppercase with `--tnt-tracking-caps`.

## 3. Spacing, radius, borders, shadows

| Token | Value | Use | Status |
|---|---|---|---|
| `--tnt-tooltip-shadow` | `0 0.5rem 1.25rem color-mix(bg-sunken 70 %)` | Chart tooltip | **new** |
| Radii | `--tnt-radius-lg` panels, KPI boxes, action cards; `--tnt-radius-md` buttons, chips, tooltip; `--tnt-radius-sm` badges, skeleton lines | | anchor |

## 4. Component sizes

| Token | Value | Use | Status |
|---|---|---|---|
| `--tnt-size-sparkline` | `6.5rem` (height 2rem) | Ranking sparkline | **new** |
| `--tnt-size-chart` | `12rem`, `14rem` from 768px | Revenue chart height | **new** |
| `--tnt-size-mover-thumb` | `2.5rem` from 768px (3rem below) | Ranking thumbnail | **new** |
| `--tnt-size-trend-legend` | `26rem` | Legend panel | order-preparation |
| `--tnt-size-zoom-card` | `min(88vw, 30rem, (100dvh − 9rem) × 63/88)` | Card zoom | order-preparation |

## 5. Breakpoints

| Condition | What changes |
|---|---|
| base (< 48rem) | One column; stacked ranking blocks; 44px targets; tabs full width; chart 12rem; every other hour label hidden; action labels of "À faire" visually hidden. |
| `min-width: 48rem` | "À faire" 2×2; ranking lines in two zones; chart 14rem; legend panel hangs from the panel edge; orders as one row each (until 64rem). |
| `48rem – 63.99rem` | Top bar: "Troc'n'Troll" wordmark hidden, tighter nav, palette as icon button. |
| `max-width: 79.99rem` | Top bar: "Back-office" tag hidden (plus the anchor's own rules at 80/85/90rem). |
| `min-width: 64rem` | "À faire" in 4; ranking as a dense table with header row; revenue 2fr / follow-up 1fr; shortcuts in 3 columns. |
| `min-width: 80rem` | Ranking action labels visible, wider action column. |
| `prefers-reduced-motion` | Skeleton pulse off. |
