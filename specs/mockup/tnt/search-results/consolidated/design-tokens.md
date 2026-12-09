# Design tokens extract — `search-results`

Source: `specs/mockup/tnt/search-results/consolidated/results.html` (consolidated on
`2026-12-07`, from `v1/`), cross-checked against `empty.html`, `refining.html` and
`filters-drawer-mobile.html` (same `<style>` block; `refining` adds the skeleton rules, see
Section 6). Screenshots: `results.png` (+ `results.mobile.png`).

**Status: proposal, not applied.** Every value below is a candidate token
name/value for the project token files. A human decides what actually lands —
this document does not modify the real design system.

## 0. Existing design system coverage

No design system implemented in this repo yet — every token/value below is new.
`src/app/globals.css` only contains `@import 'tailwindcss';`, there is no
`tokens.css`, and `src/design-system/` only holds the `cn` utility.

This mockup copies the `:root` block of the anchor `tnt/stock-entry/consolidated` ("Garnet
Refined") verbatim. Every token of that block is already proposed in
`specs/mockup/tnt/stock-entry/consolidated/design-tokens.md`: they are marked **anchor** below and
must be adopted once, not twice. Only the rows marked **new** are specific to the storefront.

The names are the ones declared in the mockup's `:root` blocks unless marked *proposed*.

## 1. Color

Theme: dark only (`color-scheme: dark`).

### 1.1 Colours inherited from the anchor (same values, same names)

| Value | Role observed in this mockup | Tier 1 primitive | Tier 2 semantic | Verdict |
|---|---|---|---|---|
| `#0a0808` | Search field, checkbox box, sunken surfaces, card frame | `--tnt-primitive-neutral-1000` | `--tnt-color-bg-sunken`, `--tnt-color-card-frame` | anchor |
| `#0e0c0c` | Page and header background, focus-ring gap | `--tnt-primitive-neutral-950` | `--tnt-color-bg-base` | anchor |
| `#161312` | Tiles, filters drawer, empty-state panel, footer | `--tnt-primitive-neutral-900` | `--tnt-color-bg-elevated` (= `--tnt-panel-bg`) | anchor |
| `#1d1918` | Hover surfaces, selected toggle, current page, selected language | `--tnt-primitive-neutral-850` | `--tnt-color-bg-raised` | anchor |
| `#241f1e` | Buttons, selects, toggles, chips, badges, skeleton base | `--tnt-primitive-neutral-800` | `--tnt-color-bg-control` | anchor |
| `#2b2523` | Panel and tile border, dividers, skeleton card edge | `--tnt-primitive-neutral-750` | `--tnt-color-border-subtle` | anchor |
| `#3a3230` | Tile hover border, badge border, skeleton shine | `--tnt-primitive-neutral-700` | `--tnt-color-border-default` | anchor |
| `#54494a` | Key cap edge | `--tnt-primitive-neutral-600` | `--tnt-color-border-kbd` | anchor |
| `#7d706c` | Control borders (>= 3:1) | `--tnt-primitive-neutral-500` | `--tnt-color-border-control` | anchor |
| `#a39591` | Muted text, icons, placeholders, type line | `--tnt-primitive-neutral-400` | `--tnt-color-text-muted` | anchor |
| `#cfc4be` | Secondary text, set name, "+ N autres versions" | `--tnt-primitive-neutral-300` | `--tnt-color-text-secondary` | anchor |
| `#f4eee7` | Primary text, focus ring, text on garnet | `--tnt-primitive-neutral-50` | `--tnt-color-text-primary`, `--tnt-color-border-focus`, `--tnt-color-accent-foreground` | anchor |
| `#2a0f14` | Empty-state icon background | `--tnt-primitive-garnet-950` | `--tnt-color-accent-subtle` | anchor |
| `#a3182f` | Primary button, header top rule, cart count, checked box | `--tnt-primitive-garnet-700` | `--tnt-color-accent` | anchor |
| `#b51f38` | Primary button hover | `--tnt-primitive-garnet-600` | `--tnt-color-accent-hover` | anchor |
| `#e0566a` | Inner edge of primary, cart count border | `--tnt-primitive-garnet-400` | `--tnt-color-accent-edge` | anchor |
| `#f27a8e` | Current state: selected toggle ring, current page, active field, clear link, new chip | `--tnt-primitive-garnet-300` | `--tnt-color-accent-text` | anchor |
| `#c81e3c` | Red colour glow behind the page (`--tnt-sf-glow-r`) | `--tnt-primitive-garnet-glow` | `--tnt-sf-glow-r` | anchor value, new use |
| `#6ccb8f` | "Version en stock" | `--tnt-primitive-jade-300` | `--tnt-color-status-success` | anchor |
| `#e9b949` | "Plus que 1" | `--tnt-primitive-amber-300` | `--tnt-color-status-warning` | anchor |
| 7 condition colours (`#4fc4cf`, `#9fdc5a`, `#b7cf5a`, `#e3c552`, `#efa24e`, `#f2895e`, `#d65a45`) | Footer condition guide (the 7 badges) | `--tnt-primitive-{teal,green,lime,yellow,orange,tangerine,brick}-*` | `--tnt-color-condition-{mt,nm,ex,gd,lp,pl,po}` | anchor |

Declared in `:root` but not used by this screen (carried over with the anchor block): foil
(`foil-cyan`, `foil-lavender`, `foil-gold`, `etched-silver`), `status-danger` (`coral-300`),
`garnet-100`, `garnet-glow-deep`, trend colours. Not repeated here.

### 1.2 Colours new in this mockup

| Value | Role observed in mockup | Proposed Tier 1 primitive | Proposed Tier 2 / Tier 3 | Verdict |
|---|---|---|---|---|
| `#f8f6d8` | Mana symbol background, white | *(proposed)* `--tnt-primitive-mana-white` | `--tnt-sf-mana-w` | new |
| `#aae0fa` | Mana symbol background, blue | *(proposed)* `--tnt-primitive-mana-blue` | `--tnt-sf-mana-u` | new |
| `#b9a3d6` | Mana symbol background, black (violet, review 3) | *(proposed)* `--tnt-primitive-mana-black` | `--tnt-sf-mana-b` | new |
| `#f9aa8f` | Mana symbol background, red | *(proposed)* `--tnt-primitive-mana-red` | `--tnt-sf-mana-r` | new |
| `#9bd3ae` | Mana symbol background, green | *(proposed)* `--tnt-primitive-mana-green` | `--tnt-sf-mana-g` | new |
| `#cac5c0` | Mana symbol background, colourless | *(proposed)* `--tnt-primitive-mana-colorless` | `--tnt-sf-mana-c` | new |
| `#e8d98a` | Page glow when only White is filtered | *(proposed)* `--tnt-primitive-glow-white` | `--tnt-sf-glow-w` | new |
| `#2e8fe0` | Page glow, Blue | *(proposed)* `--tnt-primitive-glow-blue` | `--tnt-sf-glow-u` | new |
| `#8a4fc8` | Page glow, Black (violet) | *(proposed)* `--tnt-primitive-glow-black` | `--tnt-sf-glow-b` | new |
| `#2f9e5a` | Page glow, Green | *(proposed)* `--tnt-primitive-glow-green` | `--tnt-sf-glow-g` | new |
| `#0a0808` (neutral-1000) | Ink of the mana symbols | existing primitive | `--tnt-sf-mana-ink` | alias of anchor |

Derived (no new primitive, computed with `color-mix`): `--tnt-sf-scrim` (sunken 72% transparent),
`--tnt-sf-skeleton-base` (= `bg-control`), `--tnt-sf-skeleton-shine` (= `border-default`), search
focus halo (`accent` 18%), mana glow gradient (`--sf-glow` 46% then 16%).

State colours: success, warning only (stock line). Danger and error states are not represented on
this screen.

## 2. Typography

Font families (Google Fonts `<link>` in each variant):

| Family | Used for (role) | Weight(s) seen |
|---|---|---|
| Bricolage Grotesque (`opsz` 12..96, loaded 500..800) | `--tnt-font-display`: brand, tile name, tile price, facet and drawer titles, empty-state title | 600 |
| IBM Plex Sans (400, 500, 600, 700) | `--tnt-font-sans`: everything else | 400, 500, 600, 700 |

Both are the anchor's fonts. Body is 16px on the storefront (`--tnt-type-md`), 14px in the anchor
back-office (`--tnt-type-base`).

Type scale, grouped by text role:

| Role | font-size | line-height | weight | letter-spacing | Proposed token |
|---|---|---|---|---|---|
| Body (storefront) | 1rem | 1.5 | 400 | normal | `--tnt-font-body-md-*` |
| Brand (header) | 1.375rem (1.125rem below 23rem) | 1.45 | 600 | -0.005em | `--tnt-font-brand-*` |
| Empty-state title | 1.375rem | 1.2 | 600 | normal | `--tnt-font-title-*` |
| Facet-drawer title, "Filtres" sidebar title | 1.125rem | 1.45 | 600 | normal | `--tnt-font-heading-sm-*` |
| Tile name | 1rem mobile, 1.125rem 768-1279px, 1rem from 1280px (0.875rem below 23rem) | 1.2 | 600 | -0.005em | `--tnt-font-tile-name-*` |
| Tile price | 1.125rem mobile, 1.375rem from 768px | 1.45 | 600 | -0.01em | `--tnt-font-price-*` |
| Count, sort, field text, inputs | 1rem | 1.5 | 400 to 600 | normal | `--tnt-font-body-md-*` |
| Buttons, chips, toggles, facet summary | 0.875rem | 1.45 (buttons 1) | 500 to 600 | normal | `--tnt-font-label-*` |
| Stock line, "+ N autres versions", sort note, field label | 0.8125rem | 1.5 | 600 (stock) / 400 | normal | `--tnt-font-caption-*` |
| Tile type and set, "À partir de", cart count | 0.75rem | 1.5 | 400 (600 for the count) | normal | `--tnt-font-meta-*` |
| Badges, key cap | 0.6875rem (key cap 0.625rem) | 1 | 400 | 0.07em (badges) | `--tnt-font-badge-*` |
| Footer headings | 0.8125rem, uppercase | 1.5 | 600 | 0.07em (`--tnt-tracking-caps`) | `--tnt-font-footer-heading-*` |

Numbers use `font-variant-numeric: tabular-nums lining-nums` on the body.

## 3. Spacing

Every distinct padding/margin/gap value, ascending. All are `--tnt-spacing-*` tokens of the anchor
unless noted.

| Value | Where observed | Proposed primitive |
|---|---|---|
| 2px | Chip row padding, progress track | *(literal, not tokenised)* |
| 0.25rem | Badge padding, toggle gaps from 1024px, header action gap | `--tnt-primitive-space-1` (= `--tnt-spacing-1`) |
| 0.5rem | Tile padding (mobile), chip and toolbar gaps, facet body gap | `--tnt-primitive-space-2` |
| 0.75rem | Tile padding and grid gap (mobile), control padding | `--tnt-primitive-space-3` |
| 1rem | Grid gap (768px+), layout gap, drawer padding | `--tnt-primitive-space-4` |
| 1.25rem | Page top padding | `--tnt-primitive-space-5` |
| 1.5rem | Footer padding, footer gaps | `--tnt-primitive-space-6` |
| 2rem | Page bottom padding, sidebar-to-grid gap (1024px+), empty-state padding (768px+), gutter maximum | `--tnt-primitive-space-8` |
| `clamp(1rem, 4vw, 2rem)` | Page gutter | `--tnt-sf-gutter` (new) |

Component sizes (Tier 3, new): `--tnt-sf-container` 90rem, `--tnt-sf-search-height` 3rem,
`--tnt-sf-filters-width` 16rem, `--tnt-sf-tile-min` 10.25rem, `--tnt-sf-drawer-width`
`min(24rem, calc(100vw - 2.75rem))`. Anchor control heights reused: `--tnt-control-height-md` 2.25rem,
`-lg` 2.75rem (default target on the storefront).

## 4. Radius, border, shadow

| Value | Property | Where observed | Proposed token |
|---|---|---|---|
| 0.1875rem | radius | Badges, key cap, checkbox box, chips inside tiles | `--tnt-primitive-radius-sm` (= `--tnt-radius-sm`) |
| 0.3125rem | radius | Buttons, selects, toggles, chips, pagination, search clear | `--tnt-primitive-radius-md` |
| 0.5rem | radius | Tiles, search bar, empty-state panel | `--tnt-primitive-radius-lg` (maximum, equal to `rounded-lg`) |
| 4.75% / 3.4% | radius | Card image, placeholder, skeleton card | `--tnt-card-radius` (*proposed*, anchor has it as a literal) |
| 50% | radius | Stock dot, empty-state icon | *(literal)* |
| 1px `border-subtle` | border | Tiles, panels, facets, header bottom, footer top | `--tnt-panel-border` |
| 1px `border-control` | border | Buttons, selects, toggles, chips, checkboxes | `--tnt-color-border-control` |
| 2px `accent` | border | Header top rule | `--tnt-topbar-rule` |
| 1px dashed `border-control` | border | Labelled card placeholder | *(component style)* |
| `inset 0 1px 0` text 5% | box-shadow | Tile and panel top edge | `--tnt-panel-edge` |
| `-1rem 0 2rem -1rem sunken` | box-shadow | Filters drawer | `--tnt-sf-shadow-drawer` (new) |
| `0 0 0 2px base, 0 0 0 4px focus` | box-shadow | Focus ring | `--tnt-focus-ring` |
| `inset 0 0 0 1px accent-text` | box-shadow | Selected toggle, current page | *(state style of Toggle and Page)* |
| `0 0 0 4px accent 18%` | box-shadow | Search bar focus halo | `--tnt-search-focus-halo` (*proposed*) |
| `0 0 0 1px border-subtle` | box-shadow | Card image outline | *(component style)* |
| radial gradient, 44rem high | background | Page colour glow (`data-mana-glow`) | `--tnt-sf-glow-page` (*proposed*, built from `--sf-glow`) |

## 5. Breakpoints & responsive behavior

Responsive level of the mockup: `mobile-first`. Breakpoints are the Tailwind defaults written in
rem; the project defines no custom breakpoint (README `responsive:` line).

| Media condition | Proposed token | What changes at this breakpoint |
|---|---|---|
| base (< 48rem) | n/a | 2-column tile grid, two-row header (menu · brand · actions, then search), count + "Filtres (n)" row then the two sorts, chips scroll in one row, filters in a right drawer, pagination 1, 2, …, 11, footer 1 column |
| `(min-width: 48rem)` | `--tnt-breakpoint-md` | One-row header (brand · search max 40rem · Arrivages · Compte · Panier, menu button hidden), auto-fill grid (`minmax(10.25rem, 1fr)`, 3 columns at 768px), bigger tile padding and type, chips wrap, page 3 appears, toolbar becomes count + sorts on one row, footer 2 columns, empty-state actions in a row |
| `(min-width: 64rem)` | `--tnt-breakpoint-lg` | Filters become a 16rem inline sidebar (drawer chrome hidden), "Filtres" button hidden, search shows "Rechercher" and the `/` key cap, Compte and Panier labels appear, toggles, chips and checkboxes drop to 36px, mana toggles 36px, footer 4 columns |
| `(min-width: 80rem)` | `--tnt-breakpoint-xl` | Tile name back to 1rem (only change) |
| `(max-width: 22.99rem)` | *(not tokenised)* | Tile name 0.875rem, brand 1.125rem (320px floor) |
| `(prefers-reduced-motion: reduce)` | n/a | All transitions and animations stopped (skeleton stays static) |

## 6. Open questions / gaps

- Mana colours and glow colours are mockup choices, not anchored in an existing palette. Decide
  whether they become Tier 1 primitives (proposed names above) or stay storefront-only component
  tokens. The mana symbols themselves are approximate inline SVG: replace them with the official
  mana font or assets before tokens are final.
- `--tnt-sf-dim-opacity`, `.sf-progress` and `.is-refining` are still declared in the CSS but no
  longer used (the dimmed-stale-tiles treatment and the progress bar were removed). Do not port
  them.
- `--se-picker-col`, `--se-card-col`, `--se-stage-gap`, `--tnt-size-lock-set`, `--tnt-size-picker`,
  `--tnt-session-width`, `--tnt-line-thumb-width`, `--tnt-size-cta` and the foil tokens are carried
  over from the anchor `:root` block and unused here. They belong to the stock-entry extraction.
- Body text is 16px on the storefront and 14px in the back-office: two scales share the same
  `--tnt-type-*` tokens. Decide whether the storefront sets `--tnt-type-md` as the body size per
  layout (as the mockup does with `body.sf-root`) or a `--tnt-font-body-*` alias per surface.
- Control heights switch from 44px to 36px at 1024px (hover-capable assumption). A pointer media
  query (`(pointer: fine)`) would be more accurate than the width and is not used here.
- The `/` key cap in the search bar and the global shortcut are shown but not wired.
- The skeleton keyframes (`sf-shimmer`, 1.6s) are declared per file. Decide whether they live in
  the design system (`Skeleton`) or in the storefront feature.
