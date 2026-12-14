# Design tokens extract — `cart`

Source: `specs/mockup/tnt/cart/consolidated/cart.html` (consolidated on
`2026-12-09`, from `v1/`), cross-checked against the five other variants (same `<style>` block).
Screenshots: `cart.png` (+ `cart.mobile.png`).

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token/value below is new.
`src/app/globals.css` only contains `@import 'tailwindcss';`, there is no
`tokens.css`, and `src/design-system/` only holds the `cn` utility.

This mockup copies the `:root` blocks of three anchors verbatim:

- `tnt/stock-entry/consolidated` ("Garnet Refined"): primitives, semantics, type, spacing, radius, control sizes, panel, button and focus tokens.
- `tnt/search-results/consolidated`: the storefront tokens (`--tnt-sf-gutter`, `--tnt-sf-container`, `--tnt-sf-search-height`, `--tnt-sf-tile-min`, `--tnt-sf-scrim`).
- `tnt/card-page/consolidated`: capped stepper, panel and storefront badge sizes (`cp-stepper`, `cp-panel`, `cp-h2`).

Their full tables live in those folders' `design-tokens.md`. They must be adopted once, not twice, so they are not repeated here. Only what this screen adds or uses in a specific way is listed below. The names are the ones declared in the mockup's `:root` blocks unless marked *proposed*.

## 1. Color

Theme: dark only (`color-scheme: dark`).

No new colour value and no new primitive. Colours used on this screen, all **anchor**:

| Value | Role observed in this mockup | Tier 1 primitive | Tier 2 semantic | Verdict |
|---|---|---|---|---|
| `#0e0c0c` | Page background | `--tnt-primitive-neutral-950` | `--tnt-color-bg-base` | anchor |
| `#161312` | Summary bar, panels, footer, banner mix base | `--tnt-primitive-neutral-900` | `--tnt-color-bg-elevated` (= `--tnt-panel-bg`) | anchor |
| `#1d1918` | Selected tab, hover fills | `--tnt-primitive-neutral-850` | `--tnt-color-bg-raised` | anchor |
| `#0a0808` | Inputs, stepper track, search field, card frame | `--tnt-primitive-neutral-1000` | `--tnt-color-bg-sunken`, `--tnt-color-card-frame` | anchor |
| `#2b2523` | Line dividers, card image ring | `--tnt-primitive-neutral-750` | `--tnt-color-border-subtle` | anchor |
| `#3a3230` | Sticky bar top border, recap total rule | `--tnt-primitive-neutral-700` | `--tnt-color-border-default` | anchor |
| `#7d706c` | Control, tab and input borders | `--tnt-primitive-neutral-500` | `--tnt-color-border-control` | anchor |
| `#a39591` | Muted meta, total label on the bar | `--tnt-primitive-neutral-400` | `--tnt-color-text-muted` | anchor |
| `#cfc4be` | Secondary text, printing line | `--tnt-primitive-neutral-300` | `--tnt-color-text-secondary` | anchor |
| `#f4eee7` | Primary text, primary button label | `--tnt-primitive-neutral-50` | `--tnt-color-text-primary`, `--tnt-color-accent-foreground` | anchor |
| `#a3182f` / `#b51f38` | Primary actions, cart badge | `--tnt-primitive-garnet-700` / `-600` | `--tnt-color-accent` / `--tnt-color-accent-hover` | anchor |
| `#e0566a` | Primary button edge | `--tnt-primitive-garnet-400` | `--tnt-color-accent-edge` | anchor |
| `#f27a8e` | Undo, text links, selected tab border, info banner | `--tnt-primitive-garnet-300` | `--tnt-color-accent-text` | anchor |
| `#2a0f14` | Empty-cart icon disc | `--tnt-primitive-garnet-950` | `--tnt-color-accent-subtle` | anchor |
| `#6ccb8f` | In-stock line, completed step, confirmation icon | `--tnt-primitive-jade-300` | `--tnt-color-status-success` | anchor |
| `#e9b949` | Quantity-reduced flag, warning banner | `--tnt-primitive-amber-300` | `--tnt-color-status-warning` | anchor |
| `#ff9a72` | Unavailable line flag | `--tnt-primitive-coral-300` | `--tnt-color-status-danger` | anchor |
| `#9fdc5a` | NM condition dot | `--tnt-primitive-green-300` | `--tnt-color-condition-nm` | anchor |
| foil gradient | Foil finish badge | `--tnt-color-foil-1/2/3` | `--tnt-foil-border` | anchor |

State colours: success (stock, completed step, confirmation), warning (reduced quantity), danger (unavailable line). The info banner uses accent text, not a fourth status colour. The confirmation error is not frozen (see Section 6).

## 2. Typography

| Family | Used for (role) | Weight(s) seen |
|---|---|---|
| IBM Plex Sans | Body, badges, buttons, inputs, steps, flags, meta | 400, 500, 600 |
| Bricolage Grotesque | Page title, line names, line totals, order total, order number, summary title | 600, 700 |

Both are loaded through Google Fonts `<link>` tags (anchor).

Type scale specific to this screen (everything else is the anchor scale):

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| Page title (`ct-title`) | `clamp(1.5rem, 1.1rem + 1.8vw, 2rem)` | 1.15 | 600 | -0.01em | `--tnt-font-title-cart-*` (fluid) |
| Order number (`ct-order-number`) | `clamp(2.5rem, 2rem + 4vw, 4rem)` | 1 | 700 | 0.08em | `--tnt-font-order-number-*` (fluid) |
| Line name (`ct-name`) | 1rem (`--tnt-type-md`) | 1.2 | 600 | -0.005em | `--tnt-font-title-card-*` |
| Line total | 1.125rem (`--tnt-type-lg`) | inherited | 600 | -0.01em | `--tnt-font-price-*` |
| Order total | 1.375rem (`--tnt-type-xl`) | inherited | 600 | -0.01em | `--tnt-font-price-total-*` |
| Confirmation status | 1.125rem | inherited | 600 | 0 | `--tnt-font-heading-section-*` |
| Empty title | 1.375rem | 1.2 | 600 | 0 | `--tnt-font-heading-section-*` |
| Steps, flags, printing, unit price | 0.8125rem (`--tnt-type-sm`) | inherited | 400–600 | 0 | `--tnt-font-caption-*` |
| Storefront badge row | 0.8125rem | height 1.5rem | 400–600 | caps on set/condition/language | `--tnt-font-badge-storefront-*` |
| Field label | 0.875rem (`--tnt-type-base`) | inherited | 600 | 0 | `--tnt-font-label-*` |
| Input, tab | 1rem | height 3rem | 400–600 | 0 | `--tnt-font-body-*` |
| Body | 1rem (`--tnt-type-md` on `.sf-root`) | 1.5 | 400 | 0 | `--tnt-font-body-*` |

## 3. Spacing

All values are the anchor scale (`--tnt-spacing-1` … `-8`: 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2 rem). Ad hoc values on this screen:

| Value | Where observed | Proposed primitive |
|---|---|---|
| 2px | Stepper inset, tab track padding, pickup definition stacks, hours grid | `--tnt-primitive-space-0-5` |
| 0.0625rem | Conflict-flag icon offset | keep with the icon, not a space token |
| 0.125rem | Banner and note icon offset | keep with the icon, not a space token |
| 0.25rem | Password toggle inset from the field edge | `--tnt-primitive-space-1` (already `--tnt-spacing-1`) |
| 0.375rem | Storefront badge and set-code inline padding | `--tnt-primitive-space-1-5` |
| 3.5rem | Password field trailing padding (room for the toggle) | keep with the field, not a space token |

## 4. Radius, border, shadow

| Value | Property | Where observed | Proposed token |
|---|---|---|---|
| 0.1875rem / 0.3125rem / 0.5rem | radius | Badges / controls, tabs, inputs / banners, panels, summary | anchor `--tnt-radius-sm` / `-md` / `-lg` |
| 50% | radius | Empty-cart and confirmation icon discs | `--tnt-radius-full` (proposed, already used by home) |
| 4.75% / 3.4% | radius | Line and recap thumbnails | `--tnt-radius-card-image` (proposed, already used by the anchors) |
| 1px `--tnt-color-border-subtle` | border | Line dividers, card rings, panel | anchor |
| 1px `--tnt-color-border-default` | border | Sticky bar top, recap total, desktop total row | anchor |
| 1px `--tnt-color-border-control` | border | Stepper, tabs, inputs, secondary buttons | anchor |
| 1px 45% status mix | border | Banners and condition badges | anchor mix, not a new colour |
| `0 -1rem 2rem -1rem` sunken | box-shadow | Sticky summary bar (`--tnt-sf-bar-shadow`) | `--tnt-shadow-bar` (proposed) |
| inset 0 1px 0 5% text | box-shadow | Desktop summary panel (`--tnt-panel-edge`) | anchor |
| `0 0 0 1px` subtle | box-shadow | Thumbnail ring | alias of the 1px subtle border |

New screen tokens (cart `:root` block):

| Name | Value | Role | Proposed tier |
|---|---|---|---|
| `--tnt-sf-line-thumb` | `4.5rem` | Mobile line thumbnail column (5rem from 768px, hardcoded) | Tier 3, `--tnt-cart-line-thumb` |
| `--tnt-sf-summary-col` | `22rem` | Desktop summary column | Tier 3, `--tnt-cart-summary-col` |
| `--tnt-sf-form-max` | `30rem` | Sign-in form max width | Tier 3, `--tnt-cart-form-max` |
| `--tnt-sf-bar-shadow` | `0 -1rem 2rem -1rem var(--tnt-color-bg-sunken)` | Sticky summary bar | Tier 2, `--tnt-shadow-bar` |

Other fixed sizes: mini recap thumbnail `2.75rem`; line total min-width `5.5rem` from 768px; empty and confirmation icon discs `3rem`; empty copy max `40ch`; primary actions use `--tnt-control-height-xl` (3rem) via `.ct-cta`; remove and stepper buttons use `--tnt-control-height-lg` (2.75rem).

## 5. Breakpoints & responsive behavior

Responsive level of the mockup: `mobile-first` (README: `768px, 1024px, 1280px`, Tailwind defaults in rem).

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| base (< 48rem) | n/a | One-row header with menu button. Cart line stacks (thumb + info, then buy row). Remove is icon-only. Summary is a sticky bottom bar. Empty and confirmation actions stack full width. Pickup facts stack. |
| `(min-width: 48rem)` | `--tnt-breakpoint-md` | Header: menu hidden, search on the bar, "Arrivages" shown, footer in 2 columns. Cart line on one row (thumb 5rem). Empty and confirmation actions in a row. Pickup facts in 2 columns (except beside the sign-in recap, where they stay stacked until 1280px). |
| `(min-width: 48rem) and (max-width: 79.99rem)` | n/a | Sign-in layout keeps the pickup definition list in one column. |
| `(min-width: 64rem)` | `--tnt-breakpoint-lg` | Summary becomes a sticky side panel (22rem) in column 2; reading order unchanged. "Retirer" shows its label. Search submit shows "Rechercher" and the `/` key cap. Compte and Panier labels. Footer in 4 columns. Sign-in recap sits in the right column. |
| `(min-width: 80rem)` | `--tnt-breakpoint-xl` | Empty rule, kept so the scale matches the anchors. Nothing on this screen changes. |
| `(max-width: 22.99rem)` | n/a | Brand name drops to 1.125rem. |
| `(prefers-reduced-motion: reduce)` | n/a | Transitions and animations off. |

## 6. Open questions / gaps

- `--tnt-sf-line-thumb` is 4.5rem, but the tablet rule sets the column to a hardcoded `5rem`. One token should cover both, or the 5rem should be named.
- The 1280px query is empty. Drop it here, or keep it only so every storefront screen shares the same breakpoint list.
- Fluid title and order number are a second and third clamp beside the home title. Decide whether fluid type becomes a token family.
- Cart badges are 24px / 13px, the same storefront density as the card page. One size decision covers both.
- The cart loading skeleton, the confirmation error ("Réessayer"), the "Créer un compte" tab, field errors and the order list are not frozen, so they have no tokens yet.
- Each variant HTML still has a leftover first `<title>` ("Fiche carte · en stock · Troc'n'Troll") before the real one. Browsers use the first. Not a token, but the consolidated HTML was copied as-is.
