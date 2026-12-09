# Design tokens extract — `home`

Source: `specs/mockup/tnt/home/consolidated/default.html` (consolidated on
`2026-12-08`, from `v1/`), cross-checked against the four other variants (same `<style>` block).
Screenshots: `default.png` (+ `default.mobile.png`).

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token/value below is new.
`src/app/globals.css` only contains `@import 'tailwindcss';`, there is no
`tokens.css`, and `src/design-system/` only holds the `cn` utility.

This mockup copies the `:root` blocks of two anchors verbatim:

- `tnt/stock-entry/consolidated` ("Garnet Refined"): primitives, semantics, type, spacing, radius, control sizes, panel, button and focus tokens.
- `tnt/search-results/consolidated`: the storefront tokens (`--tnt-sf-gutter`, `--tnt-sf-container`, `--tnt-sf-search-height`, `--tnt-sf-tile-min`, `--tnt-sf-scrim`) and the skeleton tokens (`--tnt-sf-skeleton-base`, `--tnt-sf-skeleton-shine`, `--tnt-sf-skeleton-duration`).

Their full tables live in `specs/mockup/tnt/stock-entry/consolidated/design-tokens.md` and `specs/mockup/tnt/search-results/consolidated/design-tokens.md`. They must be adopted once, not twice, so they are not repeated here. Only what this screen adds or uses in a specific way is listed below. The names are the ones declared in the mockup's `:root` blocks unless marked *proposed*.

## 1. Color

Theme: dark only (`color-scheme: dark`).

No new colour value and no new primitive. Colours used on this screen, all **anchor**:

| Value | Role observed in this mockup | Tier 1 primitive | Tier 2 semantic | Verdict |
|---|---|---|---|---|
| `#0e0c0c` | Page background | `--tnt-primitive-neutral-950` | `--tnt-color-bg-base` | anchor |
| `#161312` | Suggestion list, spotlight rows, Click & Collect panel, empty state | `--tnt-primitive-neutral-900` | `--tnt-color-bg-elevated` (= `--tnt-panel-bg`) | anchor |
| `#1d1918` | Highlighted suggestion, spotlight hover | `--tnt-primitive-neutral-850` | `--tnt-color-bg-raised` | anchor |
| `#0a0808` | Kicker fill, card frame, page dim under the open list (`--tnt-sf-scrim` mixes this at 72%) | `--tnt-primitive-neutral-1000` | `--tnt-color-bg-sunken`, `--tnt-color-card-frame` | anchor |
| `#2b2523` | Suggestion dividers, card image ring | `--tnt-primitive-neutral-750` | `--tnt-color-border-subtle` | anchor |
| `#3a3230` | Spotlight hover border | `--tnt-primitive-neutral-700` | `--tnt-color-border-default` | anchor |
| `#7d706c` | Suggestion list border, lead hover border uses accent edge instead | `--tnt-primitive-neutral-500` | `--tnt-color-border-control` | anchor |
| `#a3182f` / `#f27a8e` | Search submit / selected suggestion bar, step numbers | `--tnt-primitive-garnet-700` / `-300` | `--tnt-color-accent` / `--tnt-color-accent-text` | anchor |
| `#2a0f14` | Step number fill, lead wash | `--tnt-primitive-garnet-950` | `--tnt-color-accent-subtle` | anchor |
| `#e0566a` | Lead hover border | `--tnt-primitive-garnet-400` | `--tnt-color-accent-edge` | anchor |
| `#e9b949` | "Tirage limité" kicker | `--tnt-primitive-amber-300` | `--tnt-color-status-warning` | anchor |
| `#6ccb8f` | In-stock line on suggestion rows | `--tnt-primitive-jade-300` | `--tnt-color-status-success` | anchor |

State colours: warning (rarity kicker) and success (stock line). No error state is frozen (see Section 6).

## 2. Typography

| Family | Used for (role) | Weight(s) seen |
|---|---|---|
| IBM Plex Sans | Body, badges, buttons, suggestion meta, kickers | 400, 500, 600, 700 |
| Bricolage Grotesque | Page title, section headings, suggestion names, spotlight names and prices, step numbers | 500, 600, 700 |

Both are loaded through Google Fonts `<link>` tags (anchor).

Type scale specific to this screen (everything else is the anchor scale):

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| Page title (`hm-title`) | `clamp(1.5rem, 1.1rem + 2vw, 2.25rem)` | 1.15 | 600 | -0.01em | `--tnt-font-title-home-*` (fluid) |
| Section heading (`hm-h2`, empty title) | 1.375rem (`--tnt-type-xl`) | 1.2 | 600 | -0.005em | `--tnt-font-heading-section-*` |
| Search field (`hm-search` input) | 1.125rem (`--tnt-type-lg`) | inherited | 400 | 0 | `--tnt-font-search-hero-*` |
| Suggestion name (`hm-opt-name`) | 1rem (`--tnt-type-md`) | 1.25 | 500 (match 700) | 0 | `--tnt-font-suggest-name-*` |
| Suggestion meta, spotlight note | 0.8125rem (`--tnt-type-sm`) | 1.4 | 400–600 | 0 | `--tnt-font-caption-*` |
| Spotlight name | 1rem, lead 1.125rem (1.375rem from 1024px) | 1.25 | 600 | -0.01em | `--tnt-font-title-card-*` |
| Spotlight price | 1.125rem, lead 1.375rem | inherited | 600 | -0.01em | `--tnt-font-price-*` |
| Kicker | 0.6875rem (`--tnt-type-2xs`) | height 1.5rem | 600 | 0.07em (`--tnt-tracking-caps`) | `--tnt-font-kicker-*` |
| Storefront badge row | 0.8125rem | height 1.5rem | 400–600 | 0 | `--tnt-font-badge-storefront-*` |
| Body | 1rem (`--tnt-type-md` on `.sf-root`) | 1.5 | 400 | 0 | `--tnt-font-body-*` |

## 3. Spacing

All values are the anchor scale (`--tnt-spacing-1` … `-8`: 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2 rem). Ad hoc values on this screen:

| Value | Where observed | Proposed primitive |
|---|---|---|
| 2px | Section head gap, suggestion name stack, spotlight body stack, step text stack | `--tnt-primitive-space-0-5` |
| 3px | Selected-suggestion left bar (padding compensates with `calc(spacing-3 - 3px)`) | keep with the bar, not a space token |
| 0.375rem | Storefront badge and set-code inline padding, kicker inline padding | `--tnt-primitive-space-1-5` |

## 4. Radius, border, shadow

| Value | Property | Where observed | Proposed token |
|---|---|---|---|
| 0.1875rem / 0.3125rem / 0.5rem | radius | Badges and kickers / controls / suggestion list, spotlight, panel | anchor `--tnt-radius-sm` / `-md` / `-lg` |
| 50% | radius | Click & Collect step numbers | `--tnt-radius-full` (proposed) |
| 4.75% / 3.4% | radius | Card image, suggestion placeholder | `--tnt-radius-card-image` (proposed, already used by both anchors) |
| 1px `--tnt-color-border-subtle` | border | Suggestion dividers, card rings | anchor |
| 1px `--tnt-color-border-control` | border | Suggestion list | anchor |
| 3px transparent, accent text when selected | border-left | Suggestion row | `--tnt-suggest-marker` (proposed) |
| 0 1.25rem 2rem -1rem sunken | box-shadow | Suggestion list (`--tnt-sf-suggest-shadow`, same value as `--tnt-card-hero-shadow`) | reuse `--tnt-card-hero-shadow` or alias `--tnt-shadow-popover` |
| inset 0 1px 0 5% text | box-shadow | Panel and spotlight top edge (`--tnt-panel-edge`) | anchor |

New screen tokens (third `:root` block):

| Name | Value | Role | Proposed tier |
|---|---|---|---|
| `--tnt-sf-hero-width` | `44rem` | Max width of the centred search | Tier 3, `--tnt-home-hero-width` |
| `--tnt-sf-hero-search-height` | `3.5rem` | Hero search bar (taller than `--tnt-sf-search-height` 3rem) | Tier 3, `--tnt-home-search-height` |
| `--tnt-sf-thumb-width` | `2.5rem` | Suggestion thumbnail column | Tier 3, `--tnt-suggest-thumb` |
| `--tnt-sf-suggest-shadow` | `0 1.25rem 2rem -1rem var(--tnt-color-bg-sunken)` | Open suggestion list | Tier 2, alias of `--tnt-card-hero-shadow` |

Other fixed sizes: suggestion row min-height `4.5rem`; "Voir tous les résultats" uses `--tnt-control-height-lg` (2.75rem); spotlight image column `6.5rem` (lead `8.75rem`, below 368px `5.25rem` / lead `6.5rem`, lead from 1024px `minmax(0, 14rem)`); spotlight min-height `7.5rem`; step number `2rem` with `2.75rem` text inset.

## 5. Breakpoints & responsive behavior

Responsive level of the mockup: `mobile-first` (README: `768px, 1024px, 1280px`, Tailwind defaults in rem).

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| base (< 48rem) | n/a | One-row header with menu button. Icon-only search submit. Arrivals in 2 columns, first 6 only. Spotlight as horizontal rows. Click & Collect steps stacked. Entrée key cap hidden. |
| `(min-width: 48rem)` | `--tnt-breakpoint-md` | "Arrivages" in the header, menu hidden, "Rechercher" label, 12 arrivals in 3 columns, steps in 3 columns, footer in 2 columns, Entrée key cap on the highlighted suggestion |
| `(min-width: 64rem)` | `--tnt-breakpoint-lg` | `/` key cap, Compte and Panier labels, arrivals in 4 columns, spotlight lead on the left spanning 3 rows, footer in 4 columns |
| `(min-width: 80rem)` | `--tnt-breakpoint-xl` | Arrivals in 6 columns; tile name drops back to 1rem |
| `(max-width: 22.99rem)` | `--tnt-breakpoint-xs-max` (not proposed as a token) | Smaller brand and tile name; narrower spotlight images |
| `(prefers-reduced-motion: reduce)` | n/a | Transitions and the skeleton shimmer off |

## 6. Open questions / gaps

- `--tnt-sf-suggest-shadow` duplicates `--tnt-card-hero-shadow`. Keep one shadow token.
- The hero title `clamp(1.5rem, 1.1rem + 2vw, 2.25rem)` is a second fluid title beside the card-page title. Decide whether fluid type becomes a token family.
- Arrival badges are 24px high / 13px text, the same storefront density as stock lines on the card page. One `size` decision covers both.
- The arrivals error ("Réessayer") and the empty autocomplete are not frozen, so they have no tokens yet.
- `2px` and `0.375rem` are ad hoc spacing values, the same leftovers as on the card page.
