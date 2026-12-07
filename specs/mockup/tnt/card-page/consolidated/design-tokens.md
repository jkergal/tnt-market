# Design tokens extract — `card-page`

Source: `specs/mockup/tnt/card-page/consolidated/in-stock.html` (consolidated on
`2026-12-07`, from `v1/`), cross-checked against the three other variants (same `<style>` block).
Screenshots: `in-stock.png` (+ `in-stock.mobile.png`).

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token/value below is new.
`src/app/globals.css` only contains `@import 'tailwindcss';`, there is no
`tokens.css`, and `src/design-system/` only holds the `cn` utility.

This mockup copies the `:root` blocks of two anchors verbatim:

- `tnt/stock-entry/consolidated` ("Garnet Refined"): primitives, semantics, type, spacing, radius, control sizes, panel, button and focus tokens.
- `tnt/search-results/consolidated`: the storefront tokens (`--tnt-sf-gutter`, `--tnt-sf-container`, `--tnt-sf-search-height`, `--tnt-sf-tile-min`, `--tnt-sf-scrim`).

Their full tables live in `specs/mockup/tnt/stock-entry/consolidated/design-tokens.md` and `specs/mockup/tnt/search-results/consolidated/design-tokens.md`. They must be adopted once, not twice, so they are not repeated here. Only what this screen adds or uses in a specific way is listed below. The names are the ones declared in the mockup's `:root` blocks unless marked *proposed*.

## 1. Color

Theme: dark only (`color-scheme: dark`).

No new colour value and no new primitive. Colours used on this screen, all **anchor**:

| Value | Role observed in this mockup | Tier 1 primitive | Tier 2 semantic | Verdict |
|---|---|---|---|---|
| `#0e0c0c` | Page background | `--tnt-primitive-neutral-950` | `--tnt-color-bg-base` | anchor |
| `#161312` | Panels, version cards, condition description | `--tnt-primitive-neutral-900` | `--tnt-color-bg-elevated` (= `--tnt-panel-bg`) | anchor |
| `#1d1918` | Selected face, stepper hover | `--tnt-primitive-neutral-850` | `--tnt-color-bg-raised` | anchor |
| `#0a0808` | Flip control and stepper track, card frame | `--tnt-primitive-neutral-1000` | `--tnt-color-bg-sunken`, `--tnt-color-card-frame` | anchor |
| `#2b2523` | Panel border, row dividers, card image ring | `--tnt-primitive-neutral-750` | `--tnt-color-border-subtle` | anchor |
| `#7d706c` | Flip control and stepper border, rail scrollbar | `--tnt-primitive-neutral-500` | `--tnt-color-border-control` | anchor |
| `#a3182f` / `#f27a8e` | "Ajouter" fill / selected face border, notice icon, condition link | `--tnt-primitive-garnet-700` / `-300` | `--tnt-color-accent` / `--tnt-color-accent-text` | anchor |
| `#6ccb8f`, `#e9b949` | "En stock" / "Plus que N" availability | `--tnt-primitive-jade-300`, `--tnt-primitive-amber-300` | `--tnt-color-status-success`, `--tnt-color-status-warning` | anchor |
| condition ramp, foil gradient | Condition, finish badges on stock lines | see anchor | `--tnt-color-condition-*`, `--tnt-color-foil-*` | anchor |

State colours: success and warning only (stock availability); no error state frozen (see Section 6).

## 2. Typography

| Family | Used for (role) | Weight(s) seen |
|---|---|---|
| IBM Plex Sans | Body, badges, buttons, labels | 400, 500, 600 |
| Bricolage Grotesque | Card title, section headings, prices, notice title | 600 |

Both are loaded through Google Fonts `<link>` tags (anchor).

Type scale specific to this screen (everything else is the anchor scale):

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| Card title (`cp-title`) | `clamp(1.375rem, 1rem + 1.8vw, 2rem)` | 1.15 | 600 | -0.01em | `--tnt-font-title-card-*` (fluid) |
| Section heading (`cp-h2`) | 1.125rem (`--tnt-type-lg`) | 1.2 | 600 | -0.005em | `--tnt-font-heading-section-*` |
| Stock price (`cp-price`) | 1.125rem | inherited 1.5 | 600 | -0.01em | `--tnt-font-price-*` |
| Notice title (`cp-notice-title`) | 1.375rem (`--tnt-type-xl`) | 1.2 | 600 | 0 | `--tnt-font-notice-title-*` |
| Badge on stock line | 0.8125rem (`--tnt-type-sm`) | height 1.5rem | 500–600 | 0 | `--tnt-font-badge-storefront-*` |
| Caption, cap hint, detail label | 0.8125rem | 1.5 | 400 | 0 | `--tnt-font-caption-*` |
| Rail treatment, rail price label | 0.75rem (`--tnt-type-xs`) | 1.5 | 400 | 0 | `--tnt-font-caption-xs-*` |
| Body | 1rem (`--tnt-type-md`) | 1.5 | 400 | 0 | `--tnt-font-body-*` |

## 3. Spacing

All values are the anchor scale (`--tnt-spacing-1` … `-8`: 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2 rem). Two ad hoc values: `2px` (inner padding of the flip control and the stepper) and `0.375rem` (inline padding of badges on stock lines).

| Value | Where observed | Proposed primitive |
|---|---|---|
| 2px | Flip control and stepper inner padding, rail price gap | `--tnt-primitive-space-0-5` |
| 0.375rem | Badge inline padding on stock lines | `--tnt-primitive-space-1-5` |

## 4. Radius, border, shadow

| Value | Property | Where observed | Proposed token |
|---|---|---|---|
| 0.1875rem / 0.3125rem / 0.5rem | radius | Flip option and stepper button / controls / panels, rail cards | anchor `--tnt-radius-sm` / `-md` / `-lg` |
| 4.75% / 3.4% | radius | Card image and its frame | `--tnt-radius-card-image` (proposed, already used by both anchors) |
| 1px `--tnt-color-border-subtle` | border | Panels, rail cards, row dividers | anchor |
| 1px `--tnt-color-border-control` | border | Flip control, stepper, condition description | anchor |
| 0 1.25rem 2rem -1rem sunken | box-shadow | Card image, desktop popover (`--tnt-card-hero-shadow`) | anchor |
| 0 -1rem 2rem -1rem sunken | box-shadow | Condition bottom sheet (`--tnt-sf-sheet-shadow`) | `--tnt-shadow-sheet` (new) |
| inset 0 1px 0 5% text | box-shadow | Panel top edge (`--tnt-panel-edge`) | anchor |

New screen tokens (second `:root` block):

| Name | Value | Role | Proposed tier |
|---|---|---|---|
| `--tnt-sf-card-col` | `clamp(12rem, 28vw, 20rem)` | Card image column, from 768px | Tier 3, `--tnt-card-page-image-col` |
| `--tnt-sf-art-max` | `15rem` | Card image cap below 768px | Tier 3, `--tnt-card-page-image-max` |
| `--tnt-sf-pop-width` | `19rem` | Condition popover width, from 1024px | Tier 3, `--tnt-condition-popover-width` |
| `--tnt-sf-sheet-shadow` | see above | Bottom sheet shadow | Tier 2, `--tnt-shadow-sheet` |

Other fixed sizes: version rail card `10.5rem`; stock row availability column `9rem`, price column `6.5rem`, "Ajouter" min width `7.5rem` (from 1280px); popover and stepper targets 44px (`--tnt-control-height-lg` 2.75rem); "Ajouter" 48px.

## 5. Breakpoints & responsive behavior

Responsive level of the mockup: `mobile-first` (README: `768px, 1024px, 1280px`, Tailwind defaults in rem).

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| base (< 48rem) | n/a | One column, image capped at 15rem, stacked stock cards, bottom-sheet description, header with menu button |
| `(min-width: 48rem)` | `--tnt-breakpoint-md` | Image column beside content (sticky), details in 2 columns, notice actions in a row, header search inline, footer 2 columns, menu button hidden |
| `(min-width: 64rem)` | `--tnt-breakpoint-lg` | Description becomes a popover, version rail spans full width and loses its section margin, labels on Compte and Panier, footer 4 columns |
| `(min-width: 80rem)` | `--tnt-breakpoint-xl` | Stock row on one line (badges, price, availability, buy) |
| `(max-width: 22.99rem)` | `--tnt-breakpoint-xs-max` (not proposed as a token) | Smaller brand and tile name below 368px (frame only) |
| `(prefers-reduced-motion: reduce)` | n/a | Transitions and animations off |

## 6. Open questions / gaps

- Fluid title `clamp(1.375rem, 1rem + 1.8vw, 2rem)` is the only fluid type value of the storefront; decide whether fluid type becomes a token family.
- Badges on stock lines are 24px high / 13px text, bigger than the back-office atoms. Decide between a `size="md"` variant and a storefront density scope.
- Error and loading states (stock skeleton, "Réessayer", add-to-cart confirmation) are not frozen, so they have no tokens yet.
- The condition description has no scrim and does not trap focus. A real bottom sheet may need `--tnt-sf-scrim` (already defined by the search-results anchor).
- `2px` and `0.375rem` are ad hoc values, kept as listed in Section 3.
