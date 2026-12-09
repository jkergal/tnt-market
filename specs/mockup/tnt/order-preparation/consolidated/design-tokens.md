# Design tokens extract — `order-preparation`

Source: `specs/mockup/tnt/order-preparation/consolidated/partially-picked.html` (consolidated on
`2026-12-09`, from `v1/`), cross-checked against the five other variants.
Screenshots: `partially-picked.png` (+ `partially-picked.mobile.png`).

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token/value below is new
relative to application code. `src/app/globals.css` only contains
`@import 'tailwindcss';`, there is no `tokens.css`, and `src/design-system/`
only holds the `cn` utility.

This mockup copies the `:root` block of `tnt/stock-entry/consolidated`
("Garnet Refined") verbatim. That folder's `design-tokens.md` is the full
table. Those values must be adopted once, not twice, so they are marked
**anchor** below and not re-specified as new names. Only what this screen
adds, or uses in a way the anchor does not, is proposed as new. The names are
the ones declared in the mockup's `:root` blocks unless marked *proposed*.

| This mockup uses | Already covered by | Verdict |
|---|---|---|
| Garnet Refined primitives, semantics, type scale, spacing, radius, top bar, panel, buttons, badges, focus | `tnt/stock-entry/consolidated` `:root` | Reuse the anchor — do not add a second primitive |
| `--tnt-color-trend-up` / `-down` / `-flat` | anchor aliases of success, warning, secondary text | Reuse |
| Print paper/ink, strong-trend emerald, scrim, pick sizes, bar shadow, zoom size | *(nothing in the anchor or in `src/`)* | New — proposed below |
| Application token files | *(none)* | New when the design system is implemented |

`print.html` declares the print and layout tokens only. The five screen
variants also declare the trend and zoom tokens.

## 1. Color

Theme: dark on screen (`color-scheme: dark`). The print sheet is light paper
on that dark frame, and the whole page goes paper-coloured in `@media print`.

Anchor colours present in the copied `:root` (hex is the primitive; the
semantic is what components use):

| Value | Role observed in this mockup | Tier 1 primitive | Tier 2 semantic | Verdict |
|---|---|---|---|---|
| `#0e0c0c` | Page background | `--tnt-primitive-neutral-950` | `--tnt-color-bg-base` | anchor |
| `#161312` | Panels, toast, zoom close | `--tnt-primitive-neutral-900` | `--tnt-color-bg-elevated` | anchor |
| `#1d1918` | Line hover, open legend toggle | `--tnt-primitive-neutral-850` | `--tnt-color-bg-raised` | anchor |
| `#241f1e` | Ghost, select, missing, zoom button | `--tnt-primitive-neutral-800` | `--tnt-color-bg-control` | anchor |
| `#0a0808` | Checkbox well, meter track, mobile search | `--tnt-primitive-neutral-1000` | `--tnt-color-bg-sunken`, `--tnt-color-card-frame` | anchor |
| `#2b2523` | Line and detail dividers, thumbnail ring | `--tnt-primitive-neutral-750` | `--tnt-color-border-subtle` | anchor |
| `#3a3230` | Legend border, zoom image ring | `--tnt-primitive-neutral-700` | `--tnt-color-border-default` | anchor |
| `#54494a` | Key-cap border | `--tnt-primitive-neutral-600` | `--tnt-color-border-kbd` | anchor |
| `#7d706c` | Control borders, checkbox | `--tnt-primitive-neutral-500` | `--tnt-color-border-control` | anchor |
| `#a39591` | Muted meta, done quantity | `--tnt-primitive-neutral-400` | `--tnt-color-text-muted` | anchor |
| `#cfc4be` | Secondary text, flat trend | `--tnt-primitive-neutral-300` | `--tnt-color-text-secondary`, `--tnt-color-trend-flat` | anchor |
| `#f4eee7` | Primary text, primary button label | `--tnt-primitive-neutral-50` | `--tnt-color-text-primary`, `--tnt-color-accent-foreground` | anchor |
| `#a3182f` | "Marquer prête à retirer", checked box | `--tnt-primitive-garnet-700` | `--tnt-color-accent` | anchor |
| `#b51f38` | Primary hover | `--tnt-primitive-garnet-600` | `--tnt-color-accent-hover` | anchor |
| `#e0566a` | Primary edge, avatar border, checked box border | `--tnt-primitive-garnet-400` | `--tnt-color-accent-edge` | anchor |
| `#f27a8e` | Current nav underline, status dot | `--tnt-primitive-garnet-300` | `--tnt-color-accent-text` | anchor |
| `#f4dcdd` | Accent foreground muted (declared, not used on this screen) | `--tnt-primitive-garnet-100` | `--tnt-color-accent-foreground-muted` | anchor |
| `#2a0f14` | Status chip and avatar fill | `--tnt-primitive-garnet-950` | `--tnt-color-accent-subtle` | anchor |
| `#6ccb8f` | Success banner, meter, "Hausse" | `--tnt-primitive-jade-300` | `--tnt-color-status-success`, `--tnt-color-trend-up` | anchor |
| `#e9b949` | Unverified e-mail, toast marker, "Baisse" | `--tnt-primitive-amber-300` | `--tnt-color-status-warning`, `--tnt-color-trend-down` | anchor |
| `#ff9a72` | Cancel, "Forte baisse" | `--tnt-primitive-coral-300` | `--tnt-color-status-danger`, `--tnt-color-trend-strong-down` | anchor |
| `#9fdc5a` | NM condition dot | `--tnt-primitive-green-300` | `--tnt-color-condition-nm` | anchor |
| `#4fc4cf` `#b7cf5a` `#e3c552` `#efa24e` `#f2895e` `#d65a45` | Other condition steps (declared with the anchor, not frozen on a line) | `--tnt-primitive-teal-300` through `--tnt-primitive-brick-400` | `--tnt-color-condition-*` | anchor |
| `#8ee7f5` `#c3b4ff` `#f1dc9a` | Foil badge gradient | `--tnt-primitive-foil-*` | `--tnt-color-foil-1/2/3` | anchor |
| `#d9d3cc` | Etched finish (declared) | `--tnt-primitive-etched-silver` | `--tnt-color-etched` | anchor |
| `#c81e3c` `#be1c38` | Stage glow (copied, unused on this screen) | `--tnt-primitive-garnet-glow` / `-glow-deep` | `--tnt-glow-*` | anchor |

New colours:

| Value | Role observed in this mockup | Proposed Tier 1 primitive | Proposed Tier 2 semantic |
|---|---|---|---|
| `#ffffff` | Print sheet background | `--tnt-primitive-paper-0` | `--tnt-color-print-paper` |
| `#14110f` | Print text, foil box on paper | `--tnt-primitive-ink-900` | `--tnt-color-print-ink` |
| `#45403c` | Print meta, dashed "Manq." box | `--tnt-primitive-ink-700` | `--tnt-color-print-muted` |
| `#a8a19b` | Print row rule | `--tnt-primitive-ink-400` | `--tnt-color-print-rule` |
| `#3ee08f` | "Forte hausse" chip (stronger than jade) | `--tnt-primitive-emerald-300` | `--tnt-color-trend-strong-up` |

State colours: success (all-picked banner, progress meter), warning (unverified
e-mail, missing-line toast), danger (cancel, strong price drop). Strong rise
is a fifth state colour, not an alias of success, so a spike stays distinct
from "line prepared". The scrim is not a new hex:
`--tnt-color-scrim: color-mix(in srgb, var(--tnt-color-bg-sunken) 86%, transparent)`.

## 2. Typography

| Family | Used for (role) | Weight(s) seen |
|---|---|---|
| IBM Plex Sans | Body, badges, buttons, select, meta, trend, print body | 400, 500, 600, 700 |
| Bricolage Grotesque | Page title, order number, line names, quantities, totals, print names and number | 600, 700 |

Both are loaded through Google Fonts `<link>` tags (anchor).

The anchor scale is `--tnt-type-2xs` 0.6875rem through `--tnt-type-2xl` 1.5rem,
plus `--tnt-type-entry` 1.25rem (copied, unused here). Roles specific to this screen:

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| Page title (`op-title`) | 1.5rem (`--tnt-type-2xl`) | 1.1 | 600 | -0.01em | `--tnt-font-title-page-*` |
| Order number on screen | same, plus 0.08em | 1.1 | 600 | 0.08em | `--tnt-font-order-number-*` |
| Print order number | `clamp(1.75rem, 9vw, 2.5rem)` | 1 | 700 | 0.08em | `--tnt-font-print-number-*` (uses `--tnt-size-print-number`) |
| Line name | 1rem (`--tnt-type-md`) | 1.25 | 600 (500 when picked) | 0 | `--tnt-font-title-card-*` |
| Quantity | 1.375rem (`--tnt-type-xl`) | 1.1 | 600 | 0 | `--tnt-font-qty-*` |
| Progress count | 1.375rem | 1.1 | 600 | 0 | `--tnt-font-qty-*` |
| Order total | 1.125rem (`--tnt-type-lg`) | inherited | 600 | 0 | `--tnt-font-price-total-*` |
| Body on `.se-root` | 0.875rem (`--tnt-type-base`) | 1.45 | 400 | 0 | `--tnt-font-body-*` |
| Primary button | 1rem (0.8125rem in the sticky bar) | 1 | 600 | 0 | `--tnt-font-button-*` |
| Trend chip | 0.6875rem (`--tnt-type-2xs`) | 1 | 600 | 0.015em | `--tnt-font-badge-*` |
| Print sheet body | 0.75rem (`--tnt-type-xs`) | 1.3 | 400–700 | caps 0.07em on headers | `--tnt-font-print-*` |
| Print line name | 0.8125rem (`--tnt-type-sm`) | 1.2 | 600 | 0 | `--tnt-font-print-name-*` |

## 3. Spacing

Anchor scale, used throughout: `--tnt-spacing-1` 0.25rem, `-2` 0.5rem, `-3`
0.75rem, `-4` 1rem, `-5` 1.25rem, `-6` 1.5rem, `-8` 2rem. There is no `-7`.

Ad hoc values on this screen:

| Value | Where observed | Proposed primitive |
|---|---|---|
| 1px | Hairline borders, nav underline, thumbnail ring | keep as a border, not a space token |
| 1.5px | Print meta rules, print check boxes | keep with the print sheet |
| 2px | Top-bar rule, checkbox border, success marker | `--tnt-line-marker-width` already covers the marker |
| 0.125rem | Banner icon offset, print row gap, sheet column padding | `--tnt-primitive-space-0-5` |
| 0.1875rem | Hint gap, trend-link gap, print line padding | keep with the component |
| 0.3125rem | Gap inside a pick line's text stack | keep with `op-info` (equals `--tnt-radius-md`) |
| 0.375rem | Status chip gap, meter height, trend chip padding | `--tnt-primitive-space-1-5` |
| 0.875rem | Desktop nav link padding | keep with the top bar (anchor) |
| 2.75rem | Check column and its hit area | Tier 3, with the pick line |
| 4.5rem / 5.5rem | Details label column (mobile / from 768px) | keep with `op-dl` |
| 5.25rem | Toast offset above the sticky bar | keep with the toast |
| 7rem / 7.5rem | Legend level column | keep with the legend |

## 4. Radius, border, shadow

| Value | Property | Where observed | Proposed token |
|---|---|---|---|
| 0.1875rem / 0.3125rem / 0.5rem | radius | Badges, status, checkbox / controls, buttons / panels, legend, toast, sheet on screen | anchor `--tnt-radius-sm` / `-md` / `-lg` |
| 50% | radius | Avatar, status dot, condition dot | `--tnt-radius-full` (proposed, already used by other screens) |
| 4.75% / 3.4% | radius | Card thumbnails and the zoomed card | `--tnt-radius-card-image` (proposed, anchor) |
| 1px subtle / default / control | border | Dividers, legend, controls | anchor |
| 2px accent | border-top | Top bar | `--tnt-topbar-rule` (anchor) |
| 2px control, accent when checked | border | Pick checkbox | Tier 3 on `op-box` |
| 1px 45% or 75% status mix | border | Trend chips (edge percent is `--op-trend-edge`) | component, not a new colour |
| 1px dashed 70% warning | border | Unverified e-mail | same recipe as the anchor pending chip |
| `0 -0.5rem 1.5rem` base | box-shadow | Sticky action bar | `--tnt-bar-shadow` (new) |
| inset 0 1px 0 5% text | box-shadow | Panels, desktop action card | anchor `--tnt-panel-edge` |
| `0 1.25rem 2rem -1rem` sunken | box-shadow | Legend, toast, zoomed card | anchor `--tnt-card-hero-shadow` |
| `0 0 0 1px` subtle or default | box-shadow | Thumbnail ring, zoomed card | alias of the 1px border |
| focus double ring | box-shadow | `:focus-visible`, checked-line focus | anchor `--tnt-focus-ring` / `--tnt-focus-ring-inset` |

New screen tokens:

| Name | Value | Role | Proposed tier |
|---|---|---|---|
| `--tnt-size-order-aside` | `22rem` | Desktop right column | Tier 3 |
| `--tnt-size-pick-box` | `1.5rem` | Checkbox glyph | Tier 3 |
| `--tnt-size-pick-thumb` | `3rem` | Line thumbnail | Tier 3 |
| `--tnt-size-print-number` | `clamp(1.75rem, 9vw, 2.5rem)` on `print.html`; `clamp(4.5rem, 22vw, 9rem)` on the screen variants | Printed order number | Tier 3 — one value, see Section 6 |
| `--tnt-bar-shadow` | `0 -0.5rem 1.5rem var(--tnt-color-bg-base)` | Sticky action bar | Tier 2, `--tnt-shadow-bar` |
| `--tnt-size-trend-legend` | `26rem` | Legend panel max width | Tier 3 |
| `--tnt-color-scrim` | sunken at 86% | Card-zoom overlay | Tier 2 |
| `--tnt-size-zoom-card` | `min(88vw, 30rem, calc((100dvh - 9rem) * 63 / 88))` | Zoomed card width | Tier 3 |
| `--tnt-primitive-emerald-300` | `#3ee08f` | Strong rise | Tier 1 |
| `--tnt-color-print-*` | paper, ink, muted, rule | Print sheet only | Tier 2 |

Other fixed sizes: page max-width `90rem`; palette button `clamp(12.5rem, 16vw, 18.75rem)`; toast `min(40rem, 100vw - 1.5rem)`; sheet `210mm` wide, `297mm` min-height from 768px; `@page` margin `10mm`. Primary action min-height is 3.5rem on desktop and `--tnt-control-height-xl` (3rem) in the sticky bar. The missing button and the back link use `--tnt-control-height-lg` (2.75rem) below 768px.

## 5. Breakpoints & responsive behavior

Responsive level: `desktop+mobile`. Breakpoints are the Tailwind defaults
written in rem, inherited from the anchor. The project defines no custom
breakpoint. The print sheet adds `40rem` (640px).

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| `(max-width: 89.99rem)` | anchor top bar | Role label hidden |
| `(max-width: 84.99rem)` | anchor top bar | Tool labels and user name hidden |
| `(max-width: 79.99rem)` (1280px) | `--tnt-breakpoint-xl` | Palette collapses to an icon, key caps in the bar hidden, tighter bar padding |
| `(max-width: 63.99rem)` (1024px) | `--tnt-breakpoint-lg` | Main padding shrinks, brand tag hidden, nav links tighter |
| `(min-width: 64rem)` | `--tnt-breakpoint-lg` | Two columns: list and a 22rem aside. Action block becomes a panel (hint visible, button full width). Toast docks bottom-left. |
| `(min-width: 64rem) and (min-height: 50rem)` | — | Aside sticks. Below that height the page scrolls. |
| `(min-width: 48rem)` (768px) | `--tnt-breakpoint-md` | Pick line is one row. Select, cancel and missing button shrink to 36px. Progress count goes inline. Undo key cap shown. Print sheet is at least one A4 tall. |
| `(max-width: 47.99rem)` | `--tnt-breakpoint-md` | Mobile header `[menu] [logo] [search] [avatar]`. Line splits the missing button onto a second row (44px). Sticky bar kept. Trend link hit area grows. Legend spans the list. Zoom button becomes 44px. Details label column narrows to 4.5rem. |
| `(min-width: 40rem)` | `--tnt-breakpoint-print` (proposed) | Print badges sit on the name row. Below 40rem they wrap under the name and the column header hides. |
| `print` | — | Top bar, toolbar and skip link hidden. Page and sheet lose the dark frame. |
| `(prefers-reduced-motion: reduce)` | — | Transitions and animations removed. |

## 6. Open questions / gaps

- `--tnt-size-print-number` is not the same in `print.html` and in the five screen variants. The sheet uses the smaller clamp. Keep one value when the token is adopted.
- At 320px the "Marquer comme manquante" button overflows the pick list. The responsive level was checked from 390px.
- Trend thresholds (percent and euros, both required) are a proposal for the shop, not a confirmed rule. "Tendance indisponible" is specified and not frozen.
- The anchor copies glow, picker, session and entry-size tokens that this screen never uses. Do not treat their presence here as a new requirement.
- Sticky bar and toast are taken out of flow, so a full-page screenshot shows them over the page rather than at the end of the scroll.
